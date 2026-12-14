// TipTap – naslovna: Selekcija (platno), Jedan sustav (3D), Odabrani radovi, Diljem svijeta (3D planet), obrazac.
import * as THREE from "./three.module.min.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PR = Math.min(devicePixelRatio || 1, 2);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => 1 - (1 - clamp(x)) ** 3;
const inout = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
const LANG = document.documentElement.lang;

// ---------- pojavljivanje teksta ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
document.querySelectorAll("[data-reveal]").forEach(el => io.observe(el));

// ---------- zajednički shader za točke ----------
const POINT_FRAG = `
varying vec3 vCol; varying float vA, vR, vSz;
void main(){
  float d=length(gl_PointCoord-.5)*2.*vSz;
  float disc=clamp(vR+.5-d,0.,1.);
  float halo=exp(-pow(d/max(vR*2.4,3.),2.))*.25;
  float a=(disc+halo)*vA; if(a<.003) discard;
  gl_FragColor=vec4(vCol*a,1.);
}`;
const ADD = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false, transparent: true };
const GOLD = new THREE.Color(0xD4AF5A);
function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  r.setPixelRatio(PR); r.setClearColor(0x0A0907, 1); return r;
}
function fit(renderer, camera, el) {
  const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); return [w, h];
}

// ======================= SELEKCIJA (2D platno vođeno skrolanjem) =======================
(() => {
  const sec = document.getElementById("selekcija"); if (!sec) return;
  const cv = sec.querySelector("canvas"), ctx = cv.getContext("2d"), lines = sec.querySelectorAll("[data-at]");
  let W = 0, H = 0, dots = [], chosen = null;
  function build() {
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * PR; cv.height = H * PR;
    const step = W < 700 ? 22 : 26; dots = []; let s = 11;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let y = step; y < H - step / 2; y += step) for (let x = step / 2; x < W; x += step) dots.push({ x: x + (rnd() - .5) * 4, y: y + (rnd() - .5) * 4, sel: rnd() < .035, b: .5 + rnd() * .5, ph: rnd() * 6.28 });
    let best = 1e9; for (const d of dots) { const k = Math.hypot(d.x - W * .62, d.y - H * .36); if (k < best) { best = k; chosen = d; } }
    chosen.sel = true;
  }
  function draw() {
    const p = reduce ? 1 : progress(sec), t = performance.now() / 1000;
    ctx.setTransform(PR, 0, 0, PR, 0, 0); ctx.clearRect(0, 0, W, H);
    const sx = -60 + (W + 120) * inout((p - .12) / .5);              // zlatni val ide slijeva nadesno
    for (const d of dots) {
      const passed = clamp((sx - d.x) / 40), fl = Math.exp(-(((d.x - sx) / 22) ** 2)) * (p > .1 && p < .64);
      let a = d.b * (.55 + .1 * Math.sin(t * 1.5 + d.ph)), r = 1.4, col = "236,229,213";
      if (d.sel) { a *= 1 + 1.6 * passed; r = 1.4 + 1.3 * passed; if (passed > .5) col = "212,175,90"; }
      else a *= 1 - .78 * passed;
      a += fl * 1.2; if (fl > .3) col = "212,175,90";
      ctx.beginPath(); ctx.arc(d.x, d.y, r + fl * 1.2, 0, 6.283); ctx.fillStyle = `rgba(${col},${clamp(a)})`; ctx.fill();
      if (d.sel && passed > .5) { ctx.beginPath(); ctx.arc(d.x, d.y, 9, 0, 6.283); ctx.fillStyle = `rgba(212,175,90,${.08 * passed})`; ctx.fill(); }
    }
    if (p > .1 && p < .64) { const g = ctx.createLinearGradient(sx - 50, 0, sx + 50, 0); g.addColorStop(0, "rgba(212,175,90,0)"); g.addColorStop(.5, "rgba(244,225,170,.55)"); g.addColorStop(1, "rgba(212,175,90,0)"); ctx.fillStyle = g; ctx.fillRect(sx - 50, 0, 100, H); }
    const lk = ease((p - .66) / .12);
    if (lk > 0 && chosen) {
      ctx.strokeStyle = `rgba(212,175,90,${.9 * lk})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(chosen.x, chosen.y, 22, -Math.PI / 2, -Math.PI / 2 + 6.283 * lk); ctx.stroke();
      const g = ctx.createRadialGradient(chosen.x, chosen.y, 0, chosen.x, chosen.y, 80); g.addColorStop(0, `rgba(255,236,190,${.5 * lk})`); g.addColorStop(1, "rgba(212,175,90,0)");
      ctx.fillStyle = g; ctx.fillRect(chosen.x - 80, chosen.y - 80, 160, 160);
    }
    lines.forEach(l => l.classList.toggle("on", p >= +l.dataset.at || reduce));
  }
  let raf = 0; const req = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
  addEventListener("scroll", req, { passive: true }); addEventListener("resize", () => { build(); req(); });
  build(); draw();
  if (!reduce) setInterval(() => { const r = sec.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) req(); }, 60);
})();

// ======================= JEDAN SUSTAV (3D, sklapa se dok skrolaš) =======================
const scenes = [];
(() => {
  const sec = document.getElementById("sustav"); if (!sec) return;
  const stage = sec.querySelector(".stage"), canvas = sec.querySelector("canvas"), items = [...sec.querySelectorAll(".caps button")];
  const renderer = makeRenderer(canvas), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  const group = new THREE.Group(); scene.add(group);
  const RINGS = [[1.05, 18, 0], [1.45, -24, 30], [1.9, 10, -36], [2.35, 34, 64], [2.8, -8, 110]];
  const U = { uT: { value: 0 }, uE: { value: 0 }, uActive: { value: -1 }, uScale: { value: 800 }, uPR: { value: PR } };
  const basis = RINGS.map(([r, ax, az]) => {
    const m = new THREE.Matrix4().makeRotationZ(THREE.MathUtils.degToRad(az)).multiply(new THREE.Matrix4().makeRotationX(THREE.MathUtils.degToRad(ax)));
    return [new THREE.Vector3(1, 0, 0).applyMatrix4(m), new THREE.Vector3(0, 0, 1).applyMatrix4(m)];
  });
  U.uU = { value: basis.map(b => b[0]) }; U.uV = { value: basis.map(b => b[1]) }; U.uR = { value: RINGS.map(r => r[0]) };
  // čestice: prstenovi + jezgra; svaka ima početni položaj u oblaku i cilj u sustavu
  const start = [], ang = [], ring = [], del = [], rnd = [];
  let s = 3; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const sph = () => { let x, y, z; do { x = R() * 2 - 1; y = R() * 2 - 1; z = R() * 2 - 1; } while (x * x + y * y + z * z > 1); const k = 4 + R() * 7; return [x * k, y * k * .7, z * k]; };
  RINGS.forEach((_, k) => { for (let i = 0; i < 620; i++) { start.push(...sph()); ang.push(i / 620 * 6.2832); ring.push(k); del.push(R() * .5 + k * .08); rnd.push(R()); } });
  for (let i = 0; i < 520; i++) { start.push(...sph()); const y = 1 - 2 * (i + .5) / 520, th = Math.PI * (1 + Math.sqrt(5)) * i; ang.push(th); rnd.push(y); ring.push(-1); del.push(R() * .3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(start, 3));
  g.setAttribute("aAng", new THREE.Float32BufferAttribute(ang, 1)); g.setAttribute("aRing", new THREE.Float32BufferAttribute(ring, 1));
  g.setAttribute("aDel", new THREE.Float32BufferAttribute(del, 1)); g.setAttribute("aRnd", new THREE.Float32BufferAttribute(rnd, 1));
  const mat = new THREE.ShaderMaterial({ uniforms: U, ...ADD, fragmentShader: POINT_FRAG, vertexShader: `
uniform float uT,uE,uActive,uScale,uPR; uniform vec3 uU[5], uV[5]; uniform float uR[5];
attribute float aAng,aRing,aDel,aRnd; varying vec3 vCol; varying float vA,vR,vSz;
void main(){
  vec3 tgt; float act=0.;
  if(aRing<-.5){ float y=aRnd, rr=sqrt(1.-y*y); tgt=vec3(cos(aAng)*rr,y,sin(aAng)*rr)*.34; }
  else { int k=int(aRing+.5); float a=aAng+uT*(.16+.05*aRing)*(mod(aRing,2.)<.5?1.:-1.); tgt=uR[k]*(cos(a)*uU[k]+sin(a)*uV[k]); act=step(abs(uActive-aRing),.1); }
  float k=smoothstep(0.,1.,clamp((uE*1.7-aDel)/.75,0.,1.));
  float sw=(1.-k)*(1.-k)*3.; vec3 p0=position; vec3 p=mix(vec3(p0.x*cos(sw)-p0.z*sin(sw),p0.y,p0.x*sin(sw)+p0.z*cos(sw)),tgt,k);
  vec4 mv=modelViewMatrix*vec4(p,1.); float z=-mv.z;
  vec3 GD=vec3(.831,.686,.353), IV=vec3(.925,.898,.835), HOT=vec3(1.,.94,.82);
  vCol=mix(IV,GD,k); if(aRing<-.5) vCol=mix(IV,HOT,k); if(act>.5) vCol=mix(GD,HOT,.6);
  float I=(.35+.65*k)*(aRing<-.5?.42:.3)*(1.+act*.9);
  vR=max(.0085*uScale/z,.75*uPR)*(1.+act*.15); vA=I; vSz=vR+2.*uPR;
  gl_PointSize=2.*vSz; gl_Position=projectionMatrix*mv;
}` });
  group.add(new THREE.Points(g, mat));
  // tanke linije prstenova i geodetska kugla
  const lineMats = RINGS.map(([r], k) => {
    const pts = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * 6.2832; pts.push(basis[k][0].clone().multiplyScalar(r * Math.cos(a)).add(basis[k][1].clone().multiplyScalar(r * Math.sin(a)))); }
    const m = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m)); return m;
  });
  const ico = new THREE.IcosahedronGeometry(.62, 2), shellMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const shell = new THREE.LineSegments(new THREE.WireframeGeometry(ico), shellMat); group.add(shell);
  group.rotation.x = .32;
  let active = -1, tilt = { x: 0, y: 0 }, auto = true, autoT = 0;
  const setActive = i => { active = i; items.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i); }); };
  items.forEach((b, i) => b.addEventListener("click", () => { auto = false; setActive(active === i ? -1 : i); }));
  stage.addEventListener("pointermove", e => { const r = stage.getBoundingClientRect(); tilt.x = (e.clientX - r.left) / r.width - .5; tilt.y = (e.clientY - r.top) / r.height - .5; });
  function layout() {
    const [w, h] = fit(renderer, camera, canvas);
    const wide = w > 900; const hf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const d = wide ? Math.max(3.4 / hf, 3.4 / (hf * camera.aspect) * .5) : 3.15 / (hf * camera.aspect);
    camera.position.set(0, 0, d); camera.lookAt(0, 0, 0);
    camera.setViewOffset(w, h, wide ? -w * .22 : 0, wide ? 0 : h * .23, w, h);
    U.uScale.value = renderer.domElement.height * camera.projectionMatrix.elements[5] / 2;
  }
  layout(); addEventListener("resize", layout);
  scenes.push({ el: sec, frame(t) {
    const p = reduce ? 1 : progress(sec), e = inout(p / .55);
    U.uT.value = t; U.uE.value = e;
    if (auto && e > .99 && !reduce) { autoT += 1 / 60; const i = Math.floor(autoT / 2.6) % items.length; if (i !== active) setActive(i); }
    U.uActive.value = active;
    lineMats.forEach((m, k) => m.opacity = (.16 + (k === active ? .5 : 0)) * ease((e - .7) / .3));
    shellMat.opacity = .16 * ease((e - .55) / .3);
    shell.rotation.y = t * .1; shell.rotation.x = t * .05;
    group.rotation.y = t * .06 + tilt.x * .5; group.rotation.x = .32 + tilt.y * .3;
    renderer.render(scene, camera);
  } });
})();

// ======================= DILJEM SVIJETA (planet od točaka) =======================
(() => {
  const sec = document.getElementById("svijet"); if (!sec) return;
  const canvas = sec.querySelector("canvas"), mark = sec.querySelector(".mark");
  const renderer = makeRenderer(canvas), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const globe = new THREE.Group(); scene.add(globe); globe.rotation.x = .38;
  const ll = (la, lo, r = 1) => { la *= Math.PI / 180; lo *= Math.PI / 180; return new THREE.Vector3(Math.cos(la) * Math.sin(lo) * r, Math.sin(la) * r, Math.cos(la) * Math.cos(lo) * r); };
  const U = { uScale: { value: 800 }, uPR: { value: PR }, uCam: { value: new THREE.Vector3() }, uT: { value: 0 } };
  const pmat = new THREE.ShaderMaterial({ uniforms: U, ...ADD, fragmentShader: POINT_FRAG, vertexShader: `
uniform float uScale,uPR,uT; uniform vec3 uCam; varying vec3 vCol; varying float vA,vR,vSz;
void main(){
  vec4 wp=modelMatrix*vec4(position,1.); vec3 n=normalize(wp.xyz); float f=dot(n,normalize(uCam-wp.xyz));
  vec4 mv=viewMatrix*wp; float z=-mv.z;
  vCol=mix(vec3(.80,.70,.50),vec3(.92,.84,.62),clamp(f,0.,1.));
  vA=f>0.? .08+.5*pow(f,.9) : .025; vR=max(.0078*uScale/z,.7*uPR); vSz=vR+2.*uPR;
  gl_PointSize=2.*vSz; gl_Position=projectionMatrix*mv;
}` });
  const OS = [45.55, 18.69];
  const CITIES = [[51.51, -.13], [59.33, 18.07], [41.01, 28.98], [25.2, 55.27], [40.42, -3.7], [-33.92, 18.42], [40.71, -74.01], [-23.55, -46.63], [19.08, 72.88], [1.35, 103.82], [48.86, 2.35], [35.68, 139.69]];
  let arcs = [];
  fetch(new URL("land.json", import.meta.url)).then(r => r.json()).then(a => {
    const pos = [];
    for (let i = 0; i < a.length; i += 2) { const v = ll(a[i] / 100, a[i + 1] / 100); pos.push(v.x, v.y, v.z); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    globe.add(new THREE.Points(g, pmat));
  });
  // lukovi iz Osijeka
  const o = ll(...OS);
  CITIES.forEach((c, i) => {
    const b = ll(...c), om = o.angleTo(b), pts = [];
    for (let k = 0; k <= 96; k++) { const u = k / 96; const v = new THREE.Vector3().copy(o).multiplyScalar(Math.sin((1 - u) * om)).add(b.clone().multiplyScalar(Math.sin(u * om))).divideScalar(Math.sin(om)); pts.push(v.multiplyScalar(1 + (.04 + .22 * om / Math.PI) * Math.sin(Math.PI * u))); }
    const geo = new THREE.BufferGeometry().setFromPoints(pts); geo.setDrawRange(0, 0);
    const m = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false });
    const line = new THREE.Line(geo, m); globe.add(line);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFFF0D0 })); globe.add(head);
    arcs.push({ pts, geo, head, t0: .3 + i * .16 });
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(.998, 64, 48), new THREE.MeshBasicMaterial({ color: 0x0A0907 })); globe.add(core);   // skriva stražnje lukove
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.16, 64, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    vertexShader: `varying vec3 vN; void main(){ vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vN; void main(){ float f=pow(clamp(1.-abs(vN.z)*1.05,0.,1.),3.); gl_FragColor=vec4(vec3(.83,.69,.35)*f*.32,1.); }` }));
  scene.add(halo);
  let rotY = -0.35, vel = 0, drag = null, seen = null;
  canvas.addEventListener("pointerdown", e => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => { if (drag !== null) { const dx = e.clientX - drag; drag = e.clientX; vel = dx * .005; rotY += vel; } });
  const up = () => { drag = null; }; canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  let W = 0, H = 0;
  function layout() { [W, H] = fit(renderer, camera, canvas); const wide = W > 900, hf = Math.tan(THREE.MathUtils.degToRad(15)); camera.position.set(0, 0, wide ? 1.62 / hf : Math.max(1.3 / hf, 1.3 / (hf * camera.aspect))); camera.lookAt(0, 0, 0); camera.setViewOffset(W, H, wide ? -W * .27 : 0, wide ? 0 : -H * .12, W, H); U.uScale.value = renderer.domElement.height * camera.projectionMatrix.elements[5] / 2; }
  layout(); addEventListener("resize", layout);
  scenes.push({ el: sec, frame(t) {
    if (seen === null) seen = t;
    const lt = reduce ? 99 : t - seen;
    if (drag === null) { vel *= .95; rotY += vel + (reduce ? 0 : .0012); }
    globe.rotation.y = rotY; globe.updateMatrixWorld();
    U.uCam.value.copy(camera.position); U.uT.value = t;
    arcs.forEach(a => {
      const k = inout((lt - a.t0) / 1.1), n = Math.round(k * 96);
      a.geo.setDrawRange(0, n + 1);
      const ph = k < 1 ? k : ((lt - a.t0 - 1.1) * .35) % 1; const p = a.pts[Math.min(96, Math.round(ph * 96))];
      a.head.position.copy(p); a.head.visible = k > 0;
    });
    const os = ll(...OS).applyMatrix4(globe.matrixWorld), sp = os.clone().project(camera);
    const facing = os.clone().normalize().dot(camera.position.clone().sub(os).normalize()) > .05;
    mark.style.transform = `translate(${(sp.x + 1) / 2 * W}px,${(1 - sp.y) / 2 * H}px)`; mark.style.opacity = facing ? 1 : 0;
    renderer.render(scene, camera);
  } });
})();

// ---------- jedna petlja; crta samo vidljive scene ----------
const vis = new Map(); const vio = new IntersectionObserver(es => es.forEach(e => vis.set(e.target, e.isIntersecting)), { rootMargin: "120px" });
scenes.forEach(s => vio.observe(s.el));
const t0 = performance.now();
function loop(now) { const t = (now - t0) / 1000; scenes.forEach(s => { if (vis.get(s.el)) s.frame(t); }); if (!reduce) requestAnimationFrame(loop); }
if (reduce) setTimeout(() => scenes.forEach(s => s.frame(99)), 50); else requestAnimationFrame(loop);

// ======================= ODABRANI RADOVI (male interaktivne scene) =======================
const T = {
  hr: { table: "Stol", booth: "Separe", ppl: "osoba", ok: "potvrđeno", eta: "Vozač stiže za 3 min", booked: "Termin je tvoj",
        steps: ["Led", "Votka 15 ml", "Gin 15 ml", "Bijeli rum 15 ml", "Tekila 15 ml", "Triple sec 15 ml", "Limunov sok 25 ml", "Šećerni sirup 30 ml", "Cola do vrha", "Kriška limuna"],
        labels: ["Votka", "Gin", "Rum", "Tekila", "Triple sec", "Limun", "Sirup", "Cola"], done: "Gotovo. Živjeli!", abv: "jačina", ingr: "sastojaka", approx: "okvirno",
        drv: "Marko · Škoda Octavia · ★ 4,9", r1: "Vožnja završena", r2: "Kako je vozio Marko?", r3: "Ocjena ide vlasniku, za svakog vozača posebno.", thanks: "Hvala! Ocjena je stigla vlasniku.",
        acc: "Ivan je prihvatio pozivnicu · +1 bonus", stampDone: "Sljedeće šišanje je na nama" },
  en: { table: "Table", booth: "Booth", ppl: "guests", ok: "confirmed", eta: "Driver arrives in 3 min", booked: "The slot is yours",
        steps: ["Ice", "Vodka 15 ml", "Gin 15 ml", "White rum 15 ml", "Tequila 15 ml", "Triple sec 15 ml", "Lemon juice 25 ml", "Sugar syrup 30 ml", "Top with cola", "Lemon wedge"],
        labels: ["Vodka", "Gin", "Rum", "Tequila", "Triple sec", "Lemon", "Syrup", "Cola"], done: "Done. Cheers!", abv: "strength", ingr: "ingredients", approx: "approx.",
        drv: "Marko · Škoda Octavia · ★ 4.9", r1: "Ride complete", r2: "How was Marko’s driving?", r3: "Owners see ratings for every driver.", thanks: "Thank you! The owner has your rating.",
        acc: "Ivan accepted the invite · +1 bonus", stampDone: "Your next cut is on us" },
}[LANG === "en" ? "en" : "hr"];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const tween = (ms, fn) => new Promise(res => { const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / ms); fn(k); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
const ez = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;

// Long Island Iced Tea: šanker ga napravi pred gostom
async function liit(scr) {
  const run = scr._run = (scr._run || 0) + 1, alive = () => scr._run === run;
  const q = s => scr.querySelector(s), liq = q(".liq"), cubes = [...scr.querySelectorAll(".cube")], btl = q(".btl"), bl = q(".bl"), st = q(".stream"), lt2 = q(".lt2"), garn = q(".garn"), stats = q(".stats");
  let level = 0, vol = 0, col = [0, 0, 0];
  const pose = (x, y, a) => btl.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`);
  const paint = () => { const a = Math.min(.9, .22 + vol / 260); const c = col.map(v => Math.round(v / Math.max(vol, 1))); liq.style.fill = `rgba(${c},${a})`; liq.setAttribute("y", 524 - level); liq.setAttribute("height", level); };
  // početno stanje
  level = 0; vol = 0; col = [0, 0, 0]; paint(); stats.classList.remove("on"); garn.setAttribute("opacity", 0); st.style.opacity = 0;
  cubes.forEach(c => c.style.transform = "translateY(-460px)"); pose(420, 150, 0); btl.style.opacity = 1; lt2.textContent = "";
  await sleep(250); if (!alive()) return;
  lt2.textContent = T.steps[0];
  await Promise.all(cubes.map((c, i) => sleep(i * 90).then(() => tween(520, k => c.style.transform = `translateY(${(-460 * (1 - k * k)).toFixed(1)}px)`))));
  if (!alive()) return;
  await tween(450, k => { const e = ez(k); pose(420 - 264 * e, 150 + 84 * e, -143 * e); });
  const SP = [[235, 238, 240], [232, 240, 236], [238, 236, 230], [232, 214, 160], [240, 190, 110], [243, 229, 140], [246, 240, 222], [70, 32, 14]];
  const ML = [15, 15, 15, 15, 15, 25, 30, 100];
  for (let i = 0; i < 8; i++) {
    if (!alive()) return;
    lt2.textContent = T.steps[i + 1]; bl.textContent = T.labels[i]; bl.style.fontSize = T.labels[i].length > 6 ? "7px" : "9px";
    st.style.stroke = `rgb(${SP[i]})`; st.style.opacity = 1;
    const dl = ML[i] * .95, v0 = vol, l0 = level;
    await tween(i === 7 ? 1100 : 480, k => { level = l0 + dl * k; vol = v0 + ML[i] * k; col = col.map((c, j) => c + SP[i][j] * ML[i] * (k - (col._k || 0))); col._k = k; st.setAttribute("y2", 524 - level); paint(); });
    col._k = 0; st.style.opacity = 0; await sleep(90);
  }
  if (!alive()) return;
  await tween(420, k => { const e = ez(k); pose(156 + 264 * e, 234 - 84 * e, -143 * (1 - e)); });
  lt2.textContent = T.steps[9];
  await tween(500, k => { garn.setAttribute("opacity", k); garn.setAttribute("transform", `translate(0 ${(-14 * (1 - k)).toFixed(1)})`); });
  if (!alive()) return;
  lt2.textContent = T.done;
  stats.innerHTML = `<div><b>≈ 13 %</b><span>${T.abv}</span><i class="meter" style="--v:33%"></i></div><div><b>≈ 300</b><span>kcal</span></div><div><b>9</b><span>${T.ingr}</span></div>`;
  stats.classList.add("on");
}

function count(scr) {
  scr.querySelectorAll("[data-to]").forEach(b => { const to = +b.dataset.to; tween(1300, k => b.textContent = Math.round(to * ez(k))); });
}

document.querySelectorAll("[data-work]").forEach(card => {
  const k = card.dataset.work, scr = card.querySelector(".screen");
  if (k === "club") {
    const info = scr.querySelector(".info");
    scr.querySelectorAll(".tb").forEach(c => c.addEventListener("click", () => {
      if (c.classList.contains("taken")) return;
      scr.querySelectorAll(".tb.sel").forEach(x => x.classList.remove("sel")); c.classList.add("sel");
      info.textContent = `${c.classList.contains("vip") ? T.booth : T.table} ${c.dataset.t} · ${c.dataset.n} ${T.ppl} · ${T.ok}`;
    }));
  } else if (k === "plate") {
    scr.addEventListener("click", () => { scr.classList.toggle("open"); if (scr.classList.contains("open")) count(scr); });
  } else if (k === "drink") {
    scr.addEventListener("click", () => liit(scr));
  } else if (k === "taxi") {
    const btn = scr.querySelector("button"), drv = scr.querySelector(".drv"), stars = [...scr.querySelectorAll(".stars i")], r3 = scr.querySelector(".r3");
    scr.querySelector(".r1").textContent = T.r1; scr.querySelector(".r2").textContent = T.r2; r3.textContent = T.r3;
    const rate = n => { stars.forEach((s, i) => s.classList.toggle("on", i < n)); r3.textContent = T.thanks; };
    stars.forEach((s, i) => s.addEventListener("click", e => { e.stopPropagation(); scr.dataset.rated = 1; rate(i + 1); }));
    btn.addEventListener("click", e => {
      e.stopPropagation(); if (scr.classList.contains("go")) return;
      scr.classList.add("go"); btn.textContent = T.eta; drv.textContent = T.drv;
      setTimeout(() => { scr.classList.add("done"); if (card.dataset.auto && !scr.dataset.rated) stars.forEach((s, i) => setTimeout(() => { if (!scr.dataset.rated) s.classList.add("on"); if (i === 4 && !scr.dataset.rated) r3.textContent = T.thanks; }, 500 + i * 160)); }, 3000);
    });
  } else if (k === "beauty") {
    const info = scr.querySelector(".info");
    scr.querySelectorAll(".slot:not(.busy)").forEach(s => s.addEventListener("click", () => { scr.querySelectorAll(".slot.sel").forEach(x => x.classList.remove("sel")); s.classList.add("sel"); info.textContent = `${T.booked} · ${s.textContent}`; }));
  } else if (k === "barber") {
    const st = [...scr.querySelectorAll(".stamp")], card_ = scr.querySelector(".card"), acc = scr.querySelector(".acc");
    card_.addEventListener("click", () => { const n = scr.querySelectorAll(".stamp.on").length; if (n >= st.length) { st.forEach(s => s.classList.remove("on")); return; } st[n].classList.add("on"); });
    scr.querySelector(".ref button").addEventListener("click", e => { e.stopPropagation(); acc.textContent = T.acc; acc.classList.add("on"); });
  }
});
// kratka samostalna demonstracija kad kartica prvi put dođe na ekran (ako je nitko ne dira)
if (!reduce) {
  const run = card => {
    const k = card.dataset.work, scr = card.querySelector(".screen"); card.dataset.auto = 1;
    card.addEventListener("pointerdown", () => card.dataset.touched = 1, { once: true });
    const at = (ms, fn) => setTimeout(() => { if (!card.dataset.touched) fn(); }, ms);
    if (k === "club") at(900, () => scr.querySelector('.tb[data-t="7"]').click());
    if (k === "plate") at(900, () => { scr.classList.add("open"); count(scr); });
    if (k === "drink") at(400, () => liit(scr));
    if (k === "taxi") at(1100, () => scr.querySelector("button").click());
    if (k === "beauty") at(900, () => scr.querySelectorAll(".slot:not(.busy)")[2].click());
    if (k === "barber") { [700, 1000, 1300, 1600].forEach(ms => at(ms, () => scr.querySelector(".card").click())); at(2300, () => scr.querySelector(".ref button").click()); }
  };
  const wio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); wio.unobserve(e.target); } }), { threshold: .6 });
  document.querySelectorAll("[data-work]").forEach(c => wio.observe(c));
} else {
  document.querySelectorAll('[data-work="plate"] .screen').forEach(s => { s.classList.add("open"); s.querySelectorAll("[data-to]").forEach(b => b.textContent = b.dataset.to); });
}
// tipkovnica: Enter i razmak na kartici rade kao dodir
document.querySelectorAll(".screen[role=button]").forEach(s => s.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); s.click(); } }));

// ======================= OBRAZAC =======================
const form = document.querySelector("#poziv form");
if (form) form.addEventListener("submit", async e => {
  e.preventDefault();
  const st = form.querySelector(".status"), btn = form.querySelector("button[type=submit]");
  if (form.querySelector("[name=_honey]").value) return;
  const data = Object.fromEntries(new FormData(form).entries()); delete data._honey;
  if (!data.ime || !data.firma || !data.kontakt) { st.textContent = form.dataset.need; st.className = "status err"; return; }
  btn.disabled = true; st.textContent = form.dataset.sending; st.className = "status";
  try {
    const r = await fetch("https://formsubmit.co/ajax/tiptapbus@gmail.com", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...data, _subject: "Selekcija 2027: novi upit", _template: "table" }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || String(d.success) !== "true") throw new Error("send");
    form.classList.add("done"); st.textContent = form.dataset.ok; st.className = "status ok";
  } catch { st.textContent = form.dataset.fail; st.className = "status err"; btn.disabled = false; }
});
