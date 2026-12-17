// 앱 전체에서 공유하는 타입 정의
export type Difficulty = "쉬움" | "보통" | "어려움";
export type Gender = "M" | "F";
export type Role = "admin" | "owner" | "staff" | "member";

export interface ExerciseItem {
  id: string;
  title: string;
  effect: string;
  gear: string;
  gymNo: string;
  muscleGroup: string;
  difficulty: Difficulty | string;
  reps: number;
  unit?: string;
  type?: string;
  gifUrl?: string;
  portrait?: boolean; // 세로 영상(쇼츠)
  embedId?: string; // 앱 안에서 재생하는 영상 ID (링크 노출 없음)
  videoUrl?: string;
  repMs?: number;
  cue?: string;
  frames?: string[];
  src?: string;
  repsPerCycle?: number;
  custom?: boolean; // 관리자·사장님이 등록한 영상 운동
  customId?: string;
  startSec?: number; // 영상 구간 (초)
  endSec?: number | null;
  scope?: string;
}

export interface Category {
  id: string;
  dayIndex: number | null;
  label: string;
  desc: string;
  items: ExerciseItem[];
}

export interface Body { gender: Gender; height: number; weight: number; muscle: number; level: number | string }
export interface WorkoutLog { cid?: string; date: string; title: string; reps: number; kcal: number; muscleGainG: number }
export interface Memo { cid?: string; date: string; text: string }
export interface GymMachine { no: string; name: string }
export interface GymMember { name: string; feePaid: boolean; expireDate: string }
export interface GymCall { sender: string; msg: string; time: string; done: boolean }
export interface GymStaff { id: string; shift: string; perm: boolean }
export interface GymAdmin {
  role: "member" | "staff" | "owner";
  branchName: string;
  notice: string;
  staffs: GymStaff[];
  attendance: string[];
  calls: GymCall[];
  members: GymMember[];
}
export interface SyncState { uid: string; logs: string[]; memos: string[]; settingsAt?: number; [k: string]: unknown }
export interface LocalUser { nickname: string; gender: Gender; email: string; passUpdatedAt?: string; [k: string]: unknown }
export interface Qna { [k: string]: unknown }

export interface PersonalData {
  envMode: "home" | "gym";
  body: Body;
  homeEquip: string[];
  logs: WorkoutLog[];
  memos: Memo[];
}

export interface DB extends PersonalData {
  users: Record<string, any>;
  currentUser: string | null;
  gymName: string;
  gymMachines: GymMachine[];
  qnas: any[];
  sync: SyncState | null;
  gymAdmin: GymAdmin;
  [extra: string]: any;
}
