-- =====================================================================
-- 003: 운동 기록 · 메모 · 내 신체정보/설정 서버 저장 (회원 본인만 접근)
-- 001, 002 실행 후 이어서 실행하세요. (여러 번 실행해도 안전)
-- 보안: RLS 로 "자기 행"만 읽기/쓰기, 익명(anon)은 전부 차단, 행 수·크기 상한으로 남용 방지
-- =====================================================================

-- ---------- 운동 기록 ----------
create table if not exists public.workout_logs (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references auth.users(id) on delete cascade,
  client_id     text not null check (char_length(client_id) between 8 and 64),
  log_date      date not null,
  title         text not null check (char_length(title) between 1 and 100),
  reps          integer not null check (reps between 0 and 100000),
  kcal          integer not null check (kcal between 0 and 20000),
  muscle_gain_g numeric(8,1) not null check (muscle_gain_g between 0 and 5000),
  created_at    timestamptz not null default now(),
  unique (user_id, client_id)
);
create index if not exists workout_logs_user_date_idx on public.workout_logs (user_id, log_date desc);

-- ---------- 운동 메모 ----------
create table if not exists public.workout_memos (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  client_id  text not null check (char_length(client_id) between 8 and 64),
  memo_date  date not null,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  unique (user_id, client_id)
);
create index if not exists workout_memos_user_date_idx on public.workout_memos (user_id, memo_date desc);

-- ---------- 내 설정(신체정보 · 홈트 기구 · 운동 환경) : 회원당 1행 ----------
create table if not exists public.user_settings (
  user_id           uuid primary key references auth.users(id) on delete cascade,
  body              jsonb not null default '{}'::jsonb
                      check (jsonb_typeof(body) = 'object' and octet_length(body::text) <= 2000),
  home_equip        jsonb not null default '[]'::jsonb
                      check (jsonb_typeof(home_equip) = 'array' and octet_length(home_equip::text) <= 4000),
  env_mode          text not null default 'home' check (env_mode in ('home', 'gym')),
  client_updated_at timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ---------- 한 회원이 저장할 수 있는 행 수 상한 (남용·용량 방지) ----------
create or replace function public.enforce_row_cap() returns trigger
language plpgsql set search_path = '' as $$
declare v_cap int := tg_argv[0]::int; v_cnt int;
begin
  execute format('select count(*) from %I.%I where user_id = $1', tg_table_schema, tg_table_name)
    into v_cnt using new.user_id;
  if v_cnt >= v_cap then
    raise exception 'row limit reached for %', tg_table_name using errcode = '54000';
  end if;
  return new;
end;
$$;

drop trigger if exists workout_logs_cap on public.workout_logs;
create trigger workout_logs_cap before insert on public.workout_logs
  for each row execute function public.enforce_row_cap(20000);
drop trigger if exists workout_memos_cap on public.workout_memos;
create trigger workout_memos_cap before insert on public.workout_memos
  for each row execute function public.enforce_row_cap(5000);

-- ---------- RLS: 본인 행만 ----------
alter table public.workout_logs  enable row level security;
alter table public.workout_memos enable row level security;
alter table public.user_settings enable row level security;

drop policy if exists logs_select_own on public.workout_logs;
create policy logs_select_own on public.workout_logs for select to authenticated using (user_id = auth.uid());
drop policy if exists logs_insert_own on public.workout_logs;
create policy logs_insert_own on public.workout_logs for insert to authenticated with check (user_id = auth.uid());
drop policy if exists logs_delete_own on public.workout_logs;
create policy logs_delete_own on public.workout_logs for delete to authenticated using (user_id = auth.uid());

drop policy if exists memos_select_own on public.workout_memos;
create policy memos_select_own on public.workout_memos for select to authenticated using (user_id = auth.uid());
drop policy if exists memos_insert_own on public.workout_memos;
create policy memos_insert_own on public.workout_memos for insert to authenticated with check (user_id = auth.uid());
drop policy if exists memos_delete_own on public.workout_memos;
create policy memos_delete_own on public.workout_memos for delete to authenticated using (user_id = auth.uid());

drop policy if exists settings_select_own on public.user_settings;
create policy settings_select_own on public.user_settings for select to authenticated using (user_id = auth.uid());
drop policy if exists settings_insert_own on public.user_settings;
create policy settings_insert_own on public.user_settings for insert to authenticated with check (user_id = auth.uid());
drop policy if exists settings_update_own on public.user_settings;
create policy settings_update_own on public.user_settings for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- 권한: 익명 전면 차단, 로그인 회원은 필요한 동작만 ----------
revoke all on public.workout_logs, public.workout_memos, public.user_settings from anon, authenticated, public;
grant select, insert, delete on public.workout_logs  to authenticated;
grant select, insert, delete on public.workout_memos to authenticated;
grant select, insert, update on public.user_settings to authenticated;
