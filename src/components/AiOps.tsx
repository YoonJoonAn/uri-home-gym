import { useState } from "react";
import { useApp } from "../AppContext";
import { callAi } from "../lib/ai";

// B. 사장님 운영 자동화: 지점 운영 요약 · 공지 문구 작성 (서버가 지점 데이터를 직접 조회)
export default function AiOps() {
  const { toast } = useApp();
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [topic, setTopic] = useState("");
  const [left, setLeft] = useState<number | null>(null);

  async function run(action: string, extra: Record<string, unknown> = {}) {
    setBusy(true); setErr(""); setText("");
    const { data, error } = await callAi<{ text?: string }>(action, extra);
    setBusy(false);
    if (error || !data) return setErr(error || "실패했습니다.");
    setLeft(data.remaining ?? null); setText(data.text || "");
  }
  return (
    <div className="panel-card" style={{ marginBottom: 14 }}>
      <h3 style={{ fontSize: "0.95rem", marginBottom: 4 }}>🤖 AI 운영 도우미 {left !== null && <small className="sub">(오늘 남은 횟수 {left})</small>}</h3>
      <p style={{ fontSize: "0.76rem", color: "var(--muted)", margin: "0 0 8px" }}>회원 수·만료 임박·미납·출석·호출 경향만 요약해 AI에 전달합니다(회원 이름은 보내지 않음).</p>
      <button className="btn-primary" disabled={busy} onClick={() => run("ops_summary")}>이번 주 운영 요약</button>
      <form style={{ display: "flex", gap: 6, marginTop: 8 }} onSubmit={(e) => { e.preventDefault(); if (topic.trim()) run("ops_notice", { topic: topic.trim() }); }}>
        <input placeholder="공지 주제 (예: 이번 주 일요일 휴무)" maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} style={{ flex: 1 }} />
        <button className="btn-secondary" disabled={busy || !topic.trim()}>공지 문구 만들기</button>
      </form>
      {busy && <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: 8 }}>AI가 작성 중…</div>}
      {err && <div style={{ fontSize: "0.82rem", color: "#fca5a5", marginTop: 8 }}>{err}</div>}
      {text && (
        <>
          <div style={{ whiteSpace: "pre-wrap", fontSize: "0.84rem", lineHeight: 1.6, marginTop: 10 }}>{text}</div>
          <button className="btn-secondary" style={{ marginTop: 8 }} onClick={() => navigator.clipboard?.writeText(text).then(() => toast("복사했습니다. 공지사항 칸에 붙여넣으세요."))}>복사</button>
        </>
      )}
    </div>
  );
}
