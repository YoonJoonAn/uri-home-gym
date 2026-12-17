import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useApp } from "../AppContext";
import { CATEGORIES } from "../data/exercises";
import { embedSrc, fetchCustomExercises, fmtSec, parseTime, parseYouTubeId, type CustomRow } from "../lib/customExercises";
import { callAi } from "../lib/ai";
import { errMsg } from "../lib/gymOps";
import { supabase } from "../lib/supabase";

// 관리자(전체 공개) · 사장님(자기 지점만) 영상 운동 등록
const MAX_MB = 50;
const EMPTY = { url: "", category: "neck", title: "", effect: "", cue: "", reps: 10, unit: "회", sec: 3, difficulty: "보통", from: "", to: "" };

export default function ExerciseManager({ scope }: { scope: "global" | "branch" }) {
  const { toast, reloadExercises } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [list, setList] = useState<CustomRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"yt" | "file" | "ai">("yt");
  const [gen, setGen] = useState<{ state: "idle" | "running" | "done" | "error"; path?: string; msg?: string }>({ state: "idle" });
  const [hint, setHint] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const genUrl = gen.path ? supabase.storage.from("exercise-videos").getPublicUrl(gen.path).data.publicUrl : "";
  const discardGen = useCallback(async (path?: string) => { if (path) await supabase.storage.from("exercise-videos").remove([path]); }, []);

  // Gemini 가 분석 → Veo 가 졸라맨 모션 생성 → 완료되면 미리보기
  async function makeMotion() {
    if (!videoId) return toast("유튜브 주소를 확인해 주세요.");
    if (!confirm("Gemini로 모션 영상을 만듭니다.\n생성 1건마다 Google API 요금(대략 1달러 안팎)이 발생하고, 1~3분 걸립니다.\n계속할까요?")) return;
    await discardGen(gen.path);
    setGen({ state: "running", msg: "영상 속 동작을 분석하는 중…" });
    const cats = CATEGORIES.map((c) => ({ id: c.id, label: c.label }));
    const { data, error } = await callAi<{ op: string; meta: { title: string; effect: string; cue: string; categoryId: string | null; difficulty: string; reps: number } }>("start", { videoId, hint, categories: cats }, "ai-motion");
    if (error || !data) return setGen({ state: "error", msg: error || "시작하지 못했습니다." });
    const m = data.meta;
    setForm((f) => ({ ...f, title: m.title, effect: m.effect, cue: m.cue, category: m.categoryId || f.category, difficulty: m.difficulty, reps: m.reps, unit: "회" }));
    setGen({ state: "running", msg: "졸라맨 모션 영상을 만드는 중… (1~3분)" });
    for (let i = 0; i < 45; i++) {
      await new Promise((r) => setTimeout(r, 8000));
      const st = await callAi<{ done: boolean; path?: string; error?: string }>("status", { op: data.op }, "ai-motion");
      if (st.error) return setGen({ state: "error", msg: st.error });
      if (st.data?.done) {
        if (st.data.error || !st.data.path) return setGen({ state: "error", msg: st.data.error || "생성에 실패했습니다." });
        return setGen({ state: "done", path: st.data.path, msg: "완성! 영상을 확인하고 마음에 들면 등록하세요." });
      }
    }
    setGen({ state: "error", msg: "시간이 오래 걸리고 있습니다. 잠시 뒤 다시 시도해 주세요." });
  }

  const fileUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  useEffect(() => () => { if (fileUrl) URL.revokeObjectURL(fileUrl); }, [fileUrl]);
  const videoId = parseYouTubeId(form.url);
  const fromS = parseTime(form.from), toS = parseTime(form.to);
  const clipErr = fromS === undefined || toS === undefined ? "시간은 1:05 또는 65 처럼 입력하세요."
    : toS !== null && toS <= (fromS ?? 0) ? "끝 시간이 시작 시간보다 커야 합니다." : "";

  const load = useCallback(async () => {
    const rows = await fetchCustomExercises();
    setList(rows.filter((r) => r.scope === scope));
  }, [scope]);
  useEffect(() => { load(); }, [load]);

  async function add(e: FormEvent) {
    e.preventDefault();
    if (mode === "yt" && !videoId) return toast("유튜브 주소를 확인해 주세요.");
    if (mode === "yt" && clipErr) return toast(clipErr);
    if (mode === "file" && !file) return toast("영상 파일을 선택해 주세요.");
    if (mode === "ai" && gen.state !== "done") return toast("먼저 모션 영상을 만들어 주세요.");
    setBusy(true);
    let path: string | null = mode === "ai" ? gen.path || null : null;
    if (mode === "file" && file) {
      const { data: u } = await supabase.auth.getUser();
      const ext = file.type === "video/webm" ? "webm" : "mp4";
      path = `${u.user?.id}/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from("exercise-videos").upload(path, file, { contentType: file.type, upsert: false });
      if (up.error) { setBusy(false); return toast("업로드 실패: " + up.error.message); }
    }
    const { error } = await supabase.rpc("exercise_add", {
      p_category: form.category, p_title: form.title.trim(), p_effect: form.effect.trim(), p_cue: form.cue.trim(),
      p_video: mode === "yt" ? videoId : null, p_path: path, p_reps: form.reps, p_unit: form.unit, p_rep_ms: Math.round(form.sec * 1000),
      p_difficulty: form.difficulty, p_gear: "맨몸", p_start: mode === "yt" ? fromS ?? 0 : 0, p_end: mode === "yt" ? toS ?? null : null
    });
    setBusy(false);
    if (error && path && mode !== "ai") await supabase.storage.from("exercise-videos").remove([path]);
    if (error) return toast("등록 실패: " + (error.message.includes("limit") ? "등록 한도(200개)를 넘었습니다." : errMsg(error)));
    toast("운동으로 등록했습니다! 해당 카테고리 루틴에 나옵니다.");
    setForm({ ...EMPTY, category: form.category }); setFile(null); setGen({ state: "idle" }); setHint("");
    load(); reloadExercises();
  }
  const [aiBusy, setAiBusy] = useState(false);
  async function aiFill() {
    if (!videoId) return;
    setAiBusy(true);
    const { data, error } = await callAi<{ title: string; effect: string; cue: string; categoryId: string | null; difficulty: string; reps: number; unit: string }>("video_fill", { videoId, categories: CATEGORIES.map((c) => ({ id: c.id, label: c.label })) });
    setAiBusy(false);
    if (error || !data) return toast(error || "AI 채우기에 실패했습니다.");
    setForm((f) => ({ ...f, title: data.title, effect: data.effect, cue: data.cue, category: data.categoryId || f.category, difficulty: data.difficulty, reps: data.reps, unit: data.unit }));
    toast("AI가 초안을 채웠습니다. 영상과 맞는지 꼭 확인·수정하세요.");
  }
  async function del(r: CustomRow) {
    if (!confirm(`'${r.title}' 운동을 삭제할까요?`)) return;
    const { error } = await supabase.rpc("exercise_delete", { p_id: r.id });
    if (error) return toast("삭제 실패: " + errMsg(error));
    if (r.video_path) await supabase.storage.from("exercise-videos").remove([r.video_path]);
    toast("삭제했습니다."); load(); reloadExercises();
  }

  return (
    <div className="panel-card" style={{ marginBottom: 14 }}>
      <h3 style={{ fontSize: "0.95rem", marginBottom: 4 }}>🎬 영상으로 운동 등록 <small className="sub">({scope === "global" ? "전체 회원에게 표시" : "우리 지점 회원에게만 표시"})</small></h3>
      <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "0 0 10px" }}>
        유튜브 주소나 영상 파일을 올리면 앱 안에서 자동 재생되고, 횟수 세기·휴식·세트·기록이 기존 운동과 똑같이 동작합니다. 링크는 회원에게 보이지 않습니다.
      </p>
      <form className="form-grid" onSubmit={add}>
        <div className="full" style={{ display: "flex", gap: 6 }}>
          <button type="button" className="btn-secondary" style={{ flex: 1, ...(mode === "yt" ? { outline: "2px solid var(--accent, #38bdf8)" } : {}) }} onClick={() => setMode("yt")}>▶ 유튜브 주소</button>
          <button type="button" className="btn-secondary" style={{ flex: 1, ...(mode === "file" ? { outline: "2px solid var(--accent, #38bdf8)" } : {}) }} onClick={() => setMode("file")}>📁 영상 파일</button>
          <button type="button" className="btn-secondary" style={{ flex: 1, ...(mode === "ai" ? { outline: "2px solid var(--accent, #38bdf8)" } : {}) }} onClick={() => setMode("ai")}>🤖 API 자동 생성</button>
        </div>
        {mode === "file" && (
          <div className="full">
            <div className="tip-box" style={{ marginBottom: 8, fontSize: "0.78rem", lineHeight: 1.6 }}>
              <strong>Gemini 앱(웹)에서 만든 영상을 올리는 방법</strong><br />
              1) 아래에 참고할 유튜브 주소를 붙여넣고 <strong>요청문 복사</strong> → 2) Gemini 앱에 붙여넣어 졸라맨 영상 생성 → 3) 만들어진 mp4를 내려받아 아래에 올리기
              <input style={{ marginTop: 6 }} placeholder="참고 유튜브 주소 (선택)" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
              <button type="button" className="btn-secondary" style={{ marginTop: 6 }} onClick={() => {
                const text = `아래 유튜브 영상 속 운동 동작을 분석해서, 같은 동작을 하는 흰색 졸라맨(둥근 머리, 가는 팔다리)이 어두운 남색 배경에서 천천히 1회를 부드럽게 반복(루프)하는 8초 이내 세로 영상(mp4)으로 만들어 주세요. 글자·로고·다른 사물·실제 사람은 넣지 마세요.\n영상: ${form.url.trim() || "(여기에 유튜브 주소)"}`;
                navigator.clipboard?.writeText(text).then(() => toast("요청문을 복사했습니다. Gemini 앱에 붙여넣으세요."), () => toast("복사에 실패했습니다."));
              }}>📋 Gemini에 붙여넣을 요청문 복사</button>
            </div>
            <label className="form-field full">영상 파일 (mp4·webm, {MAX_MB}MB 이하, 짧게 반복되는 영상 권장)
              <input type="file" accept="video/mp4,video/webm" onChange={(e) => {
                const f = e.target.files?.[0] || null;
                if (f && f.size > MAX_MB * 1024 * 1024) { toast(`파일이 ${MAX_MB}MB를 넘습니다.`); e.target.value = ""; return setFile(null); }
                if (f && !["video/mp4", "video/webm"].includes(f.type)) { toast("mp4 또는 webm 파일만 가능합니다."); e.target.value = ""; return setFile(null); }
                setFile(f);
              }} />
            </label>
            {fileUrl && <video src={fileUrl} controls muted loop playsInline style={{ width: "100%", borderRadius: 12, marginTop: 6, background: "#000" }} />}
          </div>
        )}
        {mode !== "file" && <label className="form-field full">유튜브 주소
          <input placeholder="https://www.youtube.com/watch?v=..." value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          {form.url && <small style={{ color: videoId ? "var(--accent, #4ade80)" : "#fca5a5" }}>{videoId ? "✓ 영상을 인식했습니다" : "올바른 유튜브 주소가 아닙니다"}</small>}
        </label>}
        {mode === "ai" && (
          <div className="full">
            <small style={{ display: "block", color: "var(--muted)", marginBottom: 6 }}>
              위 유튜브 영상을 Gemini가 보고 동작을 분석한 뒤, 같은 동작을 하는 <strong>졸라맨 모션 영상</strong>을 만들어 줍니다. 앱에는 유튜브 화면이 아니라 만들어진 모션만 나옵니다. (공개 영상만 가능)
            </small>
            <label className="form-field full">보충 설명 (선택)
              <input maxLength={200} placeholder="예: 턱을 당기고 어깨를 뒤로 모으는 동작" value={hint} onChange={(e) => setHint(e.target.value)} />
            </label>
            <button type="button" className="btn-secondary" style={{ marginTop: 6 }} disabled={!videoId || gen.state === "running"} onClick={makeMotion}>
              {gen.state === "running" ? "만드는 중…" : gen.state === "done" ? "🔁 다시 만들기" : "✨ Gemini로 모션 만들기"}
            </button>
            {gen.msg && <div style={{ fontSize: "0.8rem", marginTop: 6, color: gen.state === "error" ? "#fca5a5" : "#cbd5e1" }}>{gen.msg}</div>}
            {genUrl && <video src={genUrl} autoPlay loop muted playsInline controls style={{ height: "min(50vh, 420px)", display: "block", margin: "8px auto 0", borderRadius: 12, background: "#000", maxWidth: "100%" }} />}
          </div>
        )}
        {mode === "yt" && videoId && (
          <div className="full" style={{ position: "relative" }}>
            <iframe title="미리보기" src={embedSrc(videoId, fromS || 0, toS)} key={`${videoId}:${fromS}:${toS}`} style={{ width: "100%", aspectRatio: "16 / 9", border: 0, borderRadius: 12 }} />
          </div>
        )}
        {mode === "yt" && videoId && (
          <div className="full">
            <button type="button" className="btn-secondary" disabled={aiBusy} onClick={aiFill}>{aiBusy ? "AI 작성 중…" : "✨ AI로 이름·설명 채우기"}</button>
            <small style={{ display: "block", color: "var(--muted)", marginTop: 4 }}>AI는 영상을 직접 보지 못하고 제목만 참고하므로, 초안을 꼭 확인·수정해 주세요.</small>
          </div>
        )}
        {mode === "yt" && videoId && (
          <>
            <label className="form-field">시작 시간 <small className="sub">(비우면 처음부터)</small>
              <input inputMode="numeric" placeholder="예: 1:05" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} />
            </label>
            <label className="form-field">끝 시간 <small className="sub">(비우면 끝까지)</small>
              <input inputMode="numeric" placeholder="예: 2:10" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} />
            </label>
            {(clipErr || (toS && fromS !== undefined)) && (
              <small className="full" style={{ color: clipErr ? "#fca5a5" : "var(--muted)" }}>
                {clipErr || `이 구간(${fmtSec(fromS || 0)} ~ ${fmtSec(toS!)}, ${toS! - (fromS || 0)}초)만 반복 재생되는 운동이 됩니다.`}
              </small>
            )}
          </>
        )}
        <label className="form-field">카테고리
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <label className="form-field">난이도
          <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
            <option>쉬움</option><option>보통</option><option>어려움</option>
          </select>
        </label>
        <label className="form-field full">운동 이름<input required maxLength={60} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label className="form-field full">효과 (한 줄)<input maxLength={120} placeholder="예: 목·어깨 뭉침 풀기" value={form.effect} onChange={(e) => setForm({ ...form, effect: e.target.value })} /></label>
        <label className="form-field full">동작 안내<input maxLength={300} placeholder="예: 천천히 숨을 내쉬며 따라 하세요" value={form.cue} onChange={(e) => setForm({ ...form, cue: e.target.value })} /></label>
        <label className="form-field">목표 횟수/시간
          <input type="number" min={1} max={300} required value={form.reps} onChange={(e) => setForm({ ...form, reps: Number(e.target.value) })} />
        </label>
        <label className="form-field">단위
          <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}><option>회</option><option>초</option></select>
        </label>
        <label className="form-field full">1회당 걸리는 시간(초)
          <input type="number" min={0.5} max={20} step={0.5} required value={form.sec} onChange={(e) => setForm({ ...form, sec: Number(e.target.value) })} />
        </label>
        <button className="btn-primary full-btn" disabled={busy || (mode === "yt" ? !videoId : mode === "file" ? !file : gen.state !== "done")}>{busy ? "등록 중…" : "운동으로 등록"}</button>
      </form>

      <div className="stage-list" style={{ marginTop: 12 }}>
        <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>등록한 운동 {list.length}개</div>
        {list.map((r) => (
          <div className="stage-item" key={r.id} style={{ gap: 8 }}>
            <div>
              <div className="stage-name">{r.title}</div>
              <div className="stage-desc">{CATEGORIES.find((c) => c.id === r.category_id)?.label || r.category_id} · {r.reps}{r.unit} · {r.difficulty}{r.end_sec ? ` · 구간 ${fmtSec(r.start_sec)}~${fmtSec(r.end_sec)}` : ""}</div>
            </div>
            <button className="btn-secondary" style={{ color: "#fca5a5" }} onClick={() => del(r)}>삭제</button>
          </div>
        ))}
      </div>
    </div>
  );
}
