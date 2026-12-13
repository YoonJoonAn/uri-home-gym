import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import type { DB, Gender, Role } from "./types";
import { buildTodayMarkdown, loadDB, localDateStr, personalDefaults, saveDB } from "./lib/db";
import { personalSnapshot, runSync, settingsKey, stampIds } from "./lib/cloudSync";
import { supabase, cloudEnabled } from "./lib/supabase";
import { applyCustomExercises, fetchCustomExercises } from "./lib/customExercises";

export interface Me {
  nickname: string;
  gender: Gender;
  email?: string;
  role: Role;
  branchId?: string | null;
  passUpdatedAt?: string;
  cloud: boolean;
}
export interface SyncStatus { status: "idle" | "syncing" | "ok" | "error" | "offline"; at: number | null; error: string | null }
export interface Notes { type: "text" | "list"; text?: string | null; folder?: string; count?: number; files?: { name: string; size: number }[] }
export interface ObsidianApi {
  name: string | null;
  connected: () => boolean;
  autoSave: boolean;
  setAutoSave: (v: boolean) => void;
  notes: Notes;
  connect: () => Promise<void>;
  readNotes: () => Promise<void>;
  writeToday: (db: DB, silent?: boolean) => Promise<void>;
}
export interface AuthApi {
  signIn: (email: string, password: string) => Promise<{ error: { message: string } | null; data?: any }>;
  signUp: (a: { email: string; password: string; nickname: string; gender: string; birth: string }) => Promise<{ error: { message: string } | null; data?: any }>;
  signOut: () => Promise<{ error: null }>;
  updatePassword: (password: string) => Promise<{ error: { message: string } | null }>;
  nicknameAvailable: (nickname: string) => Promise<boolean>;
}
export interface AppCtx {
  db: DB;
  dbRef: { current: DB };
  update: (fn: (d: DB) => void) => DB;
  toast: (msg: string) => void;
  toastState: { msg: string; show: boolean };
  gateOpen: boolean;
  setGateOpen: (v: boolean) => void;
  obsidian: ObsidianApi;
  cloud: boolean;
  me: Me | null;
  auth: AuthApi;
  session: Session | null;
  refreshProfile: () => void;
  aal: string | null;
  refreshAal: () => Promise<void>;
  syncState: SyncStatus;
  syncNow: () => Promise<void>;
  mfaPending: boolean;
  exVersion: number; // 등록 운동이 바뀔 때마다 증가
  reloadExercises: () => void;
}

const Ctx = createContext<AppCtx>(null as unknown as AppCtx);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState(loadDB);
  const dbRef = useRef(db);

  // ---- 클라우드 동기화 상태 ----
  const SNAP = "homet_cloud_";
  const uidRef = useRef<string | null>(null);
  const syncing = useRef(false);
  const again = useRef(false);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [syncState, setSyncState] = useState<SyncStatus>({ status: "idle", at: null, error: null });

  // 저장 + 화면 갱신. 로그인 중이면 이 계정의 개인 데이터 사본도 기기에 보관(오프라인 대비)
  const commit = useCallback((next: DB) => {
    dbRef.current = next;
    setDb(next);
    saveDB(next);
    const u = uidRef.current;
    if (u && next.sync?.uid === u) {
      try { localStorage.setItem(SNAP + u, JSON.stringify(personalSnapshot(next))); } catch (_) {}
    }
  }, []);

  const syncNowRef = useRef<(() => Promise<void>) | null>(null);
  const scheduleSync = useCallback((ms = 1500) => {
    if (!uidRef.current) return;
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => syncNowRef.current && syncNowRef.current(), ms);
  }, []);

  // db 를 수정하고 즉시 저장. 수정된 새 db 를 반환합니다.
  const update = useCallback((fn: (d: DB) => void) => {
    const prev = dbRef.current;
    const next = structuredClone(prev);
    fn(next);
    const cloudOn = !!uidRef.current && next.sync?.uid === uidRef.current;
    if (cloudOn) {
      stampIds(next);
      if (settingsKey(prev) !== settingsKey(next)) next.sync!.settingsAt = Date.now();
    }
    commit(next);
    if (cloudOn) scheduleSync();
    return next;
  }, [commit, scheduleSync]);

  const syncNow = useCallback(async () => {
    const u = uidRef.current;
    if (!supabase || !u || dbRef.current.sync?.uid !== u) return;
    if (syncing.current) { again.current = true; return; }
    if (typeof navigator !== "undefined" && navigator.onLine === false) { setSyncState((s) => ({ ...s, status: "offline" })); return; }
    syncing.current = true;
    setSyncState((s) => ({ ...s, status: "syncing" }));
    try {
      await runSync({
        uid: u,
        getDb: () => dbRef.current,
        mutate: (fn: (d: DB) => void) => { const n = structuredClone(dbRef.current); stampIds(n); fn(n); commit(n); }
      });
      setSyncState({ status: "ok", at: Date.now(), error: null });
    } catch (e) {
      setSyncState((s) => ({ status: "error", at: s.at, error: (e as Error)?.message || String(e) }));
    } finally {
      syncing.current = false;
      if (again.current) { again.current = false; scheduleSync(300); }
    }
  }, [commit, scheduleSync]);
  syncNowRef.current = syncNow;

  // ---- Toast ----
  const [toastState, setToastState] = useState({ msg: "저장되었습니다!", show: false });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const toast = useCallback((msg: string) => {
    setToastState({ msg, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastState((t) => ({ ...t, show: false })), 2200);
  }, []);

  // ---- 로그인 게이트 ----
  const [gateOpen, setGateOpen] = useState(() => cloudEnabled || !(db.currentUser && db.users[db.currentUser]));

  // ---- 클라우드(Supabase) 인증: 설정이 있을 때만 사용. 없으면 기존 로컬 모드 ----
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<{ nickname: string; gender: Gender; role: Role; branchId: string | null } | null>(null); // { nickname, gender, role, branchId }
  const [authReady, setAuthReady] = useState(!cloudEnabled);
  const [profileTick, setProfileTick] = useState(0);
  const [aal, setAal] = useState<string | null>(null); // "aal1" | "aal2"

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, sess) => setSession(sess));
    return () => sub.subscription.unsubscribe();
  }, []);

  const uid = session?.user?.id;
  useEffect(() => {
    if (!supabase) return;
    if (!uid) { setProfile(null); return; }
    let alive = true;
    (async () => {
      const [p, r] = await Promise.all([
        supabase.from("profiles").select("nickname, gender").eq("id", uid).maybeSingle(),
        supabase.from("user_roles").select("role, branch_id").eq("user_id", uid).maybeSingle()
      ]);
      if (!alive) return;
      setProfile({
        nickname: p.data?.nickname || "회원",
        gender: p.data?.gender || "M",
        role: r.data?.role || "member",
        branchId: r.data?.branch_id || null
      });
      setGateOpen(false);
    })();
    return () => { alive = false; };
  }, [uid, profileTick]);

  // 관리자·사장님이 등록한 영상 운동 불러오기
  const [exVersion, setExVersion] = useState(0);
  const reloadExercises = useCallback(() => setExVersion((v) => v + 1), []);
  useEffect(() => {
    if (!cloudEnabled) return;
    let alive = true;
    (async () => {
      const rows = uid ? await fetchCustomExercises() : [];
      if (!alive) return;
      applyCustomExercises(rows);
      setExTick((t) => t + 1);
    })();
    return () => { alive = false; };
  }, [uid, session?.access_token, exVersion]);
  const [exTick, setExTick] = useState(0);

  // 화면에서 쓰는 "현재 사용자" (클라우드/로컬 공통 형태)
  const localUser = db.currentUser && db.users[db.currentUser];
  const me: Me | null = cloudEnabled
    ? (session && profile ? { nickname: profile.nickname, gender: profile.gender, email: session.user.email, role: profile.role, branchId: profile.branchId, cloud: true } : null)
    : (localUser ? { nickname: localUser.nickname, gender: localUser.gender, email: localUser.email, passUpdatedAt: localUser.passUpdatedAt, role: "member" as Role, cloud: false } : null);

  const auth: AuthApi = {
    signIn: (email: string, password: string) => supabase.auth.signInWithPassword({ email, password }),
    signUp: ({ email, password, nickname, gender, birth }) =>
      supabase.auth.signUp({
        email, password,
        // 인증 메일의 링크가 사이트 루트가 아닌 이 앱의 주소(/uri-home-gym/)로 돌아오도록 명시
        options: { data: { nickname, gender, birth }, emailRedirectTo: window.location.origin + window.location.pathname }
      }),
    signOut: async () => {
      // 로그아웃 전에 아직 못 올린 기록을 서버로 보냄 (최대 4초 대기)
      try { await Promise.race([syncNowRef.current && syncNowRef.current(), new Promise((r) => setTimeout(r, 4000))]); } catch (_) {}
      // scope "local": 이 기기에서만 로그아웃 (기본값 global 은 폰·PC 등 모든 기기를 로그아웃시키고, 이미 만료된 세션이면 403 이 납니다)
      try { await supabase.auth.signOut({ scope: "local" }); } catch (_) {}
      return { error: null };
    },
    updatePassword: (password: string) => supabase.auth.updateUser({ password }),
    nicknameAvailable: async (nickname: string) => {
      const { data, error } = await supabase.rpc("nickname_available", { p_nickname: nickname });
      return error ? true : data; // 조회 실패 시 서버 unique 제약이 최종 방어
    }
  };
  const refreshAal = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    setAal(data?.currentLevel || null);
  }, []);
  useEffect(() => { if (uid) refreshAal(); else setAal(null); }, [uid, session?.access_token, refreshAal]);

  const refreshProfile = useCallback(() => setProfileTick((n) => n + 1), []);

  // ---- 로그인 시: 이 계정의 개인 데이터로 전환 후 서버와 동기화 ----
  const initFor = useRef<string | null>(null);
  useEffect(() => {
    if (!supabase || !uid) return;
    uidRef.current = uid;
    if (initFor.current === uid) return;
    initFor.current = uid;
    const cur = dbRef.current;
    if (cur.sync?.uid !== uid) {
      let snap = null;
      try { snap = JSON.parse(localStorage.getItem(SNAP + uid) || "null"); } catch (_) {}
      const guestCount = !cur.sync?.uid ? (cur.logs?.length || 0) + (cur.memos?.length || 0) : 0;
      let base = personalDefaults();
      let settingsAt = 0;
      if (snap) {
        base = { ...base, envMode: snap.envMode || base.envMode, body: snap.body || base.body, homeEquip: snap.homeEquip || base.homeEquip, logs: snap.logs || [], memos: snap.memos || [] };
        settingsAt = snap.sync?.settingsAt || 0;
      } else if (guestCount > 0 && window.confirm(`이 기기에 로그인 전에 저장된 운동 기록 ${guestCount}건이 있습니다.\n이 계정으로 가져올까요?\n(취소하면 가져오지 않습니다)`)) {
        base = { ...base, envMode: cur.envMode, body: cur.body, homeEquip: cur.homeEquip, logs: cur.logs, memos: cur.memos };
        settingsAt = Date.now();
      }
      const next = structuredClone(cur);
      Object.assign(next, structuredClone(base));
      next.sync = { uid, logs: snap?.sync?.logs || [], memos: snap?.sync?.memos || [], settingsAt };
      stampIds(next);
      commit(next);
    }
    syncNow();
  }, [uid, commit, syncNow]);

  // ---- 로그아웃(또는 세션 만료) 시: 화면에서 이 계정의 개인 데이터를 치움 (사본은 기기에 남아 다음 로그인 때 이어짐) ----
  useEffect(() => {
    if (!supabase || !authReady || uid) return;
    uidRef.current = null;
    initFor.current = null;
    if (dbRef.current.sync?.uid) {
      const next = structuredClone(dbRef.current);
      Object.assign(next, personalDefaults());
      next.sync = null;
      commit(next);
    }
  }, [uid, authReady, commit]);

  // ---- 다른 기기에서 바꾼 내용 반영: 앱을 다시 열거나 인터넷이 돌아올 때 ----
  useEffect(() => {
    if (!supabase) return;
    const onVis = () => { if (document.visibilityState === "visible") scheduleSync(300); };
    const onOnline = () => scheduleSync(300);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("online", onOnline);
    window.addEventListener("focus", onOnline);
    return () => { document.removeEventListener("visibilitychange", onVis); window.removeEventListener("online", onOnline); window.removeEventListener("focus", onOnline); };
  }, [scheduleSync]);

  // ---- Obsidian (File System Access API, localhost 전용) ----
  const dirHandle = useRef<any>(null);
  const [obsName, setObsName] = useState<string | null>(null);
  const [autoSave, setAutoSave] = useState(true);
  const [notes, setNotes] = useState<Notes>({ type: "text", text: null });

  const readNotes = useCallback(async () => {
    const h = dirHandle.current;
    if (!h) {
      setNotes({ type: "text", text: "먼저 [📂 Obsidian 폴더 연결] 버튼으로 로컬 폴더를 선택해 주세요." });
      return;
    }
    try {
      const files: { name: string; size: number }[] = [];
      for await (const entry of h.values()) {
        if (entry.kind === "file" && entry.name.endsWith(".md")) {
          const file = await entry.getFile();
          files.push({ name: entry.name, size: file.size });
        }
      }
      files.sort((a, b) => b.name.localeCompare(a.name));
      if (!files.length) {
        setNotes({ type: "text", text: "폴더에 .md 파일이 아직 없습니다. 오늘 운동 기록을 저장해 보세요!" });
      } else {
        setNotes({ type: "list", folder: h.name, count: files.length, files: files.slice(0, 8) });
      }
    } catch (err) {
      setNotes({ type: "text", text: "폴더 읽기 중 오류가 발생했습니다: " + (err as Error).message });
    }
  }, []);

  const writeToday = useCallback(async (dbSnapshot: DB, silent = false) => {
    const h = dirHandle.current;
    if (!h) {
      if (!silent) toast("먼저 Obsidian 폴더를 연결해 주세요.");
      return;
    }
    try {
      const fileName = `${localDateStr()}_운동기록.md`;
      const fh = await h.getFileHandle(fileName, { create: true });
      const w = await fh.createWritable();
      await w.write(buildTodayMarkdown(dbSnapshot));
      await w.close();
      if (!silent) toast(`${fileName} 저장 완료!`);
      await readNotes();
    } catch (_) {
      if (!silent) toast("저장 실패: localhost 환경인지 확인해 주세요.");
    }
  }, [toast, readNotes]);

  const connect = useCallback(async () => {
    if (!(window as any).showDirectoryPicker) {
      toast("이 브라우저에서는 폴더 연결이 제한됩니다. PC 크롬/엣지의 localhost 환경에서 시도해 주세요.");
      return;
    }
    try {
      dirHandle.current = await (window as any).showDirectoryPicker({ mode: "readwrite" });
      setObsName(dirHandle.current.name);
      toast(`Obsidian 폴더(${dirHandle.current.name}) 연결 완료!`);
      await readNotes();
    } catch (err) {
      if (err && (err as Error).name !== "AbortError") toast("폴더 연결 실패: PC에서 localhost 로 실행 후 시도해 주세요.");
    }
  }, [toast, readNotes]);

  const obsidian: ObsidianApi = {
    name: obsName,
    connected: () => !!dirHandle.current,
    autoSave,
    setAutoSave,
    notes,
    connect,
    readNotes,
    writeToday
  };

  const value: AppCtx = { db, dbRef, update, toast, toastState, gateOpen: gateOpen && authReady, setGateOpen, obsidian, cloud: cloudEnabled, me, auth, session, refreshProfile, aal, refreshAal, syncState, syncNow, exVersion: exTick, reloadExercises,
    // 관리자·사장님·알바는 Google OTP(aal2) 필수
    mfaPending: cloudEnabled && !!me && ["admin", "owner", "staff"].includes(me.role) && aal !== "aal2" };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
