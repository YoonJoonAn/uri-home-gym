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
import { InstallBanner } from "./components/InstallCard.jsx";
import { ROLE_LABEL } from "./lib/supabase.js";

// [id, 아이콘, 이름] — 자주 쓰는 5개는 항상 표시하고, 나머지는 "더보기"에 모읍니다.
const PRIMARY = [
  ["workout", "🏋️", "오늘의 운동"],
  ["stats", "📊", "통계"],
  ["food", "🥗", "식단"],
  ["account", "📋", "내 상태"],
  ["gym", "🏢", "지점·운영"]
];
const MORE = [
  ["info", "ℹ️", "사이트 정보"],
  ["profile", "👤", "프로필"]
];
const ADMIN_TAB = ["admin", "🛡️", "관리자"];

export default function App() {
  const { toastState, gateOpen, me, mfaPending, refreshAal, auth, setGateOpen, aal } = useApp();
  const [view, setView] = useState("workout");
  const [moreOpen, setMoreOpen] = useState(false);
  const moreItems = me?.role === "admin" ? [ADMIN_TAB, ...MORE] : MORE;
  const moreActive = moreItems.some(([id]) => id === view);
  const go = (id) => { setView(id); setMoreOpen(false); };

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
          <span className="brand">🏋️ 우리집 헬린이</span>
          <div className="nav-tabs">
            {PRIMARY.map(([id, icon, label]) => (
              <button key={id} className={"nav-btn" + (view === id ? " active" : "")} onClick={() => go(id)}>
                <span className="ni">{icon}</span><span className="nl">{label}</span>
              </button>
            ))}
            <div className="more-wrap">
              <button className={"nav-btn" + (moreActive ? " active" : "")} aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>
                <span className="ni">⋯</span><span className="nl">더보기</span>
              </button>
              {moreOpen && (
                <>
                  <div className="menu-backdrop" onClick={() => setMoreOpen(false)} />
                  <div className="menu-pop more-pop" role="menu">
                    {moreItems.map(([id, icon, label]) => (
                      <button key={id} role="menuitem" className={view === id ? "on" : ""} onClick={() => go(id)}>{icon} {label}</button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
          <button className="auth-pill" onClick={() => go("profile")}>
            {me ? `👤 ${me.nickname}님${me.role === "admin" ? " (관리자)" : me.role === "owner" ? " (사장님)" : ""}` : "🔒 로그인 / 회원가입"}
          </button>
        </div>

        <InstallBanner />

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
