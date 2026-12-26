// A small lantern-coloured pointer that glides to whatever the autoplay is about to press, so it reads as somebody playing.
export function hand(colour = '#ffe2a0', size = 30) {
  let el = null, x = innerWidth * .6, y = innerHeight * .6;
  const make = () => {
    el = document.createElement('div'); el.id = 'tv-hand';
    el.style.cssText = `position:fixed;left:0;top:0;width:${size}px;height:${size}px;margin:-${size / 2}px 0 0 -${size / 2}px;border-radius:50%;z-index:2147483000;pointer-events:none;opacity:0;` +
      `background:radial-gradient(circle,${colour}cc 0 18%,${colour}44 40%,transparent 70%);box-shadow:0 0 0 1.5px ${colour}bb,0 0 18px ${colour}88;transition:transform .42s cubic-bezier(.3,.8,.3,1),opacity .3s`;
    document.documentElement.append(el);
  };
  const at = () => `translate(${x}px,${y}px)`;
  let hide = 0;
  return {
    to(a, b) { if (!el) make(); if (typeof a !== 'number') { const r = a.getBoundingClientRect(); b = r.top + r.height / 2; a = r.left + r.width / 2; } x = a; y = b; el.style.opacity = 1; el.style.transform = at(); clearTimeout(hide); hide = setTimeout(() => { el.style.opacity = 0; }, 2600); },
    tap() { if (el) el.animate([{ transform: at() + ' scale(1)' }, { transform: at() + ' scale(.55)' }, { transform: at() + ' scale(1.35)' }, { transform: at() + ' scale(1)' }], { duration: 340, easing: 'ease-out' }); },
    off() { if (el) el.style.opacity = 0; },
  };
}
