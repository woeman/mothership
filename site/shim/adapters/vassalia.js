// Vassalia: its own Watch mode, one country a run, with a camera that drifts round the board and leans in on the moves.
(() => {
  const rule = map => async T => {
    await T.until(() => typeof EASY !== 'undefined' && typeof MAPS !== 'undefined' && T.$('#watchBar'), 40000); await T.wait(600);
    window.EASY_GAP = 1150; EASY.start(map, true); await T.wait(300);
    const three = await T.until(() => V3.on && window.__v3 && __v3().camera, 20000); await T.wait(2600);
    // start on the whole country, then come down to the capital
    if (three) { V3.reset(); V3.zoomBy(.9); }
    T.ready(); T.chapter(MAPS[map].name); await T.wait(three ? 2500 : 500);
    let on = true, last = performance.now(), want = null;
    if (three) {
      const { camera, controls } = __v3(), home = camera.position.distanceTo(controls.target);
      controls.enableDamping = false;
      // the game looks straight at each move, and on the coast that is mostly sea: meet it half way to the middle of the land
      const all = [].concat(__v3().info || []).filter(i => i && isFinite(i.ax)), mx = all.reduce((n, i) => n + i.ax, 0) / all.length, mz = all.reduce((n, i) => n + i.ay, 0) / all.length, look = V3.focus;
      if (all.length) V3.focus = (p, x, z) => { const i = p >= 0 && __v3().info[p]; if (i) { x = i.ax; z = i.ay; } if (isFinite(x)) look(-1, x + (mx - x) * .5, z + (mz - z) * .5); };
      const cam = now => { if (!on) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!T.paused) { const t = now / 1000, d = camera.position.distanceTo(controls.target), goal = home * (want || (.6 + .13 * Math.sin(t / 17)));
          V3.turn(Math.cos(t / 23) * .022 * dt * 2); V3.zoomBy(1 + (goal / d - 1) * Math.min(1, dt * .5));
          const p = camera.position, c = controls.target, flat = Math.hypot(p.x - c.x, p.z - c.z), tilt = .86 + .14 * Math.sin(t / 29), r = Math.hypot(flat, p.y), a = Math.atan2(flat, p.y), b = a + (tilt - a) * Math.min(1, dt * .35), f = Math.sin(b) * r / (flat || 1);
          p.x = c.x + (p.x - c.x) * f; p.z = c.z + (p.z - c.z) * f; p.y = Math.cos(b) * r; camera.lookAt(c); }
        requestAnimationFrame(cam); };
      requestAnimationFrame(cam);
    }
    const end = performance.now() + 9 * 60000; let near = '';
    while (!S.over && performance.now() < end) {
      await T.wait(500); if (T.paused !== undefined && T.paused !== T.$('body').classList.contains('wpaused')) EASY.togglePause();
      const cap = T.$('#watchBar .wtxt')?.textContent || ''; if (cap !== near) { near = cap; want = /Took|Attack|Crown/.test(cap) ? .42 : null; }
    }
    await T.wait(1500); want = 1; if (three) V3.reset(); await T.wait(9000); on = false;
  };
  const styles = {}; for (const m of ['irq', 'tur', 'jpn', 'gbr', 'irl', 'chn', 'pak', 'usa']) styles[m] = { run: rule(m) };
  TV.adapter({
    store: { 'vassalia.guideSeen': '1' },
    css: `html,body{--top:0px!important;--rail:0px!important}.rail,.drawer,.mapctl,.legendpop,.minimap,.turnctl,.topbar,.scenery .ledge,.scenery .crest,.wctl,#watchBar button,#toast,#events,#advise,.topbar .btns,#councilStrip,#card{display:none!important}
      .watchbar{bottom:34px!important;min-width:0!important;padding:6px 22px 6px 8px!important;opacity:.94}.watchbar .wcap{min-width:0!important}#title{visibility:hidden!important}`,
    styles,
  });
})();
