// OzBot. The map of Australia on autopilot: real months, real shocks, and a camera that goes where the news is.
(() => {
  const soft = k => .4 * k + .6 * k * k * (3 - 2 * k), LONC = 133.35, LATC = -26.65, KX = 111.32 * Math.cos(LATC * Math.PI / 180), KZ = 110.9;
  let lag = 0; const ease = gap => { lag = lag * .8 + Math.min(9, gap) * .2; return Math.min(gap, lag > .3 ? 9 : .25); }; // no jumps after a hitch, but slow machines keep to the clock
  let oz = null, hub = null, shot = null, light = null;
  // a view is [lon, lat, distance in km, turn, tilt]
  const now = () => { const c = oz.camera; return [c.target.x / KX + LONC, LATC - c.target.z / KZ, c.dist, c.yaw, c.tiltOffset]; };
  const go = (a, b, s) => new Promise(done => { shot = { a, b, s, at: 0, done }; }), to = (b, s) => go(now(), b, s);
  function rig() { const c = oz.camera; let prev = performance.now(); c.update = () => { const ms = performance.now(), dt = ease((ms - prev) / 1000); prev = ms; if (light) { light.at += TV.paused ? 0 : dt; oz.S.lighting.timeOfDay = (light.a + (light.b - light.a) * Math.min(1, light.at / light.s)) % 24; } if (!shot) return c._place(); if (!TV.paused) shot.at += dt; const k = Math.min(1, shot.at / shot.s), e = soft(k), { a, b } = shot, m = i => a[i] + (b[i] - a[i]) * e; let d = Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * e);
    const far = Math.hypot(a[0] - b[0], a[1] - b[1]) * 100; if (far > 700) d *= 1 + Math.sin(e * Math.PI) * Math.min(1.1, far / 2600); c.target.set((m(0) - LONC) * KX, 0, -(m(1) - LATC) * KZ); c.goal.copy(c.target); c.dist = c.goalDist = d; c.yaw = c.goalYaw = m(3); c.tiltOffset = c.goalTilt = m(4); c._place(); if (k >= 1 && shot.done) { const f = shot.done; shot.done = null; f(); } }; }
  const day = (a, b = a, s = 1) => { light = { a, b, s, at: 0 }; };
  const cut = async (T, title, set, body) => { let run; await T.fade(async () => { await set(); run = body(); run.catch(() => {}); await T.wait(900); }); if (title) T.chapter(title); await run; };
  async function start(T, play) { await T.until(() => window.oz && window.oz.ready && window.hub && window.hub.game, 120000); oz = window.oz; hub = window.hub; if (!oz) throw Error('the map never loaded'); rig(); await Promise.race([Promise.resolve(hub.loaded).catch(() => {}), T.wait(8000)]); await T.wait(600); shot = { a: [134, -27, 4300, 0, 0], b: [134, -27, 4300, 0, 0], s: 99, at: 0 };
    for (let i = 0; i < 20 && !T.$('#welcome').hidden; i++) { const b = T.$$('#welcome button').find(x => /observe/i.test(x.textContent)); if (b) b.click(); await T.wait(500); } hub.setPlaying(false); oz.paused = false; try { hub.fx.flow = () => {}; hub.fx.clear(); } catch (e) {} oz.markers.group.visible = false; /* no policy arrows or game pins on the picture */ await T.wait(2500); }
  const E = (type, lon, lat, radiusKm, more) => ({ key: 'tv:' + type + lon, type, lon, lat, radiusKm, intensity: 1, stage: 'active', ...more });
  const wx = (month, enso, list) => { window.ozWeather.preview({ month, enso, zones: null, shocks: list }); hub.fx.sync(list); };
  const FLY = { fire: 520, megafire: 1000, flood: 480, cyclone: 1150, drought: 900, hail: 320, quake: 340, mice: 620, locusts: 700, blackout: 400, port: 260, disease: 600, boom: 520, frost: 340, snow: 360 };
  const WORD = { fire: 'Bushfire', megafire: 'A bad fire season', flood: 'Flood', cyclone: 'Cyclone', drought: 'Drought', hail: 'Hail', quake: 'Earthquake', mice: 'Mice', locusts: 'Locusts', blackout: 'Lights out', port: 'Port shut', disease: 'Quarantine', boom: 'Boom', frost: 'Frost', snow: 'Good snow' };
  const REST = [[151.2, -33.8, 330, .3, -.12], [151.26, -27.2, 420, -.3, -.1], [135.9, -18.9, 620, .2, -.1], [148.5, -36.4, 330, .5, -.2], [143.9, -38.4, 380, -.4, -.15], [117.8, -22.7, 520, .4, -.1], [140.75, -34.2, 400, 0, -.12], [147.2, -42.3, 460, -.2, -.12], [130.9, -12.6, 420, .2, -.15], [115.9, -32, 360, -.5, -.15], [146, -17.5, 420, .6, -.18]];

  TV.adapter({
    css: '.hub,#labels,#fxLabels,#mapHud,#fps,#nav,#help,#toast,#hubToast,#loading,#navPad,.lil-gui,[id*=adv],[class*=adv-],[class*=oz-radio],iframe{display:none!important}#c{position:fixed!important;inset:0!important}',
    styles: {
      // observe mode, month after month, flying to whatever goes wrong or right
      year: { run: async T => { await start(T, true); day(10, 16, 50); go([134, -26, 5200, 0, .1], [134, -27, 3500, .1, -.05], 14); await T.wait(4000); T.ready(); T.chapter('The whole country, on autopilot'); await T.wait(9000);
        const seen = new Set(); let h = 9, r = 0;
        for (let i = 0; i < 30; i++) { hub.step(); await T.wait(700); const v = (hub.game.visuals() || []).filter(x => FLY[x.type] && !seen.has(x.key) && x.stage !== 'recovery').sort((a, b) => (b.intensity || 0) - (a.intensity || 0))[0]; h = h > 11 ? 7 : h + 4; day(h, h + 2.6, 14);
          if (v) { seen.add(v.key); const y = T.rnd(-.5, .5), d = FLY[v.type]; await to([v.lon, v.lat - d / 2600, d * 1.15, y, -.12], 5); T.chapter(WORD[v.type]); await to([v.lon, v.lat - d / 2600, d * .85, y + .45, -.2], 9); }
          else if (i % 3 === 0) { const q = REST[r++ % REST.length]; await to(q, 5.5); await to([q[0], q[1], q[2] * .72, q[3] + .4, q[4] - .06], 8); } else await to([now()[0], now()[1], Math.min(2600, now()[2] * 1.5), now()[3] * .6, -.05], 4.5); } } },
      // the big weather, one place at a time
      wild: { run: async T => { await start(T); const L = { c: [E('cyclone', 118.2, -19.2, 260, { heading: 135 })], f: [E('flood', 153.28, -28.81, 70), E('flood', 152.9, -27.5, 80)], m: [E('megafire', 149.4, -36.6, 190), E('fire', 150.31, -33.71, 45)], d: [E('drought', 150.9, -27.6, 230), E('drought', 146, -31, 260)], h: [E('hail', 151, -33.85, 50)], s: [E('snow', 148.4, -36.4, 70)], b: [E('blackout', 138.6, -34.93, 70)], l: [E('locusts', 145.9, -30.1, 170, { heading: 160 })] };
        wx(2, -1, L.c); day(13.5, 18, 40); go([118.6, -21, 2600, .3, 0], [118.4, -20.6, 1500, 0, -.05], 9); await T.wait(4500); T.ready(); T.chapter('A cyclone off the Pilbara'); await T.wait(5000); await to([118.3, -20, 760, -.5, -.25], 18);
        await cut(T, 'The Northern Rivers go under', () => { wx(2, -1, L.f); day(8, 12, 30); }, async () => { await go([153, -28.6, 900, .5, 0], [153.1, -28.6, 380, -.2, -.22], 16); await to([152.9, -27.6, 330, -.6, -.25], 10); });
        await cut(T, 'Drought on the Downs', () => { wx(11, 1, L.d); day(12, 16.5, 28); }, async () => { await go([149, -29, 1500, 0, 0], [150.6, -27.9, 520, .4, -.2], 22); });
        await cut(T, 'Locusts', () => { wx(10, 1, L.l); day(9, 11, 20); }, () => go([145.9, -30.6, 800, -.3, -.05], [145.7, -30, 330, .2, -.28], 14));
        await cut(T, 'Black summer', () => { wx(1, 1, L.m); day(15.5, 19, 34); }, async () => { await go([149.8, -36.6, 1500, -.2, 0], [149.6, -36.8, 520, .5, -.22], 20); await to([150.4, -34, 360, .1, -.25], 12); });
        await cut(T, 'Hail over Sydney', () => { wx(12, 0, L.h); day(17, 18.6, 20); }, () => go([151.1, -34.1, 520, .6, -.1], [151.1, -33.95, 210, .1, -.3], 16));
        await cut(T, 'Adelaide, lights out', () => { wx(6, 0, L.b); day(17.6, 19.6, 20); }, () => go([138.6, -35.4, 700, 0, -.1], [138.6, -35, 260, -.4, -.28], 15));
        await cut(T, 'And snow on the Alps', () => { wx(7, -1, L.s); day(7, 11, 26); }, () => go([148.4, -36.9, 620, -.6, -.1], [148.4, -36.4, 230, .3, -.32], 22)); } },
      // a lap of the coast from one dawn to the next night
      lap: { run: async T => { await start(T); hub.fx.sync([]); const leg = async (m, title, a, b, s, h0, h1) => cut(T, title, () => { wx(m, 0, []); day(h0, h1, s); }, () => go(a, b, s));
        wx(9, 0, []); day(6, 8.6, 24); go([115.2, -33.6, 420, .9, -.25], [116.2, -31.6, 300, .3, -.3], 24); await T.wait(4500); T.ready(); T.chapter('Wildflowers, Perth'); await T.wait(19000);
        await leg(5, 'The Pilbara', [116.2, -21.6, 520, -.5, -.2], [119.4, -23, 330, .3, -.3], 20, 9, 11); await leg(6, 'Red centre', [129.5, -25.8, 760, -.6, -.15], [131.6, -25, 260, .4, -.32], 24, 14, 17.8); await leg(2, 'Darwin in the wet', [131.4, -14.2, 620, .5, -.1], [130.9, -12.6, 260, -.3, -.3], 20, 10, 14);
        await leg(8, 'The reef', [146.6, -19.6, 620, .5, -.15], [146, -16.6, 300, -.3, -.3], 24, 9, 12); await leg(9, 'Canola, Darling Downs', [150.2, -28.6, 520, -.2, -.15], [151.4, -27.2, 230, .5, -.32], 20, 8, 10); await leg(12, 'Sydney at dusk', [152.4, -34.6, 520, 1, -.15], [151.2, -33.8, 190, .2, -.32], 24, 16.6, 19.5);
        await leg(7, 'High country, July', [147.2, -37.4, 520, -.5, -.15], [148.4, -36.4, 230, .3, -.32], 20, 8, 11); await leg(4, 'The Great Ocean Road', [142.2, -39.2, 460, .6, -.2], [144.4, -38.3, 210, -.2, -.32], 22, 16, 18.4); await leg(4, 'Tasmania', [147.6, -43.8, 560, .3, -.15], [147, -42.2, 260, -.3, -.3], 20, 12, 16); await leg(1, 'Everybody’s lights', [134, -34, 2600, 0, -.2], [136, -27.5, 4200, .1, .05], 26, 18.2, 20.2); } },
    },
  });
})();
