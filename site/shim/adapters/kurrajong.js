// Kurrajong Downs. A new farm, run month by month with the game's own rules and its own month time-lapse, seen by a roaming camera.
(() => {
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), soft = k => .45 * k + .55 * k * k * (3 - 2 * k);
  let lag = 0; const ease = gap => { lag = lag * .8 + Math.min(9, gap) * .2; return Math.min(gap, lag > .3 ? 9 : .25); }; // no jumps after a hitch, but slow machines keep to the clock
  let W = null, g = null, shot = null, prev = 0;
  const go = (p, t, P, Q, s) => new Promise(done => { shot = { p, t, P: P || p, T: Q || t, s, at: 0, done }; });
  function rig() { const ctl = W.controls, c = W.camera, V = c.position.clone(); W.observe = true;
    ctl.update = () => { const ms = performance.now(), gap = Math.min(9, (ms - prev) / 1000), dt = ease(gap); prev = ms; if (lag > .3 && W.anim && !TV.paused) W.anim.t += Math.max(0, gap - .25); W.focusAnim = null; W.flyAnim = null; W.orbit = false;
      if (shot) { if (!TV.paused) shot.at += dt; const k = Math.min(1, shot.at / shot.s), e = soft(k); c.position.set(...mix(shot.p, shot.P, e)); ctl.target.set(...mix(shot.t, shot.T, e)); if (k >= 1 && shot.done) { const d = shot.done; shot.done = null; d(); } }
      c.up.set(0, 1, 0); c.lookAt(ctl.target); }; }
  // what to put where: the best margin on offer, as a careful farmer would
  function orders() { const S = g.S; for (const p of g.active()) { if (p.crop || p.order || p.use === 'pasture') continue; let best = null, bv = 40; for (const c of ['wheat', 'barley', 'canola', 'sorghum']) { if (!g.canSow(c)) continue; const same = S.paddocks.filter(q => (q.crop && q.crop.type === c) || (q.order && q.order.crop === c)).length; const v = g.gm(p, c, 60) - same * 130; if (v > bv) { bv = v; best = c; } } if (best) g.orderSow(p.id, best, 60, 'none'); }
    for (const c of ['wheat', 'barley', 'canola', 'sorghum']) if (S.silo[c].t > 5 && g.basis(c) === 0) g.sellGrain(c, S.silo[c].t); if (S.cash < 200000) { g.post('Family loan', [['cash', 600000], ['retained', -600000]], 'fin:equity'); } }
  const CH = { fire: 0, flood: 0, injury: 0, drift: 0, outlook: 0, annual: 1, kelly: 0 };
  // one month: orders, the game's month, its time-lapse stretched to secs, then the letters answered quietly
  const month = secs => new Promise(done => { orders(); const R = g.advance(), jobs = R.jobs.harvest.length + R.jobs.sow.length; W.playMonth(R, g, () => { try { for (let n = 0; g.S.ins.queue.length && n < 9; n++) g.settleClaim(g.S.ins.queue[0].id, true); } catch (e) {} for (const id of R.events) { try { g.resolveEvent(id, CH[id] ?? 1); } catch (e) { try { g.resolveEvent(id, 0); } catch (x) {} } } g.S.over = null; window.__season(false); done(R); }); if (W.anim) { W.anim.dur = jobs ? 12 + jobs * 9 : secs; W.anim.tod0 = 16.2; } /* so the machines work by daylight */ month.jobs = R.jobs; });
  const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const COS = 'bales kelpie mural jacaranda arch garden lights chooks swing vegies'.split(' ');
  async function start(T, pretty = true) {
    await T.until(() => window.__game && window.__world && window.__season, 90000); W = window.__world; if (!W) throw Error('the farm never loaded');
    for (let i = 0; i < 20 && document.body.classList.contains('in-game') === false; i++) { T.$('#newBtn').click(); await T.wait(500); const b = T.$('[data-start]'); if (b) b.click(); await T.wait(900); }
    g = window.__game(); if (pretty) { COS.forEach(k => { g.S.cos.active[k] = true; g.S.cos.owned[k] = true; }); W.sync(g); } W.hold = false; rig(); W.flyAnim = null;
  }
  const sky = k => Object.assign(W.atmos, k); // the smoke, water or dust already there when the picture fades up
  // over the paddock being worked, close enough to see the machine, drifting with the job
  const paddock = (j, n, secs) => { const c = W.pads[j.id].center, a = [2.4, -2.5, .7, -.8][n % 4], at = (b, r, y) => [c.x + Math.sin(b) * r, c.y + y, c.z + Math.cos(b) * r]; return go(at(a, 98, 40), [c.x, c.y, c.z], at(a + .3, 82, 30), [c.x, c.y + 1, c.z], secs + 2); };
  const clean = () => { W.setScene(null); W.holdTime = false; };
  const cut = async (T, title, set, body) => { let run; await T.fade(async () => { await set(); run = body(); run.catch(() => {}); await T.wait(900); }); if (title) T.chapter(title); await run; };
  // let the hours run while a shot plays
  const sun = (from, to, secs) => { W.holdTime = true; const t0 = performance.now(), id = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 1000 / secs); if (!W.anim) W.setTime(from + (to - from) * k); if (k >= 1) clearInterval(id); }, 90); W.setTime(from); };

  const VIEW = [
    s => go([330, 120, 360], [0, 0, 0], [150, 70, 330], [0, 0, 20], s), s => go([-280, 38, 120], [-110, 0, 10], [-230, 26, 210], [-90, 0, 90], s), s => go([78, 18, -56], [30, 6, 6], [104, 22, 36], [20, 4, 6], s),
    s => go([-150, 14, 250], [-190, 0, 150], [-90, 24, 262], [-120, 0, 120], s), s => go([210, 34, -190], [120, 0, -60], [232, 26, 60], [110, 0, 20], s), s => go([-60, 18, -230], [-120, 0, -110], [40, 26, -240], [10, 0, -110], s), s => go([-40, 20, 70], [-8, 4, 10], [26, 18, 74], [-4, 4, 6], s)];

  TV.adapter({
    store: { 'kurrajong-quality': new URLSearchParams(location.search).get('low') ? 'low' : 'high', 'kurrajong-sound': 'off', 'kurrajong-cinematic': 'restrained' },
    css: '.ui,#labels,#modal,#encounter,#moment,#coach,#spot,#toasts,#caption,#observe,#shotTitle,#title,#loading,.t-sheet,[class*=sheet],#ozRadio,#ozGoal,.kitchen-note,#navPad,.oz-nav,[class*=nav]{display:none!important}#scene{position:fixed!important;inset:0}',
    styles: {
      season: { run: async T => { await start(T); sun(12.5, 16.2, 24); go([330, 90, 360], [0, 0, 0], null, null, 99); await T.wait(5000); T.ready(); T.chapter('Kurrajong Downs, autumn'); await go([330, 120, 360], [0, 0, 0], [-120, 46, 240], [-60, 0, 60], 24);
        let said = {};
        for (let i = 0; i < 13; i++) { const m = g.moy(), p = month(13), J = month.jobs, view = VIEW[i % VIEW.length](24); if (!said[NAMES[m]] && (J.sow.length || J.harvest.length || i % 3 === 0)) T.chapter(J.harvest.length ? `${NAMES[m]}. Harvest` : J.sow.length ? `${NAMES[m]}. Sowing` : NAMES[m]); said[NAMES[m]] = 1;
          let field = false; if (J.sow.length + J.harvest.length && W.anim) { const A = W.anim, all = A.jobs.slice(), each = A.dur * .56 / all.length; await T.until(() => W.anim !== A || A.t / A.dur > .3, 40000); if (W.anim === A) { field = true; let n = 0; for (const j of all) { if (W.anim !== A) break; paddock(j, i + n++, each); await T.until(() => W.anim !== A || A.t / A.dur > .32 + .56 * n / all.length, 40000); } } }
          await p; if (field) { const c = W.camera.position, t = W.controls.target; const a = [c.x, c.y, c.z], b = [t.x, t.y, t.z]; go(a, b, [a[0] * 1.15, a[1] + 34, a[2] * 1.15], [b[0] * .6, 0, b[2] * .6], 8); await T.wait(7000); } else await T.wait(3500); }
        await cut(T, 'The Milky Way over the farm', () => { clean(); sun(19.2, 23.5, 26); }, () => go([160, 40, 220], [0, 30, 0], [120, 18, 180], [-40, 60, -40], 26)); } },
      hard: { run: async T => { await start(T); for (let i = 0; i < 9; i++) { orders(); const R = g.advance(); for (const id of R.events) try { g.resolveEvent(id, CH[id] ?? 1); } catch (e) {} } window.__season(true); g.S.mods.drought = g.S.t + 6; W.syncAtmos && W.syncAtmos(g.S);
        const dry = k => { W.setAridity(1, true); W.setWeather({ dust: 0, storm: 0, heat: 1, wind: .6, ...k }, true); W.setConditions({ rain: 0, frost: 0, ...k }); };
        dry({}); sun(12, 16, 30); go([-280, 38, 120], [-110, 0, 10], null, null, 99); await T.wait(5000); T.ready(); T.chapter('No rain since winter'); await VIEW[1](18); await VIEW[5](16);
        await cut(T, 'The dust comes in', () => { dry({ heat: 0 }); W.setWeather({ dust: 1, storm: 0, heat: 0, wind: 1 }, true); sky({ dust: 1.6 }); sun(15.5, 17.4, 34); }, async () => { await go([40, 16, 200], [-120, 40, -60], [70, 12, 150], [-160, 34, -100], 22); await go([-70, 10, 70], [-8, 6, 8], [-30, 8, 58], [-6, 5, 6], 16); });
        await cut(T, 'Dry lightning', () => { W.setWeather({ dust: 0, storm: 1, heat: 0, wind: .9 }, true); W.setConditions({ rain: 0, frost: 0 }); sun(18.4, 20.4, 30); }, async () => { await go([120, 10, 300], [0, 50, -200], [60, 14, 260], [-20, 46, -200], 18); await VIEW[6](14); });
        await cut(T, 'Fire on the ridge', () => { W.setWeather({ dust: 0, storm: 0, heat: 1, wind: 1 }, true); W.setScene('fire'); sky({ fire: 1, dust: .4 }); sun(17.4, 20.6, 52); }, async () => { await T.wait(400); await go([-90, 60, -60], [-290, 50, -330], [-170, 46, -170], [-290, 40, -330], 26); await go([-20, 26, 40], [-230, 50, -280], [-90, 22, -20], [-250, 46, -300], 26); });
        await cut(T, 'Then the creek breaks its banks', () => { W.setWeather({ dust: 0, storm: 1, heat: 0, wind: .8 }, true); W.setAridity(.1, true); W.setConditions({ rain: .8, frost: 0 }); W.setScene('flood'); sky({ flood: 1, fire: 0, dust: 0 }); sun(16.4, 18.3, 44); }, async () => { await go([-30, 46, 120], [-140, 0, 10], [-90, 26, 170], [-180, 0, 60], 24); await go([-230, 16, 230], [-170, 0, 110], [-150, 12, 250], [-150, 0, 120], 20); });
        await cut(T, 'And it all comes back green', () => { clean(); g.S.mods.drought = 0; g.S.climate.rain = g.S.climate.rain.map(() => 120); window.__season(true); W.setWeather({ dust: 0, storm: 0, heat: 0, wind: .4 }, true); W.setConditions({ rain: 0, frost: 0 }); W.setSeason('Spring', 1, 0, .3, 9); sun(6.3, 10, 44); }, async () => { await VIEW[3](20); await VIEW[0](24); }); } },
      day: { run: async T => { await start(T); for (let i = 0; i < 6; i++) { orders(); const R = g.advance(); for (const id of R.events) try { g.resolveEvent(id, CH[id] ?? 1); } catch (e) {} } window.__season(true); W.setSeason('Spring', .9, 0, .35, 8); W.setAridity(.3, true); W.setConditions({ rain: 0, frost: .5 });
        sun(5.7, 8.2, 44); go([-260, 26, 280], [40, 10, -60], null, null, 99); await T.wait(5000); T.ready(); T.chapter('First light over the valley'); await go([-260, 26, 280], [40, 10, -60], [-190, 18, 240], [30, 6, -40], 22); await go([-196, 9, -30], [-110, 2, 20], [-130, 7, 74], [-70, 2, 30], 18);
        await cut(T, 'The flock on Top Hill', () => sun(8.5, 11, 36), async () => { await go([-60, 18, -230], [-120, 0, -110], [-130, 8, -190], [-124, 1, -110], 18); await go([-70, 7, -120], [-130, 1, -110], [-90, 6, -70], [-150, 1, -100], 16); });
        await cut(T, 'Homestead', () => sun(13, 15.4, 54), async () => { await go([-46, 10, 62], [-8, 4, 10], [22, 8, 56], [-6, 4, 8], 20); await go([-34, 6, 44], [-6, 3, 6], [-12, 5, 40], [-4, 3, 4], 18); await go([78, 16, -48], [30, 6, 6], [70, 9, 30], [28, 6, 4], 16); });
        await cut(T, 'River red gums', () => sun(16, 17.9, 38), async () => { await go([-150, 14, 250], [-190, 0, 150], [-170, 9, 190], [-200, 3, 90], 18); await go([260, 30, -140], [-60, 8, 80], [200, 18, -60], [-60, 10, 60], 20); });
        await cut(T, 'Lights on, then stars', () => { W.setConditions({ rain: 0, frost: 0 }); sun(18, 23.4, 48); }, async () => { await go([30, 9, 66], [-8, 4, 8], [-34, 7, 52], [-6, 4, 6], 22); await go([44, 10, 70], [-6, 12, 0], [70, 16, 104], [-14, 34, -20], 26); }); } },
    },
  });
})();
