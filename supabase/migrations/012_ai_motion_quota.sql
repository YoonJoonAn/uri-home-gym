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
