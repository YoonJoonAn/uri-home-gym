import { useState } from "react";
import { useApp } from "../AppContext";
import { CATEGORIES } from "../data/exercises";
import { callAi } from "../lib/ai";
import { localDateStr } from "../lib/db";

// A. AI 운동 코치: 오늘의 루틴 추천 · 주간 리포트 · 운동 질문
export default function AiCoach() {
  const { db, cloud, me } = useApp();
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [left, setLeft] = useState<number | null>(null);
  const [q, setQ] = useState("");
  if (!cloud) return null;
  if (!me) return (
    <div className="panel-card" style={{ marginTop: 14 }}>
      <h3 style={{ fontSize: "0.95rem" }}>🤖 AI 운동 코치</h3>
      <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: 6 }}>로그인하면 내 기록으로 AI가 오늘의 운동을 추천해 줍니다.</p>
    </div>
  );

  const profile = () => {
    const since = localDateStr(new Date(Date.now() - 13 * 86400000));
    return {
      gender: db.body.gender, height: db.body.height, weight: db.body.weight, muscle: db.body.muscle, envMode: db.envMode,
      logs: db.logs.filter((l) => l.date >= since).slice(-40).map((l) => ({ date: l.date, title: l.title, reps: l.reps })),
      categories: CATEGORIES.map((c) => ({ id: c.id, label: c.label }))
    };
  };
  async function run(action: string, extra: Record<string, unknown> = {}) {
    setBusy(true); setErr(""); setText("");
    const { data, error } = await callAi<{ text?: string; reason?: string; tips?: string[]; categoryId?: string | null }>(action, extra);
    setBusy(false);
    if (error || !data) return setErr(error || "실패했습니다.");
    setLeft(data.remaining ?? null);
    if (action === "coach_plan") {
      const cat = CATEGORIES.find((c) => c.id === data.categoryId);
      setText(`${cat ? `👉 오늘은 [${cat.label}] 추천!\n\n` : ""}${data.reason || ""}\n\n${(data.tips || []).map((t) => "• " + t).join("\n")}`);
    } else setText(data.text || "");
  }

  return (
    <div className="panel-card" style={{ marginTop: 14 }}>
      <h3 style={{ fontSize: "0.95rem", marginBottom: 4 }}>🤖 AI 운동 코치 {left !== null && <small className="sub">(오늘 남은 횟수 {left})</small>}</h3>
      <p style={{ fontSize: "0.76rem", color: "var(--muted)", margin: "0 0 8px" }}>
        내 체형·최근 2주 기록(이름·이메일 제외)이 AI 분석에 전달됩니다. 의학적 진단이 아닌 참고용 조언입니다.
      </p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button className="btn-primary" disabled={busy} onClick={() => run("coach_plan", { profile: profile() })}>오늘의 루틴 추천</button>
        <button className="btn-secondary" disabled={busy} onClick={() => run("coach_report", { profile: profile() })}>주간 리포트</button>
      </div>
      <form style={{ display: "flex", gap: 6, marginTop: 8 }} onSubmit={(e) => { e.preventDefault(); if (q.trim()) run("coach_ask", { question: q.trim() }); }}>
        <input placeholder="운동·식단·회복 질문 (예: 스쿼트 무릎 아프면?)" maxLength={300} value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1 }} />
        <button className="btn-secondary" disabled={busy || !q.trim()}>질문</button>
      </form>
      {busy && <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: 8 }}>AI가 생각하는 중…</div>}
      {err && <div style={{ fontSize: "0.82rem", color: "#fca5a5", marginTop: 8 }}>{err}</div>}
      {text && <div style={{ whiteSpace: "pre-wrap", fontSize: "0.84rem", lineHeight: 1.6, marginTop: 10, color: "#e2e8f0" }}>{text}</div>}
    </div>
  );
}
