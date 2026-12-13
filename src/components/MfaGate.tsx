import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useApp } from "../AppContext";
import { supabase } from "../lib/supabase";

// ---------------------------------------------------------------
// MFA(2단계 인증) — Google OTP(Google Authenticator 등 TOTP 앱)
// DB 의 admin/사장님/알바 권한은 aal2(MFA 완료) 토큰일 때만 동작합니다.
// ---------------------------------------------------------------
export default function MfaGate({ onVerified, role }: { onVerified: () => void; role?: string }) {
  const { toast } = useApp();
  const [stage, setStage] = useState("loading"); // loading | enroll | challenge
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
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
    const { data: en, error: enErr } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "우리집헬린이" });
    if (enErr) { toast("MFA 등록 실패: " + enErr.message); return; }
    setFactorId(en.id); setQr(en.totp.qr_code); setSecret(en.totp.secret); setStage("enroll");
  }, [onVerified, toast]);

  useEffect(() => { init(); }, [init]);

  const submit = useCallback(async (c: string) => {
    if (busy || !factorId || c.length !== 6) return;
    setBusy(true);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: c });
    setBusy(false);
    if (error) { setCode(""); return toast("인증 코드가 올바르지 않습니다."); }
    toast("2단계 인증 완료");
    onVerified();
  }, [busy, factorId, onVerified, toast]);

  // 숫자만 허용하고, 6자리가 채워지는 즉시 자동으로 확인합니다.
  function onCodeChange(e: ChangeEvent<HTMLInputElement>) {
    const v = e.target.value.replace(/\D/g, "").slice(0, 6);
    setCode(v);
    if (v.length === 6) submit(v);
  }

  function verify(e: FormEvent) { e.preventDefault(); submit(code.trim()); }

  if (stage === "loading") return <div className="panel-card">MFA 상태를 확인하는 중…</div>;
  return (
    <div className="panel-card" style={{ width: "100%", maxWidth: 460, textAlign: "center" }}>
      <h2 style={{ fontSize: "1.05rem", marginBottom: 8 }}>🛡️ Google OTP 2단계 인증 <small className="sub">(필수)</small></h2>
      {stage === "enroll" ? (
        <>
          <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginBottom: 10 }}>
            {role ? `${role} 계정은` : "이 계정은"} Google OTP(Google Authenticator 등)로 2단계 인증을 한 번 등록해야 합니다.
            아래 QR 코드를 앱으로 스캔한 뒤 표시되는 6자리 코드를 입력하세요.
          </p>
          {qr && <img src={qr} alt="MFA QR 코드" style={{ display: "block", margin: "0 auto", width: 180, height: 180, background: "#fff", borderRadius: 8, padding: 6 }} />}
          <p style={{ fontSize: "0.72rem", color: "var(--muted)", margin: "8px 0", wordBreak: "break-all" }}>QR 이 안 되면 키 직접 입력: <code>{secret}</code></p>
        </>
      ) : (
        <p style={{ fontSize: "0.84rem", color: "var(--muted)", marginBottom: 12, lineHeight: 1.6 }}>Google OTP 앱에 표시된 6자리 코드를 입력하세요.<br /><span style={{ fontSize: "0.78rem" }}>(30초마다 바뀝니다)</span></p>
      )}
      <form onSubmit={verify} className="otp-form">
        <input className="otp-input" inputMode="numeric" autoComplete="one-time-code" autoFocus pattern="[0-9]{6}" maxLength={6} required placeholder="6자리 코드" value={code} onChange={onCodeChange} disabled={busy} />
        <button className="btn-primary otp-btn" disabled={busy || code.length !== 6}>{busy ? "확인 중…" : "확인"}</button>
      </form>
    </div>
  );
}
