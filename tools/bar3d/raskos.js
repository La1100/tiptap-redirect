/* TipTap × BHT — najskuplja pića (Lario, 28. 12.): crna pozornica sa zlatnim rubom, zlatni luk iza boce, odsjaj koji klizi
   preko stakla i mirna zlatna prašina. Tri vrha imaju svoj potpis: Armand zlatne listiće, Dom zvijezde, Altius planine.
   Sve je funkcija vremena t i sve je jeftino: nekoliko ploha i jedan oblak točaka, bez dodatnih prolaza. */
import { daleko, T, PI, TAU, lerp, seg, smooth, outCubic, inOut, rng, v3c, mat, glow, metalMat, Dots } from './jezgra.js';

/** boje [rub i luk, svjetlo u sredini] */
const VR = {
  armand: { a: '#ffcf6a', b: '#a86c14', mood: ['#ffc65c', '#b8791e'], n: 60 },
  dom: { a: '#e6cf8e', b: '#4c5a2a', mood: ['#c9b46a', '#4a5a3a'], n: 40 },
  altius: { a: '#cfe4ff', b: '#345c9a', mood: ['#8fc0ff', '#4a6ad0'], n: 36 },
  rose: { a: '#ffc9a4', b: '#a3524a', mood: ['#ffb48e', '#b8605a'], n: 54 },
  safir: { a: '#d8d6b0', b: '#2a5ab0', mood: ['#5a94f0', '#c9a45a'], n: 50 },
  zlato: { a: '#ffd27a', b: '#8a541a', mood: ['#ffc060', '#8a541a'], n: 54 }
};
/** koje piće dobiva poseban prikaz (naziv je već malim slovima i bez kvačica) */
export const raskos = n => /armand|ace of spades/.test(n) ? 'armand' : /dom perignon/.test(n) ? 'dom' : /altius/.test(n) ? 'altius' : /moet/.test(n) && /rose/.test(n) ? 'rose' : /moet.*ice/.test(n) || /(jack|jd).*single barrel/.test(n) ? 'zlato' : /star of bombay/.test(n) ? 'safir' : null;
export const raskosMood = k => VR[k].mood;

let PT = null;
/** snježni vrhovi: jednom nacrtana slika, rubovi se gube u mraku */
function planine() {
  if (PT) return PT; const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), R = rng(23);
  const greben = (P, k, seed) => { let L = P; const r = rng(seed); for (let s = 0; s < 6; s++) { const N = []; for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]]; N.push(a, [(a[0] + b[0]) / 2 + (r() - .5) * (b[0] - a[0]) * .3, (a[1] + b[1]) / 2 + (r() - .5) * (b[0] - a[0]) * k]); } N.push(L[L.length - 1]); L = N; } return L; };
  const lanac = (vrhovi, seed, svj, sj, dno) => {
    const L = greben(vrhovi, .42, seed); x.save(); x.beginPath(); x.moveTo(0, h); L.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(w, h); x.closePath(); x.clip(); x.fillStyle = sj; x.fillRect(0, 0, w, h);
    for (const [vx, vy] of vrhovi) { if (vy > 330) continue; const y = h - vy; for (let i = 0; i < 7; i++) { const s = vx + (R() - .62) * y * .9, l = y * (.35 + R() * .5); x.beginPath(); x.moveTo(vx, vy - 8); x.lineTo(s - l * .16, vy + l * .55); x.lineTo(s - l * .02, vy + l * .42); x.lineTo(s + l * .06, vy + l * .8); x.lineTo(s + l * .16, vy + l * .36); x.closePath(); const g = x.createLinearGradient(0, vy, 0, vy + l * .8); g.addColorStop(0, svj); g.addColorStop(1, 'rgba(150,185,235,0)'); x.fillStyle = g; x.globalAlpha = .55; x.fill(); } }
    x.globalAlpha = 1; const g = x.createLinearGradient(0, 120, 0, h); g.addColorStop(0, 'rgba(6,10,22,0)'); g.addColorStop(1, dno); x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore(); x.beginPath(); L.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.strokeStyle = svj; x.globalAlpha = .5; x.lineWidth = 1.6; x.stroke(); x.globalAlpha = 1;
  };
  lanac([[0, 400], [130, 250], [250, 330], [400, 130], [520, 270], [640, 60], [770, 260], [880, 170], [1024, 390]], 4, '#dcebff', '#22365c', 'rgba(8,12,26,.95)');
  lanac([[0, 430], [90, 340], [230, 420], [330, 310], [470, 420], [760, 400], [900, 290], [1024, 420]], 9, '#b4cdf2', '#131f3a', 'rgba(5,8,18,1)');
  x.globalCompositeOperation = 'destination-in'; let g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'transparent'); g.addColorStop(.24, '#000'); g.addColorStop(.76, '#000'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, w, h); g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(.62, '#000'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  PT = new T.CanvasTexture(c); PT.colorSpace = T.NoColorSpace; return PT;
}

export class Raskos {
  /** o: { x, z, h (boca), cx, cz, R (pozornica), slike: () => plohe boce, odraz } */
  constructor(world, k, o) {
    const v = this.v = VR[k]; this.k = k; this.o = o; const add = (m, ro) => { m.renderOrder = ro; world.add(m); return m; };
    const pod = this.pod = add(new T.Mesh(new T.CircleGeometry(o.R, 96), mat(`uniform vec3 a,b;uniform vec2 uC;uniform float uO;void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);float l=exp(-dot(p-uC,p-uC)*3.2);float hl=.35+.65*pow(.5+.5*cos(an+1.57+sin(uT*.35)*.7),6.);
      float rub=smoothstep(.945,.955,r)*smoothstep(.975,.965,r);vec3 c=vec3(.016,.014,.018)+b*l*.34+a*rub*hl*.9+a*pow(max(0.,1.-abs(p.y+.62)*2.4),3.)*.05*smoothstep(1.,.3,abs(p.x));float k=smoothstep(1.,.985,r)*uO;gl_FragColor=vec4(c*k,k*.96);}`, { a: { value: v3c(v.a) }, b: { value: v3c(v.b) }, uC: { value: new T.Vector2((o.x - o.cx) / o.R, -(o.z - o.cz) / o.R / o.sq) }, uO: { value: 0 } })), -4.6); pod.rotation.x = -PI / 2; pod.position.set(o.cx, -.06, o.cz);
    const ob = this.ob = add(new T.Mesh(new T.TorusGeometry(o.R, .06, 8, 120), metalMat(v.a, .04)), -4.55); ob.rotation.x = PI / 2; ob.position.set(o.cx, -.08, o.cz);
    // luk svjetla iza boce
    const mj = k === 'altius' && o.mj, L = mj ? mj[2] * 3.5 : o.L, luk = this.luk = add(new T.Mesh(new T.PlaneGeometry(L, L), mat(`uniform vec3 a,b;uniform float uO,uP;void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.x,-p.y),k=abs(an)/3.14159;float on=smoothstep(uP,uP-.06,k);
      float d=abs(r-.72),li=smoothstep(.0085,.003,d)*(.55+.45*cos(an*2.+uT*.5))+exp(-d*26.)*.30;float gl=exp(-pow(abs(abs(an)-uP*3.14159)*7.,2.))*exp(-d*30.)*step(uP,.995)*2.;float s=.5+.5*sin(an*9.+uT*.22)*sin(an*5.-uT*.16);float zr=s*s*smoothstep(.12,.45,r)*smoothstep(1.,.4,r)*.20;
      vec3 c=a*(li*on+gl)+mix(b,a,.35)*zr*uP+b*smoothstep(.95,.0,r)*.34*uP;c*=uO*smoothstep(1.,.86,r);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`, { a: { value: v3c(v.a) }, b: { value: v3c(v.b) }, uO: { value: 0 }, uP: { value: 0 } })), -4.9); if (mj) luk.position.set(mj[0], mj[1], -7.3); else luk.position.set(o.cx, o.ly, -4.2);
    if (k === 'altius') { const m = this.gore = add(new T.Mesh(new T.PlaneGeometry(o.R * 3.0, o.R * 1.5), new T.MeshBasicMaterial({ map: planine(), transparent: true, depthWrite: false })), -5.2); m.position.set(o.cx, o.R * .62, -6.4); }
    // boca Altiusa svijetli iznutra, od dna prema grlu; svjetlo ide s njom i kad se toči, a led oko nje ga upija
    if (k === 'altius') { const [g, y, h, w] = o.nosac(), s = this.sj = new T.Mesh(new T.PlaneGeometry(1, 1), glow('#4a94ff', 0)); s.scale.set(w * 1.5 + 2.4, h * 1.3, 1); s.position.set(0, y - h * .1, -.05); s.renderOrder = 3; g.add(s); if (o.led) { const l = this.sl = add(new T.Mesh(new T.PlaneGeometry(1, 1), glow('#5aa2ff', 0)), 9); l.scale.set(6.4, 2.6, 1); l.position.set(...o.led); } }
    this.to = add(new Dots(v.n + (k === 'dom' ? 250 : 40), true), 42); const R = rng(31); this.W = Array.from({ length: 300 }, () => [R(), R(), R(), R()]);
    if (k === 'armand') { const N = this.nl = 46, g = new T.PlaneGeometry(.24, .30, 2, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (p.getX(i) * p.getX(i) - p.getY(i) * p.getY(i) * .6) * 1.6); g.computeVertexNormals(); this.li = add(new T.InstancedMesh(g, metalMat('#ffc850', .1), N), 43); this.li.frustumCulled = false; this.q = new T.Object3D(); }
  }
  draw(t, a = 1, az = 0) {
    const { o, v, W, k } = this, c = v3c(v.a), up = outCubic(seg(t, 0, 1.1)), D = this.to.begin(); this.pod.material.uniforms.uO.value = up * a; this.pod.scale.set(.6 + .4 * up, (.6 + .4 * up) * o.sq, 1); this.ob.material.uniforms.uO.value = up * a; this.ob.scale.set(.6 + .4 * up, (.6 + .4 * up) * o.sq, 1);
    const l = this.luk.material.uniforms; l.uP.value = inOut(seg(t, .2, 1.9)); l.uO.value = a * smooth(seg(t, .1, .7)); if (this.gore) { const g = smooth(seg(t, .1, 2)); this.gore.material.opacity = g * a * .85; this.gore.position.y = o.R * .62 - (1 - g) * 1.2; }
    // odsjaj koji polako prijeđe preko boce
    const P = 4.6, f = (t + P - .75) % P, sj = lerp(-.3, 1.7, seg(f, 0, 1.25)); for (const m of o.slike()) { const u = m.material.uniforms; if (u.uSj) { u.uSj.value = sj; u.uSc.value.copy(c); } }
    if (this.sj) { const g = .62 * smooth(seg(t, .7, 2.2)) * (.86 + .14 * Math.sin(t * 1.15)); for (const m of o.slike()) m.material.uniforms.uGl.value = g; this.sj.material.uniforms.uO.value = g * a * .62; if (this.sl) this.sl.material.uniforms.uO.value = g * .30 * (1 - (o.van ? o.van() : 0)); }
    // zlatna prašina i pokoji bljesak
    const w = o.R * 1.9; for (let i = 0; i < v.n; i++) { const q = W[i], y = 1 - (t * (.025 + q[1] * .035) + q[0]) % 1, X = o.cx + (q[2] - .5) * w + Math.sin(t * .5 + i) * .25, Y = y * o.h * 1.35, Z = o.cz + (q[3] - .5) * 5; D.put(X, Y, Z, .05 + q[1] * .08, c.x, c.y, c.z, Math.sin(y * PI) * (.35 + .5 * Math.sin(t * 2.2 + q[0] * 40)) * up * a * daleko(X, Y, Z, o.case, az)); }
    for (let i = 0; i < 5; i++) { const z = t * .42 + i * .2, n = Math.floor(z), b = Math.pow(Math.sin((z - n) * PI), 8), q = W[(n * 7 + i * 31) % 290], x = o.x + (q[0] - .5) * o.h * .42, y = o.h * (.12 + q[1] * .84); if (b < .02 || t < 1.2) continue; for (let j = -3; j <= 3; j++) { const s = .16 * (1 - Math.abs(j) / 4), g = b * a * (1 - Math.abs(j) * .22); D.put(x + j * .11, y, o.z + .9, s, 1, .96, .85, g); if (j) D.put(x, y + j * .13, o.z + .9, s, 1, .96, .85, g); } }
    if (k === 'dom') {
      // zvijezde: miran svod iza boce i spirala koja se penje oko nje
      for (let i = 0; i < 90; i++) { const q = W[i + 60], s = q[3] * q[3], an = seg(t, .3 + q[0] * 1.8, .9 + q[0] * 1.8); D.put(o.cx + (q[0] - .5) * o.R * 3.1, o.h * (.12 + q[1] * 1.25), -5.4, .09 + s * .24, 1, .95 - q[2] * .1, .82, an * a * (.45 + .55 * s) * (.6 + .4 * Math.sin(t * (1 + q[2] * 2) + i))); }
      const e = seg(t, .5, 3.2); for (let i = 0; i < 120; i++) { const q = W[i + 150], u = ((i / 120) + t * .035) % 1; if (u > e) continue; const an = u * TAU * 2.1 - t * .5, r = 1.75 + .35 * Math.sin(u * 9 + 1) + (q[0] - .5) * .5; D.put(o.x + Math.cos(an) * r, u * o.h * 1.12 + (q[1] - .5) * .4, o.z + Math.sin(an) * r * .8, .10 + q[2] * q[2] * .22, 1, .88, .58, a * Math.sin(u * PI) * (.4 + .6 * Math.abs(Math.sin(t * 1.6 + i * 2.1)))); }
    }
    D.end();
    if (this.li) { const q = this.q, W1 = W; for (let i = 0; i < this.nl; i++) { const w4 = W1[i + 70], y = 1 - ((t * (.05 + w4[1] * .045) + w4[0]) % 1), s = smooth(seg(t, .6 + w4[2], 1.4 + w4[2])) * smooth(seg(y, 0, .1)) * (1 - smooth(seg(y, .88, 1))) * a; const an = w4[2] * TAU + t * .12, r = 2.2 + w4[3] * o.R * .75; q.position.set(o.cx + Math.cos(an) * r * 1.05 + Math.sin(t * .9 + i) * .3, y * o.h * 1.3, o.cz + Math.sin(an) * r * .7); q.rotation.set(t * (.7 + w4[0]) + i, t * (.5 + w4[3]) + i * 2, i); const p = q.position; q.scale.setScalar(s * daleko(p.x, p.y, p.z, o.case, az) * (.55 + w4[1] * .75) + 1e-4); q.updateMatrix(); this.li.setMatrixAt(i, q.matrix); } this.li.instanceMatrix.needsUpdate = true; }
  }
}
