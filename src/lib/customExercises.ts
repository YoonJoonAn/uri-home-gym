import { CATEGORIES } from "../data/exercises";
import type { ExerciseItem } from "../types";
import { supabase } from "./supabase";

// 유튜브 주소(watch, youtu.be, shorts, embed) 또는 11자 ID 에서 영상 ID 추출
export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : "https://" + s);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else {
        const m = u.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?]+)/);
        if (m) id = m[1];
      }
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export interface CustomRow {
  id: string;
  scope: "global" | "branch";
  branch_id: string | null;
  category_id: string;
  title: string;
  effect: string;
  cue: string;
  video_id: string | null;
  video_path: string | null;
  reps: number;
  unit: string;
  rep_ms: number;
  difficulty: string;
  gear: string;
  start_sec: number;
  end_sec: number | null;
  created_at: string;
}

function toItem(r: CustomRow): ExerciseItem {
  return {
    id: "c_" + r.id,
    title: r.title,
    effect: r.effect || "영상을 보며 따라 하세요",
    gear: r.gear || "맨몸",
    gymNo: "#07 스트레칭 존",
    muscleGroup: "custom",
    difficulty: r.difficulty,
    reps: r.reps,
    unit: r.unit,
    type: "gif",
    gifUrl: r.video_id ? `https://i.ytimg.com/vi/${r.video_id}/hqdefault.jpg` : "",
    embedId: r.video_id || undefined,
    videoUrl: r.video_path ? supabase.storage.from("exercise-videos").getPublicUrl(r.video_path).data.publicUrl : undefined,
    repMs: r.rep_ms,
    cue: r.cue || "영상 속 동작을 천천히 따라 하세요. 통증이 있으면 바로 중단하세요.",
    custom: true,
    customId: r.id,
    startSec: r.start_sec || 0,
    endSec: r.end_sec,
    scope: r.scope
  };
}

// 서버에서 받은 운동을 기본 카테고리에 끼워 넣음 (이전에 넣은 것은 먼저 제거)
export function applyCustomExercises(rows: CustomRow[]) {
  for (const c of CATEGORIES) c.items = c.items.filter((it) => !it.custom);
  for (const r of rows) {
    const cat = CATEGORIES.find((c) => c.id === r.category_id);
    if (cat) cat.items.push(toItem(r));
  }
}

export async function fetchCustomExercises(): Promise<CustomRow[]> {
  const { data, error } = await supabase.from("custom_exercises").select("*").order("created_at", { ascending: false });
  if (error) return [];
  return (data || []) as CustomRow[];
}

// "1:05", "01:05", "1:02:03", "65" → 초 (빈 값은 null)
export function parseTime(input: string): number | null | undefined {
  const s = input.trim();
  if (!s) return null;
  if (!/^\d+(:\d{1,2}){0,2}$/.test(s)) return undefined; // 형식 오류
  const parts = s.split(":").map(Number);
  if (parts.slice(1).some((n) => n > 59)) return undefined;
  return parts.reduce((a, n) => a * 60 + n, 0);
}

export const fmtSec = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;

// 앱 안에서 재생할 영상 주소 (구간이 있으면 그 구간만)
export function embedSrc(id: string, start = 0, end?: number | null) {
  const clip = (start > 0 ? `&start=${start}` : "") + (end ? `&end=${end}` : "");
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&autoplay=1&mute=1&modestbranding=1${clip}${end ? "" : `&loop=1&playlist=${id}`}`;
}
