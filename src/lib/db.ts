import { DEFAULT_GYM_MACHINES } from "../data/exercises";
import type { Body, Category, DB, ExerciseItem, GymAdmin, PersonalData, WorkoutLog } from "../types";

// 기존 바닐라 버전과 동일한 키를 써서 이미 저장된 데이터가 그대로 이어집니다.
export const DB_KEY = "homet_platform_db_v2";

export function localDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(dateStr: string, days: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function defaultGymAdmin(db: { gymName?: string; currentUser?: string | null }): GymAdmin {
  return {
    role: "member",
    branchName: db.gymName || "우리동네 헬스장",
    notice: "운동 전 스트레칭 5분 필수! 기구 사용 후 원위치 부탁드립니다.",
    staffs: [{ id: "staff01", shift: "09:00~18:00", perm: true }],
    attendance: [],
    calls: [],
    members: [
      { name: db.currentUser || "홍길동(체험)", feePaid: true, expireDate: "2026-12-31" },
      { name: "김헬린", feePaid: true, expireDate: "2027-01-15" }
    ]
  };
}

// 계정별로 서버에 저장·동기화되는 "개인 데이터"의 기본값
export function personalDefaults(): PersonalData {
  return {
    envMode: "home", // "home" | "gym"
    body: { gender: "M", height: 175, weight: 72, muscle: 32, level: 1 },
    homeEquip: ["조절식 덤벨 최대 30kg", "폼롤러", "요가 매트"],
    logs: [], // { cid, date, title, reps, kcal, muscleGainG }
    memos: [] // { cid, date, text }
  };
}

export function newId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
}

export function loadDB(): DB {
  const defaults: any = {
    users: {},
    currentUser: null,
    ...personalDefaults(),
    gymName: "우리동네 헬스장",
    gymMachines: DEFAULT_GYM_MACHINES.map((m) => ({ ...m })),
    qnas: [],
    sync: null // 클라우드 동기화 상태 { uid, logs:[cid], memos:[cid], settingsAt }
  };
  let db: any = defaults;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) db = { ...defaults, ...JSON.parse(raw) };
  } catch (_) {
    db = defaults;
  }
  if (!db.gymAdmin) db.gymAdmin = defaultGymAdmin(db);
  return db;
}

export function saveDB(db: DB) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (_) {}
}

export async function sha256(text: string) {
  if (window.crypto && window.crypto.subtle) {
    const buf = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // crypto.subtle 은 HTTPS/localhost 에서만 사용 가능 (GitHub Pages 는 HTTPS 라 정상)
  return btoa(unescape(encodeURIComponent(text)));
}

export function maskEmail(email?: string) {
  const [id, dom] = (email || "").split("@");
  if (!dom) return "***";
  return id.slice(0, 2) + "***@" + dom;
}

// KISA / NIST 비밀번호 정책 (8자 이상, 영문+숫자+특수문자, 닉네임·연속문자 제외)
export function checkPasswordRules(pass: string, nickname = "") {
  const lenOk = pass.length >= 8;
  const alphaOk = /[A-Za-z]/.test(pass);
  const numOk = /[0-9]/.test(pass);
  const specOk = /[!@#$%^&*()_+\-=[\]{};':"|,.<>/?`~\\]/.test(pass);
  const lower = pass.toLowerCase();
  const nickBad = nickname && nickname.length >= 2 && lower.includes(nickname.toLowerCase());
  const seqBad = /(0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf|password|1111|aaaa)/i.test(pass);
  const safeOk = pass.length > 0 && !nickBad && !seqBad;
  return { lenOk, alphaOk, numOk, specOk, safeOk, valid: lenOk && alphaOk && numOk && specOk && safeOk };
}

// 보유 조절식 덤벨의 최대 무게(kg). 없으면 0. (예전 "미니덤벨 10/20/30kg" 형식도 인식)
export function dumbbellMax(equip: string[] | undefined) {
  let max = 0;
  for (const e of equip || []) {
    const m = e.match(/(?:조절식 덤벨 최대|미니덤벨)\s*(\d+(?:\.\d+)?)\s*kg/);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max;
}

// 인바디 기반 적정 무게 (보유 덤벨 최대 무게를 넘지 않게 조절)
export function getRecommendedWeightText(st: ExerciseItem, body: Body, equip?: string[]) {
  const b = body;
  const baseFactor = (b.muscle / 32) * (b.gender === "M" ? 1 : 0.65) * Number(b.level || 1);
  if (st.gear.includes("맨몸") || st.gear.includes("폼롤러") || st.gear === "매트") return st.gear;
  let recKg = 10;
  if (st.muscleGroup === "legs" || st.muscleGroup === "back") {
    recKg = Math.min(30, Math.max(10, Math.round((20 * baseFactor) / 5) * 5));
  } else if (st.muscleGroup === "chest") {
    recKg = Math.min(30, Math.max(10, Math.round((15 * baseFactor) / 5) * 5));
  } else {
    recKg = Math.min(20, Math.max(10, Math.round((10 * baseFactor) / 5) * 5));
  }
  if (!equip) return `추천 ${recKg}kg`;
  const max = dumbbellMax(equip);
  if (max <= 0) return "덤벨 없음 → 물병·가방으로 대체";
  return recKg > max ? `추천 ${max}kg (보유 최대)` : `추천 ${recKg}kg`;
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandom5ForCategory(cat: Category) {
  if (cat.id === "stretch") return [...cat.items];
  // 등록된 영상 운동은 매번 최대 2개까지 우선 포함
  const custom = shuffleArray(cat.items.filter((it) => it.custom)).slice(0, 2);
  const rest = shuffleArray(cat.items.filter((it) => !custom.includes(it)));
  return shuffleArray([...custom, ...rest.slice(0, 5 - custom.length)]);
}

export function pickRandom5ByDifficulty(cat: Category, diff: string) {
  const catMatches = cat.items.filter((it) => it.difficulty === diff);
  if (catMatches.length >= 5) return shuffleArray(catMatches).slice(0, 5);
  const usedIds = new Set(catMatches.map((x) => x.id));
  const rest = cat.items.filter((it) => !usedIds.has(it.id));
  return [...shuffleArray(catMatches), ...shuffleArray(rest)].slice(0, Math.min(5, cat.items.length));
}

// 운동 1건 완료 → 로그 (칼로리 / 가상 근성장량)
export function makeLog(st: ExerciseItem, weightKg?: number, sets = 1): WorkoutLog {
  const total = st.reps * sets;
  const mins = ((st.repMs || 2000) * total) / 60000;
  const met = st.difficulty === "어려움" ? 6.0 : st.difficulty === "보통" ? 4.5 : 3.2;
  const kcal = Math.max(4, Math.round(met * (weightKg || 70) * (mins / 60) * 1.8));
  const muscleGainG = Number((kcal * 0.035).toFixed(1));
  return { date: localDateStr(), title: st.title, reps: total, kcal, muscleGainG };
}

export function buildTodayMarkdown(db: DB) {
  const todayStr = localDateStr();
  const todayLogs = db.logs.filter((l) => l.date === todayStr);
  const totalKcal = todayLogs.reduce((a, b) => a + b.kcal, 0);
  const totalMus = todayLogs.reduce((a, b) => a + b.muscleGainG, 0).toFixed(1);
  const b = db.body;
  const gym = db.envMode === "gym";
  return [
    "---",
    `date: ${todayStr}`,
    "tags: [홈트, 운동기록, 우리집헬린이]",
    `env: ${gym ? db.gymName : "홈트"}`,
    `weight_kg: ${b.weight}`,
    `muscle_kg: ${b.muscle}`,
    `total_kcal: ${totalKcal}`,
    `est_muscle_gain_g: ${totalMus}`,
    "---",
    "",
    `# 🏋️ ${todayStr} 운동 기록`,
    "",
    `- **환경:** ${gym ? `헬스장 (${db.gymName})` : "홈트"}`,
    `- **신체 정보:** ${b.gender === "M" ? "남성" : "여성"} · ${b.height}cm · ${b.weight}kg (골격근 ${b.muscle}kg)`,
    `- **오늘 요약:** 총 **${todayLogs.length}종** 완료 · **${totalKcal} kcal** 소모 · 추정 근성장 **+${totalMus} g**`,
    "",
    "## 완료한 동작",
    ...(todayLogs.length
      ? todayLogs.map((l, i) => `- [x] ${i + 1}. **${l.title}** (${l.reps}회 · ${l.kcal} kcal)`)
      : ["- [ ] 아직 완료한 동작이 없습니다."]),
    ""
  ].join("\n");
}
