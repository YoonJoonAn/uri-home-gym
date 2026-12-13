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
