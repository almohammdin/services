-- Install atomically after bahri_private.role_for(uuid) and can_read(uuid).
-- Only the Edge service can supply p_actor, from its verified user session.
create schema if not exists bahri_private;
revoke all on schema bahri_private from public, anon, authenticated;
grant usage on schema bahri_private to service_role;

create table if not exists bahri_private.records (
  period text primary key check (period ~ '^20[0-9]{2}(-(0[1-9]|1[0-2]))?$'),
  body jsonb not null check (jsonb_typeof(body) = 'object'),
  status text not null check (status in ('draft','submitted','closed')),
  version integer not null check (version > 0),
  updated_at timestamptz not null
);
create table if not exists bahri_private.period_audit (
  period text not null,
  version integer not null check (version > 0),
  actor uuid not null,
  actor_role text not null check (actor_role in ('owner','manager')),
  op text not null check (op in ('rules','results','submit','return','close','reopen')),
  at timestamptz not null,
  before_record jsonb,
  after_record jsonb not null,
  primary key (period,version)
);
create index if not exists bahri_period_events_recent on bahri_private.period_audit (at desc, period, version desc);
alter table bahri_private.records enable row level security;
alter table bahri_private.period_audit enable row level security;
-- No client policies. The Supabase service_role implements server-only calls and bypasses RLS.
revoke all on bahri_private.records, bahri_private.period_audit from public, anon, authenticated, service_role;
grant select, insert, update on bahri_private.records to service_role;
grant select, insert on bahri_private.period_audit to service_role;
grant execute on function bahri_private.role_for(uuid), bahri_private.can_read(uuid) to service_role;

create or replace function bahri_private.valid_decimal(v jsonb, lo numeric, hi numeric)
returns boolean language sql immutable security invoker set search_path = ''
as $$
  select case when jsonb_typeof(v) = 'number'
    then v::numeric between lo and hi and round(v::numeric,2) = v::numeric
    else false end
$$;

-- Rebuild the rule body using a whitelist, carrying only previously stored observations.
create or replace function bahri_private.merge_rules(p_previous jsonb, p_rules jsonb, p_annual boolean)
returns jsonb language plpgsql immutable security invoker set search_path = ''
as $$
declare
  v_json jsonb;
  v_original jsonb;
  v_out jsonb := '[]'::jsonb;
  v_ids text[] := '{}';
  v_names text[] := '{}';
  v_id text;
  v_name text;
  v_unit text;
  v_dir text;
  v_upper numeric;
  v_weight numeric := 0;
begin
  if jsonb_typeof(p_rules) is distinct from 'object'
    or jsonb_typeof(p_rules->'items') is distinct from 'array'
    or not bahri_private.valid_decimal(p_rules->'cap',0,99999999)
  then raise exception 'invalid_rules'; end if;
  if jsonb_array_length(p_rules->'items') not between 2 and 50 then raise exception 'invalid_rules'; end if;

  for v_json in select value from jsonb_array_elements(p_rules->'items') loop
    if jsonb_typeof(v_json) is distinct from 'object'
      or jsonb_typeof(v_json->'id') is distinct from 'string'
      or jsonb_typeof(v_json->'name') is distinct from 'string'
      or jsonb_typeof(v_json->'unit') is distinct from 'string'
      or jsonb_typeof(v_json->'dir') is distinct from 'string'
      or (v_json ? 'hint' and jsonb_typeof(v_json->'hint') is distinct from 'string')
      or char_length(coalesce(v_json->>'hint','')) > 550
    then raise exception 'invalid_rules'; end if;

    v_id := v_json->>'id';
    v_name := btrim(v_json->>'name');
    v_unit := v_json->>'unit';
    v_dir := v_json->>'dir';
    if v_id = any(v_ids) or lower(v_name) = any(v_names)
      or char_length(v_name) not between 1 and 42 or v_name !~ '[^[:space:]]'
      or v_dir not in ('min','max')
    then raise exception 'invalid_rules'; end if;
    if not (
      (v_id='sales' and v_unit='sales') or
      (v_id in ('profit','food','labor','fees') and v_unit='ratio') or
      (v_id in ('quality','reports','plan') and v_unit='pct') or
      ((v_id ~ '^added[0-9]{1,20}$' or (p_annual and v_id ~ '^annual[0-9]{1,20}$'))
        and v_unit in ('ratio','money','pct','count'))
    ) then raise exception 'invalid_rules'; end if;

    v_ids := array_append(v_ids,v_id);
    v_names := array_append(v_names,lower(v_name));
    v_upper := case when v_unit = 'pct' then 100 else 999999999999 end;
    if not bahri_private.valid_decimal(v_json->'target',0,v_upper) then raise exception 'invalid_rules'; end if;
    if (v_json->'partial') is not null and (v_json->'partial') <> 'null'::jsonb then
      if not bahri_private.valid_decimal(v_json->'partial',0,v_upper) then raise exception 'invalid_rules'; end if;
      if (v_dir='min' and (v_json->'partial')::numeric >= (v_json->'target')::numeric)
        or (v_dir='max' and (v_json->'partial')::numeric <= (v_json->'target')::numeric)
      then raise exception 'invalid_rules'; end if;
    end if;
    if not bahri_private.valid_decimal(v_json->'weight',0.01,100) then raise exception 'invalid_weights'; end if;
    v_weight := v_weight + (v_json->'weight')::numeric;
    select e.value into v_original from jsonb_array_elements(p_previous->'items') as e
      where e.value->>'id' = v_id;
    if v_original is not null and v_original->>'unit' is distinct from v_unit then
      raise exception 'invalid_rules';
    end if;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'id', v_id, 'name', v_name, 'unit', v_unit, 'dir', v_dir,
      'target', v_json->'target', 'partial', v_json->'partial', 'weight', v_json->'weight',
      'hint', coalesce(v_json->>'hint',''), 'value', v_original->'value',
      'note', coalesce(v_original->>'note',''), 'decision', coalesce(v_original->'decision','false'::jsonb)
    ));
  end loop;
  if not (v_ids @> array['sales','profit']) then raise exception 'invalid_rules'; end if;
  if v_weight <> 100 then raise exception 'invalid_weights'; end if;
  return jsonb_build_object('cap',p_rules->'cap','items',v_out);
end;
$$;

-- Results are sparse patches. No client-supplied settings are part of a manager update.
create or replace function bahri_private.merge_results(p_previous jsonb, p_patch jsonb, p_annual boolean)
returns jsonb language plpgsql immutable security invoker set search_path = ''
as $$
declare
  v_json jsonb;
  v_previous jsonb;
  v_out jsonb := p_previous;
  v_ids text[] := '{}';
  v_id text;
  v_index integer;
begin
  if jsonb_typeof(p_patch) is distinct from 'object'
    or jsonb_typeof(p_patch->'items') is distinct from 'array'
  then raise exception 'invalid_results'; end if;
  if (p_patch - 'items') <> '{}'::jsonb or jsonb_array_length(p_patch->'items') not between 1 and 50
  then raise exception 'invalid_results'; end if;
  for v_json in select value from jsonb_array_elements(p_patch->'items') loop
    if jsonb_typeof(v_json) is distinct from 'object' or jsonb_typeof(v_json->'id') is distinct from 'string'
    then raise exception 'invalid_results'; end if;
    v_id := v_json->>'id';
    if v_id = any(v_ids) or (p_annual and v_id !~ '^annual[0-9]{1,20}$')
      or (v_json - array['id','value','note','decision']) <> '{}'::jsonb
      or not (v_json ?| array['value','note','decision'])
    then raise exception 'invalid_results'; end if;
    v_ids := array_append(v_ids,v_id);
    select e.value,(e.ordinality-1)::integer into v_previous,v_index
      from jsonb_array_elements(p_previous->'items') with ordinality as e where e.value->>'id'=v_id;
    if v_previous is null then raise exception 'invalid_results'; end if;
    if v_json ? 'note' and (jsonb_typeof(v_json->'note') is distinct from 'string' or char_length(v_json->>'note') > 550)
    then raise exception 'invalid_results'; end if;
    if v_json ? 'decision' and jsonb_typeof(v_json->'decision') is distinct from 'boolean'
    then raise exception 'invalid_results'; end if;
    if v_json ? 'value' and v_json->'value' <> 'null'::jsonb and not bahri_private.valid_decimal(
      v_json->'value', case when v_id='profit' then -999999999999 else 0 end,
      case when v_previous->>'unit'='pct' then 100 else 999999999999 end)
    then raise exception 'invalid_results'; end if;
    v_out := jsonb_set(v_out, array['items',v_index::text], v_previous || (v_json - 'id'),false);
  end loop;
  return v_out;
end;
$$;

create or replace function bahri_private.require_complete(p_period text, p_body jsonb)
returns void language plpgsql stable security invoker set search_path = ''
as $$
begin
  if char_length(p_period)=7 then
    if exists (select 1 from jsonb_array_elements(p_body->'items') as a
      where jsonb_typeof(a.value->'value') is distinct from 'number'
        or (a.value->>'id'='sales' and (a.value->'value')::numeric <= 0))
    then raise exception 'incomplete'; end if;
  else
    if exists (select 1 from jsonb_array_elements(p_body->'items') as a
      where a.value->>'id' like 'annual%' and jsonb_typeof(a.value->'value') is distinct from 'number')
    then raise exception 'incomplete'; end if;
    -- Annual auto indicators must have the same ID and unit in every closed month.
    if (select count(*) from bahri_private.records as r
        where r.period like (p_period || '-%') and r.status='closed') <> 12
      or exists (
        select 1 from bahri_private.records as r
          cross join jsonb_array_elements(p_body->'items') as a
        where r.period like (p_period || '-%') and a.value->>'id' not like 'annual%'
          and not exists (
            select 1 from jsonb_array_elements(r.body->'items') as q
            where q.value->>'id'=a.value->>'id' and q.value->>'unit'=a.value->>'unit'
              and jsonb_typeof(q.value->'value')='number'
          )
      )
    then raise exception 'months_incomplete'; end if;
  end if;
end;
$$;

create or replace function public.bahri_save(
  p_actor uuid, p_period text, p_op text, p_version integer, p_body jsonb
) returns jsonb language plpgsql volatile security invoker set search_path = ''
as $$
declare
  v_role text;
  v_year text;
  v_old bahri_private.records%rowtype;
  v_new bahri_private.records%rowtype;
  v_body jsonb;
  v_status text;
begin
  if p_period is null or p_period !~ '^20[0-9]{2}(-(0[1-9]|1[0-2]))?$' then raise exception 'invalid_period'; end if;
  if p_op is null or p_op not in ('rules','results','submit','return','close','reopen') then raise exception 'invalid_operation'; end if;
  v_year := left(p_period,4);
  -- Coordinate with membership writes. A removed seat cannot finish a write after revocation.
  perform pg_advisory_xact_lock_shared(827466102);
  -- Serialize all operations affecting a year, including first insert and month reopening.
  perform pg_advisory_xact_lock(7192265,v_year::integer);
  v_role := bahri_private.role_for(p_actor);
  if p_actor is null or v_role is distinct from
    (case when p_op in ('results','submit') then 'manager' else 'owner' end)
  then raise exception 'forbidden'; end if;

  select * into v_old from bahri_private.records where period=p_period for update;
  if p_version is distinct from coalesce(v_old.version,0) then raise exception 'conflict'; end if;
  if v_old.period is null and p_op <> 'rules' then raise exception 'locked'; end if;
  if p_period<>v_year and exists (select 1 from bahri_private.records where period=v_year and status<>'draft')
  then raise exception 'year_locked'; end if;
  v_status := coalesce(v_old.status,'draft');
  v_body := v_old.body;
  if p_op in ('rules','results','submit') and v_status <> 'draft'
    or p_op in ('return','close') and v_status <> 'submitted'
    or p_op='reopen' and v_status <> 'closed'
  then raise exception 'locked'; end if;

  if p_op = 'rules' then
    v_body := bahri_private.merge_rules(v_old.body,p_body,p_period=v_year);
  elsif p_op = 'results' then
    v_body := bahri_private.merge_results(v_old.body,p_body,p_period=v_year);
  elsif p_op in ('submit','close') then
    perform bahri_private.require_complete(p_period,v_body);
    v_status := case when p_op='submit' then 'submitted' else 'closed' end;
  else
    v_status := 'draft';
  end if;

  if v_old.period is null then
    insert into bahri_private.records(period,body,status,version,updated_at)
      values(p_period,v_body,v_status,1,clock_timestamp()) returning * into v_new;
  else
    update bahri_private.records set body=v_body, status=v_status, version=p_version+1, updated_at=clock_timestamp()
      where period=p_period and version=p_version returning * into v_new;
    if not found then raise exception 'conflict'; end if;
  end if;
  insert into bahri_private.period_audit(period,version,actor,actor_role,op,at,before_record,after_record)
  values (p_period,v_new.version,p_actor,v_role,p_op,v_new.updated_at,
    case when v_old.period is null then null else to_jsonb(v_old) end,to_jsonb(v_new));
  return to_jsonb(v_new);
end;
$$;

create or replace function public.bahri_snapshot(p_actor uuid)
returns jsonb language plpgsql stable security invoker set search_path = ''
as $$
declare
  v_role text := bahri_private.role_for(p_actor);
begin
  if p_actor is null or v_role is null or v_role not in ('owner','manager','host')
    or (v_role='host' and bahri_private.can_read(p_actor) is not true)
  then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'records', coalesce((select jsonb_object_agg(r.period, to_jsonb(r)-'period') from bahri_private.records as r),'{}'::jsonb),
    'history', coalesce((select jsonb_agg(h order by h.at desc,h.period,h.version desc)
        from (select period,actor_role,op,at,version from bahri_private.period_audit
              order by at desc, period, version desc limit 100) as h),'[]'::jsonb)
  );
end;
$$;

revoke all on function
  bahri_private.valid_decimal(jsonb,numeric,numeric),
  bahri_private.merge_rules(jsonb,jsonb,boolean),
  bahri_private.merge_results(jsonb,jsonb,boolean),
  bahri_private.require_complete(text,jsonb),
  public.bahri_save(uuid,text,text,integer,jsonb),
  public.bahri_snapshot(uuid)
from public, anon, authenticated;
grant execute on function
  bahri_private.valid_decimal(jsonb,numeric,numeric),
  bahri_private.merge_rules(jsonb,jsonb,boolean),
  bahri_private.merge_results(jsonb,jsonb,boolean),
  bahri_private.require_complete(text,jsonb),
  public.bahri_save(uuid,text,text,integer,jsonb),
  public.bahri_snapshot(uuid)
to service_role;
notify pgrst, 'reload schema';
