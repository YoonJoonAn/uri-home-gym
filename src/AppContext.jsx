import { createContext, useCallback, useContext, useRef, useState } from "react";
import { buildTodayMarkdown, loadDB, localDateStr, saveDB } from "./lib/db.js";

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
  const [gateOpen, setGateOpen] = useState(() => !(db.currentUser && db.users[db.currentUser]));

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

  const value = { db, dbRef, update, toast, toastState, gateOpen, setGateOpen, obsidian };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
