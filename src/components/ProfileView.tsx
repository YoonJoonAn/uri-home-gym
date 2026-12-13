import { useState, type FormEvent } from "react";
import { useApp } from "../AppContext";
import { checkPasswordRules, localDateStr, maskEmail, sha256 } from "../lib/db";
import { ROLE_LABEL } from "../lib/supabase";

export default function ProfileView() {
  const { db, update, toast, setGateOpen, me, cloud, auth, syncState, syncNow } = useApp();
  const [newPass, setNewPass] = useState("");
  const [qna, setQna] = useState("");
  const u = me;

  async function changePass(e: FormEvent) {
    e.preventDefault();
    if (!u) return toast("로그인 후 암호를 변경할 수 있습니다.");
    if (!checkPasswordRules(newPass, u.nickname).valid) {
      return toast("새 암호도 8자 이상·영문·숫자·특수문자 포함 및 연속문자 제외 규칙을 지켜주세요.");
    }
    if (cloud) {
      const { error } = await auth.updatePassword(newPass);
      if (error) return toast("암호 변경 실패: " + error.message);
      setNewPass("");
      return toast("암호가 안전하게 변경되었습니다!");
    }
    const hash = await sha256(db.currentUser + ":" + newPass);
    update((d) => { const u = d.users[d.currentUser as string]; u.passHash = hash; u.passUpdatedAt = localDateStr(); });
    setNewPass("");
    toast("암호가 안전하게 변경되었습니다!");
  }

  async function logout() {
    if (cloud) { await auth.signOut(); setGateOpen(true); return toast("로그아웃되었습니다."); }
    update((d) => { d.currentUser = null; });
    setGateOpen(true);
    toast("로그아웃되었습니다.");
  }

  function deleteAccount() {
    if (cloud) return toast("계정 삭제는 관리자에게 문의해 주세요. (Q&A 건의함)");
    if (!db.currentUser) return;
    update((d) => { delete d.users[d.currentUser as string]; d.currentUser = null; });
    setGateOpen(true);
    toast("회원 탈퇴가 처리되었습니다.");
  }

  function submitQna(e: FormEvent) {
    e.preventDefault();
    const text = qna.trim();
    if (!text) return;
    update((d) => { d.qnas.unshift({ date: localDateStr(), text }); });
    setQna("");
    toast("관리자 Q&A가 등록되었습니다!");
  }

  const syncText = {
    idle: "대기 중",
    syncing: "동기화 중…",
    ok: syncState.at ? `동기화됨 · ${new Date(syncState.at).toTimeString().slice(0, 5)}` : "동기화됨",
    offline: "오프라인 · 인터넷이 연결되면 자동으로 올라갑니다",
    error: "동기화 실패 · 잠시 후 다시 시도합니다"
  }[syncState.status];

  return (
    <div className="view-section active">
      {cloud && u && (
        <div className="panel-card" style={{ marginBottom: 14 }}>
          <div className="routine-header" style={{ marginBottom: 6 }}>
            <h2 style={{ fontSize: "1rem" }}>☁️ 내 운동 기록 서버 저장</h2>
            <button className="btn-secondary" disabled={syncState.status === "syncing"} onClick={() => syncNow()}>🔄 지금 동기화</button>
          </div>
          <p style={{ fontSize: "0.84rem", color: syncState.status === "error" ? "#fca5a5" : "var(--muted)" }}>
            운동 기록·메모·신체정보·홈트 기구가 내 계정에 저장되어, 다른 기기에서 로그인해도 이어집니다. <strong style={{ color: "#e2e8f0" }}>{syncText}</strong>
          </p>
          {syncState.status === "error" && syncState.error && <p style={{ fontSize: "0.74rem", color: "#fca5a5", marginTop: 4 }}>{syncState.error}</p>}
        </div>
      )}
      <div className="grid-2">
        <div className="panel-card">
          <h2 style={{ fontSize: "1rem", marginBottom: 8 }}>👤 회원 프로필 &amp; 보안 설정</h2>
          <div className="stat-box" style={{ marginBottom: 12, fontSize: "0.84rem", lineHeight: 1.6 }}>
            {u ? (
              <>
                닉네임: <strong>{u.nickname}</strong> ({u.gender === "M" ? "남성" : "여성"})<br />
                이메일: {maskEmail(u.email)}<br />
                {cloud ? <>권한: <strong>{ROLE_LABEL[u.role]}</strong></> : <>최근 암호 변경일: <strong>{u.passUpdatedAt || "오늘"}</strong> (1달에 1회 변경 권장)</>}
              </>
            ) : (
              <>
                현재 <strong>튜토리얼(비회원)</strong> 모드입니다. 로그인하시면 회원정보와 암호 관리를 이용하실 수 있습니다.<br />
                <button type="button" className="btn-primary" style={{ marginTop: 8 }} onClick={() => setGateOpen(true)}>🔐 로그인 / 회원가입</button>
              </>
            )}
          </div>
          <form className="form-grid" onSubmit={changePass}>
            <label className="form-field full"><span>새 암호 변경 <small className="sub">(8자 이상 · 영문+숫자+특수문자 · 1달 주기 권장)</small></span>
              <input type="password" minLength={8} required placeholder="8자 이상 영문+숫자+특수문자" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
            </label>
            <button type="submit" className="btn-primary full-btn">암호 변경하기</button>
          </form>
          <div className="ctrl-group" style={{ marginTop: 12 }}>
            <button className="btn-secondary" onClick={logout}>로그아웃</button>
            <button className="btn-secondary" style={{ color: "#fca5a5", borderColor: "rgba(239,68,68,0.4)" }} onClick={deleteAccount}>회원탈퇴</button>
          </div>
        </div>

        <div className="panel-card">
          <h2 style={{ fontSize: "1rem", marginBottom: 8 }}>💬 관리자 Q&amp;A · 운동 건의함</h2>
          <form className="form-grid" onSubmit={submitQna}>
            <label className="form-field full">문의 / 건의 내용
              <textarea rows={3} required placeholder="예: 헬스장 머신 번호를 더 추가하고 싶어요." value={qna} onChange={(e) => setQna(e.target.value)}
                style={{ width: "100%", background: "var(--surface-2)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: 8, fontFamily: "inherit", fontSize: "0.82rem" }} />
            </label>
            <button type="submit" className="btn-primary full-btn">Q&amp;A 등록하기</button>
          </form>
          <div className="tip-box" style={{ marginTop: 10 }}>
            {db.qnas.length ? db.qnas.map((q, i) => <div key={i}>• [{q.date}] {q.text}</div>) : "등록된 문의가 없습니다."}
          </div>
        </div>
      </div>
    </div>
  );
}
