// Lull: a turn around the model cabinet. Uses the encyclopedia's own station page with everything but the model put away.
// `viewer`, `anatomyByName`, `openHeartStudy`, `showModule`, `layer` and `specimenMode` are the page's own names.
/* global viewer, anatomyByName, openHeartStudy, showModule, layer, specimenMode */
(() => {
  const cap = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (i) { try { cap.call(this, i); } catch (e) {} };
  const soft = k => Math.min(1, k * 5, (1 - k) * 5); // turn speed: rises, holds, settles
  const frames = async (T, secs, fn) => { let t = 0, last = performance.now(); while (t < secs) { await new Promise(r => requestAnimationFrame(r)); const n = performance.now(), dt = Math.min(0.12, (n - last) / 1000); last = n; if (T.paused) continue; t += dt; fn(Math.min(1, t / secs), dt); } };
  const busy = () => { const p = TV.$('.atlas-loading'); return p && TV.seen(p); };
  const body = o => async T => { // an anatomy model, turned by the page's own camera
    if (o.layer) { specimenMode = true; layer = o.layer; showModule('anatomy'); viewer.appearance(true); viewer.reset(); }
    else { openHeartStudy(o.name); const e = anatomyByName.get(o.name); if (o.cut) viewer.cutaway(e, true); }
    await T.until(() => !busy(), 15000); await T.wait(o.settle || 500); if (o.near) viewer.magnify(o.near); if (o.from) viewer.rotate(o.from, o.lift || 0);
    return secs => frames(T, secs, (k, dt) => { viewer.rotate((o.turn || 0.42) * soft(k) * dt, Math.sin(k * 6.28) * 0.03 * dt); if (o.push) viewer.magnify(Math.pow(o.push, dt / secs)); });
  };
  const station = o => async T => { // a biology, geology or astronomy model, turned with a slow drag
    T.$('#tab-' + o.tab).click(); await T.until(() => T.$('#stage canvas.station-view') && !busy(), 25000); await T.wait(500);
    for (const b of o.press || []) { const e = await T.until(() => T.$$('#lab button').find(e => b.test(e.textContent)), 5000); if (e) { e.click(); await T.wait(700); } }
    let x = innerWidth / 2, y = innerHeight / 2;
    return async secs => { const el = T.$('#stage canvas.station-view'); if (!el) return T.wait(secs * 1000); T.ptr('pointerdown', x, y, el); await frames(T, secs, (k, dt) => { x -= (o.speed || 70) * soft(k) * dt; y += Math.sin(k * 6.28) * (o.nod ?? 9) * dt; T.ptr('pointermove', x, y, el); }); T.ptr('pointerup', x, y, el); };
  };
  const show = [
    ['The heart', body({ name: 'Heart', cut: true, near: 1.18, from: -1.15, turn: 0.065, push: 1.15 }), 14],
    ['The skeleton', body({ layer: 'skeleton', from: -1.2, turn: 0.42 }), 13],
    ['The brain', body({ name: 'Brain', near: 1.3, from: -1, turn: 0.32, push: 1.12 }), 11],
    ['The eye', body({ name: 'Left eye', cut: true, near: 1.1, from: -1.3, turn: 0.08, push: 1.18 }), 13],
    ['Muscle', body({ layer: 'muscles', from: 0.4, turn: 0.42 }), 12],
    ['Everything inside', body({ layer: 'combined', from: 0.8, turn: 0.42 }), 13],
    ['An animal cell', station({ tab: 'biology', press: [/^Cells$/], speed: 75 }), 14],
    ['DNA', station({ tab: 'biology', press: [/^DNA and genes$/], speed: 95 }), 14],
    ['The solar system', station({ tab: 'astronomy', press: [/^Solar system$/], speed: 40, nod: 14 }), 14],
  ];
  const HIDE = 'header,.console-head,.rail,.dossier,.footer,.screen-label,.room-controls,.selection-chip,#picked-part,.part-readout,.anatomy-instruments,.map-instruments,.astro-label,.station-note,.lesson-link,.obs-nav,nav,dialog{display:none!important}';
  const FREE = '.shell,.console,.lab,main{contain:none!important;container-type:normal!important;transform:none!important;filter:none!important;overflow:visible!important;border:0!important}';
  const FULL = '.screen{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-height:none!important;min-height:0!important;margin:0!important;border:0!important;z-index:99999!important;background:radial-gradient(circle at 50% 42%,#1b2530 0,#0b0f14 62%,#06080b 100%)!important}.scene-frame,.stage{inset:0!important;width:100%!important;height:100%!important;padding:0!important;transform:none!important;left:0!important;top:0!important;aspect-ratio:auto!important;background:none!important}';
  TV.adapter({
    css: 'html,body{overflow:hidden!important;background:#0b0e12!important}' + HIDE + FREE + FULL,
    styles: { models: { run: async T => {
      await T.until(() => typeof viewer !== 'undefined' && viewer && anatomyByName.size > 100 && T.$('#stage canvas'), 90000); let first = true;
      for (const [name, make, secs] of show) {
        try { let turn; const go = async () => { turn = await make(T); }; if (first) await go(); else await T.fade(go, 350); if (first) { first = false; T.ready(); } T.chapter(name); await turn(secs); } catch (e) { console.error('TV lull', name, e && e.message); }
      }
    } } },
  });
})();
