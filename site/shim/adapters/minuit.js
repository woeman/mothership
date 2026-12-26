// Minuit: its own watch mode, one way out of Paris a run.
(() => {
  const go = n => async T => {
    await T.until(() => { const l = T.$('#loading'); return T.$('#bWatch') && T.seen(T.$('#bWatch')) && (!l || !T.seen(l) || +getComputedStyle(l).opacity < .1); }, 90000); await T.wait(800);
    if (n) { T.$('#bMore').click(); await T.wait(200); const p = T.$$('#plans [role=radio]')[n]; if (p) p.click(); await T.wait(200); }
    T.$('#bWatch').click(); await T.wait(1500); await T.until(() => { const l = T.$('#loading'); return !l || !T.seen(l) || +getComputedStyle(l).opacity < .1; }, 60000);
    T.ready(); T.chapter('Pépin slips out'); await T.until(() => T.seen(T.$('#end')), 900000, 1000); await T.wait(6000);
  };
  const styles = {}; ['first', 'second', 'third', 'fourth', 'fifth'].forEach((k, i) => { styles[k] = { run: go(i) }; });
  TV.adapter({ css: '#tools,#skip,#watchBadge,#prompt,#nudge,#lesson{display:none!important}', styles });
})();
