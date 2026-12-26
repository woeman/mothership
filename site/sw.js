// Channel Woe's service worker. A game is opened at play/<id>/..., fetched from its own live address, and given
// shim/shim.js before its own code runs. That keeps the channel away from Will's saved games and lets it press the
// game's buttons, without changing the games themselves.
importScripts('js/lineup.js');
const V = 'woe-1', SCOPE = new URL(self.registration.scope), PLAY = SCOPE.pathname + 'play/';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('woe-') && k !== V) await caches.delete(k);
  await self.clients.claim();
})()));

function target(url) {
  const rest = url.pathname.slice(PLAY.length), cut = rest.indexOf('/'), id = rest.slice(0, cut), file = rest.slice(cut + 1);
  const g = WOE.games.find(x => x.id === id); if (!g || cut < 0) return null;
  const [kind, base] = g.src.split(/:(.*)/s);
  const root = kind === 'copy' ? SCOPE.origin + SCOPE.pathname + 'builds/' + base : kind === 'raw' ? 'https://raw.githubusercontent.com/' + base : SCOPE.origin + '/' + base;
  return { g, kind, href: root + file + url.search };
}
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', glb: 'model/gltf-binary', wasm: 'application/wasm', mp3: 'audio/mpeg', mp4: 'video/mp4', woff2: 'font/woff2' };

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(PLAY)) return;
  const t = target(url); if (!t) return;
  e.respondWith(serve(e.request, t));
});

async function serve(req, t) {
  const headers = {}; const range = req.headers.get('range'); if (range) headers.range = range;
  const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await req.arrayBuffer();
  let r; try { r = await fetch(t.href, { method: req.method, headers, body, credentials: 'omit' }); } catch (x) { return new Response('unreachable', { status: 504 }); }
  const page = req.mode === 'navigate' || req.destination === 'iframe' || req.destination === 'document';
  const ext = new URL(t.href).pathname.split('.').pop().toLowerCase();
  if (!page) {
    if (t.kind !== 'raw') return r;
    const h = new Headers(r.headers); if (TYPES[ext]) h.set('content-type', TYPES[ext]); h.delete('content-security-policy');
    return new Response(r.body, { status: r.status, headers: h });
  }
  if (!r.ok) return new Response(`<script>parent.postMessage({app:'watch',event:'failed',reason:'HTTP ${r.status}'},'*')</script>`, { headers: { 'content-type': TYPES.html } });
  let html = await r.text(); const s = SCOPE.pathname + 'shim/';
  for (const [from, to] of t.g.patch || []) html = html.replace(from, () => to); // a game whose build strips its own test hook gets it back
  const tags = `<script>window.__TV_GAME=${JSON.stringify(t.g.id)}</script><script src="${s}shim.js"></script>` + (t.g.native ? '' : `<script src="${s}adapters/${t.g.id}.js"></script>`);
  html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + tags) : html.replace(/^(\s*<!doctype[^>]*>)?/i, m => m + tags);
  return new Response(html, { headers: { 'content-type': TYPES.html } });
}
