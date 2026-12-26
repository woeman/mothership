// Field Notes (Wollongong campus): a person on a walk. The game saves where it stands when the page is hidden, so sending it
// that event is a harmless way to ask "where am I?"; the walk is then steered with the game's own mouse look and W A S D.
// The routes were planned against the game's own map of walls, water and trees.
(() => {
  const cap = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (i) { try { cap.call(this, i); } catch (e) {} };
  const WAY = {
    ponds: [[1445,905],[1431,891.1],[1417,882.8],[1403,880],[1395,880],[1383,864.2],[1369,860.2],[1355,862.2],[1341,867.8],[1330,868],[1317.4,854],[1313.2,850.2],[1298,840],[1291.5,826],[1291,812],[1291,798],[1290,790],[1276,783.2],[1262,783],[1248,790.2],[1234,795.4],[1226,800],[1223.7,814],[1221.5,828],[1221.5,842],[1222,850],[1236,856],[1250,863.5],[1258.5,867.8],[1264.6,871.3],[1276,872],[1290,872]],
    creek: [[1346,500],[1332,498.2],[1318,497],[1304,497.9],[1290,500],[1282.5,514],[1277.8,528],[1272,535],[1258,536.5],[1246.5,535.6],[1242,533],[1229.5,524.5],[1225,520],[1211,530.8],[1201.4,541.9],[1198.9,546.9],[1193.5,558],[1189.7,571.1],[1185,575],[1195,582],[1199.2,586.6],[1192.9,601.5],[1188.4,602.8],[1177,603.9],[1163,604],[1149,604.8],[1135,606],[1125,605],[1114.4,593],[1112,588],[1107.5,581.4],[1096.5,574.6],[1093.8,586],[1093,600],[1079,604],[1065,604],[1051,604],[1040,600],[1026,600.7],[1012,598.2],[998,597],[985,590],[971,584],[964.3,577.4],[965.8,573],[964.2,568.3],[956,566],[942,566],[928,566],[914,566],[900,560],[886,564.8],[872,575],[872,589],[872,600]],
    lawn: [[1153,632],[1141,618.3],[1127,610.8],[1114.1,603.2],[1100,615],[1095.7,602.5],[1093,598],[1093.2,584],[1093,570],[1079,558.2],[1065.5,551.3],[1060,548],[1046,539.2],[1034,535],[1036.6,523.5],[1040,520],[1026,531.8],[1012,538.7],[1004,541],[990,544.5],[978.5,545],[966.3,556.5],[966,572],[962.9,589],[960,600]],
    garden: [[955,760],[941,769.9],[927,774],[913,782],[905,790],[891,802],[877.5,811.8],[872,815],[860.1,824],[857,828],[859,842],[863.1,849],[865.8,862.5],[866,868],[852,875],[840,875],[826,872.3],[812,870],[798,870],[784,870],[770,862],[756,865.4],[742,870],[735,870],[722,862.6],[708,859.5],[695,850],[690,845],[690,831],[690,817],[690,804.5],[690,800],[704,788.4],[718,786.1],[725,785],[739,791.2],[752,796.9],[757,800]] };
  const KEY = 'FieldNotes.Wollongong.Campus.Release2', norm = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k);
  const head = (x, z, u, v) => Math.atan2(u - x, z - v); // the game's yaw: 0 is north, turning clockwise
  // ---- light. The game keeps one sun direction for sky, shadows and water, so moving that one vector moves them all.
  const LIGHT = {
    gold: { sun: [-0.84, 0.25, 0.3], col: 0xffb469, si: 3.0, hs: 0xd9d6f0, hg: 0xe8a878, hi: 1.0, fog: 0xe9c49c, fd: 0.0042, ridge: [1.12, 0.86, 0.8], sky: ['1.,.76,.52', '.21,.38,.66', '.62,.34,.12', '5.', '.74,.6,.66', '1.,.84,.66'] },
    mist: { sun: [0.8, 0.2, -0.3], col: 0xffd9a8, si: 2.5, hs: 0xdfe8f4, hg: 0xd8c0a0, hi: 1.15, fog: 0xe6dccd, fd: 0.0088, ridge: [1.25, 1.2, 1.15], sky: ['.95,.88,.79', '.50,.65,.80', '.5,.3,.12', '4.', '.80,.80,.84', '1.,.93,.82'] },
    dusk: { sun: [-0.88, 0.1, 0.12], col: 0xff8f66, si: 1.7, hs: 0x9fa6e6, hg: 0x8a6480, hi: 1.2, fog: 0xa88a9e, fd: 0.0050, ridge: [0.62, 0.5, 0.66], sky: ['1.,.58,.42', '.09,.13,.36', '.7,.26,.14', '4.', '.34,.28,.46', '1.,.6,.54'] },
  };
  const skim = TV.Q.get('skim'); let scene = null, cam = null, light = null;
  const relight = () => {
    if (!scene || !light) return; const L = light, n = Math.hypot(...L.sun);
    scene.traverse(o => { const m = o.material, u = m && m.uniforms;
      if (u && u.sun && !m.tv) { m.tv = true; u.sun.value.set(L.sun[0] / n, L.sun[1] / n, L.sun[2] / n); const s = L.sky, f = (a, b) => { m.fragmentShader = m.fragmentShader.replace(a, b); };
        f('vec3(.82,.89,.88)', `vec3(${s[0]})`); f('vec3(.105,.35,.69)', `vec3(${s[1]})`); f('vec3(.38,.25,.12)*pow(f,9.)', `vec3(${s[2]})*pow(f,${s[3]})`); f('vec3(.74,.78,.86)', `vec3(${s[4]})`); f('vec3(1.,.986,.905)', `vec3(${s[5]})`); m.needsUpdate = true; relight.dir = u.sun.value; }
      if (o.isDirectionalLight) { o.color.set(L.col); o.intensity = L.si; relight.sun = o; } if (o.isHemisphereLight) { o.color.set(L.hs); o.groundColor.set(L.hg); o.intensity = L.hi; }
      if (o.isMesh && m && m.isMeshBasicMaterial && m.fog === false && m.vertexColors) m.color.setRGB(...L.ridge); });
    scene.fog.color.set(L.fog); scene.fog.density = L.fd; light = null; relight.fresh = true;
  };
  const wrap = Orig => function (o) {
    const r = new Orig(o), draw = r.render;
    r.render = function (s, c) {
      if (s.fog) scene = s; if (s.fog && !cam && c.fov === 68) { cam = c; }
      if (light) relight();
      if (relight.fresh && relight.sun && relight.dir) { relight.fresh = false; const u = relight.sun; u.position.copy(relight.dir).multiplyScalar(260).add(u.target.position); r.shadowMap.needsUpdate = true; }
      if (skim && performance.now() % 6000 > 1500) return; return draw.call(r, s, c);
    }; return r;
  };
  let three; Object.defineProperty(window, 'THREE', { configurable: true, get: () => three, set(v) { three = v; let R; Object.defineProperty(v, 'WebGLRenderer', { configurable: true, enumerable: true, get: () => R, set(x) { R = wrap(x); } }); } });
  // ---- where am I?
  const where = () => { dispatchEvent(new Event('pagehide')); try { return JSON.parse(TV.store.getItem(KEY)); } catch (e) { return null; } };
  const mouse = { x: 400, y: 300 };
  const grab = () => TV.ptr('pointerdown', mouse.x, mouse.y, TV.$('#game'));
  // walk a route. stops: [near x, near z, look x, look z, seconds, pitch]; glances happen without stopping
  const walk = async (T, pts, o = {}) => {
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1], at = s => { s = clamp(s, 0, total); let i = 1; while (i < len.length - 1 && len[i] < s) i++; const k = (s - len[i - 1]) / (len[i] - len[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
    const stops = (o.stops || []).map(q => { let b = 0, bd = 1e9; for (let s = 0; s <= total; s += 1) { const p = at(s), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; b = s; } } return { s: b, q }; }).sort((a, b) => a.s - b.s);
    let s = 0, w = 0, wp = 0, last = performance.now(), t = 0, stuck = 0, px = 0, pz = 0, halt = 0, haltAt = null, glance = null, nextGlance = 6, tick = 0, aside = 0, still = 0; grab();
    if (o.run) TV.down('ShiftLeft');
    const send = new Set(), keys = want => { for (const k of ['KeyW', 'KeyA', 'KeyD']) { if (want.includes(k)) TV.down(k); else TV.up(k); } };
    while (s < total - 2.5) {
      await new Promise(r => requestAnimationFrame(r)); const now = performance.now(), dt = Math.min(0.095, (now - last) / 1000); last = now; if (T.paused) { TV.letGo(); continue; } if (o.run) TV.down('ShiftLeft');
      const me = where(); if (!me) continue; t += dt; tick += dt; if (tick > 3) { tick = 0; grab(); for (const k of ['KeyW', 'KeyA', 'KeyD']) if (send.has(k)) TV.keyEv('keydown', k); }
      { let bs = s, bd = 1e9; for (let u = s; u <= Math.min(total, s + 9); u += 0.5) { const a = at(u), d = Math.hypot(a[0] - me.x, a[1] - me.z) - (u - s) * 0.12; if (d < bd) { bd = d; bs = u; } } if (bs > s + 0.2) { s = bs; still = 0; } else if (halt <= 0) { still += dt; if (still > 2.5) { s += 3; still = 0; } } }
      const p = at(s + (o.run ? 9 : 6)), way = head(me.x, me.z, p[0], p[1]), far = at(s + (o.run ? 22 : 15)), eyes = head(me.x, me.z, far[0], far[1]);
      let look = way + clamp(norm(eyes - way), -0.7, 0.7) * 0.6 + Math.sin(t * 0.31) * 0.05 + Math.sin(t * 0.83 + 1) * 0.025, pitch = -0.045 + Math.sin(t * 0.23) * 0.035 + Math.sin(t * 0.57) * 0.015, go = true;
      if (halt > 0) { halt -= dt; go = false; const q = haltAt.q, k = haltAt.span ? 1 - halt / haltAt.span : 0; look = head(me.x, me.z, q[2], q[3]) + (k - 0.5) * 0.3; pitch = q[5] ?? -0.06; if (halt < 1.1) look = eyes; }
      else if (stops.length && s >= stops[0].s - 0.5) { haltAt = stops.shift(); haltAt.span = halt = haltAt.q[4]; }
      else if (o.see && (glance || t > nextGlance)) {
        if (!glance) { const c = o.see.map(q => ({ q, d: Math.hypot(q[0] - me.x, q[1] - me.z), a: norm(head(me.x, me.z, q[0], q[1]) - way) })).filter(c => c.d < 60 && c.d > 9 && Math.abs(c.a) > 0.25 && Math.abs(c.a) < 1.25); if (c.length) glance = { ...T.pick(c), left: T.rnd(2.2, 3.8) }; else nextGlance = t + 2; }
        if (glance) { glance.left -= dt; const a = norm(head(me.x, me.z, glance.q[0], glance.q[1]) - way); if (glance.left < 0 || Math.abs(a) > 1.3) { glance = null; nextGlance = t + T.rnd(7, 13); } else { look = way + a; pitch = glance.q[2] ?? pitch; } }
      }
      // eased turning, like a wrist and not a motor
      const a = norm(look - me.yaw), K = halt > 0 || glance ? 2.4 : 4.2; w += (K * a - 2 * Math.sqrt(K) * w) * dt; w = clamp(w, -1.15, 1.15); const ap = pitch - me.pitch; wp += (3 * ap - 3.4 * wp) * dt;
      mouse.x += w * dt / 0.004; mouse.y -= wp * dt / 0.004; TV.ptr('pointermove', mouse.x, mouse.y, TV.$('#game'));
      // feet follow the path whatever the eyes do
      const moved = Math.hypot(me.x - px, me.z - pz); px = me.x; pz = me.z; stuck = go && moved < 0.25 * 3.4 * dt ? stuck + dt : Math.max(0, stuck - dt * 2); if (stuck > 0.7) { aside = 0.9; stuck = 0; walk.side = -(walk.side || 1); s += 1.2; }
      let rel = norm(way - me.yaw); if (aside > 0) { aside -= dt; rel += 0.95 * walk.side; }
      const want = !go || (Math.abs(rel) > 1.9 && !aside) ? [] : Math.abs(rel) < 0.39 ? ['KeyW'] : Math.abs(rel) < 1.18 ? ['KeyW', rel > 0 ? 'KeyD' : 'KeyA'] : [rel > 0 ? 'KeyD' : 'KeyA']; keys(want); send.clear(); want.forEach(k => send.add(k));
    }
    TV.letGo();
  };
  const ready = async (T, l) => { light = l && { ...LIGHT[l] }; await T.until(() => T.$('#load') && T.$('#load').hidden && scene, 60000); T.$('#game').focus(); await T.wait(700); T.ready(); };
  const from = (way, o = {}) => ({ stage: 5, book: 2, theme: 'pond', ending: 'bird', third: !!o.third, x: way[0][0], z: way[0][1], yaw: head(way[0][0], way[0][1], way[3][0], way[3][1]), pitch: -0.05, secrets: [0, 1, 2, 3, 4, 5, 6, 7], guide: false, quality: +(TV.Q.get('q') || 2), steps: 900 });
  const back = w => [...w].reverse(), POND = [1258, 823, -0.1], SEE = { ponds: [POND, [1379, 903, 0.06], [1229, 802, 0.02], [1286, 851, -0.02]], creek: [[1258, 510, -0.1], [1215, 560, -0.12], [1165, 597, -0.12], [1075, 578, -0.1], [935, 573, -0.08], [860, 582, -0.1], [1007, 508, 0]], garden: [[790, 800, -0.06], [735, 820, -0.08], [820, 840, -0.08], [894, 750, 0.05], [700, 690, 0.02]] };
  const plans = {
    walk: { way: WAY.ponds, run: async T => { await ready(T); T.chapter('Down to the duck pond'); await walk(T, WAY.ponds, { see: SEE.ponds, stops: [[1312, 850, 1262, 824, 4, -0.1], [1291, 805, 1255, 826, 5, -0.13], [1230, 797, 1262, 830, 4.5, -0.1], [1222, 842, 1262, 818, 5, -0.12]] }); await T.wait(2500); } },
    gold: { way: WAY.garden, light: 'gold', run: async T => { await ready(T, 'gold'); T.chapter('Late sun on the water'); await walk(T, WAY.garden, { see: SEE.garden, stops: [[872, 815, 815, 818, 4.5, -0.06], [858, 836, 800, 790, 6, -0.03], [812, 870, 778, 820, 5, -0.05], [735, 870, 745, 815, 5, -0.06], [690, 822, 760, 790, 5, -0.03]] }); await T.wait(3000); } },
    mist: { way: back(WAY.creek), light: 'mist', run: async T => { await ready(T, 'mist'); T.chapter('Before anyone’s up'); await walk(T, back(WAY.creek), { see: SEE.creek, stops: [[900, 560, 875, 582, 4.5, -0.09], [963, 574, 1010, 578, 5, -0.05], [1093, 590, 1140, 590, 5, -0.08], [1188, 603, 1215, 565, 5, -0.05], [1246, 536, 1262, 505, 6, -0.07]] }); await T.wait(3000); } },
    dusk: { way: WAY.lawn, light: 'dusk', third: true, run: async T => { await ready(T, 'dusk'); T.chapter('The long way to McKinnon'); await walk(T, WAY.lawn, { see: SEE.creek, stops: [[1093, 584, 1065, 580, 5, -0.12], [1034, 536, 960, 560, 6, -0.1], [964, 573, 930, 574, 6, -0.12]] }); await T.wait(3000); } },
  };
  const pick = plans[TV.style] ? TV.style : TV.pick(Object.keys(plans)), P = plans[pick];
  TV.adapter({ store: { [KEY]: from(P.way, P) }, css: '#hud,#load{opacity:0!important}#overlay{visibility:hidden}', styles: Object.fromEntries(Object.keys(plans).map(k => [k, plans[k] === P || TV.style ? { run: plans[k].run } : null]).filter(e => e[1])) });
})();
