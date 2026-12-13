import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useApp } from "../AppContext";
import { CATEGORIES } from "../data/exercises";
import { fetchCustomExercises, parseYouTubeId, type CustomRow } from "../lib/customExercises";
import { errMsg } from "../lib/gymOps";
import { supabase } from "../lib/supabase";

// 관리자(전체 공개) · 사장님(자기 지점만) 영상 운동 등록
const EMPTY = { url: "", category: "neck", title: "", effect: "", cue: "", reps: 10, unit: "회", sec: 3, difficulty: "보통" };

export default function ExerciseManager({ scope }: { scope: "global" | "branch" }) {
  const { toast, reloadExercises } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [list, setList] = useState<CustomRow[]>([]);
  const [busy, setBusy] = useState(false);
  const videoId = parseYouTubeId(form.url);

  const load = useCallback(async () => {
    const rows = await fetchCustomExercises();
    setList(rows.filter((r) => r.scope === scope));
  }, [scope]);
  useEffect(() => { load(); }, [load]);

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!videoId) return toast("유튜브 주소를 확인해 주세요.");
    setBusy(true);
    const { error } = await supabase.rpc("exercise_add", {
      p_category: form.category, p_title: form.title.trim(), p_effect: form.effect.trim(), p_cue: form.cue.trim(),
      p_video: videoId, p_reps: form.reps, p_unit: form.unit, p_rep_ms: Math.round(form.sec * 1000),
      p_difficulty: form.difficulty, p_gear: "맨몸"
    });
    setBusy(false);
    if (error) return toast("등록 실패: " + (error.message.includes("limit") ? "등록 한도(200개)를 넘었습니다." : errMsg(error)));
    toast("운동으로 등록했습니다! 해당 카테고리 루틴에 나옵니다.");
    setForm({ ...EMPTY, category: form.category });
    load(); reloadExercises();
  }
  async function del(r: CustomRow) {
    if (!confirm(`'${r.title}' 운동을 삭제할까요?`)) return;
    const { error } = await supabase.rpc("exercise_delete", { p_id: r.id });
    if (error) return toast("삭제 실패: " + errMsg(error));
    toast("삭제했습니다."); load(); reloadExercises();
  }

  return (
    <div className="panel-card" style={{ marginBottom: 14 }}>
      <h3 style={{ fontSize: "0.95rem", marginBottom: 4 }}>🎬 영상으로 운동 등록 <small className="sub">({scope === "global" ? "전체 회원에게 표시" : "우리 지점 회원에게만 표시"})</small></h3>
      <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "0 0 10px" }}>
        유튜브 주소를 붙여넣으면 앱 안에서 영상이 자동 재생되고, 횟수 세기·휴식·기록이 기존 운동과 똑같이 동작합니다. 링크는 회원에게 보이지 않습니다.
      </p>
      <form className="form-grid" onSubmit={add}>
        <label className="form-field full">유튜브 주소
          <input required placeholder="https://www.youtube.com/watch?v=..." value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          {form.url && <small style={{ color: videoId ? "var(--accent, #4ade80)" : "#fca5a5" }}>{videoId ? "✓ 영상을 인식했습니다" : "올바른 유튜브 주소가 아닙니다"}</small>}
        </label>
        {videoId && (
          <div className="full" style={{ position: "relative" }}>
            <iframe title="미리보기" src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1`} style={{ width: "100%", aspectRatio: "16 / 9", border: 0, borderRadius: 12 }} />
          </div>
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
        <button className="btn-primary full-btn" disabled={busy || !videoId}>운동으로 등록</button>
      </form>

      <div className="stage-list" style={{ marginTop: 12 }}>
        <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>등록한 운동 {list.length}개</div>
        {list.map((r) => (
          <div className="stage-item" key={r.id} style={{ gap: 8 }}>
            <div>
              <div className="stage-name">{r.title}</div>
              <div className="stage-desc">{CATEGORIES.find((c) => c.id === r.category_id)?.label || r.category_id} · {r.reps}{r.unit} · {r.difficulty}</div>
            </div>
            <button className="btn-secondary" style={{ color: "#fca5a5" }} onClick={() => del(r)}>삭제</button>
          </div>
        ))}
      </div>
    </div>
  );
}
