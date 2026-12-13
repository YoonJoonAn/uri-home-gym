// 요일별(운동 강도별) 식단 가이드 데이터. 수치는 일반적인 스포츠영양 권장 범위를 바탕으로 한 대략값이며
// 의학적 처방이 아닙니다. (단백질 1.4~2.0 g/kg, 탄수화물 3~5 g/kg, 운동 전후 탄수+단백질 섭취 등)
export type Goal = "muscle" | "diet" | "maintain";
export interface Meal { name: string; kcal: number; protein: number }
export interface DayPlan {
  day: number; // 0=일 … 6=토
  short: string;
  focus: string; // 그날 운동
  level: "hard" | "recovery";
  levelLabel: string;
  activity: number; // 활동계수 (BMR 곱)
  carbPerKg: number; // 탄수화물 g/kg
  tips: string[];
}

export const GOAL_LABEL: Record<Goal, string> = { muscle: "근성장 · 벌크업", diet: "체지방 감량 · 다이어트", maintain: "체중 유지 · 건강" };

export const DAY_PLANS: DayPlan[] = [
  { day: 1, short: "월", focus: "가슴", level: "hard", levelLabel: "하드 운동일", activity: 1.45, carbPerKg: 4,
    tips: ["운동 1~2시간 전 탄수화물 + 단백질 식사", "운동 후 2시간 안에 단백질 25~40g 섭취"] },
  { day: 2, short: "화", focus: "등", level: "hard", levelLabel: "하드 운동일", activity: 1.5, carbPerKg: 4.5,
    tips: ["등 운동은 큰 근육 사용 → 탄수화물을 넉넉히", "운동 후 단백질 + 탄수화물 함께 (회복 속도↑)"] },
  { day: 3, short: "수", focus: "하체", level: "hard", levelLabel: "가장 힘든 날", activity: 1.55, carbPerKg: 5,
    tips: ["하체는 에너지 소모가 가장 큰 날 → 탄수화물 가장 많이", "운동 2~3시간 전 든든한 식사, 운동 직전엔 가벼운 간식", "운동 후 단백질 30~40g + 탄수화물 보충"] },
  { day: 4, short: "목", focus: "어깨", level: "hard", levelLabel: "하드 운동일", activity: 1.45, carbPerKg: 4,
    tips: ["운동 전 바나나·고구마 같은 소화 쉬운 탄수화물", "운동 후 단백질 25~40g"] },
  { day: 5, short: "금", focus: "팔", level: "hard", levelLabel: "하드 운동일", activity: 1.45, carbPerKg: 4,
    tips: ["한 주 마지막 운동일: 주말 회복을 위해 단백질·수분 충분히", "저녁은 과식하지 않고 단백질 위주"] },
  { day: 6, short: "토", focus: "스트레칭·회복", level: "recovery", levelLabel: "회복일", activity: 1.25, carbPerKg: 3,
    tips: ["근육은 쉬는 날 회복·성장 → 단백질은 평소와 같게 유지", "탄수화물은 줄이고 채소·과일·오메가3(생선) 늘리기", "수분 충분히, 수면 7시간 이상"] },
  { day: 0, short: "일", focus: "스트레칭·회복", level: "recovery", levelLabel: "회복일", activity: 1.25, carbPerKg: 3,
    tips: ["가벼운 활동만 하는 날 → 먹는 양을 평일보다 조금 줄이기", "다음 주 운동 대비 장보기·식단 준비", "과식·야식 주의, 수분 섭취"] }
];

// 요일 표시 순서 (월~일)
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const planOf = (day: number) => DAY_PLANS.find((p) => p.day === day) || DAY_PLANS[0];

const PRE_HARD: Meal[] = [
  { name: "바나나 1개 + 삶은 계란 2개", kcal: 255, protein: 13 },
  { name: "고구마 150g + 그릭요거트 100g", kcal: 310, protein: 11 },
  { name: "현미밥 150g + 닭가슴살 100g (운동 1.5~2시간 전)", kcal: 340, protein: 24 }
];
const POST_HARD: Meal[] = [
  { name: "프로틴 쉐이크 1스쿱 + 바나나 1개", kcal: 230, protein: 25 },
  { name: "닭가슴살 150g + 현미밥 210g", kcal: 480, protein: 39 },
  { name: "두유 + 삶은 계란 3개 + 고구마 100g", kcal: 400, protein: 27 }
];
const MEALS_HARD: Meal[] = [
  { name: "소고기 우둔살 150g + 현미밥 210g + 채소", kcal: 540, protein: 38 },
  { name: "연어구이 120g + 현미밥 150g + 샐러드", kcal: 430, protein: 26 },
  { name: "닭가슴살 200g + 고구마 200g + 브로콜리", kcal: 480, protein: 46 }
];
const MEALS_REC: Meal[] = [
  { name: "연어구이 120g + 채소 + 현미밥 100g (오메가3)", kcal: 380, protein: 25 },
  { name: "두부 1/2모 + 계란찜 + 나물 반찬", kcal: 290, protein: 24 },
  { name: "닭가슴살 샐러드 + 올리브유 + 과일 1컵", kcal: 330, protein: 34 }
];
const SNACK: Meal[] = [
  { name: "그릭요거트 100g + 견과류 한 줌", kcal: 190, protein: 11 },
  { name: "삶은 계란 2개", kcal: 150, protein: 12 },
  { name: "방울토마토 + 치즈 1장", kcal: 110, protein: 7 }
];

export function mealsFor(plan: DayPlan) {
  const hard = plan.level === "hard";
  return {
    pre: hard ? PRE_HARD : [],
    post: hard ? POST_HARD : [],
    main: hard ? MEALS_HARD : MEALS_REC,
    snack: SNACK
  };
}

export const GOAL_TIPS: Record<Goal, string> = {
  muscle: "근성장: 하루 총 열량을 유지 열량보다 +300kcal, 단백질은 체중 1kg당 약 1.8g.",
  diet: "감량: 유지 열량보다 -400kcal 정도로 천천히, 단백질은 체중 1kg당 약 2.0g으로 근손실 방지.",
  maintain: "유지: 유지 열량에 맞추고 단백질은 체중 1kg당 약 1.4g."
};

export function calcDay(b: { weight: number; height: number; gender: string }, plan: DayPlan, goal: Goal) {
  const bmr = Math.round(10 * b.weight + 6.25 * b.height - 5 * 30 + (b.gender === "M" ? 5 : -161));
  const base = Math.round((bmr * plan.activity) / 10) * 10;
  const adj = goal === "muscle" ? (plan.level === "hard" ? 300 : 150) : goal === "diet" ? (plan.level === "hard" ? -300 : -400) : 0;
  const kcal = base + adj;
  const protein = Math.round(b.weight * (goal === "muscle" ? 1.8 : goal === "diet" ? 2.0 : 1.4));
  let carbs = Math.round(b.weight * plan.carbPerKg * (goal === "diet" ? 0.85 : 1));
  const minFat = Math.round(b.weight * 0.6);
  let fat = Math.round((kcal - protein * 4 - carbs * 4) / 9);
  if (fat < minFat) { fat = minFat; carbs = Math.max(60, Math.round((kcal - protein * 4 - fat * 9) / 4)); }
  const water = Math.round(b.weight * 0.035 * 10) / 10;
  return { kcal, protein, carbs, fat, water };
}
