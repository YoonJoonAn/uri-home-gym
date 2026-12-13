import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { buildTodayMarkdown, loadDB, localDateStr, saveDB } from "./lib/db.js";
import { supabase, cloudEnabled } from "./lib/supabase.js";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [db, setDb] = useState(loadDB);
  const dbRef = useRef(db);

  // db 를 수정하고 즉시 저장. 수정된 새 db 를 반환합니다.
  const update = useCallback((fn) => {
    const next = structuredClone(dbRef.current);
    fn(next);
    dbRef.current = next;
    setDb(next);
    saveDB(next);
    return next;
  }, []);

  // ---- Toast ----
  const [toastState, setToastState] = useState({ msg: "저장되었습니다!", show: false });
  const toastTimer = useRef(null);
  const toast = useCallback((msg) => {
    setToastState({ msg, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastState((t) => ({ ...t, show: false })), 2200);
  }, []);

  // ---- 로그인 게이트 ----
  const [gateOpen, setGateOpen] = useState(() => cloudEnabled || !(db.currentUser && db.users[db.currentUser]));

  // ---- 클라우드(Supabase) 인증: 설정이 있을 때만 사용. 없으면 기존 로컬 모드 ----
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null); // { nickname, gender, role, branchId }
  const [authReady, setAuthReady] = useState(!cloudEnabled);
  const [profileTick, setProfileTick] = useState(0);
  const [aal, setAal] = useState(null); // "aal1" | "aal2"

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

  // 화면에서 쓰는 "현재 사용자" (클라우드/로컬 공통 형태)
  const localUser = db.currentUser && db.users[db.currentUser];
  const me = cloudEnabled
    ? (session && profile ? { nickname: profile.nickname, gender: profile.gender, email: session.user.email, role: profile.role, branchId: profile.branchId, cloud: true } : null)
    : (localUser ? { nickname: localUser.nickname, gender: localUser.gender, email: localUser.email, passUpdatedAt: localUser.passUpdatedAt, role: "member", cloud: false } : null);

  const auth = {
    signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    signUp: ({ email, password, nickname, gender, birth }) =>
      supabase.auth.signUp({
        email, password,
        // 인증 메일의 링크가 사이트 루트가 아닌 이 앱의 주소(/uri-home-gym/)로 돌아오도록 명시
        options: { data: { nickname, gender, birth }, emailRedirectTo: window.location.origin + window.location.pathname }
      }),
    signOut: () => supabase.auth.signOut(),
    updatePassword: (password) => supabase.auth.updateUser({ password }),
    nicknameAvailable: async (nickname) => {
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

  // ---- Obsidian (File System Access API, localhost 전용) ----
  const dirHandle = useRef(null);
  const [obsName, setObsName] = useState(null);
  const [autoSave, setAutoSave] = useState(true);
  const [notes, setNotes] = useState({ type: "text", text: null });

  const readNotes = useCallback(async () => {
    const h = dirHandle.current;
    if (!h) {
      setNotes({ type: "text", text: "먼저 [📂 Obsidian 폴더 연결] 버튼으로 로컬 폴더를 선택해 주세요." });
      return;
    }
    try {
      const files = [];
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
      setNotes({ type: "text", text: "폴더 읽기 중 오류가 발생했습니다: " + err.message });
    }
  }, []);

  const writeToday = useCallback(async (dbSnapshot, silent = false) => {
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
    if (!window.showDirectoryPicker) {
      toast("이 브라우저에서는 폴더 연결이 제한됩니다. PC 크롬/엣지의 localhost 환경에서 시도해 주세요.");
      return;
    }
    try {
      dirHandle.current = await window.showDirectoryPicker({ mode: "readwrite" });
      setObsName(dirHandle.current.name);
      toast(`Obsidian 폴더(${dirHandle.current.name}) 연결 완료!`);
      await readNotes();
    } catch (err) {
      if (err && err.name !== "AbortError") toast("폴더 연결 실패: PC에서 localhost 로 실행 후 시도해 주세요.");
    }
  }, [toast, readNotes]);

  const obsidian = {
    name: obsName,
    connected: () => !!dirHandle.current,
    autoSave,
    setAutoSave,
    notes,
    connect,
    readNotes,
    writeToday
  };

  const value = { db, dbRef, update, toast, toastState, gateOpen: gateOpen && authReady, setGateOpen, obsidian, cloud: cloudEnabled, me, auth, session, refreshProfile, aal, refreshAal,
    // 관리자·사장님·알바는 Google OTP(aal2) 필수
    mfaPending: cloudEnabled && !!me && ["admin", "owner", "staff"].includes(me.role) && aal !== "aal2" };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
