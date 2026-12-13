-- =====================================================================
-- 우리집 헬린이 · 권한 구조 (admin / owner / staff / member)
-- 원칙
--  1) 권한(role)은 오직 서버 함수로만 바꿀 수 있다. 클라이언트 직접 쓰기 금지.
--  2) 회원가입으로는 항상 'member' 만 만들어진다 (가입 데이터의 role 값은 무시).
--  3) admin 기능은 MFA(aal2) 로그인 상태에서만 동작한다.
--  4) 모든 테이블은 RLS 활성화. 정책이 없으면 접근 불가(기본 거부).
-- =====================================================================

create type public.app_role as enum ('admin', 'owner', 'staff', 'member');

create table public.branches (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 60),
  notice     text not null default '' check (char_length(notice) <= 300),
  owner_id   uuid unique references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  nickname   text not null unique check (char_length(nickname) between 2 and 20),
  gender     text check (gender in ('M', 'F')),
  birth      date,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  role       public.app_role not null default 'member',
  branch_id  uuid references public.branches(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.branches   enable row level security;
alter table public.profiles   enable row level security;
alter table public.user_roles enable row level security;

-- ---------------------------------------------------------------------
-- 헬퍼 함수 (RLS 재귀 방지를 위해 security definer)
-- ---------------------------------------------------------------------
create function public.is_admin_mfa() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select true from public.user_roles
                    where user_id = auth.uid() and role = 'admin'), false)
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

create function public.my_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select role from public.user_roles where user_id = auth.uid();
$$;

create function public.my_branch() returns uuid
language sql stable security definer set search_path = '' as $$
  select branch_id from public.user_roles where user_id = auth.uid();
$$;

-- ---------------------------------------------------------------------
-- 가입 시 프로필 + member 역할 자동 생성 (role 은 절대 메타데이터에서 읽지 않음)
-- ---------------------------------------------------------------------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_nick   text := nullif(trim(new.raw_user_meta_data ->> 'nickname'), '');
  v_gender text := new.raw_user_meta_data ->> 'gender';
  v_birth  date;
begin
  begin
    v_birth := nullif(new.raw_user_meta_data ->> 'birth', '')::date;
  exception when others then
    v_birth := null;
  end;
  if v_gender not in ('M', 'F') then v_gender := null; end if;
  if v_nick is null or char_length(v_nick) not between 2 and 20 then
    v_nick := 'user_' || left(replace(new.id::text, '-', ''), 8);
  end if;
  insert into public.profiles (id, nickname, gender, birth) values (new.id, v_nick, v_gender, v_birth);
  insert into public.user_roles (user_id, role) values (new.id, 'member');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- RLS 정책
-- ---------------------------------------------------------------------
-- profiles: 본인 / admin(MFA) / 같은 지점 사장님만 조회. 수정은 본인만(역할 컬럼 없음).
create policy profiles_select_own   on public.profiles for select to authenticated using (id = auth.uid());
create policy profiles_select_admin on public.profiles for select to authenticated using (public.is_admin_mfa());
create policy profiles_select_owner on public.profiles for select to authenticated using (
  public.my_role() = 'owner'
  and exists (select 1 from public.user_roles r
               where r.user_id = profiles.id and r.branch_id = public.my_branch())
);
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- user_roles: 조회만 허용. 쓰기 정책 없음 → 아래 RPC 로만 변경 가능.
create policy roles_select_own   on public.user_roles for select to authenticated using (user_id = auth.uid());
create policy roles_select_admin on public.user_roles for select to authenticated using (public.is_admin_mfa());
create policy roles_select_owner on public.user_roles for select to authenticated using (
  public.my_role() = 'owner' and branch_id = public.my_branch()
);

-- branches: admin 전체 / 소속 지점 구성원 조회, 사장님은 자기 지점 이름·공지만 수정
create policy branches_select_admin  on public.branches for select to authenticated using (public.is_admin_mfa());
create policy branches_select_member on public.branches for select to authenticated using (id = public.my_branch());
create policy branches_update_owner  on public.branches for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- ---------------------------------------------------------------------
-- 테이블 권한: 필요한 것만 열고 나머지는 모두 회수
-- ---------------------------------------------------------------------
revoke all on public.profiles, public.user_roles, public.branches from anon, authenticated;
grant select on public.user_roles to authenticated;
grant select on public.profiles   to authenticated;
grant update (nickname, gender, birth) on public.profiles to authenticated;
grant select on public.branches   to authenticated;
grant update (name, notice) on public.branches to authenticated;

-- ---------------------------------------------------------------------
-- 권한 변경 RPC (모두 security definer + 호출자 검증)
-- ---------------------------------------------------------------------
-- admin: 회원을 사장님으로 지정하고 새 지점 생성
create function public.admin_assign_owner(p_user uuid, p_branch_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_branch uuid; v_role public.app_role;
begin
  if not public.is_admin_mfa() then raise exception 'admin MFA required' using errcode = '42501'; end if;
  select role into v_role from public.user_roles where user_id = p_user;
  if v_role is null then raise exception 'user not found'; end if;
  if v_role <> 'member' then raise exception 'only a plain member can become owner (current: %)', v_role; end if;
  insert into public.branches (name, owner_id) values (trim(p_branch_name), p_user) returning id into v_branch;
  update public.user_roles set role = 'owner', branch_id = v_branch, updated_at = now() where user_id = p_user;
  return v_branch;
end;
$$;

-- admin: 사장님 권한 회수 (지점은 남기고 소유자만 비움)
create function public.admin_revoke_owner(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin_mfa() then raise exception 'admin MFA required' using errcode = '42501'; end if;
  update public.branches set owner_id = null where owner_id = p_user;
  update public.user_roles set role = 'member', branch_id = null, updated_at = now()
   where user_id = p_user and role = 'owner';
end;
$$;

-- 사장님: 닉네임으로 알바 등록 (일반회원만 가능, 자기 지점에 소속)
create function public.owner_add_staff(p_nickname text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_target uuid; v_role public.app_role;
begin
  if public.my_role() <> 'owner' then raise exception 'owner only' using errcode = '42501'; end if;
  select p.id into v_target from public.profiles p where p.nickname = trim(p_nickname);
  if v_target is null then raise exception 'nickname not found'; end if;
  select role into v_role from public.user_roles where user_id = v_target;
  if v_role <> 'member' then raise exception 'target must be a plain member (current: %)', v_role; end if;
  update public.user_roles set role = 'staff', branch_id = public.my_branch(), updated_at = now()
   where user_id = v_target;
end;
$$;

-- 사장님: 자기 지점 알바 해제
create function public.owner_remove_staff(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() <> 'owner' then raise exception 'owner only' using errcode = '42501'; end if;
  update public.user_roles set role = 'member', branch_id = null, updated_at = now()
   where user_id = p_user and role = 'staff' and branch_id = public.my_branch();
end;
$$;

-- 가입 전(비로그인) 닉네임 중복 확인용: 사용 가능 여부(true/false)만 반환
create function public.nickname_available(p_nickname text) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where nickname = trim(p_nickname));
$$;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.nickname_available(text) to anon, authenticated;
grant execute on function public.admin_assign_owner(uuid, text), public.admin_revoke_owner(uuid),
  public.owner_add_staff(text), public.owner_remove_staff(uuid) to authenticated;
-- 헬퍼 함수는 RLS 평가용이므로 authenticated 에게도 실행 허용
grant execute on function public.is_admin_mfa(), public.my_role(), public.my_branch() to authenticated;
