import { createClient } from "@supabase/supabase-js";

// 빌드 시 환경변수로 주입합니다 (GitHub Actions 의 Variables / 로컬 .env.local).
// anon key 는 브라우저 공개용 키이며, 실제 보호는 DB 의 RLS 정책이 담당합니다.
// 값이 없으면 supabase 는 null → 앱은 기존 "로컬(체험) 모드"로 동작합니다.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && key
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;

export const cloudEnabled = !!supabase;

export const ROLE_LABEL = { admin: "관리자(마스터)", owner: "사장님", staff: "알바", member: "일반회원" };
