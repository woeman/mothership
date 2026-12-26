// Glowstead. ?dev (in the lineup's query) hands out its own camera and scene. Everything grown, picked, watered and
// built below goes through the game's own rules (js/state.js), on a rich pretend save, with a clock this file can hurry.
(() => {
  // ---- the clock: the farm runs on Date.now, so a faster Date.now is a time-lapse
  const H = 36e5, real = Date.now.bind(Date), C = { t: 0, at: performance.now(), rate: 1 };
  C.t = (() => { const d = new Date(2026, 11, 30, 5, 40); return +d; /* a Wednesday in a Show week, so the Ferris wheel is up */ })();
  const now = () => C.t + (performance.now() - C.at) * C.rate;
  Date.now = () => Math.round(now());
  const rate = r => { C.t = now(); C.at = performance.now(); C.rate = r; };
  // on to the next time the clock says h o'clock (always forwards, so nothing on the farm runs backwards)
  const hour = (h, r = 1) => { const d = new Date(now()), a = +d; d.setHours(0, 0, 0, 0); let t = +d + h * H; if (t < a) t += 24 * H; C.t = t; C.at = performance.now(); C.rate = r; };

  // ---- a farm that has been going a while
  const T0 = C.t, OLD = T0 - 20 * 24 * H, all = ids => Object.fromEntries(ids.split(' ').map(k => [k, OLD]));
  const TOWN = 'stall kitchen bench gate boots icecream pump bath hall station';
  const DECOR = { galah: 'bench', southgate: 'arch', west: 'sunflowers', eastgate: 'spinners', southwest: 'scarecrow', dam: 'piano', southeast: 'hives', westgate: 'bathtub', north: 'bigthing', townsquare: 'fountain' };
  const GIANTS = 'lantern cathedral wheat discogourd aurora sherbetpea embercorn chandelier sparkbeet frontbar bluelight miragemelon torchcarrot grandorgan'.split(' ');
  const bed = c => ({ crop: c, at: T0 - 30 * 24 * H }), beds = l => Array.from({ length: 12 }, (_, i) => bed(l[i % l.length]));
  const save = young => ({ version: 1, tileLayout: 8, created: OLD, lastSim: T0, lastVisit: T0, fuel: 192, plots: [], fields: [], splits: {}, seeds: {}, crate: {}, harvests: 900, cash: 250000, seen: { installTip: true },
    town: { goodwill: 2000, delivered: 90, seq: 90, sparks: 40, picked: 9000, built: young ? {} : all(TOWN), decor: young ? {} : DECOR, handAt: T0, since: OLD,
      forest: young ? [] : Array.from({ length: 34 }, (_, i) => ({ slot: i, crop: GIANTS[i % GIANTS.length], t: OLD - 9e7 * (i % 5), got: T0 })),
      wk: young ? {} : { on: true, week: 0, guests: [], calls: {}, parcelAt: T0 } },
    areas: { open: all('creek mine lake'), built: { creek: all('punt stones fox wheel'), mine: all('lamps cage skips tearoom'), lake: all('jetty saltshed yacht light') },
      found: { creek: all('bottle thong bell other tinboat peg'), mine: all('lunch pitch stars knocking urn seam'), lake: all('oar prints fish star flag tide') }, seen: { creek: 1, mine: 1, lake: 1 }, picked: {},
      beds: { creek: beds(['billylily', 'cordialcane', 'yabbage', 'platypea']), mine: beds(['canarycap', 'coalflower', 'opalonion', 'foolstruffle']), lake: beds(['crispweed', 'flamingofig', 'seacucumber', 'othermoon']) } } });

  // ---- the camera: real 3D moves, one shot at a time. p and t are where it stands and looks; P and T where it ends up.
  let S = null, G = null, st = null, F = null, mods = null, shot = null, sway = 1, lastSim = 0;
  // a hitch never makes the camera jump, but a machine that is slow all the time still keeps to the clock
  let lag = 0; const ease = gap => { lag = lag * .8 + Math.min(9, gap) * .2; return Math.min(gap, lag > .3 ? 9 : .25); };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), soft = k => .45 * k + .55 * k * k * (3 - 2 * k);
  function rig() {
    const { camera, controls } = G, draw = S.render.bind(S); let prev = 0;
    S.render = info => {
      st = info.state; const ms = performance.now(), gap = (ms - prev) / 1000, dt = ease(gap); prev = ms;
      if (C.rate > 200 && ms - lastSim > 90) { lastSim = ms; mods.S.simulate(st, now()); }
      if (shot) { if (!TV.paused) shot.at += dt; const k = Math.min(1, shot.at / shot.s), e = soft(k), z = ms / 1000, p = mix(shot.p, shot.P, e), t = mix(shot.t, shot.T, e);
        if (S.camMode() !== 'free') S.setCamMode('free');
        controls.minDistance = .05; controls.maxDistance = 900; controls.minPolarAngle = 0; controls.maxPolarAngle = 1.75; controls.enableDamping = false;
        camera.position.set(p[0] + Math.sin(z * .7) * .03 * sway, p[1] + Math.sin(z * .53 + 2) * .025 * sway, p[2] + Math.cos(z * .61) * .03 * sway); controls.target.set(...t);
        if (k >= 1 && shot.done) { const d = shot.done; shot.done = null; d(); } }
      draw(info);
    };
  }
  const go = (p, t, P, TT, s) => new Promise(done => { shot = { p, t, P: P || p, T: TT || t, s, at: 0, done }; });
  const on = (P, TT, s) => go(shot.P, shot.T, P, TT, s); // carry on from where the last shot stopped
  const orbit = (t, r, y, a0, a1, s, y1 = y, r1 = r) => { // round a subject, as short straight pieces would look: keep the arcs small
    const at = (a, rr, yy) => [t[0] + Math.sin(a) * rr, yy, t[2] + Math.cos(a) * rr]; return go(at(a0, r, y), t, at(a1, r1, y1), t, s); };

  // ---- farm work
  const ripe = p => p && p.crop && p.growth >= mods.C[p.crop].growH - 1e-9;
  const pad = i => F.paddockTiles(i), pos = i => F.FIELD_POS[i];
  const by = (ids, f) => ids.slice().sort((a, b) => f(pos(a)) - f(pos(b)));
  const put = (i, crop, f = 1) => { const p = st.fields[i]; p.crop = crop; p.growth = mods.C[crop].growH * f; p.wetUntil = now() + 20 * H; };
  // straight bands of colour across a paddock
  const bands = (n, crops, f = 1, axis = 'z', w = 2) => { const ids = pad(n), lo = Math.min(...ids.map(i => pos(i)[axis])); ids.forEach(i => put(i, crops[Math.floor((pos(i)[axis] - lo + .1) / (1.25 * w)) % crops.length], typeof f === 'function' ? f(i) : f)); };
  const PLAN = [['lantern', 'sparkbeet', 'moonbasil', 'discogourd', 'embercorn'], ['sherbetpea', 'aurora', 'miragemelon'], ['wheat', 'torchcarrot', 'aurora', 'sparkbeet'], ['aurora', 'frostradish', 'frontbar', 'billabonglily'], ['sherbetpea', 'embercorn'], ['wheat', 'discogourd', 'wheat', 'lantern', 'staticcress'], ['lantern', 'partyline', 'moonbasil', 'carnivallily']];
  const plantAll = f => PLAN.forEach((c, n) => bands(n, c, f, n === 0 || n === 5 ? 'z' : 'x', n === 0 ? 2 : 3));
  // walk along the tiles doing one job to each, over so many seconds
  async function sweep(ids, secs, job) { const n = ids.length; let k = 0; const t0 = performance.now(); while (k < n) { const upto = Math.min(n, Math.ceil(n * (performance.now() - t0) / 1000 / secs)); for (; k < upto; k++) job(ids[k], k); await TV.wait(60); } }
  const pickIt = i => { const c = st.fields[i].crop; if (!ripe(st.fields[i])) return; mods.S.harvest(st, now(), i); S.burstTile('harvest', i, mods.C[c].glow, 12); };
  const sow = crop => i => { const c = typeof crop === 'function' ? crop(i) : crop; st.seeds[c] = 999; mods.S.plant(st, now(), i, c); S.burstTile('plant', i, '#c89060', 7); };
  const wet = i => { mods.S.water(st, now(), i); S.burstTile('water', i, '#8ad0ff', 8); };

  // ---- the chapters
  // black out, change the day or the place, start the next piece while it is still dark, then fade up on it
  const cut = async (T, title, set, body) => { let run; await T.fade(async () => { await set(); run = body(); run.catch(() => {}); await T.wait(700); }); if (title) T.chapter(title); await run; };
  const WX = k => S.setWeather(k);

  async function dawn() {
    await go([4, 60, 58], [2, 0, -4], [10, 15, 30], [4, 0, 2], 26);
    await go([1, 1.5, 18.6], [11, .9, 11], [22, 2.2, 17.5], [27, .8, 9], 20);
    await go([36, 7, 14], [20, .5, -6], [37, 11, -16], [16, 1, -9], 18);
  }
  async function harvest() {
    const ids = by(pad(0), p => p.x + p.z * .15);
    const work = (async () => { await TV.wait(1800); await sweep(ids, 30, pickIt); await TV.wait(900); await sweep(ids, 24, sow(i => ['sparkbeet', 'thunderbeet', 'noodlegrass', 'chatterbean'][Math.floor((pos(i).z - 6) / 2.6) % 4])); await sweep(by(ids, p => -p.x), 14, wet); })();
    await go([0, 3.2, 22.5], [6, .6, 11], [22, 4.2, 23.5], [21, .5, 12], 32);
    await go([31, 9, 24], [14, 0, 11], [-1, 12, 27], [8, 0, 10], 30);
    await go([28, 1.6, 12.2], [20, .7, 11.8], [6, 2.4, 13], [-2, .6, 11.6], 15); await work;
  }
  async function growing() { rate(480); await go([.5, 2.0, 18.8], [12, 1.2, 9], [-1, 4.6, 22.5], [12, 1.5, 6], 34); await go([12, 1.2, 19], [12, .8, 8], [14, 3.2, 21], [12, 1, 6], 34); rate(1); }
  async function homestead() {
    await go([16, 1.7, 6], [11.6, 2, -8], [12.4, 2.3, .6], [11.4, 2.2, -9], 18);
    await go([1, 3.6, 5.5], [11, 1.6, -9], [7, 2.6, 4.5], [11.5, 2, -9], 16);
    await go([-4.5, 2.6, -9.5], [2, 1.2, -15.5], [5.5, 2.4, -11.6], [1, 1.2, -17.5], 18);
  }
  async function roadhouse() {
    await go([-13.5, 1.9, -34.5], [-1.6, 2, -26.4], [4, 2.4, -36.5], [-1.4, 1.9, -26.4], 20);
    await go([-11, 7, -30], [-20, 1.5, -52], [-18.8, 3.0, -44], [-20.4, 2.4, -70], 22);
    await go([-19, 2.2, -58], [-31, 3, -68], [-18.6, 3.2, -72], [-14, 2.6, -82], 18);
  }
  async function glow() {
    await go([-16, 1.1, 1], [-22, .8, -5], [-17.2, 1.5, -13], [-24, .8, -12], 22);
    await go([34.5, 3, 2], [26, .9, -5], [35, 5, -14], [25, .8, -9], 20);
    await go([-26, 2.6, 3], [-31.8, 1.7, -3.2], [-37, 2.3, 2.6], [-31.8, 1.7, -3.2], 18);
  }
  async function forest() {
    await go([29, 3.5, -14], [46, 3, -3], [33, 7, -17], [51, 3, 0], 24);
    await go([61, 9, 15], [50, 3, 0], [44, 13, 17], [51, 2.5, -2], 20);
  }
  async function rows() { // low along the lanes, between the crops
    await go([-17, 1.3, 2.5], [-18.5, 1, -8], [-17, 1.7, -17], [-19, 1, -27], 24);
    await go([20.5, 1.2, 3], [25, .9, -6], [20.8, 2.2, -18], [27, .8, -24], 22);
    await go([24, 1, 18.6], [16, .8, 10], [2, 1.6, 18.8], [-4, .7, 10], 20);
  }
  async function show() { // the Show ground, across the road
    await go([-47.5, 2.1, -26.5], [-45.5, 3.4, -42], [-52, 3.4, -28], [-46.5, 3.8, -42], 22);
    await go([-54, 6, -30], [-46, 3, -42], [-49, 9.5, -25], [-45, 2.5, -43], 20);
  }
  async function farewell() { rate(620); await go([2, 5, 27], [2, 3, 4], [2, 34, 48], [2, 0, -6], 52); rate(1); }

  // a place further out: [camera, target] pairs of the place's own cameras, each turned into a slow move
  const PLACES = {
    creek: [[[2.4, 6.6, 15.4], [.9, .6, -3.4]], [[-4.2, 3.4, 11.4], [3.6, .5, 1.6]], [[3.4, 3.6, 2.4], [-4.6, .3, -6.4]], [[1, 4.4, .5], [-3.4, 1.8, -14.5]]],
    mine: [[[1.6, 5, 12.2], [0, 2.3, -5]], [[-1.2, 4.6, 3.6], [0, 2.2, -7.2]], [[2.4, 3.2, 4.4], [-6.6, 1.9, -3.4]], [[-1.6, 3.3, 8.2], [7.2, 1.3, 1.9]]],
    lake: [[[2.2, 5.6, 14.6], [.2, 2.3, -6]], [[1.6, 2.6, 2.8], [-7.6, 1.4, -6.4]], [[2.6, 3.4, 6.6], [9.4, 1.4, -5.6]], [[-4.6, 1.6, 2.4], [1.2, 5.2, -21]]],
  };
  async function look(id, k, secs) { const [p, t] = PLACES[id][k], d = p.map((v, i) => v - t[i]), jetty = id === 'lake' && k === 2, a = jetty ? .06 : k % 2 ? .16 : -.16, turn = (b, f) => [t[0] + (d[0] * Math.cos(b) + d[2] * Math.sin(b)) * f, t[1] + d[1] * (f * .9 + .06), t[2] + (d[2] * Math.cos(b) - d[0] * Math.sin(b)) * f]; await go(turn(-a, 1), t, turn(a, jetty ? .92 : .74), t, secs); }
  const tour3 = async (id, ks, secs) => { for (const k of ks) await look(id, k, secs); };
  const visit = async id => { await S.visit(id, st); S.setCamMode('free'); };

  const ODD = [['aurora', 'Green lights', 22.2], ['stars', 'Small stars, falling softly', 21], ['encore', 'A second sunset', 18.6], ['fluff', 'Warm snow', 17.4], ['rain', 'Rain. Stand in it', 15], ['static', 'Static', 20.2], ['storm', 'Red dust', 16.5], ['floss', 'Fairy floss', 18.1], ['frogs', 'Light frogs', 10], ['mirage', 'Two of everything', 19]];
  const VIEWS = [
    s => go([1.5, 1.7, 19.6], [8, 3, 2], [15, 2.4, 21], [9, 3, 0], s), s => go([4, 15, 31], [2, 2.5, 4], [14, 11, 27], [4, 2.5, 0], s), s => go([-40, 5, 0], [-20, 3, -8], [-36, 8, 8], [-14, 2.6, -8], s),
    s => go([16.8, 1.9, 4.6], [11, 3, -9], [14, 2.8, 3], [11.2, 3, -10], s), s => go([-12.5, 3, -29.5], [-20, 3, -56], [-19, 2.4, -40], [-20.4, 3, -70], s), s => go([30, 6, -15], [48, 3, -2], [33, 8, -17], [52, 3, 0], s),
    s => go([44, 13, -16], [22, 2, -9], [39, 8, -4], [20, 2.6, -8], s), s => go([6, 14, -53], [0, 2.5, -28], [-6, 8, -47], [2, 3, -20], s)];

  TV.adapter({
    store: { 'glowstead-save-v1': save(TV.style === 'grow'), 'glowstead-hint-plant': '1' },
    css: 'body>*:not(#scene){display:none!important}#scene{position:fixed!important;inset:0;opacity:1!important}',
    start: async T => {
      const url = f => new URL('js/' + f, document.baseURI).href;
      G = await T.until(() => window.__glowScene && window.__glowCam, 60000); if (!G) throw Error('the farm never loaded'); S = window.__glowScene;
      const [s, f, c, t] = await Promise.all(['state.js', 'farmland.js', 'crops.js', 'town.js'].map(x => import(url(x)))); mods = { S: s, C: c.CROPS, W: t }; F = f; rig();
      if (!await T.until(() => st, 60000)) throw Error('the farm never drew');
      WX('fair');
    },
    styles: {
      // The grand tour: one day on a farm in full growth, then the night
      tour: { run: async T => {
        plantAll(1); hour(5.75, 130); go([4, 60, 58], [2, 0, -4], null, null, 99); await T.wait(6500); T.ready();
        // ?from=5 starts at that chapter, for checking the later ones without the wait
        const from = +new URLSearchParams(location.search).get('from') || 0, L = [
          ['First light', null, dawn], ['Bringing it in', () => hour(8.6, 20), harvest], ['Nine hours in a minute', () => hour(9.2), growing],
          ['Tea time', () => { hour(17.7, 60); WX('clear'); plantAll(1); }, homestead], ['Things don’t stop growing here', () => hour(17.9, 60), forest], ['Among the rows', () => hour(18.4, 40), rows],
          ['The Galah Roadhouse', () => hour(19.3, 40), roadhouse], ['Show week', () => hour(19.9, 20), show], ['Then it glows', () => hour(20.6, 10), glow], ['All night, and round again', () => hour(23.5), farewell]];
        for (const [title, set, run] of L.slice(from)) { if (set) await cut(T, title, set, run); else { T.chapter(title); await run(); } }
      } },
      // One day of odd weather after another
      weather: { run: async T => {
        plantAll(1); let first = true;
        for (let i = 0; i < ODD.length; i++) { const [k, title, h] = ODD[i], set = () => { WX(k); hour(h, 25); }, a = VIEWS[i % VIEWS.length], b = VIEWS[(i * 3 + 2) % VIEWS.length];
          if (first) { set(); go([1.5, 1.7, 19.6], [8, 3, 2], null, null, 99); await T.wait(6500); T.ready(); T.chapter(title); first = false; await a(17); await b(17); } else await cut(T, title, set, async () => { await a(17); await b(17); }); }
      } },
      // The creek, the mine and the salt lake
      out: { run: async T => {
        hour(8.5, 40); await visit('creek'); WX('fair'); go(PLACES.creek[0][0], PLACES.creek[0][1], null, null, 99); await T.wait(5000); T.ready();
        T.chapter('Long Drink Creek'); await tour3('creek', [0, 1, 2, 3], 17);
        await cut(T, 'The creek after dark', () => { hour(20.2, 20); WX('clear'); }, () => tour3('creek', [1, 3], 17));
        await cut(T, 'The Second Thought Mine', () => visit('mine'), () => tour3('mine', [0, 2, 1, 3], 18));
        await cut(T, 'Lake Perhaps', async () => { await visit('lake'); hour(17.8, 90); }, () => tour3('lake', [0, 2, 1], 18));
        await cut(T, 'The salt keeps the stars', () => hour(21.5, 10), () => tour3('lake', [3, 0], 22));
      } },
      // Bare ground to a town with its lights on
      grow: { run: async T => {
        hour(6.2, 60); go([3, 34, 40], [2, 0, -4], null, null, 99); await T.wait(6000); T.ready(); T.chapter('One empty farm');
        const build = id => { st.town.built[id] = now(); S.burstPlace('site', id, '#ffd890'); };
        await go([3, 40, 44], [2, 0, -6], [-4, 13, 27], [2, 0, 6], 12);
        const w = (async () => { for (const n of [0, 1]) await sweep(by(pad(n), p => p.x), 12, sow(n ? 'sherbetpea' : i => PLAN[0][Math.floor((pos(i).z - 6) / 2.6) % 5])); for (const n of [0, 1]) await sweep(by(pad(n), p => -p.x), 6, wet); })();
        await go([-24, 6, 23], [-10, 0, 11], [16, 8, 25], [12, 0, 11], 36); await w;
        T.chapter('Days go by'); rate(H / 1000 * 3); const w2 = (async () => { for (const n of [2, 3, 6, 4, 5]) { await sweep(by(pad(n), p => p.z), 6, sow(i => PLAN[n][Math.floor(pos(i).x / 3.75 + 40) % PLAN[n].length])); await sweep(pad(n), 1.5, wet); } })();
        await go([44, 24, 26], [6, 0, -6], [-6, 34, 42], [2, 0, -8], 40); await w2; rate(1);
        await cut(T, 'A town turns up', () => hour(9.5, 260), async () => {
        const w3 = (async () => { await T.wait(1500); await sweep('stall boots icecream pump bench hall bath station kitchen gate'.split(' '), 48, build); })();
        await go([-12, 9, -28], [-20, 1, -46], [-5, 8, -39], [-20, 1.4, -56], 26); await go([-4, 9, -62], [-24, 1.5, -62], [-22, 12, -44], [-16, 1, -78], 28); await w3; });
        await cut(T, 'Something for every corner', () => { hour(16.4, 200); for (const k in DECOR) st.town.decor[k] = DECOR[k]; st.town.forest = Array.from({ length: 30 }, (_, i) => ({ slot: i, crop: GIANTS[i % GIANTS.length], t: now() - (i % 4) * 24 * H, got: now() })); },
          async () => { rate(H / 1000 * 4); await go([31, 6, -13], [50, 2, -2], [34, 11, -17], [51, 3, -1], 30); rate(1); });
        await cut(T, 'First harvest, lights on', () => { plantAll(1); hour(18.6, 220); }, async () => { const ids = by(pad(0), p => p.x);
        const w4 = (async () => { await T.wait(3000); await sweep(ids, 22, pickIt); })(); await go([.5, 3, 22], [6, .8, 11], [20, 6, 25], [12, 0, 6], 26); await w4;
        await go([2, 8, 30], [2, 2, 4], [2, 36, 46], [2, 0, -10], 26); });
      } },
    },
  });
})();
