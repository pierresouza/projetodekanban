const CACHE_NAME = "rotinaflow-static-v1";
const STATIC_ASSETS = [
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never intercept cross-origin requests (Supabase, Google OAuth, etc.) or auth routes
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/auth/")) return;

  // Cache-first for static immutable Next assets and icons
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // Network-first for document navigations with clean offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>RotinaFlow — Sem conexão</title>
  <style>
    body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #09090b; color: #f4f4f5; font-family: Roboto, system-ui, sans-serif; padding: 24px; text-align: center; }
    .card { max-width: 360px; background: #18181b; border: 1px solid #27272a; border-radius: 16px; padding: 28px; }
    .badge { width: 48px; height: 48px; margin: 0 auto 16px; border-radius: 12px; background: #4f46e5; display: flex; align-items: center; justify-content: center; font-weight: 700; color: #fff; }
    h1 { font-size: 18px; margin: 0 0 8px; }
    p { font-size: 13px; color: #a1a1aa; margin: 0 0 20px; line-height: 1.5; }
    button { background: #4f46e5; color: #fff; border: 0; border-radius: 10px; padding: 10px 18px; font-size: 13px; font-weight: 600; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">RF</div>
    <h1>Você está offline</h1>
    <p>Conecte-se à internet para sincronizar suas tarefas do RotinaFlow com o Supabase.</p>
    <button onclick="window.location.reload()">Tentar novamente</button>
  </div>
</body>
</html>`,
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            }
          )
      )
    );
  }
});
