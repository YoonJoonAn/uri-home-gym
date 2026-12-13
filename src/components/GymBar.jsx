import { useState } from "react";
import { useApp } from "../AppContext.jsx";
import { checkIn, errMsg, kstToday, sendCall, useMyGym } from "../lib/gymOps.js";

// 운동 화면 하단: 내 이용권 · 오늘 출석 · 직원 호출 (클라우드 로그인 회원용, 서버 저장)
export default function GymBar() {
  const { session, toast } = useApp();
  const g = useMyGym(session?.user?.id);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (g.loading) return <div className="tip-box" style={{ marginTop: 10 }}>🎫 이용권 정보를 불러오는 중…</div>;
  const m = g.membership;
  if (!m) {
    return (
      <div className="tip-box" style={{ marginTop: 10 }}>
        🎫 아직 지점 회원으로 등록되지 않았습니다. <small className="sub">(헬스장 사장님·알바에게 내 닉네임을 알려 주세요)</small>
      </div>
    );
  }
  const today = kstToday();
  const valid = m.fee_paid && m.expire_date >= today;
  const done = g.checkins.includes(today);

  async function doCheckin() {
    setBusy(true);
    const { error } = await checkIn();
    setBusy(false);
    if (error) return toast(errMsg(error));
    toast("오늘 출석 완료!"); g.reload();
  }
  async function doCall() {
    const text = msg.trim();
    if (!text) return;
    setBusy(true);
    const { error } = await sendCall(text);
    setBusy(false);
    if (error) return toast(errMsg(error));
    setMsg(""); setOpen(false); toast("직원에게 호출 메시지가 전송되었습니다!"); g.reload();
  }

  return (
    <>
      <div className="tip-box" style={{ marginTop: 10 }}>
        <div><strong>{g.branch?.name || "내 지점"}</strong> · 🎫 {m.expire_date}까지 ({valid ? "정상" : m.fee_paid ? "만료" : "미납"})</div>
        <div className="ctrl-group" style={{ marginTop: 8 }}>
          <button className={done ? "btn-secondary" : "btn-primary"} disabled={busy || done || !valid} onClick={doCheckin}>
            {done ? "✅ 오늘 출석 완료" : "📍 오늘 출석 체크"}
          </button>
          <button className="btn-amber" style={{ padding: "6px 11px", fontSize: "0.76rem" }} onClick={() => setOpen((o) => !o)}>🔔 직원 호출 / 메시지</button>
        </div>
      </div>
      {open && (
        <div style={{ marginTop: 8, padding: 10, borderRadius: 10, background: "var(--surface-2)", border: "1px solid var(--border)" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, marginBottom: 6, color: "var(--rest)" }}>🔔 헬스장 직원 호출 메시지</div>
          <div style={{ display: "flex", gap: 6 }}>
            <input type="text" maxLength={200} placeholder="예: 3번 기구 무게 조절 도와주세요!" style={{ flex: 1, minWidth: 0 }} value={msg} onChange={(e) => setMsg(e.target.value)} />
            <button className="btn-primary" style={{ padding: "7px 12px", fontSize: "0.78rem" }} disabled={busy} onClick={doCall}>전송</button>
          </div>
        </div>
      )}
    </>
  );
}
