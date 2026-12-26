// Permafrost. The game's own keys drive it: P takes the sleigh or the reindeer along by itself, F swaps to skis, E lands and boards.
// Where the page has its little `pf` helper (made for checking the game), a black cut goes straight to a place; without it, the
// run carries on from wherever it is.
(() => {
  const cap = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (i) { try { cap.call(this, i); } catch (e) {} };
  const pf = () => window.pf, can = f => pf() && typeof pf()[f] === 'function', st = () => { try { return pf().state; } catch (e) { return {}; } };
  const TOWN = [['cabin1', -154.07, 494.32, 3.534], ['kennel', -170.96, 469.04, 7.069], ['workshop', -174.32, 485.93, 8.247], ['glasshouse', -144.5, 480, 4.712], ['cabin2', -154.07, 465.68, 5.89], ['hall', -160, 502, 3.142], ['belfry', -141.55, 491.98, 4.136], ['tree', -165.58, 487.69, 8.796], ['lamps', -163.82, 458.33, 6.458]];
  const save = o => ({ v: 3, soundOn: false, reducedMotion: false, worldTime: o.night ? 640 : 40, xp: { mushing: 900, skiing: 900, timber: 900, ice: 900, fishing: 900, building: 900, cooking: 900, carving: 900 }, pack: { timber: 6, char: 2 }, helpedNeighbours: ['maren', 'olav', 'bram'], discoveredFinds: [], settlement: { buildings: TOWN.map(([id, x, z, ry], i) => ({ stepIndex: i, id, x, z, ry })), handsAccepted: true }, errands: { active: [], done: [], declined: [] }, flags: { visitedGate: true, visitedLowPass: true }, gateUnlocked: true, reindeerArrived: true, santaVisited: true, santaGiftReceived: true, mailboxRead: true });
  // weather: the helper if there is one, otherwise round the menu
  const mood = async (T, kind) => { if (can('time')) { pf().time(kind, { instant: true }); return; } for (let i = 0; i < 3 && st().mood !== kind; i++) { await T.key('Escape'); await T.wait(200); const b = T.$('[data-action="mood"]'); if (b) b.click(); await T.wait(200); if (T.$('#strip-menu') && !T.$('#strip-menu').hidden) await T.key('Escape'); } };
  const quiet = async T => { const m = T.$('#strip-menu'); if (m && !m.hidden) await T.key('Escape'); };
  const roll = async (T, on = true) => { for (let i = 0; i < 3 && pf() && !!st().auto !== on; i++) { await T.key('KeyP'); await T.wait(350); } if (!pf()) await T.key('KeyP'); };
  // a slow look round, then let go so the camera drifts home by itself
  const gaze = async (T, dx, dy, secs, hold = 0) => { const c = T.$('#game-canvas'), x0 = innerWidth / 2, y0 = innerHeight / 2, n = secs * 30 | 0; T.ptr('pointerdown', x0, y0, c); for (let i = 1; i <= n; i++) { const k = i / n, s = k * k * (3 - 2 * k); T.ptr('pointermove', x0 + dx * s, y0 + dy * s, c); await T.wait(33); } if (hold) await T.wait(hold * 1000); T.ptr('pointerup', x0 + dx, y0 + dy, c); };
  const ride = async (T, secs, looks = true) => { let t = 0, stuck = 0, last = null; while (t < secs) { const n = Math.min(secs - t, T.rnd(7, 11)); await T.wait(n * 1000); t += n; await quiet(T); const s = st(); if (s.x !== undefined) { if (last && Math.hypot(s.x - last.x, s.z - last.z) + Math.abs(s.y - last.y) < 0.6 && !s.inSantaHall) { if (++stuck > 1) { await roll(T, false); await roll(T); stuck = 0; } } else stuck = 0; last = s; } if (looks && t < secs - 5) { const q = T.pick([[150, -14], [-190, -8], [230, 6], [-90, 12], [60, -20]]); await gaze(T, q[0], q[1], 2.6); t += 2.6; await T.wait(1400); t += 1.4; } } };
  // circling the sky city: look across the sleigh at it, then ahead again
  const city = async (T, n) => { for (let i = 0; i < n; i++) { await gaze(T, T.rnd(-215, -150), T.rnd(-22, 14), 4, 7); await T.wait(4000); await quiet(T); } };
  const to = async (T, place, after) => T.fade(async () => { if (can('go')) { await roll(T, false); pf().go(place); await T.wait(300); } if (after) await after(); });
  const start = async (T, first) => { await T.until(() => T.$('#game-canvas') && (pf() || T.$('#strip-time')), 60000); await T.wait(1500); if (T.Q.get('ts') && can('setTimeScale')) pf().setTimeScale(+T.Q.get('ts')); if (first) await first(); await T.wait(900); T.ready(); };
  const styles = {
    // the whole hill in daylight, round by the bunkers and the woods, and home to the lamps after dark
    run: { run: async T => { await start(T, async () => { await mood(T, 'day'); if (can('go')) pf().go('lowPass'); }); T.chapter('Down the Long Run'); await roll(T); await ride(T, 62); T.chapter('Bunker Row'); await ride(T, 55);
      await to(T, 'runMid', async () => { await mood(T, 'night'); await roll(T); }); T.chapter('Home by lamplight'); await ride(T, 70); } },
    // reindeer up through the storm to the city on its chains, a walk on the terrace, and tea in the hall
    flight: { run: async T => { await start(T, async () => { await mood(T, 'day'); if (can('go')) pf().go('settlement'); }); T.chapter('Reindeer weather'); await T.wait(2500); if (can('fly')) await T.fade(() => pf().fly()); else { await T.key('KeyP'); await T.wait(300); await T.key('KeyF'); } await roll(T); await ride(T, 32, false); T.chapter('Above the clouds'); await ride(T, 6, false); await city(T, 5);
      if (can('go')) { await to(T, 'skyCity', () => roll(T)); T.chapter('The city on its chains'); for (const x of [-60, 150, -210]) { await gaze(T, x, -62, 5, 7); await T.wait(1500); } }
      if (can('enterSantaHall')) { await T.fade(async () => { await roll(T, false); pf().enterSantaHall(true); }); T.chapter('The hall'); await T.wait(5000); await gaze(T, 120, 10, 5); await T.wait(5000); T.down('KeyD'); await T.wait(5000); T.up('KeyD'); await gaze(T, -150, 0, 5); await T.wait(7000); await T.key('KeyB'); }
      if (can('fly')) { await T.fade(async () => { pf().fly({ above: true, x: -60, y: 345, z: 480, yaw: 0.5 }); await roll(T); }); T.chapter('Round once more'); await city(T, 2); } } },
    // night all through: the settlement, skis across the lake road, the bunkers' gold windows, and somebody's parlour
    night: { run: async T => { await start(T, async () => { await mood(T, 'night'); if (can('go')) pf().go('settlement'); }); T.chapter('Every lamp lit'); await gaze(T, 420, -6, 8); await T.wait(1200); await roll(T); await ride(T, 48);
      await to(T, 'tallyWoods', () => roll(T)); T.chapter('Gold windows on the hill'); await ride(T, 50);
      if (can('enterBunker')) { await T.fade(async () => { await roll(T, false); pf().enterBunker('harriet'); }); T.chapter('Someone’s parlour'); await T.wait(3000); await gaze(T, 70, 4, 4); await T.wait(1500); await gaze(T, -110, 0, 5); await T.wait(1500); await T.fade(() => T.key('KeyB')); }
      await to(T, 'runMid', () => roll(T)); T.chapter('Down to the gate'); await ride(T, 55); } },
    // the storm print: the run into it, the gate in the white, then up and out the top
    storm: { run: async T => { await start(T, async () => { await mood(T, 'storm'); if (can('go')) pf().go('lowPass'); }); T.chapter('Straight into it'); await roll(T); await ride(T, 50); await to(T, 'bunkerRow', async () => { await mood(T, 'storm'); await roll(T); }); T.chapter('Nobody else is out'); await ride(T, 45);
      if (can('fly')) { await T.fade(async () => { await roll(T, false); pf().fly({ x: -34, y: 60, z: 526, yaw: 0.34 }); await roll(T); }); T.chapter('Out the top'); await ride(T, 70); } } },
  };
  TV.adapter({ store: { 'permafrost-1': save({ night: TV.style === 'night' }) }, css: '#touch-ui,#strip-errand,#strip-level,#strip-action,#strip-speech,#strip-build{display:none!important}#strip-time{opacity:0!important}#strip-menu{opacity:0!important}', styles });
})();
