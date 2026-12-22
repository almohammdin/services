-- Private membership and one-time invitations. Only the edge service can call these RPCs.
create schema if not exists bahri_private;
revoke all on schema bahri_private from public, anon, authenticated;
grant usage on schema bahri_private to service_role;
create table if not exists bahri_private.seats (
 role text primary key check(role in ('owner','manager','host')),
 email text unique check(email is null or (email=lower(btrim(email)) and char_length(email) between 5 and 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$')),
 uid uuid unique,
 invite_digest text unique check (invite_digest is null or invite_digest ~ '^[0-9a-f]{64}$'),
 expires_at timestamptz,
 host_read boolean not null default false,
 updated_at timestamptz not null default clock_timestamp(),
 check(uid is null or email is not null),
 check(invite_digest is null or (email is not null and uid is null and expires_at is not null)),
 check(role='host' or host_read=false)
);
create table if not exists bahri_private.access_log (
 event_id bigint generated always as identity primary key,
 actor uuid, actor_role text not null, op text not null, target_role text not null,
 at timestamptz not null default clock_timestamp()
);
alter table bahri_private.seats enable row level security;
alter table bahri_private.access_log enable row level security;
revoke all on bahri_private.seats, bahri_private.access_log from public, anon, authenticated, service_role;
grant select, update on bahri_private.seats to service_role;
grant insert on bahri_private.access_log to service_role;
insert into bahri_private.seats(role) values ('owner'),('manager'),('host') on conflict(role) do nothing;

create or replace function bahri_private.role_for(p_actor uuid)
 returns text language sql stable security invoker set search_path='' as $$
 select role from bahri_private.seats where uid=p_actor
$$;
create or replace function bahri_private.can_read(p_actor uuid)
 returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from bahri_private.seats where uid=p_actor and (role in ('owner','manager') or (role='host' and host_read)))
$$;
create or replace function public.bahri_profile(p_actor uuid)
 returns jsonb language plpgsql security invoker set search_path='' as $$
declare me bahri_private.seats; seats_view jsonb; permitted boolean;
begin
 select * into me from bahri_private.seats where uid=p_actor;
 if not found then raise exception 'forbidden';end if;
 select host_read into permitted from bahri_private.seats where role='host';
 select coalesce(jsonb_agg(jsonb_build_object('role',role,'email',email,'active',uid is not null,
 'pending',invite_digest is not null and expires_at>now()) order by role),'[]'::jsonb) into seats_view
 from bahri_private.seats where me.role in ('host','owner') or uid=p_actor;
 return jsonb_build_object('role',me.role,'email',me.email,'canRead',bahri_private.can_read(p_actor),
 'hostAccess',case when me.role='manager' then null else permitted end,'seats',seats_view);
end$$;
create or replace function public.bahri_membership(p_actor uuid,p_op text,p_target text,p_email text,p_digest text,p_allow boolean)
 returns boolean language plpgsql security invoker set search_path='' as $$
declare actor_role text; job bahri_private.seats;
begin
 perform pg_catalog.pg_advisory_xact_lock(827466102);
 actor_role:=bahri_private.role_for(p_actor);
 if actor_role is null or actor_role not in ('host','owner') then raise exception 'forbidden'; end if;
 select * into job from bahri_private.seats where role=p_target for update;
 if not found then raise exception 'forbidden';end if;
 if p_op='invite' and ((p_target='owner' and actor_role='host') or p_target='manager') then
  if job.uid is not null or p_email is null or p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then raise exception 'invalid_invite';end if;
  if exists(select 1 from bahri_private.seats where email=p_email and role<>p_target) then raise exception 'duplicate_email';end if;
  update bahri_private.seats set email=p_email,invite_digest=p_digest,expires_at=now()+interval '48 hours',updated_at=clock_timestamp() where role=p_target;
 elsif p_op='remove' and p_target='manager' then
  update bahri_private.seats set email=null, uid=null,invite_digest=null,expires_at=null,updated_at=clock_timestamp() where role='manager';
 elsif p_op='access' and p_target='host' and actor_role='owner' and p_allow is not null then
  update bahri_private.seats set host_read=p_allow,updated_at=clock_timestamp() where role='host';
 else raise exception 'forbidden'; end if;
 insert into bahri_private.access_log(actor,actor_role,op,target_role) values(p_actor,actor_role,case when p_op='access' then case when p_allow then 'grant_read' else 'revoke_read' end else p_op end,p_target);
 return true;
end$$;
create or replace function public.bahri_invitation(p_email text,p_digest text)
 returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from bahri_private.seats where email=p_email and uid is null and invite_digest=p_digest and expires_at>now())
$$;
create or replace function public.bahri_accept(p_email text,p_digest text,p_uid uuid)
 returns boolean language plpgsql security invoker set search_path='' as $$
declare seat text;
begin
 perform pg_catalog.pg_advisory_xact_lock(827466102);
 if p_uid is null then raise exception 'invalid_invite';end if;
 update bahri_private.seats set uid=p_uid,invite_digest=null,expires_at=null,updated_at=clock_timestamp()
 where email=p_email and invite_digest=p_digest and expires_at>clock_timestamp() and uid is null returning role into seat;
 if not found then raise exception 'invalid_invite';end if;
 insert into bahri_private.access_log(actor,actor_role,op,target_role) values(p_uid,seat,'activate',seat);
 return true;
end$$;
revoke all on function bahri_private.role_for(uuid),bahri_private.can_read(uuid),public.bahri_profile(uuid),public.bahri_membership(uuid,text,text,text,text,boolean),public.bahri_invitation(text,text),public.bahri_accept(text,text,uuid) from public, anon,authenticated;
grant execute on function bahri_private.role_for(uuid),bahri_private.can_read(uuid),public.bahri_profile(uuid),public.bahri_membership(uuid,text,text,text,text,boolean),public.bahri_invitation(text,text),public.bahri_accept(text,text,uuid) to service_role;
