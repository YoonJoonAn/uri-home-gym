import { useState, type ReactNode } from "react";
import { useApp } from "../AppContext";

const Shop = ({ href, cls = "", children }: { href: string; cls?: string; children?: ReactNode }) => (
  <a className={"shop-link " + cls} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

export default function FoodView() {
  const { db } = useApp();
  const [goal, setGoal] = useState("maintain");
  const b = db.body;
  // Mifflin-St Jeor BMR
  const bmr = Math.round(10 * b.weight + 6.25 * b.height - 5 * 30 + (b.gender === "M" ? 5 : -161));
  const tdee = Math.round(bmr * 1.45);
  const targetKcal = goal === "muscle" ? tdee + 300 : goal === "diet" ? tdee - 350 : tdee;
  const proteinG = Math.round(b.weight * (goal === "muscle" ? 1.8 : 1.5));
  const carbsG = Math.round((targetKcal * 0.48) / 4);
  const fatG = Math.round((targetKcal - proteinG * 4 - carbsG * 4) / 9);

  const foods = goal === "diet"
    ? [
        { name: "닭가슴살 150g + 샐러드", info: "단백질 34g · 210 kcal", tag: "저칼로리 고단백" },
        { name: "삶은 계란 3개 + 그릭요거트 100g", info: "단백질 28g · 280 kcal", tag: "간편 아침/간식" },
        { name: "현미밥 150g + 연어구이 120g", info: "단백질 26g · 430 kcal", tag: "오메가3 보충" }
      ]
    : [
        { name: "닭가슴살 200g + 고구마 200g", info: "단백질 46g · 480 kcal", tag: "근성장 대표 식단" },
        { name: "프로틴 쉐이크 1스쿱 + 바나나 1개", info: "단백질 25g · 230 kcal", tag: "운동 직후 추천" },
        { name: "소고기 우둔살 150g + 현미밥 210g", info: "단백질 38g · 540 kcal", tag: "근력·회복" }
      ];

  return (
    <div className="view-section active">
      <div className="grid-2">
        <div className="panel-card">
          <div className="routine-header">
            <h2>🥗 내 신체·근육량 맞춤 음식 가이드</h2>
            <select value={goal} onChange={(e) => setGoal(e.target.value)}>
              <option value="muscle">근성장 · 벌크업</option>
              <option value="diet">체지방 감량 · 다이어트</option>
              <option value="maintain">체중 유지 · 건강</option>
            </select>
          </div>
          <div className="stat-box" style={{ marginBottom: 12 }}>
            <div className="stat-label">내 신체({b.height}cm · {b.weight}kg · 근육 {b.muscle}kg) 일일 권장 섭취량</div>
            <div className="stat-val">{targetKcal} kcal</div>
            <div className="stat-sub">단백질 <strong>{proteinG}g</strong> · 탄수화물 <strong>{carbsG}g</strong> · 지방 <strong>{Math.max(30, fatG)}g</strong></div>
          </div>
          <div className="stage-list">
            {foods.map((f) => (
              <div className="stage-item" key={f.name}>
                <div><div className="stage-name">{f.name}</div><div className="stage-desc">{f.info}</div></div>
                <span className="stage-reps">{f.tag}</span>
              </div>
            ))}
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
