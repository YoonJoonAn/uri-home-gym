import { useState } from "react";
import { useApp } from "./AppContext.jsx";
import AuthGate from "./components/AuthGate.jsx";
import WorkoutView from "./components/WorkoutView.jsx";
import StatsView from "./components/StatsView.jsx";
import FoodView from "./components/FoodView.jsx";
import AccountView from "./components/AccountView.jsx";
import ProfileView from "./components/ProfileView.jsx";
import GymAdminView from "./components/GymAdminView.jsx";
import InfoView from "./components/InfoView.jsx";
import AdminView from "./components/AdminView.jsx";
import MfaGate from "./components/MfaGate.jsx";
import { ROLE_LABEL } from "./lib/supabase.js";

const TABS = [
  ["workout", "🏋️ 오늘의 운동"],
  ["stats", "📊 통계"],
  ["food", "🥗 식단"],
  ["account", "📋 내 상태"],
  ["info", "ℹ️ 사이트 정보"],
  ["gym", "🏢 지점·운영"],
  ["profile", "👤 프로필"]
];
const ADMIN_TAB = ["admin", "🛡️ 관리자"];

export default function App() {
  const { toastState, gateOpen, me, mfaPending, refreshAal, auth, setGateOpen, aal } = useApp();
  const [view, setView] = useState("workout");

  // 관리자·사장님·알바: Google OTP 인증 전에는 앱을 사용할 수 없음
  if (mfaPending) {
    return (
      <>
        <div className="container" style={{ display: "flex", justifyContent: "center", paddingTop: 40 }}>
          {aal === null ? <div className="panel-card">인증 상태 확인 중…</div> : (
            <div>
              <MfaGate role={ROLE_LABEL[me.role]} onVerified={refreshAal} />
              <button className="btn-secondary" style={{ marginTop: 10 }} onClick={async () => { await auth.signOut(); setGateOpen(true); }}>로그아웃</button>
            </div>
          )}
        </div>
        <div className={"toast" + (toastState.show ? " show" : "")}>{toastState.msg}</div>
      </>
    );
  }

  return (
    <>
      {gateOpen && <AuthGate />}
      <div className="container">
        <div className="main-nav">
          <div className="nav-tabs">
            {(me?.role === "admin" ? [...TABS, ADMIN_TAB] : TABS).map(([id, label]) => (
              <button key={id} className={"nav-btn" + (view === id ? " active" : "")} onClick={() => setView(id)}>
                {label}
              </button>
            ))}
          </div>
          <button className="auth-pill" onClick={() => setView("profile")}>
            {me ? `👤 ${me.nickname}님${me.role === "admin" ? " (관리자)" : me.role === "owner" ? " (사장님)" : " (보안 로그인)"}` : "🔒 로그인 / 회원가입"}
          </button>
        </div>

        {/* 운동 화면은 타이머가 계속 돌도록 항상 마운트해 둡니다 */}
        <WorkoutView active={view === "workout"} />
        {view === "stats" && <StatsView />}
        {view === "food" && <FoodView />}
        {view === "account" && <AccountView />}
        {view === "info" && <InfoView />}
        {view === "gym" && <GymAdminView />}
        {view === "profile" && <ProfileView />}
        {view === "admin" && me?.role === "admin" && <AdminView />}
      </div>
      <div className={"toast" + (toastState.show ? " show" : "")}>{toastState.msg}</div>
    </>
  );
}
