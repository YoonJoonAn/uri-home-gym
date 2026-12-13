-- 006: 관리자·사장님이 유튜브 영상으로 운동 등록
--  - 관리자(OTP) 등록 → 전체 회원에게 표시 (scope = 'global')
--  - 사장님(OTP) 등록 → 자기 지점 회원·알바·사장님에게만 표시 (scope = 'branch')
--  - 영상은 유튜브 ID(11자)만 저장, 앱 안에서 재생. 모든 쓰기는 RPC 로만.

create table if not exists public.custom_exercises (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('global', 'branch')),
  branch_id uuid references public.branches(id) on delete cascade,
  category_id text not null check (char_length(category_id) between 1 and 40),
  title text not null check (char_length(title) between 1 and 60),
  effect text not null default '' check (char_length(effect) <= 120),
  cue text not null default '' check (char_length(cue) <= 300),
  video_id text not null check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  reps int not null default 10 check (reps between 1 and 300),
  unit text not null default '회' check (unit in ('회', '초')),
  rep_ms int not null default 3000 check (rep_ms between 500 and 20000),
  difficulty text not null default '보통' check (difficulty in ('쉬움', '보통', '어려움')),
  gear text not null default '맨몸' check (char_length(gear) <= 40),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check ((scope = 'global' and branch_id is null) or (scope = 'branch' and branch_id is not null))
);
create index if not exists custom_exercises_branch_idx on public.custom_exercises(branch_id);
alter table public.custom_exercises enable row level security;

drop policy if exists ce_select on public.custom_exercises;
create policy ce_select on public.custom_exercises for select to authenticated using (
  scope = 'global'
  or public.is_admin_mfa()
  or (branch_id is not null and (public.my_branch() = branch_id or public.is_branch_member(branch_id)))
);
revoke all on public.custom_exercises from anon, authenticated;
grant select on public.custom_exercises to authenticated;

create or replace function public.exercise_add(
  p_category text, p_title text, p_effect text, p_cue text, p_video text,
  p_reps int, p_unit text, p_rep_ms int, p_difficulty text, p_gear text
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
  insert into public.custom_exercises(scope, branch_id, category_id, title, effect, cue, video_id, reps, unit, rep_ms, difficulty, gear, created_by)
  values (v_scope, v_branch, trim(p_category), trim(p_title), coalesce(trim(p_effect), ''), coalesce(trim(p_cue), ''), trim(p_video),
          p_reps, p_unit, p_rep_ms, p_difficulty, coalesce(nullif(trim(p_gear), ''), '맨몸'), auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.exercise_delete(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_role public.app_role := public.my_role();
begin
  if auth.uid() is null or not public.is_mfa() then raise exception 'MFA required' using errcode = '42501'; end if;
  if v_role = 'admin' then
    delete from public.custom_exercises where id = p_id;
  elsif v_role = 'owner' then
    delete from public.custom_exercises where id = p_id and scope = 'branch' and branch_id = public.my_branch();
  else raise exception 'not allowed' using errcode = '42501'; end if;
end;
$$;

revoke all on function public.exercise_add(text,text,text,text,text,int,text,int,text,text), public.exercise_delete(uuid) from public, anon;
grant execute on function public.exercise_add(text,text,text,text,text,int,text,int,text,text), public.exercise_delete(uuid) to authenticated;
