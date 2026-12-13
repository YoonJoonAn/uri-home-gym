// 우리집 헬린이 서비스워커: 앱 화면을 빨리 열고, 통신이 불안해도 기본 화면이 뜨게 합니다.
// - 화면(HTML): 항상 네트워크 우선 → 새 배포가 바로 반영됨 (오프라인이면 저장본)
// - 스크립트·스타일·이미지: 캐시 우선
// - 동영상(mp4)·다른 사이트 요청(Supabase 로그인/DB 등)은 건드리지 않습니다 (보안·용량)
const CACHE = "helinee-v1";
const PRECACHE = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 인증·DB 등 외부 요청은 그대로 통과
  if (req.headers.has("range") || /\.(mp4|webm)$/i.test(url.pathname)) return; // 동영상은 브라우저에 맡김

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("./", copy)); return res; })
        .catch(() => caches.match("./"))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});
