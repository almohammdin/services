-- Run as database owner on a new installation before inviting users. Only empty seats and year 2098 are used.
-- Results are synthetic, and the whole test is rolled back.
begin;
do $setup$
declare
  who text;
  fake uuid;
begin
  perform pg_advisory_xact_lock(827466102);
  perform pg_advisory_xact_lock(7192265,2098);
  if exists(select from bahri_private.records where period like '2098%')
    or exists(select from bahri_private.period_audit where period like '2098%') then
    raise exception 'test_year_already_in_use';
  end if;
  if not (select relrowsecurity from pg_class where oid='bahri_private.records'::regclass)
    or not (select relrowsecurity from pg_class where oid='bahri_private.period_audit'::regclass)
    or has_table_privilege('service_role','bahri_private.period_audit','UPDATE,DELETE,TRUNCATE')
  then raise exception 'table_privileges'; end if;
  foreach who in array array['anon','authenticated'] loop
    if has_function_privilege(who,'public.bahri_save(uuid,text,text,integer,jsonb)','EXECUTE')
      or has_function_privilege(who,'public.bahri_snapshot(uuid)','EXECUTE')
      or has_table_privilege(who,'bahri_private.records','SELECT,UPDATE,INSERT,DELETE')
      or has_table_privilege(who,'bahri_private.period_audit','SELECT,UPDATE,INSERT,DELETE')
    then raise exception 'client_privileges'; end if;
  end loop;
  foreach who in array array['host','owner','manager'] loop
    fake := gen_random_uuid();
    perform set_config('bahricheck.' || who,fake::text,true);
    update bahri_private.seats
       set email='bahri-test-' || who || '@example.invalid', uid=fake
     where role=who and uid is null and email is null and invite_digest is null
       and expires_at is null and not host_read;
    if not found then raise exception 'expected_unassigned_seat_%', who; end if;
  end loop;
end;
$setup$;

set local role service_role;
do $test$
declare
  h uuid := current_setting('bahricheck.host')::uuid;
  o uuid := current_setting('bahricheck.owner')::uuid;
  m uuid := current_setting('bahricheck.manager')::uuid;
  q record;
  mon text;
  x jsonb;
  rules jsonb := '{"cap":5000,"items":[
    {"id":"sales","name":"Sales","unit":"sales","dir":"min","target":100,"partial":90,"weight":60,"value":99,"note":"ignore","decision":true},
    {"id":"profit","name":"Margin","unit":"ratio","dir":"min","target":10,"partial":8,"weight":40}]}';
  results jsonb := '{"items":[{"id":"sales","value":123.45,"note":"manager","decision":true},{"id":"profit","value":-12.34}]}';
  yrules jsonb := '{"cap":10000,"items":[
    {"id":"sales","name":"Sales","unit":"sales","dir":"min","target":1200,"weight":50},
    {"id":"profit","name":"Margin","unit":"ratio","dir":"min","target":10,"weight":40},
    {"id":"annual1","name":"Sites","unit":"count","dir":"min","target":3,"weight":10}]}';
begin
  if bahri_private.role_for(h) is distinct from 'host'
    or bahri_private.role_for(o) is distinct from 'owner'
    or bahri_private.role_for(m) is distinct from 'manager'
  then raise exception 'test_seats_unavailable'; end if;
  begin
    perform public.bahri_snapshot(gen_random_uuid());
    raise exception 'unauthorized_read';
  exception when sqlstate 'P0001' then if sqlerrm <> 'forbidden' then raise; end if; end;
  if not coalesce(bahri_private.can_read(h),false) then
    begin
      perform public.bahri_snapshot(h);
      raise exception 'host_read';
    exception when sqlstate 'P0001' then if sqlerrm <> 'forbidden' then raise; end if; end;
  end if;

  x := public.bahri_save(o,'2098','rules',0,yrules);
  for q in select * from (values
    (m,'results',1,results,'invalid_results'),
    (m,'submit',1,'{}'::jsonb,'incomplete'),
    (h,'rules',1,yrules,'forbidden'),
    (m,'rules',1,yrules,'forbidden'),
    (o,'results',1,results,'forbidden')
  ) as t(actor,op,ver,payload,expected) loop
    begin
      perform public.bahri_save(q.actor,'2098',q.op,q.ver,q.payload);
      raise exception 'unexpected_annual_success_%', q.op;
    exception when sqlstate 'P0001' then if sqlerrm <> q.expected then raise; end if; end;
  end loop;
  x := public.bahri_save(m,'2098','results',1,'{"items":[{"id":"annual1","value":3}]}');
  begin
    perform public.bahri_save(m,'2098','submit',2,'{}');
    raise exception 'annual_without_months';
  exception when sqlstate 'P0001' then if sqlerrm <> 'months_incomplete' then raise; end if; end;

  for idx in 1..12 loop
    mon := '2098-' || lpad(idx::text,2,'0');
    x := public.bahri_save(o,mon,'rules',0,rules);
    if x#>'{body,items,0,value}' is distinct from 'null'::jsonb
      or x#>>'{body,items,0,note}' is distinct from ''
      or x#>>'{body,items,0,decision}' is distinct from 'false'
    then raise exception 'owner_injected_results'; end if;
    if idx=1 then
      for q in select * from (values
        (o,'rules',0,rules,'conflict'),
        (m,'submit',1,'{}'::jsonb,'incomplete'),
        (o,'rules',1,jsonb_set(rules,'{items,1,weight}','39.99'),'invalid_weights'),
        (o,'rules',1,jsonb_set(rules,'{items,0,target}','1.111'),'invalid_rules'),
        (o,'rules',1,jsonb_set(rules,'{items,0,partial}','101'),'invalid_rules'),
        (m,'results',1,jsonb_set(results,'{items,0,value}','-1'),'invalid_results'),
        (m,'results',1,jsonb_set(results,'{items,0,weight}','100'),'invalid_results'),
        (m,'results',1,jsonb_set(results,'{items,1,id}','"sales"'),'invalid_results'),
        (m,'results',1,jsonb_set(results,'{items,1,id}','"added777"'),'invalid_results'),
        (m,'results',1,jsonb_set(results,'{cap}','10000'),'invalid_results'),
        (m,'close',1,'{}'::jsonb,'forbidden'),
        (o,'close',1,'{}'::jsonb,'locked')
      ) as t(actor,op,ver,payload,expected) loop
        begin
          perform public.bahri_save(q.actor,mon,q.op,q.ver,q.payload);
          raise exception 'unexpected_monthly_success_%', q.op;
        exception when sqlstate 'P0001' then if sqlerrm <> q.expected then raise; end if; end;
      end loop;
    end if;
    x := public.bahri_save(m,mon,'results',1,results);
    if idx=1 then
      x := public.bahri_save(o,mon,'rules',2,rules);
      if x#>>'{body,items,0,note}' is distinct from 'manager'
        or x#>>'{body,items,0,decision}' is distinct from 'true'
        or x#>>'{body,items,0,value}' is distinct from '123.45'
      then raise exception 'owner_replaced_results'; end if;
      x := public.bahri_save(m,mon,'submit',3,'{}');
      begin
        perform public.bahri_save(m,mon,'results',4,results);
        raise exception 'edited_submitted_month';
      exception when sqlstate 'P0001' then if sqlerrm <> 'locked' then raise; end if; end;
      x := public.bahri_save(o,mon,'return',4,'{}');
    end if;
    x := public.bahri_save(m,mon,'submit',(x->>'version')::int,'{}');
    x := public.bahri_save(o,mon,'close',(x->>'version')::int,'{}');
  end loop;
  x := public.bahri_save(m,'2098','submit',2,'{}');
  begin
    perform public.bahri_save(o,'2098-02','reopen',4,'{}');
    raise exception 'year_lock_failed';
  exception when sqlstate 'P0001' then if sqlerrm <> 'year_locked' then raise; end if; end;
  x := public.bahri_save(o,'2098','close',3,'{}');
  x := public.bahri_snapshot(m);
  if x#>>'{records,2098,status}' is distinct from 'closed'
    or x#>>'{records,2098-02,status}' is distinct from 'closed'
    or x#>>'{records,2098,body,items,2,value}' is distinct from '3'
    or x#>>'{records,2098-01,body,items,1,value}' is distinct from '-12.34'
    or (select count(*) from bahri_private.period_audit where period like '2098%') <> 55
    or not exists (select from bahri_private.period_audit where period='2098-01' and version=2
        and before_record#>'{body,items,0,value}'='null'::jsonb
        and after_record#>>'{body,items,0,value}'='123.45')
  then raise exception 'snapshot_or_audit'; end if;
  x := public.bahri_save(o,'2098','reopen',4,'{}');
  x := public.bahri_save(o,'2098-02','reopen',4,'{}');
  begin
    perform public.bahri_save(m,'2098','submit',5,'{}');
    raise exception 'annual_with_reopened_month';
  exception when sqlstate 'P0001' then if sqlerrm <> 'months_incomplete' then raise; end if; end;
end;
$test$;
reset role;
select 'bahri period checks passed' as test_status;
rollback;
