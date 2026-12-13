import { useState, type ReactNode } from "react";
import { calcDay, GOAL_LABEL, GOAL_TIPS, mealsFor, planOf, WEEK_ORDER, type Goal, type Meal } from "../data/diet";
import { useApp } from "../AppContext";

const Shop = ({ href, cls = "", children }: { href: string; cls?: string; children?: ReactNode }) => (
  <a className={"shop-link " + cls} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

const DAY_KO = ["일", "월", "화", "수", "목", "금", "토"];

function MealList({ title, items }: { title: string; items: Meal[] }) {
  if (!items.length) return null;
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ fontSize: "0.84rem", fontWeight: 700, marginBottom: 6 }}>{title}</div>
      <div className="stage-list">
        {items.map((f) => (
          <div className="stage-item" key={f.name}>
            <div><div className="stage-name">{f.name}</div><div className="stage-desc">약 {f.kcal} kcal · 단백질 {f.protein}g</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FoodView() {
  const { db } = useApp();
  const [goal, setGoal] = useState<Goal>("muscle");
  const [day, setDay] = useState(new Date().getDay());
  const b = db.body;
  const plan = planOf(day);
  const t = calcDay(b, plan, goal);
  const m = mealsFor(plan);
  const isToday = day === new Date().getDay();

  return (
    <div className="view-section active">
      <div className="grid-2">
        <div className="panel-card">
          <div className="routine-header">
            <h2>🥗 요일별 맞춤 식단</h2>
            <select value={goal} onChange={(e) => setGoal(e.target.value as Goal)} aria-label="식단 목표">
              {(Object.keys(GOAL_LABEL) as Goal[]).map((g) => <option key={g} value={g}>{GOAL_LABEL[g]}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", gap: 4, margin: "8px 0 10px" }} role="tablist" aria-label="요일">
            {WEEK_ORDER.map((d) => {
              const p = planOf(d);
              return (
                <button key={d} role="tab" aria-selected={d === day} className="btn-secondary"
                  style={{ flex: 1, padding: "8px 0", fontSize: "0.82rem", ...(d === day ? { outline: "2px solid var(--accent, #38bdf8)" } : {}), ...(p.level === "recovery" ? { opacity: 0.85 } : {}) }}
                  onClick={() => setDay(d)}>
                  {d === new Date().getDay() ? "★" : ""}{DAY_KO[d]}
                </button>
              );
            })}
          </div>
          <div className="stat-box" style={{ marginBottom: 12 }}>
            <div className="stat-label">
              {DAY_KO[day]}요일{isToday ? " (오늘)" : ""} · {plan.focus} · <strong>{plan.levelLabel}</strong> — 내 신체({b.height}cm · {b.weight}kg)
            </div>
            <div className="stat-val">{t.kcal} kcal</div>
            <div className="stat-sub">단백질 <strong>{t.protein}g</strong> · 탄수화물 <strong>{t.carbs}g</strong> · 지방 <strong>{t.fat}g</strong> · 물 약 <strong>{t.water}L</strong></div>
          </div>
          <ul style={{ margin: "0 0 4px", paddingLeft: 18, fontSize: "0.8rem", color: "#cbd5e1", lineHeight: 1.6 }}>
            {plan.tips.map((x) => <li key={x}>{x}</li>)}
            <li style={{ color: "var(--muted)" }}>{GOAL_TIPS[goal]}</li>
          </ul>
          <MealList title={plan.level === "hard" ? "🕐 운동 전 (1~2시간 전)" : ""} items={m.pre} />
          <MealList title="🍚 식사 예시 (점심·저녁)" items={m.main} />
          <MealList title={plan.level === "hard" ? "💪 운동 후 (2시간 안)" : ""} items={m.post} />
          <MealList title="🥜 간식" items={m.snack} />
          <p style={{ fontSize: "0.72rem", color: "var(--muted)", marginTop: 10, lineHeight: 1.5 }}>
            수치는 일반적인 스포츠영양 권장 범위를 바탕으로 한 대략값입니다. 질환·임신·알레르기가 있거나 특별한 식이요법 중이라면 의사·영양사와 상담하세요.
            {goal === "diet" && " 감량 시 하루 1,200kcal 미만으로 줄이지 마세요."}
          </p>
          <div style={{ marginTop: 10, overflowX: "auto" }}>
            <div style={{ fontSize: "0.84rem", fontWeight: 700, marginBottom: 6 }}>📅 한 주 한눈에 (목표 열량 / 탄수화물)</div>
            <table style={{ width: "100%", fontSize: "0.76rem", borderCollapse: "collapse", textAlign: "center" }}>
              <thead><tr>{WEEK_ORDER.map((d) => <th key={d} style={{ padding: 4 }}>{DAY_KO[d]}</th>)}</tr></thead>
              <tbody>
                <tr>{WEEK_ORDER.map((d) => <td key={d} style={{ padding: 4, color: planOf(d).level === "recovery" ? "#86efac" : "#fcd34d" }}>{planOf(d).level === "recovery" ? "회복" : "운동"}</td>)}</tr>
                <tr>{WEEK_ORDER.map((d) => <td key={d} style={{ padding: 4 }}>{calcDay(b, planOf(d), goal).kcal}</td>)}</tr>
                <tr>{WEEK_ORDER.map((d) => <td key={d} style={{ padding: 4, color: "var(--muted)" }}>{calcDay(b, planOf(d), goal).carbs}g</td>)}</tr>
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: "0.84rem", fontWeight: 700, marginBottom: 6 }}>🛒 지금 필요한 음식 바로 주문하기</div>
            <div className="shop-links">
              <Shop cls="naver" href="https://search.shopping.naver.com/search/all?query=%EB%8B%AD%EA%B0%80%EC%8A%B4%EC%82%B4+%EB%8B%A8%EB%B0%B1%EC%A7%88+%EC%89%90%EC%9D%B4%ED%81%AC">네이버 쇼핑 주문 ↗</Shop>
              <Shop cls="coupang" href="https://www.coupang.com/np/search?q=%EB%8B%AD%EA%B0%80%EC%8A%B4%EC%82%B4+%EA%B3%A0%EA%B5%AC%EB%A7%88+%EA%B7%B8%EB%A6%AD%EC%9A%94%EA%B1%B0%ED%8A%B8">쿠팡 로켓프레시 ↗</Shop>
              <Shop href="https://www.baemin.com/">배민 B마트 바로가기 ↗</Shop>
            </div>
          </div>
        </div>

        <div className="panel-card">
          <h2 style={{ fontSize: "1rem", marginBottom: 10 }}>🛍️ 홈트 · 헬스장 기구 &amp; 장비 쇼핑 연결</h2>
          <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginBottom: 12 }}>
            헬스장에서 운동하면서도 집에서 바로 이어서 할 수 있도록 무게조절 덤벨, 매트, 폼롤러, 장갑·스트랩·운동복을 바로 찾아볼 수 있습니다.
          </p>
          <div className="stage-list">
            <div className="stage-item">
              <div><div className="stage-name">무게조절 미니덤벨 (10~30kg)</div><div className="stage-desc">집에서도 부위별 적정 무게로 분할 운동</div></div>
              <Shop cls="coupang" href="https://www.coupang.com/np/search?q=%EB%AC%B4%EA%B2%8C%EC%A1%B0%EC%A0%88+%EB%8D%A4%EB%B2%A8+30kg">구매하기 ↗</Shop>
            </div>
            <div className="stage-item">
              <div><div className="stage-name">폼롤러 · 요가 매트 · 저항 밴드</div><div className="stage-desc">스트레칭 및 근막 이완 필수 홈트 장비</div></div>
              <Shop cls="naver" href="https://search.shopping.naver.com/search/all?query=%ED%8F%BC%EB%A1%A4%EB%9F%AC+%EC%9A%94%EA%B0%80%EB%A7%A4%ED%8A%B8+%EC%9A%B4%EB%8F%99%EB%B0%B4%EB%93%9C">구매하기 ↗</Shop>
            </div>
            <div className="stage-item">
              <div><div className="stage-name">헬스 장갑 · 리스트 스트랩 · 운동복</div><div className="stage-desc">헬스장·홈트 부상 방지 및 그립 보조 장비</div></div>
              <Shop href="https://search.shopping.naver.com/search/all?query=%ED%97%AC%EC%8A%A4+%EC%9E%A5%EA%B0%91+%EC%8A%A4%ED%8A%B8%EB%9E%A9+%EC%9A%B4%EB%8F%99%EB%B3%B5">구매하기 ↗</Shop>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
