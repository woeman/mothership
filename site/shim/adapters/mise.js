// Mise. Its own 3D rooms and its own camera operator, filling the screen, on a clock set to a good night in Sydney.
// Parties, dishes and takings come from the game's engine as usual; cameras are changed with the game's own handle (ROOM3D).
(() => {
  const real = Date.now.bind(Date), C = { t: Date.parse('2026-12-18T19:20:00+11:00'), at: performance.now(), rate: 6 };
  const STYLE = TV.style, START = { margine: '2026-12-18T19:05:00+11:00', night: '2026-12-19T14:20:00+11:00', orca: '2026-12-19T20:10:00+11:00', festa: '2026-12-20T19:30:00+11:00' }[STYLE];
  if (START) C.t = Date.parse(START);
  const now = () => C.t + (performance.now() - C.at) * C.rate; Date.now = () => Math.round(now());
  const clock = (iso, rate) => { C.t = iso ? Date.parse(iso) : now(); C.at = performance.now(); C.rate = rate; };
  const over = {}; // weather and season laid over what the night's calendar says
  const cam = (id, follow = true) => { ROOM3D.follow(follow); ROOM3D.setCam(id); };
  const sync = () => { SAMUI.sync(); };
  let snap = false; // true for a moment after the clock jumps, so tables are found full instead of watching everyone walk in at once
  // one camera after another, each long enough for the operator to find a few close shots of its own
  async function round(T, list) { for (const [id, secs, title, follow, at, r] of list) { await T.fade(async () => { if (at) { snap = true; clock(at, r); await T.wait(3600); snap = false; } sync(); cam(id, follow !== false); await T.wait(900); }, 320); if (title) T.chapter(title); await T.wait(secs * 1000); } }
  async function open(T, v, first, rate) {
    C.rate = rate; await T.until(() => typeof MUI !== "undefined" && SAMUI.st && T.$('#view *'), 30000);
    const st = SAMUI.st; if (STYLE === 'orca') { st.m.unl.pizza.orca = 1; st.m.unl.fine.orca = 1; st.m.unl.fine.moon = 1; } st.m.venue = v; MISE.touch(st); SAMUI.save();
    location.hash = '#sam-' + (v === 'fine' ? 'fine' : 'pizza'); await T.wait(400); if (!T.$('#cctv')) location.hash = '#sam-cams';
    if (!await T.until(() => window.ROOM3D && ROOM3D.cams, 90000)) throw Error('the 3D rooms never loaded');
    const set = ROOM3D.setService; ROOM3D.setService = s => set({ ...s, ...over }); const floor = ROOM3D.setFloor; ROOM3D.setFloor = (t, live) => { if (snap === true) { floor(t.map(x => ({ ...x, p: null, stage: 'empty' })), false); snap = 1; } floor(t, live && !snap); };
    await T.until(() => T.$('#cctv canvas'), 30000); sync(); cam(first); await T.wait(9000); T.ready();
  }
  const other = async (T, v, title, id, secs, set) => { await T.fade(async () => { if (set) set(); const b = T.$(`.g-ven button[data-v="${v}"]`); if (b) b.click(); await T.wait(1800); sync(); cam(id); await T.wait(3000); }); if (title) T.chapter(title); await T.wait(secs * 1000); };

  TV.adapter({
    store: { 'mise-tour-v1': { done: 1, seen: 1 }, 'mise-music': 'off', 'mise-camera': 'follow' },
    css: `#cctv{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;margin:0!important;border:0!important;border-radius:0!important;z-index:2147483000!important;max-width:none!important}
      #cc3d{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;aspect-ratio:auto!important}#cctv::before,#cctv::after{display:none!important}
      .cc-ov,.cn-look,.cn-line,.cc3d-note,.g-top,.g-tabs,.g-side,.g-camnav,.g-cmode,.g-toast,.tp,[class^=tour],[class^=tu-]{display:none!important}
      .g-camwrap,.g-cols,.g-body,.g-page,.app,#view{transform:none!important;filter:none!important;contain:none!important;overflow:visible!important;position:static!important}`,
    styles: {
      service: { run: async T => { await open(T, 'pizza', 'street', 8); T.chapter('Friday, twenty past seven'); await T.wait(16000);
        await round(T, [['dining', 34, 'Ninety seats'], ['close', 60, 'At the tables'], ['kitchen', 38, 'The pass'], ['oven', 34, 'Four hundred degrees'], ['long', 36, 'The long table'], ['bar', 34, 'Two at the bar'], ['cellar', 20], ['close', 60, 'Second sitting'], ['hero', 26, 'From the ceiling']]); } },
      margine: { run: async T => { await open(T, 'fine', 'terrace', 14); T.chapter('Il Margine, before sunset'); await T.wait(26000);
        await round(T, [['dining', 40, 'White tablecloths'], ['close', 60, 'Table for two'], ['kitchen', 40, 'An open kitchen'], ['title', 24], ['private', 34, 'The private room'], ['cellar', 28, 'Twelve shelves down'], ['bar', 34, 'Nightcap'], ['close', 55, 'Dessert'], ['terrace', 28, 'Harbour lights']]); } },
      night: { run: async T => { await open(T, 'pizza', 'kitchen', 60); T.chapter('Afternoon prep'); await T.wait(40000);
        await round(T, [['title', 26, 'Lighting the oven'], ['dining', 46, 'Setting ninety places'], ['close', 34, 'Staff meal'], ['street', 34, 'Doors at five'], ['dining', 44, 'It fills', true, '2026-12-19T18:40:00+11:00', 14], ['kitchen', 45, 'It really fills', true, '2026-12-19T19:40:00+11:00', 10], ['close', 55, 'Half past eight'], ['oven', 30], ['dining2', 40, 'Last orders', true, '2026-12-19T21:50:00+11:00', 20], ['street', 30, 'Goodnight']]); } },
      festa: { run: async T => { over.fest = true; over.december = true; over.weather = 'clear'; await open(T, 'pizza', 'street', 8); T.chapter('The street has a party on'); await T.wait(24000);
        await round(T, [['close', 45, 'Festival night'], ['dining', 30]]);
        await T.fade(async () => { over.fest = false; over.weather = 'rain'; ROOM3D.setService({ venue: 'pizza', open: true, level: .8, phase: 'service', hour: 20.6 }); cam('street'); await T.wait(2500); }); T.chapter('Then it rains'); await T.wait(28000);
        await round(T, [['bar', 32, 'Warm and dry'], ['oven', 26]]); await other(T, 'fine', 'Rain on the harbour', 'terrace', 26); await round(T, [['close', 45], ['dining', 26]]); } },
      orca: { run: async T => { await open(T, 'pizza', 'long', 8); T.chapter('The orca has the long table'); await T.wait(45000);
        await round(T, [['dining', 36, 'Nobody looks at the menu'], ['close', 45]]); await other(T, 'fine', 'Il Margine has moved to the moon', 'dining', 40); await round(T, [['orca', 40, 'So has the orca'], ['terrace', 34, 'Earthrise, table for four'], ['close', 45, 'Low-gravity soufflé'], ['hero', 26]]); } },
    },
  });
})();
