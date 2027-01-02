/* TipTap × BHT — konobarski otvarač i pluteni čep (Lario, 2. 1. 2027.): vijak se zavrti u čep, poluga sjedne na grlo,
   ručka se podigne i čep izađe. 1 jedinica je oko 29 mm. Ishodište je sredina grla na visini ruba. */
import { T, V3, PI, TAU, clamp, lerp, seg, smooth, outCubic, inOut, lit, metalMat, rezi, lathe } from './jezgra.js';

const CEPH = 1.55, VIJ = 1.72, UVOJ = .40, L1 = 1.30, D1 = 1.72, H0 = .50;       // visina čepa, dužina vijka, korak navoja, poluga, krak ručke, ručka iznad ruba
export const VADI = 2.75;                                                         // koliko cijela radnja traje
const FX = -.50, FY = .03;                                                        // gdje poluga sjedi na grlu

/** r = polumjer grla na slici boce, trag = boja vina na dnu čepa */
export function vadicep(r, trag) {
  const g = new T.Group(), k = clamp(r / .47, .7, 1.15), cr = r * .70, pl = rezi(lit({ color: '#c99a5e', bump: .9, gloss: .12 })), me = metalMat('#eef1f6', .06), mv = rezi(metalMat('#f2f4f8', .04)), cr_ = lit({ color: '#15130f', gloss: 1.2 }), zl = metalMat('#e9b95c', .08);
  // čep: blago zaobljeni rubovi, a dolje trag vina
  const cep = new T.Group(), ck = lathe([[0, -CEPH], [cr * .90, -CEPH], [cr, -CEPH + .06], [cr * .97, -CEPH * .5], [cr, -.06], [cr * .92, 0], [0, 0]], pl, 40), rub = lathe([[cr * .99, -CEPH + .05], [cr * 1.004, -CEPH + .07], [cr * 1.002, -CEPH + .30], [cr * .985, -CEPH + .32]], rezi(lit({ color: trag, bump: .6, gloss: .1 })), 40); cep.add(ck, rub); g.add(cep);
  // alat: vijak visi iz sredine ručke, poluga je na lijevom kraju
  const al = new T.Group(), vj = new T.Group(), ru = new T.Group(), po = new T.Group(); g.add(al); al.add(vj, ru, po);
  class Uvojnica extends T.Curve { getPoint(t, o = new V3()) { const y = -.30 - t * VIJ, a = -t * VIJ / UVOJ * TAU, q = .135 * k * Math.min(1, (1 - t) * 9 + .05); return o.set(Math.cos(a) * q, y, Math.sin(a) * q); } }
  const tu = new T.TubeGeometry(new Uvojnica(), 260, .042, 8), P = tu.attributes.position, sr = new V3(), uv = new Uvojnica(); for (let i = 0; i <= 260; i++) { uv.getPoint(i / 260, sr); const s = i > 236 ? lerp(1, .15, (i - 236) / 24) : 1; for (let j = 0; j < 9; j++) { const o = i * 9 + j; P.setXYZ(o, lerp(sr.x, P.getX(o), s), lerp(sr.y, P.getY(o), s), lerp(sr.z, P.getZ(o), s)); } } tu.computeVertexNormals();
  const vijak = new T.Mesh(tu, mv), vrat = new T.Mesh(new T.CylinderGeometry(.055, .055, .34, 14), me); vrat.position.y = -.14; vj.add(vijak, vrat);
  // ručka: duga, blago savijena, crna sa zlatnim zakovicama i čeličnom jezgrom
  const sh = new T.Shape(); sh.moveTo(-1.92, -.17); sh.bezierCurveTo(-1.2, -.30, -.5, -.20, .1, -.17); sh.bezierCurveTo(.9, -.13, 1.5, -.30, 2.02, -.34); sh.bezierCurveTo(2.30, -.34, 2.34, -.02, 2.10, .06); sh.bezierCurveTo(1.4, .26, .8, .27, .1, .24); sh.bezierCurveTo(-.6, .21, -1.2, .30, -1.86, .22); sh.bezierCurveTo(-2.12, .16, -2.12, -.12, -1.92, -.17);
  const eks = (d, b, m) => { const e = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b * .8, bevelSegments: 5, curveSegments: 20 }); e.translate(0, 0, -d / 2); return new T.Mesh(e, m); }; const tijelo = eks(.20, .10, cr_), jezgra = eks(.05, .012, me); jezgra.scale.set(1.035, 1.24, 1); ru.add(tijelo, jezgra);
  for (const x of [-1.5, .02, 1.55]) { const z = new T.Mesh(new T.CylinderGeometry(.075, .075, .46, 20), zl); z.rotation.x = PI / 2; z.position.set(x, x > 1 ? -.04 : .02, 0); ru.add(z); }
  // poluga s dva zuba, okreće se oko lijevog kraja ručke; duž −y
  const ps = new T.Shape(); ps.moveTo(-.13, .12); ps.lineTo(.13, .12); ps.lineTo(.15, -L1 * .46); ps.lineTo(.26, -L1 * .52); ps.lineTo(.13, -L1 * .60); ps.lineTo(.13, -L1 * .92); ps.lineTo(.27, -L1 * 1.0); ps.lineTo(.10, -L1 * 1.07); ps.lineTo(-.10, -L1 * .96); ps.lineTo(-.14, -L1 * .5); ps.closePath(); const pe = new T.ExtrudeGeometry(ps, { depth: .22, bevelEnabled: true, bevelThickness: .03, bevelSize: .025, bevelSegments: 3 }); pe.translate(0, 0, -.11); po.add(new T.Mesh(pe, me));
  g.traverse(o => { if (o.isMesh) { o.renderOrder = 18; o.frustumCulled = false; } });
  const A = new V3(), kut = h => { const dx = FX, dy = FY - h, l = Math.hypot(dx, dy), a = (D1 * D1 - L1 * L1 + l * l) / (2 * l), q = Math.sqrt(Math.max(0, D1 * D1 - a * a)); return A.set(dx / l * a + dy / l * q, h + dy / l * a - dx / l * q, 0); };
  /** s = vrijeme od početka (0..VADI), y0 = visina ruba u prostoru; vraća koliko je čep izašao */
  return { g, postavi(s, y0) {
    const d = outCubic(seg(s, 0, .38)), v = seg(s, .34, 1.28), vr = v * v * (3 - 2 * v) * .35 + v * .65, pd = smooth(seg(s, 1.22, 1.46)), c = CEPH * .93 * (.30 * smooth(seg(s, 1.46, 1.74)) + .70 * smooth(seg(s, 1.72, 2.08))), po2 = seg(s, 2.08, VADI), van = po2 > 0 ? outCubic(seg(s, 2.08, 2.34)) : 0, zz = po2 * po2;
    const dub = VIJ * .94, ulaz = (1 - vr) * dub, lift = c + van * .55, h = H0 + ulaz + lift + (1 - d) * 3.2; mv.uniforms.uRub.value = y0 + Math.max(-.02, van > 0 ? -9 : lift) + (van > 0 ? 0 : 0); pl.uniforms.uRub.value = rub.material.uniforms.uRub.value = van > 0 ? -99 : y0 - .012;
    // vijak je u čepu: dok je čep u grlu, vidi se samo dio iznad njega; poslije ide zajedno s čepom
    if (van > 0) mv.uniforms.uRub.value = -99; vijak.visible = true; cep.position.y = lift; const a = kut(H0 + c), nag = Math.atan2(H0 + c - a.y, -a.x); const nagib = lerp(0, nag, pd) * (1 - smooth(seg(s, 2.08, 2.5)) * .6);
    vj.position.set(0, h, 0); vj.rotation.y = -vr * dub / UVOJ * TAU; ru.position.set(0, h, 0); const okr = (1 - vr) * dub / UVOJ * TAU; al.rotation.y = okr; vj.rotation.y = 0; ru.rotation.z = nagib;
    const ex = -D1 * Math.cos(nagib), ey = h - D1 * Math.sin(nagib); po.position.set(ex, ey, .0); const cilj = Math.atan2(FX - a.x, -(FY - a.y)); po.rotation.z = lerp(PI * .5 - .06, cilj, pd) + smooth(seg(s, 2.08, 2.5)) * .5;
    // pop: čep i otvarač zajedno odu gore i u stranu
    g.position.set(-zz * 3.4, van * .25 + zz * 7.5, zz * 2.2); g.rotation.set(0, 0, zz * .9); return { c, pop: s - 2.08, van };
  } };
}
