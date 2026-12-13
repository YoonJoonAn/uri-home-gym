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
