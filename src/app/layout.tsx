import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "헬린이·홈트·헬스장 통합 피트니스 플랫폼",
  description: "홈트와 헬스장을 하나로 — 나만의 주 5일 운동 루틴",
  manifest: `${base}/manifest.webmanifest`,
  icons: { icon: `${base}/icons/favicon-32.png`, apple: `${base}/icons/apple-touch-icon.png` },
  appleWebApp: { capable: true, title: "헬린이", statusBarStyle: "black-translucent" },
  other: { "mobile-web-app-capable": "yes" }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b1120"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
