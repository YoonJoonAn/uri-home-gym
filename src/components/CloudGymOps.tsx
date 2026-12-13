import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { useApp } from "../AppContext";
import { supabase } from "../lib/supabase";
import { addDaysStr, checkIn, errMsg, fmtTime, kstToday, sendCall, useMyGym } from "../lib/gymOps";

const H: CSSProperties = { fontSize: "0.95rem", marginBottom: 8 };
const MUTED: CSSProperties = { fontSize: "0.8rem", color: "var(--muted)" };

interface Attend { id: number; user_id: string; kind: "in" | "out"; at: string }
interface Call { id: number; sender_id: string; message: string; status: "open" | "done"; created_at: string }
interface MemberRow { user_id: string; nickname: string; expire_date: string; fee_paid: boolean }

// ───────── 일반회원: 내 회원권 · 출석 · 호출 내역 (서버) ─────────
export function CloudMemberPanel() {
  const { session, toast } = useApp();
  const g = useMyGym(session?.user?.id);
  const [msg, setMsg] = useState("");
  const today = kstToday();
  const m = g.membership;
  async function doCheckin() {
    const { error } = await checkIn();
    toast(error ? errMsg(error) : "오늘 출석 완료!"); g.reload();
  }
  async function doCall(e: FormEvent) {
    e.preventDefault();
    if (!msg.trim()) return;
    const { error } = await sendCall(msg.trim());
    if (error) return toast(errMsg(error));
    setMsg(""); toast("직원에게 호출 메시지가 전송되었습니다!"); g.reload();
  }
  if (g.loading) return <div className="panel-card">불러오는 중…</div>;
  return (
    <div className="grid-2">
      <div className="panel-card">
        <h3 style={H}>🎫 내 회원권 · 출석 <small className="sub">(서버 저장)</small></h3>
        {m ? (
          <>
            <div className="stat-box" style={{ fontSize: "0.84rem", lineHeight: 1.7 }}>
              지점: <strong>{g.branch?.name || "-"}</strong><br />
              회비 상태: <strong>{m.fee_paid ? "납부 완료" : "미납"}</strong><br />
              이용 가능일: <strong>{m.expire_date}</strong>까지
            </div>
            <div className="ctrl-group" style={{ margin: "10px 0" }}>
              <button className="btn-primary" disabled={g.checkins.includes(today)} onClick={doCheckin}>
                {g.checkins.includes(today) ? "✅ 오늘 출석 완료" : "📍 오늘 출석 체크"}
              </button>
            </div>
            <div className="tip-box" style={{ marginTop: 0 }}>
              최근 출석 {g.checkins.length}일: {g.checkins.length ? g.checkins.slice(0, 7).map((d) => d.slice(5)).join(", ") : "아직 없습니다."}
            </div>
          </>
        ) : (
          <div style={MUTED}>아직 지점 회원으로 등록되지 않았습니다. 사장님·알바에게 내 닉네임을 알려 등록을 요청하세요.</div>
        )}
      </div>
      <div className="panel-card">
        <h3 style={H}>🔔 직원 호출 내역</h3>
        {m && (
          <form onSubmit={doCall} style={{ display: "flex", gap: 6, marginBottom: 8 }}>
            <input maxLength={200} placeholder="예: 3번 기구 도와주세요" value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, minWidth: 0 }} />
            <button className="btn-primary">전송</button>
          </form>
        )}
        <div style={MUTED}>
          {g.calls.length
            ? g.calls.map((c) => <div key={c.id}>• [{fmtTime(c.created_at)}] {c.message} <strong>({c.status === "done" ? "처리완료" : "대기중"})</strong></div>)
            : "보낸 호출 메시지가 없습니다."}
        </div>
      </div>
    </div>
  );
}

// ───────── 알바 · 사장님: 출퇴근, 호출 처리, 회원·출석 관리 (서버) ─────────
export function CloudStaffPanel({ isOwner }: { isOwner: boolean }) {
  const { session, toast } = useApp();
  const uid = session?.user?.id;
  const [attend, setAttend] = useState<Attend[]>([]);
  const [calls, setCalls] = useState<Call[]>([]);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [todayIn, setTodayIn] = useState<string[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ nick: "", expire: addDaysStr(kstToday(), 30) });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const today = kstToday();
    const [a, c, m, t] = await Promise.all([
      supabase.from("staff_attendance").select("id, user_id, kind, at").order("at", { ascending: false }).limit(isOwner ? 30 : 10),
      supabase.from("staff_calls").select("id, sender_id, message, status, created_at").order("created_at", { ascending: false }).limit(30),
      supabase.rpc("branch_member_list"),
      supabase.from("member_checkins").select("user_id").eq("day", today)
    ]);
    setAttend((a.data as Attend[]) || []); setCalls((c.data as Call[]) || []);
    const list = (m.data as MemberRow[]) || []; setMembers(list);
    setTodayIn((t.data || []).map((x: { user_id: string }) => x.user_id));
    const map: Record<string, string> = {}; list.forEach((x) => { map[x.user_id] = x.nickname; });
    // 사장님은 같은 지점 알바 닉네임도 조회 가능(RLS)
    const ids = [...new Set([...((a.data as Attend[]) || []).map((x) => x.user_id), ...((c.data as Call[]) || []).map((x) => x.sender_id)])].filter((i) => !map[i]);
    if (ids.length) {
      const { data: ps } = await supabase.from("profiles").select("id, nickname").in("id", ids);
      (ps || []).forEach((p: { id: string; nickname: string }) => { map[p.id] = p.nickname; });
    }
    setNames(map);
  }, [isOwner]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const f = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, [load]);

  const run = async (fn: () => PromiseLike<{ error: { message: string } | null }>, okMsg?: string) => {
    setBusy(true);
    const { error } = await fn();
    setBusy(false);
    if (error) return toast(errMsg(error));
    if (okMsg) toast(okMsg);
    load();
  };

  const mine = attend.filter((x) => x.user_id === uid);
  const clockedIn = mine[0]?.kind === "in";
  const open = calls.filter((c) => c.status === "open");

  return (
    <div className="grid-2">
      <div className="panel-card">
        <h3 style={H}>⏰ 출근 · 퇴근 기록 <small className="sub">(서버 시각으로 기록)</small></h3>
        <div className="ctrl-group" style={{ marginBottom: 10 }}>
          <button className="btn-primary" disabled={busy || clockedIn} onClick={() => run(() => supabase.rpc("staff_clock", { p_kind: "in" }), "출근 기록 완료!")}>출근 체크</button>
          <button className="btn-secondary" disabled={busy || !clockedIn} onClick={() => run(() => supabase.rpc("staff_clock", { p_kind: "out" }), "퇴근 기록 완료!")}>퇴근 체크</button>
        </div>
        <div className="tip-box" style={{ marginTop: 0 }}>
          {(isOwner ? attend : mine).slice(0, isOwner ? 10 : 6).map((a) => (
            <div key={a.id}>• {isOwner ? (names[a.user_id] || "-") + " · " : ""}{a.kind === "in" ? "출근" : "퇴근"} ({fmtTime(a.at)})</div>
          ))}
          {!(isOwner ? attend : mine).length && "출퇴근 기록이 없습니다."}
        </div>

        <h4 style={{ fontSize: "0.86rem", margin: "12px 0 6px" }}>📩 회원 호출 ({open.length}건 대기)</h4>
        <div className="stage-list">
          {calls.length === 0 && <div style={MUTED}>호출 메시지가 없습니다.</div>}
          {calls.slice(0, 10).map((c) => (
            <div className="stage-item" key={c.id}>
              <div><div className="stage-name">{c.message}</div><div className="stage-desc">{names[c.sender_id] || "회원"} · {fmtTime(c.created_at)}</div></div>
              <button className={c.status === "done" ? "btn-secondary" : "btn-primary"} disabled={busy || c.status === "done"} onClick={() => run(() => supabase.rpc("staff_resolve_call", { p_id: c.id }), "처리 완료")}>
                {c.status === "done" ? "완료됨" : "처리완료"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-card">
        <h3 style={H}>👥 지점 회원 · 이용권 <small className="sub">(오늘 출석 {todayIn.length}명)</small></h3>
        <form className="form-grid" style={{ marginBottom: 10 }} onSubmit={(e: FormEvent) => {
          e.preventDefault();
          run(() => supabase.rpc("branch_add_member", { p_nickname: form.nick.trim(), p_expire: form.expire }), "회원으로 등록했습니다!").then(() => setForm((f) => ({ ...f, nick: "" })));
        }}>
          <label className="form-field">회원 닉네임<input required placeholder="가입한 회원의 닉네임" value={form.nick} onChange={(e) => setForm({ ...form, nick: e.target.value })} /></label>
          <label className="form-field">이용 만료일<input type="date" required value={form.expire} min={kstToday()} onChange={(e) => setForm({ ...form, expire: e.target.value })} /></label>
          <button className="btn-primary full-btn" disabled={busy}>회원 등록</button>
        </form>
        <div className="stage-list">
          {members.length === 0 && <div style={MUTED}>등록된 회원이 없습니다.</div>}
          {members.map((m) => (
            <div className="stage-item" key={m.user_id} style={{ flexWrap: "wrap", gap: 6 }}>
              <div>
                <div className="stage-name">{m.nickname} {todayIn.includes(m.user_id) && <span title="오늘 출석">✅</span>}</div>
                <div className="stage-desc">만료: {m.expire_date} · {m.fee_paid ? (m.expire_date >= kstToday() ? "정상" : "만료") : "미납"}</div>
              </div>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                <button className="btn-amber" style={{ padding: "6px 10px", fontSize: "0.76rem" }} disabled={busy}
                  onClick={() => run(() => supabase.rpc("branch_extend_member", { p_user: m.user_id, p_days: 1 }), `${m.nickname} 이용권 +1일 연장!`)}>+1일</button>
                {isOwner && (
                  <>
                    <button className="btn-secondary" style={{ padding: "6px 10px", fontSize: "0.76rem" }} disabled={busy}
                      onClick={() => run(() => supabase.rpc("branch_extend_member", { p_user: m.user_id, p_days: 30 }), `${m.nickname} 이용권 +30일 연장!`)}>+30일</button>
                    <button className="btn-secondary" style={{ padding: "6px 10px", fontSize: "0.76rem" }} disabled={busy}
                      onClick={() => run(() => supabase.rpc("branch_set_member", { p_user: m.user_id, p_expire: m.expire_date, p_paid: !m.fee_paid }), m.fee_paid ? "미납으로 변경" : "납부 완료로 변경")}>
                      {m.fee_paid ? "미납 처리" : "납부 처리"}
                    </button>
                    <button className="btn-secondary" style={{ padding: "6px 10px", fontSize: "0.76rem" }} disabled={busy}
                      onClick={() => confirm(`${m.nickname} 님을 지점 회원에서 제외할까요?`) && run(() => supabase.rpc("branch_remove_member", { p_user: m.user_id }), "회원에서 제외했습니다.")}>제외</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
        {!isOwner && <div style={{ ...MUTED, marginTop: 6 }}>알바는 +1일 연장까지만 가능합니다. (이용권 직접 수정·제외는 사장님)</div>}
      </div>
    </div>
  );
}
