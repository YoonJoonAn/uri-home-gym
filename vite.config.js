import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" : GitHub Pages(/uri-home-gym/) 와 로컬 어디서든 동작하도록 상대 경로 사용
export default defineConfig({
  base: "./",
  plugins: [react()]
});
