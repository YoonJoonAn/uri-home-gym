import { useState } from "react";
import { useApp } from "./AppContext";
import AuthGate from "./components/AuthGate";
import WorkoutView from "./components/WorkoutView";
import StatsView from "./components/StatsView";
import FoodView from "./components/FoodView";
import AccountView from "./components/AccountView";
import ProfileView from "./components/ProfileView";
import GymAdminView from "./components/GymAdminView";
import InfoView from "./components/InfoView";
import AdminView from "./components/AdminView";
import MfaGate from "./components/MfaGate";
import { InstallBanner } from "./components/InstallCard";
import { ROLE_LABEL } from "./lib/supabase";
import { readInitialView, useBackNav } from "./lib/backNav";

// [id, 아이콘, 이름] — 자주 쓰는 5개는 항상 표시하고, 나머지는 "더보기"에 모읍니다.
export type ViewId = "workout" | "stats" | "food" | "account" | "gym" | "info" | "profile" | "admin";
type Tab = readonly [ViewId, string, string];

const PRIMARY: Tab[] = [
  ["workout", "🏋️", "오늘의 운동"],
  ["stats", "📊", "통계"],
  ["food", "🥗", "식단"],
  ["account", "📋", "내 상태"],
  ["gym", "🏢", "지점·운영"]
];
const MORE: Tab[] = [
  ["info", "ℹ️", "사이트 정보"],
  ["profile", "👤", "프로필"]
];
const ADMIN_TAB: Tab = ["admin", "🛡️", "관리자"];

export default function App() {
  const { toastState, gateOpen, me, mfaPending, refreshAal, auth, setGateOpen, aal, toast } = useApp();
  const [view, setView] = useState<ViewId>(() => readInitialView<ViewId>("workout"));
  const [moreOpen, setMoreOpen] = useState(false);
  const navigate = useBackNav({ view, setView, onLeaveHint: () => toast("뒤로가기를 한 번 더 누르면 앱이 종료됩니다."), onNavigate: () => setMoreOpen(false) });
  const moreItems = me?.role === "admin" ? [ADMIN_TAB, ...MORE] : MORE;
  const moreActive = moreItems.some(([id]) => id === view);
  const go = (id: ViewId) => { navigate(id); setMoreOpen(false); };

  // 관리자·사장님·알바: Google OTP 인증 전에는 앱을 사용할 수 없음
  if (mfaPending) {
    return (
      <>
        <div className="container mfa-center">
          {aal === null ? <div className="panel-card">인증 상태 확인 중…</div> : (
            <div className="mfa-box">
              <MfaGate role={ROLE_LABEL[me!.role]} onVerified={refreshAal} />
              <button className="btn-secondary" style={{ marginTop: 12 }} onClick={async () => { await auth.signOut(); setGateOpen(true); }}>로그아웃</button>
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
