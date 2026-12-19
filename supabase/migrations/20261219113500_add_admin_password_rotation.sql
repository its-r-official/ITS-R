create or replace function public.admin_change_password(p_session_token text,p_current_password text,p_new_password text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_admin jsonb; v_account public.admin_accounts%rowtype; v_hash text:=encode(extensions.digest(p_session_token,'sha256'),'hex');
begin
 v_admin:=public.validate_admin_session(p_session_token); if v_admin is null then raise exception 'Unauthorized admin session'; end if;
 if length(p_new_password)<14 then raise exception 'New password must be at least 14 characters'; end if;
 select * into v_account from public.admin_accounts where id=(v_admin->>'admin_id')::uuid and is_active=true;
 if not found or extensions.crypt(p_current_password,v_account.password_hash)<>v_account.password_hash then raise exception 'Current password is incorrect'; end if;
 update public.admin_accounts set password_hash=extensions.crypt(p_new_password,extensions.gen_salt('bf',12)) where id=v_account.id;
 delete from public.admin_sessions where admin_id=v_account.id and token_hash<>v_hash; return true;
end $$;
revoke all on function public.admin_change_password(text,text,text) from public,anon,authenticated;
grant execute on function public.admin_change_password(text,text,text) to anon,authenticated;
