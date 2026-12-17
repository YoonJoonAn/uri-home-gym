import { supabase } from "./supabase";

// Supabase Edge Function(ai-coach) 호출. 서버가 로그인·권한·OTP·일일 한도를 확인합니다.
export async function callAi<T = Record<string, unknown>>(action: string, payload: Record<string, unknown> = {}, fn = "ai-coach"): Promise<{ data?: T & { remaining?: number }; error?: string }> {
  const { data, error } = await supabase.functions.invoke(fn, { body: { action, ...payload } });
  if (error) {
    let msg = "AI 기능을 지금 사용할 수 없습니다.";
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === "function") {
      try { const j = await ctx.json(); if (j?.error) msg = j.error; } catch { /* ignore */ }
    } else if (/not found|404/i.test(error.message)) msg = "AI 기능이 아직 서버에 설치되지 않았습니다. (관리자에게 문의)";
    return { error: msg };
  }
  return { data };
}
