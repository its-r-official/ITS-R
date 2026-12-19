-- Personal single-admin panel. Account provisioning is performed separately and is not seeded in source control.
create table if not exists public.admin_accounts (id uuid primary key default extensions.gen_random_uuid(),username text not null unique,password_hash text not null,is_active boolean not null default true,created_at timestamptz not null default now());
create table if not exists public.admin_sessions (id uuid primary key default extensions.gen_random_uuid(),admin_id uuid not null references public.admin_accounts(id) on delete cascade,token_hash text not null unique,expires_at timestamptz not null,created_at timestamptz not null default now());
create table if not exists public.admin_login_attempts (username text primary key,failed_count integer not null default 0,window_started_at timestamptz not null default now(),locked_until timestamptz);
create table if not exists public.admin_activity_logs (id uuid primary key default extensions.gen_random_uuid(),admin_id uuid not null references public.admin_accounts(id),action text not null,target_id uuid,created_at timestamptz not null default now());
create or replace function public.admin_login(p_username text,p_password text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_user public.admin_accounts%rowtype; v_attempt public.admin_login_attempts%rowtype; v_token text:=encode(extensions.gen_random_bytes(32),'hex');
begin
 select * into v_attempt from public.admin_login_attempts where username=lower(trim(p_username));
 if found and v_attempt.locked_until>now() then raise exception 'Too many attempts. Try again later.'; end if;
 select * into v_user from public.admin_accounts where username=lower(trim(p_username)) and is_active=true;
 if not found or extensions.crypt(p_password,v_user.password_hash)<>v_user.password_hash then
 insert into public.admin_login_attempts(username,failed_count,window_started_at,locked_until) values(lower(trim(p_username)),1,now(),null)
 on conflict(username) do update set failed_count=case when public.admin_login_attempts.window_started_at<now()-interval '15 minutes' then 1 else public.admin_login_attempts.failed_count+1 end,window_started_at=case when public.admin_login_attempts.window_started_at<now()-interval '15 minutes' then now() else public.admin_login_attempts.window_started_at end,locked_until=case when (case when public.admin_login_attempts.window_started_at<now()-interval '15 minutes' then 1 else public.admin_login_attempts.failed_count+1 end)>=5 then now()+interval '15 minutes' else null end;
 raise exception 'Username or password is incorrect'; end if;
 delete from public.admin_login_attempts where username=v_user.username;
 insert into public.admin_sessions(admin_id,token_hash,expires_at) values(v_user.id,encode(extensions.digest(v_token,'sha256'),'hex'),now()+interval '12 hours');
 return jsonb_build_object('username',v_user.username,'session_token',v_token);
end $$;
create or replace function public.validate_admin_session(p_session_token text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_user public.admin_accounts%rowtype;
begin
 select a.* into v_user from public.admin_sessions s join public.admin_accounts a on a.id=s.admin_id where s.token_hash=encode(extensions.digest(p_session_token,'sha256'),'hex') and s.expires_at>now() and a.is_active=true;
 if not found then return null; end if; return jsonb_build_object('admin_id',v_user.id,'username',v_user.username);
end $$;
create or replace function public.admin_logout(p_session_token text) returns boolean language plpgsql security definer set search_path='' as $$ begin delete from public.admin_sessions where token_hash=encode(extensions.digest(p_session_token,'sha256'),'hex'); return true; end $$;
create or replace function public.admin_get_dashboard(p_session_token text) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_admin jsonb; v_members jsonb; v_deposits jsonb; v_total bigint; v_pending bigint;
begin
 v_admin:=public.validate_admin_session(p_session_token); if v_admin is null then raise exception 'Unauthorized admin session'; end if;
 select count(*) into v_total from public.member_accounts; select count(*) into v_pending from public.deposit_requests where status='pending_review';
 select coalesce(jsonb_agg(x),'[]'::jsonb) into v_members from (select id,username,display_name,is_active,created_at from public.member_accounts order by created_at desc limit 100) x;
 select coalesce(jsonb_agg(x),'[]'::jsonb) into v_deposits from (select d.id,d.member_id,m.username,m.display_name,d.amount_pkr,d.payment_method,d.reference_text,d.status,d.created_at from public.deposit_requests d join public.member_accounts m on m.id=d.member_id order by case when d.status='pending_review' then 0 else 1 end,d.created_at desc limit 150) x;
 return jsonb_build_object('total_members',v_total,'pending_deposits',v_pending,'members',v_members,'deposits',v_deposits);
end $$;
create or replace function public.admin_verify_deposit_secure(p_session_token text,p_deposit_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_admin jsonb; v_result jsonb;
begin v_admin:=public.validate_admin_session(p_session_token); if v_admin is null then raise exception 'Unauthorized admin session'; end if; v_result:=public.admin_verify_deposit(p_deposit_id); insert into public.admin_activity_logs(admin_id,action,target_id) values((v_admin->>'admin_id')::uuid,'deposit_verified',p_deposit_id); return v_result; end $$;
create or replace function public.admin_reject_deposit_secure(p_session_token text,p_deposit_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_admin jsonb; v_result jsonb;
begin v_admin:=public.validate_admin_session(p_session_token); if v_admin is null then raise exception 'Unauthorized admin session'; end if; v_result:=public.admin_reject_deposit(p_deposit_id); insert into public.admin_activity_logs(admin_id,action,target_id) values((v_admin->>'admin_id')::uuid,'deposit_rejected',p_deposit_id); return v_result; end $$;
revoke all on public.admin_accounts,public.admin_sessions,public.admin_login_attempts,public.admin_activity_logs from anon,authenticated;
revoke all on function public.admin_login(text,text),public.validate_admin_session(text),public.admin_logout(text),public.admin_get_dashboard(text),public.admin_verify_deposit_secure(text,uuid),public.admin_reject_deposit_secure(text,uuid) from public,anon,authenticated;
revoke all on function public.admin_verify_deposit(uuid),public.admin_reject_deposit(uuid) from public,anon,authenticated;
grant execute on function public.admin_login(text,text),public.validate_admin_session(text),public.admin_logout(text),public.admin_get_dashboard(text),public.admin_verify_deposit_secure(text,uuid),public.admin_reject_deposit_secure(text,uuid) to anon,authenticated;
