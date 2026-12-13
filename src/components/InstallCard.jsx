import { useEffect, useState } from "react";

const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

// 홈 화면에 앱처럼 설치하는 안내/버튼
export default function InstallCard() {
  const [promptEvt, setPromptEvt] = useState(null);
  const [installed, setInstalled] = useState(isStandalone());

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setPromptEvt(e); };
    const onInstalled = () => { setInstalled(true); setPromptEvt(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  async function install() {
    promptEvt.prompt();
    await promptEvt.userChoice;
    setPromptEvt(null);
  }

  return (
    <div className="panel-card" style={{ marginBottom: 14 }}>
      <h2 style={{ fontSize: "1.05rem", marginBottom: 8 }}>📲 휴대폰에 앱처럼 설치</h2>
      {installed ? (
        <p style={{ fontSize: "0.85rem", color: "var(--accent)" }}>✅ 이미 앱으로 실행 중입니다.</p>
      ) : promptEvt ? (
        <>
          <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginBottom: 10 }}>주소창 없이 전체 화면으로 열리고, 홈 화면에 아이콘이 생깁니다.</p>
          <button className="btn-primary" onClick={install}>📲 앱 설치하기</button>
        </>
      ) : isIOS() ? (
        <ol style={{ fontSize: "0.84rem", color: "#cbd5e1", paddingLeft: 18, lineHeight: 1.7 }}>
          <li>Safari 로 이 주소를 엽니다 (다른 브라우저는 설치가 안 됩니다).</li>
          <li>아래쪽 <strong>공유 버튼(□↑)</strong>을 누릅니다.</li>
          <li><strong>홈 화면에 추가</strong>를 누르고 <strong>추가</strong>를 누릅니다.</li>
        </ol>
      ) : (
        <ol style={{ fontSize: "0.84rem", color: "#cbd5e1", paddingLeft: 18, lineHeight: 1.7 }}>
          <li>Chrome 오른쪽 위 <strong>⋮ 메뉴</strong>를 엽니다.</li>
          <li><strong>앱 설치</strong> 또는 <strong>홈 화면에 추가</strong>를 누릅니다.</li>
          <li>확인을 누르면 홈 화면에 <strong>헬린이</strong> 아이콘이 생깁니다.</li>
        </ol>
      )}
    </div>
  );
}
