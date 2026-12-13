import type { WorkoutLog } from "../types";
import { useApp } from "../AppContext";
import { localDateStr } from "../lib/db";
import AiCoach from "./AiCoach";

export default function StatsView() {
  const { db, update, toast, cloud } = useApp();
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

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = localDateStr(d);
    days.push({ key, label: `${d.getMonth() + 1}/${d.getDate()}`, val: dayMap[key] || 0 });
  }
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
          <button className="btn-secondary" onClick={() => {
            if (cloud && !window.confirm("모든 운동 기록을 삭제합니다. 서버에 저장된 기록도 함께 삭제되며 되돌릴 수 없습니다.\n계속할까요?")) return;
            update((d) => { d.logs = []; });
            toast("통계 기록이 초기화되었습니다.");
          }}>기록 초기화</button>
        </div>
        <div className="grid-3">
          <Box label="오늘 완료한 운동 / 소모 칼로리" s={t} />
          <Box label="최근 7일 (1주일 누적)" s={w} />
          <Box label="최근 30일 (1달 누적)" s={m} />
        </div>
      </div>

      <div className="grid-2">
        <div className="panel-card">
          <h3 style={{ fontSize: "0.95rem", marginBottom: 10 }}>📈 최근 7일 일별 소모 칼로리 <small className="sub">(kcal)</small></h3>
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
      <AiCoach />
    </div>
  );
}
