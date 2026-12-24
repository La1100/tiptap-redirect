/* TipTap × BHT — guske za Grey Goose: model s krilima koja se savijaju, jato u V-u i perje. Sve je funkcija vremena t. */
import { T, V3, PI, TAU, clamp, lerp, seg, smooth, outCubic, inOut, rng, lit, glow, Dots } from './jezgra.js';

const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t; };
let WT = null, FT = null;
/** krilo: x = od ramena do vrha, y = od prednjeg ruba (0) do vrhova pera (h) */
function wingTex() {
  if (WT) return WT; return WT = canvasTex(1024, 512, (x, w, h) => {
    const R = rng(5), feather = (px, py, len, wd, an, c0, c1, sh) => { x.save(); x.translate(px, py); x.rotate(an); const g = x.createLinearGradient(-wd, 0, wd, 0); g.addColorStop(0, c1); g.addColorStop(.42, c0); g.addColorStop(.5, '#ffffff'); g.addColorStop(.58, c0); g.addColorStop(1, c1); x.shadowColor = `rgba(40,60,95,${sh})`; x.shadowBlur = 9; x.shadowOffsetX = 4; x.beginPath(); x.moveTo(-wd * .55, 0); x.bezierCurveTo(-wd, len * .4, -wd * .95, len * .82, -wd * .1, len); x.bezierCurveTo(wd * .95, len * .9, wd, len * .4, wd * .55, 0); x.closePath(); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = 'rgba(70,95,135,.35)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, len * .95); x.stroke(); x.strokeStyle = 'rgba(90,115,155,.13)'; x.lineWidth = 1; for (let i = 0; i < 16; i++) { const y = len * (.12 + i * .052); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, y); x.lineTo(s * wd * .8, y + 13); x.stroke(); } } x.restore(); };
    for (let i = 0; i < 10; i++) { const f = i / 9; feather(lerp(985, 640, f), lerp(120, 105, f), lerp(255, 392, Math.sin(Math.min(1, f * 1.25) * PI / 2)), 31, lerp(-.62, -.06, f), i < 6 ? '#59647a' : '#c9d4e4', i < 6 ? '#28303f' : '#a5b4ca', .5); }   // letna pera s tamnim vrhovima
    for (let i = 0; i < 15; i++) { const f = i / 14; feather(lerp(625, 25, f), 105, lerp(372, 330, f) + R() * 10, 33, -.03, '#eef3fa', '#c3cfe0', .42); }
    for (let i = 0; i < 24; i++) { const f = i / 23; feather(lerp(950, 15, f), 72, lerp(120, 222, Math.min(1, f * 2)) + R() * 8, 29, lerp(-.4, 0, Math.min(1, f * 2.4)), '#f9fbfe', '#d5dfec', .34); }
    for (let i = 0; i < 30; i++) { const f = i / 29; feather(lerp(965, 10, f), 38, lerp(74, 128, Math.min(1, f * 2)) + R() * 6, 25, lerp(-.3, 0, Math.min(1, f * 2)), '#ffffff', '#e2e9f3', .26); }
    const g = x.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, '#ffffff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 20); x.quadraticCurveTo(600, 8, 1000, 66); x.lineTo(975, 110); x.lineTo(0, 100); x.fill();
  });
}
function featherTex() {
  if (FT) return FT; return FT = canvasTex(96, 256, x => { const R = rng(8); x.translate(48, 0); x.beginPath(); x.moveTo(0, 244); x.lineTo(-3, 206); x.bezierCurveTo(-46, 176, -40, 60, 4, 6); x.bezierCurveTo(44, 62, 44, 172, 3, 206); x.closePath(); const g = x.createLinearGradient(-44, 0, 44, 0); g.addColorStop(0, '#dfe8f4'); g.addColorStop(.48, '#ffffff'); g.addColorStop(.52, '#cfdaea'); g.addColorStop(1, '#f7faff'); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(110,135,175,.28)'; for (let i = 0; i < 44; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, 214 - i * 5); x.lineTo(s * 46, 190 - i * 5 - 14); x.stroke(); } x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = 50 + R() * 140, s = R() > .5 ? 1 : -1; x.beginPath(); x.moveTo(s * 46, y); x.lineTo(s * (16 + R() * 12), y + 13); x.lineTo(s * 46, y + 7); x.fill(); } x.restore(); x.strokeStyle = '#b9c6d8'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, 250); x.quadraticCurveTo(-2, 120, 3, 14); x.stroke(); });
}

/* tijelo: kružni presjeci duž kralježnice [x, y, polumjer po visini, polumjer po širini] */
const SP = [[-1.36, .06, .015, .10], [-1.2, .05, .05, .19], [-.92, .02, .15, .25], [-.5, -.03, .29, .33], [-.02, -.06, .37, .38], [.4, -.03, .32, .33], [.7, .05, .22, .22], [.95, .12, .145, .14], [1.3, .17, .112, .105], [1.65, .20, .105, .098], [1.85, .225, .13, .115], [2.0, .235, .145, .12], [2.13, .215, .118, .10], [2.22, .195, .075, .07]];
function tube(sp, n = 20, sub = 5) {
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), P = [], I = []; let rows = 0;
  for (let i = 0; i < sp.length - 1; i++) for (let k = 0; k < (i === sp.length - 2 ? sub + 1 : sub); k++) { const q = [0, 1, 2, 3].map(j => Math.max(0, cr((sp[i - 1] || sp[i])[j], sp[i][j], sp[i + 1][j], (sp[i + 2] || sp[i + 1])[j], k / sub) + (j < 2 ? 10 : 0)) - (j < 2 ? 10 : 0)); for (let a = 0; a <= n; a++) { const t = a / n * TAU; P.push(q[0], q[1] + Math.cos(t) * q[2], Math.sin(t) * q[3]); } rows++; }
  for (let r = 0; r < rows - 1; r++) for (let a = 0; a < n; a++) { const i = r * (n + 1) + a, j = i + n + 1; I.push(i, j, i + 1, j, j + 1, i + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let r = 0; r < rows; r++) { const a = r * (n + 1), b = a + n, v = new V3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } return g;
}
const SU = 22, SV = 6, SPAN = 2.55;
export class Guska {
  constructor(order = 44, dark = 0) {
    const g = this.g = new T.Group(); this.m = [lit({ color: dark ? '#54678a' : '#cbd6e4', gloss: .22, trans: .35, bump: .25 }), lit({ color: '#f08a2c', gloss: .7 }), lit({ color: '#0c0d12', gloss: 2 }), lit({ color: dark ? '#566a90' : '#d3dcea', map: wingTex(), cut: .45, gloss: .16, trans: .75 })];
    const add = (geo, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(geo, this.m[m]); q.position.set(x, y, z); q.renderOrder = order; q.frustumCulled = false; g.add(q); return q; };
    add(tube(SP), 0); add(tube([[2.14, .205, .085, .078], [2.24, .185, .078, .07], [2.4, .14, .046, .058], [2.5, .115, .018, .036]], 14, 3), 1); for (const s of [-1, 1]) { add(new T.SphereGeometry(.024, 10, 8), 2, 2.04, .285, s * .092); const f = add(new T.CapsuleGeometry(.032, .34, 3, 8), 1, -.98, -.13, s * .1); f.rotation.z = PI / 2 - .1; }
    const tl = add(new T.PlaneGeometry(.75, .72, 4, 4), 3, -1.42, .06, 0); tl.geometry.rotateX(-PI / 2); { const u = tl.geometry.attributes.uv, p = tl.geometry.attributes.position; for (let i = 0; i < u.count; i++) { const a = p.getX(i) / .75 + .5, b = p.getZ(i) / .72; u.setXY(i, .22 + b * .3, .12 + a * .66); p.setZ(i, p.getZ(i) * (1.25 - a * .75)); p.setY(i, -Math.abs(b) * .12); } tl.geometry.computeVertexNormals(); }
    this.w = [-1, 1].map(s => { const geo = new T.PlaneGeometry(1, 1, SU, SV), u = geo.attributes.uv; for (let j = 0, k = 0; j <= SV; j++) for (let i = 0; i <= SU; i++, k++) u.setXY(k, i / SU, 1 - j / SV); const q = add(geo, 3); q.s = s; return q; });
  }
  /** ph = faza zamaha, amp = jačina, glide 0..1 = jedrenje */
  flap(ph, amp = 1, glide = 0) {
    const a = Math.sin(ph), b = Math.sin(ph - 1.05); const A1 = lerp(.12 + a * .62 * amp, .16, glide), A2 = lerp(.02 + b * .95 * amp, -.02, glide), fold = lerp(clamp(Math.cos(ph)) * .30 * amp, .04, glide);
    for (const q of this.w) { const p = q.geometry.attributes.position; let y = .14, z = .20; const Y = [], Z = [], O = []; for (let i = 0; i <= SU; i++) { const s = i / SU, th = lerp(A1, A2, smooth(seg(s, .28, .62))); if (i) { y += Math.sin(th) * SPAN / SU; z += Math.cos(th) * SPAN / SU * (1 - fold * smooth(seg(s, .3, 1)) * .5); } Y.push(y); Z.push(z); O.push(th); }
      for (let j = 0, k = 0; j <= SV; j++) for (let i = 0; i <= SU; i++, k++) { const s = i / SU, v = j / SV, lead = .46 + .16 * Math.sin(Math.min(1, s / .42) * PI / 2) - Math.pow(Math.max(0, s - .4) / .6, 1.7) * (.62 + fold), ch = lerp(1.12, .98, s), cam = Math.sin(Math.min(1, v * 1.35) * PI) * .07 * (1 - s * .6) - v * v * (.06 + clamp(-Math.cos(ph)) * .16 * (1 - glide) * s); p.setXYZ(k, lead - v * ch, Y[i] + cam * Math.cos(O[i]), q.s * (Z[i] - cam * Math.sin(O[i]))); }
      p.needsUpdate = true; q.geometry.computeVertexNormals(); }
    this.g.children[0].position.y = -a * .05 * amp * (1 - glide);
  }
  at(path, t, sc, o = {}) {
    const p = path(t), n = path(t + .03), m = path(t + .10), dx = n[0] - p[0], dy = n[1] - p[1], dz = n[2] - p[2], h = Math.atan2(-dz, dx), h2 = Math.atan2(-(m[2] - n[2]), m[0] - n[0]); let tr = h2 - h; tr = Math.atan2(Math.sin(tr), Math.cos(tr)); this.g.position.set(...p); this.g.rotation.set(0, h, clamp(Math.atan2(dy, Math.hypot(dx, dz)), -.7, .8), 'YZX'); this.g.rotateX(clamp(-tr * 7, -.95, .95) + (o.roll || 0)); this.g.scale.setScalar(sc); const a = o.a == null ? 1 : o.a; this.g.visible = a > .01; this.m.forEach(q => q.uniforms.uO.value = a);
  }
}
/** jato u V-u preleti scenu */
export class Jato {
  constructor(parent, n = 7, sc = .5, order = -1) { this.sc = sc; this.b = Array.from({ length: n }, (_, i) => { const q = new Guska(order, 1); parent.add(q.g); q.i = i; return q; }); }
  /** f: 0..1 put od a do b; hd = smjer */
  draw(t, f, a, b, o = {}) { const dir = Math.sign(b[0] - a[0]) || 1, S = this.sc, fade = smooth(seg(f, 0, .06)) * (1 - smooth(seg(f, .94, 1))) * (o.a == null ? 1 : o.a), D = o.dur || 7; this.b.forEach((q, i) => { const r = Math.ceil(i / 2), s = i % 2 ? 1 : -1, path = u => { const g = f + (u - t) / D; return [lerp(a[0], b[0], g) - dir * r * 2.7 * S + Math.sin(u * .7 + i) * .12, lerp(a[1], b[1], g) + Math.sin(g * PI) * (o.arc || .5) + s * r * 1.25 * S + Math.sin(u * 1.3 + i * 1.9) * .09, lerp(a[2], b[2], g) + s * r * .5 * S]; }; if (fade < .01) { q.g.visible = false; return; } q.at(path, t, S, { a: fade, roll: dir * .5 }); q.flap(t * 6.2 + i * .75, .85, .5 * smooth(Math.sin(t * .8 + i) - .3)); }); }
}
/** perje: lebdi po cijeloj sceni i prsne na zadanom mjestu */
export class Perje {
  constructor(parent, n = 60, order = 42) { const g = new T.PlaneGeometry(.36, .96, 3, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, -y * y * .28 + x * x * .9); } g.computeVertexNormals(); this.m = lit({ color: '#ffffff', map: featherTex(), cut: .4, gloss: .2, trans: .85 }); this.n = n; this.q = new T.InstancedMesh(g, this.m, n); this.q.renderOrder = order; this.q.frustumCulled = false; parent.add(this.q); const R = rng(31); this.W = Array.from({ length: n }, () => [R(), R(), R(), R(), R()]); this.o = new T.Object3D(); this.k = 0; }
  begin() { this.k = 0; }
  put(x, y, z, rx, ry, rz, s) { if (this.k >= this.n) return; const o = this.o; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(Math.max(.0001, s)); o.updateMatrix(); this.q.setMatrixAt(this.k++, o.matrix); }
  drift(t, n, W, top, sc = .55, k = 1) { for (let i = 0; i < n; i++) { const w = this.W[i], f = (t * (.045 + w[1] * .035) + w[0]) % 1, sw = Math.sin(t * (1 + w[3]) + i * 2); this.put((w[2] - .5) * W + sw * .55, top - f * (top + .6), (w[4] - .5) * 7, 1.1 + sw * .55, i + t * .4, sw * .8, sc * (.6 + w[3] * .7) * Math.min(1, Math.sin(f * PI) * 5) * k); } }
  burst(t, t0, x, y, z, n, off = 0, sc = .8) { const e = t - t0; if (e < 0 || e > 4) return; for (let i = 0; i < n; i++) { const w = this.W[(i + off) % this.n], a = w[0] * TAU, v = 2.2 + w[1] * 3.6, d = 1 - Math.exp(-e * 2.6), sw = Math.sin(e * (2.4 + w[3]) + i); this.put(x + Math.cos(a) * v * d * .75 + sw * .3 * d, y + (w[2] - .28) * v * d * 1.1 - e * e * .16 - e * .55, z + Math.sin(a) * v * d * .55 + .3, e * (1.5 + w[3] * 3) + i, a + e * 1.5, sw * .9 + i, sc * (.55 + w[4] * .7) * Math.min(1, e * 9) * (1 - smooth(seg(e, 2.4, 4)))); } }
  end() { for (let i = this.k; i < this.n; i++) { this.o.scale.setScalar(.0001); this.o.updateMatrix(); this.q.setMatrixAt(i, this.o.matrix); } this.q.instanceMatrix.needsUpdate = true; }
}
let MT = null;
function moonTex() {
  if (MT) return MT; return MT = canvasTex(512, 512, x => { const R = rng(21), g = x.createRadialGradient(225, 215, 30, 256, 256, 252); g.addColorStop(0, '#fdfbf2'); g.addColorStop(.62, '#e3e9f2'); g.addColorStop(.93, '#a9bbd6'); g.addColorStop(1, '#8fa5c8'); x.beginPath(); x.arc(256, 256, 250, 0, TAU); x.fillStyle = g; x.fill(); x.save(); x.clip(); for (const [a, b, r] of [[180, 170, 74], [255, 140, 52], [150, 260, 60], [330, 205, 48], [215, 330, 40], [345, 300, 58], [120, 200, 40]]) for (let i = 0; i < 12; i++) { const px = a + (R() - .5) * r * 1.4, py = b + (R() - .5) * r * 1.4, q = r * (.3 + R() * .5), m = x.createRadialGradient(px, py, 0, px, py, q); m.addColorStop(0, 'rgba(96,120,162,.13)'); m.addColorStop(1, 'rgba(96,120,162,0)'); x.fillStyle = m; x.fillRect(px - q, py - q, q * 2, q * 2); } for (let i = 0; i < 46; i++) { const px = R() * 512, py = R() * 512, q = 3 + R() * R() * 15; x.fillStyle = 'rgba(110,132,170,.13)'; x.beginPath(); x.arc(px, py, q, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 1.5; x.beginPath(); x.arc(px, py, q, 2.4, 5.2); x.stroke(); } x.restore(); });
}
/** cijela priča: mjesec izađe, jato ga preleti, velika guska obiđe bocu i ostavi perje.
    o: { moon:[x,y,r], c:[x,z] središte leta, r polumjer, y0 visina ispred, y1 iza, s veličina, t0 početak leta, burst:[t,x,y,z], land:[x,z] } */
export class Prica {
  constructor(world, o) {
    this.o = o; const [mx, my, mr] = o.moon, disc = new T.Mesh(new T.CircleGeometry(mr, 72), new T.MeshBasicMaterial({ map: moonTex(), color: new T.Color().setRGB(...(o.mc || [.80, .86, .96]), T.LinearSRGBColorSpace), transparent: true, depthWrite: false })), ha = new T.Mesh(new T.PlaneGeometry(1, 1), glow('#8fbcff', .6)); disc.renderOrder = -5; ha.renderOrder = -5.5; ha.scale.setScalar(mr * 4.6); world.add(ha, disc); this.disc = disc; this.ha = ha;
    this.jato = new Jato(world, 7, o.fs || .4, -4); this.hero = new Guska(45); world.add(this.hero.g); this.perje = new Perje(world, 64, 46); this.tr = new Dots(150, true); this.tr.renderOrder = 44; world.add(this.tr); const R = rng(3); this.W = Array.from({ length: 150 }, () => [R() - .5, R() - .5, R() - .5, R()]);
  }
  path(k) { const o = this.o, a = lerp(-2.5, 5.2, k) , far = Math.pow(Math.abs(k * 2 - 1), 3.2), r = o.r * (1 + far * 2.3), f = Math.sin(a) * .5 + .5; return [o.c[0] + Math.cos(a) * r, lerp(o.y1, o.y0, f) + far * (k > .5 ? 5 : 1.5), o.c[1] + Math.sin(a) * r * .8]; }
  draw(t, a = 1) {
    const o = this.o, [mx, my, mr] = o.moon, up = outCubic(seg(t, 0, 1.8)); this.disc.position.set(mx, my - (1 - up) * 5, -7); this.ha.position.set(mx, my - (1 - up) * 5, -7.2); this.disc.material.opacity = up * a * .92; this.ha.material.uniforms.uO.value = .55 * up * a;
    const P = 10, tf = (t + 9.2 - (o.tf || .2)) % P, dir = Math.floor((t + 9.2 - (o.tf || .2)) / P) % 2 ? 1 : -1, f = tf / 9; this.jato.draw(t, f, [mx - dir * 10, my - 1.0, -5.6], [mx + dir * 13, my + 1.2, -5.6], { dur: 9, a });
    const D = 5.4, G = 10.5, e = t - o.t0, lap = e < 0 ? 0 : Math.floor(e / G), u = e < 0 ? -1 : (e - lap * G), k = u / D, path = v => this.path((v - o.t0 - lap * G) / D), h = this.hero; this.tr.begin();
    if (k > 0 && k < 1) { h.at(path, t, o.s, { a }); const y = h.g.rotation; h.flap(u * 7.2, 1, .55 * smooth(seg(k, .54, .60)) * (1 - smooth(seg(k, .68, .76)))); } else h.g.visible = false;
    if (e > 0) for (let i = 0; i < 150; i++) { const w = this.W[i], back = (i / 150) * 1.5, v = u - back; if (v < 0 || v > D) continue; const p = this.path(v / D), q = i / 150; this.tr.put(p[0] + w[0] * (.5 + q * 1.4), p[1] + w[1] * (.4 + q) - back * .5, p[2] + w[2], (.07 + w[3] * .1) * (1 - q * .4), .72, .87, 1, a * (1 - q) * (.35 + .65 * Math.abs(Math.sin(t * 7 + i * 3)))); }
    this.tr.end(); const F = this.perje; F.begin(); F.drift(t, 14, o.W || 13, o.top || 12, .85 * (o.ps || 1), smooth(seg(t, .3, 1.6)) * a); const b = o.burst; if (b) F.burst(t, b[0], b[1], b[2], b[3], 34, 14, .8 * (o.ps || 1));
    if (o.land) { const v = seg(t, o.lt, o.lt + 3), s = 1 - v, sw = Math.sin(v * 13) * s; F.put(o.land[0] + sw * 1.5, .16 + s * s * 9 + s * 1.5, o.land[1], lerp(-.9, -1.45, v), 0, .75 + sw * .9, 1.35 * (o.ps || 1) * (v > 0 ? 1 : 0) * a); } F.end();
  }
}
