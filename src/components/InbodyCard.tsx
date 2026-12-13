import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useApp } from "../AppContext";
import { callAi } from "../lib/ai";
import { localDateStr } from "../lib/db";
import { supabase } from "../lib/supabase";

// 인바디 결과 등록: 직접 입력 또는 결과지 사진을 AI 가 읽어 채워 줌(확인 후 저장). 해석 기준은 인바디 공개 가이드 기준.
export interface InbodyRow {
  id: string; measured_on: string; weight: number; smm: number; fat_mass: number | null; pbf: number | null;
  bmi: number | null; visceral_area: number | null; ecw_ratio: number | null; bmr: number | null; score: number | null;
}
const EMPTY = { date: localDateStr(), weight: "", smm: "", fatMass: "", pbf: "", bmi: "", visceral: "", ecw: "", bmr: "", score: "" };
const n = (v: string) => (v.trim() === "" ? null : Number(v));

// 사진을 긴 변 1400px JPEG 로 줄여 전송량·개인정보 노출을 최소화
async function shrink(file: File): Promise<{ media: string; data: string }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const url = c.toDataURL("image/jpeg", 0.82);
  return { media: "image/jpeg", data: url.split(",")[1] };
}

function judge(r: Partial<InbodyRow>, gender: string) {
  const out: { label: string; ok: boolean; text: string }[] = [];
  if (r.bmi != null) out.push({ label: "BMI", ok: r.bmi >= 18.5 && r.bmi < 25, text: `${r.bmi} (기준 18.5~24.99)` });
  if (r.pbf != null) { const [lo, hi] = gender === "F" ? [18, 28] : [10, 20]; out.push({ label: "체지방률", ok: r.pbf >= lo && r.pbf <= hi, text: `${r.pbf}% (기준 ${lo}~${hi}%)` }); }
  if (r.visceral_area != null) out.push({ label: "내장지방 면적", ok: r.visceral_area <= 100, text: `${r.visceral_area}cm² (기준 100cm² 이하)` });
  if (r.ecw_ratio != null) out.push({ label: "세포외수분비", ok: r.ecw_ratio <= 0.39, text: `${r.ecw_ratio} (기준 0.390 이하)` });
  return out;
}

export default function InbodyCard() {
  const { db, update, toast, cloud, me } = useApp();
  const canStore = cloud && !!me;
  const [f, setF] = useState(EMPTY);
  const [rows, setRows] = useState<InbodyRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    if (!canStore) return;
    const { data } = await supabase.from("inbody_records").select("*").order("measured_on", { ascending: false }).limit(60);
    setRows((data as InbodyRow[]) || []);
  }, [canStore]);
  useEffect(() => { load(); }, [load]);

  async function scan(file: File | undefined) {
    if (!file) return;
    if (!canStore) return toast("사진 인식은 로그인 후 사용할 수 있습니다.");
    setBusy(true); setMsg("사진을 읽는 중…");
    try {
      const img = await shrink(file);
      const { data, error } = await callAi<{ date: string | null; weight: number | null; smm: number | null; fatMass: number | null; pbf: number | null; bmi: number | null; visceralArea: number | null; ecwRatio: number | null; bmr: number | null; score: number | null }>("inbody_scan", { image: img.data, mediaType: img.media });
      if (error || !data) { setMsg(error || "인식에 실패했습니다."); return; }
      const s = (v: number | null) => (v == null ? "" : String(v));
      setF((o) => ({ date: data.date || o.date, weight: s(data.weight) || o.weight, smm: s(data.smm) || o.smm, fatMass: s(data.fatMass), pbf: s(data.pbf), bmi: s(data.bmi), visceral: s(data.visceralArea), ecw: s(data.ecwRatio), bmr: s(data.bmr), score: s(data.score) }));
      setMsg(data.weight == null && data.smm == null ? "결과지에서 숫자를 읽지 못했습니다. 더 밝고 선명하게 다시 찍어 주세요." : "읽은 값을 아래에 채웠습니다. 사진과 맞는지 꼭 확인한 뒤 저장하세요.");
    } catch {
      setMsg("사진을 처리하지 못했습니다. 다른 사진으로 시도해 주세요.");
    } finally { setBusy(false); }
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    const w = n(f.weight), m = n(f.smm);
    if (w == null || m == null) return toast("체중과 골격근량은 꼭 입력해 주세요.");
    const rec = { measured_on: f.date, weight: w, smm: m, fat_mass: n(f.fatMass), pbf: n(f.pbf), bmi: n(f.bmi), visceral_area: n(f.visceral), ecw_ratio: n(f.ecw), bmr: n(f.bmr), score: n(f.score) };
    if (canStore) {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("inbody_records").upsert({ user_id: u.user?.id, ...rec }, { onConflict: "user_id,measured_on" });
      if (error) return toast("저장 실패: 값의 범위를 확인해 주세요. (" + error.message.slice(0, 60) + ")");
      await load();
    }
    // 가장 최근 측정이면 내 신체(적정 무게·식단 계산 기준)에도 반영
    const newest = !rows.some((r) => r.measured_on > f.date);
    if (newest) update((d) => { d.body.weight = w; d.body.muscle = m; });
    toast(newest ? "인바디 결과를 저장하고 내 신체에 반영했습니다!" : "인바디 결과를 저장했습니다!");
    setF({ ...EMPTY, date: localDateStr() }); setMsg("");
  }
  async function del(r: InbodyRow) {
    if (!confirm(`${r.measured_on} 인바디 기록을 삭제할까요?`)) return;
    const { error } = await supabase.from("inbody_records").delete().eq("id", r.id);
    if (error) return toast("삭제 실패");
    load();
  }

  const latest = rows[0];
  const checks = latest ? judge(latest, db.body.gender) : [];
  const fld = (k: keyof typeof EMPTY, label: string, step = "0.1", req = false) => (
    <label className="form-field" key={k}>{label}{req ? " *" : ""}
      <input type="number" inputMode="decimal" step={step} required={req} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
    </label>
  );
  const diff = (a: number | null | undefined, b: number | null | undefined, unit: string) => (a == null || b == null ? "" : `${a - b > 0 ? "▲" : a - b < 0 ? "▼" : "–"}${Math.abs(Number((a - b).toFixed(1)))}${unit}`);

  return (
    <div className="panel-card" style={{ marginTop: 14 }}>
      <h2 style={{ fontSize: "1rem", marginBottom: 4 }}>🧬 인바디 결과 등록 <small className="sub">(사진으로 자동 입력 · 직접 입력)</small></h2>
      <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "0 0 8px" }}>
        결과지를 사진으로 찍어 올리면 AI가 숫자를 읽어 채웁니다. 사진은 저장하지 않고 인식에만 쓰이며, 이름·ID 등이 보이지 않게 가려서 찍으면 더 안전합니다. 읽은 값은 꼭 확인 후 저장하세요.
      </p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
        <label className="btn-secondary" style={{ cursor: busy ? "wait" : "pointer", display: "inline-block", padding: "8px 12px" }}>
          📷 결과지 사진 선택/촬영
          <input type="file" accept="image/*" capture="environment" disabled={busy} style={{ display: "none" }} onChange={(e) => { scan(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      </div>
      {msg && <div style={{ fontSize: "0.8rem", color: "#cbd5e1", marginBottom: 8 }}>{msg}</div>}
      <form className="form-grid" onSubmit={save}>
        <label className="form-field full">측정일<input type="date" required value={f.date} max={localDateStr()} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        {fld("weight", "체중(kg)", "0.1", true)}
        {fld("smm", "골격근량(kg)", "0.1", true)}
        {fld("fatMass", "체지방량(kg)")}
        {fld("pbf", "체지방률(%)")}
        {fld("bmi", "BMI")}
        {fld("visceral", "내장지방 면적(cm²)")}
        {fld("ecw", "세포외수분비", "0.001")}
        {fld("bmr", "기초대사량(kcal)", "1")}
        {fld("score", "인바디 점수", "1")}
        <button className="btn-primary full-btn" disabled={busy}>인바디 결과 저장 (내 신체에 반영)</button>
      </form>

      {latest && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: "0.86rem", fontWeight: 700, marginBottom: 6 }}>📋 가장 최근({latest.measured_on}) 해석</div>
          {checks.length === 0 && <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>체지방률·BMI 등을 함께 입력하면 기준과 비교해 드립니다.</div>}
          {checks.map((c) => <div key={c.label} style={{ fontSize: "0.82rem" }}>{c.ok ? "✅" : "⚠️"} {c.label}: {c.text}</div>)}
          <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: "0.76rem", color: "var(--muted)", lineHeight: 1.6 }}>
            <li>체지방률과 골격근량을 먼저 보고, 한 번의 수치보다 <strong>변화 추세</strong>를 보세요.</li>
            <li>체중이 줄어도 근육이 빠진 것이면 좋은 변화가 아닙니다. 골격근량이 함께 유지·증가하는지 확인하세요.</li>
            <li>세포외수분비가 높으면서 근육이 늘어 보이면 근육이 아니라 부종·수분일 수 있습니다.</li>
            <li>인바디의 일반 기준을 참고한 안내이며 의학적 진단이 아닙니다. 걱정되면 전문가와 상담하세요.</li>
          </ul>
        </div>
      )}

      {canStore && rows.length > 0 && (
        <div style={{ marginTop: 12, overflowX: "auto" }}>
          <div style={{ fontSize: "0.86rem", fontWeight: 700, marginBottom: 6 }}>📈 기록 ({rows.length}건, 이전 측정 대비)</div>
          <table style={{ width: "100%", fontSize: "0.76rem", borderCollapse: "collapse", textAlign: "center" }}>
            <thead><tr><th>날짜</th><th>체중</th><th>골격근</th><th>체지방률</th><th /></tr></thead>
            <tbody>
              {rows.slice(0, 12).map((r, i) => {
                const p = rows[i + 1];
                return (
                  <tr key={r.id} style={{ borderTop: "1px solid rgba(148,163,184,.18)" }}>
                    <td style={{ padding: 4 }}>{r.measured_on.slice(2)}</td>
                    <td>{r.weight} <small style={{ color: "var(--muted)" }}>{diff(r.weight, p?.weight, "")}</small></td>
                    <td>{r.smm} <small style={{ color: "var(--muted)" }}>{diff(r.smm, p?.smm, "")}</small></td>
                    <td>{r.pbf ?? "-"} <small style={{ color: "var(--muted)" }}>{diff(r.pbf, p?.pbf, "")}</small></td>
                    <td><button type="button" className="btn-secondary" style={{ padding: "2px 8px", color: "#fca5a5" }} onClick={() => del(r)}>삭제</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
