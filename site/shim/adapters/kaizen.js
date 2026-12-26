// Kaizen, laid out for a wide screen and played through its own buttons. Each run is a different way of doing business.
(() => {
  const wait = ['shibuya', 'sugamo', 'shinagawa', 'ueno', 'ikebukuro', 'akihabara', 'ebisu', 'shinjuku'];
  const save = { golf: { partner: true, won: wait.slice(0, 1), share: 3, cut: 1, stamps: 0 }, alone: { partner: false, won: wait.slice(0, 2), share: 7, cut: 0, stamps: 2 }, neon: { partner: false, won: wait.slice(0, 5), share: 19, cut: 0, stamps: 5 }, waffle: { partner: true, won: wait.slice(0, 3), share: 8, cut: 3, stamps: 0 } };
  const how = { golf: [.94, 'Tanaka-san knows a caddie', 5], alone: [.9, 'Licences, one stamp at a time', 5], neon: [.92, 'After dark in Akihabara', 5], waffle: [.6, 'Nodding along', 4] };
  const Q = new URLSearchParams(location.search), key = save[Q.get('style')] ? Q.get('style') : Object.keys(save)[Math.random() * 4 | 0];
  const play = k => async T => {
    const [skill, title, mins] = how[k], F = T.$('#frame'), size = () => { const z = innerHeight / 640; F.style.zoom = z; F.style.setProperty('width', innerWidth / z + 'px', 'important'); F.style.setProperty('height', innerHeight / z + 'px', 'important'); };
    size(); addEventListener('resize', size);
    await T.until(() => T.$('#play'), 20000); T.press(T.$('#play')); await T.wait(500); T.ready(); T.chapter(title);
    const { hand } = await import(new URL('../hand.js', TV_BASE)), H = hand('#fff3d6', 34), say = s => s.replace(/\s+/g, ' ').trim(), real = new Set(DISTRICTS.flatMap(d => d.foe.real.map(r => say(new DOMParser().parseFromString(r.t, 'text/html').body.textContent))));
    let panned = '', done = false; const tap = async (el, ms) => { await T.wait(ms); if (!el.isConnected) return; H.to(el); await T.wait(430); if (!el.isConnected) return; H.tap(); T.press(el); };
    for (const end = performance.now() + mins * 60000; performance.now() < end && !done;) {
      await T.wait(120);
      const $ = T.$, app = $('#app'), c = app.classList;
      if (c.contains('battle')) {
        const bub = $('#bub p'), call = $('#cw'), cards = T.$$('.hcard:not(.played)');
        if (call && bub && !$('.goL,.goR,.fade')) { const ok = Math.random() < skill, v = real.has(say(bub.textContent)) === ok; if (k === 'waffle' && Math.random() < .08) { await T.wait(3000); continue; } await tap($(v ? '#cr' : '#cw'), T.rnd(700, 1500)); await T.wait(500); }
        else if (cards.length && !$('.hcard.played')) { const low = parseFloat($('#credbar').style.width) < 45, shield = $('#fshield.on'); const val = e => +e.querySelector('.seal').textContent + (e.querySelector('.heal') && low ? 22 : 0) + (e.querySelector('.breaks') && shield ? 20 : 0) + (e.classList.contains('buzz') ? 5 : 0) - (e.querySelector('.cost:not(.heal)') && low ? 25 : 0); await tap(cards.sort((a, b) => val(b) - val(a))[0], T.rnd(900, 1500)); await T.wait(700); }
        else if ($('#whygo')) { await tap($('#whygo'), 2600); await T.wait(400); }
        continue;
      }
      if (c.contains('map')) {
        const w = $('.mapwrap'), n = $('.stop.next'); if (n && w && panned !== n.dataset.go) { panned = n.dataset.go; const y = +(/translate\([\d.-]+ ([\d.-]+)/.exec(n.getAttribute('transform')) || [0, 370])[1] / 740, h = w.offsetHeight, H0 = F.clientHeight, top = Math.max(H0 - h, Math.min(0, H0 / 2 - y * h)); w.style.transform = `translateY(${(H0 - h) / 2}px)`; void w.offsetWidth; w.style.transition = 'transform 1.6s cubic-bezier(.4,0,.2,1)'; w.style.transform = `translateY(${top}px)`; }
        await tap($('.stop.next circle:not(.ring)') || $('#go'), 2100); if ($('#go') && c.contains('map')) T.press($('#go')); await T.wait(400);
      } else if (c.contains('pick')) { const f = $('.prod.fit') || T.pick(T.$$('.prod')); await tap(k === 'waffle' && Math.random() < .5 ? T.pick(T.$$('.prod')) : f, 1300); await T.wait(300); }
      else if (c.contains('partner')) await tap($(save[k].partner ? '#pyes' : '#pno'), 1400);
      else if (c.contains('ending')) { await T.wait(6000); done = true; }
      else if ($('#go')) { await tap($('#go'), 1700); await T.wait(300); }
    }
  };
  const TV_BASE = document.currentScript.src;
  TV.adapter({
    store: { 'kaizen-v1': { seenHint: true, watch: false, ...save[key] } },
    css: `#watchpill,#topbtns,.key,.call kbd{display:none!important}
      #frame{max-height:none!important;top:0!important;transform:none!important;border:0!important;border-radius:0!important;box-shadow:none!important}
      .bgfull,.topart{overflow:hidden}.bgfull>.scene,.topart>.scene{position:absolute;left:0;width:100%!important;height:249%!important;top:-84%}
      .topart{height:100%!important;border:0!important}.topart::after{background:linear-gradient(#0000 0,#1c1a2666 60%,#1c1a2699)!important}
      .foe-wrap{right:11%!important;top:4%!important;width:auto!important;height:74%}.me-wrap{left:11%!important;top:32%!important;width:auto!important;height:52%}
      .foeplate{left:20px!important;top:18px!important;width:270px!important}.meplate{right:auto!important;left:20px!important;top:auto!important;bottom:18px;width:230px!important}
      .bubblezone{top:7%!important;left:27%!important;right:30%!important}.bubble::before,.bubble::after{display:none}
      .dock{left:50%!important;right:auto!important;width:480px;margin-left:-240px}.hand .hcard{max-height:none!important;aspect-ratio:5/7!important}.hcard b{font-size:13px!important}.dock{bottom:8px!important}.hand{width:400px;margin:0 auto}
      .shieldfx{left:-4%!important}.callstamp{top:46%!important}
      .mapwrap{inset:auto!important;left:12%!important;top:0!important;width:76%;height:250%;will-change:transform}.mapwrap .art{inset:0!important;width:100%!important;height:100%!important}.map .mapgo{display:none!important}.maphead{right:auto!important;width:330px}
      .map{background:#e8d6ac!important}
      .pick{padding:0 14px!important;background:none!important}.pickhead,.prods,.hintline{position:relative;z-index:2}.pickhead{align-self:center;background:var(--paper2);border:3px solid var(--ink);border-radius:16px;padding:8px 26px 10px}.prods{width:720px;margin:0 auto;gap:18px!important}.hintline{display:none}
      .partner{padding:0 16px!important}.partner>h2,.choices{position:relative;z-index:2}.partner>h2{align-self:center;background:var(--paper2);border:3px solid var(--ink);border-radius:16px;padding:8px 24px}.choices{width:560px;margin:0 auto}
      .meishi .foebig{top:3%!important;height:64%!important}.card-meishi{top:62%!important}.wants{display:none}`,
    styles: Object.fromEntries(Object.keys(how).map(k => [k, { run: play(k) }])),
  });
})();
