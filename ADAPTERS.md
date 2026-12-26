# How an adapter works

The channel opens each live game at `play/<id>/…`. `site/sw.js` fetches the game's own page and puts `site/shim/shim.js`
and `site/shim/adapters/<id>.js` in front of the game's code. The shim gives the game a blank pretend storage (saves are safe),
silence, a size limit, and `window.TV`, a kit for pressing buttons and keys. The adapter is what makes a game play itself.
Nothing in the game's own repo changes.

    TV.adapter({
      store: { 'some-key': {...} },        // starting localStorage, e.g. skip a tutorial or begin with a rich, good-looking save
      css: '.hud{display:none!important}', // hide clutter
      start: async (T, style) => {},       // optional: shared start
      styles: { calm: { run: async T => { …; T.ready(); T.chapter('Short title'); … } } },  // returns when the run is over
    });

The kit: `wait until $ $$ seen text click press tapAt drag key down up letGo ptr css fade ready chapter failed rnd pick store` (read shim.js).
`T.ready()` as soon as the first good picture is on screen (never on a title screen or loading screen).
`T.fade(fn)` cuts to a new place behind black. Classic-script globals of the game (`window.X`, top-level `const` via plain name in the adapter's
later-run functions) are reachable; ES-module internals are not, so use what the game exposes, its buttons and its keys.

Rules: at least three clearly different styles where the game has the depth; at most one short caption; minimal text on screen;
eased camera; no dead time over 5 seconds unless the view is worth it; no title screens, menus or tutorials left showing;
buttons may not exist or be wired up yet when the page has just loaded, so check that a press worked and try again.
Never spend credits, call a paid service or send anything.

Test with `tools/ci.sh` (real browser on GitHub, software graphics, so 3D runs at 1 to 5 frames a second: use small w/h such as 640x360 for heavy 3D,
the game's lowest quality setting via `&` in a test-only `query`, and later times). It prints a folder with a contact sheet per job. Look at the sheets.
