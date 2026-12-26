// Mahjong with Confucius: a slow turn round the garden, then a hand at the table, played the way Master Kong would play it.
(() => {
  const air = { rain: { gardenTime: 'dusk', gardenWeather: 'rain', gardenSeason: 'summer' }, snow: { gardenTime: 'dusk', gardenWeather: 'snow', gardenSeason: 'winter' }, gold: { gardenTime: 'golden', gardenWeather: 'clear', gardenSeason: 'autumn' }, dawn: { gardenTime: 'dawn', gardenWeather: 'mist', gardenSeason: 'spring' } };
  const name = { rain: 'Rain on the pond', snow: 'Snow, and lanterns', gold: 'Maple light', dawn: 'Plum blossom at dawn' };
  const Q = new URLSearchParams(location.search), key = air[Q.get('style')] ? Q.get('style') : Object.keys(air)[Math.random() * 4 | 0], base = document.currentScript.src;
  const run = k => async T => {
    const { hand } = await import(new URL('../hand.js', base)), H = hand('#f7e3a8', 34), $ = T.$;
    await T.until(() => document.documentElement.classList.contains('garden-ready') || document.documentElement.classList.contains('garden-still'), 40000);
    location.hash = '#/garden'; await T.until(() => $('main.relax'), 15000); await T.wait(2500); $('main.relax')?.click(); await T.wait(500);
    T.ready(); T.chapter(name[k]); await T.wait(26000);
    const fit = () => { const w = $('.table-wrap'); if (!w) return; w.style.zoom = 1; w.style.minHeight = '0'; w.style.height = 'auto'; const need = Math.max(w.scrollHeight, $('.table').offsetHeight + 60); const z = Math.max(.5, Math.min(1.5, innerHeight / need)); w.style.zoom = z; w.style.height = innerHeight / z + 'px'; scrollTo(0, 0); };
    const seat = async () => { await T.fade(async () => { location.hash = '#/play'; const b = await T.until(() => T.text('button', /^Start game|^Continue current/), 12000); if (b) { b.click(); await T.until(() => $('.table .me'), 12000); } await T.wait(900); fit(); }, 700); };
    await seat(); T.chapter('East wind');
    const tap = async (el, ms) => { if (!T.seen(el)) return; H.to(el); await T.wait(ms); if (!el.isConnected) return; H.tap(); T.press(el); };
    let hands = 0, idle = 0;
    for (const end = performance.now() + 6.5 * 60000; performance.now() < end;) {
      await T.wait(200); idle += 200;
      const over = $('.modal-back.in'), claim = $('.claim-panel:not(.hidden)');
      if (over) { idle = 0; await T.wait(5000); hands++; const b = T.text('.modal-back.in button', /next hand|next ›|carry on/i) || T.$$('.modal-back.in .btn-primary').at(-1); if (/game over/i.test(over.textContent)) break; if (b) T.press(b); await T.wait(900); if (hands === 2) { await T.fade(async () => { location.hash = '#/garden'; await T.until(() => $('main.relax'), 9000); await T.wait(1800); $('main.relax')?.click(); }, 700); await T.wait(16000); await seat(); } continue; }
      if (claim) { idle = 0; const b = claim.querySelector('[data-ui=winButton],.coach-pick') || claim.querySelector('[data-ui=passButton]'); await T.wait(900); if (b) await tap(b, 520); await T.wait(500); continue; }
      const win = $('.actions [data-ui=winButton]'); if (T.seen(win)) { idle = 0; await T.wait(900); await tap(win, 600); await T.wait(2500); continue; }
      const t = $('.me .hand-tile.hint'); if (t && $('.actions [data-ui=discardButton]')) { idle = 0; const id = t.dataset.id; await T.wait(T.rnd(450, 1300)); await tap($(`.me .hand-tile[data-id="${id}"]`) || t, 430); await T.wait(280); const again = $(`.me .hand-tile.sel[data-id="${id}"]`); if (again) T.press(again); await T.wait(350); continue; }
      if (idle > 9000) { idle = 0; const any = $('.actions [data-ui=nextButton]') || T.$$('.me .hand-tile').at(-1); if (any) { T.press(any); await T.wait(300); const s = $('.me .hand-tile.sel'); if (s) T.press(s); } }
    }
    H.off(); await T.fade(async () => { location.hash = '#/garden'; await T.until(() => $('main.relax'), 9000); await T.wait(1500); $('main.relax')?.click(); }, 700); await T.wait(14000);
  };
  TV.adapter({
    store: { 'mahjong.profile.v1': { version: 2, name: 'Player', stats: { games: 5 }, settings: { garden: 'on', ...air[key], coach: 'on', aiDelay: 760, minFaan: 1, length: 'full', difficulty: 'normal', difficulties: ['normal', 'normal', 'normal'], voice: false, sound: false, musicOn: false, ambOn: false, tileLabels: false, buzz: false } } },
    css: `.play-bar,.ticker,.act-hint,.waiting,.undo-btn,.meter,.music-fab,.music-panel,#toasts,.toast,.claim-foot,.claim-coach,.claim-explain,.ms-stamp,.relax-hint,.relax-bar{display:none!important}
      .btn-row .walk-open,.actions [data-ui=discardButton],.actions [data-ui=nextButton]{display:none!important}.claim-panel{position:absolute!important;left:50%;bottom:3%;width:560px;margin-left:-280px;z-index:6}
      #garden{filter:brightness(1.18) saturate(1.1)}.table-wrap{overflow:hidden;background:none!important}.actions{background:none!important;border:0!important;position:absolute!important;right:24px;bottom:18px;z-index:5}
      html.garden-on .table{background:radial-gradient(ellipse at 50% 40%,rgba(31,89,69,.22) 0%,rgba(20,61,48,.5) 70%,rgba(14,40,32,.72) 100%)!important}`,
    styles: Object.fromEntries(Object.keys(air).map(k => [k, { run: run(k) }])),
  });
})();
