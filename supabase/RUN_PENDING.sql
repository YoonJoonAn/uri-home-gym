-- ============================================================
-- 한 번에 실행용: 007 + 009 + 010 + 011 + 012
-- 전제: 001~006, 008 은 이미 실행됨. SQL Editor 에 통째로 붙여넣고 Run (여러 번 실행해도 안전)
-- ============================================================

-- ----- 007_ai_quota -----
-- 007: AI 기능 일일 사용 한도 (비용 폭주 방지)
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  count int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

-- 호출 1회 차감. 한도를 넘으면 예외(quota exceeded). 남은 횟수를 돌려줍니다.
create or replace function public.ai_quota_take(p_limit int) returns int
language plpgsql security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'Asia/Seoul')::date; v_count int;
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  if p_limit is null or p_limit < 1 or p_limit > 200 then raise exception 'bad limit'; end if;
  insert into public.ai_usage(user_id, day, count) values (auth.uid(), v_day, 1)
  on conflict (user_id, day) do update set count = public.ai_usage.count + 1
  returning count into v_count;
  if v_count > p_limit then
    update public.ai_usage set count = p_limit where user_id = auth.uid() and day = v_day;
    raise exception 'quota exceeded';
  end if;
  return p_limit - v_count;
end;
$$;
revoke all on function public.ai_quota_take(int) from public, anon;
grant execute on function public.ai_quota_take(int) to authenticated;

-- ----- 009_exercise_file -----
-- 009: 유튜브 대신 업로드한 영상 파일(mp4/webm)로 운동 등록
alter table public.custom_exercises alter column video_id drop not null;
alter table public.custom_exercises add column if not exists video_path text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'custom_exercises_path_fmt') then
    alter table public.custom_exercises add constraint custom_exercises_path_fmt
      check (video_path is null or video_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm)$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'custom_exercises_one_source') then
    alter table public.custom_exercises add constraint custom_exercises_one_source
      check ((video_id is not null) <> (video_path is not null));
  end if;
end $$;

drop function if exists public.exercise_add(text,text,text,text,text,int,text,int,text,text,int,int);
create or replace function public.exercise_add(
  p_category text, p_title text, p_effect text, p_cue text, p_video text,
  p_reps int, p_unit text, p_rep_ms int, p_difficulty text, p_gear text,
  p_start int default 0, p_end int default null, p_path text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_role public.app_role := public.my_role(); v_id uuid; v_scope text; v_branch uuid;
begin
  if auth.uid() is null or not public.is_mfa() then raise exception 'MFA required' using errcode = '42501'; end if;
  if v_role = 'admin' then v_scope := 'global'; v_branch := null;
  elsif v_role = 'owner' and public.my_branch() is not null then v_scope := 'branch'; v_branch := public.my_branch();
  else raise exception 'not allowed' using errcode = '42501'; end if;
  -- 업로드 파일은 반드시 내 폴더(내 uid)에 있어야 함
  if p_path is not null and split_part(p_path, '/', 1) <> auth.uid()::text then
    raise exception 'bad path' using errcode = '42501';
  end if;
  if (select count(*) from public.custom_exercises where created_by = auth.uid()) >= 200 then
    raise exception 'exercise limit';
  end if;
  insert into public.custom_exercises(scope, branch_id, category_id, title, effect, cue, video_id, video_path, reps, unit, rep_ms, difficulty, gear, start_sec, end_sec, created_by)
  values (v_scope, v_branch, trim(p_category), trim(p_title), coalesce(trim(p_effect), ''), coalesce(trim(p_cue), ''),
          nullif(trim(coalesce(p_video, '')), ''), p_path,
          p_reps, p_unit, p_rep_ms, p_difficulty, coalesce(nullif(trim(p_gear), ''), '맨몸'), coalesce(p_start, 0), p_end, auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.exercise_add(text,text,text,text,text,int,text,int,text,text,int,int,text) from public, anon;
grant execute on function public.exercise_add(text,text,text,text,text,int,text,int,text,text,int,int,text) to authenticated;

-- ----- 010_storage -----
-- 010: 운동 영상 파일 저장소 (Supabase Storage)
--  - 버킷 exercise-videos: 읽기는 공개 URL(파일명이 추측 불가능한 uuid), 파일당 50MB, mp4/webm 만
--  - 업로드: 관리자·사장님 + OTP(aal2) 통과 + 내 uid 폴더에만
--  - 삭제: 본인 폴더의 파일 또는 관리자
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('exercise-videos', 'exercise-videos', true, 52428800, array['video/mp4', 'video/webm'])
on conflict (id) do update set public = true, file_size_limit = 52428800, allowed_mime_types = array['video/mp4', 'video/webm'];

drop policy if exists ev_insert on storage.objects;
create policy ev_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'exercise-videos' and public.is_mfa() and public.my_role() in ('admin', 'owner')
  and (storage.foldername(name))[1] = auth.uid()::text
);
drop policy if exists ev_delete on storage.objects;
create policy ev_delete on storage.objects for delete to authenticated using (
  bucket_id = 'exercise-videos' and public.is_mfa()
  and ((storage.foldername(name))[1] = auth.uid()::text or public.my_role() = 'admin')
);

-- ----- 011_inbody -----
-- 011: 인바디(체성분) 측정 기록 — 본인만 조회·수정·삭제
create table if not exists public.inbody_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  measured_on date not null,
  weight numeric(5,1) not null check (weight between 20 and 300),
  smm numeric(4,1) not null check (smm between 5 and 100),            -- 골격근량(kg)
  fat_mass numeric(4,1) check (fat_mass is null or fat_mass between 1 and 200),
  pbf numeric(4,1) check (pbf is null or pbf between 1 and 80),        -- 체지방률(%)
  bmi numeric(4,1) check (bmi is null or bmi between 8 and 80),
  visceral_area numeric(5,1) check (visceral_area is null or visceral_area between 1 and 500), -- 내장지방 면적(cm²)
  ecw_ratio numeric(4,3) check (ecw_ratio is null or ecw_ratio between 0.2 and 0.6), -- 세포외수분비
  bmr int check (bmr is null or bmr between 500 and 5000),
  score int check (score is null or score between 0 and 150),
  created_at timestamptz not null default now(),
  unique (user_id, measured_on)
);
alter table public.inbody_records enable row level security;
drop policy if exists ib_select on public.inbody_records;
drop policy if exists ib_insert on public.inbody_records;
drop policy if exists ib_update on public.inbody_records;
drop policy if exists ib_delete on public.inbody_records;
create policy ib_select on public.inbody_records for select to authenticated using (user_id = auth.uid());
create policy ib_insert on public.inbody_records for insert to authenticated with check (
  user_id = auth.uid() and (select count(*) from public.inbody_records r where r.user_id = auth.uid()) < 1000
);
create policy ib_update on public.inbody_records for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy ib_delete on public.inbody_records for delete to authenticated using (user_id = auth.uid());
revoke all on public.inbody_records from anon, authenticated;
grant select, insert, update, delete on public.inbody_records to authenticated;

-- ----- 012_ai_motion_quota -----
-- 012: 비용이 큰 AI 기능(모션 영상 생성)용 종류별 일일 한도
create table if not exists public.ai_usage_kind (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  kind text not null,
  count int not null default 0,
  primary key (user_id, day, kind)
);
alter table public.ai_usage_kind enable row level security;
revoke all on public.ai_usage_kind from anon, authenticated;

create or replace function public.ai_quota_take_kind(p_kind text, p_limit int) returns int
language plpgsql security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'Asia/Seoul')::date; v_count int;
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  if p_kind is null or char_length(p_kind) > 30 or p_limit is null or p_limit < 1 or p_limit > 50 then raise exception 'bad args'; end if;
  insert into public.ai_usage_kind(user_id, day, kind, count) values (auth.uid(), v_day, p_kind, 1)
  on conflict (user_id, day, kind) do update set count = public.ai_usage_kind.count + 1
  returning count into v_count;
  if v_count > p_limit then
    update public.ai_usage_kind set count = p_limit where user_id = auth.uid() and day = v_day and kind = p_kind;
    raise exception 'quota exceeded';
  end if;
  return p_limit - v_count;
end;
$$;
revoke all on function public.ai_quota_take_kind(text, int) from public, anon;
grant execute on function public.ai_quota_take_kind(text, int) to authenticated;
