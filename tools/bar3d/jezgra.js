/* TipTap × BHT — 3D bar: svjetla, materijali, čaše, tekućine i ukrasi.
   Sve je funkcija vremena (bez nakupljanja stanja), pa se scena može zaustaviti, ponoviti i snimiti. */
import * as T from 'three';
import { NATPIS, NATPIS_AR } from './natpis.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export { T };
export const V3 = T.Vector3, PI = Math.PI, TAU = PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = x => x * x * (3 - 2 * x);
export const outCubic = x => 1 - Math.pow(1 - x, 3);
export const inOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const outBack = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
export const bounce = x => { const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375; };
export function rng(seed) { let s = (seed * 7919 + 13) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
export const col = c => new T.Color(c);
const v3c = c => { const k = new T.Color(c).convertLinearToSRGB(); return new V3(k.r, k.g, k.b); };   // sve boje su u sRGB prostoru, bez pretvorbe na izlazu

/* ---------- okolina (softboxovi i svjetla bara) — zajednička svim materijalima ---------- */
export const U = { uT: { value: 0 }, uA: { value: v3c('#ffb45e') }, uB: { value: v3c('#5a78ff') }, uFlash: { value: 0 }, uFire: { value: new T.Vector4(0, 0, 0, 0) }, uEnv: { value: null }, uNs: { value: null } };
/* Odsjaji i šum su teksture izračunate unaprijed: sjenčar ih samo pročita, pa svaka kockica leda i čaša traže višestruko manje rada.
   okolina: oktaedarska slika 160 × 160 za svaki par boja; vrijednosti do 4 spremljene su kao korijen (glatki tamni prijelazi) */
const EN = 160, ENVS = new Map(), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, box2 = (x, y, cx, cy, sx, sy, f) => ss(f, -f, Math.max(Math.abs(x - cx) - sx, Math.abs(y - cy) - sy)), ga = (x, k) => Math.exp(-Math.pow(x * k, 2));
function okolina(a, b) {
  const D = new Uint8Array(EN * EN * 4), A = [a.x, a.y, a.z], B = [b.x, b.y, b.z], K = [[1, .97, .92], [1, .95, .88]];
  for (let j = 0, k = 0; j < EN; j++) for (let i = 0; i < EN; i++, k += 4) {
    let x = (i + .5) / EN * 2 - 1, z = (j + .5) / EN * 2 - 1; const y0 = 1 - Math.abs(x) - Math.abs(z); if (y0 < 0) { const q = x; x = (1 - Math.abs(z)) * (q < 0 ? -1 : 1); z = (1 - Math.abs(q)) * (z < 0 ? -1 : 1); }
    const l = Math.hypot(x, y0, z), az = Math.atan2(x / l, z / l), el = y0 / l, m = ss(-.6, .9, el), lo = ss(-.7, .3, el), p1 = .20 * ga(az - 1.9, 1.1) * lo + .55 * box2(az, el, 2.75, .05, .3, .22, .16), p2 = .22 * ga(az + 2.1, 1.1) * lo + .55 * box2(az, el, -2.8, 0, .3, .2, .16), b1 = 1.25 * box2(az, el, -1.02, .28, .24, .5, .07), b2 = .85 * box2(az, el, 1.22, .22, .09, .56, .05), t = .8 * ss(.8, .97, el), w = ss(-.9, .9, az);
    let bk = 0; for (let f = 0; f < 5; f++) bk += ss(.13, .09, Math.hypot(az - (-2.4 + f * 1.15), (el - (.1 + .22 * Math.sin(f * 2.3))) * 1.4));
    for (let c = 0; c < 3; c++) { const v = lerp([.018, .016, .02][c], [.07, .065, .075][c], m) + A[c] * p1 + B[c] * p2 + K[0][c] * b1 + K[1][c] * b2 + lerp(1, A[c], .4) * t + lerp(A[c], B[c], w) * bk * .3; D[k + c] = Math.round(255 * Math.sqrt(clamp(v / 4))); } D[k + 3] = 255;
  }
  const t = new T.DataTexture(D, EN, EN); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}
export function mood(a, b) { const k = a + b; let t = ENVS.get(k); U.uA.value.copy(v3c(a)); U.uB.value.copy(v3c(b)); if (!t) ENVS.set(k, t = okolina(U.uA.value, U.uB.value)); U.uEnv.value = t; }
{ const n = 32, D = new Uint8Array(n * n * n), R = rng(77); for (let i = 0; i < D.length; i++) D[i] = R() * 256; const t = new T.Data3DTexture(D, n, n, n); t.format = T.RedFormat; t.unpackAlignment = 1; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.uNs.value = t; }
const ENV = `
uniform float uT,uFlash;uniform vec3 uA,uB;uniform vec4 uFire;uniform sampler2D uEnv;uniform highp sampler3D uNs;
vec3 env(vec3 d){
 vec3 q=d/(abs(d.x)+abs(d.y)+abs(d.z));vec2 p=q.y<0.?(1.-abs(q.zx))*vec2(q.x<0.?-1.:1.,q.z<0.?-1.:1.):q.xz;
 vec3 c=textureLod(uEnv,p*.5+.5,0.).rgb;c*=c*4.;
 if(uFire.w>0.)c+=vec3(1.,.72,.35)*uFire.w*pow(max(dot(d,normalize(uFire.xyz+vec3(0.,.001,0.))),0.),6.);
 return c*(1.+uFlash);
}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return textureLod(uNs,(i+f+.5)/32.,0.).r;}
float fbm(vec3 p){return ns(p)*.55+ns(p*2.1+3.1)*.28+ns(p*4.3+7.7)*.17;}
`;
const VERT = `varying vec3 vN,vW,vL;varying vec2 vUv;void main(){vUv=uv;vL=position;vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;vL+=float(gl_InstanceID)*vec3(3.7,1.3,2.1);
#endif
vec4 w=modelMatrix*p;vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
const HEAD = 'precision highp float;varying vec3 vN,vW,vL;varying vec2 vUv;' + ENV;
export function mat(frag, uni = {}, o = {}) {
  return new T.ShaderMaterial(Object.assign({ vertexShader: VERT, fragmentShader: HEAD + frag, uniforms: Object.assign({}, U, uni), transparent: true, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, depthWrite: false }, o));
}
/** staklo: tamni rubovi, sjajni odsjaji, proziran centar */
export function glassMat(side = T.FrontSide, tint = '#eef4ff', frost = 0) {
  return mat(`uniform vec3 uTint;uniform float uO,uFrost,uK;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;
  float nv=abs(dot(N,V)),F=pow(1.-nv,2.6);vec3 r=env(reflect(-V,N));vec3 rr=env(refract(-V,N,.92));
  vec3 c=r*(.13+F*.95)*uK+rr*F*.35+uTint*(F*.16);float a=F*.42;
  if(uFrost>0.){float f=uFrost*(.45+.55*fbm(vW*5.))*smoothstep(0.,1.,.35+nv);c+=vec3(.62,.7,.78)*f*.5;a+=f*.45;}
  gl_FragColor=vec4(c*uTint,clamp(a,0.,1.))*uO;}`, { uTint: { value: v3c(tint) }, uO: { value: 1 }, uFrost: { value: frost }, uK: { value: side === T.BackSide ? .55 : 1 } }, { side });
}
/** brušeno kristalno staklo: utori iz uzorka lome svjetlo; uv.x ide oko čaše, uv.y od dna do ruba brušenja */
function cutGlassMat(side, tint, c) {
  const front = side === T.FrontSide;
  return mat(`uniform vec3 uTint;uniform float uO,uFrost,uK;uniform sampler2D uCut;uniform vec3 uRg;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);float s=gl_FrontFacing?1.:-1.;
  float v=(vL.y-uRg.x)/(uRg.y-uRg.x);vec4 q=texture2D(uCut,vec2(vUv.x*uRg.z,clamp(v,0.,1.)));float in1=step(0.,v)*step(v,1.);vec2 g=(q.rg-.5)*2.*in1;float dp=q.b*in1;
  vec3 A=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-5,0.,0.)),B=cross(N,A);vec3 M=normalize(N-(A*g.x+B*g.y)*1.15)*s;N*=s;
  float nv=abs(dot(N,V)),F=pow(1.-nv,2.6),e=length(g),mv=abs(dot(M,V)),FM=pow(1.-mv,2.);
  vec3 r=env(reflect(-V,N)),rm=env(reflect(-V,M)),rr=env(refract(-V,M,.80));
  vec3 c=r*(.13+F*.95)*uK*(1.-e*.5)+(rm*(.30+FM*.9)+rr*.55)*uK*smoothstep(.03,.5,e)+rr*F*.35+uTint*(F*.16);
  float sp=pow(max(dot(M,normalize(vec3(-.45,.6,.66))),0.),26.)+.7*pow(max(dot(M,normalize(vec3(.62,.25,.74))),0.),34.);c+=vec3(1.,.98,.94)*sp*smoothstep(.12,.5,e)*.85*uK;
  float a=F*.42+smoothstep(.1,.8,e)*.30*uK*(1.-min(1.,sp))+dp*.05;
  gl_FragColor=vec4(c*uTint,clamp(a,0.,1.))*uO;}`, { uTint: { value: v3c(tint || '#eef4ff') }, uO: { value: 1 }, uFrost: { value: 0 }, uK: { value: front ? 1 : .5 }, uCut: { value: cutTex(c.k) }, uRg: { value: new V3(c.y0, c.y1, c.n) } }, { side });
}
/** uzorak brušenja (jedan odsječak koji se ponavlja): visina utora → nagib (rg) i dubina (b) */
const CUT = {};
function cutTex(k) {
  if (CUT[k]) return CUT[k]; const W = 256, H = 384, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighten'; x.lineCap = 'round'; const Y = v => H - v * H, X = u => u * W;
  const groove = (a, b, u, v, w, d = 1) => { for (const o of [-1, 0, 1]) for (let i = 0; i < 9; i++) { const q = (i + 1) / 9 * d * 255 | 0; x.strokeStyle = `rgb(${q},${q},${q})`; x.lineWidth = w * (1 - i / 9) + .6; x.beginPath(); x.moveTo(X(a + o), Y(b)); x.lineTo(X(u + o), Y(v)); x.stroke(); } };
  const leaf = (a, b, u, v, w, d = 1) => { const x0 = X(a), y0 = Y(b), x1 = X(u), y1 = Y(v), L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; for (const o of [-W, 0, W]) for (let i = 0; i < 9; i++) { const q = (i + 1) / 9 * d * 255 | 0, h = w * (1 - i / 9), t = i / 9 * .12, ax = lerp(x0, x1, t) + o, ay = lerp(y0, y1, t), bx = lerp(x1, x0, t) + o, by = lerp(y1, y0, t), mx = (x0 + x1) / 2 + o, my = (y0 + y1) / 2; x.fillStyle = `rgb(${q},${q},${q})`; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(mx + nx * h, my + ny * h, bx, by); x.quadraticCurveTo(mx - nx * h, my - ny * h, ax, ay); x.fill(); } };
  if (k === 'dijamant') {   // visoka čaša: mreža dijamanata sa zvjezdicama, iznad nje lepeza kosih zareza
    const dh = .19, y0 = .03; for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) { const a = i / 2, b = y0 + r * dh; groove(a, b, a + .5, b + dh, 17); groove(a + .5, b, a, b + dh, 17); }
    for (let r = 0; r < 7; r++) for (let i = 0; i < 2; i++) { const a = i / 2 + (r % 2 ? .25 : 0), b = y0 + r * dh / 2; if (b > y0 + 3 * dh - .05) continue; leaf(a - .13, b, a + .13, b, 9, .7); leaf(a, b - .062, a, b + .062, 9, .7); }
    const t = y0 + 3 * dh; leaf(.5, t - .02, .5, .95, 15); for (const s of [-1, 1]) { leaf(.5 + s * .06, t + .02, .5 + s * .33, t + .17, 13); leaf(.5 + s * .07, t + .09, .5 + s * .30, t + .24, 12); leaf(.5 + s * .10, t + .18, .5 + s * .27, t + .31, 10, .8); leaf(.5 + s * .5, t + .02, .5 + s * .5, t + .15, 12, .8); }
  } else if (k === 'luk') {   // amerikanka: rubovi ploha i luk iznad svake
    groove(0, 0, 0, .70, 34); for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12, f = u => .93 - .30 * Math.pow(Math.abs(u * 2 - 1), 2.4); groove(a, f(a), b, f(b), 26); } groove(0, .03, 1, .03, 18, .8);
  } else if (k === 'zvijezda') {   // reljefna zvijezda i slova pri dnu
    const st = (cx, q, m) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = (i % 2 ? .40 : 1) * q; x.lineTo(cx + Math.cos(a) * r * .94, Y(.62) + Math.sin(a) * r); } x.closePath(); x.lineJoin = 'round'; }; for (const cx of [0, W]) for (let i = 0; i < 7; i++) { const q = (i + 1) / 7 * 200 | 0; x.fillStyle = `rgb(${q},${q},${q})`; st(cx, 104 - i * 2.2); x.fill(); }
    x.font = '900 78px Rockwell,"Roboto Slab",Georgia,serif'; x.textAlign = 'center'; for (const cx of [0, W]) for (let i = 0; i < 6; i++) { const q = (i + 1) / 6 * 210 | 0; x.strokeStyle = x.fillStyle = `rgb(${q},${q},${q})`; x.lineWidth = 9 - i * 1.8; x.lineJoin = 'round'; if (i < 5) x.strokeText('Heineken', cx, Y(.055)); else x.fillText('Heineken', cx, Y(.055)); }
  } else {   // niska čaša: velike lepeze, između njih ukriženi stupovi
    for (const [u, v, w] of [[0, .97, 19], [.13, .84, 18], [.25, .71, 17], [.35, .58, 15]]) { leaf(.5, .37, .5 + u, v, w); if (u) leaf(.5, .37, .5 - u, v, w); }
    for (const s of [-1, 1]) { groove(.5, .36, .5 + s * .34, .02, 20); groove(.5 + s * .06, .43, .5 + s * .5, .02 + .0, 17); groove(.5 + s * .16, .02, .5 + s * .5, .30, 17); groove(.5 + s * .30, .02, .5 + s * .5, .165, 14); groove(.5 + s * .10, .22, .5 + s * .5, .56, 17); leaf(.5 + s * .5, .40, .5 + s * .5, .80, 14, .9); }
    leaf(.5, .02, .5, .30, 13, .8); for (const s of [-1, 1]) leaf(.5, .06, .5 + s * .12, .2, 10, .7);
  }
  const p = x.getImageData(0, 0, W, H).data, D = new Uint8Array(W * H * 4), h = (i, j) => p[(clamp(j, 0, H - 1) * W + (i + W) % W) * 4] / 255; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = ((H - 1 - j) * W + i) * 4, gx = (h(i + 1, j) - h(i - 1, j)) * 4.2, gy = (h(i, j - 1) - h(i, j + 1)) * 4.2; D[o] = clamp(.5 - gx * .5) * 255; D[o + 1] = clamp(.5 - gy * .5) * 255; D[o + 2] = h(i, j) * 255; D[o + 3] = 255; }
  const t = new T.DataTexture(D, W, H, T.RGBAFormat); t.wrapS = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return CUT[k] = t;
}
/** materijal se vidi samo iznad visine uRub (čep i vijak u grlu boce) */
export const rezi = m => { m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform float uRub;void main(){if(vW.y<uRub)discard;'); m.uniforms.uRub = { value: -99 }; return m; };
/** tekućina: slojevi boje po visini, vrtloženje, svjetlo kroz čašu */
export const NL = 5;
export function liquidMat(side = T.FrontSide) {
  return mat(`uniform vec3 uC[${NL}];uniform float uP[${NL}];uniform float uSoft,uSwirl,uCloud,uAl,uO,uGlow;varying float vY,vTop;
  vec3 lay(float y){vec3 c=uC[0];for(int i=1;i<${NL};i++)c=mix(c,uC[i],smoothstep(uP[i]-uSoft,uP[i]+uSoft,y));return c;}
  void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;
  float n=fbm(vec3(vW.x*1.1,vW.y*.55-uT*.55,vW.z*1.1+uT*.35))-.5;
  vec3 b=lay(vY+n*uSwirl);float nv=abs(dot(N,V)),F=pow(1.-nv,3.);
  vec3 rf=env(refract(-V,N,.75)),rl=env(reflect(-V,N));float lm=dot(rf,vec3(.33));
  vec3 thin=b*b*.42+b*(.30+lm*1.25);vec3 milky=b*(.62+.38*max(dot(N,normalize(vec3(-.55,.55,.65))),0.)+lm*.25);
  vec3 c=mix(thin,milky,uCloud);c*=mix(1.,.62,F*(1.-uCloud*.6));c+=b*uGlow*(.35+.65*nv);
  if(vTop>.5){c=mix(b*(.55+lm*.9),b*.95,uCloud)+rl*.22;}
  c+=rl*(.05+F*.75);float a=mix(uAl,1.,max(uCloud*.92,F*.7));
  gl_FragColor=vec4(c*a,a)*uO;}`, {
    uC: { value: Array.from({ length: NL }, () => new V3()) }, uP: { value: new Array(NL).fill(99) }, uSoft: { value: .4 }, uSwirl: { value: 0 }, uCloud: { value: 0 }, uAl: { value: .8 }, uO: { value: 1 }, uGlow: { value: 0 }, uWave: { value: 0 }
  }, { side, vertexShader: `attribute float aY,aTop;uniform float uT,uWave;varying vec3 vN,vW,vL;varying vec2 vUv;varying float vY,vTop;void main(){vUv=uv;vL=position;vec3 p=position;vY=aY;vTop=step(1.5,aTop);
   p.y+=step(.5,aTop)*uWave*(sin(p.x*2.6+uT*11.)*.5+cos(p.z*3.1-uT*9.)*.5);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}` });
}
export const iceMat = () => mat(`uniform float uO;uniform vec3 uTint;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;
  float w=fbm(vL*3.2+vW*.15);N=normalize(N+(vec3(ns(vL*4.),ns(vL*4.+9.),ns(vL*4.+17.))-.5)*.38);
  float nv=abs(dot(N,V)),F=pow(1.-nv,2.);vec3 rf=env(refract(-V,N,.7)),rl=env(reflect(-V,N));
  float cr=smoothstep(.62,.7,fbm(vL*2.4+4.));vec3 c=rf*.62+rl*(.12+F*.85)+vec3(.72,.82,.92)*(F*.42+cr*.16+.05);
  float a=clamp(.24+F*.5+cr*.18,0.,1.);gl_FragColor=vec4(c*uTint,a)*uO;}`, { uO: { value: 1 }, uTint: { value: new V3(1, 1, 1) } });
/** neprozirni i poluprozirni predmeti: voće, listići, drvo, papir */
export function lit(o = {}) {
  return mat(`uniform vec3 uBase;uniform sampler2D uMap;uniform float uHas,uGloss,uTr,uO,uCut,uBump;void main(){vec4 m=uHas>.5?texture2D(uMap,vUv):vec4(1.);if(m.a<uCut)discard;
  vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;
  if(uBump>0.)N=normalize(N+(vec3(ns(vL*26.),ns(vL*26.+9.),ns(vL*26.+17.))-.5)*uBump);
  float k=max(dot(N,normalize(vec3(-.55,.6,.6))),0.),bk=max(dot(-N,normalize(vec3(.4,.3,-.8))),0.);vec3 b=uBase*m.rgb;
  vec3 c=b*(.34+.78*k+uTr*(.25+.5*bk))+uA*b*.12;float F=pow(1.-abs(dot(N,V)),3.);c+=env(reflect(-V,N))*(uGloss*(.10+F*.6));
  c+=b*vec3(1.,.6,.25)*uFire.w*.25;gl_FragColor=vec4(c*(1.+uFlash*.4),1.)*uO;}`, {
    uBase: { value: v3c(o.color || '#ffffff') }, uMap: { value: o.map || null }, uHas: { value: o.map ? 1 : 0 }, uGloss: { value: o.gloss == null ? .35 : o.gloss }, uTr: { value: o.trans || 0 }, uO: { value: 1 }, uCut: { value: o.cut || 0 }, uBump: { value: o.bump || 0 }
  }, { side: T.DoubleSide, depthWrite: true });
}
export const metalMat = (tint = '#ffffff', brush = 0, dark = .0) => mat(`uniform vec3 uTint;uniform float uBr,uDk,uO;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;
  float g=(ns(vec3(atan(vL.x,vL.z)*2.,vL.y*22.,1.))-.5)*uBr*.5;N=normalize(N+vec3(0.,g,0.));float F=pow(1.-abs(dot(N,V)),4.);vec3 r=env(reflect(-V,N));
  vec3 q=reflect(-V,N);float qa=atan(q.x,q.z),sk=smoothstep(-.9,.7,q.y)*.20+.62*exp(-pow((qa+1.05)*2.2,2.))+.34*exp(-pow((qa-1.25)*3.2,2.))+.16*exp(-pow((qa-.15)*1.3,2.))+.22*exp(-pow((abs(qa)-2.5)*2.,2.));sk*=.72+.28*smoothstep(-1.,.2,q.y);vec3 c=uTint*(r*1.1+.05+sk*(1.+.35*uA+.35*uB))+r*F*.5;c*=1.-uDk*smoothstep(0.,1.,1.-N.y*.5-.5);gl_FragColor=vec4(c,1.)*uO;}`, { uTint: { value: v3c(tint) }, uBr: { value: brush }, uDk: { value: dark }, uO: { value: 1 } }, { side: T.DoubleSide, depthWrite: true });
/** sjajni bijeli porculan; sj > 0: tanjurić s mekom sjenom oko dna šalice (polumjer sj) */
export const porculanMat = (sj = 0) => mat(`uniform float uO,uSj;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;
  float k=max(dot(N,normalize(vec3(-.55,.62,.56))),0.),s=max(dot(N,normalize(vec3(.75,.25,.6))),0.),up=N.y*.5+.5;vec3 b=vec3(.965,.955,.94);
  vec3 c=b*(vec3(.33,.325,.33)+vec3(.63,.615,.59)*k+vec3(.11,.115,.13)*s+vec3(.12,.11,.10)*up)+uA*b*.05;
  if(uSj>0.){float r=length(vL.xz);c*=mix(.50,1.,smoothstep(uSj-.15,uSj+.95,r));}else c*=mix(.66,1.,smoothstep(0.,1.15,vL.y));
  vec3 R=reflect(-V,N);float F=.04+.96*pow(1.-abs(dot(N,V)),5.);c+=env(R)*(.085+F*.8);
  vec3 L1=normalize(vec3(-.50,.66,.56)),L2=normalize(vec3(.66,.50,.56));float az=atan(N.x,N.z);c+=vec3(1.,.99,.97)*(exp(-pow((az+.62)*5.2,2.))*.10+exp(-pow((az-.92)*9.,2.))*.06)*smoothstep(.55,.15,abs(N.y))*(uSj>0.?0.:1.);c+=vec3(1.,.985,.96)*(smoothstep(.962,.985,dot(R,L1))*.42+smoothstep(.978,.992,dot(R,L2))*.20);
  gl_FragColor=vec4(c,1.)*uO;}`, { uO: { value: 1 }, uSj: { value: sj } }, { side: T.DoubleSide, depthWrite: true });
/** krema na espressu: zlatnosmeđa, s tamnijim prugama i sitnim mjehurićima */
export const kremaMat = () => mat(`uniform float uO;void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);
  vec2 w=vec2(fbm(vec3(p*1.7,2.+uT*.05)),fbm(vec3(p*1.7+7.,5.-uT*.04)))-.5;vec2 q=p+w*.9;float n=fbm(vec3(q*2.2,1.)),st=fbm(vec3(length(q-vec2(.25,-.1))*6.5,a*.7+n*1.6,4.)),pj=smoothstep(.56,.80,fbm(vec3(q*11.,8.)));
  vec3 c=mix(vec3(.60,.315,.10),vec3(.80,.50,.20),smoothstep(.34,.68,n));c=mix(c,vec3(.44,.205,.06),smoothstep(.50,.68,st)*.62);c=mix(c,vec3(.90,.66,.34),pj*.30);
  float mj=smoothstep(.76,.88,ns(vec3(p*52.,2.)));c=mix(c,c*1.28+.03,mj*.35);c=mix(c,vec3(.88,.62,.31),smoothstep(.86,.965,r)*.55);c*=mix(1.,.52,smoothstep(.965,1.,r));
  c*=.80+.26*smoothstep(1.,-.9,dot(p,normalize(vec2(-.6,.8))));c+=vec3(1.,.93,.80)*(smoothstep(.16,.02,abs(length(p-vec2(-.10,-.05))-.62))*smoothstep(.35,.95,dot(normalize(p+1e-4),normalize(vec2(-.35,.94))))*.20);
  gl_FragColor=vec4(c*uO,uO);}`, { uO: { value: 1 } });
/** trag kreme na unutarnjoj stijenci iznad razine kave */
export const tragMat = () => mat(`uniform float uO,uLv;void main(){float a=atan(vL.x,vL.z),h=vL.y-uLv;vec3 k=vec3(sin(a),cos(a),0.);float n=fbm(vec3(k.xy*1.9,3.)),f=fbm(vec3(k.xy*9.,vL.y*4.)),t=fbm(vec3(k.xy*26.,vL.y*2.));
  float top=.06+.34*smoothstep(.34,.72,n)+.16*(f-.5);float m=smoothstep(top,top-.16,h),rub=smoothstep(.16,.0,abs(h-top+.07));float q=m*(.20+.42*smoothstep(.38,.62,f)+.22*(t-.5))+rub*m*.38+smoothstep(.07,.0,h)*.5;
  vec3 c=mix(vec3(.72,.44,.18),vec3(.47,.235,.075),clamp(rub*.8+f*.3,0.,1.));q=clamp(q,0.,.92)*uO;gl_FragColor=vec4(c*q,q);}`, { uO: { value: 0 }, uLv: { value: 0 } }, { side: T.DoubleSide });
/** mliječna pjena u sredini, svijetla kava uz rub, kakao po vrhu; uP = koliko se pjena raširila, uK = kakao */
export const pjenaMat = () => mat(`uniform float uO,uP,uK;void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;
  float a=fbm(vec3(p*2.1,3.)),b=fbm(vec3(p*6.5,9.)),d=ns(vec3(p*34.,5.)),f=ns(vec3(p*70.,1.));float R=uP*.80+(a-.5)*.52+(b-.5)*.20;float m=smoothstep(R+.09,R-.09,r)*smoothstep(0.,.08,uP);
  vec3 kv=mix(vec3(.70,.43,.19),vec3(.86,.64,.38),smoothstep(.32,.68,b*.6+a*.4));kv=mix(kv,vec3(.95,.82,.62),smoothstep(.55,.85,d)*.32);kv*=mix(1.,.72,smoothstep(.93,1.,r));
  vec3 bi=vec3(1.,.982,.948)*(.955+.05*smoothstep(.25,.7,b)+.03*(f-.5));bi-=vec3(.03,.045,.065)*smoothstep(.74,.9,d);vec3 c=mix(kv,mix(vec3(.93,.80,.60),bi,smoothstep(.25,.85,m)),smoothstep(.02,.4,m));
  float g=exp(-r*r*3.6),sk=smoothstep(.70-.16*g,.84,ns(vec3(p*62.+a*3.,13.)))*smoothstep(.36,.62,fbm(vec3(p*4.,21.))+g*.22);c=mix(c,vec3(.36,.17,.07),clamp(sk*g*1.5+g*.10,0.,.85)*uK);
  vec3 N=normalize(vN);float k=max(dot(N,normalize(vec3(-.5,.75,.45))),0.);c*=.80+.30*k;gl_FragColor=vec4(c*uO,uO);}`, { uO: { value: 0 }, uP: { value: 0 }, uK: { value: 0 } });
/** cappuccino: gusta bijela pjena, zlatnosmeđi rub i fini kakao u sredini */
export const kapaMat = () => mat(`uniform float uO,uP,uK;void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;
  float a=fbm(vec3(p*1.9,3.)),b=fbm(vec3(p*6.,9.)),d=ns(vec3(p*46.,5.)),f=ns(vec3(p*96.,1.));float R=uP*(.87+(a-.5)*.13+(b-.5)*.05);float m=smoothstep(R+.15,R-.13,r)*smoothstep(0.,.08,uP);
  vec3 kv=mix(vec3(.90,.62,.28),vec3(.70,.385,.13),smoothstep(.80,1.,r+(b-.5)*.10));kv=mix(vec3(.66,.38,.15),kv,smoothstep(.1,.8,uP));kv*=.93+.14*b;kv=mix(kv,vec3(.97,.82,.58),smoothstep(.62,.88,d)*.22);
  vec3 bi=vec3(1.,.985,.955)*(.965+.045*smoothstep(.3,.7,b));bi-=vec3(.022,.032,.046)*smoothstep(.70,.9,d)+vec3(.012,.016,.022)*smoothstep(.6,.9,f);vec3 c=mix(kv,mix(vec3(.985,.86,.66),bi,smoothstep(.30,.95,m)),smoothstep(.0,.55,m));
  vec2 q=p-vec2(.0,.06);float g=exp(-dot(q,q)*9.5),z=ns(vec3(p*84.,13.))*.55+ns(vec3(p*150.,17.))*.45,oz=fbm(vec3(p*5.,21.)),sk=smoothstep(.62-.62*g*(.65+.7*oz),.80-.50*g,z);sk*=smoothstep(.02,.30,g*(.6+.8*oz));
  vec3 ko=mix(vec3(.47,.22,.085),vec3(.27,.105,.04),g*.8+z*.3);c=mix(c,ko,clamp(sk*.92+g*g*.30,0.,.94)*uK);
  vec3 N=normalize(vN);float k=max(dot(N,normalize(vec3(-.5,.75,.45))),0.);c*=.78+.31*k;c*=mix(1.,.80,smoothstep(.965,1.,r));gl_FragColor=vec4(c*uO,uO);}`, { uO: { value: 0 }, uP: { value: 0 }, uK: { value: 0 } });
/** čokoladni preljev koji se cijedi po unutarnjoj stijenci čaše; uP = koliko je iscurio, uH = visina čaše */
export const sirupMat = () => mat(`uniform float uO,uP,uH,uDno;void main(){float a=atan(vL.x,vL.z)*1.5915,y=(uH-vL.y)/(uH-uDno);float v=0.;for(int i=0;i<2;i++){float s=a*(i==0?1.:1.7)+float(i)*.37,k=floor(s),f=fract(s),h1=fract(sin(k*12.9898+float(i)*7.)*43758.5453),h2=fract(sin(k*78.233+float(i)*3.)*24634.6345);
  float L=(.16+.62*h1*h1)*uP,w=(.10+.13*h2)*(1.-.35*smoothstep(0.,L,y))+.10*exp(-y*16.),x=abs(f-.5-(h2-.5)*.35-.035*sin(y*9.+h1*6.)),H=uH-uDno,kp=.085+.05*h2,ty=(y-L)*H+kp;v=max(v,smoothstep(w,w-.05,x)*step(y,L-kp/H));v=max(v,smoothstep(kp+.02,kp-.03,length(vec2(x,ty*.72))));}
  float ru=.045*uP*(1.+.8*sin(a*6.28)*.5);v=max(v,smoothstep(ru+.02,ru,y));vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;float k=max(dot(N,normalize(vec3(-.55,.55,.62))),0.);
  vec3 c=vec3(.185,.078,.036)*(.60+.75*k)+env(reflect(-V,N))*.10;float q=v*uO*.90;gl_FragColor=vec4(c*q,q);}`, { uO: { value: 1 }, uP: { value: 0 }, uH: { value: 1 }, uDno: { value: 0 } }, { side: T.DoubleSide });
/** površina kave s crtežem u mlijeku: lijeva polovica slike = mlijeko, desna = kad se taj dio natoči (0..1) */
export const latteMat = map => mat(`uniform sampler2D uMap;uniform float uP,uO;void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;
  vec2 w=vec2(ns(vec3(p*3.2,1.)),ns(vec3(p*3.2,9.)))-.5,u=clamp(vUv+w*.010,.004,.996);float ink=texture2D(uMap,vec2(u.x*.5,u.y)).r,kad=texture2D(uMap,vec2(.5+u.x*.5,u.y)).r;
  float n=fbm(vec3(p*7.,3.)),mj=smoothstep(.66,.84,ns(vec3(p*88.,2.))),sj=smoothstep(.74,.9,ns(vec3(p*60.,7.)));
  float on=smoothstep(-.03,.05,uP*1.08-kad),m=ink*on;vec3 cr=mix(vec3(.86,.60,.29),vec3(.68,.42,.165),smoothstep(.15,1.,r+(n-.5)*.5));cr*=.88+.24*n;cr=mix(cr,cr*.80,mj*.28);cr=mix(cr,cr*1.16,sj*.22);
  vec3 sr=mix(cr,vec3(.93,.78,.54),.72),ml=vec3(1.,.972,.925)*(.965+.05*n);vec3 c=mix(cr,sr,smoothstep(.06,.5,m));c=mix(c,ml,smoothstep(.42,.9,m));
  float ed=smoothstep(.93,1.,r);c=mix(c,vec3(.46,.25,.09),ed*.6);c+=vec3(1.,.95,.86)*pow(max(0.,1.-length(p-vec2(-.42,.46))*1.3),3.)*.09;gl_FragColor=vec4(c*uO,uO);}`, { uMap: { value: map }, uP: { value: 0 }, uO: { value: 1 } });
export const foamMat = (c = '#fff4dc') => mat(`uniform vec3 uBase;uniform float uO;void main(){vec3 V=normalize(cameraPosition-vW);vec3 q=vW*7.;vec3 N=normalize(vN+(vec3(ns(q),ns(q+9.),ns(q+17.))-.5)*.34);
  float k=max(dot(N,normalize(vec3(-.5,.7,.55))),0.);float h=smoothstep(.70,.8,ns(vW*15.));vec3 c=uBase*(.86+.26*k)-h*.03;gl_FragColor=vec4(c,1.)*uO;}`, { uBase: { value: v3c(c) }, uO: { value: 1 } }, { depthWrite: true });
/** svjetleći sprite (sjaj, bokeh, kaustika) */
const RAD = 'float r=clamp(length(vUv-.5)*2.,0.,1.),q=1.-r,a=(q*q*(3.-2.*q)*.45+q*q*q*q*.55+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.012*step(r,.98))*uO;a=max(a,0.);';
export function glow(c, o = 1) { return mat(`uniform vec3 uBase;uniform float uO;void main(){${RAD}vec3 c=uBase*a;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b))*.55);}`, { uBase: { value: v3c(c) }, uO: { value: o } }, { side: T.DoubleSide }); }
export function shadowMat(o = .6) { return mat(`uniform float uO;void main(){${RAD}gl_FragColor=vec4(0.,0.,0.,a);}`, { uO: { value: o } }); }
export function photoMat(tex) { return mat(`uniform sampler2D uMap;uniform float uO,uSh,uCap,uLow,uSj,uGl;uniform vec3 uSc;void main(){vec4 m=texture2D(uMap,vUv);if(m.a<.01||vUv.y>1.-uCap||vUv.y<uLow)discard;vec3 c=m.rgb*(.94+uFlash*.35);c*=mix(1.,smoothstep(-.05,.35,vUv.y),uSh);float e=smoothstep(.0,.5,vUv.x)*smoothstep(1.,.5,vUv.x);c+=uA*.10*(1.-e)*m.a+uB*.08*(1.-e)*step(.5,1.-vUv.x);float lu=dot(m.rgb,vec3(.33)),gb=pow(1.-vUv.y,1.6);c+=uGl*(vec3(.16,.44,1.)*(.16+gb*.85)*(.35+.65*lu)+vec3(.5,.75,1.)*gb*gb*.38*lu);float sd=(vUv.x+vUv.y*.6-uSj)*6.;c+=uSc*exp(-sd*sd)*(.16+.55*dot(m.rgb,vec3(.33)))*(1.15-dot(m.rgb,vec3(.33)))*1.5;c+=m.rgb*vec3(1.,.62,.28)*uFire.w*.35;gl_FragColor=vec4(c*m.a,m.a)*uO;}`, { uGl: { value: 0 }, uSj: { value: -9 }, uSc: { value: new T.Vector3() }, uMap: { value: tex }, uO: { value: 1 }, uSh: { value: 0 }, uCap: { value: 0 }, uLow: { value: 0 } }, { side: T.DoubleSide, depthWrite: true }); }
/** gdje je grlo na slici boce: [sredina, širina] u dijelovima širine slike, na visini v (0 = vrh) */
export function grlo(tex, v) {
  try { const i = tex.image, w = 200, c = document.createElement('canvas'); c.width = w; c.height = 1; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, i.naturalHeight * v, i.naturalWidth, 1, 0, 0, w, 1); const d = x.getImageData(0, 0, w, 1).data; let a = -1, b = -1; for (let k = 0; k < w; k++) if (d[k * 4 + 3] > 110) { if (a < 0) a = k; b = k; } if (a >= 0) return [(a + b + 1) / 2 / w, (b - a + 1) / w]; } catch (e) { } return [.5, .3];
}
/** otvor boce nakon što se skine čep: svijetao rub stakla i tamna unutrašnjost */
export function otvor(w) {
  const m = mat('uniform float uO;void main(){vec2 p=vUv*2.-1.;float r=length(p),a=1.-smoothstep(.93,1.,r);if(a<=0.)discard;float in_=1.-smoothstep(.70,.78,r);vec3 c=mix(vec3(.62,.68,.72)+.3*smoothstep(-.2,1.,p.y),vec3(.05,.04,.045),in_);gl_FragColor=vec4(c*a,a)*uO;}', { uO: { value: 1 } }), g = new T.Mesh(new T.PlaneGeometry(1, 1), m); g.scale.set(w * 1.03, w * .22, 1); g.position.z = .01; return g;
}
/** plamen (B-52, naranča): boje od plave prema narančastoj */
export const flameMat = () => mat(`uniform float uO,uSeed;void main(){vec2 p=vUv*2.-1.;p.y=vUv.y;float n=fbm(vec3(p.x*2.2,p.y*2.6-uT*3.2,uSeed));p.x+=(n-.5)*.75*p.y;float w=.52*(1.-pow(p.y,1.4))*smoothstep(-.02,.16,p.y);
  float d=smoothstep(w,w*.25,abs(p.x));float k=d*smoothstep(1.,.45,p.y+n*.28);vec3 c=mix(vec3(.16,.32,1.)*.8,vec3(1.,.50,.10),smoothstep(.04,.34,p.y));c=mix(c,vec3(1.,.93,.62),pow(k,2.4)*smoothstep(.02,.3,p.y));gl_FragColor=vec4(c*k,k*.15)*uO;}`, { uO: { value: 1 }, uSeed: { value: 0 } }, { side: T.DoubleSide });
export const smokeMat = (c = '#ffffff') => mat(`uniform float uO,uSeed;uniform vec3 uBase;void main(){vec2 p=vUv*2.-1.;float r=length(p*vec2(1.,.9));float n=fbm(vec3(p*1.5+vec2(0.,-uT*.35),uSeed+uT*.12));float a=smoothstep(1.,.1,r)*smoothstep(.36,.75,n)*uO;gl_FragColor=vec4(uBase*a,a*.7);}`, { uO: { value: 1 }, uSeed: { value: 0 }, uBase: { value: v3c(c) } }, { side: T.DoubleSide });

/** prašina i iskre nikad ne lebde uz samu čašu, jer tamo izgledaju kao mjehurići koji izlaze pored nje: 0 uz čašu, 1 dalje od nje.
    L = čaše [x, z, polumjer, visina], az = koliko je kamera okrenuta */
export function daleko(x, y, z, L, az = 0) { let k = 1; const c = Math.cos(az), s = Math.sin(az); for (const [gx, gz, r, h] of L) if (y < h + 1.2) k = Math.min(k, Math.max(smooth(seg(Math.abs((x - gx) * c - (z - gz) * s), r + .35, r + 1.0)), smooth(seg(y, h + .5, h + 1.2)))); return k; }
/* ---------- čestice ---------- */
export class Dots extends T.Points {
  constructor(n, add = true) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aC', new T.BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aS', new T.BufferAttribute(new Float32Array(n), 1));
    super(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, uniforms: { uPx: { value: 1 }, uRing: { value: 0 } },
      vertexShader: 'attribute vec4 aC;attribute float aS;uniform float uPx;varying vec4 vC;void main(){vC=aC;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(aS*uPx/-m.z,aC.a>0.?1.:0.);}',
      fragmentShader: `precision highp float;varying vec4 vC;uniform float uRing;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,${add ? '.0' : '.6'},r);if(uRing>.5)a=smoothstep(1.,.82,r)*(.18+smoothstep(.55,.95,r)*.8)+smoothstep(.3,.0,length(gl_PointCoord-vec2(.35,.32)))*.8;a*=vC.a;if(a<.004)discard;gl_FragColor=vec4(vC.rgb*a,${add ? '0.' : 'a'});}` }));
    this.n = n; this.frustumCulled = false; this.i = 0;
  }
  begin() { this.i = 0; return this; }
  /** cuva = [čaše, okret kamere]: čestice izvan čaše ne smiju lebdjeti uz nju; putU je za mjehuriće u čaši */
  put(x, y, z, s, r, g, b, a) { this.putU(x, y, z, s, r, g, b, this.cuva && s < .5 ? a * daleko(x, y, z, this.cuva[0], this.cuva[1]) : a); }
  putU(x, y, z, s, r, g, b, a) { const i = this.i++; if (i >= this.n) return; const A = this.geometry.attributes; A.position.setXYZ(i, x, y, z); A.aC.setXYZW(i, r, g, b, a); A.aS.setX(i, s); }
  end() { const A = this.geometry.attributes; for (let i = this.i; i < this.n; i++) { A.aC.setW(i, 0); A.aS.setX(i, 0); } A.position.needsUpdate = A.aC.needsUpdate = A.aS.needsUpdate = true; }
}

/* ---------- čaše: unutarnji i vanjski obris [r, y] ---------- */
const curve = (pts, n) => { const c = new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))); return c.getPoints(n); };
const stem = (bowlY, foot, r = .13) => [[0, 0], [foot, 0], [foot + .02, .06], [foot * .6, .17], [r * 1.9, .42], [r, .9], [r, bowlY - .7], [r * 1.9, bowlY - .12]];
export const GLASS = {
  // čaše iz BHT lokala (Lariove slike, 25. 12.): visoka kristalna na nozi i niska kristalna
  visoka: { out: [...stem(4.0, 1.85, .27), [.95, 3.98], ...curve([[1.45, 4.08], [1.98, 4.42], [2.15, 5.0], [2.16, 5.6]], 16).map(p => [p.x, p.y]), [2.16, 8.2]], inn: [[2.05, 8.2], [2.05, 5.5], ...curve([[2.04, 5.1], [1.86, 4.62], [1.35, 4.34], [.6, 4.26]], 14).map(p => [p.x, p.y]), [0, 4.25]], h: 8.2, stem: 1, cut: { k: 'dijamant', y0: 4.12, y1: 7.95, n: 8 } },
  niska: { out: [[0, 0], [1.93, 0], [2.02, .08], [2.03, .5], [2.05, .56], [2.10, 5.0]], inn: [[1.98, 5.0], [1.90, 1.05], [1.72, .82], [0, .78]], h: 5.0, cut: { k: 'lepeza', y0: .5, y1: 4.75, n: 6 } },
  // ravna niska čaša za Mai Tai (Lariova slika, 28. 12.)
  ravna: { out: [[0, 0], [1.78, 0], [1.9, .1], [1.93, .3], [1.95, 5.6]], inn: [[1.85, 5.6], [1.83, .62], [1.66, .44], [0, .42]], h: 5.6 },
  // čaša za rakiju (Lariova slika, 2. 1. 2027.): mala tulipan čaša na tankoj nozi, trbušasta dolje, sužena pa blago otvorena prema rubu
  rakija: { out: [[0, 0], [1.28, 0], [1.31, .05], [1.30, .11], [.95, .22], [.52, .40], [.27, .62], [.175, .95], [.145, 1.7], [.17, 2.8], [.205, 3.5], [.27, 3.86], [.42, 4.14], ...curve([[.55, 4.26], [1.02, 4.62], [1.24, 5.08], [1.21, 5.52], [1.00, 6.10], [.87, 6.75], [.845, 7.35], [.89, 7.95], [.975, 8.4]], 46).map(p => [p.x, p.y])], inn: curve([[.935, 8.4], [.85, 7.95], [.80, 7.35], [.82, 6.75], [.95, 6.08], [1.16, 5.5], [1.19, 5.1], [.96, 4.68], [.5, 4.42], [0, 4.36]], 46).map(p => [p.x, p.y]), h: 8.4, stem: 1 },
  highball: { out: [[0, 0], [1.42, 0], [1.5, .12], [1.62, 7.6]], inn: [[1.52, 7.6], [1.40, .95], [1.15, .72], [0, .7]], h: 7.6, cut: { k: 'dijamant', y0: .75, y1: 5.4, n: 6 } },
  rocks: { out: [[0, 0], [1.86, 0], [1.98, .16], [2.16, 4.7]], inn: [[2.04, 4.7], [1.86, 1.15], [1.55, .9], [0, .88]], h: 4.7 },
  shot: { out: [[0, 0], [.92, 0], [.99, .1], [1.30, 3.7]], inn: [[1.20, 3.7], [.90, 1.02], [.72, .86], [0, .84]], h: 3.7 },
  martini: { out: [...stem(5.5, 2.15, .17), [.5, 5.62], [3.02, 9.5]], inn: [[2.93, 9.5], [.52, 5.98], [.3, 5.86], [0, 5.84]], h: 9.5, stem: 1, cut: { k: 'dijamant', y0: 6.2, y1: 9.25, n: 8 } },
  // amerikanka: gladak gornji dio, dolje deset ravnih ploha s lukom i deblje dno
  amerikanka: { out: [[0, 0], [1.40, 0], [1.50, .08], [1.52, .42], [1.63, .56], [1.96, 2.1], [2.05, 2.5], [2.25, 4.4]], inn: [[2.14, 4.4], [1.90, 2.6], [1.70, 2.1], [1.38, .86], [1.2, .68], [0, .65]], h: 4.4, cut: { k: 'luk', y0: .42, y1: 2.42, n: 10 }, fac: { n: 10, y0: .0, y1: 2.25, d: .13 } },
  // visoka pivska čaša, 0,5 i 0,25 l; hajni = ista čaša s Heineken zvijezdom i natpisom
  ...(() => { const O = [[1.30, .9], [1.25, 1.35], [1.31, 2.7], [1.50, 5.2], [1.62, 7.8], [1.63, 10]], I = [[1.54, 10], [1.53, 7.8], [1.41, 5.2], [1.22, 2.7], [1.12, 1.4], [.8, 1.06], [0, 1.02]], mk = (k, x) => ({ out: [[0, 0], [1.28 * k, 0], [1.33 * k, .1 * k], ...curve(O.map(p => [p[0] * k, p[1] * k]), 34).map(p => [p.x, p.y])], inn: curve(I.map(p => [p[0] * k, p[1] * k]), 40).map(p => [p.x, p.y]), h: 10 * k, ...(x ? { cut: { k: 'zvijezda', y0: 1.45 * k, y1: 5.9 * k, n: 2, s: .7 }, print: k } : {}) }); return { pivo5: mk(1), pivo25: mk(.78), hajni5: mk(1, 1), hajni25: mk(.78, 1) }; })(),
  // staklena karafa za štrukani limun (Lariova slika, 27. 12.): široko dno, uzak vrat s prstenom i prošireni otvor
  karafa: { out: [[0, 0], [1.72, 0], [1.82, .1], ...curve([[1.86, .3], [1.94, 1.5], [1.80, 3.4], [1.42, 5.4], [1.08, 7.1]], 30).map(p => [p.x, p.y]), [1.13, 7.2], [1.13, 7.34], [1.06, 7.44], ...curve([[1.07, 7.6], [1.18, 8.5], [1.42, 9.3], [1.68, 9.95]], 16).map(p => [p.x, p.y])], inn: curve([[1.56, 9.95], [1.32, 9.3], [1.08, 8.5], [.97, 7.4], [1.31, 5.4], [1.69, 3.4], [1.83, 1.5], [1.72, .5], [1.4, .3], [0, .28]], 44).map(p => [p.x, p.y]), h: 9.95 },
  wine: { out: [...stem(3.9, 1.95), ...curve([[.5, 3.9], [1.7, 4.5], [2.22, 5.7], [2.06, 7.2], [1.72, 8.6]], 22).map(p => [p.x, p.y])], inn: curve([[1.65, 8.6], [1.99, 7.2], [2.14, 5.72], [1.62, 4.62], [.5, 4.1], [0, 4.05]], 26).map(p => [p.x, p.y]), h: 8.6, stem: 1 },
  // visoka uska čaša za šampanjac: dugačka tanka noga, vitka posuda koja se lagano skuplja prema rubu
  flute: { out: [...stem(4.3, 1.55, .1), ...curve([[.17, 4.3], [.40, 4.9], [.68, 6.1], [.80, 7.8], [.77, 9.8], [.69, 11.8]], 34).map(p => [p.x, p.y])], inn: curve([[.645, 11.8], [.72, 9.8], [.745, 7.8], [.62, 6.15], [.33, 5.1], [.1, 4.72], [0, 4.68]], 34).map(p => [p.x, p.y]), h: 11.8, stem: 1 },
  hurricane: { out: [[0, 0], [1.5, 0], [1.52, .08], [.9, .3], [.42, .62], ...curve([[.42, .75], [1.05, 1.5], [1.42, 2.7], [1.18, 4.3], [1.32, 5.8], [1.78, 7.6]], 26).map(p => [p.x, p.y])], inn: curve([[1.69, 7.6], [1.23, 5.8], [1.09, 4.3], [1.33, 2.75], [.95, 1.62], [.35, 1.08], [0, 1.04]], 30).map(p => [p.x, p.y]), h: 7.6 },
  copa: { out: [...stem(3.4, 2.0), ...curve([[.5, 3.4], [1.9, 3.95], [2.62, 5.2], [2.36, 7.1]], 20).map(p => [p.x, p.y])], inn: curve([[2.28, 7.1], [2.54, 5.22], [1.82, 4.08], [.5, 3.6], [0, 3.55]], 24).map(p => [p.x, p.y]), h: 7.1, stem: 1 },
  snifter: { out: [...stem(1.9, 1.7), ...curve([[.5, 1.9], [1.9, 2.5], [2.32, 3.7], [1.8, 5.2], [1.45, 5.9]], 22).map(p => [p.x, p.y])], inn: curve([[1.38, 5.9], [1.72, 5.2], [2.23, 3.72], [1.82, 2.62], [.5, 2.1], [0, 2.05]], 24).map(p => [p.x, p.y]), h: 5.9, stem: 1 },
  cordial: { out: [...stem(2.6, 1.3, .1), ...curve([[.3, 2.65], [.95, 3.2], [1.12, 4.2], [1.1, 5.2]], 14).map(p => [p.x, p.y])], inn: curve([[1.04, 5.2], [1.06, 4.2], [.88, 3.28], [.3, 2.86], [0, 2.82]], 16).map(p => [p.x, p.y]), h: 5.2, stem: 1 },
  cokanj: { out: [[0, 0], [1.0, 0], ...curve([[1.12, .08], [1.42, .9], [1.3, 1.9], [.52, 3.0], [.40, 3.9], [.44, 4.9], [.62, 5.3]], 30).map(p => [p.x, p.y])], inn: curve([[.54, 5.3], [.36, 4.9], [.32, 3.9], [.44, 3.02], [1.2, 1.9], [1.32, .95], [.95, .3], [0, .22]], 34).map(p => [p.x, p.y]), h: 5.3 },
  mug: { out: [[0, 0], [1.6, 0], [1.68, .14], [1.76, 6.0]], inn: [[1.64, 6.0], [1.56, .85], [1.3, .62], [0, .6]], h: 6, handle: [1.72, 3.1, 1.45, .2] },
  pint: { out: [[0, 0], [1.42, 0], [1.5, .12], [1.98, 8.0]], inn: [[1.88, 8.0], [1.42, .85], [1.2, .62], [0, .6]], h: 8 },
  cup: { out: [[0, .3], [1.0, .3], [1.1, .42], ...curve([[1.15, .5], [1.95, 1.3], [2.3, 2.9]], 14).map(p => [p.x, p.y])], inn: curve([[2.16, 2.9], [1.82, 1.4], [1.0, .62], [0, .58]], 18).map(p => [p.x, p.y]), h: 2.9, ceramic: 1, handle: [2.74, 1.9, .66, .17] },
  // espresso (Lariova slika, 1. 1. 2027.): mala, debela stijenka i zaobljen rub, na širokom tanjuriću
  espresso: { ...(() => { const ruk = (cx, cy, q, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }); return { out: [[0, .22], [.80, .22], ...curve([[.86, .25], [1.10, .72], [1.32, 1.35], [1.45, 2.0]], 26).map(p => [p.x, p.y]), [1.475, 2.12], [1.49, 2.3], ...ruk(1.30, 3.01, .19, 0, PI / 2, 10)], inn: [...ruk(1.30, 3.01, .19, PI / 2, PI, 10).slice(1), ...curve([[1.10, 2.9], [1.06, 2.2], [.94, 1.55], [.62, 1.12], [0, 1.0]], 26).map(p => [p.x, p.y])] }; })(), h: 3.2, ceramic: 1, porc: 1, fr: 3.3, kava: 1, para: .62, zrak: 1.7,
    saucer: [[0, 0], [1.5, 0], [1.62, .05], [2.5, .17], [3.05, .36], [3.14, .43], [3.13, .49], [3.05, .50], [2.5, .31], [1.75, .2], [1.2, .18], [0, .18]], drska: { p: [[1.36, 2.42], [1.62, 2.72], [1.95, 2.72], [2.12, 2.42], [2.02, 2.0], [1.72, 1.62], [1.2, 1.3]], r: .13, a: PI - .5 } },
  // bijela kava (Lariova slika, 1. 1. 2027.): visoka velika šalica, sužava se prema dnu, velika ručka, bez tanjurića
  velika: { out: [[0, 0], [1.10, 0], ...curve([[1.17, .04], [1.24, .2], [1.52, 1.2], [1.83, 2.7], [2.04, 4.2], [2.12, 5.5]], 34).map(p => [p.x, p.y]), [2.11, 5.56], [2.08, 5.59], [2.05, 5.6]], inn: [[2.02, 5.59], [1.99, 5.56], ...curve([[1.98, 5.5], [1.90, 4.2], [1.69, 2.7], [1.38, 1.2], [.95, .48], [0, .36]], 34).map(p => [p.x, p.y])], h: 5.6, ceramic: 1, porc: 1, fr: 1.7, kava: 1, para: .8, ras: .7, drska: { p: [[1.50, 3.62], [1.90, 4.02], [2.28, 4.46], [2.90, 4.70], [3.46, 4.42], [3.62, 3.72], [3.22, 2.86], [2.42, 2.06], [1.72, 1.50], [1.22, 1.16]], r: .19, a: 0 } },
  // cappuccino (mala slika u cjeniku, Lario 2. 1. 2027.): široka okrugla šalica s uhom i tanjurićem
  kapucin: { out: [[0, .22], [.98, .22], [1.05, .26], [1.08, .38], ...curve([[1.12, .46], [1.66, .84], [2.08, 1.52], [2.27, 2.35], [2.33, 3.0]], 30).map(p => [p.x, p.y]), [2.34, 3.08], [2.32, 3.13], [2.285, 3.15]], inn: [[2.25, 3.14], [2.23, 3.10], ...curve([[2.22, 3.0], [2.16, 2.35], [1.97, 1.6], [1.56, 1.0], [.9, .62], [0, .54]], 30).map(p => [p.x, p.y])], h: 3.15, ceramic: 1, porc: 1, fr: 3.5, kava: 1, zrak: .25,
    saucer: [[0, 0], [1.55, 0], [1.68, .05], [2.65, .17], [3.28, .40], [3.38, .47], [3.37, .53], [3.28, .54], [2.65, .32], [1.85, .2], [1.3, .18], [0, .18]], drska: { p: [[2.20, 2.55], [2.58, 2.84], [3.00, 2.76], [3.16, 2.34], [2.96, 1.80], [2.50, 1.34], [1.94, 1.10], [1.50, .98]], r: .15, a: -.38 } },
  // vruća čokolada (mala slika u cjeniku): visoka staklena šalica na debelom dnu, s uhom
  irska: { out: [[0, 0], [1.30, 0], [1.42, .07], [1.45, .22], [1.38, .42], [1.17, .62], [1.12, .78], [1.17, .98], [2.00, 6.9]], inn: [[1.89, 6.9], [1.11, 1.40], [.94, 1.17], [0, 1.10]], h: 6.9, drska: { p: [[1.66, 5.15], [2.10, 5.42], [2.68, 5.24], [2.98, 4.42], [2.84, 3.36], [2.36, 2.56], [1.86, 2.26], [1.30, 2.34]], r: .15, a: -.22 } },
  small: { out: [[0, .25], [.75, .25], [.85, .35], ...curve([[.9, .42], [1.4, 1.1], [1.55, 2.5]], 14).map(p => [p.x, p.y])], inn: curve([[1.43, 2.5], [1.28, 1.2], [.75, .55], [0, .5]], 18).map(p => [p.x, p.y]), h: 2.5, ceramic: 1, handle: [1.86, 1.45, .5, .14] }
};
export function radiusAt(G, y) { const p = G.inn; for (let i = 0; i < p.length - 1; i++) if (y <= p[i][1] && y >= p[i + 1][1]) { const d = p[i][1] - p[i + 1][1]; return d < 1e-4 ? p[i][0] : lerp(p[i + 1][0], p[i][0], (y - p[i + 1][1]) / d); } return y > p[0][1] ? p[0][0] : 0; }
export const bottomOf = G => G.inn[G.inn.length - 1][1];
const CR = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => new V3(a, b, c)))), CV = new V3();
/** kocka leda (stranica s, već zakrenuta) nikad ne prolazi kroz staklo ni preko ruba; iznad ruba samo pada kroz otvor */
export function uCasi(G, m, s, top = G.h - .06) {
  const p = m.position, k = s * .45, C = CR.map(c => CV.copy(c).multiplyScalar(k).applyEuler(m.rotation).clone()), b = bottomOf(G); let hi = 0; for (const c of C) hi = Math.max(hi, c.y); const free = p.y > G.h + .3; if (!free) p.y = Math.min(p.y, top - hi);
  for (let n = 0; n < 14; n++) { let over = 0, low = 0; const r0 = Math.hypot(p.x, p.z); for (const c of C) { const y = p.y + c.y; if (y < b + .02) low = Math.max(low, b + .02 - y); const R = (y >= G.h ? G.inn[0][0] : radiusAt(G, Math.max(y, b + .02))) - .05, q = Math.hypot(p.x + c.x, p.z + c.z) - R; if (q > over) over = q; } if (low > 0) p.y += low; if (over < .004) { if (low <= 0) break; continue; } if (r0 > .01) { const f = Math.max(0, r0 - over * 1.05) / r0; p.x *= f; p.z *= f; } else if (!free) p.y += .06; }
}
/** ukras u konačnom položaju smjesti tako da je cijeli u čaši (Lario, 2. 1. 2027.): provjeri svaku točku predmeta, odmakne ga od stakla,
    spusti ispod visine top ili podigne s dna; ako ne stane, malo ga smanji */
export function stane(G, m, top = G.h - .12, gap = .07, vani = false) {   // vani: dio iznad ruba smije van (slamka)
  const po = m.position.clone(), ro = m.rotation.clone(), sc = m.scale.x, Q = [], b = bottomOf(G) + .05, par = m.parent; if (par) par.remove(m); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.updateMatrixWorld(true);
  m.traverse(o => { if (!o.isMesh) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) Q.push(new V3().fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld)); });
  let s = sc; const v = new V3(); for (let n = 0; n < 160; n++) { let over = 0, hi = 0, lo = 0; for (const q of Q) { v.copy(q).multiplyScalar(s).applyEuler(ro).add(po); if (vani && v.y > G.h + .1) continue; hi = Math.max(hi, v.y - top); lo = Math.max(lo, b - v.y); over = Math.max(over, Math.hypot(v.x, v.z) - (v.y >= G.h ? G.inn[0][0] : radiusAt(G, Math.max(v.y, b))) + gap); }
    if (over < .003 && hi < .003 && lo < .003) break; if (hi > .003 && lo > .003 || n % 24 === 23) s *= .95; if (hi > .003) po.y -= hi; else if (lo > .003) po.y += lo; if (over > .003) { const d = Math.hypot(po.x, po.z); if (d > .02) { const f = Math.max(0, d - over * 1.03) / d; po.x *= f; po.z *= f; } else if (hi <= 0) po.y += .05; else s *= .97; } }
  m.position.copy(po); m.rotation.copy(ro); m.scale.setScalar(s); if (par) par.add(m); return m;
}
/** kolut citrusa uspravno uz staklo, cijeli u čaši: yc = visina sredine, a = smjer (0 = prema gledatelju) */
export function kolutUCasi(G, k, w, yc, a = 0, tilt = .5) {
  const m = MAKE.wheel(k, w), R = Math.min(radiusAt(G, yc), radiusAt(G, Math.min(G.h, yc + w * .8)), radiusAt(G, Math.max(bottomOf(G) + .1, yc - w * .8))), z = Math.sqrt(Math.max(0, R * R - w * w)) - .1; m.position.set(Math.sin(a) * z, yc, Math.cos(a) * z); m.rotation.set(-.06, a, tilt); return stane(G, m);
}
/** raspored kockica u čaši: slojevi od dna do razine pića */
export function kockice(G, lv, max = 9) {
  const b = bottomOf(G), R = rng(17), mid = radiusAt(G, Math.min(G.h - .3, b + 2)), s = Math.min(1.22, mid * .60), L = []; const top = Math.min(G.h - .25, Math.max(lv + s * .35, b + s * 1.1)); let y = b + s * .52, row = 0; while (L.length < max && y + s * .4 < top + .02) { const rr = mid - s * .72, per = mid < 1.1 ? 1 : 3; for (let j = 0; j < per && L.length < max; j++) { const a = j * TAU / per + row * 1.05 + .3; L.push({ s, x: per === 1 ? 0 : Math.sin(a) * rr, y: y + (R() - .5) * .1, z: per === 1 ? 0 : Math.cos(a) * rr, r: [(R() - .5) * .5, a + (R() - .5) * .5, (R() - .5) * .5] }); } y += s * .93; row++; } return L;
}
export function lathe(pts, m, n = 64) { return new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(0, p[0]), p[1])), n), m); }
let PT = null, ptOk; export const natpisSpreman = new Promise(r => ptOk = r);
/** otisak na Heineken čaši: crvena zvijezda i zeleni natpis (0,80 × 3,40) */
export function printTex() {
  if (PT) return PT; const c = document.createElement('canvas'), W = c.width = 256, H = c.height = 1088, x = c.getContext('2d'); x.fillStyle = '#d3101f'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = (i % 2 ? .385 : 1) * 122; x.lineTo(W / 2 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.fill();
  const t = PT = new T.CanvasTexture(c); t.premultiplyAlpha = true; t.colorSpace = T.NoColorSpace; t.anisotropy = 8; const i = new Image(); i.onload = () => { const h = 760, w = h * NATPIS_AR, k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = h; const y = k.getContext('2d'); y.drawImage(i, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#0c8a3a'; y.fillRect(0, 0, w, h); x.drawImage(k, (W - w) / 2, 300); t.needsUpdate = true; ptOk(); }; i.onerror = ptOk; i.src = NATPIS; return t;
}
/** izbrušene ravne plohe s lukom na vrhu (amerikanka) */
function facete(G, m) {
  const f = G.fac, P = []; for (let i = 0; i < G.out.length - 1; i++) { const [a, b] = G.out[i], [c, d] = G.out[i + 1], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / .07)); for (let k = 0; k < n; k++) P.push([lerp(a, c, k / n), lerp(b, d, k / n)]); } P.push(G.out[G.out.length - 1]);
  const q = lathe(P, m, f.n * 16), p = q.geometry.attributes.position, w = PI / f.n; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < .2) continue; let a = Math.atan2(x, z) / (2 * w); const u = (a - Math.round(a)) * 2, arch = f.y1 - .55 * u * u, k = 1 - smooth(seg(y, arch - .16, arch + .02)), foot = y < .5 ? .45 : 1, pit = (1 - Math.pow(Math.abs(u), 3)); const g = 1 - k * f.d * foot * (.25 + .75 * pit) * .62; p.setX(i, x * g); p.setZ(i, z * g); }
  q.geometry.computeVertexNormals(); const N = q.geometry.attributes.normal, rows = P.length, S = f.n * 16; for (let r = 0; r < rows; r++) { const a = r, b = S * rows + r, v = new V3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } return q;
}
/** ručka šalice: savijena cijev koja se na spojevima širi i utapa u stijenku */
function drska(d, m) {
  const cu = new T.CatmullRomCurve3(d.p.map(q => new V3(q[0], q[1], 0))), TS = 60, RS = 20, g = new T.TubeGeometry(cu, TS, d.r, RS), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.floor(i / (RS + 1)) / TS, c = cu.getPointAt(t), k = 1 + .75 * Math.pow(Math.abs(t * 2 - 1), 7); p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, (p.getZ(i)) * k * 1.28); } g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= TS; j++) { const a = j * (RS + 1), b = a + RS, v = new V3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } const h = new T.Mesh(g, m); h.rotation.y = d.a; return h;
}
/** cijela čaša: stražnje plohe → (sadržaj) → prednje plohe */
export function buildGlass(name, o = {}) {
  const G = GLASS[name], back = new T.Group(), front = new T.Group(), rim = G.out[G.out.length - 1];
  if (G.porc) {
    const m = porculanMat(), b = lathe([...G.out, ...G.inn], m, 96), L = [b]; if (G.saucer) L.push(lathe(G.saucer, porculanMat(G.out[1][0] + .1), 96)); L.push(drska(G.drska, m)); L.forEach(c => { c.renderOrder = 1; back.add(c); });
    const z = mat('void main(){gl_FragColor=vec4(0.);}', {}, { colorWrite: false, depthWrite: true, side: T.DoubleSide }); L.forEach(c => { const q = c.clone(); q.material = z; q.renderOrder = .5; back.add(q); });
    return { G, back, front, mats: L.map(c => c.material) };
  }
  if (G.ceramic) {
    const m = lit({ color: o.cup || '#f4efe6', gloss: .55 }); back.add(lathe([...G.out, ...G.inn], m));
    const sa = lathe([[0, .02], [1.6, 0], [3.0, .2], [3.35, .38], [3.32, .46], [2.9, .3], [1.5, .12], [0, .12]], m); sa.scale.setScalar(G.h / 2.9); back.add(sa);
    const h = new T.Mesh(new T.TorusGeometry(G.handle[2], G.handle[3], 12, 32), m); h.position.set(G.handle[0], G.handle[1], 0); back.add(h);
    back.children.forEach(c => c.renderOrder = 1);
    // prvo samo dubina: kad šalica izblijedi, kroz nju se ne vide pruge stražnjih ploha
    const z = mat('void main(){gl_FragColor=vec4(0.);}', {}, { colorWrite: false, depthWrite: true, side: T.DoubleSide }); back.children.slice().forEach(c => { const q = c.clone(); q.material = z; q.renderOrder = .5; back.add(q); });
    return { G, back, front, mats: [m] };
  }
  const mb = glassMat(T.BackSide, o.tint, o.frost), mf = glassMat(T.FrontSide, o.tint, o.frost), rm = glassMat(T.DoubleSide, o.tint, 0); rm.uniforms.uK.value = 1.5;
  const cb = G.cut ? cutGlassMat(T.BackSide, o.tint, G.cut) : mb, cf = G.cut ? cutGlassMat(T.FrontSide, o.tint, G.cut) : mf;
  const O = G.fac ? facete(G, cb) : lathe(G.out, cb), I = lathe(G.inn, mb); O.renderOrder = 1; I.renderOrder = 2; back.add(O, I);
  const O2 = G.fac ? facete(G, cf) : lathe(G.out, cf), I2 = lathe(G.inn, mf); I2.renderOrder = 20; O2.renderOrder = 21; front.add(I2, O2);
  const extra = []; if (G.print) { const k = G.print, pm = mat('uniform sampler2D uMap;uniform float uO;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);vec4 q=texture2D(uMap,vUv);float l=.82+.25*dot(N,normalize(vec3(-.4,.4,.8)));gl_FragColor=vec4(q.rgb*l,q.a)*uO;}', { uMap: { value: printTex() }, uO: { value: 1 } }), y0 = 5.15 * k, y1 = 8.55 * k, P = []; for (let i = 0; i <= 14; i++) { const y = lerp(y0, y1, i / 14); let q = 1; for (let j = 0; j < G.out.length - 1; j++) if (y >= G.out[j][1] && y <= G.out[j + 1][1]) q = lerp(G.out[j][0], G.out[j + 1][0], (y - G.out[j][1]) / Math.max(1e-4, G.out[j + 1][1] - G.out[j][1])); P.push(new T.Vector2(q + .012, y)); } const a = .80 / 1.58, m = new T.Mesh(new T.LatheGeometry(P, 14, -a / 2, a), pm); m.renderOrder = 23; front.add(m); extra.push(pm); }
  const r = (rim[0] + G.inn[0][0]) / 2, R = new T.Mesh(new T.TorusGeometry(r, (rim[0] - G.inn[0][0]) / 2 + .012, 10, 80), rm); R.rotation.x = PI / 2; R.position.y = G.h; R.renderOrder = 22; front.add(R);
  if (G.drska) for (const [m, k, g] of [[mb, 1, back], [mf, 21, front]]) { const h = drska(G.drska, m); h.renderOrder = k; g.add(h); }
  if (G.handle) for (const [m, k, g] of [[mb, 1, back], [mf, 21, front]]) { const h = new T.Mesh(new T.TorusGeometry(G.handle[2], G.handle[3], 14, 48), m); h.scale.set(.85, 1.05, 1); h.position.set(G.handle[0], G.handle[1], 0); h.renderOrder = k; g.add(h); }
  return { G, back, front, mats: G.cut ? [mb, mf, rm, cb, cf, ...extra] : [mb, mf, rm] };
}

/* ---------- tekućina u čaši ---------- */
const NA = 48, NH = 26, NC = 5;
function liquidGeo() {
  const g = new T.BufferGeometry(), nv = (NA + 1) * (NH + 1) + 2 * (NA + 1) * (NC + 1), idx = [];
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2], ['aY', 1], ['aTop', 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(nv * n), n));
  const quad = (o, rows, flip) => { for (let j = 0; j < rows; j++) for (let i = 0; i < NA; i++) { const a = o + j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1; flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); } };
  quad(0, NH, false); quad((NA + 1) * (NH + 1), NC, true); quad((NA + 1) * (NH + 1) + (NA + 1) * (NC + 1), NC, false); g.setIndex(idx); return g;
}
/** koliko je razina na osi kad je čaša nagnuta: dok je na dnu malo pića, ono je klin u kutu, pa se obujam čuva */
function razinaOsi(G, lv, tg) {
  const b = bottomOf(G), R = radiusAt(G, b + .25), k = (lv - b) / Math.max(1e-4, R * tg); if (k >= 1) return lv; if (k <= 0) return b - R * tg;
  let l = -1, h = 1; for (let i = 0; i < 22; i++) { const q = (l + h) / 2, m = (q * (PI / 2 + Math.asin(q)) + Math.sqrt(1 - q * q) * (2 + q * q) / 3) / PI; m < k ? l = q : h = q; } return b + R * tg * (l + h) / 2;
}
/** isto što i fillGeo, ali je površina vodoravna u prostoru: n = { tg, c, s } (nagib i smjer u sustavu čaše); y0 == null: od dna */
function kosiGeo(g, G, y0, y1, gap, n) {
  g._0 = g._1 = null; const A = g.attributes, P = A.position.array, N = A.normal.array, Y = A.aY.array, TP = A.aTop.array, b = bottomOf(G) + .01, { tg, c: gx, s: gz } = n, Rb = Math.max(0, radiusAt(G, b + .25) - gap), ku = (y1 - b) / tg, sr = ku < Rb ? (Math.max(-Rb, ku) - Rb) / 2 : 0, cx = sr * gx, cz = sr * gz, L = Math.hypot(1, tg), up = [tg * gx / L, 1 / L, tg * gz / L]; let k = 0;
  const put = (x, y, z, nx, ny, nz, t) => { P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; N[k * 3] = nx; N[k * 3 + 1] = ny; N[k * 3 + 2] = nz; Y[k] = y; TP[k] = t; k++; }, raz = (x, z) => y1 - tg * (x * gx + z * gz), Q = [];
  for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, dx = Math.sin(a), dz = Math.cos(a), B = cx * dx + cz * dz, dg = dx * gx + dz * gz; let R = Rb, o = 0, suho = 0; for (let j = 0; j < 5; j++) { o = -B + Math.sqrt(Math.max(0, B * B - cx * cx - cz * cz + R * R)); R = Math.max(0, radiusAt(G, clamp(raz(cx + dx * o, cz + dz * o), b, G.h)) - gap); }
    if (dg > 1e-4) { const q = (ku - sr) / dg; if (q < o) { o = Math.max(0, q); suho = 1; } } const x = cx + dx * o, z = cz + dz * o, l = Math.hypot(x, z) || 1; Q.push([x, z, x / l, z / l, suho]); }
  for (let j = 0; j <= NH; j++) for (const [x, z, ux, uz, suho] of Q) { const yt = Math.max(b, raz(x, z)), y = lerp(y0 == null ? b : Math.max(b, yt - y0), yt, j / NH); if (suho) put(x, y, z, ux, 0, uz, 0); else { const r = Math.max(0, radiusAt(G, y) - gap); put(ux * r, y, uz * r, ux, 0, uz, j === NH ? 1 : 0); } }
  for (const t of [2, 0]) for (let j = 0; j <= NC; j++) for (const [x, z, ux, uz, suho] of Q) { const f = j / NC; if (t) { const X = lerp(cx, x, f), Z = lerp(cz, z, f); put(X, Math.max(b, raz(X, Z)), Z, up[0], up[1], up[2], 2); } else { const r = Math.max(0, radiusAt(G, b) - gap), X = lerp(cx, suho ? x : ux * r, f), Z = lerp(cz, suho ? z : uz * r, f); put(X, y0 == null ? b : Math.max(b, raz(X, Z) - y0), Z, 0, -1, 0, 0); } }
  A.position.needsUpdate = A.normal.needsUpdate = A.aY.needsUpdate = A.aTop.needsUpdate = true;
}
function fillGeo(g, G, y0, y1, gap = .02) {
  if (g._0 === y0 && g._1 === y1) return; g._0 = y0; g._1 = y1;
  const A = g.attributes, P = A.position.array, N = A.normal.array, Y = A.aY.array, TP = A.aTop.array; let k = 0;
  const put = (x, y, z, nx, ny, nz, t) => { P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; N[k * 3] = nx; N[k * 3 + 1] = ny; N[k * 3 + 2] = nz; Y[k] = y; TP[k] = t; k++; };
  for (let j = 0; j <= NH; j++) { const y = lerp(y0, y1, j / NH), r = Math.max(0, radiusAt(G, y) - gap), e = .03, sl = (radiusAt(G, y + e) - radiusAt(G, Math.max(bottomOf(G), y - e))) / (2 * e), l = Math.hypot(1, sl);
    for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, s = Math.sin(a), c = Math.cos(a); put(s * r, y, c * r, s / l, -sl / l, c / l, j === NH ? 1 : 0); } }
  for (const [y, s, t] of [[y1, 1, 2], [y0, -1, 0]]) { const R = Math.max(0, radiusAt(G, y) - gap); for (let j = 0; j <= NC; j++) { const r = R * j / NC; for (let i = 0; i <= NA; i++) { const a = i / NA * TAU; put(Math.sin(a) * r, y, Math.cos(a) * r, 0, s, 0, t); } } }
  A.position.needsUpdate = A.normal.needsUpdate = A.aY.needsUpdate = A.aTop.needsUpdate = true;
}
export class Liquid {
  constructor(G, fc) {
    this.G = G; this.g = new T.Group(); this.b0 = bottomOf(G) + .01; this.mb = liquidMat(T.BackSide); this.mf = liquidMat(T.FrontSide); this.mf.uniforms = Object.assign({}, this.mb.uniforms, { uAl: { value: .5 } });
    this.parts = []; for (let i = 0; i < 4; i++) { const g = liquidGeo(), a = new T.Mesh(g, this.mb), b = new T.Mesh(g, this.mf); a.renderOrder = 5; b.renderOrder = 14; a.frustumCulled = b.frustumCulled = false; this.g.add(a, b); this.parts.push([a, b, g]); }
    this.foam = new T.Mesh(liquidGeo(), foamMat(fc)); this.foam.renderOrder = 15; this.foam.frustumCulled = false; this.g.add(this.foam);
  }
  /** granice slojeva kad se piće rastavi i koliko se sloj i tada pomakne */
  rezovi(s) { const n = Math.max(2, s.n), C = [this.b0]; for (let i = 1; i < n; i++) C.push(s.n > 1 ? s.p[i] : lerp(this.b0, s.lv, i / n)); C.push(s.lv); return C; }
  pomak(e, i, n) { return e * (i - (n - 1) / 2 + .3) * .85; }
  /** s: { lv, c:[hex→Vector3], p:[y], soft, swirl, cloud, al, glow, foam, wave } ; e: rastavljanje 0..1 */
  set(s, e = 0, nag = null) {
    const u = this.mb.uniforms, top = s.lv, on = top > this.b0 + .015;
    for (let i = 0; i < NL; i++) { u.uC.value[i].copy(s.c[i]); u.uP.value[i] = s.p[i]; }
    u.uSoft.value = s.soft; u.uSwirl.value = s.swirl; u.uCloud.value = s.cloud; u.uAl.value = Math.min(1, s.al + .15); this.mf.uniforms.uAl.value = s.al * .55; u.uGlow.value = s.glow; u.uWave.value = s.wave;
    const cuts = e > 0 ? this.rezovi(s) : [this.b0, top], n = cuts.length - 1;
    this.parts.forEach(([a, b, g], i) => { a.visible = b.visible = on && i < n; if (!a.visible) return; if (nag) kosiGeo(g, this.G, null, nag.yc, .02, nag); else fillGeo(g, this.G, cuts[i], cuts[i + 1]); a.position.y = b.position.y = this.pomak(e, i, n); });
    const f = this.foam; f.visible = on && s.foam > .06 && e < .02; if (f.visible) { if (nag) kosiGeo(f.geometry, this.G, s.foam + .02, nag.yc + s.foam, .015, nag); else fillGeo(f.geometry, this.G, top - .02, Math.min(this.G.h + .1, top + s.foam), .015); }
    f.position.y = 0;
  }
}

/** položaj čaše nagnute za fi prema boci: oslonjena je na lijevi rub dna, a otvor ostaje pod mlazom (mx = pomak otvora) */
export function nagni(G, lv, fi, ry, mx = 0) {
  const r0 = Math.max(...G.out.filter(p => p[1] < .2).map(p => p[0])), sn = Math.sin(fi), cs = Math.cos(fi), tg = Math.tan(fi), px = mx + G.h * sn, py = r0 * sn, yc = razinaOsi(G, lv, tg), b = bottomOf(G);
  /* lijeva unutarnja stijenka na visini Y u prostoru */
  const zid = Y => { let r = radiusAt(G, clamp((Y - py) / cs, b, G.h)), y = 0; for (let i = 0; i < 4; i++) { y = (Y - py + r * sn) / cs; r = radiusAt(G, clamp(y, b, G.h)); } return px - r * cs - y * sn; };
  return { fi, tg, c: Math.cos(ry), s: Math.sin(ry), px, py, yc, Y: py + yc * cs, zid, ox: mx, oy: py + G.h * cs - G.h, rub: [px - G.inn[0][0] * cs - G.h * sn, py - G.inn[0][0] * sn + G.h * cs] };
}

/* ---------- ukrasi ---------- */
const cache = {};
function tex(key, w, h, draw) { if (cache[key]) return cache[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return cache[key] = t; }
const CIT = { lime: ['#4f8f1e', '#eaf5c9', '#b5d95a', '#8fbf32', 9], lemon: ['#f0c419', '#fff8dc', '#fbe66a', '#f2cf2e', 9], orange: ['#f08a12', '#ffeccb', '#ffb03a', '#f58a12', 10], krastavac: ['#2f6a24', '#dff0bd', '#d3e9ab', '#c3dd94', 3], pink: ['#e8734a', '#ffe9dc', '#f98a72', '#e9553f', 10] };
function citTex(k) {
  const [rind, pith, a, b, n] = CIT[k];
  return tex('cit' + k, 256, 256, (x) => {
    x.translate(128, 128); x.fillStyle = rind; x.beginPath(); x.arc(0, 0, 128, 0, 7); x.fill(); x.fillStyle = pith; x.beginPath(); x.arc(0, 0, 117, 0, 7); x.fill();
    const R = rng(k.length + 3);
    for (let i = 0; i < n; i++) { const t0 = i / n * TAU + .045, t1 = (i + 1) / n * TAU - .045, m = (t0 + t1) / 2; x.save(); x.beginPath(); x.moveTo(Math.cos(m) * 11, Math.sin(m) * 11); x.lineTo(Math.cos(t0) * 98, Math.sin(t0) * 98); x.quadraticCurveTo(Math.cos(m) * 116, Math.sin(m) * 116, Math.cos(t1) * 98, Math.sin(t1) * 98); x.closePath(); x.lineJoin = 'round';
      const g = x.createRadialGradient(0, 0, 8, 0, 0, 108); g.addColorStop(0, a); g.addColorStop(.6, a); g.addColorStop(1, b); x.fillStyle = g; x.fill(); x.clip();
      for (let j = 0; j < 46; j++) { const r = 20 + R() * 84, q = lerp(t0, t1, R()), l = 7 + R() * 13; x.strokeStyle = R() > .5 ? 'rgba(255,255,255,.34)' : 'rgba(150,90,0,.10)'; x.lineWidth = 1.6 + R() * 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(Math.cos(q) * r, Math.sin(q) * r); x.lineTo(Math.cos(q) * (r + l), Math.sin(q) * (r + l)); x.stroke(); } x.restore(); }
  });
}
const pick = (g, order = 9) => { g.traverse(o => { if (o.isMesh) o.renderOrder = order; }); return g; };
/** ista kocka za sve jednake veličine; zajednička geometrija se ne briše sa scenom */
const KG = {}; export const kockaGeo = s => { const k = s.toFixed(3); if (!KG[k]) { KG[k] = new RoundedBoxGeometry(s, s * .92, s, 2, s * .16); KG[k]._zaj = 1; } return KG[k]; };
export const MAKE = {
  /** čelični vrč za mlijeko, izljev gleda ulijevo (−x), ishodište je u izljevu */
  /** zlatna mjerica; ishodište je na rubu preko kojeg teče */
  mjerica() { const g = new T.Group(), b = lathe([[0, 0], [.34, 0], [.38, .06], [.30, .42], [.17, .74], [.22, .86], [.52, 1.62], [.56, 1.66], [.52, 1.68], [.47, 1.62], [.16, .9], [0, .86]], metalMat('#ffcf72', .1), 48); b.position.set(.56, -1.66, 0); g.add(b); return pick(g, 25); },
  /** dvostruki izljev aparata za espresso; ishodište je točno između dva otvora */
  aparat() { const g = new T.Group(), c = metalMat('#eef1f6', .06), k = lit({ color: '#17181c', gloss: 1.1 }); for (const s of [-1, 1]) { const cu = new T.CatmullRomCurve3([new V3(0, .98, 0), new V3(s * .13, .74, 0), new V3(s * .27, .50, 0), new V3(s * .28, .22, 0), new V3(s * .28, 0, 0)]); g.add(new T.Mesh(new T.TubeGeometry(cu, 26, .115, 18), c)); const o = new T.Mesh(new T.TorusGeometry(.105, .026, 10, 28), c); o.rotation.x = PI / 2; o.position.set(s * .28, 0, 0); g.add(o); }
    const t = lathe([[0, .86], [.24, .88], [.30, 1.02], [.34, 1.16], [1.06, 1.22], [1.14, 1.30], [1.16, 1.98], [1.10, 2.06], [0, 2.06]], c, 64); g.add(t); const r = lathe([[1.16, 1.50], [1.22, 1.52], [1.22, 1.66], [1.16, 1.68]], c, 64); g.add(r); const d = new T.Mesh(new T.CylinderGeometry(.16, .16, .9, 24), c); d.rotation.z = PI / 2; d.position.set(1.5, 1.6, 0); const h = lathe([[0, 0], [.20, 0], [.24, .2], [.27, 1.5], [.31, 2.1], [.22, 2.35], [0, 2.4]], k, 32); h.rotation.z = -PI / 2; h.position.set(1.9, 1.6, 0); g.add(d, h); return pick(g, 25); },
  /** mekana boca s čokoladnim preljevom, okrenuta naglavce; ishodište je vrh sapnice */
  preljev() { const g = new T.Group(), t = lit({ color: '#3a190c', gloss: 1.1 }), c = lit({ color: '#efe3cf', gloss: .8 }); g.add(lathe([[0, 0], [.055, 0], [.075, .04], [.13, .55], [.27, 1.05], [.34, 1.16]], c, 32), lathe([[.34, 1.14], [.74, 1.16], [.80, 1.22], [.80, 1.50], [.74, 1.56]], c, 48), lathe([[.72, 1.54], [.86, 1.66], [.92, 1.9], [.92, 4.2], [.84, 4.44], [.60, 4.56], [0, 4.58]], t, 48)); return pick(g, 25); },
  /** posipač za kakao; ishodište je sredina rešetke */
  posipac() { const t = tex('resetka', 256, 256, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#2b1a10'; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const a = 128 + (i - 4) * 24 + (j % 2 ? 12 : 0), b = 128 + (j - 4) * 21; if (Math.hypot(a - 128, b - 128) < 102) { x.beginPath(); x.arc(a, b, 5.2, 0, 7); x.fill(); } } }); const g = new T.Group(), c = metalMat('#eceff4', .1); g.add(lathe([[0, -2.9], [.82, -2.9], [.88, -2.82], [.88, -.42], [.94, -.40], [.94, -.10], [.86, -.03]], c, 64)); const m = new T.Mesh(new T.CircleGeometry(.87, 48), lit({ color: '#dfe2e8', map: t, gloss: .9 })); m.rotation.x = -PI / 2; m.position.y = -.02; g.add(m); return pick(g, 25); },
  vrc() { const m = metalMat('#eef0f4', .1), g = new T.Group(), b = new T.Group(); const t = lathe([[0, 0], [1.0, 0], [1.12, .12], [1.16, .9], [.92, 2.0], [.86, 2.5], [.92, 2.75], [.98, 2.9], [.93, 2.9], [.87, 2.72], [.81, 2.5], [.87, 2.0], [1.1, .9], [1.05, .18], [0, .1]], m, 72), a = t.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), r = Math.hypot(x, z) || 1, c = Math.max(0, -x / r), k = Math.pow(c, 9) * smooth(seg(y, 1.7, 2.9)); a.setXYZ(i, x - k * .55, y + k * .12, z * (1 - k * .35)); } t.geometry.computeVertexNormals(); b.add(t); const h = new T.Mesh(new T.TorusGeometry(.72, .1, 14, 40, PI * 1.05), m); h.position.set(.98, 1.55, 0); h.rotation.z = -PI / 2 - .05; h.scale.set(1.05, .85, 1); b.add(h); b.position.set(1.5, -3.0, 0); g.add(b); return pick(g, 25); },
  /** kolut citrusa (stoji okomito, u ravnini XY) */
  wheel(k = 'lime', r = 1.05, half = false) {
    const g = new T.Group(), a0 = 0, al = half ? PI : TAU, rind = lit({ color: CIT[k][0], gloss: .5, bump: .5 }), face = lit({ map: citTex(k), gloss: .55, trans: .55 });
    const e = new T.CylinderGeometry(r, r, .2, 48, 1, true, a0, al); const m = new T.Mesh(e, rind); m.rotation.x = PI / 2; if (half) m.rotation.set(PI / 2, 0, 0); g.add(m);
    for (const s of [1, -1]) { const c = new T.Mesh(new T.CircleGeometry(r, 48, half ? -PI / 2 : 0, al), face); c.position.z = s * .1; if (half) c.rotation.z = 0; g.add(c); }
    if (half) { const w = new T.Mesh(new T.PlaneGeometry(.2, r * 2), lit({ color: CIT[k][2], gloss: .5, trans: .4 })); w.rotation.y = PI / 2; g.add(w); m.rotation.set(PI / 2, 0, 0); }
    return pick(g);
  },
  /** cijeli limun (leži) i polovica s prerezom prema gledatelju */
  limun(r = 1, pola = false) {
    const g = new T.Group(), P = [[0, -1.36], [.13, -1.33], [.2, -1.2], [.5, -1.0], [.84, -.6], [1, 0], [.84, .6], [.5, 1.0], [.2, 1.2], [.13, 1.33], [0, 1.36]].filter(p => !pola || p[1] <= 0), m = lathe(curve(P, 40).map(p => [Math.max(0, p.x) * r, p.y * r]), lit({ color: CIT.lemon[0], gloss: .45, bump: .35 }), 48);
    g.add(m); if (pola) { const f = new T.Mesh(new T.CircleGeometry(r, 48), lit({ map: citTex('lemon'), gloss: .55, trans: .55 })); f.rotation.x = -PI / 2; g.add(f); } return pick(g, 3);
  },
  /** kriška (četvrtina) */
  wedge(k = 'lime', r = .85) {
    const g = new T.Group(), rind = lit({ color: CIT[k][0], gloss: .5, bump: .5 }), s = new T.Mesh(new T.SphereGeometry(r, 24, 16, 0, PI / 2.6, .12, PI - .24), rind); g.add(s);
    for (const a of [0, PI / 2.6]) { const c = new T.Mesh(new T.CircleGeometry(r * .985, 28, -PI / 2, PI), lit({ map: citTex(k), gloss: .5, trans: .5 })); const q = new T.Group(); q.add(c); c.rotation.y = PI; q.rotation.y = a; g.add(q); }
    g.children[0].geometry.computeVertexNormals(); return pick(g);
  },
  leaf(s = 1, c = '#3f9d46') {
    const t = tex('leaf' + c, 128, 192, (x, w, h) => { x.beginPath(); x.moveTo(64, 188); x.bezierCurveTo(-8, 140, 8, 40, 64, 4); x.bezierCurveTo(120, 40, 136, 140, 64, 188); const g = x.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, '#fff'); g.addColorStop(.49, '#cfe8c4'); g.addColorStop(.51, '#9ec795'); g.addColorStop(1, '#e8ffe0'); x.fillStyle = g; x.fill(); x.clip(); x.strokeStyle = 'rgba(20,70,25,.55)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(64, 188); x.lineTo(64, 8); for (let i = 0; i < 7; i++) { const y = 165 - i * 22; x.moveTo(64, y); x.quadraticCurveTo(92, y - 8, 118, y - 30); x.moveTo(64, y); x.quadraticCurveTo(36, y - 8, 10, y - 30); } x.stroke(); });
    const g = new T.PlaneGeometry(.95 * s, 1.45 * s, 8, 10); g.translate(0, .72 * s, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / s, y = p.getY(i) / s; p.setZ(i, (Math.abs(x) * .42 - Math.pow(y, 2) * .16 + Math.sin(x * 14 + y * 9) * .022) * s); } g.computeVertexNormals();
    return pick(new T.Mesh(g, lit({ color: c, map: t, cut: .5, gloss: .38, trans: .7 })));
  },
  sprig(s = 1) { const g = new T.Group(), R = rng(4); const st = new T.Mesh(new T.CylinderGeometry(.05, .06, 1.7, 8), lit({ color: '#5a8a3c' })); st.position.y = -.4; g.add(st); for (let i = 0; i < 9; i++) { const l = this.leaf(.62 + (i < 5 ? .42 : 0) * (1 - i * .05), i % 2 ? '#3f9d46' : '#57b653'); l.position.y = i < 5 ? .1 : .45; l.rotation.set(-(i < 5 ? 1.0 : .45) + R() * .2, i * 2.4, 0, 'YXZ'); g.add(l); } g.scale.setScalar(s); return pick(g); },
  cherry(c = '#c8102e') { const g = new T.Group(), b = new T.SphereGeometry(.52, 32, 24), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (y > .2) p.setY(i, y - Math.max(0, .26 - r) * .7); } b.computeVertexNormals(); g.add(new T.Mesh(b, lit({ color: c, gloss: 1.5, trans: .3 }))); const cu = new T.CatmullRomCurve3([new V3(0, .32, 0), new V3(.08, .9, 0), new V3(.42, 1.6, .1)]); g.add(new T.Mesh(new T.TubeGeometry(cu, 16, .035, 8), lit({ color: '#6b7a2a' }))); return pick(g); },
  olive() { const g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.42, 28, 20), lit({ color: '#8f9a2e', gloss: .9, trans: .2 })); b.scale.set(1.28, 1, 1); g.add(b); const p = new T.Mesh(new T.SphereGeometry(.16, 14, 10), lit({ color: '#d8361e', gloss: .8 })); p.position.x = .46; g.add(p); return pick(g); },
  pick(n = 2, l = 4.6) { const g = new T.Group(), s = new T.Mesh(new T.CylinderGeometry(.04, .04, l, 8), metalMat('#ffe2a0')); s.rotation.z = PI / 2; g.add(s); const k = new T.Mesh(new T.SphereGeometry(.13, 16, 12), metalMat('#ffd98a')); k.position.x = l / 2; g.add(k); for (let i = 0; i < n; i++) { const o = this.olive(); o.position.x = -l * .22 + i * 1.12; o.rotation.x = i; g.add(o); } return pick(g); },
  pineapple() { const g = new T.Group(), t = tex('pine', 256, 256, x => { const q = x.createRadialGradient(128, 250, 10, 128, 250, 250); q.addColorStop(0, '#fff6b8'); q.addColorStop(.6, '#ffe14e'); q.addColorStop(1, '#f2b81e'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(205,140,10,.38)'; x.lineWidth = 3; for (let i = -9; i < 10; i++) { x.beginPath(); x.moveTo(128, 262); x.lineTo(128 + i * 26, 0); x.stroke(); } });
    const sh = new T.Shape(); sh.moveTo(0, -1.15); sh.lineTo(Math.cos(PI / 2 - .5) * 2.05, -1.15 + Math.sin(PI / 2 - .5) * 2.05); sh.absarc(0, -1.15, 2.05, PI / 2 - .5, PI / 2 + .5, false); sh.closePath(); const e = new T.ExtrudeGeometry(sh, { depth: .28, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 14 }); e.translate(0, 0, -.14); const u = e.attributes.uv, p = e.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 2.1 + .5, (p.getY(i) + 1.15) / 2.1);
    g.add(new T.Mesh(e, lit({ map: t, gloss: .55, trans: .5 }))); const ks = new T.Shape(); ks.absarc(0, -1.15, 2.2, PI / 2 - .5, PI / 2 + .5, false); ks.absarc(0, -1.15, 2.03, PI / 2 + .5, PI / 2 - .5, true); ks.closePath(); const kg = new T.ExtrudeGeometry(ks, { depth: .34, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 14 }); kg.translate(0, 0, -.17); g.add(new T.Mesh(kg, lit({ color: '#9a6a22', bump: 1.3, gloss: .2 })));
    return pick(g); },
  umbrella(a = '#ff4f7a', b = '#ffd04a') { const g = new T.Group(), t = tex('umb' + a + b, 256, 64, x => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * 256 / 12, 0, 22, 64); } x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(0, 48, 256, 5); x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 12; i++) x.fillRect(i * 256 / 12, 0, 1.6, 64); }); const c = new T.Mesh(new T.ConeGeometry(1.35, .62, 12, 1, true), lit({ map: t, gloss: .1, trans: .8 })); c.position.y = 1.5; g.add(c); const s = new T.Mesh(new T.CylinderGeometry(.035, .035, 3.6, 8), lit({ color: '#e8cf9e' })); s.position.y = .1; g.add(s); const k = new T.Mesh(new T.SphereGeometry(.08, 10, 8), lit({ color: b })); k.position.y = 1.86; g.add(k); return pick(g); },
  /** slamke su u sva 4 lokala mat crne, kartonske (Lario, 28. 12.) */
  straw(l = 9) { const t = tex('karton', 32, 256, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 32, 256); x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 2; for (let i = -1; i < 9; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(32, i * 32 + 32); x.stroke(); } }); return pick(new T.Mesh(new T.CylinderGeometry(.14, .14, l, 16, 24, true), lit({ color: '#39383d', map: t, gloss: .06 }))); },
  twist(k = 'lemon', s = 1) { const pts = [], n = 60; const g = new T.BufferGeometry(), P = [], I = [], UV = []; for (let i = 0; i <= n; i++) { const t = i / n, a = t * 4.4 * PI, r = .34 + t * .1, y = (t - .5) * 2.3, w = .2 * Math.sin(PI * clamp(t, .06, .94)); P.push(Math.cos(a) * r, y + w, Math.sin(a) * r, Math.cos(a) * r * .92, y - w, Math.sin(a) * r * .92); UV.push(t, 1, t, 0); if (i < n) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, lit({ color: CIT[k][0], gloss: .6, bump: .35, trans: .4 })); m.scale.setScalar(s); return pick(m); },
  chilli() { const g = new T.Group(), cu = new T.CatmullRomCurve3([new V3(0, 1.3, 0), new V3(.16, .5, 0), new V3(.02, -.5, 0), new V3(-.5, -1.35, 0)]), e = new T.TubeGeometry(cu, 40, .27, 16), p = e.attributes.position, fr = 17; for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / fr), t = ring / 40, c = cu.getPointAt(t), k = Math.pow(1 - t, .6) * (t < .06 ? .75 + t * 4 : 1); p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); } e.computeVertexNormals(); g.add(new T.Mesh(e, lit({ color: '#d3141c', gloss: 1.4 }))); const s = new T.Mesh(new T.CylinderGeometry(.06, .2, .5, 10), lit({ color: '#4c8a32' })); s.position.set(-.03, 1.5, 0); g.add(s); return pick(g); },
  cinnamon() { const m = lit({ color: '#8a4f26', bump: 1.1, gloss: .15 }), g = new T.Group(); for (const x of [-.13, .13]) { const c = new T.Mesh(new T.CylinderGeometry(.15, .15, 5.2, 14, 12, true, x < 0 ? .4 : -2.7, 5.4), m); c.position.x = x; g.add(c); } return pick(g); },
  bean() { const b = new T.SphereGeometry(.24, 18, 14), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setY(i, y > 0 ? y * .75 - Math.max(0, .07 - Math.abs(p.getZ(i))) * 1.1 : y * .5); p.setX(i, x * 1.4); } b.computeVertexNormals(); return pick(new T.Mesh(b, lit({ color: '#4a2716', gloss: .7 }))); },
  cube(s = 1) { const m = new T.Mesh(kockaGeo(s), iceMat()); return pick(m, 8); },
  shaker() { const m = metalMat('#f2ede4', .12), g = new T.Group(); g.add(lathe([[0, 0], [1.25, 0], [1.35, .15], [1.75, 4.6], [1.78, 4.7]], m), lathe([[1.8, 4.6], [1.72, 5.2], [1.15, 6.0], [1.05, 6.15]], m), lathe([[1.1, 6.1], [1.08, 6.9], [.9, 7.15], [0, 7.2]], m)); return pick(g, 25); },
  muddler() { const m = lit({ color: '#9a6234', gloss: .35, bump: .4 }); return pick(lathe([[0, 0], [.62, .02], [.68, .2], [.62, 1.1], [.36, 1.9], [.3, 6], [.42, 7.6], [.38, 8.2], [0, 8.3]], m, 32), 9); },
  spoon() { const g = new T.Group(), m = metalMat('#f4f0e8'), b = new T.Mesh(new T.SphereGeometry(.7, 26, 14, 0, TAU, PI * .52, PI * .48), m); b.scale.set(1, .42, .72); g.add(b); const h = new T.Mesh(new T.CylinderGeometry(.06, .06, 8, 10), m); h.position.set(4.4, 1.3, 0); h.rotation.z = -PI / 2 + .33; g.add(h); return pick(g, 23); }
};
export { v3c, tex };
