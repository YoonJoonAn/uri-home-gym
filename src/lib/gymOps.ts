import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";

// 서버 시각(한국)과 같은 기준의 오늘 날짜 (표시용. 실제 판단은 항상 서버가 함)
export const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
export const addDaysStr = (s: string, n: number) => {
  const d = new Date(s + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const fmtTime = (iso: string) => new Date(iso).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });

// 서버 오류 → 사용자용 한글 메시지
export function errMsg(e: unknown) {
  const m = (e as { message?: string } | null)?.message || String(e || "");
  const map = [
    ["MFA required", "Google OTP 인증이 필요합니다."],
    ["nickname not found", "해당 닉네임의 회원이 없습니다."],
    ["plain member", "일반회원만 등록할 수 있습니다."],
    ["already registered", "이미 지점에 등록된 회원입니다."],
    ["expire date out of range", "만료일이 허용 범위를 벗어났습니다."],
    ["days must be", "연장 일수가 허용 범위를 벗어났습니다. (알바 +1일, 사장님 최대 +31일)"],
    ["member not found", "회원을 찾을 수 없거나 연장 한도를 넘었습니다."],
    ["member limit", "지점 회원 수 한도(2000명)에 도달했습니다."],
    ["already in", "이미 출근 상태입니다."],
    ["already out", "이미 퇴근 상태입니다."],
    ["no clock-in", "출근 기록이 없어 퇴근할 수 없습니다."],
    ["not a branch member", "지점 회원으로 등록되어 있지 않습니다. 사장님·알바에게 등록을 요청하세요."],
    ["membership expired", "이용권이 만료되었거나 미납 상태입니다."],
    ["too many open", "처리 대기 중인 호출이 이미 3건입니다. 잠시 후 다시 시도하세요."],
    ["too fast", "잠시 후(10초) 다시 보내 주세요."],
    ["message length", "메시지는 1~200자로 입력하세요."],
    ["call not found", "이미 처리되었거나 없는 호출입니다."]
  ];
  for (const [k, v] of map) if (m.includes(k)) return v;
  return m;
}

// 내 지점·회원권·출석·호출 (일반회원 화면용)
export interface MyGym {
  loading: boolean;
  branch: { id: string; name: string; notice: string } | null;
  membership: { branch_id: string; expire_date: string; fee_paid: boolean } | null;
  calls: { id: number; message: string; status: "open" | "done"; created_at: string }[];
  checkins: string[];
  error: string;
}

export function useMyGym(uid?: string) {
  const [st, setSt] = useState<MyGym>({ loading: true, branch: null, membership: null, calls: [], checkins: [], error: "" });
  const reload = useCallback(async () => {
    if (!supabase || !uid) return setSt({ loading: false, branch: null, membership: null, calls: [], checkins: [], error: "" });
    const [m, b, c, k] = await Promise.all([
      supabase.from("branch_members").select("branch_id, expire_date, fee_paid").eq("user_id", uid).maybeSingle(),
      supabase.from("branches").select("id, name, notice").limit(1).maybeSingle(),
      supabase.from("staff_calls").select("id, message, status, created_at").eq("sender_id", uid).order("created_at", { ascending: false }).limit(10),
      supabase.from("member_checkins").select("day").eq("user_id", uid).order("day", { ascending: false }).limit(14)
    ]);
    const error = m.error?.message || b.error?.message || c.error?.message || k.error?.message || "";
    setSt({ loading: false, branch: (b.data as MyGym["branch"]) || null, membership: (m.data as MyGym["membership"]) || null, calls: (c.data as MyGym["calls"]) || [], checkins: (k.data || []).map((x: { day: string }) => x.day), error });
  }, [uid]);
  useEffect(() => { reload(); }, [reload]);
  // 직원이 호출을 처리했는지 등을 반영하기 위해 화면 복귀 시 새로고침
  useEffect(() => {
    const f = () => document.visibilityState === "visible" && reload();
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, [reload]);
  return { ...st, reload };
}

export const checkIn = () => supabase.rpc("member_checkin");
export const sendCall = (msg: string) => supabase.rpc("member_call", { p_msg: msg });
