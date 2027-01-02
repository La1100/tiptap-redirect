/* TipTap × BHT — boca na stolu (Lario, 26. 12.): kibla s ledom i logotipom lokala, dvije čaše, sok koji ide uz bocu,
   pa limun i slamka gdje pristaju. Što ide uz što dolazi iz cjenika (tools/live/boce.js); ovdje je samo prikaz. */
import { T, PI, clamp, lerp, seg, smooth, outCubic, outBack, inOut, U, v3c, shadowMat, photoMat, buildGlass, Liquid, bottomOf, radiusAt, MAKE, uCasi, kockice, kolutUCasi, grlo, otvor, NL } from './jezgra.js';
import { streamGeo, streamMat, setStream } from './pice.js';
import { Kibla } from './kibla.js';
import { Prica } from './guske.js';
import { Raskos } from './raskos.js';

const VEL = { visoka: .50, niska: .62, amerikanka: .66, shot: .60, martini: .40, wine: .46, rakija: .50 };
const MJ = [[1.42, 1.5], [4.62, 1.1]];            // mjesta čaša
const S1 = [2.55, 3.55], DUR = .72;               // žestoko: kad se toči u koju čašu
const S2 = [5.35, 6.35];                          // sok: prvo desna pa lijeva čaša

export class Boca extends Kibla {
  mk_case(c) {
    const W = this.world, q = this.items[0], z = this.z = VEL[c.glass] || .6; this.mood = c.mood || this.mood; this.neat = !c.mix;
    // otvor boce i čep koji se skine
    const cap = (item, t, k, g, m) => { const [nx, nw] = grlo(t, k + .004), ot = otvor(nw * item.w); ot.position.set((nx - .5) * item.w, item.hc, .01); ot.visible = false; g.add(ot); const up = new T.Mesh(m.geometry, photoMat(t)); up.material.uniforms.uLow.value = 1 - k; up.visible = false; up.renderOrder = 92; W.add(up); return { ot, up, cut: k, nx: (nx - .5) * item.w }; };
    Object.assign(q, cap(q, c.tex.b, c.cap, q.g, q.p)); q.ot.renderOrder = 91;
    if (c.mix) {
      const t = c.tex.m, h = c.mix.h, w = h * t._ar, g = new T.Group(), mm = photoMat(t), p = new T.Mesh(new T.PlaneGeometry(w, h), mm); p.geometry.translate(0, h / 2, 0); g.add(p); mm.uniforms.uSh.value = .2; W.add(g);
      const s = new T.Mesh(new T.PlaneGeometry(1, 1), shadowMat(.8)); s.rotation.x = -PI / 2; s.scale.set(w * 1.9, w * 1.2, 1); s.renderOrder = -2; W.add(s);
      const m = this.mix = { g, p, mm, w, h, hc: h * (1 - c.mix.cap), x: 3.05, z: -1.7, sh: s }; if (c.mix.cap) Object.assign(m, cap(m, t, c.mix.cap, g, p));
    }
    for (const [i, [x, zz]] of MJ.entries()) {
      const g = new T.Group(), b = buildGlass(c.glass, {}), G = b.G, l = new Liquid(G); g.add(b.back, b.front, l.g); g.scale.setScalar(z); W.add(g);
      const bt = bottomOf(G), H = G.h - bt, f1 = c.glass === 'shot' ? .78 : c.glass === 'rakija' ? .28 : this.neat ? .34 : .20, f2 = this.neat ? f1 : .76, led = [], R0 = G.inn[0][0], sd = i ? 1 : -1;
      if (c.ice) for (const k of kockice(G, bt + H * (this.neat ? .5 : .6), c.ice)) { const m = MAKE.cube(k.s); m.position.set(k.x, k.y, k.z); m.rotation.set(...k.r); uCasi(G, m, k.s); g.add(m); led.push([m, m.position.y]); }
      const o = { g, G, l, x, z: zz, i, bt, H, f1, f2, led, add: [] };
      if (c.garn) { const lv = bt + H * f2, w = Math.min(1.12, radiusAt(G, lv) * .74), m = kolutUCasi(G, c.garn, w, Math.min(G.h - .14 - w, lv + w * .3), sd * .4, .5); g.add(m); o.add.push({ m, p: m.position.toArray(), r: [m.rotation.x, m.rotation.y, m.rotation.z], d: 0, u: 1 }); }
      if (c.unutra) { const y = bt + H * .46, w = Math.min(1.1, radiusAt(G, y) * .64), R = Math.min(radiusAt(G, y - w * .8), radiusAt(G, y)) - .08, zz2 = Math.sqrt(Math.max(0, R * R - w * w)) - .1, a = sd * -.35, m = MAKE.wheel(c.unutra, w); g.add(m); o.add.push({ m, p: [Math.sin(a) * zz2, y, Math.cos(a) * zz2], r: [-.06, a, .4], d: .1, u: 1 }); }
      if (c.straw) { const L = G.h + 2.4 - bt, m = MAKE.straw(L); m.renderOrder = 9; m.traverse(k => { k.renderOrder = 9; }); g.add(m); o.add.push({ m, p: [-sd * R0 * .30, bt + L / 2, -.3], r: [-.05, 0, sd * Math.min(.2, R0 * .5 / G.h + .04)], d: .22 }); }
      const s = new T.Mesh(new T.PlaneGeometry(1, 1), shadowMat(.8)); s.rotation.x = -PI / 2; s.scale.set(3.6, 2.6, 1); s.renderOrder = -2; W.add(s); o.sh = s; this.gl.push(o);
    }
    this.stream = new T.Mesh(streamGeo(), streamMat(c.liq)); this.stream.frustumCulled = false; this.stream.renderOrder = 60; W.add(this.stream);
    if (c.mix) { this.stream2 = new T.Mesh(streamGeo(), streamMat(c.mix.color)); this.stream2.frustumCulled = false; this.stream2.renderOrder = 60; W.add(this.stream2); }
    this.kraj = this.neat ? 4.6 : 7.2; if (this.th.mood && c.theme === 'q') this.mk_q(); else if (c.theme === 'kafana') this.mk_kafana();
    if (c.guske) { this.geese = true; this.mood = ['#7ab8ff', '#5a6ad8']; this.prica = new Prica(W, { moon: [1.6, 7.5, 2.7], c: [-.6, 0], r: 5.0, y0: 6.2, y1: 9.4, s: .8, fs: .32, mc: [.56, .64, .80], t0: this.kraj - .6, tf: .2, burst: [this.kraj + 2, this.bx, this.H + 1.6, 1], W: 13, top: 12 }); }
    this.oko = this.gl.map(o => [o.x, o.z, Math.max(...o.G.out.map(p => p[0])) * z, o.G.h * z]);
    if (c.raskos) { this.halo.material.uniforms.uBase.value.copy(v3c(c.mood[1])); this.rf.material.uniforms.uBase.value.copy(v3c(c.mood[0])); if (c.guske) this.mood = c.mood; }
    if (c.raskos) this.sjaj = new Raskos(W, c.raskos, { x: this.bx, z: 0, h: q.y + q.hc, cx: .1, cz: .2, R: 6.4, sq: .74, L: 15, ly: 5.2, case: this.oko, nosac: () => [q.g, q.h / 2, q.h, q.w], led: [this.bx, this.H + .15, 1.2], van: () => q.van || 0, mj: [1.6, 7.5, 2.7], slike: () => [q.p, q.up].filter(Boolean) });
    this.T = this.kraj + (c.guske ? 3.6 : .9);
  }
  /** nagnuta boca: usta su iznad čaše, a tijelo ostaje lijevo */
  nad(q, t, r, a0, b0, b1, z0, od, doo) {
    const k = inOut(seg(t, a0, a0 + .7)) * (1 - inOut(seg(t, z0, z0 + .75))); if (k <= 0) return r;
    const b = inOut(seg(t, b0, b1)), g = this.gl, A = -1.9, mx = lerp(g[od].x, g[doo].x, b) - .30, my = g[0].G.h * this.z + 1.15, nx = q.nx || 0;
    const lx = Math.cos(A) * nx - Math.sin(A) * q.hc, tx = mx - lx * Math.cos(this.az || 0), ty = my - Math.cos(A) * q.hc - Math.sin(A) * nx;
    return { x: lerp(r.x, tx, k), y: lerp(r.y, ty, k) + Math.sin(k * PI) * 1.9, rot: lerp(r.rot, A, smooth(seg(k, .3, 1))), z: lerp(r.z, 1.9 + lx * Math.sin(this.az || 0), k), k };
  }
  poza(q, t, r) { return this.nad(q, t, r, S1[0] - .78, S1[0] + DUR + .04, S1[1] - .02, S1[1] + DUR + .06, 0, 1); }
  pozaM(t) { const m = this.mix; return this.nad(m, t, { x: m.x, y: 0, z: m.z, rot: 0 }, S2[0] - .74, S2[0] + DUR + .04, S2[1] - .02, S2[1] + DUR + .04, 1, 0); }
  usta(q, p) { const c = Math.cos(p.rot), s = Math.sin(p.rot), nx = q.nx || 0; const lx = nx * c - q.hc * s, a = this.az || 0; return [p.x + lx * Math.cos(a), p.y + nx * s + q.hc * c, p.z - lx * Math.sin(a)]; }
  cep(q, t, t0, yaw) {
    if (!q.ot) return; const a = t - t0, on = a > 0; q.ot.visible = on; q.mm.uniforms.uCap.value = on ? q.cut : 0; const u = q.up; u.visible = a > 0 && a < .6; if (!u.visible) return; const p = q.kad || (q.kad = [q.g.position.x, q.g.position.y, q.g.position.z, q.g.rotation.z]);
    u.position.set(p[0] + a * 1.0, p[1] + a * 6 - a * a * 3, p[2] + .5 + a * 2); u.rotation.set(0, yaw + a * 13, p[3]); u.material.uniforms.uO.value = 1 - smooth(seg(a, .3, .58));
  }
  toci(t, S, X) {
    const c = this.c, q = this.items[0], cq = S1[0] - 1.02; this.az = this.az || 0; if (t < cq) q.kad = null; this.cep(q, t, cq, this.az);
    let on = 0, on2 = 0; const m = this.mix, p1 = this.poza(q, t, { x: q.x, y: q.y, z: q.z, rot: q.rot }), u1 = this.usta(q, p1); q.van = p1.k || 0; let u2;
    if (m) { const k = outBack(seg(t, 1.0, 1.6)), p = this.pozaM(t), cm = S2[0] - 1.0; m.g.visible = m.sh.visible = k > 0; m.g.position.set(p.x + (1 - k) * 5, p.y, p.z); m.g.rotation.set(0, this.az, p.rot); m.sh.position.set(p.x + (1 - k) * 5, -.02, p.z); m.sh.material.uniforms.uO.value = .8 * (1 - (p.k || 0)); m.p.renderOrder = p.k > .02 ? 90 : -1; if (m.ot) { m.ot.renderOrder = m.p.renderOrder + .5; if (t < cm) m.kad = null; this.cep(m, t, cm, this.az); } u2 = this.usta(m, p); }
    this.gl.forEach((o, i) => {
      const k = outCubic(seg(t, .55 + i * .15, 1.2 + i * .15)), x = o.x + (1 - k) * 6; o.g.visible = o.sh.visible = k > 0; o.g.position.set(x, 0, o.z); o.g.rotation.y = (1 - k) * 3; o.sh.position.set(x, -.02, o.z);
      const s1 = S1[i], s2 = S2[1 - i], a = seg(t, s1 + .1, s1 + DUR), b = m ? seg(t, s2 + .1, s2 + DUR) : 0, f = lerp(lerp(0, o.f1, a), o.f2, b), lv = o.bt + o.H * f, mk = smooth(seg(b, 0, .75)), C = v3c(c.liq).lerp(v3c(c.mix ? c.mix.mut || c.mix.color : c.liq), mk), fz = m && c.mix.fizz;
      const bis = c.mix && c.mix.clear ? mk * (c.clear ? 1 : .55) : 0, cl0 = c.clear ? 1 : 0, cl = m ? lerp(cl0, bis, mk) : cl0, foam = fz ? (c.mix.clear ? 0 : .16) * smooth(seg(b, 0, .4)) * (1 - smooth(seg(t, s2 + DUR, s2 + DUR + 1.0))) : 0;
      o.l.g.visible = a > 0; o.l.set({ lv, c: Array.from({ length: NL }, () => C.clone()), p: [-99, 99, 99, 99, 99], n: 1, soft: .5, swirl: (a > 0 && a < 1) || (b > 0 && b < 1) ? 1.6 : .3, cloud: m && !fz ? .35 * mk : .03, al: lerp(.9, .17, cl), glow: .2 * (1 - cl), foam, wave: .02 + ((a > 0 && a < 1) || (b > 0 && b < 1) ? .10 : 0) });
      if (fz && b > 0) for (let j = 0; j < 20; j++) { const w = this.W4[j + 24 * i], h = (t * (.45 + w[0] * .5) + w[1]) % 1, y = lerp(o.bt, lv, h), r = Math.max(0, radiusAt(o.G, y) - .12) * w[2], an = j * 2.4; X.putU(o.x + Math.cos(an) * r * this.z, y * this.z, o.z + Math.sin(an) * r * this.z, .05, 1, .96, .85, .7); }
      o.led.forEach(([e, y0], j) => { const d = seg(t, 1.15 + i * .15 + j * .05, 1.5 + i * .15 + j * .05); e.visible = d > 0; e.position.y = y0 + (1 - d * d) * 6; });
      const g0 = this.kraj - .35 + i * .16; for (const e of o.add) { const d = seg(t, g0 + e.d, g0 + e.d + .55), f2 = 1 - outCubic(d); e.m.visible = d > 0; if (e.u) { const c = 1 - smooth(seg(f2, 0, .16)); e.m.position.set(e.p[0] * c, e.p[1] + f2 * 5, e.p[2] * c); e.m.rotation.set(e.r[0] + f2 * 1.2, e.r[1] + f2 * 2, e.r[2]); } else { e.m.position.set(e.p[0], e.p[1] + f2 * 4.5, e.p[2] + f2 * .6); e.m.rotation.set(e.r[0] + f2 * 1.4, e.r[1], e.r[2] + f2 * 1.2); } }
      const T1 = lv * this.z, tok = (str, u, s0) => setStream(str.geometry, u, [o.x, T1, o.z], u[1], lerp(u[1], T1, Math.pow(seg(t, s0, s0 + .14), 1.6)), .07 * (1 - .93 * smooth(seg(t, s0 + DUR - .18, s0 + DUR + .02))), t);
      if (t > s1 && t < s1 + DUR + .02) { on = 1; tok(this.stream, u1, s1); } if (m && t > s2 && t < s2 + DUR + .02) { on2 = 1; tok(this.stream2, u2, s2); }
    });
    this.stream.visible = !!on; if (this.stream2) this.stream2.visible = !!on2;
    return { fire: 0 };
  }
  draw(t, e, yaw, cam, aspect) { this.az = yaw + Math.sin(t * .38) * .10 + (1 - outCubic(seg(t, 0, 2.2))) * .5; if (this.sjaj) this.sjaj.draw(t, 1, this.az); super.draw(t, e, yaw, cam, aspect); }
}
