/* TipTap × BHT — veza cjenika i 3D bara (/v/bar/bar3d.<hash>.js, učitava se tek kad treba).
   Putanja mora biti apsolutna: stranica se otvara kao /v/q-club, bez kose crte na kraju.
   Ako mobitel nema WebGL ili se datoteka ne učita, ostaju dosadašnji crteži. */
(function () {
  'use strict';
  const SRC = '__BAR3D__', RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ok = (() => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; } })();
  const net = navigator.connection || {};
  if (!ok || net.saveData || /2g/.test(net.effectiveType || '') || (navigator.deviceMemory || 4) < 1) return;   // štednja podataka, jako spora veza ili jako slab mobitel: ostaju crteži
  let mod = null, dead = false; const ACT = new Set();
  const load = () => mod || (mod = import(SRC).then(m => { m.onLost(() => { dead = true; [...ACT].forEach(s => s.fail()); }); return m; }).catch(e => { mod = null; throw e; }));
  const st = document.createElement('style'); st.textContent = `
.b3-cv{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .35s;pointer-events:none}
.b3-on .b3-cv{opacity:1}
.stage>.b3-cv,.hero-ico>.b3-cv{-webkit-mask:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent),linear-gradient(#0000,#000 5%,#000 93%,#0000);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent),linear-gradient(#0000,#000 5%,#000 93%,#0000);mask-composite:intersect}
.stage.b3-on{background:none}
.stage.b3-on .tap{right:44px;left:12px;font-size:12px;letter-spacing:.03em}
.stage.b3-on:not(.b3-end) .tap{opacity:0;animation:none}
@media (max-width:359px){.stage.b3-on.ex .tap{display:none}}
.stage.b3-on .glass{display:none}
.stage .links,.stage .orb,.stage .tap{z-index:2}
.hero-ico.b3-on{display:block;position:relative;height:330px;background:none;overflow:hidden;touch-action:pan-y;cursor:pointer}
.hero-ico.b3-on>:not(.b3-cv):not(.b3-re){display:none}

.b3-pipa{position:relative;height:380px;touch-action:pan-y}
.b3-pipa.b3-on+.pourbox{display:none}
.b3-pipa{margin-bottom:-380px;visibility:hidden}.b3-pipa.b3-on{margin-bottom:6px;visibility:visible}
.b3-cap{position:absolute;z-index:3;left:14px;top:12px;max-width:46%;pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s;text-shadow:0 1px 8px #000,0 0 2px #000}
.b3-cap.on{opacity:1;transform:none}
.b3-cap b{display:block;font-size:16px;line-height:1.2;font-weight:700}
.b3-cap i{display:block;font-style:normal;font-size:14px;color:var(--gold2);margin-top:2px}
.b3-re{position:absolute;z-index:4;right:2px;bottom:2px;width:44px;height:44px;border:0;background:none;color:var(--gold2);display:grid;place-items:center;opacity:0;pointer-events:none;transition:opacity .3s;cursor:pointer}
.b3-seg{display:none;margin:0 auto 12px;width:max-content;padding:3px;border-radius:999px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.b3-seg.on{display:flex}
.b3-seg button{min-width:92px;height:40px;padding:0 18px;border:0;border-radius:999px;background:none;color:var(--muted);font:inherit;font-size:15px;font-weight:700;cursor:pointer;transition:background-color .2s,color .2s}
.b3-seg button[aria-pressed=true]{background:var(--gold2);color:#17120a}
.b3-end .b3-re{opacity:.85;pointer-events:auto}
.b3-re svg{width:22px;height:22px}
.tk-scene.b3-on>.tk-back,.tk-scene.b3-on>.tk-items,.tk-scene.b3-on>.tk-ice,.tk-scene.b3-on>.tk-front,.tk-scene.b3-on>.tk-fx,.tk-scene.b3-on>.tk-led,.tk-scene.b3-on>.tk-led2,.tk-scene.b3-on>.tk-up,.tk-scene.b3-on>.b3-old,.tk-scene.b3-on .tk-plane{display:none!important}
@media (prefers-reduced-motion:reduce){.b3-cv,.b3-cap,.b3-re{transition:none}}`; document.head.appendChild(st);

  /* jedna petlja za sve vidljive scene; kad je mobitel spor, smanji se oštrina pa broj sličica */
  let raf = 0, last = 0, Q = Math.min(2.5, devicePixelRatio || 1), slow = 0, fast = 0, skip = 0;
  const sheetOpen = () => document.body.classList.contains('lock');
  function loop(now) {
    raf = 0; const dt = now - last; last = now; let any = false;
    if (dt < 250 && dt > 0) { if (dt > 30) { slow++; fast = 0; } else if (++fast > 90) slow = fast = 0; if (slow > 14) { slow = 0; if (Q > 1.05) Q = Math.max(1, Q - .35); else skip = 1; } }
    for (const s of ACT) { if (!s.vis || !s.o || document.hidden) continue; if (!s.sheet && sheetOpen()) { s.stamp = 0; any = true; continue; } any = true; if (skip && (s.f = (s.f || 0) + 1) % 2) continue; s.step(now); }
    if (any) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', () => { ACT.forEach(s => s.stamp = 0); kick(); });
  const IO = new IntersectionObserver(es => es.forEach(e => { const s = e.target._b3s; if (s) { s.vis = e.isIntersecting; s.stamp = 0; if (s.vis) kick(); } }), { threshold: [0, .12] });

  class Stage {
    constructor(host, make, o = {}) {
      Object.assign(this, { host, vis: false, sheet: !!host.closest('.sheet'), t: 0, e: 0, eT: 0, yaw: 0, yawT: 0, stamp: 0, onFail: o.fail, onEnd: o.end, run: o.run !== false }); host._b3s = this;
      this.cv = document.createElement('canvas'); this.cv.className = 'b3-cv'; this.cv.setAttribute('aria-hidden', 'true'); if (o.before) host.insertBefore(this.cv, o.before); else host.appendChild(this.cv);
      ACT.add(this); this.ready = load().then(m => { if (dead) throw 0; this.m = m; return make(m); }).then(x => { if (this.gone) { x.dispose(); return; } this.o = x; if (RM) { this.t = x.T + 2; this.ended = true; } this.paint(0); host.classList.add('b3-on'); if (RM) { host.classList.add('b3-end'); if (this.onEnd) this.onEnd(); } else { IO.observe(host); } return this; }).catch(e => { if (e && window.console) console.warn('bar3d', e); this.fail(); });
    }
    paint() { const w = this.host.clientWidth, h = this.host.clientHeight; if (w && h) this.m.render(this.o, this.cv, w, h, Q, this.t, this.e, this.yaw); }
    step(now) {
      if (!this.host.isConnected) { this.stop(); return; } const dt = this.stamp ? Math.min(.05, (now - this.stamp) / 1000) : 0; this.stamp = now; if (this.run) this.t += dt;
      const k = 1 - Math.exp(-dt * 7); this.e += (this.eT - this.e) * k; if (Math.abs(this.eT - this.e) < .002) this.e = this.eT; this.yaw += (this.yawT - this.yaw) * (1 - Math.exp(-dt * 10));
      this.paint(); if (this.cap) this.cap(); if (!this.ended && this.t >= this.o.T) { this.ended = true; this.host.classList.add('b3-end'); if (this.onEnd) this.onEnd(); }
    }
    seek(t) { this.t = t; this.stamp = 0; if (this.o && t < this.o.T) { this.ended = false; this.host.classList.remove('b3-end'); } if (RM && this.o) { this.t = this.o.T + 2; this.paint(); } else kick(); }
    explode(on) { this.eT = on ? 1 : 0; if (on && this.o && this.t < this.o.T) { this.t = this.o.T; this.ended = true; this.host.classList.add('b3-end'); } if (RM && this.o) { this.e = this.eT; this.paint(); } }
    stop() { this.gone = true; ACT.delete(this); IO.unobserve(this.host); if (this.o) this.o.dispose(); this.o = null; }
    fail() { const f = !this.failed; this.failed = true; this.stop(); this.host.classList.remove('b3-on', 'b3-end'); this.cv.remove(); if (f && this.onFail) this.onFail(); }
  }
  /* vodoravno povlačenje okreće čašu */
  function drag(el, s) { let x0 = null, y0 = 0; el.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = s.yawT; s.moved = 0; }); el.addEventListener('pointermove', e => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 6) s.moved = 1; s.yawT = y0 + d / 130; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, () => { if (x0 != null) { x0 = null; s.yawT = Math.round(s.yawT / (Math.PI * 2)) * Math.PI * 2; } }); }
  const RE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/></svg>';
  let cur = null;
  /* točeno pivo: 3D pipa umjesto crteža; gumbi 0,25 / 0,5 i "ponovi" ostaju isti */
  function pipa(it, d, h) {
    const box = d.querySelector('.pourbox'); if (!box) return; const w = document.createElement('div'); w.className = 'b3-pipa'; let mo = null;
    const mk = () => { if (cur) cur.stop(); w.textContent = ''; w.classList.remove('b3-on', 'b3-end'); const size = box.dataset.size; if (!w.parentNode) box.parentNode.insertBefore(w, box); const s = cur = new Stage(w, m => m.piceIz(it, { ingredients: h.I, L: h.L, amt: h.amt, fold: h.fold, size }, null), { fail() { if (mo) mo.disconnect(); w.remove(); } }); drag(w, s); w.dataset.size = size; };
    mk(); mo = new MutationObserver(() => { if (dead || !cur || cur.host !== w || cur.failed) return; if (w.dataset.size === box.dataset.size && cur.o) cur.seek(0); else mk(); }); mo.observe(box, { childList: true });
  }
  const gumb = (lang, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'b3-re'; b.setAttribute('aria-label', lang === 'hr' ? 'Ponovi animaciju' : 'Replay'); b.innerHTML = RE; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); return b; };
  /* boca žestokog: kibla s ledom, čaše i sok koji ide uz nju; gumb "Čaša" vraća pripremu jednog pića */
  function boca(it, d, h, el, p) {
    const hr = h.lang === 'hr', K = TT_COMBOS[0], mx = p.neat ? null : p.par.find(x => !/cijeden/.test(x.id) && h.img[x.id]); let sw = null;
    const cisto = () => { if (el.classList.contains('b3-on')) el.style.minHeight = '330px'; el.querySelectorAll('.b3-cv,.b3-re').forEach(x => x.remove()); el.classList.remove('b3-on', 'b3-end'); };
    const casa = () => { if (cur) cur.stop(); cisto(); window.TTB.pice(it, d, h); };
    const mk = () => {
      if (cur) cur.stop(); cisto(); const sl = [photo(it, d), mx ? slika(mx.id, h.img[mx.id]) : null];
      const s = cur = new Stage(el, async m => { const o = await m.bocaIz({ it, mix: mx, theme: K.theme, logo: K.logo, garn: p.garn, straw: p.straw ? ['#f4e6c4', '#c89a3c'] : null, clear: p.clear }, { fold: h.fold }, sl); if (o) return o; if (sw) sw.remove(); return m.piceIz(it, { ingredients: h.I, L: h.L, amt: h.amt, fold: h.fold }, await sl[0]); }, { fail() { if (sw) sw.remove(); } });
      s.ready.then(() => { if (sw && s.o) sw.classList.add('on'); }); drag(el, s); el.appendChild(gumb(h.lang, () => s.seek(0))); el.onclick = () => { if (cur === s && !s.moved && s.ended) s.seek(0); };
    };
    if (p.glass) {
      sw = document.createElement('div'); sw.className = 'b3-seg'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', hr ? 'Prikaz' : 'View');
      [[hr ? 'Boca' : 'Bottle', mk], [hr ? 'Čaša' : 'Glass', casa]].forEach(([t, f], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', String(!i)); b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') === 'true') return; [...sw.children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); el.onclick = null; f(); }); sw.appendChild(b); });
      el.parentNode.insertBefore(sw, el.nextSibling);
    }
    mk();
  }
  window.TTB = {
    /** detalj pića; za recepte vraća sceni kontrolu "Rastavi" */
    view(it, d, h) {
      if (cur) { cur.stop(); cur = null; } if (dead) return; const el = d.querySelector('.hero-ico'), p = el && window.TTP && window.TT_COMBOS && TT_COMBOS[0] && TTP.za(it, h.by); if (p) boca(it, d, h, el, p); else this.pice(it, d, h);
    },
    pice(it, d, h) { if (it.pour) { pipa(it, d, h); return; } const R = !!it.recipe, el = d.querySelector(R ? '#stage' : '.hero-ico'); if (!el) return;
      const src = R ? null : photo(it, d), lang = h.lang; const s = cur = new Stage(el, async m => m.piceIz(it, { ingredients: h.I, L: h.L, amt: h.amt, fold: h.fold }, await src), {
        before: R ? el.firstChild : null, fail() { if (R) { el._b3 = null; if (h.open()) h.explode(el, true); } }, end() { if (R && h.open() && !s.touched) setTimeout(() => { if (h.open() && s.ended && !s.touched && !s.gone) h.explode(el, true); }, RM ? 0 : 1300); }
      }); drag(el, s);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'b3-re'; b.setAttribute('aria-label', lang === 'hr' ? 'Ponovi animaciju' : 'Replay'); b.innerHTML = RE; el.appendChild(b); b.addEventListener('click', e => { e.stopPropagation(); if (R && el.classList.contains('ex')) h.explode(el, false); s.touched = false; s.seek(0); });
      if (!R) { el.onclick = () => { if (cur === s && !s.moved && s.ended) s.seek(0); }; return; }
      const c = document.createElement('div'); c.className = 'b3-cap'; c.setAttribute('aria-hidden', 'true'); el.appendChild(c); let now = null;
      s.cap = () => { const q = s.e < .05 && s.o.caps.find(x => s.t >= x.t0 && s.t < x.t1); if (q === now) return; now = q; if (q) { c.textContent = ''; const n = document.createElement('b'); n.textContent = q.name; c.appendChild(n); if (q.amt) { const a = document.createElement('i'); a.textContent = q.amt; c.appendChild(a); } } c.classList.toggle('on', !!q); };
      el._b3 = { get swallow() { return s.moved; }, explode(on) { s.touched = true; s.explode(on); } };
    },
    /** ponuda za stol: 3D kibla preko postojeće pozadine i sata */
    combo(api, c, el) {
      if (dead) return; const sp = c.kind === 'special', fx = el.querySelector('.tk-fx'); [...el.children].slice([...el.children].indexOf(el.querySelector('.tk-front')) + 1).forEach(x => { if (x !== fx) x.classList.add('b3-old'); }); let s = null, want = 0;
      const mk = () => { if (s || dead) return; s = new Stage(el, m => (window.TTSL ? TTSL.ready : Promise.resolve()).then(() => m.kiblaIz(c)), {}); s.t = want; }; const o = { play: api.play, pop: api.pop, vis: api.vis, stop: api.stop };
      api.play = () => { o.play(); want = 0; if (s) s.seek(0); }; api.pop = () => { o.pop(); if (s && sp) s.seek(1.55); else want = 1.55; };
      api.vis = v => { if (v) mk(); o.vis(v); if (s) s.sheet = !!el.closest('.sheet'); }; api.stop = () => { o.stop(); if (s) { s.stop(); s = null; } };
    }
  };
  /** oštra fotografija ako postoji (../hi), inače sličica iz cjenika */
  function photo(it, d) { const im = d.querySelector('.hero-ico img'); return slika(it.id, im ? im.getAttribute('src') : null); }
  function slika(id, b0) {
    const H = window.TT_HI, e = H && H.m && H.m[id], base = b0 && window.TTSL ? TTSL.url(b0) : b0; if (!e || !window.TTX || !TTX.hi) return base;
    let bv = null; Promise.resolve(base).then(v => { bv = v; }); const hi = TTX.hi(e[0]).then(o => (o && o[e[1]]) || base).catch(() => base); let kasni = 0;
    hi.then(u => { if (kasni && u !== bv) { const s = cur; if (s && s.ready) s.ready.then(() => { if (cur === s && s.o && !dead) s.m.novaSlika(s.o, u).then(() => kick()); }); } });
    return Promise.race([hi, new Promise(r => setTimeout(() => { kasni = 1; r(base); }, 2500))]);
  }
  addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(() => load().catch(() => { })), 1200));
})();
