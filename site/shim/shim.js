// Runs inside a game's frame before any of the game's own code. See sw.js.
(() => {
  'use strict';
  const Q = new URLSearchParams(location.search), W = window, D = document;
  // ---- a blank pretend storage, so the channel never reads or writes a real saved game
  const boxed = () => {
    const m = new Map();
    const api = { getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null };
    return new Proxy(api, {
      get: (t, k) => k === 'length' ? m.size : k in t ? t[k] : typeof k === 'string' && m.has(k) ? m.get(k) : undefined,
      set: (t, k, v) => { m.set(String(k), String(v)); return true; }, has: (t, k) => k in t || m.has(k),
      deleteProperty: (t, k) => { m.delete(k); return true; }, ownKeys: () => [...m.keys()],
      getOwnPropertyDescriptor: (t, k) => m.has(k) ? { value: m.get(k), enumerable: true, configurable: true, writable: true } : undefined,
    });
  };
  const def = (o, k, d) => { try { Object.defineProperty(o, k, { configurable: true, ...d }); } catch (e) {} };
  const ls = boxed(), ss = boxed();
  def(W, 'localStorage', { get: () => ls }); def(W, 'sessionStorage', { get: () => ss });
  if (W.IDBFactory) for (const f of ['open', 'deleteDatabase']) { const o = IDBFactory.prototype[f]; IDBFactory.prototype[f] = function (n, ...a) { return o.call(this, 'channel-woe:' + n, ...a); }; }
  if (navigator.serviceWorker) def(navigator, 'serviceWorker', { value: { register: () => new Promise(() => {}), ready: new Promise(() => {}), controller: null, addEventListener() {}, getRegistrations: async () => [], getRegistration: async () => undefined } });
  // ---- nothing pops up, leaves the page or takes the screen
  W.alert = () => {}; W.confirm = () => true; W.prompt = () => null; W.open = () => null;
  def(Element.prototype, 'requestFullscreen', { value: async () => {} });
  let locked = null; def(D, 'pointerLockElement', { get: () => locked });
  Element.prototype.requestPointerLock = async function () { locked = this; D.dispatchEvent(new Event('pointerlockchange')); };
  D.exitPointerLock = () => { locked = null; D.dispatchEvent(new Event('pointerlockchange')); };
  if (navigator.vibrate) def(navigator, 'vibrate', { value: () => true });
  // ---- silence
  const AN = W.AudioNode && AudioNode.prototype, gates = new WeakMap(), all = new Set(); let loud = false;
  if (AN) { const con = AN.connect; AN.connect = function (to, ...a) {
    if (W.AudioDestinationNode && to instanceof AudioDestinationNode) { const c = to.context; let g = gates.get(c); if (!g) { g = c.createGain(); g.gain.value = loud ? 1 : 0; con.call(g, to); gates.set(c, g); all.add(g); } con.call(this, g); return to; }
    return con.call(this, to, ...a); }; }
  const vol = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted'), play = HTMLMediaElement.prototype.play, media = new Set();
  HTMLMediaElement.prototype.play = function () { media.add(this); if (!loud) vol.set.call(this, true); return play.call(this); };
  const setLoud = on => { loud = on; all.forEach(g => { g.gain.value = on ? 1 : 0; }); media.forEach(m => vol.set.call(m, !on)); };
  // ---- a sensible picture size: crisp, never wasteful. The channel lowers dpr if the game runs slowly.
  const dpr = Math.min(W.devicePixelRatio || 1, +(Q.get('dpr') || 1.5)); def(W, 'devicePixelRatio', { get: () => dpr });

  // ---- the kit the adapters use
  const say = (event, more) => { try { W.parent.postMessage({ app: 'watch', event, game: W.__TV_GAME, ...more }, location.origin); } catch (e) {} };
  let paused = false, began = false, over = false, style = Q.get('style') || '', actor = null;
  const raw = ms => new Promise(r => setTimeout(r, ms));
  const TV = W.TV = {
    Q, store: ls, get style() { return style; }, get paused() { return paused; },
    wait: async ms => { const end = performance.now() + ms; let left = ms; while (left > 0) { await raw(Math.min(left, 250)); if (!paused) left -= 250; } },
    until: async (fn, ms = 20000, step = 120) => { const t = performance.now(); for (;;) { let v; try { v = fn(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await raw(step); } },
    $: s => D.querySelector(s), $$: s => [...D.querySelectorAll(s)],
    seen: el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden',
    text: (sel, re) => [...D.querySelectorAll(sel)].find(e => re.test(e.textContent) && TV.seen(e)),
    async click(s, ms = 8000) { const el = typeof s === 'string' ? await TV.until(() => { const e = D.querySelector(s); return TV.seen(e) && e; }, ms) : s; if (!el) return false; TV.press(el); return true; },
    press(el) { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; TV.ptr('pointerdown', x, y, el); TV.ptr('pointerup', x, y, el); (el.click ? el.click() : TV.ptr('click', x, y, el)); },
    ptr(type, x, y, el, o = {}) { el = el || D.elementFromPoint(x, y) || D.body; const down = /down|move/.test(type), i = { bubbles: true, cancelable: true, composed: true, view: W, clientX: x, clientY: y, screenX: x, screenY: y, button: 0, buttons: down && o.held !== false ? 1 : 0, pointerId: 1, isPrimary: true, pointerType: 'mouse', ...o };
      el.dispatchEvent(new PointerEvent(type, i)); const m = { pointerdown: 'mousedown', pointerup: 'mouseup', pointermove: 'mousemove' }[type]; if (m) el.dispatchEvent(new MouseEvent(m, i)); },
    tapAt(x, y, el) { TV.ptr('pointerdown', x, y, el); TV.ptr('pointerup', x, y, el); (el || D.elementFromPoint(x, y) || D.body).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: W, clientX: x, clientY: y })); },
    async drag(x0, y0, x1, y1, ms = 1200, el, o) { el = el || D.elementFromPoint(x0, y0); TV.ptr('pointerdown', x0, y0, el, o); const n = Math.max(6, ms / 16 | 0); for (let i = 1; i <= n; i++) { const k = i / n, s = k * k * (3 - 2 * k); TV.ptr('pointermove', x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, el, { movementX: (x1 - x0) / n, movementY: (y1 - y0) / n, ...o }); await raw(16); } TV.ptr('pointerup', x1, y1, el, o); },
    keyEv(type, code, to) { const L = /^Key(.)$/.exec(code), N = /^Digit(.)$/.exec(code), key = L ? L[1].toLowerCase() : N ? N[1] : code === 'Space' ? ' ' : code.replace(/(Shift|Control|Alt)(Left|Right)/, '$1'), kc = L ? L[1].charCodeAt(0) : N ? N[1].charCodeAt(0) : { Space: 32, Enter: 13, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, ShiftLeft: 16, Tab: 9 }[code] || 0;
      const e = new KeyboardEvent(type, { bubbles: true, cancelable: true, composed: true, code, key, keyCode: kc, which: kc, shiftKey: held.has('ShiftLeft') }); (to || D.activeElement || D.body || W).dispatchEvent(e); },
    down(c) { if (!held.has(c)) { held.add(c); TV.keyEv('keydown', c); } }, up(c) { if (held.has(c)) { held.delete(c); TV.keyEv('keyup', c); } },
    async key(c, ms = 90) { TV.down(c); await TV.wait(ms); TV.up(c); }, letGo() { [...held].forEach(TV.up); },
    css(t) { const s = D.createElement('style'); s.textContent = t; (D.head || D.documentElement).append(s); return s; },
    ready(seconds) { if (!began) { began = true; say('ready', { style, seconds }); } }, chapter(title) { say('chapter', { title }); },
    ended() { if (!over) { over = true; TV.letGo(); say('ended'); } }, failed(reason) { over = true; say('failed', { reason: String(reason).slice(0, 200) }); },
    rnd: (a, b) => a + Math.random() * (b - a), pick: a => a[Math.random() * a.length | 0],
    // cut to the next place behind a short fade
    async fade(fn, ms = 450) { let v = D.getElementById('tv-fade'); if (!v) { v = D.createElement('div'); v.id = 'tv-fade'; v.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;z-index:2147483647;pointer-events:none;transition:opacity .45s'; D.documentElement.append(v); await raw(30); } v.style.opacity = 1; await raw(ms + 60); try { await fn(); } finally { await raw(220); v.style.opacity = 0; await raw(ms); } },
    adapter(a) { actor = a; if (a.css) TV.css(a.css); if (a.store) for (const k in a.store) ls.setItem(k, typeof a.store[k] === 'string' ? a.store[k] : JSON.stringify(a.store[k])); },
  };
  const held = new Set();
  addEventListener('message', e => { const m = e.data; if (e.origin !== location.origin || !m || m.app !== 'watch' || !m.do) return; if (m.do === 'pause') paused = true; if (m.do === 'play') paused = false; if (m.do === 'sound') setLoud(!!m.on); });
  addEventListener('beforeunload', e => { e.stopImmediatePropagation(); }, true);
  addEventListener('error', e => { if (e.message) say('error', { message: String(e.message).slice(0, 160) }); });
  // tell the channel how smoothly it runs
  let n = 0, last = performance.now(); const beat = t => { n++; if (t - last > 3000) { say('fps', { fps: Math.round(n * 1000 / (t - last)) }); n = 0; last = t; } requestAnimationFrame(beat); }; requestAnimationFrame(beat);
  addEventListener('DOMContentLoaded', async () => {
    if (!actor) return;
    try {
      const ids = Object.keys(actor.styles); if (!actor.styles[style]) style = TV.pick(ids);
      if (actor.start) await actor.start(TV, style);
      const go = actor.styles[style]; await (go.run || go)(TV); TV.ended();
    } catch (x) { console.error(x); began ? TV.ended() : TV.failed(x && x.message || x); }
  });
})();
