-- 005: OTP(MFA) 분실 복구
--  - 관리자: 사장님·알바의 OTP 초기화
--  - 사장님: 자기 지점 알바의 OTP 초기화
--  - 초기화하면 해당 계정의 OTP 등록 정보와 로그인 세션이 모두 삭제되고,
--    다음 로그인 때 OTP 를 새로 등록해야 합니다. (관리자 본인 복구는 Supabase 대시보드에서)
--  - 모든 초기화는 mfa_reset_log 에 기록됩니다.

create table if not exists public.mfa_reset_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  target_id uuid,
  target_role public.app_role,
  created_at timestamptz not null default now()
);
alter table public.mfa_reset_log enable row level security;
drop policy if exists mrl_select on public.mfa_reset_log;
create policy mrl_select on public.mfa_reset_log for select to authenticated using (public.is_admin_mfa());
revoke all on public.mfa_reset_log from anon, authenticated;
grant select on public.mfa_reset_log to authenticated;

create or replace function public.reset_user_mfa(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_role public.app_role; v_branch uuid;
begin
  if auth.uid() is null or not public.is_mfa() then
    raise exception 'MFA required' using errcode = '42501';
  end if;
  if p_user = auth.uid() then raise exception 'cannot reset own mfa'; end if;
  select role, branch_id into v_role, v_branch from public.user_roles where user_id = p_user;
  if v_role is null then raise exception 'user not found'; end if;
  if v_role not in ('owner','staff') then raise exception 'target must be owner or staff'; end if;

  if public.my_role() = 'admin' then
    null;
  elsif public.my_role() = 'owner' and v_role = 'staff' and v_branch = public.my_branch() then
    null;
  else
    raise exception 'not allowed' using errcode = '42501';
  end if;

  delete from auth.mfa_factors where user_id = p_user;
  delete from auth.sessions where user_id = p_user;
  insert into public.mfa_reset_log(actor_id, target_id, target_role) values (auth.uid(), p_user, v_role);
end;
$$;
revoke all on function public.reset_user_mfa(uuid) from public, anon;
grant execute on function public.reset_user_mfa(uuid) to authenticated;
