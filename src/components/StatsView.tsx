import { useState } from "react";
import type { WorkoutLog } from "../types";
import { useApp } from "../AppContext";
import { localDateStr } from "../lib/db";
import AiCoach from "./AiCoach";
import { exportBackupJson, exportLogsCsv } from "../lib/exportData";
import { supabase } from "../lib/supabase";

export default function StatsView() {
  const { db, update, toast, cloud } = useApp();
  const [weekOff, setWeekOff] = useState(0); // 0 = 이번(최근 7일), -1 = 이전 주 …
  const [shown, setShown] = useState(30);
  const now = new Date();
  const todayStr = localDateStr(now);
  const weekAgo = localDateStr(new Date(now.getTime() - 6 * 86400000));
  const monthAgo = localDateStr(new Date(now.getTime() - 29 * 86400000));

  const t = { cnt: 0, kcal: 0, mus: 0 }, w = { cnt: 0, kcal: 0, mus: 0 }, m = { cnt: 0, kcal: 0, mus: 0 };
  const todayItems: WorkoutLog[] = [];
  const dayMap: Record<string, number> = {};
  db.logs.forEach((l) => {
    if (l.date === todayStr) { t.cnt++; t.kcal += l.kcal; t.mus += l.muscleGainG; todayItems.push(l); }
    if (l.date >= weekAgo) { w.cnt++; w.kcal += l.kcal; w.mus += l.muscleGainG; dayMap[l.date] = (dayMap[l.date] || 0) + l.kcal; }
    if (l.date >= monthAgo) { m.cnt++; m.kcal += l.kcal; m.mus += l.muscleGainG; }
  });

  // 주 단위 이동: weekOff 만큼 7일씩 뒤로
  const endDate = new Date(now.getTime() + weekOff * 7 * 86400000);
  const wDayMap: Record<string, number> = {};
  const wTot = { cnt: 0, kcal: 0, mus: 0 };
  const firstDate = db.logs.reduce((a, l) => (l.date < a ? l.date : a), todayStr);
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(endDate.getTime() - i * 86400000);
    const key = localDateStr(d);
    days.push({ key, label: `${d.getMonth() + 1}/${d.getDate()}`, val: 0 });
  }
  const rangeFrom = days[0].key, rangeTo = days[6].key;
  db.logs.forEach((l) => {
    if (l.date >= rangeFrom && l.date <= rangeTo) { wDayMap[l.date] = (wDayMap[l.date] || 0) + l.kcal; wTot.cnt++; wTot.kcal += l.kcal; wTot.mus += l.muscleGainG; }
  });
  days.forEach((d) => { d.val = wDayMap[d.key] || 0; });
  const canOlder = rangeFrom > firstDate;
  const byDate: Record<string, WorkoutLog[]> = {};
  db.logs.forEach((l) => { (byDate[l.date] ||= []).push(l); });
  const dateKeys = Object.keys(byDate).sort().reverse();
  const maxV = Math.max(100, ...days.map((d) => d.val));

  const b = db.body;
  const stdMuscle = b.gender === "M" ? (b.weight * 0.44).toFixed(1) : (b.weight * 0.36).toFixed(1);
  const diff = Number((b.muscle - Number(stdMuscle)).toFixed(1));

  const Box = ({ label, s, id }: { label: string; s: { cnt: number; kcal: number; mus: number }; id?: string }) => (
    <div className="stat-box">
      <div className="stat-label">{label}</div>
      <div className="stat-val" id={id}>{s.cnt}종 · {s.kcal} kcal</div>
      <div className="stat-sub">가상 근성장량: +{s.mus.toFixed(1)} g</div>
    </div>
  );

  return (
    <div className="view-section active">
      <div className="panel-card" style={{ marginBottom: 14 }}>
        <div className="routine-header">
          <h2>📊 나의 운동 통계 <small className="sub">(오늘 · 1주일 · 1달 누적)</small></h2>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button className="btn-secondary" onClick={() => { const c = exportLogsCsv(db); toast(c ? `운동 기록 ${c}건을 CSV로 내려받습니다.` : "내려받을 기록이 아직 없습니다."); }}>📥 CSV</button>
          <button className="btn-secondary" onClick={async () => {
            let ib: unknown[] = [];
            if (cloud && supabase) { const { data } = await supabase.from("inbody_records").select("*").order("measured_on"); ib = data || []; }
            exportBackupJson(db, ib); toast("전체 백업(JSON)을 내려받습니다.");
          }}>📦 백업</button>
          <button className="btn-secondary" onClick={() => {
            if (cloud && !window.confirm("모든 운동 기록을 삭제합니다. 서버에 저장된 기록도 함께 삭제되며 되돌릴 수 없습니다.\n계속할까요?")) return;
            update((d) => { d.logs = []; });
            toast("통계 기록이 초기화되었습니다.");
          }}>기록 초기화</button>
          </div>
        </div>
        <div className="grid-3">
          <Box label="오늘 완료한 운동 / 소모 칼로리" s={t} />
          <Box label="최근 7일 (1주일 누적)" s={w} />
          <Box label="최근 30일 (1달 누적)" s={m} />
        </div>
      </div>

      <div className="grid-2">
        <div className="panel-card">
          <h3 style={{ fontSize: "0.95rem", marginBottom: 6 }}>📈 일별 소모 칼로리 <small className="sub">(kcal)</small></h3>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 8 }}>
            <button type="button" className="btn-secondary" disabled={!canOlder} onClick={() => setWeekOff((w) => w - 1)}>◀ 이전 주</button>
            <span style={{ fontSize: "0.8rem", textAlign: "center" }}>{rangeFrom.slice(5).replace("-", "/")} ~ {rangeTo.slice(5).replace("-", "/")}{weekOff === 0 ? " (최근 7일)" : ""}</span>
            <button type="button" className="btn-secondary" disabled={weekOff >= 0} onClick={() => setWeekOff((w) => w + 1)}>다음 주 ▶</button>
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 8 }}>이 주 합계: {wTot.cnt}종 · {wTot.kcal} kcal · 근성장 +{wTot.mus.toFixed(1)} g{weekOff !== 0 && <> · <a href="#" onClick={(e) => { e.preventDefault(); setWeekOff(0); }}>오늘로</a></>}</div>
          <div className="bar-chart">
            {days.map((d) => (
              <div className="bar-col" key={d.key}>
                <div style={{ fontSize: "0.68rem", color: "#cbd5e1" }}>{d.val || ""}</div>
                <div className="bar-fill" style={{ height: `${Math.max(4, Math.round((d.val / maxV) * 100))}%` }} />
                <div className="bar-lbl">{d.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="panel-card">
          <h3 style={{ fontSize: "0.95rem", marginBottom: 10 }}>🧬 표준 데이터 대비 내 골격근량 비교</h3>
          <div style={{ fontSize: "0.84rem", color: "#cbd5e1", lineHeight: 1.6 }}>
            • 내 체중(<strong>{b.weight}kg</strong>) 기준 표준 골격근량: <strong>{stdMuscle} kg</strong><br />
            • 내 현재 골격근량: <strong>{b.muscle} kg</strong> ({diff >= 0 ? `+${diff}kg 우수` : `${diff}kg 보강 필요`})<br />
            • 누적 운동 추정 근성장 합계: <strong>+{m.mus.toFixed(1)} g</strong> (최근 30일)
          </div>
          <h4 style={{ fontSize: "0.86rem", marginTop: 12, color: "var(--rest)" }}>오늘 운동한 내역</h4>
          <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: 6 }}>
            {todayItems.length
              ? todayItems.map((it, i) => <div key={i}>• {it.title} ({it.reps}회 · {it.kcal} kcal)</div>)
              : "아직 오늘 완료한 운동 기록이 없습니다."}
          </div>
        </div>
      </div>
      <div className="panel-card" style={{ marginTop: 14 }}>
        <h3 style={{ fontSize: "0.95rem", marginBottom: 8 }}>🗂️ 전체 운동 기록 <small className="sub">(지금까지 {db.logs.length}건)</small></h3>
        {dateKeys.length === 0 && <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>아직 기록이 없습니다.</div>}
        {dateKeys.slice(0, shown).map((k) => {
          const L = byDate[k];
          return (
            <div key={k} style={{ borderTop: "1px solid rgba(148,163,184,.18)", padding: "8px 0", fontSize: "0.8rem" }}>
              <strong>{k}</strong> <span style={{ color: "var(--muted)" }}>· {L.length}종 · {L.reduce((a, l) => a + l.kcal, 0)} kcal</span>
              <div style={{ color: "#cbd5e1", marginTop: 2 }}>{L.map((l, i) => <div key={i}>• {l.title} ({l.reps}회 · {l.kcal} kcal)</div>)}</div>
            </div>
          );
        })}
        {dateKeys.length > shown && <button className="btn-secondary" style={{ marginTop: 8 }} onClick={() => setShown((n) => n + 30)}>더 보기 ({dateKeys.length - shown}일 남음)</button>}
      </div>
      <AiCoach />
    </div>
  );
}
