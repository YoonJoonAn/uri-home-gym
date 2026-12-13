import { useCallback, useEffect, useState } from "react";
import { useApp } from "../AppContext.jsx";
import { ROLE_LABEL, supabase } from "../lib/supabase.js";

// ---------------------------------------------------------------
// 관리자 MFA(2단계 인증) 게이트 — TOTP(구글 OTP 등)
// DB 의 admin 권한은 aal2(MFA 완료) 토큰일 때만 동작합니다.
// ---------------------------------------------------------------
function MfaGate({ onVerified }) {
  const { toast } = useApp();
  const [stage, setStage] = useState("loading"); // loading | enroll | challenge
  const [factorId, setFactorId] = useState(null);
  const [qr, setQr] = useState(null);
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const init = useCallback(async () => {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.currentLevel === "aal2") return onVerified();
    const { data: f, error } = await supabase.auth.mfa.listFactors();
    if (error) { toast("MFA 상태 확인 실패: " + error.message); return; }
    const verified = (f.totp || []).find((x) => x.status === "verified");
    if (verified) { setFactorId(verified.id); setStage("challenge"); return; }
    // 이전에 끝내지 못한 미인증 등록은 정리 후 새로 등록
    for (const x of (f.all || []).filter((x) => x.factor_type === "totp" && x.status !== "verified")) {
      await supabase.auth.mfa.unenroll({ factorId: x.id });
    }
    const { data: en, error: enErr } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "우리집헬린이 관리자" });
    if (enErr) { toast("MFA 등록 실패: " + enErr.message); return; }
    setFactorId(en.id); setQr(en.totp.qr_code); setSecret(en.totp.secret); setStage("enroll");
  }, [onVerified, toast]);

  useEffect(() => { init(); }, [init]);

  async function verify(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.trim() });
    setBusy(false);
    if (error) { setCode(""); return toast("인증 코드가 올바르지 않습니다."); }
    toast("관리자 2단계 인증 완료");
    onVerified();
  }

  if (stage === "loading") return <div className="panel-card">MFA 상태를 확인하는 중…</div>;
  return (
    <div className="panel-card" style={{ maxWidth: 460 }}>
      <h2 style={{ fontSize: "1rem", marginBottom: 8 }}>🛡️ 관리자 2단계 인증 (필수)</h2>
      {stage === "enroll" ? (
        <>
          <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginBottom: 10 }}>
            관리자는 인증 앱(Google Authenticator, Microsoft Authenticator 등)으로 2단계 인증을 한 번 등록해야 합니다.
            아래 QR 코드를 앱으로 스캔한 뒤 표시되는 6자리 코드를 입력하세요.
          </p>
          {qr && <img src={qr} alt="MFA QR 코드" style={{ width: 180, height: 180, background: "#fff", borderRadius: 8, padding: 6 }} />}
          <p style={{ fontSize: "0.72rem", color: "var(--muted)", margin: "8px 0", wordBreak: "break-all" }}>QR 이 안 되면 키 직접 입력: <code>{secret}</code></p>
        </>
      ) : (
        <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginBottom: 10 }}>인증 앱에 표시된 6자리 코드를 입력해 관리자 기능을 활성화하세요.</p>
      )}
      <form onSubmit={verify} style={{ display: "flex", gap: 6 }}>
        <input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required placeholder="6자리 코드" value={code} onChange={(e) => setCode(e.target.value)} style={{ flex: 1 }} />
        <button className="btn-primary" disabled={busy}>확인</button>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------
// 관리자 콘솔: 회원 조회, 사장님 지정/회수
// ---------------------------------------------------------------
function Console() {
  const { toast } = useApp();
  const [rows, setRows] = useState([]);
  const [branches, setBranches] = useState({});
  const [q, setQ] = useState("");
  const [branchName, setBranchName] = useState({});

  const load = useCallback(async () => {
    const [p, r, b] = await Promise.all([
      supabase.from("profiles").select("id, nickname, created_at").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id, role, branch_id"),
      supabase.from("branches").select("id, name, owner_id")
    ]);
    if (p.error || r.error) return toast("회원 목록을 불러오지 못했습니다. (MFA 인증 상태를 확인하세요)");
    const roleMap = Object.fromEntries((r.data || []).map((x) => [x.user_id, x]));
    setBranches(Object.fromEntries((b.data || []).map((x) => [x.id, x])));
    setRows((p.data || []).map((x) => ({ ...x, role: roleMap[x.id]?.role || "member", branch_id: roleMap[x.id]?.branch_id })));
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  async function assign(u) {
    const name = (branchName[u.id] || "").trim();
    if (!name) return toast("지점명을 입력해 주세요.");
    const { error } = await supabase.rpc("admin_assign_owner", { p_user: u.id, p_branch_name: name });
    if (error) return toast("지정 실패: " + error.message);
    toast(`${u.nickname}님을 '${name}' 사장님으로 지정했습니다.`);
    load();
  }
  async function revoke(u) {
    if (!confirm(`${u.nickname}님의 사장님 권한을 회수할까요?`)) return;
    const { error } = await supabase.rpc("admin_revoke_owner", { p_user: u.id });
    if (error) return toast("회수 실패: " + error.message);
    toast("사장님 권한을 회수했습니다.");
    load();
  }

  const list = rows.filter((x) => x.nickname.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="panel-card">
      <div className="routine-header">
        <h2>👥 전체 회원 · 사장님 지정</h2>
        <input placeholder="닉네임 검색" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 180 }} />
      </div>
      <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "6px 0 10px" }}>
        일반회원만 사장님으로 지정할 수 있으며, 지정 시 새 지점이 만들어집니다. 지정된 사장님은 자기 지점의 알바를 직접 등록합니다.
      </p>
      <div className="stage-list">
        {list.length === 0 && <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>표시할 회원이 없습니다.</div>}
        {list.map((u) => (
          <div className="stage-item" key={u.id} style={{ gap: 8, flexWrap: "wrap" }}>
            <div>
              <div className="stage-name">{u.nickname} <span className="stage-gear-tag">{ROLE_LABEL[u.role]}</span></div>
              <div className="stage-desc">{u.branch_id && branches[u.branch_id] ? `지점: ${branches[u.branch_id].name}` : "소속 지점 없음"}</div>
            </div>
            {u.role === "member" && (
              <div style={{ display: "flex", gap: 6 }}>
                <input placeholder="지점명" value={branchName[u.id] || ""} onChange={(e) => setBranchName({ ...branchName, [u.id]: e.target.value })} style={{ width: 130, padding: "5px 8px", fontSize: "0.8rem" }} />
                <button className="btn-amber" style={{ padding: "6px 10px", fontSize: "0.76rem" }} onClick={() => assign(u)}>사장님 지정</button>
              </div>
            )}
            {u.role === "owner" && <button className="btn-secondary" style={{ color: "#fca5a5" }} onClick={() => revoke(u)}>사장님 회수</button>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminView() {
  const [ok, setOk] = useState(false);
  return (
    <div className="view-section active">
      <div className="panel-card" style={{ marginBottom: 14 }}>
        <h2 style={{ fontSize: "1.05rem" }}>🛡️ 관리자(마스터) 콘솔</h2>
        <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: 4 }}>
          관리자 권한은 서버(DB)에서만 부여되며, 2단계 인증을 통과해야 동작합니다.
        </p>
      </div>
      {ok ? <Console /> : <MfaGate onVerified={() => setOk(true)} />}
    </div>
  );
}
