// GitHub Pages 정적 배포(output: export). 저장소 이름 경로는 배포 시 NEXT_PUBLIC_BASE_PATH 로 주입.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  // 기존 GitHub Variables 이름(VITE_*)을 그대로 읽어 사용자가 설정을 바꿀 필요가 없게 함
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || "",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "",
    NEXT_PUBLIC_BASE_PATH: basePath
  }
};
export default nextConfig;
