/* =====================================================================
   RESTORAN CITADELA · TipTap demo — „Kako nastaje”
   Kratke filmske scene za specijalitete kuće, crtane u kodu (canvas):
   vatra, žar, iskre, para i dim su čestice, sve ostalo su oblici.
   Scena se pokaže kad gost prvi put otvori specijalitet, a gumb
   „Pogledajte kako nastaje” je ponavlja. Bez videa i bez AI snimki.
   Simulacija ide u fiksnim koracima (1/60 s) sa zadanim sjemenom,
   pa ista sekunda uvijek izgleda isto (CIT_RIT.frameAt za provjeru).
   ===================================================================== */
(function () {
'use strict';
const TAU = Math.PI * 2, DT = 1 / 60;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eOut = t => 1 - Math.pow(1 - clamp(t), 3);
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const mix = (c1, c2, t) => `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
const mixA = (c1, c2, t, a) => `rgba(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))},${a})`;
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const nz = (x, s = 0) => (Math.sin(x * 1.7 + s) + Math.sin(x * 2.9 + s * 1.3) * .6 + Math.sin(x * 5.3 + s * .7) * .3) / 1.9; // glatki šum −1…1

// ---------------------------------------------------------------- spriteovi (mekane točke)
const SPR = {};
function sprite(name, rgb, hard = .0) {
  if (SPR[name]) return SPR[name];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(clamp(hard + .25), `rgba(${rgb},.75)`); g.addColorStop(.6, `rgba(${rgb},.22)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (SPR[name] = c);
}
const S_HOT = () => sprite('hot', '255,236,170', .1), S_FIRE = () => sprite('fire', '255,140,36'), S_RED = () => sprite('red', '210,58,14'), S_EMB = () => sprite('emb', '255,170,60', .3),
  S_SMOKE = () => sprite('smoke', '120,108,98'), S_STEAM = () => sprite('steam', '236,228,214'), S_GLOW = () => sprite('glow', '255,150,60');

// ---------------------------------------------------------------- čestice
function Parts() { this.a = []; }
Parts.prototype.add = function (p) { this.a.push(p); };
Parts.prototype.step = function (dt, f) { const a = this.a; for (let i = a.length - 1; i >= 0; i--) { const p = a[i]; p.age += dt; if (p.age >= p.life) { a.splice(i, 1); continue; } if (f) f(p, dt); p.x += p.vx * dt; p.y += p.vy * dt; } };

// vatra: plamenovi su kratkoživuće mekane točke koje se dižu i hlade (bijelo → narančasto → crveno → ništa)
function fireStep(F, R, dt, em, power) {
  const n = em.rate * power * dt; let k = Math.floor(n) + (R() < n % 1 ? 1 : 0);
  while (k--) { const u = R() * 2 - 1, x = em.x + u * em.w * (0.55 + R() * .45); F.add({ x, y: em.y + R() * 10, vx: -u * 18 + (R() - .5) * 20, vy: -(120 + R() * 140) * (em.lift || 1) * (0.7 + power * .4), age: 0, life: .45 + R() * .5 * (1 - Math.abs(u) * .5), s: (em.size || 46) * (0.6 + R() * .7) * (1 - Math.abs(u) * .35), ph: R() * 9 }); }
  F.step(dt, (p, d) => { p.vx += nz(p.age * 6 + p.ph) * 90 * d - (p.x - em.x) * .9 * d; p.vy -= 60 * d; });
}
function fireDraw(c, F) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const p of F.a) {
    const t = p.age / p.life, s = p.s * (t < .15 ? lerp(.55, 1, t / .15) : lerp(1, .25, (t - .15) / .85)), a = t < .1 ? t / .1 : 1 - t;
    const img = t < .16 ? S_HOT() : t < .55 ? S_FIRE() : S_RED();
    c.globalAlpha = clamp(a * (t < .16 ? .55 : t < .55 ? .62 : .5)); c.drawImage(img, p.x - s * .8, p.y - s * 1.5, s * 1.6, s * 2.6);
  }
  c.restore();
}
function emberStep(E, R, dt, em, rate) {
  const n = rate * dt; let k = Math.floor(n) + (R() < n % 1 ? 1 : 0);
  while (k--) E.add({ x: em.x + (R() * 2 - 1) * em.w, y: em.y, vx: (R() - .5) * 40, vy: -(90 + R() * 180), age: 0, life: 1.4 + R() * 1.8, s: 1.6 + R() * 2.6, ph: R() * 20 });
  E.step(dt, (p, d) => { p.vx += nz(p.age * 2.5 + p.ph) * 120 * d; p.vy *= (1 - .35 * d); });
}
function emberDraw(c, E) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const p of E.a) { const t = p.age / p.life, fl = .6 + .4 * Math.sin(p.age * 22 + p.ph); c.globalAlpha = clamp((1 - t) * fl); const s = p.s * 4; c.drawImage(S_EMB(), p.x - s, p.y - s, s * 2, s * 2); c.fillStyle = `rgba(255,${Math.round(230 - t * 120)},${Math.round(150 - t * 120)},${clamp(1 - t)})`; c.beginPath(); c.arc(p.x, p.y, p.s * .55, 0, TAU); c.fill(); }
  c.restore();
}
// para i dim: velike, prozirne, polako rastu i razlijevaju se
function vapourStep(V, R, dt, em, rate) {
  const n = rate * dt; let k = Math.floor(n) + (R() < n % 1 ? 1 : 0);
  while (k--) { const a = R() * TAU, r = Math.sqrt(R()); V.add({ x: em.x + Math.cos(a) * r * em.rx, y: em.y + Math.sin(a) * r * (em.ry || 10), vx: (R() - .5) * 18, vy: -(28 + R() * 40) * (em.lift || 1), age: 0, life: (em.life || 3.4) * (0.7 + R() * .6), s: (em.size || 40) * (.6 + R() * .6), ph: R() * 30 }); }
  V.step(dt, (p, d) => { p.vx += nz(p.age * .9 + p.ph) * 26 * d; p.s += (em.grow || 26) * d; });
}
function vapourDraw(c, V, img, alpha) {
  c.save();
  for (const p of V.a) { const t = p.age / p.life, a = (t < .2 ? t / .2 : 1 - (t - .2) / .8) * alpha; c.globalAlpha = clamp(a); c.drawImage(img, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
  c.restore();
}
function glow(c, x, y, r, a, rgb = '255,138,48') {
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.45, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function vignette(c, W, H, k = .78) {
  const g = c.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .2, W / 2, H * .55, Math.max(W, H) * .8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(6,4,3,${k})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- zajednički predmeti
// cjepanice ispod vatre (s užarenim krajevima)
function logs(c, list, heat) {
  for (const L of list) {
    c.save(); c.translate(L.x, L.y); c.rotate(L.r);
    const g = c.createLinearGradient(0, -L.h / 2, 0, L.h / 2); g.addColorStop(0, '#4a3524'); g.addColorStop(.5, '#2c1f15'); g.addColorStop(1, '#140d08');
    c.fillStyle = g; c.beginPath(); c.roundRect(-L.w / 2, -L.h / 2, L.w, L.h, L.h / 2); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const y = -L.h / 2 + L.h * (i + .7) / 6; c.beginPath(); c.moveTo(-L.w / 2 + 14 + i * 9, y); c.lineTo(L.w / 2 - 20 - i * 7, y + (i % 2 ? 2 : -2)); c.stroke(); }
    // užareni dio prema sredini vatre
    const hg = c.createLinearGradient(L.hot * L.w / 2, 0, 0, 0); hg.addColorStop(0, `rgba(255,120,30,${.85 * heat})`); hg.addColorStop(1, 'rgba(255,90,20,0)');
    c.globalCompositeOperation = 'lighter'; c.fillStyle = hg; c.beginPath(); c.roundRect(-L.w / 2, -L.h / 2, L.w, L.h, L.h / 2); c.fill();
    c.restore();
  }
}
// žar: polje užarenih komadića koje diše
function emberBed(c, x, y, rx, ry, t, heat, R0) {
  c.save();
  c.save(); c.translate(x, y); c.scale(1, ry / rx * 1.6);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(255,120,40,${.5 * heat})`); g.addColorStop(.5, `rgba(170,50,14,${.3 * heat})`); g.addColorStop(1, 'rgba(60,20,8,0)');
  c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
  const R = rng(R0 || 7);
  for (let i = 0; i < 140; i++) {
    const a = R() * TAU, r = Math.sqrt(R()), px = x + Math.cos(a) * r * rx * .92, py = y + Math.sin(a) * r * ry * .8, s = 4 + R() * 9, ph = R() * 30;
    const h = clamp((.55 + .45 * Math.sin(t * (1.5 + R() * 2) + ph)) * heat * (1 - r * .75));
    if (r > .8 && R() < .5) continue;
    c.fillStyle = mix([40, 16, 8], [255, 150, 50], h); c.beginPath(); c.ellipse(px, py, s, s * .55, R() * 3, 0, TAU); c.fill();
  }
  c.restore();
}
// tlo noću, s toplim odsjajem vatre
function ground(c, y, fx, fy, heat) {
  const g = c.createLinearGradient(0, y - 40, 0, y + 600); g.addColorStop(0, '#1a120c'); g.addColorStop(1, '#070504');
  c.fillStyle = g; c.fillRect(-3000, y - 40, 6000, 2000);
  glow(c, fx, fy, 520, .22 * heat);
}

// ---------------------------------------------------------------- SCENA 1 · fiš paprikaš u kotliću
const FIS = {
  dur: 12.5,
  beats: [{ t: .5, k: 'Specijalitet kuće', l: ['Kotlić nad otvorenom vatrom.'] }, { t: 4.2, l: ['Šaran, som i štuka.', 'Po receptu obitelji Lazar.'] }, { t: 8, l: ['Ljuta papričica.', 'Domaća tjestenina.'] }],
  beats_en: [{ t: .5, k: 'House speciality', l: ['A cauldron over an open fire.'] }, { t: 4.2, l: ['Carp, catfish and pike.', 'The Lazar family recipe.'] }, { t: 8, l: ['Hot pepper.', 'Homemade noodles.'] }],
  init() {
    const R = rng(11), st = { R, F: new Parts(), F2: new Parts(), E: new Parts(), V: new Parts(), S: new Parts(), B: [], drops: [], bits: [], rip: [] };
    // komadi ribe padaju u kotlić (4,4 – 6,2 s), feferoni (8,2 s)
    const kinds = [['saran', '#efd9c6', '#c99a7c'], ['som', '#f3e6da', '#bfa894'], ['stuka', '#eadccb', '#a8a07e']];
    for (let i = 0; i < 7; i++) { const k = kinds[i % 3]; st.bits.push({ t0: 4.4 + i * .26 + R() * .1, x: [-120, 40, -40, 120, -150, 80, -10][i], ry: [-14, 16, -2, -10, 10, 2, 22][i], w: 56 + R() * 18, h: 30 + R() * 10, rot: R() * 3, c1: k[1], c2: k[2], ph: R() * 9, kind: 'riba', in: false }); }
    for (let i = 0; i < 2; i++) st.bits.push({ t0: 8.2 + i * .4, x: -50 + i * 110, ry: (R() - .5) * 10, w: 96, h: 20, rot: R() * 3, c1: '#cfd65a', c2: '#7d8f2a', ph: R() * 9, kind: 'feferon', in: false });
    return st;
  },
  step(st, t, dt) {
    const R = st.R, heat = eOut(ramp(t, .2, 2.6)) * (1 + .12 * nz(t * 3.1));
    fireStep(st.F, R, dt, { x: 0, y: 312, w: 150, rate: 260, size: 40, lift: 1.25 }, heat);
    fireStep(st.F2, R, dt, { x: 0, y: 300, w: 215, rate: 70, size: 26, lift: 1.1 }, heat * .9);
    emberStep(st.E, R, dt, { x: 0, y: 270, w: 110 }, 9 * heat);
    const boil = clamp(ramp(t, 1.6, 4) * .55 + ramp(t, 6.5, 9) * .45);
    vapourStep(st.V, R, dt, { x: 0, y: 36, rx: 170, ry: 30, size: 44, life: 3.6, grow: 30 }, 5 + boil * 14);
    vapourStep(st.S, R, dt, { x: 0, y: 220, rx: 100, ry: 10, size: 50, life: 3, lift: 1.4, grow: 34 }, 2.5 * heat);
    // mjehurići na površini
    let nb = (1 + boil * 22) * dt; while (R() < nb) { nb -= 1; const a = R() * TAU, r = Math.sqrt(R()) * .86; st.B.push({ x: Math.cos(a) * r * 190, y: 42 + Math.sin(a) * r * 36, age: 0, life: .35 + R() * .5, s: 3 + R() * 7 * (.4 + boil) }); }
    st.B.forEach(b => b.age += dt); st.B = st.B.filter(b => b.age < b.life + .35);
    // komadi i pljuskovi
    for (const b of st.bits) {
      if (t < b.t0 || b.in) continue;
      const ft = t - b.t0, y = -420 + 980 * ft * ft;
      if (y >= 40 + b.ry) { b.in = true; b.inT = t; st.rip.push({ x: b.x, y: 42 + b.ry, age: 0 }); for (let i = 0; i < 9; i++) st.drops.push({ x: b.x, y: 40 + b.ry, vx: (R() - .5) * 260, vy: -(160 + R() * 260), age: 0, life: .7, s: 2 + R() * 3.5 }); }
    }
    st.rip.forEach(r => r.age += dt); st.rip = st.rip.filter(r => r.age < 1.1);
    st.drops.forEach(d => { d.age += dt; d.vy += 1100 * dt; d.x += d.vx * dt; d.y += d.vy * dt; }); st.drops = st.drops.filter(d => d.age < d.life && d.y < 60);
    st.heat = heat; st.boil = boil;
  },
  draw(c, st, t) {
    const heat = st.heat || 0, fl = .85 + .15 * nz(t * 7.3);
    // noćno nebo i tlo
    const sky = c.createLinearGradient(0, -900, 0, 330); sky.addColorStop(0, '#060505'); sky.addColorStop(1, '#140d09'); c.fillStyle = sky; c.fillRect(-3000, -2000, 6000, 2400);
    treeline(c, 250, 9);
    mist(c, t, 250);
    ground(c, 330, 0, 300, heat * fl);
    // tronožac (stražnja noga)
    pole(c, 0, -440, 60, 330, 15, '#22170f', '#120b07');
    // vatra iza kotlića i cjepanice
    emberBed(c, 0, 336, 240, 34, t, heat, 5);
    logs(c, [{ x: -70, y: 318, w: 270, h: 30, r: .2, hot: 1 }, { x: 80, y: 322, w: 260, h: 28, r: -.24, hot: -1 }, { x: 0, y: 336, w: 300, h: 26, r: .03, hot: 1 }], heat);
    fireDraw(c, st.F);
    emberDraw(c, st.E);
    glow(c, 0, 250, 380, .55 * heat * fl);
    // dim iza
    vapourDraw(c, st.S, S_SMOKE(), .18);
    // lanac i ručka
    chain(c, 0, -430, 0, -150, t);
    c.strokeStyle = '#2a2520'; c.lineWidth = 7; c.beginPath(); c.moveTo(-205, 30); c.bezierCurveTo(-200, -150, 200, -150, 205, 30); c.stroke();
    c.strokeStyle = 'rgba(255,170,90,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-203, 22); c.bezierCurveTo(-196, -140, 196, -140, 203, 22); c.stroke();
    // kotlić
    cauldron(c, heat * fl);
    fireDraw(c, st.F2);
    // površina paprikaša
    stew(c, st, t);
    // para
    vapourDraw(c, st.V, S_STEAM(), .11 + .07 * (st.boil || 0));
    // komadi u letu
    for (const b of st.bits) { if (t < b.t0 || b.in) continue; const ft = t - b.t0; piece(c, b, b.x, -420 + 980 * ft * ft, b.rot + ft * 4); }
    c.fillStyle = '#b83a18'; for (const d of st.drops) { c.globalAlpha = 1 - d.age / d.life; c.beginPath(); c.arc(d.x, d.y, d.s, 0, TAU); c.fill(); } c.globalAlpha = 1;
    // prednje noge tronošca
    pole(c, 0, -440, -380, 360, 17, '#3a281a', '#180f09'); pole(c, 0, -440, 380, 360, 17, '#3a281a', '#180f09');
    c.fillStyle = '#16100b'; c.beginPath(); c.arc(0, -440, 16, 0, TAU); c.fill();
  }
};
// šuma i magla u daljini (Baranja noću)
function treeline(c, y, seed, col, k = 1) {
  const R = rng(seed); c.fillStyle = col || '#0d0a08'; c.fillRect(-3000, y - 20, 6000, 90);
  for (let x = -1500; x <= 1500; x += 26 + R() * 30) { const r = (26 + R() * 46 + Math.max(0, Math.sin(x * .003)) * 30) * k, tall = R() < .15 ? 1.9 : 1; c.beginPath(); c.ellipse(x, y - r * tall * .7, r * .8, r * tall, 0, 0, TAU); c.fill(); }
}
function mist(c, t, y) {
  c.save(); c.globalAlpha = .045;
  for (let i = 0; i < 7; i++) { const x = ((i * 360 + t * (12 + i * 3)) % 2500) - 1250; c.drawImage(S_STEAM(), x - 460, y - 130 + (i % 3) * 20, 920, 260); }
  c.restore();
}
function pole(c, x1, y1, x2, y2, w, c1, c2) {
  const g = c.createLinearGradient(x1 - w, 0, x1 + w, 0); g.addColorStop(0, c1); g.addColorStop(1, c2);
  c.strokeStyle = g; c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.strokeStyle = 'rgba(255,150,70,.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x1 + 3, y1); c.lineTo(x2 + 3, y2); c.stroke();
}
function chain(c, x1, y1, x2, y2, t) {
  const n = 12, sw = Math.sin(t * .8) * 1.2;
  for (let i = 0; i < n; i++) {
    const k = (i + .5) / n, x = lerp(x1, x2, k) + sw * k, y = lerp(y1, y2, k);
    c.save(); c.translate(x, y); if (i % 2) c.scale(.45, 1); c.strokeStyle = '#2f2924'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 8, 13, 0, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,170,100,.22)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(-2, -1, 7, 12, 0, Math.PI * .9, Math.PI * 1.5); c.stroke(); c.restore();
  }
  c.strokeStyle = '#2f2924'; c.lineWidth = 6; c.beginPath(); c.arc(x2, y2 + 12, 12, Math.PI * 1.1, Math.PI * 2.1); c.stroke();
}
function cauldron(c, heat) {
  c.save();
  const body = new Path2D(); body.moveTo(-212, 36); body.bezierCurveTo(-214, 150, -120, 236, 0, 238); body.bezierCurveTo(120, 236, 214, 150, 212, 36); body.closePath();
  const g = c.createLinearGradient(-220, 0, 220, 0); g.addColorStop(0, '#0d0b0a'); g.addColorStop(.28, '#2b2622'); g.addColorStop(.5, '#1a1714'); g.addColorStop(1, '#0a0908');
  c.fillStyle = g; c.fill(body);
  c.clip(body);
  // čađa i toplina odozdo
  const h = c.createRadialGradient(0, 300, 20, 0, 300, 260); h.addColorStop(0, `rgba(255,120,40,${.55 * heat})`); h.addColorStop(.5, `rgba(160,50,16,${.25 * heat})`); h.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalCompositeOperation = 'lighter'; c.fillStyle = h; c.fillRect(-260, 0, 520, 300);
  c.globalCompositeOperation = 'source-over';
  const sp = c.createLinearGradient(-170, 40, -90, 200); sp.addColorStop(0, 'rgba(255,240,220,.16)'); sp.addColorStop(1, 'rgba(255,240,220,0)');
  c.fillStyle = sp; c.beginPath(); c.ellipse(-120, 110, 34, 90, -.35, 0, TAU); c.fill();
  c.globalCompositeOperation = 'lighter'; c.lineWidth = 10;
  const rim = c.createLinearGradient(0, 120, 0, 240); rim.addColorStop(0, 'rgba(255,140,60,0)'); rim.addColorStop(1, `rgba(255,140,60,${.5 * heat})`);
  c.strokeStyle = rim; c.stroke(body);
  c.restore();
  // rub
  c.lineWidth = 14; c.strokeStyle = '#2c2723'; c.beginPath(); c.ellipse(0, 38, 210, 50, 0, 0, TAU); c.stroke();
  c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,200,150,.3)'; c.beginPath(); c.ellipse(0, 32, 214, 52, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  c.fillStyle = '#2c2723'; [-1, 1].forEach(s => { c.beginPath(); c.arc(s * 205, 32, 9, 0, TAU); c.fill(); });
}
function stew(c, st, t) {
  c.save(); c.beginPath(); c.ellipse(0, 40, 200, 44, 0, 0, TAU); c.clip();
  const g = c.createRadialGradient(-30, 34, 10, 0, 40, 210); g.addColorStop(0, '#d9541f'); g.addColorStop(.55, '#b33a14'); g.addColorStop(1, '#5e1a08'); c.fillStyle = g; c.fillRect(-210, -10, 420, 100);
  c.strokeStyle = 'rgba(90,18,6,.35)'; c.lineWidth = 3;
  for (let i = 0; i < 7; i++) { const a = t * .25 + i * .9; c.beginPath(); c.ellipse(Math.sin(i * 2.1) * 60, 40 + Math.cos(i * 1.7) * 12, 40 + i * 18, (40 + i * 18) * .22, 0, a, a + 1.4); c.stroke(); }
  // masne oči paprike koje plove
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) { const x = Math.sin(i * 3.1 + t * .35) * 150, y = 40 + Math.cos(i * 2.3 + t * .27) * 28, r = 6 + (i % 4) * 4; c.fillStyle = 'rgba(255,160,60,.07)'; c.beginPath(); c.ellipse(x, y, r * 1.3, r * .4, 0, 0, TAU); c.fill(); }
  c.globalCompositeOperation = 'source-over';
  // komadi koji plutaju
  for (const b of st.bits) if (b.in) { const k = t - b.inT, bob = Math.sin(t * 2.2 + b.ph) * 2.5, dx = Math.sin(t * .4 + b.ph) * 14; piece(c, b, b.x + dx, 40 + b.ry + bob - Math.max(0, .4 - k) * 20, (b.kind === 'feferon' ? .25 : .12) * Math.sin(b.ph) + Math.sin(t * .6 + b.ph) * .08, true); }
  // mjehurići
  for (const b of st.B) {
    if (b.age < b.life) { const k = b.age / b.life, r = b.s * eOut(k); c.fillStyle = 'rgba(120,28,8,.55)'; c.beginPath(); c.ellipse(b.x, b.y, r, r * .55, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,190,120,.55)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(b.x - r * .2, b.y - r * .15, r * .7, r * .35, 0, Math.PI * 1.1, Math.PI * 1.8); c.stroke(); }
    else { const k = (b.age - b.life) / .35; c.strokeStyle = `rgba(255,170,110,${.5 * (1 - k)})`; c.lineWidth = 1.2; c.beginPath(); c.ellipse(b.x, b.y, b.s * (1 + k * 1.4), b.s * .55 * (1 + k * 1.4), 0, 0, TAU); c.stroke(); }
  }
  for (const r of st.rip) { const k = r.age / 1.1; c.strokeStyle = `rgba(255,180,120,${.6 * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(r.x, r.y, 12 + k * 70, (12 + k * 70) * .25, 0, 0, TAU); c.stroke(); }
  // rub sjene uz stijenku
  const e = c.createRadialGradient(0, 40, 140, 0, 40, 205); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(30,6,2,.75)'); c.fillStyle = e; c.fillRect(-210, -10, 420, 100);
  c.restore();
}
function piece(c, b, x, y, rot, sunk) {
  c.save(); c.translate(x, y); c.rotate(rot); if (sunk) c.scale(1, .72);
  if (b.kind === 'feferon') {
    const g = c.createLinearGradient(-b.w / 2, 0, b.w / 2, 0); g.addColorStop(0, b.c2); g.addColorStop(.4, b.c1); g.addColorStop(1, '#e9c94a');
    c.fillStyle = g; c.beginPath(); c.moveTo(-b.w / 2, 0); c.quadraticCurveTo(-b.w * .1, -b.h * 1.1, b.w / 2, -b.h * .2); c.quadraticCurveTo(-b.w * .05, b.h * .5, -b.w / 2, 0); c.fill();
    c.fillStyle = '#4f6a22'; c.fillRect(-b.w / 2 - 6, -3, 9, 5);
  } else {
    const g = c.createLinearGradient(0, -b.h / 2, 0, b.h / 2); g.addColorStop(0, b.c1); g.addColorStop(1, b.c2);
    const P = new Path2D(); P.moveTo(-b.w / 2, b.h * .2); P.quadraticCurveTo(-b.w / 2, -b.h / 2, 0, -b.h / 2); P.quadraticCurveTo(b.w / 2, -b.h / 2, b.w / 2, b.h * .1); P.quadraticCurveTo(b.w * .1, b.h / 2, -b.w / 2, b.h * .2);
    c.fillStyle = g; c.fill(P); c.save(); c.clip(P);
    c.strokeStyle = 'rgba(150,90,60,.35)'; c.lineWidth = 1; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * b.w * .22 - 4, -b.h * .35); c.quadraticCurveTo(i * b.w * .22 + 4, 0, i * b.w * .22 - 2, b.h * .3); c.stroke(); }
    c.strokeStyle = 'rgba(70,60,55,.75)'; c.lineWidth = 5; c.stroke(P);
    if (sunk) { c.fillStyle = 'rgba(214,92,40,.5)'; c.fillRect(-b.w, -b.h, b.w * 2, b.h * 2); c.fillStyle = 'rgba(176,46,16,.95)'; c.fillRect(-b.w, b.h * .0, b.w * 2, b.h * 2); }
    c.restore();
  }
  c.restore();
}

// ---------------------------------------------------------------- SCENA 2 · šaran u rašljama uz žar
const RAS = {
  dur: 12.5,
  beats: [{ t: .5, k: 'Specijalitet kuće', l: ['Šaran na drvenim rašljama.'] }, { t: 4.4, l: ['Peče se polako, uz žar.'] }, { t: 8.2, l: ['Tako se peče stoljećima.', 'Baranja.'] }],
  beats_en: [{ t: .5, k: 'House speciality', l: ['Carp on a wooden fork.'] }, { t: 4.4, l: ['Slow-roasted by the embers.'] }, { t: 8.2, l: ['Roasted this way for centuries.', 'Baranja.'] }],
  rigs: [{ x: -250, y: 490, r: .15, k: .92 }, { x: 250, y: 490, r: -.15, k: .92 }],
  init() {
    const R = rng(23), st = { R, F: new Parts(), E: new Parts(), S: new Parts(), D: [], spk: new Parts(), nd: 0 };
    st.spots = RAS.rigs.map((_, j) => { const r = rng(40 + j), a = []; for (let i = 0; i < 40; i++) { const e = r() < .55; a.push({ x: (e ? (r() < .5 ? -1 : 1) * (55 + r() * 25) : (r() - .5) * 130), y: (r() - .5) * 330, s: 1.5 + r() * 3.5, c: e ? .9 : r() * .7 }); } return a; });
    return st;
  },
  step(st, t, dt) {
    const R = st.R, heat = eOut(ramp(t, .1, 2.2)) * (1 + .1 * nz(t * 2.7));
    fireStep(st.F, R, dt, { x: 0, y: 352, w: 300, rate: 150, size: 26, lift: .75 }, heat);
    emberStep(st.E, R, dt, { x: 0, y: 340, w: 300 }, 14 * heat);
    vapourStep(st.S, R, dt, { x: 0, y: 320, rx: 260, ry: 14, size: 46, life: 4.2, lift: 1.1, grow: 30 }, 4 * heat);
    // kapi masti s ribe padaju u žar i zacvrče
    st.nd += dt * (ramp(t, 3, 6) * 2.4);
    while (st.nd > 1) { st.nd -= 1; const g = RAS.rigs[Math.floor(R() * 2)], lx = (R() - .5) * 120, ly = -400 + R() * 40, p = rigPt(g, lx, ly); st.D.push({ x: p[0], y: p[1], vy: 0, s: 2.2 + R() * 1.6 }); }
    st.D.forEach(d => { d.vy += 900 * dt; d.y += d.vy * dt; });
    st.D = st.D.filter(d => { if (d.y < 335) return true; for (let i = 0; i < 6; i++) st.spk.add({ x: d.x, y: 335, vx: (R() - .5) * 160, vy: -(120 + R() * 220), age: 0, life: .5 + R() * .5, s: 1.4 + R() * 1.6, ph: R() * 9 }); st.S.add({ x: d.x, y: 330, vx: 0, vy: -50, age: 0, life: 1.6, s: 20, ph: R() * 9 }); return false; });
    st.spk.step(dt, (p, d) => { p.vy += 380 * d; });
    st.heat = heat;
  },
  draw(c, st, t) {
    const heat = st.heat || 0, fl = .85 + .15 * nz(t * 6.1), cook = ease(ramp(t, .8, 11));
    const sky = c.createLinearGradient(0, -900, 0, 330); sky.addColorStop(0, '#050404'); sky.addColorStop(1, '#130c08'); c.fillStyle = sky; c.fillRect(-3000, -2000, 6000, 2400);
    treeline(c, 250, 4); mist(c, t, 240);
    ground(c, 330, 0, 340, heat * fl);
    vapourDraw(c, st.S, S_SMOKE(), .16);
    RAS.rigs.forEach((g, j) => rig(c, g, st.spots[j], cook, heat * fl, t));
    emberBed(c, 0, 352, 340, 40, t, heat, 3);
    logs(c, [{ x: -120, y: 352, w: 260, h: 24, r: .08, hot: 1 }, { x: 130, y: 356, w: 240, h: 22, r: -.1, hot: -1 }], heat * .8);
    fireDraw(c, st.F);
    glow(c, 0, 320, 520, .45 * heat * fl);
    c.fillStyle = '#ffd890'; for (const d of st.D) { c.beginPath(); c.ellipse(d.x, d.y, d.s * .8, d.s * 1.4, 0, 0, TAU); c.fill(); }
    emberDraw(c, st.E); emberDraw(c, st.spk);
  }
};
function rigPt(g, lx, ly) { const k = g.k * .9, cs = Math.cos(g.r), sn = Math.sin(g.r); return [g.x + (lx * cs - ly * sn) * k, g.y + (lx * sn + ly * cs) * k]; }
function rig(c, g, spots, cook, heat, t) {
  c.save(); c.translate(g.x, g.y); c.rotate(g.r); c.scale(g.k * .9, g.k * .9);
  const wood = (x1, y1, x2, y2, w) => { c.lineCap = 'round'; c.strokeStyle = '#3c2a1b'; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = 'rgba(214,170,120,.28)'; c.lineWidth = w * .3; c.beginPath(); c.moveTo(x1 - w * .2, y1); c.lineTo(x2 - w * .2, y2); c.stroke(); };
  // štap i rašlje (dva kraka uz bokove ribe)
  wood(0, 0, 0, -300, 20);
  c.lineCap = 'round'; c.strokeStyle = '#3c2a1b'; c.lineWidth = 14;
  [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(0, -300); c.quadraticCurveTo(sd * 120, -360, sd * 104, -560); c.quadraticCurveTo(sd * 96, -720, sd * 60, -820); c.stroke(); });
  // riba (raspolovljena, otvorena kao knjiga)
  const y0 = -560, P = new Path2D();
  P.moveTo(0, y0 - 230); P.bezierCurveTo(70, y0 - 226, 104, y0 - 150, 100, y0 - 40); P.bezierCurveTo(98, y0 + 80, 70, y0 + 170, 22, y0 + 214);
  P.lineTo(56, y0 + 262); P.quadraticCurveTo(0, y0 + 244, -56, y0 + 262); P.lineTo(-22, y0 + 214);
  P.bezierCurveTo(-70, y0 + 170, -98, y0 + 80, -100, y0 - 40); P.bezierCurveTo(-104, y0 - 150, -70, y0 - 226, 0, y0 - 230); P.closePath();
  c.fillStyle = mix([92, 78, 60], [58, 34, 16], cook); c.fill(P);
  c.save(); c.clip(P);
  // meso
  const F = new Path2D(); F.ellipse(0, y0 - 10, 84, 200, 0, 0, TAU);
  const fg = c.createLinearGradient(0, y0 - 210, 0, y0 + 200); fg.addColorStop(0, mix([150, 120, 108], [188, 118, 48], cook)); fg.addColorStop(1, mix([196, 160, 142], [214, 140, 58], cook));
  c.fillStyle = fg; c.fill(F);
  c.save(); c.translate(0, y0 - 10); c.scale(1, 200 / 84); const vg = c.createRadialGradient(-10, 0, 20, 0, 0, 86); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.75, 'rgba(40,18,6,.12)'); vg.addColorStop(1, 'rgba(40,18,6,.55)'); c.fillStyle = vg; c.beginPath(); c.arc(0, 0, 86, 0, TAU); c.fill(); c.restore();
  // ljuske na rubu kože
  c.strokeStyle = mixA([140, 120, 96], [110, 70, 34], cook, .35); c.lineWidth = 1.2;
  for (let i = 0; i < 26; i++) { const y = y0 - 190 + i * 15; [-1, 1].forEach(sd => { const w = 92 * Math.sqrt(Math.max(0, 1 - Math.pow((y - y0 + 10) / 215, 2))); c.beginPath(); c.arc(sd * w, y, 6, sd > 0 ? Math.PI * .6 : -Math.PI * .4, sd > 0 ? Math.PI * 1.4 : Math.PI * .4); c.stroke(); }); }
  // kralježnica i rebra
  c.strokeStyle = mixA([200, 160, 140], [120, 60, 20], cook, .55); c.lineWidth = 6; c.beginPath(); c.moveTo(0, y0 - 190); c.lineTo(0, y0 + 180); c.stroke();
  c.lineWidth = 1.6; c.strokeStyle = mixA([214, 180, 164], [150, 84, 30], cook, .5);
  for (let i = 0; i < 11; i++) { const y = y0 - 150 + i * 26; [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(sd * 6, y); c.quadraticCurveTo(sd * 46, y - 10, sd * 76, y + 16); c.stroke(); }); }
  // paprika i zapečene mrlje
  for (const sp of spots) { if (sp.c < .6) { c.fillStyle = `rgba(178,40,16,${.5 * ramp(cook, .15, .5)})`; c.beginPath(); c.arc(sp.x, y0 + sp.y * .95, sp.s * .6, 0, TAU); c.fill(); } else { c.fillStyle = `rgba(60,28,10,${.6 * ramp(cook, .5, 1)})`; c.beginPath(); c.ellipse(sp.x, y0 + sp.y, sp.s * 1.6, sp.s, sp.x * .02, 0, TAU); c.fill(); } }
  // sjaj masti i toplina odozdo
  c.globalCompositeOperation = 'lighter';
  const sh = c.createLinearGradient(-60, 0, 20, 0); sh.addColorStop(0, `rgba(255,236,200,${.04 + .1 * cook})`); sh.addColorStop(1, 'rgba(255,236,200,0)'); c.fillStyle = sh; c.beginPath(); c.ellipse(-40, y0 - 40, 26, 150, 0, 0, TAU); c.fill();
  const hb = c.createLinearGradient(0, y0 + 260, 0, y0 - 60); hb.addColorStop(0, `rgba(255,110,36,${.42 * heat})`); hb.addColorStop(1, 'rgba(255,110,36,0)'); c.fillStyle = hb; c.fillRect(-120, y0 - 240, 240, 520);
  c.globalCompositeOperation = 'source-over'; const nt = c.createLinearGradient(0, y0 - 240, 0, y0 + 120); nt.addColorStop(0, 'rgba(8,5,3,.55)'); nt.addColorStop(1, 'rgba(8,5,3,0)'); c.fillStyle = nt; c.fillRect(-120, y0 - 240, 240, 360);
  c.restore();
  // ljuska uz rub
  c.strokeStyle = 'rgba(20,14,10,.55)'; c.lineWidth = 3; c.stroke(P);
  // oči na raspolovljenoj glavi
  [-1, 1].forEach(sd => { c.fillStyle = '#1a120c'; c.beginPath(); c.arc(sd * 40, y0 - 196, 7, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,230,200,.5)'; c.beginPath(); c.arc(sd * 40 - 2, y0 - 198, 2.2, 0, TAU); c.fill(); });
  // poprečni štapići kroz ribu
  [y0 - 120, y0 + 90].forEach(y => wood(-142, y, 142, y + 4, 9));
  // vezica na vrhu
  c.strokeStyle = '#8a7350'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-70, -790 + i * 6); c.lineTo(70, -792 + i * 6); c.stroke(); }
  c.restore();
}

// ---------------------------------------------------------------- SCENA 3 · šaran iz krušne peći
const PEC = {
  dur: 12.5,
  beats: [{ t: .5, k: 'Specijalitet kuće', l: ['Krušna peć.'] }, { t: 4, l: ['Šaran zasječen i s paprikom.'] }, { t: 8, l: ['Na krumpiru, luku i paprici.'] }],
  beats_en: [{ t: .5, k: 'House speciality', l: ['The bread oven.'] }, { t: 4, l: ['Carp, scored and with paprika.'] }, { t: 8, l: ['On potatoes, onion and pepper.'] }],
  init() {
    const R = rng(31), st = { R, F: new Parts(), E: new Parts(), V: new Parts() };
    const r = rng(77); st.pot = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()); st.pot.push({ x: Math.cos(a) * d * 200, y: Math.sin(a) * d * 52, w: 26 + r() * 18, h: 18 + r() * 10, rot: r() * 3, k: r() }); }
    return st;
  },
  out(t) { return ease(ramp(t, 3.6, 6.8)); },
  step(st, t, dt) {
    const R = st.R, heat = eOut(ramp(t, .1, 2)) * (1 + .1 * nz(t * 2.3));
    fireStep(st.F, R, dt, { x: 0, y: 236, w: 110, rate: 120, size: 24, lift: .6 }, heat * (1 - PEC.out(t) * .35));
    emberStep(st.E, R, dt, { x: 0, y: 150, w: 90 }, 3 * heat);
    const k = PEC.out(t), p = trayPos(k);
    if (k > .55) vapourStep(st.V, R, dt, { x: p.x, y: p.y - 30 * p.s, rx: 170 * p.s, ry: 30 * p.s, size: 50, life: 3.4, grow: 34, lift: 1 }, 6 + 26 * ramp(t, 6.4, 7.2) * (1 - ramp(t, 7.6, 10)) + 6);
    st.heat = heat;
  },
  draw(c, st, t) {
    const heat = st.heat || 0, fl = .85 + .15 * nz(t * 5.2), k = PEC.out(t);
    c.fillStyle = '#0a0705'; c.fillRect(-3000, -2000, 6000, 4000);
    // zid iza peći (kućni prostor) i pod
    const wall = c.createLinearGradient(0, -700, 0, 300); wall.addColorStop(0, '#0b0806'); wall.addColorStop(1, '#1b130d'); c.fillStyle = wall; c.fillRect(-3000, -2000, 6000, 2390);
    glow(c, 0, 160, 760, .2 * heat * fl);
    paprikaString(c, -300, -500, 11, t, heat * fl); paprikaString(c, 310, -470, 9, t + 2, heat * fl);
    oven(c, st, t, heat * fl);
    // drveni stol ispred
    const tb = c.createLinearGradient(0, 380, 0, 900); tb.addColorStop(0, '#3a2818'); tb.addColorStop(1, '#120c07'); c.fillStyle = tb; c.fillRect(-3000, 380, 6000, 1200);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-3000, 420 + i * 70); c.lineTo(3000, 420 + i * 70 + (i % 2 ? 6 : -4)); c.stroke(); }
    c.fillStyle = 'rgba(255,200,140,.08)'; c.fillRect(-3000, 380, 6000, 4);
    glow(c, 0, 400, 480, .18 * heat * fl);
    // pladanj: izlazi iz peći prema nama
    const p = trayPos(k);
    if (k < .5) { c.save(); c.clip(mouthPath()); tray(c, st, p, t, k); c.restore(); } else tray(c, st, p, t, k);
    vapourDraw(c, st.V, S_STEAM(), .11);
  }
};
// vijenac sušene paprike na zidu
function paprikaString(c, x, y, n, t, heat) {
  c.strokeStyle = '#6b5a40'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x, y + n * 26); c.stroke();
  for (let i = 0; i < n; i++) { const yy = y + i * 26, sd = i % 2 ? 1 : -1, sw = Math.sin(t * .6 + i) * .04;
    c.save(); c.translate(x, yy); c.rotate(sd * .9 + sw); const g = c.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#9a2410'); g.addColorStop(1, '#4a0e05');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(20, -9, 48, -2); c.quadraticCurveTo(22, 9, 0, 0); c.fill();
    c.fillStyle = `rgba(255,140,80,${.18 * heat})`; c.beginPath(); c.moveTo(4, -2); c.quadraticCurveTo(20, -8, 40, -3); c.quadraticCurveTo(20, -4, 4, -2); c.fill();
    c.fillStyle = '#3c4a1c'; c.fillRect(-4, -2, 6, 4); c.restore(); }
}
function mouthPath() { const P = new Path2D(); P.moveTo(-150, 250); P.lineTo(-150, 150); P.bezierCurveTo(-150, 40, 150, 40, 150, 150); P.lineTo(150, 250); P.closePath(); return P; }
function trayPos(k) { return { x: 0, y: lerp(206, 440, k), s: lerp(.36, .84, k), d: lerp(.08, 1, Math.min(1, k * 1.25)) }; }
function oven(c, st, t, heat) {
  // podnožje od cigle
  c.fillStyle = '#4a3020'; c.fillRect(-370, 250, 740, 140);
  c.strokeStyle = 'rgba(20,10,5,.55)'; c.lineWidth = 3;
  for (let r = 0; r < 4; r++) { const y = 250 + r * 35; c.beginPath(); c.moveTo(-370, y); c.lineTo(370, y); c.stroke(); for (let x = -370 + (r % 2) * 40; x < 370; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 35); c.stroke(); } }
  // kupola, okrečena
  const D = new Path2D(); D.moveTo(-330, 254); D.bezierCurveTo(-350, 50, -230, -210, 0, -222); D.bezierCurveTo(230, -210, 350, 50, 330, 254); D.closePath();
  const g = c.createRadialGradient(-80, -120, 40, 0, 40, 460); g.addColorStop(0, '#8a7c68'); g.addColorStop(.6, '#5a4e40'); g.addColorStop(1, '#2a231b'); c.fillStyle = g; c.fill(D);
  c.save(); c.clip(D);
  // pukotine u žbuci
  const r = rng(5); c.strokeStyle = 'rgba(20,14,10,.4)'; c.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) { let x = (r() - .5) * 560, y = -200 + r() * 360; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - .5) * 50; y += 18 + r() * 24; c.lineTo(x, y); } c.stroke(); }
  // čađa iznad otvora i odsjaj vatre
  const so = c.createRadialGradient(0, 70, 10, 0, 40, 260); so.addColorStop(0, 'rgba(10,6,4,.85)'); so.addColorStop(1, 'rgba(10,6,4,0)'); c.fillStyle = so; c.beginPath(); c.ellipse(0, 60, 230, 200, 0, 0, TAU); c.fill();
  glow(c, 0, 220, 420, .35 * heat, '255,130,50');
  c.restore();
  // otvor
  const M = mouthPath();
  c.fillStyle = '#050302'; c.fill(M);
  c.save(); c.clip(M);
  emberBed(c, 0, 240, 150, 22, t, heat, 9);
  fireDraw(c, st.F);
  glow(c, 0, 220, 220, .6 * heat);
  const dk = c.createLinearGradient(0, 60, 0, 250); dk.addColorStop(0, 'rgba(0,0,0,.7)'); dk.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = dk; c.fillRect(-160, 40, 320, 220);
  emberDraw(c, st.E);
  c.restore();
  // luk od opeke oko otvora
  c.strokeStyle = '#5a3a26'; c.lineWidth = 18; c.beginPath(); c.moveTo(-160, 252); c.lineTo(-160, 150); c.bezierCurveTo(-160, 28, 160, 28, 160, 150); c.lineTo(160, 252); c.stroke();
  c.strokeStyle = 'rgba(20,10,5,.6)'; c.lineWidth = 2; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, x = Math.cos(a) * 160, y = 150 + Math.sin(a) * 118; c.beginPath(); c.moveTo(x * .9, 150 + (y - 150) * .9); c.lineTo(x * 1.1, 150 + (y - 150) * 1.1); c.stroke(); }
  c.strokeStyle = `rgba(255,150,70,${.35 * heat})`; c.lineWidth = 3; c.beginPath(); c.moveTo(-150, 250); c.lineTo(-150, 150); c.bezierCurveTo(-150, 40, 150, 40, 150, 150); c.lineTo(150, 250); c.stroke();
}
function tray(c, st, p, t, k) {
  c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
  // drvena lopata
  // zemljana tava
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(0, 26, 262, 66, 0, 0, TAU); c.fill();
  const tg = c.createLinearGradient(0, -60, 0, 60); tg.addColorStop(0, '#6e3a1e'); tg.addColorStop(1, '#2e160a');
  c.fillStyle = tg; c.beginPath(); c.ellipse(0, 6, 250, 64, 0, 0, TAU); c.fill();
  c.fillStyle = '#3a1d0d'; c.beginPath(); c.ellipse(0, -4, 232, 52, 0, 0, TAU); c.fill();
  // krumpir, luk, paprika
  c.save(); c.beginPath(); c.ellipse(0, -4, 230, 50, 0, 0, TAU); c.clip();
  for (const q of st.pot) {
    c.save(); c.translate(q.x, q.y - 6); c.rotate(q.rot * .3);
    if (q.k < .62) { const g = c.createLinearGradient(0, -q.h / 2, 0, q.h / 2); g.addColorStop(0, '#f0c068'); g.addColorStop(1, '#b0702a'); c.fillStyle = g; c.beginPath(); c.roundRect(-q.w / 2, -q.h / 2, q.w, q.h, 7); c.fill(); c.fillStyle = 'rgba(120,50,15,.4)'; c.fillRect(-q.w / 2, q.h * .1, q.w, q.h * .4); }
    else if (q.k < .82) { c.strokeStyle = '#e8d6c0'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, q.w * .45, q.h * .35, 0, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(150,80,120,.6)'; c.lineWidth = 1.5; c.stroke(); }
    else { c.fillStyle = q.k < .92 ? '#c8321a' : '#6f9a2c'; c.beginPath(); c.ellipse(0, 0, q.w * .55, q.h * .22, .4, 0, TAU); c.fill(); }
    c.restore();
  }
  c.restore();
  // šaran: zasječen, posut paprikom
  carpSide(c, 0, -30, 1, t);
  // tamnije dok je u peći
  if (p.d < 1) { c.fillStyle = `rgba(5,3,2,${.75 * (1 - p.d)})`; c.beginPath(); c.ellipse(0, -10, 280, 120, 0, 0, TAU); c.fill(); }
  c.restore();
}
function carpSide(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const B = new Path2D(); B.moveTo(-200, 0); B.bezierCurveTo(-180, -64, -40, -78, 80, -58); B.bezierCurveTo(140, -48, 170, -24, 180, -6); B.lineTo(250, -46); B.quadraticCurveTo(236, 0, 250, 46); B.lineTo(180, 8); B.bezierCurveTo(160, 32, 100, 52, 20, 54); B.bezierCurveTo(-90, 56, -180, 40, -200, 0); B.closePath();
  const g = c.createLinearGradient(0, -78, 0, 56); g.addColorStop(0, '#7a2a10'); g.addColorStop(.45, '#c4501e'); g.addColorStop(1, '#e48a3a'); c.fillStyle = g; c.fill(B);
  c.save(); c.clip(B);
  // zarezi
  for (let i = 0; i < 7; i++) { const xx = -110 + i * 36; c.strokeStyle = 'rgba(60,14,4,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(xx - 14, -60); c.quadraticCurveTo(xx + 6, -6, xx - 4, 46); c.stroke(); c.strokeStyle = 'rgba(255,210,150,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(xx - 10, -56); c.quadraticCurveTo(xx + 10, -6, xx, 42); c.stroke(); }
  // paprika u prahu
  const r = rng(12); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(150,24,8,${.35 + r() * .4})`; c.beginPath(); c.arc(-190 + r() * 380, -60 + r() * 110, .8 + r() * 1.8, 0, TAU); c.fill(); }
  // sjaj
  c.globalCompositeOperation = 'lighter'; const sh = c.createLinearGradient(0, -70, 0, -20); sh.addColorStop(0, 'rgba(255,220,170,.28)'); sh.addColorStop(1, 'rgba(255,220,170,0)'); c.fillStyle = sh; c.fillRect(-200, -80, 400, 60);
  c.restore();
  // glava, oko, peraja
  c.strokeStyle = 'rgba(60,14,4,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-142, -48); c.quadraticCurveTo(-120, 0, -146, 44); c.stroke();
  c.fillStyle = '#efe4d0'; c.beginPath(); c.arc(-168, -14, 9, 0, TAU); c.fill(); c.fillStyle = '#140a05'; c.beginPath(); c.arc(-168, -14, 5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(120,40,14,.9)'; c.beginPath(); c.moveTo(-40, -70); c.quadraticCurveTo(10, -110, 70, -60); c.closePath(); c.fill();
  c.restore();
}

// ---------------------------------------------------------------- SCENA 4 · perklet od podolca
const PER = {
  dur: 13,
  beats: [{ t: .5, k: 'Specijalitet kuće', l: ['Podolac.', 'Staro sivo govedo.'] }, { t: 3.6, l: ['Pase uz Kopački rit.'] }, { t: 6.6, l: ['Perklet se kuha polako.'] }, { t: 9.6, l: ['Domaća tjestenina.', 'Sir i slanina.'] }],
  beats_en: [{ t: .5, k: 'House speciality', l: ['Podolac.', 'An old grey cattle breed.'] }, { t: 3.6, l: ['Grazing by Kopački rit.'] }, { t: 6.6, l: ['The stew cooks slowly.'] }, { t: 9.6, l: ['Homemade noodles.', 'Cheese and bacon.'] }],
  cut: [5.6, 6.6], // pretapanje s pašnjaka na ognjište
  init() {
    const R = rng(51), st = { R, F: new Parts(), E: new Parts(), V: new Parts(), B: [] };
    const r = rng(8); st.reeds = []; for (let i = 0; i < 70; i++) st.reeds.push({ x: -700 + r() * 1400, h: 120 + r() * 220, w: 2 + r() * 3, ph: r() * 9, d: r() });
    st.meat = []; for (let i = 0; i < 16; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .82; st.meat.push({ a, d, w: 30 + r() * 12, h: 24 + r() * 8, rot: (r() - .5) * .6, on: r() < .3 }); }
    return st;
  },
  step(st, t, dt) {
    const R = st.R, b = ramp(t, PER.cut[0], PER.cut[1]);
    if (b > 0) {
      const heat = eOut(ramp(t, 5.4, 7.5)) * (1 + .1 * nz(t * 3));
      fireStep(st.F, R, dt, { x: 0, y: 330, w: 170, rate: 200, size: 36, lift: 1.1 }, heat);
      emberStep(st.E, R, dt, { x: 0, y: 300, w: 150 }, 8 * heat);
      vapourStep(st.V, R, dt, { x: 0, y: 70, rx: 190, ry: 36, size: 44, life: 3.4, grow: 30 }, 12 * b);
      if (R() < 10 * dt) { const a = R() * TAU, d = Math.sqrt(R()) * .85; st.B.push({ x: Math.cos(a) * d * 205, y: 74 + Math.sin(a) * d * 44, age: 0, life: .5 + R() * .5, s: 3 + R() * 6 }); }
      st.B.forEach(q => q.age += dt); st.B = st.B.filter(q => q.age < q.life + .3);
      st.heat = heat;
    }
  },
  draw(c, st, t) {
    const b = ease(ramp(t, PER.cut[0], PER.cut[1]));
    if (b < 1) { c.save(); pasture(c, st, t); c.restore(); }
    if (b > 0) { c.save(); c.globalAlpha = b; hearth(c, st, t); c.restore(); }
  }
};
function pasture(c, st, t) {
  // sumrak nad ritom
  const sky = c.createLinearGradient(0, -900, 0, 280); sky.addColorStop(0, '#0d0b16'); sky.addColorStop(.5, '#3a2230'); sky.addColorStop(.82, '#a8572c'); sky.addColorStop(1, '#eaa45a');
  c.fillStyle = sky; c.fillRect(-3000, -2000, 6000, 2290);
  glow(c, 200, 236, 560, .6, '255,170,90'); c.fillStyle = 'rgba(255,222,165,.92)'; c.beginPath(); c.arc(200, 248, 44, 0, TAU); c.fill();
  // daleka šuma (vrbe i topole) i voda rita
  treeline(c, 280, 14, '#1a100c', .42);
  const w = c.createLinearGradient(0, 280, 0, 350); w.addColorStop(0, '#9a5a32'); w.addColorStop(1, '#2a1812'); c.fillStyle = w; c.fillRect(-3000, 280, 6000, 80);
  c.strokeStyle = 'rgba(255,200,130,.45)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const y = 290 + i * 9, x = 200 + Math.sin(t * 1.3 + i) * 12; c.beginPath(); c.moveTo(x - 70 + i * 6, y); c.lineTo(x + 70 - i * 6, y); c.stroke(); }
  // pašnjak
  const g = c.createLinearGradient(0, 350, 0, 800); g.addColorStop(0, '#2a1c14'); g.addColorStop(1, '#0a0705'); c.fillStyle = g; c.fillRect(-3000, 350, 6000, 1400);
  mist(c, t, 330);
  // podolci u hodu
  const walk = t * 14;
  podolac(c, -230 - walk * .9, 318, .62, t, 1.3); podolac(c, 110 - walk, 336, .9, t, 0);
  // trska u prvom planu
  for (const r of st.reeds) { const sw = Math.sin(t * 1.1 + r.ph) * 8 * (r.h / 300), y = 520 + r.d * 60; c.strokeStyle = r.d < .5 ? '#0b0806' : '#151009'; c.lineWidth = r.w; c.beginPath(); c.moveTo(r.x, y); c.quadraticCurveTo(r.x + sw * .4, y - r.h * .5, r.x + sw, y - r.h); c.stroke(); if (r.d > .7) { c.fillStyle = '#1e140c'; c.beginPath(); c.ellipse(r.x + sw, y - r.h - 16, 4, 16, sw * .02, 0, TAU); c.fill(); } }
}
// podolac: sivo govedo s dugim rogovima u obliku lire, silueta uz zalazak
function podolac(c, x, y, s, t, ph) {
  c.save(); c.translate(x, y); c.scale(-s, s); // gleda ulijevo, hoda ulijevo
  const st = Math.sin(t * 2.4 + ph);
  const leg = (lx, a) => { c.save(); c.translate(lx, -40); c.rotate(a); c.fillStyle = '#18110c'; c.beginPath(); c.roundRect(-9, 0, 18, 92, 6); c.fill(); c.restore(); };
  leg(-90, st * .18); leg(110, -st * .18);
  const B = new Path2D();
  B.moveTo(-150, -90); B.bezierCurveTo(-150, -150, -60, -170, 30, -162); B.bezierCurveTo(90, -178, 130, -170, 150, -140); // grba iza vrata
  B.bezierCurveTo(176, -126, 190, -110, 200, -96); B.lineTo(250, -84); B.bezierCurveTo(268, -60, 266, -30, 246, -24); B.lineTo(214, -44);
  B.bezierCurveTo(196, -40, 170, -20, 150, -10); B.bezierCurveTo(100, -2, -60, -2, -120, -12); B.bezierCurveTo(-150, -20, -158, -50, -150, -90); B.closePath();
  c.fillStyle = '#1d1510'; c.fill(B);
  leg(-60, -st * .18); leg(140, st * .18);
  // rogovi
  c.strokeStyle = '#2a1f17'; c.lineCap = 'round';
  [[1, 11, '#2a1f17'], [-1, 8, '#20170f']].forEach(([sd, w, col]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(220, -94); c.bezierCurveTo(250 + sd * 40, -130, 200 + sd * 60, -200, 236 + sd * 34, -290); c.stroke(); c.lineWidth = w * .5; c.beginPath(); c.moveTo(236 + sd * 34, -290); c.quadraticCurveTo(244 + sd * 30, -310, 228 + sd * 22, -322); c.stroke(); });
  // rep
  c.strokeStyle = '#1d1510'; c.lineWidth = 5; c.beginPath(); c.moveTo(-148, -80); c.quadraticCurveTo(-170 + st * 6, -20, -160 + st * 10, 30); c.stroke();
  // rubno svjetlo zalaska
  c.strokeStyle = 'rgba(255,180,110,.45)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-140, -128); c.bezierCurveTo(-90, -164, 20, -164, 30, -162); c.bezierCurveTo(90, -178, 130, -170, 150, -140); c.stroke();
  c.strokeStyle = 'rgba(255,200,140,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(214, -110); c.bezierCurveTo(274, -136, 254, -200, 266, -286); c.stroke();
  c.restore();
}
function hearth(c, st, t) {
  const heat = st.heat || 0, fl = .85 + .15 * nz(t * 6.4);
  c.fillStyle = '#080605'; c.fillRect(-3000, -2000, 6000, 4000);
  const wall = c.createLinearGradient(0, -800, 0, 340); wall.addColorStop(0, '#080605'); wall.addColorStop(1, '#1d140d'); c.fillStyle = wall; c.fillRect(-3000, -2000, 6000, 2340);
  ground(c, 340, 0, 320, heat * fl);
  emberBed(c, 0, 352, 230, 30, t, heat, 2);
  logs(c, [{ x: -80, y: 340, w: 250, h: 28, r: .18, hot: 1 }, { x: 90, y: 344, w: 240, h: 26, r: -.2, hot: -1 }], heat);
  fireDraw(c, st.F); emberDraw(c, st.E);
  glow(c, 0, 280, 400, .5 * heat * fl);
  // tronožac ispod lonca
  c.strokeStyle = '#151110'; c.lineWidth = 10; c.lineCap = 'round'; [[-170, 360], [170, 360], [0, 380]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x * .7, 230); c.lineTo(x, y); c.stroke(); });
  c.lineWidth = 9; c.beginPath(); c.ellipse(0, 232, 150, 26, 0, 0, TAU); c.stroke();
  // lonac od lijevanog željeza
  const P = new Path2D(); P.moveTo(-236, 70); P.lineTo(-222, 196); P.quadraticCurveTo(-210, 246, -150, 250); P.lineTo(150, 250); P.quadraticCurveTo(210, 246, 222, 196); P.lineTo(236, 70); P.closePath();
  const g = c.createLinearGradient(-240, 0, 240, 0); g.addColorStop(0, '#0c0a09'); g.addColorStop(.3, '#2a2522'); g.addColorStop(.55, '#171412'); g.addColorStop(1, '#090807'); c.fillStyle = g; c.fill(P);
  c.save(); c.clip(P); const h = c.createLinearGradient(0, 260, 0, 120); h.addColorStop(0, `rgba(255,120,40,${.45 * heat})`); h.addColorStop(1, 'rgba(255,120,40,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = h; c.fillRect(-250, 100, 500, 160); c.restore();
  [-1, 1].forEach(sd => { c.strokeStyle = '#2a2522'; c.lineWidth = 9; c.beginPath(); c.arc(sd * 252, 108, 22, sd > 0 ? -Math.PI / 2 : Math.PI / 2, sd > 0 ? Math.PI / 2 : Math.PI * 1.5); c.stroke(); });
  c.lineWidth = 12; c.strokeStyle = '#2c2723'; c.beginPath(); c.ellipse(0, 72, 236, 54, 0, 0, TAU); c.stroke();
  c.lineWidth = 2; c.strokeStyle = 'rgba(255,200,150,.28)'; c.beginPath(); c.ellipse(0, 66, 240, 56, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  // perklet: tamni umak, kocke mesa, luk; kuhača kruži
  const sp = t * 1.25;
  c.save(); c.beginPath(); c.ellipse(0, 74, 226, 48, 0, 0, TAU); c.clip();
  const sg = c.createRadialGradient(-40, 66, 10, 0, 74, 230); sg.addColorStop(0, '#8a3416'); sg.addColorStop(.6, '#5e2010'); sg.addColorStop(1, '#2a0d05'); c.fillStyle = sg; c.fillRect(-240, 10, 480, 130);
  c.strokeStyle = 'rgba(30,8,2,.45)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = sp + i * 1.05; c.beginPath(); c.ellipse(0, 74, 50 + i * 30, (50 + i * 30) * .21, 0, a, a + 1.2); c.stroke(); }
  for (const m of st.meat) { const a = m.a + sp * (.25 + (1 - m.d) * .35), x = Math.cos(a) * m.d * 210, y = 74 + Math.sin(a) * m.d * 42;
    c.save(); c.translate(x, y); c.rotate(m.rot); c.scale(1, .62);
    if (m.on) { c.strokeStyle = 'rgba(236,206,170,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, m.w * .3, 0, Math.PI * 1.3); c.stroke(); }
    else { const mg = c.createLinearGradient(0, -m.h / 2, 0, m.h / 2); mg.addColorStop(0, '#7c3c22'); mg.addColorStop(1, '#3a160a'); c.fillStyle = mg; c.beginPath(); c.roundRect(-m.w / 2, -m.h / 2, m.w, m.h, 6); c.fill(); c.fillStyle = 'rgba(255,170,110,.18)'; c.fillRect(-m.w / 2 + 4, -m.h / 2 + 2, m.w - 8, 3); }
    c.restore(); }
  c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const x = Math.sin(i * 2.7 + t * .3) * 160, y = 74 + Math.cos(i * 1.9 + t * .22) * 30; c.fillStyle = 'rgba(255,140,60,.08)'; c.beginPath(); c.ellipse(x, y, 16, 5, 0, 0, TAU); c.fill(); }
  c.globalCompositeOperation = 'source-over';
  for (const q of st.B) { if (q.age < q.life) { const r = q.s * eOut(q.age / q.life); c.fillStyle = 'rgba(40,10,4,.6)'; c.beginPath(); c.ellipse(q.x, q.y, r, r * .5, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,170,110,.4)'; c.lineWidth = 1; c.stroke(); } }
  const e = c.createRadialGradient(0, 74, 150, 0, 74, 228); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(20,5,2,.8)'); c.fillStyle = e; c.fillRect(-240, 10, 480, 130);
  c.restore();
  // drvena kuhača
  const hx = Math.cos(sp) * 110, hy = 74 + Math.sin(sp) * 22, tx = 300 + Math.cos(sp) * 40, ty = -260 + Math.sin(sp) * 16;
  c.strokeStyle = '#6a4a2c'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(tx, ty); c.stroke();
  c.strokeStyle = 'rgba(255,210,160,.25)'; c.lineWidth = 4; c.beginPath(); c.moveTo(hx - 3, hy - 3); c.lineTo(tx - 4, ty - 2); c.stroke();
  c.fillStyle = '#5a3c22'; c.beginPath(); c.ellipse(hx, hy + 2, 26, 10, Math.atan2(ty - hy, tx - hx), 0, TAU); c.fill();
  vapourDraw(c, st.V, S_STEAM(), .12);
}

// ---------------------------------------------------------------- registar i reprodukcija
const SCENES = { 'fis-paprikas': FIS, 'saran-rasljama': RAS, 'saran-krusna-pec': PEC, 'perklet-podolac': PER };
let active = null;

function fit(W, H) { const land = W > H * 1.05, s = land ? Math.min(W / 1100, H / 1200) : Math.min(W / 690, H / 1000); return { s, cx: W / 2, cy: H * (land ? .47 : .6) }; }
function render(cv, sc, st, t) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, f = fit(W, H);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#060404'; c.fillRect(0, 0, W, H);
  const push = 1 + .07 * ease(clamp(t / sc.dur)); // polagano približavanje kamere
  c.setTransform(f.s * push, 0, 0, f.s * push, f.cx, f.cy + (push - 1) * -120 * f.s);
  sc.draw(c, st, t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; vignette(c, W, H);
  // ulaz iz crnog i izlaz u crno
  const fade = Math.max(1 - ramp(t, 0, .9), ramp(t, sc.dur - .7, sc.dur));
  if (fade > 0) { c.fillStyle = `rgba(6,4,3,${fade})`; c.fillRect(0, 0, W, H); }
}
function simulate(sc, t) { const st = sc.init(); let x = 0; while (x < t) { sc.step(st, x, DT); x += DT; } return st; }

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
function capHTML(b) { return `${b.k ? `<span class="rit-k">${esc(b.k)}</span>` : ''}${b.l.map((x, i) => `<span class="rit-l" style="--i:${i}">${esc(x)}</span>`).join('')}`; }

function play(id, o = {}) {
  const sc = SCENES[id]; if (!sc) return Promise.resolve();
  if (active) active.stop(true);
  const en = o.lang === 'en', beats = en ? sc.beats_en : sc.beats, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div'); el.className = 'rit'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', o.title || '');
  el.innerHTML = `<canvas></canvas><div class="rit-bar">${beats.map(() => '<i><b></b></i>').join('')}</div><button type="button" class="rit-skip">${en ? 'Skip' : 'Preskoči'}</button>
    <div class="rit-cap" aria-live="polite"></div><div class="rit-end"><span class="rit-k">${esc(o.kicker || (en ? 'Restoran Citadela · since 1978' : 'Restoran Citadela · od 1978.'))}</span><h2>${esc(o.title || '')}</h2></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), cap = el.querySelector('.rit-cap'), bars = [...el.querySelectorAll('.rit-bar b')];
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); };
  size(); addEventListener('resize', size);
  let st = sc.init(), sim = 0, t = 0, last = null, raf = 0, bi = -1, done = false, res;
  const pr = new Promise(r => res = r);
  const showBeat = i => { bi = i; cap.classList.remove('on'); void cap.offsetWidth; cap.innerHTML = capHTML(beats[i]); cap.classList.add('on'); };
  function stop(instant) {
    if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('keydown', onKey); active = null;
    el.classList.add('out'); setTimeout(() => el.remove(), instant ? 0 : 600); res();
  }
  const onKey = e => { if (e.key === 'Escape') stop(); };
  addEventListener('keydown', onKey);
  el.querySelector('.rit-skip').onclick = () => stop();
  if (reduced) { // bez pokreta: jedna slika iz sredine scene i sve rečenice
    st = simulate(sc, sc.dur * .72); render(cv, sc, st, sc.dur * .72);
    cap.innerHTML = beats.map(capHTML).join('<br>'); cap.classList.add('on', 'all');
    el.querySelector('.rit-skip').textContent = en ? 'Continue' : 'Nastavi';
  } else {
    const frame = now => {
      if (done) return;
      if (last == null) last = now; t = Math.min(sc.dur, t + Math.min(.1, (now - last) / 1000)); last = now;
      let n = 0; while (sim < t && n++ < 8) { sc.step(st, sim, DT); sim += DT; }
      render(cv, sc, st, t);
      let nb = -1; beats.forEach((b, i) => { if (t >= b.t) nb = i; }); if (nb !== bi && nb >= 0) showBeat(nb);
      bars.forEach((b, i) => { const a = beats[i].t, z = i + 1 < beats.length ? beats[i + 1].t : sc.dur - 1.6; b.style.transform = `scaleX(${clamp((t - a) / (z - a))})`; });
      el.classList.toggle('fin', t > sc.dur - 2.4);
      if (t >= sc.dur) { stop(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  requestAnimationFrame(() => el.classList.add('on'));
  active = { stop }; return pr;
}
// za provjeru: nacrtaj točno sekundu t u zadani canvas
function frameAt(id, cv, t) { const sc = SCENES[id]; render(cv, sc, simulate(sc, t), t); }

window.CIT_RIT = { has: id => !!SCENES[id], play, frameAt, ids: () => Object.keys(SCENES) };
})();
