"use client";
import dynamic from "next/dynamic";

// 이 앱은 localStorage·history 등 브라우저 기능을 시작 시점부터 사용하므로 서버 렌더링 없이 브라우저에서만 실행합니다.
const ClientRoot = dynamic(() => import("../ClientRoot"), { ssr: false });

export default function Page() {
  return <ClientRoot />;
}
