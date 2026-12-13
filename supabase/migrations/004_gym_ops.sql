-- =====================================================================
-- 004: 지점 운영 — 회원권 · 회원 출석 · 알바 출퇴근 · 직원 호출 (지점별 서버 저장)
-- 001~003 실행 후 이어서 실행하세요. (여러 번 실행해도 안전)
-- 보안 원칙
--  1) 쓰기는 전부 서버 함수(RPC)로만: 클라이언트가 표를 직접 INSERT/UPDATE/DELETE 할 수 없다.
--  2) 사장님·알바 기능은 MFA(Google OTP, aal2) 통과 + "자기 지점"일 때만 동작한다.
--  3) 일반회원은 자기 회원권·출석·호출만 볼 수 있다.
--  4) 시각·날짜는 서버(한국 시간)가 정한다 (기기 시계 조작 방지).
-- =====================================================================

-- ---------- 표 ----------
create table if not exists public.branch_members (
  branch_id   uuid not null references public.branches(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  expire_date date not null,
  fee_paid    boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (branch_id, user_id),
  unique (user_id)                       -- 한 회원은 한 지점에만 소속
);

create table if not exists public.member_checkins (
  user_id    uuid not null references auth.users(id) on delete cascade,
  branch_id  uuid not null references public.branches(id) on delete cascade,
  day        date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
create index if not exists member_checkins_branch_day_idx on public.member_checkins (branch_id, day desc);

create table if not exists public.staff_attendance (
  id        bigint generated always as identity primary key,
  branch_id uuid not null references public.branches(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  kind      text not null check (kind in ('in', 'out')),
  at        timestamptz not null default now()
);
create index if not exists staff_attendance_branch_at_idx on public.staff_attendance (branch_id, at desc);
create index if not exists staff_attendance_user_at_idx   on public.staff_attendance (user_id, at desc);

create table if not exists public.staff_calls (
  id        bigint generated always as identity primary key,
  branch_id uuid not null references public.branches(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  message   text not null check (char_length(message) between 1 and 200),
  status    text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now(),
  done_at   timestamptz,
  done_by   uuid references auth.users(id) on delete set null
);
create index if not exists staff_calls_branch_idx on public.staff_calls (branch_id, created_at desc);
create index if not exists staff_calls_sender_idx on public.staff_calls (sender_id, created_at desc);

alter table public.branch_members   enable row level security;
alter table public.member_checkins  enable row level security;
alter table public.staff_attendance enable row level security;
alter table public.staff_calls      enable row level security;

-- ---------- 헬퍼 ----------
-- 한국 시간 기준 오늘
create or replace function public.kst_today() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Seoul')::date $$;

-- 내가 이 지점의 사장님/알바이고 MFA 를 통과했는가
create or replace function public.is_branch_staff(p_branch uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_branch is not null
     and coalesce(public.my_role() in ('owner', 'staff'), false)
     and public.is_mfa()
     and public.my_branch() = p_branch;
$$;

-- 내가 이 지점의 회원인가
create or replace function public.is_branch_member(p_branch uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.branch_members where branch_id = p_branch and user_id = auth.uid());
$$;

-- ---------- 조회 정책 (쓰기 정책은 없음 → RPC 로만 변경) ----------
drop policy if exists bm_select on public.branch_members;
create policy bm_select on public.branch_members for select to authenticated
  using (user_id = auth.uid() or public.is_branch_staff(branch_id));

drop policy if exists ci_select on public.member_checkins;
create policy ci_select on public.member_checkins for select to authenticated
  using (user_id = auth.uid() or public.is_branch_staff(branch_id));

drop policy if exists sa_select on public.staff_attendance;
create policy sa_select on public.staff_attendance for select to authenticated
  using (user_id = auth.uid() or (public.my_role() = 'owner' and public.is_branch_staff(branch_id)));

drop policy if exists sc_select on public.staff_calls;
create policy sc_select on public.staff_calls for select to authenticated
  using (sender_id = auth.uid() or public.is_branch_staff(branch_id));

-- 소속 회원은 자기 지점의 이름·공지를 볼 수 있다
drop policy if exists branches_select_as_member on public.branches;
create policy branches_select_as_member on public.branches for select to authenticated
  using (public.is_branch_member(id));

revoke all on public.branch_members, public.member_checkins, public.staff_attendance, public.staff_calls
  from anon, authenticated, public;
grant select on public.branch_members, public.member_checkins, public.staff_attendance, public.staff_calls to authenticated;

-- ---------- RPC: 사장님/알바 ----------
-- 우리 지점 회원 목록 (닉네임·회원권만 노출. 생년월일·성별 등은 노출하지 않음)
create or replace function public.branch_member_list()
returns table (user_id uuid, nickname text, expire_date date, fee_paid boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if coalesce(public.my_role() not in ('owner', 'staff'), true) or not public.is_mfa() then
    raise exception 'staff MFA required' using errcode = '42501';
  end if;
  return query
    select bm.user_id, p.nickname, bm.expire_date, bm.fee_paid
      from public.branch_members bm join public.profiles p on p.id = bm.user_id
     where bm.branch_id = public.my_branch()
     order by p.nickname;
end;
$$;

-- 닉네임으로 회원 등록 (일반회원만, 한 지점에만)
create or replace function public.branch_add_member(p_nickname text, p_expire date) returns void
language plpgsql security definer set search_path = '' as $$
declare v_branch uuid := public.my_branch(); v_target uuid; v_role public.app_role; v_today date := public.kst_today();
begin
  if coalesce(public.my_role() not in ('owner', 'staff'), true) or not public.is_mfa() or v_branch is null then
    raise exception 'staff MFA required' using errcode = '42501';
  end if;
  if p_expire is null or p_expire < v_today or p_expire > v_today + 366 then
    raise exception 'expire date out of range';
  end if;
  select p.id into v_target from public.profiles p where p.nickname = trim(p_nickname);
  if v_target is null then raise exception 'nickname not found'; end if;
  select role into v_role from public.user_roles where user_id = v_target;
  if v_role <> 'member' then raise exception 'target must be a plain member (current: %)', v_role; end if;
  if (select count(*) from public.branch_members where branch_id = v_branch) >= 2000 then
    raise exception 'member limit reached' using errcode = '54000';
  end if;
  begin
    insert into public.branch_members (branch_id, user_id, expire_date) values (v_branch, v_target, p_expire);
  exception when unique_violation then
    raise exception 'already registered';
  end;
end;
$$;

-- 만료일/납부 상태 직접 지정: 사장님만
create or replace function public.branch_set_member(p_user uuid, p_expire date, p_paid boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_today date := public.kst_today();
begin
  if public.my_role() is distinct from 'owner' or not public.is_mfa() then
    raise exception 'owner MFA required' using errcode = '42501';
  end if;
  if p_expire is null or p_expire < v_today - 366 or p_expire > v_today + 731 then
    raise exception 'expire date out of range';
  end if;
  update public.branch_members set expire_date = p_expire, fee_paid = coalesce(p_paid, fee_paid), updated_at = now()
   where branch_id = public.my_branch() and user_id = p_user;
  if not found then raise exception 'member not found'; end if;
end;
$$;

-- 이용권 연장: 알바는 +1일만, 사장님은 최대 +31일
create or replace function public.branch_extend_member(p_user uuid, p_days int) returns date
language plpgsql security definer set search_path = '' as $$
declare v_role public.app_role := public.my_role(); v_new date; v_max int;
begin
  if coalesce(v_role not in ('owner', 'staff'), true) or not public.is_mfa() then
    raise exception 'staff MFA required' using errcode = '42501';
  end if;
  v_max := case when v_role = 'owner' then 31 else 1 end;
  if p_days is null or p_days < 1 or p_days > v_max then
    raise exception 'days must be 1..%', v_max;
  end if;
  update public.branch_members set expire_date = expire_date + p_days, updated_at = now()
   where branch_id = public.my_branch() and user_id = p_user
     and expire_date + p_days <= public.kst_today() + 731
   returning expire_date into v_new;
  if v_new is null then raise exception 'member not found or limit exceeded'; end if;
  return v_new;
end;
$$;

create or replace function public.branch_remove_member(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() is distinct from 'owner' or not public.is_mfa() then
    raise exception 'owner MFA required' using errcode = '42501';
  end if;
  delete from public.branch_members where branch_id = public.my_branch() and user_id = p_user;
end;
$$;

-- 알바/사장님 출퇴근 (서버 시각 기록, 같은 동작 연속 불가)
create or replace function public.staff_clock(p_kind text) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare v_branch uuid := public.my_branch(); v_last text; v_at timestamptz;
begin
  if coalesce(public.my_role() not in ('owner', 'staff'), true) or not public.is_mfa() or v_branch is null then
    raise exception 'staff MFA required' using errcode = '42501';
  end if;
  if p_kind not in ('in', 'out') then raise exception 'invalid kind'; end if;
  select kind into v_last from public.staff_attendance where user_id = auth.uid() order by at desc, id desc limit 1;
  if v_last is not distinct from p_kind then raise exception 'already %', p_kind; end if;
  if p_kind = 'out' and v_last is null then raise exception 'no clock-in'; end if;
  insert into public.staff_attendance (branch_id, user_id, kind) values (v_branch, auth.uid(), p_kind) returning at into v_at;
  return v_at;
end;
$$;

-- 직원 호출 처리 완료
create or replace function public.staff_resolve_call(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(public.my_role() not in ('owner', 'staff'), true) or not public.is_mfa() then
    raise exception 'staff MFA required' using errcode = '42501';
  end if;
  update public.staff_calls set status = 'done', done_at = now(), done_by = auth.uid()
   where id = p_id and branch_id = public.my_branch() and status = 'open';
  if not found then raise exception 'call not found'; end if;
end;
$$;

-- ---------- RPC: 일반회원 ----------
-- 오늘 출석 체크 (이용권이 유효할 때만, 하루 한 번)
create or replace function public.member_checkin() returns date
language plpgsql security definer set search_path = '' as $$
declare v_bm public.branch_members; v_today date := public.kst_today();
begin
  select * into v_bm from public.branch_members where user_id = auth.uid();
  if v_bm.user_id is null then raise exception 'not a branch member'; end if;
  if v_bm.expire_date < v_today or not v_bm.fee_paid then raise exception 'membership expired'; end if;
  insert into public.member_checkins (user_id, branch_id, day) values (auth.uid(), v_bm.branch_id, v_today)
    on conflict (user_id, day) do nothing;
  return v_today;
end;
$$;

-- 직원 호출 (미처리 3건까지, 10초에 1건)
create or replace function public.member_call(p_msg text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_branch uuid; v_msg text := trim(coalesce(p_msg, ''));
begin
  select branch_id into v_branch from public.branch_members where user_id = auth.uid();
  if v_branch is null then raise exception 'not a branch member'; end if;
  if char_length(v_msg) not between 1 and 200 then raise exception 'message length 1..200'; end if;
  if (select count(*) from public.staff_calls where sender_id = auth.uid() and status = 'open') >= 3 then
    raise exception 'too many open calls';
  end if;
  if exists (select 1 from public.staff_calls where sender_id = auth.uid() and created_at > now() - interval '10 seconds') then
    raise exception 'too fast';
  end if;
  insert into public.staff_calls (branch_id, sender_id, message) values (v_branch, auth.uid(), v_msg);
end;
$$;

-- ---------- 실행 권한: 익명 차단, 로그인 회원만 ----------
revoke execute on function
  public.kst_today(), public.is_branch_staff(uuid), public.is_branch_member(uuid),
  public.branch_member_list(), public.branch_add_member(text, date), public.branch_set_member(uuid, date, boolean),
  public.branch_extend_member(uuid, int), public.branch_remove_member(uuid), public.staff_clock(text),
  public.staff_resolve_call(bigint), public.member_checkin(), public.member_call(text)
  from public, anon;
grant execute on function
  public.kst_today(), public.is_branch_staff(uuid), public.is_branch_member(uuid),
  public.branch_member_list(), public.branch_add_member(text, date), public.branch_set_member(uuid, date, boolean),
  public.branch_extend_member(uuid, int), public.branch_remove_member(uuid), public.staff_clock(text),
  public.staff_resolve_call(bigint), public.member_checkin(), public.member_call(text)
  to authenticated;
