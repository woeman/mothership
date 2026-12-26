// Gullane Links: a player who reads the shot with the game's own preview, then swings with the game's own drag.
// The world of a round is built once per run; each style is its own short card of holes, weather and light.
(() => {
  const cap = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (i) { try { cap.call(this, i); } catch (e) {} };
  const G = () => window.__golf, S = () => G().app.session, raw = ms => new Promise(r => setTimeout(r, ms));
  const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), ease = k => k * k * (3 - 2 * k);
  const bell = () => { let u = 0; for (let i = 0; i < 6; i++) u += Math.random(); return (u - 3) / 0.71; }; // about -2..2, mostly near 0
  // ---- a camera that comes round the player as they set up, instead of a hard cut to the view behind the ball
  const arc = { on: false, t: 0, dur: 4, a: 0.9, up: 0, out: 1 };
  const dress = s => {
    if (s.rig.tv) return; s.rig.tv = true; const was = s.rig.update;
    s.rig.update = function (dt, b) {
      was.call(this, dt, b); if (!arc.on || s.state !== 'aim') { if (s.state === 'flight') arc.on = false; return; }
      arc.t += dt; const e = 1 - ease(Math.min(1, arc.t / arc.dur)); if (e <= 0) { arc.on = false; return; }
      const c = s.app.engine.camera, o = s.shot.ball, T = G().three, d = new T.Vector3(); c.getWorldDirection(d);
      const look = c.position.clone().addScaledVector(d, 26), x = c.position.x - o.x, z = c.position.z - o.z, A = arc.a * e, k = 1 + (arc.out - 1) * e;
      c.position.set(o.x + (x * Math.cos(A) - z * Math.sin(A)) * k, c.position.y + arc.up * e, o.z + (x * Math.sin(A) + z * Math.cos(A)) * k);
      const g = s.world.heightAt(c.position.x, c.position.z) + 0.45; if (c.position.y < g) c.position.y = g;
      look.lerp(new T.Vector3(o.x, o.y + 1.0, o.z), Math.min(1, e * 1.25)); c.lookAt(look);
    };
  };
  // ---- reading the shot
  const plan = (s, skill) => {
    const p = s.shot, api = G().api, club = s.bag[p.clubIdx], wind = s.weather.wind, pin = s.hole.pin, base = { world: s.world, start: p.ball, mode: s.mode, holePos: pin };
    if (p.putting) {
      let yaw = p.yaw, best = 1e9, power = p.targetPower || 0.3; const y0 = Math.atan2(pin.x - p.ball.x, -(pin.z - p.ball.z));
      for (let i = -9; i <= 9; i++) { const y = y0 + i * 0.012; try { const q = api.previewPutt({ ...base, yaw: y, power }), d = near(q[q.length - 1], pin) + Math.abs(i) * 0.002; if (d < best) { best = d; yaw = y; } } catch (e) {} }
      const far = near(p.ball, pin); return { yaw: yaw + bell() * skill.putt * (far > 3 ? 0.014 : 0.006), power: power * (1 + bell() * skill.putt * (far > 3 ? 0.07 : 0.03)), miss: 0 };
    }
    let goal = p.strokes === 0 && s.hole.par >= 4 && s.hole.landingZone && near(p.ball, pin) > 210 ? s.hole.landingZone : pin;
    let yaw = Math.atan2(goal.x - p.ball.x, -(goal.z - p.ball.z)), power = 1;
    const at = pw => api.previewShotLanding({ ...base, yaw, club, power: pw, lie: p.lie, wind });
    for (let n = 0; n < 3; n++) {
      const want = near(p.ball, goal) * (club.kind === 'wedge' ? 0.96 : 0.93); let lo = 0.12, hi = 1;
      for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; let d = 0; try { d = near(p.ball, at(m).landing); } catch (e) { break; } if (d < want) lo = m; else hi = m; }
      power = (lo + hi) / 2;
      try { const l = at(power).landing, dx = l.x - p.ball.x, dz = l.z - p.ball.z; let off = Math.atan2(dx, -dz) - Math.atan2(goal.x - p.ball.x, -(goal.z - p.ball.z)); off = Math.atan2(Math.sin(off), Math.cos(off)); yaw -= off; } catch (e) {}
    }
    const bad = Math.random() < skill.duff;
    return { yaw: yaw + bell() * skill.aim, power: Math.max(0.15, Math.min(1, power * (1 + bell() * skill.power) * (bad ? 0.55 + Math.random() * 0.3 : 1))), miss: bad ? (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 12) : bell() * skill.miss };
  };
  const ev = (el, type, x, y) => TV.ptr(type, x, y, el, { held: true });
  const aim = async (s, yaw, fine) => { // a slow sideways drag, watched all the way, like a thumb on the glass
    const el = s.stage, y = innerHeight * 0.4; let x = innerWidth * 0.5; const left = () => { const d = yaw - s.shot.yaw; return Math.atan2(Math.sin(d), Math.cos(d)); };
    if (Math.abs(left()) < 0.0025) return; const g = fine ? 0.0016 : 0.003;
    ev(el, 'pointerdown', x, y); const way = left() > 0 ? -1 : 1; x += way * 14; ev(el, 'pointermove', x, y);
    let v = 0; for (let i = 0; i < 260 && s.state === 'aim'; i++) { const d = left(); if (Math.abs(d) < 0.0012) break; const want = Math.max(-5, Math.min(5, -d / g * 0.09)); v += (want - v) * 0.18; const step = Math.abs(v) < 0.35 ? Math.sign(-d) * 0.35 : v; x += step; ev(el, 'pointermove', x, y); await raw(16); }
    ev(el, 'pointerup', x, y);
  };
  const swing = async (s, sh) => {
    const el = s.stage, x = innerWidth * 0.46, y = Math.round(innerHeight * 0.6), range = Math.min(Math.max(96, Math.min(210, innerHeight * 0.28)), Math.max(48, el.clientHeight - y - 22)), pull = Math.max(21.5, sh.power * range);
    ev(el, 'pointerdown', x, y); const back = 700 + sh.power * 500, t0 = performance.now(); let k = 0;
    while (k < 1) { await raw(16); k = Math.min(1, (performance.now() - t0) / back); ev(el, 'pointermove', x, y + pull * ease(k)); }
    await raw(90 + Math.random() * 120); const side = Math.tan(sh.miss * Math.PI / 180), n = Math.max(5, Math.round(pull / 14));
    for (let i = 1; i <= n + 2 && s.state === 'aim'; i++) { const up = (pull + 26) * i / (n + 2); ev(el, 'pointermove', x + up * side, y + pull - up); await raw(9); }
    ev(el, 'pointerup', x + (pull + 26) * side, y - 26);
    if (!await TV.until(() => s.state !== 'aim', 1200)) s.autoShot({ power: sh.power, accuracy: Math.max(-1, Math.min(1, sh.miss / 26)), aimAtPin: false });
  };
  // ---- a round of the holes a style asks for
  const play = (o) => async T => {
    await T.until(() => G() && G().app && G().summary, 60000); await raw(300);
    const card = () => ({ strokes: 0, putts: 0, fir: null, gir: false, pen: 0, done: false, pickedUp: false }), holes = o.holes.map(h => h - 1);
    const cfg = { courseId: o.course || 'gullane-1', mode: 'quick3', difficulty: 'relaxed', teeSet: o.tees || 'yellow', weather: o.weather, timeOfDay: o.light[0], players: 1, names: ['Colin'] };
    await G().app.startRound(cfg, { cfg, round: { id: 'tv', date: '', courseId: cfg.courseId, mode: 'quick3', difficulty: cfg.difficulty, teeSet: cfg.teeSet, holes, cursor: 0, current: 0, teeOrder: [0], flown: [], players: [{ name: 'Colin', color: '#ffffff', longestDrive: 0, card: holes.map(card), ball: null }] } });
    const s = S(); if (!s || !s.round) throw new Error('no round'); dress(s); if (T.Q.get('skim')) setInterval(() => { G().app.noRender = performance.now() % 6000 > 1500; }, 200); /* tests only: draw now and then */ await T.until(() => s.state === 'flyover' || s.state === 'aim', 60000); T.ready();
    let told = -1, light = 0; const end = performance.now() + (o.mins || 9) * 60000;
    const title = () => { if (told !== s.round.cursor && s.hole) { told = s.round.cursor; T.chapter(s.hole.name); } };
    title();
    while (!s.disposed && s.state !== 'roundEnd') {
      await T.until(() => ['aim', 'holeDone', 'roundEnd'].includes(s.state) && s.shot || s.disposed, 300000); if (s.disposed || !s.shot) break; if (s.state === 'roundEnd') break;
      if (s.state === 'holeDone') {
        await T.wait(1700); if (s.round.cursor >= holes.length || performance.now() > end) { await T.wait(900); return; }
        await T.fade(async () => { light++; const l = o.light[Math.min(light, o.light.length - 1)]; try { s.world.setTimeOfDay(l, { instant: true }); } catch (e) {} s.advanceNow && s.advanceNow(); await T.until(() => s.state === 'flyover' || s.state === 'aim', 8000); }); title(); continue;
      }
      const putt = s.shot.putting, tee = s.shot.strokes === 0;
      if (!putt) { Object.assign(arc, { on: true, t: 0, dur: tee ? 4.6 : 3.4, a: (Math.random() < 0.5 ? -1 : 1) * T.rnd(0.7, tee ? 1.9 : 1.2), up: T.rnd(-0.9, 1.4), out: T.rnd(0.72, 1.35) }); }
      await T.wait(putt ? 700 : 900); const sh = plan(s, o.skill);
      if (putt) { await aim(s, sh.yaw, true); await T.wait(500); } else { await T.until(() => !arc.on, 9000); s.aimBy(0); await aim(s, sh.yaw, false); await T.wait(350); }
      if (T.paused) await T.wait(1); if (s.state !== 'aim') continue; await swing(s, sh);
      await T.until(() => s.state !== 'aim' && s.state !== 'flight', 180000);
      if (s.state === 'result') { const holed = s.round.players[0].ball === null || s.round.players[0].card[s.round.cursor]?.done; await T.wait(holed ? 3600 : putt ? 1300 : 2300); if (s.state === 'result' && !document.getElementById('game').classList.contains('reaction-cam')) s.advanceNow && s.advanceNow(); }
    }
    await T.wait(1200);
  };
  const good = { aim: 0.012, power: 0.025, miss: 3, duff: 0.03, putt: 0.55 }, fair = { aim: 0.03, power: 0.05, miss: 6, duff: 0.13, putt: 0.9 }, wild = { aim: 0.05, power: 0.09, miss: 9, duff: 0.3, putt: 1.4 };
  TV.adapter({
    store: { 'gullane.settings': { swingStyle: 'drag', sound: false, voice: false, quality: TV.Q.get('q') || 'auto', leftHanded: false, flyover: true, theme: 'railway' }, 'gullane.tutorialDone': true, 'gullane.lessonOffered': true, 'gullane.firstRoundDone': true },
    css: '.hud,.swing-canvas,.hole-card,.modal,.pass,.fps,.confetti{display:none!important}.title-screen{opacity:0!important}',
    styles: {
      round: { run: play({ holes: [7, 8, 9, 13, 18], weather: 'sunny', light: ['evening'], skill: good, mins: 8 }) },
      dawn: { run: play({ holes: [1, 4, 6, 12, 16], weather: 'sunny', light: ['morning'], skill: fair, mins: 8 }) },
      wind: { run: play({ holes: [2, 5, 10, 14], weather: 'blustery', light: ['afternoon'], skill: wild, mins: 8 }) },
      shorts: { run: play({ holes: [4, 9, 13, 16], tees: 'white', weather: 'sunny', light: ['morning', 'afternoon', 'evening', 'evening'], skill: good, mins: 6 }) },
      second: { run: play({ course: 'gullane-2', holes: [5, 7, 11, 13, 15], weather: 'overcast', light: ['evening'], skill: fair, mins: 8 }) },
    },
  });
})();
