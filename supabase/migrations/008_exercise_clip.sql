-- 008: 영상의 일부 구간(시작~끝 초)만 운동으로 사용
alter table public.custom_exercises add column if not exists start_sec int not null default 0 check (start_sec between 0 and 43200);
alter table public.custom_exercises add column if not exists end_sec int check (end_sec is null or (end_sec between 1 and 43200));
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'custom_exercises_clip_ok') then
    alter table public.custom_exercises add constraint custom_exercises_clip_ok check (end_sec is null or end_sec > start_sec);
  end if;
end $$;

drop function if exists public.exercise_add(text,text,text,text,text,int,text,int,text,text);
create or replace function public.exercise_add(
  p_category text, p_title text, p_effect text, p_cue text, p_video text,
  p_reps int, p_unit text, p_rep_ms int, p_difficulty text, p_gear text,
  p_start int default 0, p_end int default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_role public.app_role := public.my_role(); v_id uuid; v_scope text; v_branch uuid;
begin
  if auth.uid() is null or not public.is_mfa() then raise exception 'MFA required' using errcode = '42501'; end if;
  if v_role = 'admin' then v_scope := 'global'; v_branch := null;
  elsif v_role = 'owner' and public.my_branch() is not null then v_scope := 'branch'; v_branch := public.my_branch();
  else raise exception 'not allowed' using errcode = '42501'; end if;
  if (select count(*) from public.custom_exercises where created_by = auth.uid()) >= 200 then
    raise exception 'exercise limit';
  end if;
  insert into public.custom_exercises(scope, branch_id, category_id, title, effect, cue, video_id, reps, unit, rep_ms, difficulty, gear, start_sec, end_sec, created_by)
  values (v_scope, v_branch, trim(p_category), trim(p_title), coalesce(trim(p_effect), ''), coalesce(trim(p_cue), ''), trim(p_video),
          p_reps, p_unit, p_rep_ms, p_difficulty, coalesce(nullif(trim(p_gear), ''), '맨몸'), coalesce(p_start, 0), p_end, auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.exercise_add(text,text,text,text,text,int,text,int,text,text,int,int) from public, anon;
grant execute on function public.exercise_add(text,text,text,text,text,int,text,int,text,text,int,int) to authenticated;
