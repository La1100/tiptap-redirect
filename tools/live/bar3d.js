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
  const load = () => mod || (mod = import(SRC).then(m => { m.onLost(izgubi, vrati); return m; }).catch(e => { mod = null; throw e; }));
  /* izgubljen 3D: pričekaj da ga mobitel vrati (dok je stranica u pozadini, koliko god treba), tek onda prijeđi na crteže */
  let izgubljen = false, rok = 0; const odustani = () => { clearTimeout(rok); if (!izgubljen) return; if (document.hidden) { rok = setTimeout(odustani, 3000); return; } dead = true; [...ACT].forEach(s => s.fail()); };
  const izgubi = () => { izgubljen = true; clearTimeout(rok); rok = setTimeout(odustani, 3000); }, vrati = () => { clearTimeout(rok); izgubljen = false; if (dead) return; ACT.forEach(s => { s.stamp = 0; if (s.o && s !== live) s.slika(); }); if (live) live.paint(); kick(); };
  const st = document.createElement('style'); st.textContent = `
.b3-cv{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .35s;pointer-events:none}
.b3-on>.b3-cv{opacity:1}
.b3-wait:not(.b3-on)>.b3-cv{opacity:1;background:radial-gradient(38% 34% at 50% 58%,rgba(240,205,130,.2),transparent 72%);animation:b3w 1.7s ease-in-out infinite}
@keyframes b3w{50%{opacity:.35}}
.stage>.b3-cv,.hero-ico>.b3-cv{-webkit-mask:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent),linear-gradient(#0000,#000 5%,#000 93%,#0000);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent),linear-gradient(#0000,#000 5%,#000 93%,#0000);mask-composite:intersect}
.stage.b3-on,.stage.b3-wait{background:none}
.stage.b3-on,.stage.b3-wait{overflow:visible;margin-bottom:42px}
.stage.b3-on .tap{right:46px;left:4px;bottom:-27px;font-size:12px;letter-spacing:.03em}
.stage>.b3-re{bottom:-41px}
.stage.b3-on:not(.b3-end) .tap,.stage.b3-wait .tap{opacity:0;animation:none}
@media (max-width:359px){.stage.b3-on.ex .tap{display:none}}
.stage.b3-on .glass,.stage.b3-wait .glass{display:none}
.stage .links,.stage .orb,.stage .tap{z-index:2}
.hero-ico.b3-on,.hero-ico.b3-wait{display:block;position:relative;height:330px;background:none;overflow:hidden;touch-action:pan-y;cursor:pointer}
.hero-ico.b3-on>:not(.b3-cv):not(.b3-re),.hero-ico.b3-wait>:not(.b3-cv):not(.b3-re){display:none}

.b3-pipa{position:relative;height:380px;touch-action:pan-y}
.b3-pipa.b3-on+.pourbox,.b3-pipa.b3-wait+.pourbox{display:none}
.b3-pipa{margin-bottom:-380px;visibility:hidden}.b3-pipa.b3-on,.b3-pipa.b3-wait{margin-bottom:6px;visibility:visible}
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
.tk-scene.b3-on>.tk-back,.tk-scene.b3-on>.tk-items,.tk-scene.b3-on>.tk-ice,.tk-scene.b3-on>.tk-front,.tk-scene.b3-on>.tk-fx,.tk-scene.b3-on>.tk-led,.tk-scene.b3-on>.tk-led2,.tk-scene.b3-on>.tk-up,.tk-scene.b3-on>.b3-old,.tk-scene.b3-on .tk-plane,.tk-scene.b3-wait>.tk-back,.tk-scene.b3-wait>.tk-items,.tk-scene.b3-wait>.tk-ice,.tk-scene.b3-wait>.tk-front,.tk-scene.b3-wait>.tk-fx,.tk-scene.b3-wait>.tk-led,.tk-scene.b3-wait>.tk-led2,.tk-scene.b3-wait>.tk-up,.tk-scene.b3-wait>.b3-old,.tk-scene.b3-wait .tk-plane{display:none!important}
@media (prefers-reduced-motion:reduce){.b3-cv,.b3-cap,.b3-re{transition:none}.b3-wait>.b3-cv{animation:none!important}}`; document.head.appendChild(st);

  /* Pokreće se samo jedna scena odjednom i crta se izravno na ekran: zajedničko 3D platno (G) seli se u nju, a ostale miruju na zadnjoj slici.
     Prepisivanje svake sličice s 3D platna na obično platno iPhone jako usporava, pa se radi samo kad scena stane. */
  const DPR = devicePixelRatio || 1, slab = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4, CEKAJ = 9000;
  let Q = Math.min(slab ? 1.5 : 2, DPR), raf = 0, last = 0, nacrtano = 0, live = null, G = null, mirno = RM;
  const sheetOpen = () => document.body.classList.contains('lock');
  /* oštrina se spušta samo ako to stvarno pomaže; štednja baterije na iPhoneu drži 30 sličica u sekundi i to nije sporost */
  const mj = { d: [], preskoci: 8, prije: 0, gotovo: false };
  function mjeri(dt) {
    if (mj.gotovo || dt > 400) return; if (mj.preskoci > 0) { mj.preskoci--; return; } mj.d.push(dt); if (mj.d.length < 20 && !(mj.d.length >= 8 && dt > 90)) return;
    const m = mj.d.slice().sort((a, b) => a - b)[mj.d.length >> 1]; mj.d = []; mj.preskoci = 3;
    if (m < 24) { mj.prije = 0; return; }
    if (Q > 1.01) { if (!mj.prije) { mj.prije = m; mj.q0 = Q; } Q = Math.max(1, Q * (m > 45 ? .6 : .8)); return; }
    if (m > 85) { mirno = true; for (const s of ACT) if (s.o) s.smiri(); return; }        // jako slab mobitel: gotova slika umjesto trzanja
    if (m < 37 && mj.prije && m > mj.prije * .88) Q = Math.min(mj.q0, 1.5); mj.gotovo = true;
  }
  /** koja se scena pokreće: u otvorenom prozoru samo njegova, inače ona koja se najviše vidi */
  function odaberi() {
    if (mirno) return; const sh = sheetOpen(); let n = null; for (const s of ACT) if (s.o && s.vis && (!sh || s.host.closest('.sheet.on')) && (!n || s.udio > n.udio || (s === live && s.udio >= n.udio))) n = s;
    if (n && n !== live) { if (live) live.zamrzni(); live = n; mj.preskoci = 8; mj.d = []; G = n.m.platno(); G.className = 'b3-cv'; G.setAttribute('aria-hidden', 'true'); n.stamp = 0; n.paint(); n.host.insertBefore(G, n.cv); n.cv.style.visibility = 'hidden'; }
    radi = !!n; if (n) kick();
  }
  let radi = false;
  function loop(now) {
    raf = 0; const s = live; if (!s || !radi || document.hidden || mirno) return; raf = requestAnimationFrame(loop);
    const dt = now - last; if (dt < 11) return; const lijeno = s.t > s.o.T + 4 && s.e === s.eT && Math.abs(s.yawT - s.yaw) < .01; if (lijeno && now - nacrtano < 30) return;
    if (!lijeno) mjeri(dt); last = nacrtano = now; if (live === s && s.o && !mirno && !izgubljen) s.step(now);
  }
  const kick = () => { if (!raf && live && radi && !mirno) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', () => { ACT.forEach(s => s.stamp = 0); if (!document.hidden && live && live.o) live.paint(); kick(); });
  const IO = new IntersectionObserver(es => { es.forEach(e => { const s = e.target._b3s; if (s) { s.vis = e.isIntersecting; s.udio = e.intersectionRatio; s.stamp = 0; } }); odaberi(); }, { threshold: [0, .12, .3, .5, .7, .9] });
  const RO = window.ResizeObserver ? new ResizeObserver(es => es.forEach(e => { const s = e.target._b3s; if (!s) return; const w = s.w, h = s.h; s.mjere(); if (s.o && s.w && (w !== s.w || h !== s.h)) { if (s === live) s.paint(); else s.slika(); } })) : null;
  new MutationObserver(() => odaberi()).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  /* složene scene ostaju u memoriji (zadnjih nekoliko), pa se ista ponuda u kartici i u prozoru ne slaže dvaput */
  const SPR = new Map(), KOLIKO = slab ? 3 : 6;
  const pusti = k => { const z = SPR.get(k); if (z) { z.n--; cisti(); } };
  const cisti = () => { for (const [k, z] of SPR) { if (SPR.size <= KOLIKO) return; if (z.n > 0 || !z.o) continue; SPR.delete(k); z.o.dispose(); } };
  function uzmi(k, m, make) {
    let z = SPR.get(k); if (z) { SPR.delete(k); SPR.set(k, z); } else { z = { n: 0, o: null }; SPR.set(k, z); z.p = Promise.resolve(make(m)).then(o => m.spremi(o)).then(o => z.o = o); z.p.catch(() => SPR.delete(k)); }
    z.n++; cisti(); return z.p;
  }

  class Stage {
    constructor(host, key, make, o = {}) {
      Object.assign(this, { host, key, vis: false, udio: 0, t: 0, e: 0, eT: 0, yaw: 0, yawT: 0, stamp: 0, onFail: o.fail, onEnd: o.end }); host._b3s = this; host.classList.add('b3-wait');
      this.cv = document.createElement('canvas'); this.cv.className = 'b3-cv'; this.cv.setAttribute('aria-hidden', 'true'); if (o.before) host.insertBefore(this.cv, o.before); else host.appendChild(this.cv);
      this.sat = setTimeout(() => { if (!this.o) this.fail(); }, CEKAJ); ACT.add(this);
      this.ready = load().then(m => { if (dead) throw 0; if (this.gone) return; this.m = m; this.drzi = true; return uzmi(key, m, make); }).then(x => {
        if (this.gone || !x) return; clearTimeout(this.sat); this.o = x; this.mjere(); if (mirno) this.smiri(); else this.slika(); host.classList.add('b3-on'); host.classList.remove('b3-wait'); IO.observe(host); if (RO) RO.observe(host); return this;
      }).catch(e => { if (e && window.console) console.warn('bar3d', e); this.fail(); });
    }
    mjere() { this.w = this.host.clientWidth; this.h = this.host.clientHeight; }
    crtaj() { if (izgubljen || !this.o) return false; if (!RO || !this.w) this.mjere(); if (!this.w || !this.h) return false; this.m.crtaj(this.o, this.w, this.h, Q, this.t, this.e, this.yaw); return true; }
    paint() { if (this === live) this.crtaj(); else this.slika(); }
    /** nepomična slika na vlastitom platnu; ako se platno upravo koristi drugdje, odmah vrati onu sličicu */
    slika() { if (this === live) { this.crtaj(); return; } if (this.crtaj()) this.m.snimi(this.cv); if (live && live.o) live.crtaj(); }
    zamrzni() { if (this.o && this.host.isConnected && this.crtaj()) this.m.snimi(this.cv); this.cv.style.visibility = ''; }
    smiri() { if (live === this) { live = null; G.remove(); this.cv.style.visibility = ''; } this.t = this.o.T + 2; this.e = this.eT; this.slika(); if (this.cap) this.cap(); this.kraj(); }
    kraj() { if (this.ended) return; this.ended = true; this.host.classList.add('b3-end'); if (this.onEnd) this.onEnd(); }
    step(now) {
      if (!this.host.isConnected) { this.stop(); return; } const dt = this.stamp ? Math.min(.05, (now - this.stamp) / 1000) : 0; this.stamp = now; this.t += dt;
      const k = 1 - Math.exp(-dt * 7); this.e += (this.eT - this.e) * k; if (Math.abs(this.eT - this.e) < .002) this.e = this.eT; this.yaw += (this.yawT - this.yaw) * (1 - Math.exp(-dt * 10));
      this.crtaj(); if (this.cap) this.cap(); if (this.t >= this.o.T) this.kraj();
    }
    seek(t) { this.t = t; this.stamp = 0; if (mirno) { if (this.o) this.smiri(); return; } if (this.o && t < this.o.T) { this.ended = false; this.host.classList.remove('b3-end'); } kick(); }
    explode(on) { this.eT = on ? 1 : 0; if (on && this.o && this.t < this.o.T) { this.t = this.o.T; this.kraj(); } if (mirno && this.o) { this.e = this.eT; this.slika(); } }
    stop() { if (this.gone) return; this.gone = true; clearTimeout(this.sat); ACT.delete(this); IO.unobserve(this.host); if (RO) RO.unobserve(this.host); if (live === this) { live = null; radi = false; if (this.host.isConnected && this.o && !dead) this.zamrzni(); G.remove(); } if (this.drzi) pusti(this.key); this.o = null; }
    fail() { const f = !this.failed && !this.gone; this.failed = true; this.stop(); if (!f) return; this.host.classList.remove('b3-on', 'b3-end', 'b3-wait'); this.cv.remove(); if (this.onFail) this.onFail(); }
  }
  /* vodoravno povlačenje okreće čašu */
  function drag(el, s) { let x0 = null, y0 = 0; el.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = s.yawT; s.moved = 0; }); el.addEventListener('pointermove', e => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 6) s.moved = 1; s.yawT = y0 + d / 130; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, () => { if (x0 != null) { x0 = null; s.yawT = Math.round(s.yawT / (Math.PI * 2)) * Math.PI * 2; } }); }
  const RE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/></svg>';
  let cur = null; const bezBoce = new Set();
  /* točeno pivo: 3D pipa umjesto crteža; gumbi 0,25 / 0,5 i "ponovi" ostaju isti */
  function pipa(it, d, h) {
    const box = d.querySelector('.pourbox'); if (!box) return; const w = document.createElement('div'); w.className = 'b3-pipa'; let mo = null;
    const mk = () => { if (cur) cur.stop(); w.textContent = ''; w.classList.remove('b3-on', 'b3-end', 'b3-wait'); const size = box.dataset.size; if (!w.parentNode) box.parentNode.insertBefore(w, box); const s = cur = new Stage(w, 't:' + it.id + size, m => m.piceIz(it, { ingredients: h.I, L: h.L, amt: h.amt, fold: h.fold, size }, null), { fail() { if (mo) mo.disconnect(); w.remove(); } }); drag(w, s); w.dataset.size = size; };
    mk(); mo = new MutationObserver(() => { if (dead || !cur || cur.host !== w || cur.failed) return; if (w.dataset.size === box.dataset.size && cur.o) cur.seek(0); else mk(); }); mo.observe(box, { childList: true });
  }
  const gumb = (lang, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'b3-re'; b.setAttribute('aria-label', lang === 'hr' ? 'Ponovi animaciju' : 'Replay'); b.innerHTML = RE; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); return b; };
  /* boca žestokog: kibla s ledom, čaše i sok koji ide uz nju; gumb "Čaša" vraća pripremu jednog pića */
  function boca(it, d, h, el, p) {
    const hr = h.lang === 'hr', K = TT_COMBOS[0], mx = p.mix && h.img[p.mix.id] ? p.mix : null; let sw = null;
    const cisto = () => { if (el.classList.contains('b3-on') || el.classList.contains('b3-wait')) el.style.minHeight = '330px'; el.querySelectorAll('.b3-cv,.b3-re').forEach(x => x.remove()); el.classList.remove('b3-on', 'b3-end', 'b3-wait'); };
    const casa = () => { if (cur) cur.stop(); cisto(); window.TTB.pice(it, d, h); };
    const mk = () => {
      if (cur) cur.stop(); cisto(); const sl = [photo(it, d), mx ? slika(mx.id, h.img[mx.id]) : null];
      const s = cur = new Stage(el, 'b:' + it.id + h.lang, async m => { const o = await m.bocaIz({ it, mix: mx, theme: K.theme, logo: K.logo, garn: p.garn, straw: p.straw ? ['#f4e6c4', '#c89a3c'] : null, clear: p.clear }, { fold: h.fold }, sl); if (o) return o; bezBoce.add(it.id); return m.piceIz(it, { ingredients: h.I, L: h.L, amt: h.amt, fold: h.fold }, await sl[0]); }, { fail() { if (sw) sw.remove(); } });
      s.ready.then(() => { if (!sw || !s.o) return; if (bezBoce.has(it.id)) sw.remove(); else sw.classList.add('on'); }); drag(el, s); el.appendChild(gumb(h.lang, () => s.seek(0))); el.onclick = () => { if (cur === s && !s.moved && s.ended) s.seek(0); };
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
      const src = R ? null : photo(it, d), lang = h.lang; const s = cur = new Stage(el, 'p:' + it.id + lang, async m => m.piceIz(it, { ingredients: h.I, L: h.L, amt: h.amt, fold: h.fold }, await src), {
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
      if (dead) return; const sp = c.kind === 'special', fxc = el.querySelector('.tk-fx'), fx = api.fx; [...el.children].slice([...el.children].indexOf(el.querySelector('.tk-front')) + 1).forEach(x => { if (x !== fxc) x.classList.add('b3-old'); });
      const o = { play: api.play, pop: api.pop, vis: api.vis, stop: api.stop }, F = {}; let s = null, cekaPop = false, vidi = false;
      // stari crtež se ne prikazuje ni na trenutak, a njegova petlja miruje; vraća se samo ako 3D ne uspije
      el.classList.add('b3-wait'); for (const k of ['start', 'intro', 'pop', 'open', 'close']) if (fx[k]) { F[k] = fx[k]; fx[k] = () => { }; }
      const staro = () => { s = null; Object.assign(fx, F); api.play = o.play; api.pop = o.pop; api.vis = o.vis; api.stop = o.stop; el.classList.remove('b3-wait'); if (vidi) { o.vis(true); o.play(); } };
      const mk = () => { if (s) return; if (dead) { staro(); return; } s = new Stage(el, 'k:' + c.id, kombo(c), { fail: staro }); s.cap = () => { if (cekaPop && s.t >= 1.55) { cekaPop = false; o.pop(); } }; };
      api.play = () => { cekaPop = false; o.play(); if (s) s.seek(0); };
      api.pop = () => { if (!sp) return; cekaPop = true; if (s && s.o) s.cap(); };
      api.vis = v => { vidi = v; if (v) mk(); api.vis === o.vis ? 0 : o.vis(v); }; api.stop = () => { o.stop(); if (s) { s.stop(); s = null; } };
    }
  };
  const kombo = c => m => (window.TTSL ? TTSL.ready : Promise.resolve()).then(() => m.kiblaIz(c));
  /** oštra fotografija ako postoji (../hi), inače sličica iz cjenika */
  function photo(it, d) { const im = d.querySelector('.hero-ico img'); return slika(it.id, im ? im.getAttribute('src') : null); }
  function slika(id, b0) {
    const H = window.TT_HI, e = H && H.m && H.m[id], base = b0 && window.TTSL ? TTSL.url(b0) : b0; if (!e || !window.TTX || !TTX.hi) return base;
    let bv = null; Promise.resolve(base).then(v => { bv = v; }); const hi = TTX.hi(e[0]).then(o => (o && o[e[1]]) || base).catch(() => base); let kasni = 0;
    hi.then(u => { if (kasni && u !== bv) { const s = cur; if (s && s.ready) s.ready.then(() => { if (cur === s && s.o && !dead) s.m.novaSlika(s.o, u).then(() => kick()); }); } });
    return Promise.race([hi, new Promise(r => setTimeout(() => { kasni = 1; r(base); }, 2500))]);
  }
  /* kad se stranica smiri, unaprijed složi ponude ovog lokala: prvo otvaranje je tada odmah glatko */
  const mir = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 2500 }) : setTimeout(r, 300)));
  async function zagrij() { const m = await load(); if (slab || /3g/.test(net.effectiveType || '')) return; for (const c of (window.TT_COMBOS || []).slice(0, 4)) { await mir(); if (dead) return; const k = 'k:' + c.id; if (SPR.has(k)) continue; await uzmi(k, m, kombo(c)); pusti(k); } }
  addEventListener('load', () => setTimeout(() => mir().then(zagrij).catch(() => { }), 900));
})();
