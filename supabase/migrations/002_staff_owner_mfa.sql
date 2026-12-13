-- =====================================================================
-- 002: 사장님·알바도 MFA(Google OTP, aal2) 통과 시에만 권한 동작
-- 001 실행 후 이어서 실행하세요. (여러 번 실행해도 안전)
-- =====================================================================

-- MFA 완료 여부 (JWT 의 aal 클레임)
create or replace function public.is_mfa() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;
grant execute on function public.is_mfa() to authenticated;

-- 사장님: 구성원 조회 / 지점 수정은 MFA 필수
drop policy if exists profiles_select_owner on public.profiles;
create policy profiles_select_owner on public.profiles for select to authenticated using (
  public.my_role() = 'owner' and public.is_mfa()
  and exists (select 1 from public.user_roles r
               where r.user_id = profiles.id and r.branch_id = public.my_branch())
);

drop policy if exists roles_select_owner on public.user_roles;
create policy roles_select_owner on public.user_roles for select to authenticated using (
  public.my_role() = 'owner' and public.is_mfa() and branch_id = public.my_branch()
);

drop policy if exists branches_update_owner on public.branches;
create policy branches_update_owner on public.branches for update to authenticated
  using (owner_id = auth.uid() and public.is_mfa())
  with check (owner_id = auth.uid() and public.is_mfa());

-- 지점 정보 조회: 일반회원은 MFA 불필요, 알바·사장님은 MFA 필요
drop policy if exists branches_select_member on public.branches;
create policy branches_select_member on public.branches for select to authenticated using (
  id = public.my_branch()
  and (public.my_role() = 'member' or public.is_mfa())
);

-- 알바 등록/해제 RPC: 사장님 + MFA
create or replace function public.owner_add_staff(p_nickname text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_target uuid; v_role public.app_role;
begin
  if public.my_role() <> 'owner' or not public.is_mfa() then
    raise exception 'owner MFA required' using errcode = '42501';
  end if;
  select p.id into v_target from public.profiles p where p.nickname = trim(p_nickname);
  if v_target is null then raise exception 'nickname not found'; end if;
  select role into v_role from public.user_roles where user_id = v_target;
  if v_role <> 'member' then raise exception 'target must be a plain member (current: %)', v_role; end if;
  update public.user_roles set role = 'staff', branch_id = public.my_branch(), updated_at = now()
   where user_id = v_target;
end;
$$;

create or replace function public.owner_remove_staff(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() <> 'owner' or not public.is_mfa() then
    raise exception 'owner MFA required' using errcode = '42501';
  end if;
  update public.user_roles set role = 'member', branch_id = null, updated_at = now()
   where user_id = p_user and role = 'staff' and branch_id = public.my_branch();
end;
$$;
