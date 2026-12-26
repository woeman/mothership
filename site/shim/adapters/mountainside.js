// Mountainside. The real ground round Lake Jindabyne, with the calendar, the weather, the builders and the camera in this file's hands.
(() => {
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), soft = k => .45 * k + .55 * k * k * (3 - 2 * k);
  let lag = 0; const ease = gap => { lag = lag * .8 + Math.min(9, gap) * .2; return Math.min(gap, lag > .3 ? 9 : .25); }; // no jumps after a hitch, but slow machines keep to the clock
  let A = null, W = null, shot = null, prev = 0, daily = null;
  // places are [across, down, metres above the ground] on the game's own grid
  const at = v => { if (v.w) return v.w; W.flyTo(v[0], v[1], 1); const q = W.anim.q1; W.anim = null; return (v.w = [q.x, q.y + v[2], q.z]); };
  const go = (p, t, P, Q, s) => new Promise(done => { shot = { p: at(p), t: at(t), P: at(P || p), T: at(Q || t), s, at: 0, done }; });
  function rig() { const c = W.camera, tg = W.controls.target; W.controls.enabled = false; W.controls.update = () => { const ms = performance.now(), dt = ease((ms - prev) / 1000); prev = ms; if (!shot) return; if (!TV.paused) shot.at += dt; const k = Math.min(1, shot.at / shot.s), e = soft(k), z = ms / 1000;
    c.position.set(...mix(shot.p, shot.P, e)); c.position.y += Math.sin(z * .4) * .6; tg.set(...mix(shot.t, shot.T, e)); c.lookAt(tg); if (k >= 1 && shot.done) { const d = shot.done; shot.done = null; d(); } }; }
  let lay = 0;
  // the calendar (0 is 1 January, 30 days a month): snow line, grass, leaves. The weather is chosen by hand.
  const day = (d, wx) => { A.S.day = Math.round(d); A.polish.lastDay = -1; daily(); W.colourTerrain(A.S.day, A.S.econ.snowQ && A.S.econ.snowQ.q, A.scorch); if (wx !== undefined) W.setWeather(wx); };
  const over = (secs, f) => { const t0 = performance.now(); let on = true; const id = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 1000 / secs); f(k); if (k >= 1) clearInterval(id); }, 100); return () => clearInterval(id); };
  let sunId = null; const sun = (a, b, secs) => { sunId && sunId(); W.todAuto = false; W.tod = a; sunId = over(secs, k => { W.tod = a + (b - a) * k; }); };
  const cut = async (T, title, set, body) => { let run; await T.fade(async () => { await set(); run = body(); run.catch(e => console.error('TV', e)); await T.wait(900); }); if (title) T.chapter(title); await run; };
  const houses = n => A.debugOwnMountainside(n);
  function finish() { for (const p of A.S.props) if (p.debug) { p.status = 'done'; p.progress = 1; } W.syncProps(A.S); }
  const extra = (type, gx, gy, rot, status = 'done') => { A.S.props.push({ id: A.S.nextId++, owner: 'player', type, kind: 'home', gx, gy, rot, devSlope: 8, std: 'std', mit: {}, status, progress: status === 'done' ? 1 : .1, dmg: 0, debug: true }); };
  const resort = () => { extra('hotel', 276.5, 402.5, .5); for (let i = 0; i < 6; i++) extra('chalet', 303 + (i % 3) * 1.7, 362 + (i / 3 | 0) * 2, .6 + i * .3); extra('lodge', 330.5, 331.5, 1); extra('apartments', 333.6, 333.6, .4); W.syncProps(A.S); };

  async function start(T) {
    await T.until(() => window.HSJ && HSJ.ready && HSJ.world, 150000); A = window.HSJ; W = A.world; if (!W) throw Error('the terrain never loaded');
    for (let i = 0; i < 25 && !A.S; i++) { const s = T.$('[data-m="sc"]'); if (s) s.click(); await T.wait(300); const b = T.$('[data-s="std"]'); if (b) b.click(); await T.wait(900); }
    if (!A.S) throw Error('no game started'); daily = A.polish.daily; A.polish.daily = () => {}; A.S.econ.snowQ = { ...(A.S.econ.snowQ || {}), q: 1.25 }; rig(); W.mist = 0; A.refreshPins = () => {}; for (const id of [...W.siteMarks.keys()]) W.removeSiteMark(id);
    const wx = W.setWeather.bind(W), sea = W.setSeason.bind(W); W.setWeather = k => { wx(k); W.particles.visible = false; }; W.setSeason = s => sea(s && lay ? { ...s, snowLine: lay, snowK: 1 } : s); /* the overlay draws the weather; lay brings the snow down to a height in metres */ const S0 = A.S; Object.defineProperty(A, 'speed', { get: () => 0, set() {} });
  }
  const fires = () => { const cw = A.ctx.G.CW; let best = null, bs = -1e9; for (const f of A.ctx.lib.fires) { let x = 0, y = 0, n = 0; for (let i = 0; i < f.cells.length; i += 7) { x += (f.cells[i] % cw) * 3; y += (f.cells[i] / cw | 0) * 3; n++; } if (!n) continue; x /= n; y /= n; const s = -Math.abs(Math.hypot(x - 225, y - 400) - 55) - Math.abs(f.areaHa - 3500) / 90; if (s > bs) { bs = s; best = { f, x, y }; } } return best; };
  // the game's own fire from its catastrophe library, burning across the ground cell by cell
  function burn(secs) { const { f } = burn.at, G = A.ctx.G, cw = G.CW, w = 584, h = 729, maxT = f.hours * 10; A.scorch = A.scorch || new Uint8Array(w * h); W.showFire(f, G, .22); W.smoke.material.size = 620; W.smoke.material.opacity = .2; const hot = f.cells.filter((c, p) => f.arr[p] / maxT < .22 && f.arr[p] / maxT > .04); if (hot.length) for (const s of W.smokeSeed) { s[0] = hot[Math.random() * hot.length | 0]; s[2] = Math.random(); } /* already well alight, smoke and all */ let last = 0;
    return over(secs, k => { W.fireData && (W.fireData.progress = .22 + k * .9); if (performance.now() - last < 700) return; last = performance.now(); for (let p = 0; p < f.cells.length; p++) { if (f.arr[p] / maxT > .1 + k) continue; const c = f.cells[p], cx = (c % cw) * 3, cy = (c / cw | 0) * 3, v = Math.min(255, 120 + f.I[p] * 160); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (cx + x < w && cy + y < h) A.scorch[(cy + y) * w + cx + x] = v; } W.colourTerrain(A.S.day, 1, A.scorch); }); }

  TV.adapter({
    css: '#top,#tools,#panel,#toasts,#legend,#tip,#ovmenu,#objt,#cat,#rhys,#dlg,#modal,#menu,#loading,#labels,.labels,#navPad,#scene,[class*=oz-],[id*=oz],.scene,.ozgoal,.radio{display:none!important}#app,#view{position:fixed!important;inset:0!important;display:block!important}',
    store: { 'msv2-settings': { quality: new URLSearchParams(location.search).get('low') ? 'low' : 'high', reduced: false, sound: 0, guide: 'mate', autosave: 0, autoPause: 0 } },
    styles: {
      valley: { run: async T => { await start(T); houses(60); finish(); resort(); day(112, 'mist'); sun(.04, .16, 60); go([326, 448, 45], [288, 414, 0], null, null, 99); await T.wait(6000); T.ready();
        T.chapter('Mist on the lake, April'); await go([326, 448, 60], [288, 414, 0], [312, 418, 130], [276, 392, 10], 24); await go([338, 372, 240], [300, 340, 0], [300, 300, 330], [262, 400, 0], 30);
        await cut(T, 'Town in autumn', () => { day(128, 'clear'); sun(.2, .34, 40); }, async () => { await go([276, 424, 90], [262, 409, 10], [250, 426, 70], [258, 404, 10], 20); await go([292, 414, 40], [272, 402, 8], [268, 396, 60], [250, 398, 10], 18); });
        await cut(T, 'First snow', () => { lay = 1010; day(172, 'snow'); sun(.24, .4, 44); }, async () => { await go([240, 440, 160], [218, 416, 20], [206, 440, 130], [214, 416, 10], 20); await go([160, 330, 700], [60, 330, 200], [120, 260, 640], [20, 300, 300], 22); });
        await cut(T, 'Winter over the range', () => { lay = 860; day(212, 'clear'); sun(.3, .93, 50); }, async () => { await go([320, 470, 900], [120, 330, 200], [250, 300, 760], [60, 280, 300], 28); await go([200, 360, 210], [262, 408, 10], [236, 432, 120], [276, 400, 10], 22); });
        await cut(T, 'Thaw', () => { lay = 0; day(282, 'cloud'); sun(.3, .5, 40); }, async () => { await go([210, 180, 200], [250, 250, 0], [262, 230, 150], [300, 180, 0], 22); await go([322, 350, 80], [306, 366, 10], [298, 384, 120], [304, 362, 10], 18); });
        await cut(T, 'Summer evening', () => { day(20, 'clear'); sun(.8, 1, 56); }, async () => { await go([330, 440, 90], [276, 400, 0], [300, 424, 60], [262, 404, 10], 26); await go([284, 418, 55], [266, 408, 8], [270, 430, 240], [262, 404, 0], 30); }); } },
      build: { run: async T => { await start(T); day(250, 'clear'); sun(.3, .5, 60); go([244, 440, 240], [218, 418, 0], null, null, 99); await T.wait(6000); T.ready(); T.chapter('A hill nobody has built on');
        let n = 0, d = 250; const site = over(125, k => { const want = Math.floor(k * 74); if (want > n) { n = want; houses(n); } for (const p of A.S.props) if (p.debug && p.status === 'construction') { p.progress += .02 + (p.id % 5) * .004; if (p.progress >= 1) { p.status = 'done'; p.progress = 1; } } const nd = 250 + Math.round(k * 420 / 6) * 6; if (nd !== d) { d = nd; const m = (d % 360) / 30 | 0; lay = m > 5 && m < 8 ? 860 : 0; day(d, m > 5 && m < 8 ? 'snow' : m === 3 || m === 8 ? 'cloud' : 'clear'); } W.syncProps(A.S); });
        await go([244, 440, 240], [218, 418, 0], [226, 432, 90], [217, 418, 5], 24); T.chapter('Slabs, frames, roofs'); await go([227, 428, 34], [219, 418, 6], [211, 430, 40], [215, 419, 6], 30); T.chapter('Through a winter'); await go([204, 414, 60], [216, 419, 4], [214, 404, 70], [218, 418, 4], 30); T.chapter('Seventy-four front doors'); await go([232, 410, 80], [217, 419, 0], [240, 436, 150], [214, 420, 0], 40); site(); finish();
        await cut(T, 'Lights in the windows', () => { lay = 860; day(200, 'snow'); sun(.91, 1, 40); }, async () => { await go([226, 430, 30], [218, 418, 6], [212, 429, 46], [216, 418, 6], 22); await go([214, 432, 90], [224, 412, 0], [204, 446, 380], [270, 400, 0], 24); }); } },
      hazard: { run: async T => { await start(T); houses(70); finish(); resort(); burn.at = fires(); const { x, y } = burn.at, dx = x - 225, dy = y - 400, L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L];
        day(18, 'firedanger'); sun(.4, .62, 60); go([244, 436, 150], [214, 418, 10], null, null, 99); await T.wait(6000); T.ready(); T.chapter('Forty degrees and a gale'); await go([244, 436, 150], [214, 418, 10], [236, 430, 60], [216, 418, 10], 16); await go([300, 440, 420], [x, y, 60], [270, 430, 380], [x, y, 60], 16);
        let stop; await cut(T, 'It starts in the scrub', () => { sun(.66, .99, 80); stop = burn(74); }, async () => { await go([x - u[1] * 60 + 40, y + u[0] * 60 + 30, 620], [x, y, 60], [x + u[1] * 50 + 20, y - u[0] * 50 + 40, 460], [x, y, 60], 26); await go([225 - u[0] * 22 - u[1] * 9, 408 - u[1] * 22 + u[0] * 9, 120], [x - u[0] * 20, y - u[1] * 20, 80], [225 - u[0] * 14, 412 - u[1] * 14, 90], [x - u[0] * 25, y - u[1] * 25, 80], 26); await go([x + 70, y + 60, 700], [x, y, 0], [x + 30, y + 80, 520], [x, y, 0], 22); });
        await cut(T, 'What it left', () => { stop(); W.showFire(null); day(24, 'smoke'); sun(.1, .3, 40); }, () => go([x + 40, y + 40, 420], [x, y, 0], [x - 20, y + 46, 300], [x - 10, y, 0], 20));
        await cut(T, 'Then the storm', () => { day(55, 'storm'); sun(.55, .75, 50); }, async () => { await go([318, 430, 130], [262, 404, 0], [292, 420, 70], [262, 404, 10], 20); await go([238, 432, 70], [216, 418, 8], [222, 434, 50], [214, 416, 8], 18); });
        await cut(T, 'Hail', () => { W.setWeather('hail'); sun(.5, .6, 20); }, () => go([276, 420, 60], [262, 408, 8], [262, 422, 44], [256, 404, 8], 15));
        await cut(T, 'Snow covers it all', () => { lay = 860; day(195, 'snow'); sun(.28, .5, 44); }, async () => { await go([x + 50, y + 30, 380], [x, y, 0], [x + 10, y + 50, 340], [x, y, 0], 20); await go([330, 440, 90], [280, 404, 0], [310, 420, 200], [240, 380, 0], 22); }); } },
    },
  });
})();
