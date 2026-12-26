// Soosh: its own "Watch it play", started from a different chapter each run, with the stories, the chef and the garden in between.
(() => {
  // A big screen gets a small board (its squares stop at 78 px). So the game is told the screen is a phone on its side, which gives the
  // board the full height, and the page is then enlarged to fit.
  const real = Object.getOwnPropertyDescriptor(window, 'innerHeight')?.get, realW = Object.getOwnPropertyDescriptor(window, 'innerWidth')?.get, px = devicePixelRatio;
  if (real && realW && real.call(window) > 519 && realW.call(window) > real.call(window) * 1.4) {
    const z = () => real.call(window) / 519, def = (k, get) => Object.defineProperty(window, k, { configurable: true, get });
    def('innerHeight', () => 519); def('innerWidth', () => Math.round(realW.call(window) / z())); def('devicePixelRatio', () => px * z());
    const fit = () => { document.documentElement.style.zoom = z(); };
    fit(); addEventListener('resize', fit, true);
    // the page's own rules for that shape ask the real screen, so answer for it
    addEventListener('DOMContentLoaded', () => { for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (r.media) { const m = r.media.mediaText; if (/max-height: *520px/.test(m)) r.media.mediaText = 'all'; else if (/min-height: *521px/.test(m)) r.media.mediaText = 'not all'; } } catch (e) {} } });
  }
  const FIRST = { first: 'original-1', middle: 'hand-tickle-fingertips', teatime: 'stories-chimney-climb', late: 'hand-wiper-one-finger', ending: 'animals-turtle' }, mins = 6; // the level each run opens on, by its id
  const go = kind => async T => {
    const O = await T.until(() => window.Off && T.seen(T.$('#watchBtn')) && Off.mode === 'title' && Off, 40000); if (!O) throw Error('no kitchen');
    await T.until(() => window.Scenes && (window.Scenes.isLive || window.Scenes.failed), 15000);
    const { list: LEVELS, chapters: CHAPTERS } = SOOSH_LEVELS, per = Math.ceil(LEVELS.length / CHAPTERS.length), first = Math.max(0, LEVELS.findIndex(l => l.id === FIRST[kind]));
    // the game's own save already says which level comes next, so one press is enough (entering twice leaves a story half open and hides the board)
    for (let k = 0; k < 20 && O.mode === 'title'; k++) { T.press(T.$('#watchBtn')); await T.wait(650); }
    await T.wait(500); T.ready(); T.chapter(CHAPTERS[Math.min(CHAPTERS.length - 1, first / per | 0)]);
    let still = 0, was = '';
    for (const end = performance.now() + mins * 60000; performance.now() < end;) {
      await T.wait(1000);
      const now = O.mode + (O.game ? O.game.movesUsed + '/' + O.game.score : ''); still = now === was ? still + 1 : 0; was = now;
      if (O.mode === 'scene' || O.mode === 'garden') { still = 0; if (T.Q.get('fast') && O.mode === 'scene') Scenes.skip(); continue; }
      if (O.mode === 'title') T.press(T.$('#watchBtn'));
      if (still > 40 && O.mode === 'play') { still = 0; O.setWatching(true); }
      if (still > 90) { still = 0; const b = T.$$('#card button').find(e => T.seen(e)); if (b) T.press(b); else O.setWatching(true); }
    }
  };
  TV.adapter({
    store: { 'soosh-v1': { last: 0, ids: [FIRST[TV.style] || FIRST.first], stars: [] } },
    css: '#watchPill,#skip,#menuBtn,#coach{opacity:0!important;pointer-events:none!important}',
    styles: Object.fromEntries(Object.keys(FIRST).map(k => [k, { run: go(k) }])),
  });
})();
