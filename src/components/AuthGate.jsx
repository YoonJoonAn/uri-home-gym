import { useRef, useState } from "react";
import { useApp } from "../AppContext.jsx";
import { checkPasswordRules, localDateStr, sha256 } from "../lib/db.js";

const DOMAINS = ["naver.com", "gmail.com", "daum.net", "kakao.com"];
const YEARS = Array.from({ length: new Date().getFullYear() - 1940 + 1 }, (_, i) => new Date().getFullYear() - i);
const pad = (n) => String(n).padStart(2, "0");

export function BirthPicker({ value, onChange }) {
  const [y, m, d] = value.split("-");
  const dateRef = useRef(null);
  const set = (ny, nm, nd) => onChange(`${ny}-${nm}-${nd}`);
  const openCal = () => {
    try { dateRef.current.showPicker ? dateRef.current.showPicker() : dateRef.current.click(); } catch (_) {}
  };
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr auto", gap: 6, alignItems: "center" }}>
        <select aria-label="출생 연도" value={y} onChange={(e) => set(e.target.value, m, d)}>
          {YEARS.map((yy) => <option key={yy} value={yy}>{yy}년</option>)}
        </select>
        <select aria-label="출생 월" value={m} onChange={(e) => set(y, e.target.value, d)}>
          {Array.from({ length: 12 }, (_, i) => <option key={i} value={pad(i + 1)}>{i + 1}월</option>)}
        </select>
        <select aria-label="출생 일" value={d} onChange={(e) => set(y, m, e.target.value)}>
          {Array.from({ length: 31 }, (_, i) => <option key={i} value={pad(i + 1)}>{i + 1}일</option>)}
        </select>
        <button type="button" className="btn-secondary" style={{ padding: "7px 9px" }} title="달력으로 선택" onClick={openCal}>📅</button>
      </div>
      <input
        ref={dateRef}
        type="date"
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        style={{ position: "absolute", opacity: 0, pointerEvents: "none", width: 1, height: 1 }}
      />
    </>
  );
}

export default function AuthGate() {
  const { db, update, toast, setGateOpen, cloud, auth } = useApp();
  const [tab, setTab] = useState("login");
  const [loginNick, setLoginNick] = useState(""); // 클라우드 모드에서는 이메일
  const [cloudEmail, setCloudEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [loginPass, setLoginPass] = useState("");
  const [nick, setNick] = useState("");
  const [pass, setPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [emailId, setEmailId] = useState("");
  const [domainSel, setDomainSel] = useState("custom");
  const [domainCustom, setDomainCustom] = useState("");
  const [birth, setBirth] = useState("1995-01-01");
  const [gender, setGender] = useState("M");

  const rules = checkPasswordRules(pass, nick.trim());
  const ruleList = [
    [rules.lenOk, "8자 이상"],
    [rules.alphaOk, "영문"],
    [rules.numOk, "숫자"],
    [rules.specOk, "특수문자(!@#$)"],
    [rules.safeOk, "닉네임·연속문자 제외"]
  ];

  async function onLogin(e) {
    e.preventDefault();
    if (cloud) {
      setBusy(true);
      const { error } = await auth.signIn(loginNick.trim(), loginPass);
      setBusy(false);
      if (error) return toast(error.message.includes("Email not confirmed") ? "이메일 인증을 먼저 완료해 주세요." : "이메일 또는 암호가 올바르지 않습니다.");
      return toast("로그인되었습니다!"); // 게이트는 로그인 완료 후 자동으로 닫힙니다
    }
    const nickname = loginNick.trim();
    const u = db.users[nickname];
    if (!u) return toast("등록되지 않은 닉네임입니다.");
    if ((await sha256(nickname + ":" + loginPass)) !== u.passHash) return toast("암호가 일치하지 않습니다.");
    update((d) => { d.currentUser = nickname; });
    setGateOpen(false);
    toast(`${nickname}님 환영합니다!`);
  }

  async function onSignup(e) {
    e.preventDefault();
    const nickname = nick.trim();
    if (cloud) {
      if (nickname.length < 2 || nickname.length > 20) return toast("닉네임은 2~20자로 입력해 주세요.");
      if (!checkPasswordRules(pass, nickname).valid) return toast("암호 보안 규정을 모두 충족해 주세요 (8자 이상·영문·숫자·특수문자·연속문자 제외).");
      setBusy(true);
      if (!(await auth.nicknameAvailable(nickname))) { setBusy(false); return toast("이미 사용 중인 닉네임입니다."); }
      const { data, error } = await auth.signUp({ email: cloudEmail.trim(), password: pass, nickname, gender, birth });
      setBusy(false);
      if (error) return toast(error.message.includes("already") ? "이미 가입된 이메일입니다." : "가입 실패: " + error.message);
      if (!data.session) { setTab("login"); return toast("가입 완료! 이메일 인증 링크를 확인한 뒤 로그인해 주세요."); }
      return toast(`${nickname}님 가입 완료!`);
    }
    if (!checkPasswordRules(pass, nickname).valid) {
      return toast("암호 보안 규정을 모두 충족해 주세요 (8자 이상·영문·숫자·특수문자·연속문자 제외).");
    }
    const domain = domainSel === "custom" ? domainCustom.trim() : domainSel;
    const email = `${emailId.trim()}@${domain || "gmail.com"}`;
    const passHash = await sha256(nickname + ":" + pass);
    update((d) => {
      d.users[nickname] = { nickname, passHash, email, birth, gender, passUpdatedAt: localDateStr() };
      d.currentUser = nickname;
      d.body.gender = gender;
    });
    setGateOpen(false);
    toast(`${nickname}님 회원가입 및 로그인 완료!`);
  }

  return (
    <div className="overlay-panel" style={{ position: "fixed", zIndex: 100, background: "rgba(11,17,32,0.96)", padding: 20 }}>
      <div className="panel-card" style={{ maxWidth: 430, width: "100%", textAlign: "left" }}>
        <div style={{ textAlign: "center", marginBottom: 12 }}>
          <div style={{ fontSize: "2rem" }}>🏋️‍♂️</div>
          <h2 style={{ fontSize: "1.15rem", fontWeight: 800 }}>우리집 헬린이 · 홈트 &amp; 헬스장</h2>
          <p style={{ fontSize: "0.8rem", color: "var(--muted)" }}>로그인하거나, 가입 전 테스트(튜토리얼) 버튼으로 바로 체험하세요.</p>
        </div>
        <div className="ctrl-group" style={{ marginBottom: 10 }}>
          <button className={tab === "login" ? "btn-primary" : "btn-secondary"} style={{ flex: 1 }} onClick={() => setTab("login")}>로그인</button>
          <button className={tab === "signup" ? "btn-primary" : "btn-secondary"} style={{ flex: 1 }} onClick={() => setTab("signup")}>회원가입</button>
        </div>

        {tab === "login" ? (
          <form className="form-grid" onSubmit={onLogin}>
            <label className="form-field full">{cloud ? "이메일" : "닉네임"}<input type={cloud ? "email" : "text"} required placeholder={cloud ? "이메일 입력" : "닉네임 입력"} value={loginNick} onChange={(e) => setLoginNick(e.target.value)} /></label>
            <label className="form-field full">암호<input type="password" required placeholder="암호 입력" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} /></label>
            <button type="submit" className="btn-primary full-btn" disabled={busy}>보안 로그인</button>
          </form>
        ) : (
          <form onSubmit={onSignup} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <label className="form-field">닉네임<input type="text" required placeholder="예: 헬린이왕" value={nick} onChange={(e) => setNick(e.target.value)} /></label>
            <div className="form-field">
              <span>암호 (KISA 보안 기준: 8자 이상 · 영문/숫자/특수문자 조합)</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 6, alignItems: "center" }}>
                <input type={showPass ? "text" : "password"} required minLength={8} placeholder="8자 이상 (영문+숫자+특수문자)" value={pass} onChange={(e) => setPass(e.target.value)} />
                <button type="button" className="btn-secondary" style={{ padding: "7px 9px" }} title="암호 표시" onClick={() => setShowPass((s) => !s)}>👁️</button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, fontSize: "0.72rem", marginTop: 3 }}>
                {ruleList.map(([ok, text]) => (
                  <span key={text} style={{ color: ok ? "#4ade80" : "#94a3b8" }}>{ok ? "● " : "○ "}{text}</span>
                ))}
              </div>
            </div>
            {cloud ? (
              <label className="form-field">이메일 (로그인 아이디 · 인증 메일이 발송됩니다)<input type="email" required placeholder="example@email.com" value={cloudEmail} onChange={(e) => setCloudEmail(e.target.value)} /></label>
            ) : (
              <div className="form-field">
                <span>이메일</span>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 6, alignItems: "center" }}>
                  <input type="text" required placeholder="아이디" value={emailId} onChange={(e) => setEmailId(e.target.value)} />
                  <span style={{ color: "#f1f5f9", fontWeight: 700 }}>@</span>
                  <select value={domainSel} onChange={(e) => setDomainSel(e.target.value)}>
                    <option value="custom">직접 입력</option>
                    {DOMAINS.map((dm) => <option key={dm} value={dm}>{dm}</option>)}
                  </select>
                </div>
                {domainSel === "custom" && (
                  <input type="text" placeholder="이메일 @ 뒤 직접 입력 (예: naver.com)" style={{ marginTop: 4 }} value={domainCustom} onChange={(e) => setDomainCustom(e.target.value)} />
                )}
              </div>
            )}
            <div className="form-field">
              <span>생년월일 (년·월·일 또는 달력 아이콘 클릭)</span>
              <BirthPicker value={birth} onChange={setBirth} />
            </div>
            <label className="form-field">성별
              <select value={gender} onChange={(e) => setGender(e.target.value)}><option value="M">남성</option><option value="F">여성</option></select>
            </label>
            <button type="submit" className="btn-primary full-btn" style={{ marginTop: 4 }} disabled={busy}>{cloud ? "회원가입" : "암호화 회원가입"}</button>
          </form>
        )}

        <button className="btn-amber" style={{ width: "100%", marginTop: 12 }} onClick={() => { setGateOpen(false); toast("튜토리얼 모드로 시작합니다!"); }}>
          🧪 가입 전 테스트(튜토리얼)로 바로 시작
        </button>
      </div>
    </div>
  );
}
