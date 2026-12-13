import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// 빌드 시 환경변수로 주입합니다 (GitHub Actions 의 Variables / 로컬 .env.local).
// anon key 는 브라우저 공개용 키이며, 실제 보호는 DB 의 RLS 정책이 담당합니다.
// 값이 없으면 supabase 는 null → 앱은 기존 "로컬(체험) 모드"로 동작합니다.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 값이 없으면 null 이지만, 사용하는 쪽은 cloudEnabled / `if (!supabase)` 로 먼저 확인합니다.
export const supabase = (url && key
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })
  : null) as SupabaseClient;

export const cloudEnabled = !!(url && key);

export const ROLE_LABEL: Record<string, string> = { admin: "관리자(마스터)", owner: "사장님", staff: "알바", member: "일반회원" };
