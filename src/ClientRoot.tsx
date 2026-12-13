"use client";
import { useEffect } from "react";
import App from "./App";
import { AppProvider } from "./AppContext";

export default function ClientRoot() {
  // 홈 화면에 설치 가능한 웹앱(PWA): 배포 환경에서만 서비스워커 등록
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    const reg = () => navigator.serviceWorker.register("./sw.js").catch(() => {});
    if (document.readyState === "complete") reg();
    else window.addEventListener("load", reg, { once: true });
  }, []);
  return (
    <AppProvider>
      <App />
    </AppProvider>
  );
}
