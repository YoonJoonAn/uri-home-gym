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
