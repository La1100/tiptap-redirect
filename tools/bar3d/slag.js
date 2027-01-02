/* Šlag iz metalne boce (Lario, 1. 1. 2027.): boca sa sapnicom i debeli rebrasti trak koji se slaže u krug do vrha.
   Trak je jedna mreža; koliko ga je istisnuto određuje samo uH (duljina), pa je i dalje sve funkcija vremena. */
import { T, V3, PI, TAU, clamp, lerp, seg, smooth, rng, mat, metalMat, lathe } from './jezgra.js';

/** zrnata drška: dijamantni uzorak na metalu */
const zrno = (nx, ny) => { const m = metalMat('#dfe3ea', 0); m.uniforms.uZ = { value: new T.Vector2(nx, ny) }; m.fragmentShader = m.fragmentShader.replace('uniform vec3 uTint;', 'uniform vec3 uTint;uniform vec2 uZ;').replace('gl_FragColor=', `vec2 z=vUv*uZ;float z1=abs(fract(z.x+z.y)-.5)*2.,z2=abs(fract(z.x-z.y)-.5)*2.,zh=min(z1,z2);c*=.42+.95*smoothstep(.02,.55,zh)+.28*(fract(z.x+z.y)-.5);gl_FragColor=`); return m; };
/** fino brušen čelik */
const brus = m => { m.fragmentShader = m.fragmentShader.replace('vL.y*22.', 'vL.y*64.').replace('r*1.1+.05', 'r*.8+.15'); return m; };
/** traka uz krivulju u ravnini xy: poluga boce */
function poluga(P, m, w, d) {
  const cu = new T.CatmullRomCurve3(P.map(p => new V3(p[0], p[1], 0))), n = 48, k = 20, V = [], I = [];
  for (let j = 0; j <= n; j++) { const q = j / n, c = cu.getPointAt(q), t = cu.getTangentAt(q), nx = -t.y, ny = t.x, e = Math.min(1, Math.sqrt(Math.min(q, 1 - q) * 26 + .02)), a = lerp(d[0], d[1], q) * e, b = lerp(w[0], w[1], smooth(q)) * e;
    for (let i = 0; i < k; i++) { const f = i / k * TAU, x = Math.sign(Math.cos(f)) * Math.pow(Math.abs(Math.cos(f)), .7) * a, z = Math.sign(Math.sin(f)) * Math.pow(Math.abs(Math.sin(f)), .7) * b; V.push(c.x + nx * x, c.y + ny * x, z); if (j < n) { const o = j * k + i, r = j * k + (i + 1) % k; I.push(o, o + k, r, r, o + k, r + k); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return new T.Mesh(g, m);
}
/** boca za šlag, okrenuta naglavce: ishodište je vrh sapnice, sapnica gleda ravno dolje. Mjere su s Lariove slike, bez natpisa. */
export function sifon(K = .0098) {
  const u = new T.Group(), tijelo = brus(metalMat('#f1f3f7', .16)), sjaj = metalMat('#f4f6fa', .05), L = a => a.map(p => [p[0] * K, p[1] * K]);
  const os = (p, d, pts, m, n = 48) => { const g = lathe(L(pts), m, n), l = Math.hypot(d[0], d[1]); g.position.set(p[0] * K, p[1] * K, 0); g.rotation.z = Math.atan2(-d[0] / l, d[1] / l); u.add(g); return g; };
  u.add(lathe(L([[0, 4], [60, 4], [66, 0], [96, 0], [106, 5], [111, 18], [113, 50], [112, 110], [109, 190], [104, 275], [98, 360], [92, 440], [87.5, 505], [85, 530], [80, 544], [72, 550], [70, 556]]), tijelo, 96));
  u.add(lathe(L([[70, 552], [77, 553], [80.5, 557], [80.5, 566], [80, 628], [77, 633], [72, 636]]), sjaj, 96));
  u.add(lathe(L([[75, 634], [73, 648], [66, 662], [50, 676], [30, 686], [0, 690]]), sjaj, 64));
  // sapnica
  const sd = [-.457, .889], sp = [-34, 642];
  os(sp, sd, [[36, 0], [33, 40], [29, 70], [27, 92]], sjaj); os(sp, sd, [[24, 92], [29, 93], [30, 96], [30, 122], [29, 125], [22, 126]], zrno(26, 3)); os(sp, sd, [[22, 124], [23.5, 130], [23.5, 158], [21, 168], [18.5, 174], [18.5, 262], [17.5, 262], [17, 200]], sjaj);
  const S = os(sp, sd, [[17.5, 262], [16.5, 262]], sjaj), n = 7; for (let i = 0; i < n; i++) { const g = new T.CylinderGeometry(14.5 * K, 18.5 * K, 44 * K, 6, 4, true, i / n * TAU, TAU / n * .66), l = new T.Mesh(g, sjaj); l.position.y = 284 * K; S.add(l); }
  const vrh = [sp[0] + sd[0] * 306, sp[1] + sd[1] * 306];
  // drška s patronom
  const cd = [.60, .80], cp = [22, 640]; os(cp, cd, [[38, 0], [37, 26], [34, 34]], sjaj); os(cp, cd, [[33, 32], [34.5, 35], [34.5, 62], [33, 65]], metalMat('#8d9199', 0)); os(cp, cd, [[33, 64], [36.5, 66], [36.5, 214], [33, 216]], zrno(20, 14)); os(cp, cd, [[33, 214], [35.5, 217], [35.5, 258], [33.5, 262], [0, 263]], sjaj);
  // poluga i vijak
  u.add(poluga([[2, 738], [-30, 736], [-70, 722], [-104, 712], [-128, 690], [-150, 636], [-174, 584], [-199, 548]].map(p => [p[0] * K, p[1] * K]), sjaj, [27 * K, 13 * K], [8 * K, 5.5 * K]));
  const v = new T.Mesh(new T.CylinderGeometry(9 * K, 9 * K, 62 * K, 24), metalMat('#b9bec8', 0)); v.rotation.x = PI / 2; v.position.set(-14 * K, 724 * K, 0); u.add(v); const bl = new T.Mesh(new T.BoxGeometry(40 * K, 62 * K, 34 * K), sjaj); bl.position.set(-10 * K, 700 * K, 0); u.add(bl);
  // naglavce: smjer sapnice postaje (0, −1)
  const g = new T.Group(), a = -PI / 2 - Math.atan2(sd[1], sd[0]), c = Math.cos(a), s = Math.sin(a), x = vrh[0] * K, y = vrh[1] * K; u.rotation.z = a; u.position.set(-(x * c - y * s), -(x * s + y * c), 0); g.add(u); g.traverse(o => { if (o.isMesh) o.renderOrder = 25; }); return g;
}

/** rebrasti trak šlaga: krug uz rub, drugi krug na njemu, pa vrh. R = polumjer šalice na razini pića. */
export function trak(R, kat = 0) {
  const a = R * .292, r0 = R - a * 1.03, r1 = a * 1.22, W = 3.0, M = 1000 + kat * 330, P = [], th0 = PI * 1.12 + kat * TAU;
  for (let i = 0; i <= M; i++) { const w1 = i / M * (W + kat), w = w1 - kat, g0 = kat ? smooth(seg(w1, .70, 1.28)) : 0, ro = w < 1.95 ? lerp(r0, r1, smooth(seg(w, .86, 1.36))) * (1 - .06 * seg(w, 1.36, 1.95)) * (1 + .07 * g0 * (1 - seg(w, .8, 1.3))) : r1 * .94 * Math.pow(1 - seg(w, 1.95, W), .85), y = a * (.40 + 1.12 * g0 + 1.10 * smooth(seg(w, .70, 1.28)) + .18 * seg(w, 1.28, 1.95) + 1.55 * Math.pow(seg(w, 1.80, W), 1.15)), t = th0 - w * TAU; P.push(new V3(Math.sin(t) * ro, y, Math.cos(t) * ro)); }
  const z = P[P.length - 1]; for (let i = 1; i <= 90; i++) { const q = i / 90; P.push(new V3(z.x + a * .26 * q * q, z.y + a * 1.18 * (q - .08 * q * q * q), z.z + a * .08 * Math.sin(q * 2.4))); }
  const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + P[i].distanceTo(P[i - 1])); const S = D[D.length - 1], kraj = S - D[M], N = 232 + kat * 76, m = 42;
  let j = 0; const na = (s, o = new V3()) => { let l = 0, h = D.length - 1; while (h - l > 1) { const k = (l + h) >> 1; D[k] <= s ? l = k : h = k; } return o.lerpVectors(P[l], P[h], clamp((s - D[l]) / Math.max(1e-6, D[h] - D[l]))); };
  const C = [], TT = [], SS = [], RR = [], U = new V3(0, 1, 0), A = new V3(), B = new V3();
  for (let i = 0; i <= N; i++) { const s = S * i / N, c = na(s); SS.push(s); C.push(c); TT.push(na(Math.min(S, s + .05), A).clone().sub(na(Math.max(0, s - .05), B)).normalize());
    const q = seg(s, S - kraj - a * .25, S), w = seg(s, 0, S - kraj), poc = Math.sqrt(1 - Math.pow(1 - seg(s, 0, a * .95), 2)) * .97 + .03; RR.push(a * poc * (1 - .06 * smooth(seg(w, kat ? .60 : .48, kat ? .70 : .60)) - .40 * seg(w, kat ? .80 : .74, 1)) * (1 + .028 * Math.sin(s * 4.3) + .018 * Math.sin(s * 9.7 + 1)) * Math.max(.02, Math.pow(1 - q, .9) * (1 + .22 * q))); }
  const V = new Float32Array((N + 1) * m * 3), aC = new Float32Array(V.length), aT = new Float32Array(V.length), aA = new Float32Array(V.length), aS = new Float32Array(V.length / 3), I = [], lob = f => Math.pow(Math.abs(Math.cos(3.5 * f)), .62); const E1 = new V3(), E2 = new V3();
  for (let i = 0; i <= N; i++) { const t = TT[i]; U.addScaledVector(t, -U.dot(t)).normalize(); const sp = 1 - .13 * (1 - Math.abs(t.y)), uv = SS[i] * .42, c = C[i];
    E1.copy(U); E2.crossVectors(t, U); for (let k = 0; k < m; k++) { const f = k / m * TAU, g = f + uv, r = RR[i] * (.755 + .285 * lob(f)), x = Math.cos(g) * r, y = Math.sin(g) * r, o = (i * m + k) * 3; V[o] = c.x + E1.x * x + E2.x * y; V[o + 1] = c.y + (E1.y * x + E2.y * y) * sp; V[o + 2] = c.z + E1.z * x + E2.z * y; aC.set([c.x, c.y, c.z], o); aT.set([t.x, t.y, t.z], o); aS[i * m + k] = SS[i]; if (i < N) { const p = i * m + k, n = i * m + (k + 1) % m; I.push(p, n, p + m, n, n + m, p + m); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); const Nn = g.attributes.normal.array;
  // sjena između krugova: odvojeno od onoga što već leži i od onoga što tek dolazi na vrh
  const ds = S / N * 4; for (let p = 0; p < aS.length; p++) { const o = p * 3, s = aS[p], i = Math.floor(p / m); let o1 = 0, o2 = 0, sm = 0; for (let q = 2; q <= N; q += 4) { const sq = SS[q]; if (Math.abs(sq - s) < a * 1.5 || RR[q] < a * .12) continue; const c = C[q], x = c.x - V[o], y = c.y - V[o + 1], z = c.z - V[o + 2], l2 = x * x + y * y + z * z, l = Math.sqrt(l2), k = (x * Nn[o] + y * Nn[o + 1] + z * Nn[o + 2]) / l + .12; if (k <= 0 || l > a * 4) continue; const v = k * Math.min(1, RR[q] * RR[q] / l2) * ds / (RR[q] * 1.5); if (sq < s) o1 += v; else { o2 += v; sm += v * sq; } }
    const zl = .66 + .34 * smooth(clamp(lob((p % m) / m * TAU) * 1.25)), dno = lerp(1, lerp(.55, 1, smooth(seg(V[o + 1], -.1 * a, .75 * a))), clamp(.75 - Nn[o + 1])); aA[o] = zl * dno * Math.exp(-1.05 * o1); aA[o + 1] = Math.exp(-1.05 * o2); aA[o + 2] = o2 > 1e-4 ? sm / o2 : S * 2; }
  g.setAttribute('aC', new T.BufferAttribute(aC, 3)); g.setAttribute('aT', new T.BufferAttribute(aT, 3)); g.setAttribute('aA', new T.BufferAttribute(aA, 3)); g.setAttribute('aS', new T.BufferAttribute(aS, 1));
  return { g, a, S, kraj, na };
}
/** topla bijela, mekana sjena; uH istisnuto, uL visina sapnice nad slojem, uG duljina padanja, uW debljina u sapnici, uY razina pića */
export const slagMat = () => mat(`uniform float uO,uH,uY,uE;uniform vec3 uK;varying vec3 vA;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;
  N=normalize(N+(vec3(fbm(vL*5.),fbm(vL*5.+9.),fbm(vL*5.+17.))-.5)*.20+(vec3(ns(vL*23.),ns(vL*23.+5.),ns(vL*23.+11.))-.5)*.07);
  float k=dot(N,normalize(vec3(-.58,.60,.55))),w=clamp((k+.30)/1.30,0.,1.),f=max(dot(N,normalize(vec3(.80,.15,.55))),0.),up=N.y*.5+.5,ao=vA.x*mix(1.,vA.y,smoothstep(vA.z-.5,vA.z+.6,uH));
  vec3 c=vec3(1.,.988,.955)*(vec3(.47,.445,.42)+vec3(.50,.50,.49)*w*w*(.4+.6*ao)+vec3(.12,.105,.09)*f+vec3(.15,.145,.14)*up);c*=mix(vec3(.56,.44,.34),vec3(1.),smoothstep(.0,.9,ao));
  c+=vec3(.05,.035,.02)*(1.-w)*ao+uA*.025;float F=pow(1.-abs(dot(N,V)),4.);c+=env(reflect(-V,N))*(.018+.10*F)*ao;
  float h=vL.y+(fbm(vL*3.)-.5)*.12-uY;c=mix(uK*(.55+.6*w),c,smoothstep(-.06,.20,h));float al=mix(smoothstep(-.17,-.01,h),1.,uE);if(al<.01)discard;gl_FragColor=vec4(c,1.)*uO*al;}`, { uE: { value: 0 }, uK: { value: new V3(.7, .48, .3) }, uO: { value: 1 }, uH: { value: 0 }, uL: { value: 0 }, uG: { value: 1 }, uW: { value: .35 }, uY: { value: 0 } }, { side: T.DoubleSide, depthWrite: true, vertexShader: `attribute vec3 aC,aT,aA;attribute float aS;uniform float uH,uL,uG,uW;varying vec3 vN,vW,vL,vA;varying vec2 vUv;void main(){vUv=vec2(0.);float q=(uH-aS)/uG,x=clamp(q,0.,1.),f=q<=0.?0.:mix(uW,1.,x*x*(3.-2.*x));
  vA=vec3(mix(.94,aA.x,x*x),aA.yz);vec3 p=mix(aC,position,f);p.y+=uL*(1.-x)*(1.-x);vL=p;vec3 n=normalize(normal+aT*(1.-x)*.45);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}` });
/** točke na gornjoj površini šlaga, za posip */
export function vrhSlaga(g, n, R) {
  const V = g.attributes.position.array, N = g.attributes.normal.array, H = new Map(), h = .11; for (let i = 0; i < V.length; i += 3) { if (N[i + 1] < .15) continue; const k = Math.round(V[i] / h) + ',' + Math.round(V[i + 2] / h), q = H.get(k); if (q == null || V[q + 1] < V[i + 1]) H.set(k, i); }
  const K = [...H.values()], r = rng(31), L = []; for (let z = 0; L.length < n && z < n * 30; z++) { const i = K[Math.floor(r() * K.length)], d = Math.hypot(V[i], V[i + 2]) / R; if (r() > Math.exp(-d * d * 1.5) || N[i + 1] < r() * .7) continue; L.push({ x: V[i] + N[i] * .01, y: V[i + 1] + N[i + 1] * .012, z: V[i + 2] + N[i + 2] * .01, n: new V3(N[i], N[i + 1], N[i + 2]), d: r(), s: .034 + Math.pow(r(), 2.2) * .07, a: r() * TAU, v: r() }); } return L;
}
/** visina šlaga iznad točke (x, z), meko između susjednih polja */
export function visine(g) {
  const V = g.attributes.position.array, IX = g.index.array, h = .05, H = new Map(), kl = (i, j) => i * 4099 + j, put = (x, y, z) => { const k = kl(Math.round(x / h), Math.round(z / h)), q = H.get(k); if (q == null || q < y) H.set(k, y); };
  for (let i = 0; i < IX.length; i += 3) { const a = IX[i] * 3, b = IX[i + 1] * 3, c = IX[i + 2] * 3; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [.5, 0], [0, .5], [.5, .5], [.34, .33]]) { const w = 1 - u - v; put(V[a] * w + V[b] * u + V[c] * v, V[a + 1] * w + V[b + 1] * u + V[c + 1] * v, V[a + 2] * w + V[b + 2] * u + V[c + 2] * v); } }
  const uz = (i, j) => { let q = H.get(kl(i, j)); if (q != null) return q; let s = 0, n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { q = H.get(kl(i + a, j + b)); if (q != null) { s += q; n++; } } return n ? s / n : 0; };
  return (x, z) => { const a = Math.floor(x / h), b = Math.floor(z / h), u = x / h - a, v = z / h - b; return lerp(lerp(uz(a, b), uz(a + 1, b), u), lerp(uz(a, b + 1), uz(a + 1, b + 1), u), v); };
}
