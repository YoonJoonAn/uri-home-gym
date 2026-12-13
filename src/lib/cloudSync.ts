import { supabase } from "./supabase";
import { newId, personalDefaults } from "./db";
import type { DB, Memo, WorkoutLog } from "../types";

type Row = Record<string, any>;
type Pushed = { up: string[]; del: string[] };

// ---------------------------------------------------------------
// 운동 기록 · 메모 · 설정 동기화 (로그인한 본인 데이터만, RLS 로 서버가 보장)
// 각 기록은 기기에서 만든 고유 id(cid)로 식별 → 여러 기기에서 써도 합쳐지고 중복되지 않습니다.
//   내 기기에만 있음            → 서버로 올림
//   서버에만 있음(처음 봄)       → 내 기기로 내려받음
//   예전에 동기화됐는데 한쪽에서 사라짐 → 삭제된 것으로 보고 다른 쪽도 삭제
// 설정(신체정보 등)은 가장 최근에 바꾼 쪽이 이깁니다.
// ---------------------------------------------------------------
const PAGE = 1000;
const CHUNK = 200;
const DEL_CHUNK = 50; // 삭제는 id 목록이 주소(URL)에 들어가므로 짧게 나눔

export function stampIds(db: DB) {
  db.logs.forEach((l) => { if (!l.cid) l.cid = newId(); });
  db.memos.forEach((m) => { if (!m.cid) m.cid = newId(); });
}

export function personalSnapshot(db: DB) {
  return { envMode: db.envMode, body: db.body, homeEquip: db.homeEquip, logs: db.logs, memos: db.memos, sync: db.sync };
}

export function settingsKey(db: Pick<DB, "body" | "homeEquip" | "envMode">) {
  return JSON.stringify([db.body, db.homeEquip, db.envMode]);
}

async function fetchAll(table: string, cols: string): Promise<Row[]> {
  let all: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from(table).select(cols).order("id", { ascending: true }).range(from, from + PAGE - 1);
    if (error) throw error;
    all = all.concat(data);
    if (data.length < PAGE) break;
  }
  return all;
}

const chunks = <T,>(arr: T[], n: number): T[][] => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

// 한 종류(기록/메모)의 로컬·서버 비교
export function reconcile<T extends { cid?: string }>(localArr: T[], serverRows: Row[], syncedIds: string[], fromRow: (r: Row) => T) {
  const srv = new Map(serverRows.map((r) => [r.client_id, r]));
  const synced = new Set(syncedIds);
  const localIds = new Set(localArr.map((x) => x.cid));
  const keep: T[] = [];
  const upload: T[] = [];
  for (const x of localArr) {
    if (srv.has(x.cid)) keep.push(x);
    else if (synced.has(x.cid as string)) { /* 다른 기기에서 삭제됨 → 여기서도 제거 */ }
    else { keep.push(x); upload.push(x); }
  }
  for (const r of serverRows) {
    if (!localIds.has(r.client_id) && !synced.has(r.client_id)) keep.push(fromRow(r));
  }
  const del = [...synced].filter((id) => !localIds.has(id) && srv.has(id)); // 여기서 삭제됨 → 서버도 삭제
  return { keep, upload, del, serverIds: [...srv.keys()] };
}

const byDate = (a: { date: string }, b: { date: string }) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
const logFromRow = (r: Row): WorkoutLog => ({ cid: r.client_id, date: r.log_date, title: r.title, reps: r.reps, kcal: r.kcal, muscleGainG: Number(r.muscle_gain_g) });
const memoFromRow = (r: Row): Memo => ({ cid: r.client_id, date: r.memo_date, text: r.body });
const logToRow = (uid: string) => (l: WorkoutLog) => ({ user_id: uid, client_id: l.cid, log_date: l.date, title: String(l.title).slice(0, 100), reps: Math.round(l.reps) || 0, kcal: Math.round(l.kcal) || 0, muscle_gain_g: Number(l.muscleGainG) || 0 });
const memoToRow = (uid: string) => (m: Memo) => ({ user_id: uid, client_id: m.cid, memo_date: m.date, body: String(m.text).slice(0, 2000) });

async function push(table: string, rows: { cid?: string; row: Row }[], uid: string, del: string[]): Promise<Pushed> {
  const ok: Pushed = { up: [], del: [] };
  for (const c of chunks(rows, CHUNK)) {
    const { error } = await supabase.from(table).upsert(c.map((r) => r.row), { onConflict: "user_id,client_id", ignoreDuplicates: true });
    if (error) throw error;
    ok.up.push(...c.map((r) => r.cid as string));
  }
  for (const c of chunks(del, DEL_CHUNK)) {
    const { error } = await supabase.from(table).delete().eq("user_id", uid).in("client_id", c);
    if (error) throw error;
    ok.del.push(...c);
  }
  return ok;
}

// mutate(fn): 최신 db 복사본에 fn 을 적용해 저장 (동기화를 다시 예약하지 않음)
export async function runSync({ uid, getDb, mutate }: { uid: string; getDb: () => DB; mutate: (fn: (d: DB) => void) => void }): Promise<{ aborted: true } | { up: number; down: number }> {
  // 1) 서버 현황 읽기
  const [sLogs, sMemos, sSet] = await Promise.all([
    fetchAll("workout_logs", "client_id, log_date, title, reps, kcal, muscle_gain_g"),
    fetchAll("workout_memos", "client_id, memo_date, body"),
    supabase.from("user_settings").select("body, home_equip, env_mode, client_updated_at").eq("user_id", uid).maybeSingle()
  ]);
  if (sSet.error) throw sSet.error;
  const sData = sSet.data as Row | null;

  // 2) 비교 후 내 기기 데이터에 반영 (await 없이 한 번에 → 중간에 끼어드는 수정 없음)
  const cur = getDb();
  if (!cur.sync || cur.sync.uid !== uid) return { aborted: true }; // 그 사이 로그아웃/계정 전환됨
  const L = reconcile(cur.logs, sLogs, cur.sync.logs, logFromRow);
  const M = reconcile(cur.memos, sMemos, cur.sync.memos, memoFromRow);
  const srvAt = sData ? Date.parse(sData.client_updated_at) || 0 : 0;
  const localAt = cur.sync.settingsAt || 0;
  const pullSettings = !!sData && srvAt > localAt;
  const pushSettings = !sData || localAt > srvAt;
  const settingsAt: number = pullSettings ? srvAt : (localAt || Date.now());
  const settingsRow = pushSettings ? { user_id: uid, body: cur.body, home_equip: cur.homeEquip, env_mode: cur.envMode, client_updated_at: new Date(settingsAt).toISOString(), updated_at: new Date().toISOString() } : null;

  mutate((d) => {
    if (!d.sync) return;
    d.logs = L.keep.sort(byDate);
    d.memos = M.keep.sort(byDate);
    if (pullSettings) {
      d.body = { ...personalDefaults().body, ...(sData.body || {}) };
      d.homeEquip = Array.isArray(sData.home_equip) ? sData.home_equip : d.homeEquip;
      d.envMode = sData.env_mode === "gym" ? "gym" : "home";
    }
    d.sync.settingsAt = settingsAt;
  });

  // 3) 서버에 쓰기 (실패한 항목은 동기화 표시를 하지 않아 다음에 다시 시도)
  let logOk: Pushed = { up: [], del: [] }, memoOk: Pushed = { up: [], del: [] }, firstErr: unknown = null;
  try { logOk = await push("workout_logs", L.upload.map((l) => ({ cid: l.cid, row: logToRow(uid)(l) })), uid, L.del); } catch (e) { firstErr = firstErr || e; }
  try { memoOk = await push("workout_memos", M.upload.map((m) => ({ cid: m.cid, row: memoToRow(uid)(m) })), uid, M.del); } catch (e) { firstErr = firstErr || e; }
  if (settingsRow) {
    const { error } = await supabase.from("user_settings").upsert(settingsRow, { onConflict: "user_id" });
    if (error) firstErr = firstErr || error;
  }

  // 4) "서버와 일치함" 표시 갱신
  const mark = (serverIds: string[], ok: Pushed) => {
    const s = new Set(serverIds);
    ok.up.forEach((id) => s.add(id));
    ok.del.forEach((id) => s.delete(id));
    return [...s];
  };
  mutate((d) => { if (d.sync) { d.sync.logs = mark(L.serverIds, logOk); d.sync.memos = mark(M.serverIds, memoOk); } });

  if (firstErr) throw firstErr;
  return { up: logOk.up.length + memoOk.up.length, down: L.keep.length - cur.logs.length };
}
