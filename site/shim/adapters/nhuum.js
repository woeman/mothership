// Nhuum: puzzles from its own bank, answered by hand at a human pace, with the window and the acceptance between them.
(() => {
  const PUZZLES = {"line":[["conduit","conduit-m100",[31,32,26,25,19,13,12,18,24,30,36,37,38,39,40,41,35,34,33,27,28,29,23,22,16,17,11,5,4,10,9,3,2,1,0,6,7,8,14,15,21,20]],["conduit","conduit-h050",[43,36,37,44,51,50,49,42,35,28,29,30,23,16,9,10,17,24,31,38,45,52,53,54,55,48,41,40,47,46,39,32,25,18,19,26,33,34,27,20,13,6,5,12,11,4,3,2,1,0,7,14,21,22,15,8]],["conduit","conduit-h200",[12,11,10,9,8,7,0,1,2,3,4,5,6,13,20,19,26,27,34,41,48,47,46,39,40,33,32,25,18,17,16,15,14,21,28,35,42,43,36,37,44,45,38,31,24,23,22,29,30]],["conduit","conduit-m240",[7,13,19,18,12,6,0,1,2,3,4,5,11,10,9,8,14,20,26,27,21,15,16,17,23,22,28,29,35,34,33,32,31,30,24,25]]],"glass":[["order","order-6e120","156234432516214365365142543621621453"],["precedence","precedence-m040","512346351462135624264531643215426153"],["order","order-e061","972861543518743962463259178745632891826197354391485627239578416154326789687914235"],["conduit","conduit-m030",[6,0,1,7,13,12,18,24,30,36,37,31,32,38,39,33,34,40,41,35,29,23,17,16,15,9,10,11,5,4,3,2,8,14,20,19,25,26,27,28,22,21]]],"ink":[["tribute","tribute-e050","000000012000086900001590000734000089"],["conduit","conduit-e200",[24,23,22,21,20,15,16,17,12,7,6,11,10,5,0,1,2,3,4,9,14,19,18,13,8]],["precedence","precedence-e100","5431231254235414213515423"],["tribute","tribute-m030","0000000000000869051003260791340000021900000376290179001202980000"]]}; // [ritual, id, its proven answer]
  const look = { line: 'archive', glass: 'glass', ink: 'ink' }, name = { line: 'One unbroken line', glass: 'The order of things', ink: 'Tribute, in ink' };
  const Q = new URLSearchParams(location.search), key = PUZZLES[Q.get('style')] ? Q.get('style') : Object.keys(PUZZLES)[Math.random() * 3 | 0], base = document.currentScript.src;
  const cap = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (id) { try { cap.call(this, id); } catch (e) {} };
  const run = k => async T => {
    const { hand } = await import(new URL('../hand.js', base)), H = hand(k === 'ink' ? '#b8442f' : '#ffdca8', 34), $ = T.$, mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    await T.until(() => $('#main')?.children.length, 40000); await T.wait(1500); T.ready(); T.chapter(name[k]); await T.wait(8000);
    for (const [ritual, id, answer] of PUZZLES[k]) {
      await T.fade(async () => { location.hash = `#/play/${ritual}/${id}`; await T.until(() => $('.play .board [data-i]'), 15000); await T.wait(500); }, 700);
      await T.wait(1800); const board = $('.play .board'); if (!board) continue;
      if (ritual === 'conduit') await draw(board, answer); else await fill(board, [...answer].map(Number));
      H.off(); await T.until(() => $('.sheet--complete'), 14000); await T.wait(3800);
    }
    await T.fade(async () => { location.hash = '#/'; await T.wait(900); }, 700); await T.wait(9000);
    async function draw(board, path) {
      const at = i => mid(board.querySelector(`[data-i="${i}"]`)); let [x, y] = at(path[0]); H.to(x, y); await T.wait(700); H.tap(); T.ptr('pointerdown', x, y, board);
      for (let n = 1; n < path.length; n++) {
        const [a, b] = at(path[n]), stop = board.querySelector(`[data-i="${path[n]}"] .checkpoint`), ms = 210 + Math.random() * 90, m = 7;
        H.to(a, b); for (let i = 1; i <= m; i++) { const s = i / m; T.ptr('pointermove', x + (a - x) * s, y + (b - y) * s, board); await T.wait(ms / m); } [x, y] = [a, b];
        if (stop) await T.wait(280 + Math.random() * 500); else if (Math.random() < .12) await T.wait(700);
      }
      T.ptr('pointerup', x, y, board);
    }
    async function fill(board, ans) {
      const cells = [...board.querySelectorAll('.cell--entry[data-i]')].filter(c => ans[+c.dataset.i]), t0 = performance.now(); let last = mid(cells[0] || board);
      while (cells.length) { // the next one is near the last one, the way people work a corner before moving on
        for (const e of cells) { const m = mid(e); e.tv ||= .7 + Math.random() * .9; e.far = Math.hypot(m[0] - last[0], m[1] - last[1]) * e.tv; } cells.sort((a, b) => a.far - b.far);
        const i = cells.shift().dataset.i, el = board.querySelector(`[data-i="${i}"]`), quick = performance.now() - t0 > 40000 ? .5 : 1; last = mid(el);
        H.to(...last); await T.wait(T.rnd(260, 620) * quick); H.tap(); el.click(); await T.wait(150);
        const b = $(`.keypad [data-d="${ans[+i]}"]`); if (b) { H.to(b); await T.wait(330 * quick); H.tap(); b.click(); } await T.wait(T.rnd(120, 460) * quick);
        if (Math.random() < .06) await T.wait(900);
      }
    }
  };
  const now = Date.now();
  TV.adapter({
    store: { 'nhuum.save.v1': { schema: 1, epoch: 1, profile: { callsign: 'WOE', createdAt: now - 40 * 864e5, onboarded: true }, settings: { numerals: key === 'line' ? 'native' : 'dual', sound: { enabled: false, master: 0, ambience: 0, music: 0, sfx: 0, ui: 0 }, reducedMotion: 'off', atmosphere: 'full', theme: look[key], conflicts: true, notesMode: false, haptics: false, timer: false, largeText: false, acceptance: 'full' }, covenant: { changes: [] }, completions: [], sessions: {}, unlocked: {}, read: {}, flags: {} } },
    css: `.toast,.tools,.play__actions,.ed-play:not(.ed-review) .play__head,.ed-play:not(.ed-review) .board-info,.legend--strip,.return-skip{display:none!important}#main{outline:none!important}
      html[data-route='play'][data-theme] #main{max-width:none!important}html[data-theme] .play.ed-play:not(.ed-review){--plate-width:74vh!important;--play-gap:2.4vh!important;--key-h:9vh!important;--key-size:4vh!important;padding-top:4.5vh!important}
      html[data-theme] .play.ed-play:not(.ed-review):has(.board--conduit){--plate-width:90vh!important}html[data-theme] .play.ed-play:not(.ed-review) .board{--size:min(100%,calc(80vh*var(--cols)/var(--rows)))!important}html[data-theme] .play.ed-play:not(.ed-review) .board--conduit{--size:min(100%,calc(90vh*var(--cols)/var(--rows)))!important}`,
    styles: Object.fromEntries(Object.keys(look).map(k => [k, { run: run(k) }])),
  });
})();
