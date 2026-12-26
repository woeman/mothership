// Weefling: the game's own diver-who-plays-itself, given different reefs, hours and errands through what the game exposes for its
// play-tests (window.__weefling). Everything the diver does is the game's own walking, tending, greeting and decorating.
(() => {
  const W = () => window.__weefling, ORDER_OK = v => Array.isArray(v) ? v : [];
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  // take over one number of the game: `want(now, dt)` gives where it should ease to, or null to leave it alone
  const steer = (o, k, want, rate) => { let v = o[k], last = performance.now(); Object.defineProperty(o, k, { configurable: true, get: () => v, set(x) { const n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; const w = want(x, dt); v = w == null ? x : v + (w - v) * (1 - Math.exp(-rate * dt)); } }); };
  // without the hook the game still plays its own demo reef
  const plain = async T => { T.$('#watchbtn').click(); await T.wait(2500); T.ready(); const S = {}, w = { D: {}, place: { at: 'town' }, townS: () => ({ lamps: {} }) }, t0 = performance.now(); return { w, S: () => ({ restored: S }), sec: () => (performance.now() - t0) / 1000 }; };
  const begin = async (T, o) => {
    await T.until(() => T.$('#watchbtn') && !T.$('#watchbtn').disabled, 120000); await T.until(W, 4000); if (!W()) return plain(T); await T.wait(600);
    const w = W(), t0 = performance.now(), sec = () => (performance.now() - t0) / 1000; T.$('#watchbtn').click(); if (T.Q.get('skim') && w.composer) { const c = w.composer, draw = c.render; c.render = d => { if (performance.now() % 6000 < 2000) draw.call(c, d); }; } if (!await T.until(() => w.watch.on, 4000)) w.dive(true);
    const S = w.S(), route = [...(o.route || [])]; S.bottle = today();
    if (o.whole) { for (const p of w.PATCHES) S.restored[p.id] = true; for (const id of ORDER_OK(w.ORDER)) { S.came[id] = true; S.friends[id] = true; S.bond[id] = { p: 12, day: today(), lv: 3, n: 0, h: 0 }; } }
    if (o.town === 'done') S.town = { lamps: Object.fromEntries(w.LAMPS.map(l => [l.id, true])), met: true, seen: true, told: true };
    if (o.whole || o.town) w.applyState();
    if (o.home) { const k = w.kit(), r = w.home.g.rotation.y, h = w.home.g.position, put = (n, x, z, a) => w.DECOR[n] && k.deco.push([n, h.x + x * Math.cos(r) + z * Math.sin(r), h.z - x * Math.sin(r) + z * Math.cos(r), r + a]); k.met = true; o.home.forEach(q => put(...q)); Object.assign(k.bell, o.bell || {}); w.applyState(); }
    if (o.wear) try { w.wear(...o.wear); } catch (e) {}
    // which errand next: keep the diver's own ideas, but send idle wandering to the best places and leave out what this run isn't about
    let goal = null; Object.defineProperty(w.watch, 'goal', { configurable: true, get: () => goal, set(v) {
      const skip = v && (v.kind === 'wander' && !v.gem || (o.not || []).includes(v.kind) || v.kind === 'place' && v.id === 'gate' && !o.gate);
      if (skip && route.length && w.place.at === 'reef') { const q = route.shift(); route.push(q); v = { kind: 'wander', pos: () => new w.camera.position.constructor(q[0], 0, q[1]), r: 1.3, after: q[2] || 4 }; } goal = v; } });
    if (o.hour) Object.defineProperty(w.watch, 'hour', { configurable: true, get: () => o.hour(sec(), w), set() {} });
    steer(w.G, 'camDist', () => (o.dist || (t => 8.6 + 2.4 * Math.sin(t * 0.11)))(sec(), w), 0.6); steer(w.G, 'camPitch', () => (o.pitch || (t => 0.3 + 0.07 * Math.sin(t * 0.07 + 2)))(sec(), w), 0.7);
    if (o.go) await o.go(w);
    await T.until(() => { const e = T.$('#title'); return !e || +getComputedStyle(e).opacity < 0.05; }, 30000); if (!o.go) await T.wait(300); T.ready(); return { w, S: w.S, sec };
  };
  const NIGHT = [[-7, 12.4, 6], [-10, 5, 3], [-14, -8.5, 6], [2.5, -12.6, 7], [11, -6, 5], [8.5, 5.4, 4], [-2, 2, 4]];
  const HOMELY = [['lantern', 1.5, 6.6, 0], ['step', -0.2, 9.4, 0.3], ['step', 0.4, 10.6, 0.9], ['step', 0, 11.8, 0.1], ['cairn', -2.6, 5.4, 0]];
  TV.adapter({
    store: { 'weefling-look': { reef: { helmet: 'brass', suit: 'canvas', top: 'none' }, night: { helmet: 'brass', suit: 'lilac', top: 'star' }, village: { helmet: 'brass', suit: 'canvas', top: 'crown' }, home: { helmet: 'lagoon', suit: 'canvas', top: 'flower' } }[TV.style] || { helmet: 'brass', suit: 'canvas', top: 'none' } },
    css: '#hud,#toast,#say,#watchpill,#hint,.sheet{opacity:0!important}#title{transition-duration:.5s!important}',
    styles: {
      // from pale to blooming to dark, the whole story of the reef
      reef: { run: async T => { const { w, S, sec } = await begin(T, { not: [], route: [[0, -4, 3], [14, 12, 3], [-14, -3, 3], [8, -14, 3]] }); T.chapter('A pale, quiet reef'); let told = 0, done = 0;
        while (sec() < 540) { await T.wait(1000); const n = Object.keys(S().restored).length; if (n >= 3 && told < 1) { told = 1; T.chapter('The neighbours come home'); } if (n >= 6 && told < 2) { told = 2; done = sec(); T.chapter('The reef at night'); } if (done && sec() - done > 75) break; } } },
      // everything grown, long after dark
      night: { run: async T => { await begin(T, { whole: true, not: ['deco', 'pick', 'read'], route: NIGHT, hour: t => 21.4 + Math.min(1.4, t / 300), dist: t => 7.6 + 2.8 * Math.sin(t * 0.09), pitch: t => 0.25 + 0.06 * Math.sin(t * 0.06) }); T.chapter('After dark'); await T.wait(330000); } },
      // through the old gate at sundown, lighting the drowned village lamp by lamp
      village: { run: async T => { const { w, sec } = await begin(T, { whole: true, gate: true, hour: (t, w) => w.place.at === 'town' ? 17.7 + Object.keys(w.townS().lamps).length * 0.42 : 18.2, dist: t => 7.8 + 2.2 * Math.sin(t * 0.1),
        go: async w => { await T.wait(400); w.travel('town'); await T.until(() => w.place.at === 'town', 30000); await T.until(() => !T.$('#veil').classList.contains('on'), 10000); await T.wait(700); } }); T.chapter('The village under the sea');
        let lit = 0; while (sec() < 520 && w.place.at === 'town') { await T.wait(800); const n = Object.keys(w.townS().lamps).length; if (n !== lit) { lit = n; if (n === 3) T.chapter('Halfway round'); if (n === 6) T.chapter('Every lamp lit'); } if (w.D.mode === 'away') { await T.wait(700); break; } } } },
      // a bright morning of making the place nice and calling on everyone
      home: { run: async T => { await begin(T, { whole: true, not: ['read'], home: HOMELY, bell: { paint: 'lagoon', lights: true, trim: true }, route: [[8, 6, 3], [13, 11, 4], [-3, 8, 3], [0, -4, 4], [-15, 0, 4]], hour: t => 8.2 + t / 38, dist: t => 7.8 + 2 * Math.sin(t * 0.12) }); T.chapter('A morning of odd jobs'); await T.wait(170000); T.chapter('Calling on the neighbours'); await T.wait(130000); } },
    },
  });
})();
