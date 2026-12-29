// Lets the voice AI use several processor cores. GitHub Pages cannot send these two headers itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || (r.cache === 'only-if-cached' && r.mode !== 'same-origin')) return;
  e.respondWith(fetch(r).then(x => {
    if (!x.status || x.type === 'opaqueredirect') return x;
    const h = new Headers(x.headers);
    h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'credentialless');
    return new Response(x.status === 204 || x.status === 304 ? null : x.body, { status: x.status, statusText: x.statusText, headers: h });
  }));
});
