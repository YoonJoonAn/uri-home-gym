import { useEffect, useState } from "react";

export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

export const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const isMobile = () => /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// 안드로이드 Chrome 의 설치 이벤트를 잡아 두었다가 버튼으로 실행
export function useInstall() {
  const [promptEvt, setPromptEvt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(isStandalone());
  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setPromptEvt(e as InstallPromptEvent); };
    const onInstalled = () => { setInstalled(true); setPromptEvt(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);
  const install = async () => { if (!promptEvt) return; promptEvt.prompt(); await promptEvt.userChoice; setPromptEvt(null); };
  return { promptEvt, installed, install };
}

// 기기별 설치 방법 (버튼 또는 단계 안내)
export function InstallSteps({ promptEvt, install }: { promptEvt: InstallPromptEvent | null; install: () => void }) {
  if (promptEvt) {
    return (
      <>
        <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginBottom: 10 }}>주소창 없이 전체 화면으로 열리고, 홈 화면에 아이콘이 생깁니다.</p>
        <button className="btn-primary" onClick={install}>📲 앱 설치하기</button>
      </>
    );
  }
  return isIOS() ? (
    <ol className="install-steps">
      <li><strong>Safari</strong> 로 이 주소를 엽니다 (다른 브라우저는 설치가 안 됩니다).</li>
      <li>아래쪽 <strong>공유 버튼(□↑)</strong>을 누릅니다.</li>
      <li><strong>홈 화면에 추가</strong>를 누르고 <strong>추가</strong>를 누릅니다.</li>
    </ol>
  ) : (
    <ol className="install-steps">
      <li><strong>Chrome</strong> 오른쪽 위 <strong>⋮ 메뉴</strong>를 엽니다.</li>
      <li><strong>앱 설치</strong> 또는 <strong>홈 화면에 추가</strong>를 누릅니다.</li>
      <li>확인을 누르면 홈 화면에 <strong>헬린이</strong> 아이콘이 생깁니다.</li>
    </ol>
  );
}

// 사이트 정보 화면의 설치 안내 카드
export default function InstallCard() {
  const { promptEvt, installed, install } = useInstall();
  return (
    <div className="panel-card" style={{ marginBottom: 14 }}>
      <h2 style={{ fontSize: "1.05rem", marginBottom: 8 }}>📲 휴대폰에 앱처럼 설치</h2>
      {installed ? <p style={{ fontSize: "0.85rem", color: "var(--accent)" }}>✅ 이미 앱으로 실행 중입니다.</p> : <InstallSteps promptEvt={promptEvt} install={install} />}
    </div>
  );
}

// 모바일 브라우저로 접속했을 때 화면 위에 뜨는 설치 안내 (앱으로 실행 중이면 표시 안 함)
const SNOOZE_KEY = "homet_install_banner_until";
export function InstallBanner() {
  const { promptEvt, installed, install } = useInstall();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(() => {
    try { return Number(localStorage.getItem(SNOOZE_KEY) || 0) > Date.now(); } catch (_) { return false; }
  });
  if (installed || hidden || !isMobile()) return null;
  const snooze = (days: number) => {
    try { localStorage.setItem(SNOOZE_KEY, String(Date.now() + days * 86400000)); } catch (_) {}
    setHidden(true);
  };
  return (
    <div className="install-banner" role="region" aria-label="앱 설치 안내">
      <div className="install-banner-head">
        <span className="install-banner-icon">📲</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: "0.86rem" }}>홈 화면에 설치하면 앱처럼 쓸 수 있어요</div>
          <div style={{ fontSize: "0.74rem", color: "var(--muted)" }}>주소창 없이 전체 화면 · 아이콘으로 바로 실행</div>
        </div>
        <button className="install-banner-x" aria-label="닫기" onClick={() => snooze(7)}>✕</button>
      </div>
      {open ? (
        <div style={{ marginTop: 8 }}>
          <InstallSteps promptEvt={promptEvt} install={install} />
          <button className="install-banner-link" onClick={() => snooze(365)}>다시 보지 않기</button>
        </div>
      ) : (
        <button className="btn-primary install-banner-btn" onClick={() => (promptEvt ? install() : setOpen(true))}>{promptEvt ? "📲 앱 설치하기" : "설치 방법 보기"}</button>
      )}
    </div>
  );
}
