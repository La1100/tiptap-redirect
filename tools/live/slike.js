/* TipTap × BHT — slike stižu nakon teksta: cjenik se otvori odmah, a slike se ubace kad se učita paket
   (/v/slike/<lokal>.<hash>.js, izrađuje ga tools/lagano.py). Ako veza pukne, pokušava ponovno. */
(function () {
  'use strict';
  const SRC = '__SLIKE__', B = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#s';
  let S = null, ok; const ready = new Promise(r => { ok = r; });
  const real = u => typeof u === 'string' && S && u.indexOf(B) === 0 ? S[+u.slice(B.length)] : null;
  const walk = o => { for (const k in o) { const x = o[k]; if (typeof x === 'string') { const r = real(x); if (r) o[k] = r; } else if (x && typeof x === 'object') walk(x); } };
  const dom = root => {
    for (const e of root.querySelectorAll('img[src^="data:image/gif"]')) { const r = real(e.getAttribute('src')); if (r) e.src = r; }
    for (const e of root.querySelectorAll('image')) for (const a of ['href', 'xlink:href']) { const r = real(e.getAttribute(a)); if (r) e.setAttribute(a, r); }
  };
  window.TTSL = {
    ready,
    /** prava adresa slike (čeka paket ako još nije stigao) */
    url: u => typeof u === 'string' && u.indexOf(B) === 0 ? ready.then(() => real(u) || u) : Promise.resolve(u),
    put(list) {
      if (S) return; S = list; walk(IMG); if (window.TT_TILE) walk(window.TT_TILE); if (window.TT_COMBOS) walk(window.TT_COMBOS);
      dom(document); document.documentElement.classList.add('slike'); ok();
      const m = new MutationObserver(() => dom(document)); m.observe(document.body || document.documentElement, { childList: true, subtree: true }); setTimeout(() => m.disconnect(), 20000);
    }
  };
  let n = 0, t = 0;
  const load = () => { clearTimeout(t); if (S) return; const s = document.createElement('script'); s.async = true; s.src = SRC; s.onerror = () => { s.remove(); if (n++ < 6) t = setTimeout(load, 800 * n * n); }; document.head.appendChild(s); };
  load(); addEventListener('online', () => { if (!S) { n = 0; load(); } });
})();
