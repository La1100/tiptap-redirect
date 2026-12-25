/* TipTap × BHT — podrška za starije mobitele (iPhone od iOS 12, stariji Android). Na novima ne radi ništa.
   Ubacuje ga tools/lagano.py na početak svake stranice. */
(function () {
  if (!window.structuredClone) window.structuredClone = function (o) { return o === undefined ? o : JSON.parse(JSON.stringify(o)); };
  if (!Object.fromEntries) Object.fromEntries = function (l) { var o = {}; Array.from(l).forEach(function (e) { o[e[0]] = e[1]; }); return o; };
  if (!Promise.allSettled) Promise.allSettled = function (l) { return Promise.all(Array.from(l).map(function (p) { return Promise.resolve(p).then(function (v) { return { status: 'fulfilled', value: v }; }, function (e) { return { status: 'rejected', reason: e }; }); })); };
  if (!String.prototype.matchAll) String.prototype.matchAll = function (r) { var a = [], m; r = new RegExp(r.source, r.flags); while ((m = r.exec(this))) { a.push(m); if (!m[0]) r.lastIndex++; } return a[Symbol.iterator](); };
  if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function () { this.textContent = ''; this.append.apply(this, arguments); };

  /* razmak "gap" u flex redovima (iOS prije 14.5, Chrome prije 84): isti razmak preko margina */
  function run() {
    var t = document.createElement('div'), i; t.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
    t.appendChild(document.createElement('i')); t.appendChild(document.createElement('i')); document.body.appendChild(t); i = t.scrollHeight === 1; document.body.removeChild(t);
    if (i) return;
    document.documentElement.classList.add('nogap');
    var q = false, busy = false;
    function px(v) { return parseFloat(v) || 0; }
    function fix(e) {
      var c = getComputedStyle(e), f = c.display, k, g, col, wrap, n = 0, s, last = null;
      if (e.tagName === 'BUTTON' && /grid/.test(f)) { e.style.display = 'flex'; e.style.alignItems = 'center'; e.style.justifyContent = 'center'; return; }
      if (f !== 'flex' && f !== 'inline-flex') return;
      col = /^column/.test(c.flexDirection); wrap = c.flexWrap === 'wrap'; g = px(col ? c.rowGap : c.columnGap); s = px(c.rowGap);
      if (!g && !s) return;
      for (k = e.firstChild; k; k = k.nextSibling) {
        if (k.nodeType === 3) { if (k.textContent.trim()) { if (last && !last._gapT && g) { last.style[col ? 'marginBottom' : 'marginRight'] = g + 'px'; last._gapT = 1; } n++; last = null; } continue; }
        if (k.nodeType !== 1) continue;
        var d = getComputedStyle(k); if (d.display === 'none' || d.position === 'absolute' || d.position === 'fixed') continue;
        var side = col ? 'marginTop' : 'marginLeft';
        if (n++ && !k._gap && g && !(wrap && k.offsetWidth >= e.clientWidth - 1)) { var m = px(d[side]); if (m <= g) { k.style[side] = (m + g) + 'px'; } k._gap = 1; }
        if (wrap && !col && s && !k._gapB) { k.style.marginBottom = (px(d.marginBottom) + s) + 'px'; k._gapB = 1; }
        last = k;
      }
    }
    function all() { q = false; busy = true; var l = document.body.querySelectorAll('*:not(path):not(i)'), j; for (j = 0; j < l.length; j++) if (!l[j].closest('svg')) fix(l[j]); setTimeout(function () { busy = false; }, 0); }
    function plan() { if (!q) { q = true; requestAnimationFrame(all); } }
    all(); new MutationObserver(function (r) { if (!busy || r.some(function (x) { return x.addedNodes.length; })) plan(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
