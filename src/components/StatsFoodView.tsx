import { useState } from "react";
import StatsView from "./StatsView";
import FoodView from "./FoodView";

// 통계와 식단을 한 메뉴로 묶고, 위쪽 탭으로 전환
export default function StatsFoodView({ initial = "stats" }: { initial?: "stats" | "food" }) {
  const [tab, setTab] = useState<"stats" | "food">(initial);
  return (
    <>
      <div className="seg-tabs" role="tablist" style={{ display: "flex", gap: 6, marginBottom: 12 }}>
        <button role="tab" aria-selected={tab === "stats"} className={"btn-secondary" + (tab === "stats" ? " active" : "")} style={{ flex: 1, ...(tab === "stats" ? { outline: "2px solid var(--accent, #38bdf8)" } : {}) }} onClick={() => setTab("stats")}>📊 통계</button>
        <button role="tab" aria-selected={tab === "food"} className={"btn-secondary" + (tab === "food" ? " active" : "")} style={{ flex: 1, ...(tab === "food" ? { outline: "2px solid var(--accent, #38bdf8)" } : {}) }} onClick={() => setTab("food")}>🥗 식단</button>
      </div>
      {tab === "stats" ? <StatsView /> : <FoodView />}
    </>
  );
}
