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
