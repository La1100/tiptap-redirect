// TipTap – hero: polje tisuća točaka, zlatni val bira, jedna točka se zaključa.
import * as THREE from "./three.module.min.js";

const hero = document.querySelector(".hero");
const canvas = hero.querySelector("canvas");
const lockEl = hero.querySelector(".lock");
const thread = hero.querySelector(".thread path");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const narrow = innerWidth < 760;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
const PR = Math.min(devicePixelRatio || 1, 2);
renderer.setPixelRatio(PR);
renderer.setClearColor(0x0A0907, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 300);

// ---------- polje ----------
const SP = narrow ? 0.5 : 0.52, XR = narrow ? 26 : 46;
const pos = [], rnd = [], sel = [];
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let z = -64; z <= 10; z += SP) for (let x = -XR; x <= XR; x += SP) {
  const px = x + (rand() - .5) * .24, pz = z + (rand() - .5) * .24;
  if (Math.hypot(px, pz) < .3) continue;
  pos.push(px, 0, pz); rnd.push(rand());
  const near = Math.abs(px) < 11 && pz > -30 && pz < 4.5 && Math.hypot(px, pz) > 1.1;
  sel.push(near && rand() < (narrow ? 0.016 : 0.012) ? 1 : 0);
}
pos.push(0, 0, 0); rnd.push(.5); sel.push(2);                // odabrana točka
const g = new THREE.BufferGeometry();
g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
g.setAttribute("aRand", new THREE.Float32BufferAttribute(rnd, 1));
g.setAttribute("aSel", new THREE.Float32BufferAttribute(sel, 1));

const U = {
  uTime: { value: 0 }, uScan: { value: -60 }, uFocus: { value: 30 }, uAp: { value: .05 }, uScale: { value: 1000 }, uPR: { value: PR },
  uIntro: { value: 0 }, uLock: { value: 0 }, uPointer: { value: new THREE.Vector3(0, 0, -999) }, uPOn: { value: 0 },
  uRip: { value: new THREE.Vector4(0, 0, -99, 0) }, uScanOn: { value: 1 },
};
const COMMON = `
uniform float uTime,uScan,uFocus,uAp,uScale,uPR,uIntro,uLock,uPOn,uScanOn; uniform vec3 uPointer; uniform vec4 uRip;
varying vec3 vCol; varying float vA, vR, vSz;
const vec3 IV=vec3(.925,.898,.835), GD=vec3(.831,.686,.353), MU=vec3(.50,.45,.37), HOT=vec3(1.,.94,.82);
void outPoint(vec3 p, vec3 c, float I, float sz, float haloPx){
  vec4 mv=modelViewMatrix*vec4(p,1.); float z=max(-mv.z,.05);
  float rf=max(sz*uScale/z,.75*uPR);
  float coc=uAp*uScale*abs(1./z-1./uFocus);
  float r=min(sqrt(rf*rf+coc*coc),48.*uPR);
  float e=max(rf*rf/(r*r),.016);
  vCol=c; vA=I*e*smoothstep(58.,20.,z)*uIntro; vR=r; vSz=r+haloPx;
  gl_PointSize=2.*vSz; gl_Position=projectionMatrix*mv;
}`;
const FRAG = `
varying vec3 vCol; varying float vA, vR, vSz;
void main(){
  float d=length(gl_PointCoord-.5)*2.*vSz;
  float disc=clamp(vR+.5-d,0.,1.); if(vR>3.) disc*=.8+.2*pow(d/vR,2.);
  float halo=exp(-pow(d/max(vR*2.4,3.),2.))*.22;
  float a=(disc+halo)*vA; if(a<.003) discard;
  gl_FragColor=vec4(vCol*a,1.);
}`;
const blend = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false, transparent: true };

const fieldMat = new THREE.ShaderMaterial({ uniforms: U, ...blend, fragmentShader: FRAG, vertexShader: COMMON + `
attribute float aRand, aSel;
void main(){
  vec3 p=position; float dz=uScan-p.z;
  float passed=smoothstep(0.,1.4,dz), flare=exp(-pow((p.z-uScan)/.75,2.))*uScanOn;
  float s=step(.5,aSel)*step(aSel,1.5);
  float rise=s*smoothstep(0.,1.,(dz-.8)/7.);
  p.y+=rise*(.3+aRand*1.3)+.05*sin(uTime*1.2+aRand*40.)*rise;
  float pd=length(p.xz-uPointer.xz), infl=uPOn*exp(-pd*pd/1.6);
  float rt=uTime-uRip.z, rip=uRip.w*exp(-pow((length(p.xz-uRip.xy)-rt*7.)/.7,2.))*exp(-rt*.8)*step(0.,rt);
  p.y+=infl*.3+rip*.22;
  float b=.5+.5*fract(sin(aRand*917.3)*43758.5), tw=.86+.14*sin(uTime*1.6+aRand*60.);
  vec3 c=mix(IV,MU,passed*(1.-s)); c=mix(c,GD,passed*s);
  float I=b*tw*mix(1.,.34,passed*(1.-s))*mix(1.,2.6,passed*s);
  float k=clamp(flare*1.4+infl*.9+rip*1.3,0.,1.); c=mix(c,GD,k); I+=flare*2.2+infl*1.0+rip*1.5;
  float sz=.026*(1.+.45*rise);
  if(aSel>1.5){ float pl=.5+.5*sin(uTime*6.2832*.9); c=mix(IV,HOT,step(.5,passed)); I=1.6+1.6*passed+.8*uLock*pl; sz=.02+.006*passed; }
  outPoint(p,c,I*1.05,sz,2.*uPR);
}` });
scene.add(new THREE.Points(g, fieldMat));

// val: zlatna crta po tlu + zavjesa svjetla iznad nje
const fx = [], fy = [], fr = [];
for (let i = 0; i < 2400; i++) { fx.push((i / 2400 - .5) * XR * 2); fy.push(0); fr.push(rand()); }
for (let i = 0; i < 3600; i++) { fx.push((rand() - .5) * XR * 2); fy.push(rand() ** 2); fr.push(rand()); }
const g2 = new THREE.BufferGeometry();
g2.setAttribute("position", new THREE.Float32BufferAttribute(new Array(fx.length * 3).fill(0), 3));
g2.setAttribute("aX", new THREE.Float32BufferAttribute(fx, 1)); g2.setAttribute("aY", new THREE.Float32BufferAttribute(fy, 1)); g2.setAttribute("aRand", new THREE.Float32BufferAttribute(fr, 1));
const scanMat = new THREE.ShaderMaterial({ uniforms: U, ...blend, fragmentShader: FRAG, vertexShader: COMMON + `
attribute float aX, aY, aRand;
void main(){
  float line=step(aY,.0001);
  vec3 p=vec3(aX, aY*2.2+.005, uScan+(aRand-.5)*.08*(1.-line));
  float I=line>.5 ? 2.4 : 1.0*exp(-aY*2.2/.6)*(.65+.35*sin(uTime*9.+aRand*40.));
  outPoint(p, GD, I*uScanOn, line>.5?.012:.016, 2.*uPR);
}` });
const scanPts = new THREE.Points(g2, scanMat); scanPts.frustumCulled = false; scene.add(scanPts);

// ---------- kamera i raspored ----------
const chosen = new THREE.Vector3();
function layout() {
  const w = hero.clientWidth, h = hero.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // točka gore-desno na mobitelu, desno od teksta na računalu
  const fx_ = w < 760 ? .62 : .66, fy_ = w < 760 ? .40 : .44;
  camera.updateProjectionMatrix();
  U.uScale.value = renderer.domElement.height * camera.projectionMatrix.elements[5] / 2;
  layout.fx = fx_; layout.fy = fy_; layout.w = w; layout.h = h;
}
const eye0 = new THREE.Vector3(.6, 1.35, 9.8);
function aim(t, px, py) {
  // kamera gleda tako da odabrana točka sjedne na (fx, fy) zaslona
  const drift = reduce ? 0 : Math.min(t, 60);
  camera.position.set(eye0.x + px * .5 + Math.sin(drift * .05) * .3, eye0.y + py * .25, eye0.z - Math.min(t, 5) * .06);
  const ndcX = layout.fx * 2 - 1, ndcY = -(layout.fy * 2 - 1);
  const fov = camera.fov * Math.PI / 180, th = Math.tan(fov / 2);
  // smjer prema točki u prostoru kamere
  const dirCam = new THREE.Vector3(ndcX * th * camera.aspect, ndcY * th, -1).normalize();
  const toP = chosen.clone().sub(camera.position).normalize();
  // izgradi rotaciju koja dirCam preslikava u toP, uz vodoravan horizont
  const yaw = Math.atan2(toP.x, -toP.z) - Math.atan2(dirCam.x, -dirCam.z);
  const pitch = Math.asin(toP.y) - Math.asin(dirCam.y);
  camera.rotation.set(0, 0, 0); camera.rotation.order = "YXZ";
  camera.rotation.y = -yaw; camera.rotation.x = pitch;
  camera.updateMatrixWorld();
}

// ---------- dodir i miš ----------
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
let pOn = 0, pTarget = 0, par = { x: 0, y: 0, tx: 0, ty: 0 };
function toWorld(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height * 2 - 1)), camera);
  return ray.ray.intersectPlane(plane, hit) ? hit.clone() : null;
}
hero.addEventListener("pointermove", e => {
  const p = toWorld(e.clientX, e.clientY); if (p) { U.uPointer.value.copy(p); pTarget = 1; }
  par.tx = (e.clientX / innerWidth - .5); par.ty = (e.clientY / innerHeight - .5);
});
hero.addEventListener("pointerleave", () => { pTarget = 0; });
hero.addEventListener("pointerdown", e => {
  if (e.target.closest("a,button")) return;
  const p = toWorld(e.clientX, e.clientY); if (p) U.uRip.value.set(p.x, p.z, U.uTime.value, 1);
});

// ---------- vremenska crta ----------
const T_SCAN = .5, V = 15, T_LOCK = T_SCAN + 44 / V + .55;
let t0 = performance.now(), locked = false, lineLen = 0;
function frame(now) {
  const t = reduce ? 30 : (now - t0) / 1000;
  U.uTime.value = t;
  U.uIntro.value = reduce ? 1 : Math.min(1, t / .9);
  const scan = -44 + V * (t - T_SCAN); U.uScan.value = reduce ? 60 : scan;
  U.uScanOn.value = reduce ? 0 : Math.max(0, Math.min(1, (14 - scan) / 4)) * Math.min(1, (t - T_SCAN) / .3 + 1);
  par.x += (par.tx - par.x) * .04; par.y += (par.ty - par.y) * .04;
  aim(t, par.x, par.y);
  const front = Math.max(2, camera.position.z - scan), toC = camera.position.distanceTo(chosen);
  const k = Math.min(1, Math.max(0, (t - (T_SCAN + 40 / V)) / 1.0));
  U.uFocus.value = reduce ? toC : front * (1 - k) + toC * k;
  pOn += (pTarget - pOn) * .06; U.uPOn.value = pOn;
  if (!reduce && t > T_LOCK + 6 && Math.floor((t - T_LOCK) / 7) !== frame.last) {      // tihi puls iz odabrane točke
    frame.last = Math.floor((t - T_LOCK) / 7); U.uRip.value.set(0, 0, t, .45);
  }
  U.uLock.value = Math.min(1, Math.max(0, (t - T_LOCK) / .6));
  // nišan i crta prate točku na zaslonu
  const v = chosen.clone(); v.y = .0; const s = v.project(camera);
  const x = (s.x + 1) / 2 * layout.w, y = (1 - s.y) / 2 * layout.h;
  lockEl.style.transform = `translate(${x}px,${y}px)`;
  if (!locked && (t > T_LOCK || reduce)) { locked = true; lockEl.classList.add("on"); }
  const d = `M${x.toFixed(1)} ${y.toFixed(1)} C ${(x + (layout.w - x) * .4).toFixed(1)} ${(y - 18).toFixed(1)}, ${(x + (layout.w - x) * .7).toFixed(1)} ${(y - 46).toFixed(1)}, ${layout.w + 4} ${(y - 64).toFixed(1)}`;
  thread.setAttribute("d", d);
  if (!lineLen) { lineLen = thread.getTotalLength() + 40; thread.style.strokeDasharray = lineLen; }
  const lp = reduce ? 1 : Math.min(1, Math.max(0, (t - T_LOCK - .5) / 1.1));
  thread.style.strokeDashoffset = (lineLen * (1 - (1 - (1 - lp) ** 3))).toFixed(1);
  renderer.render(scene, camera);
  if (!reduce) requestAnimationFrame(frame);
}
addEventListener("resize", () => { layout(); lineLen = 0; });
layout(); requestAnimationFrame(frame);
window.__hero = { setTime: s => { t0 = performance.now() - s * 1000; } };

// zrno filma (mala tekstura šuma)
const gc = document.createElement("canvas"); gc.width = gc.height = 160; const gx = gc.getContext("2d"), id = gx.createImageData(160, 160);
for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
gx.putImageData(id, 0, 0); hero.querySelector(".grain").style.background = `url(${gc.toDataURL()})`;
