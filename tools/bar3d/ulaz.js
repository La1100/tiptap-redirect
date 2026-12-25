import { T, U, printTex, natpisSpreman, v3c, mood, rng, clamp, lerp } from './jezgra.js';
import { Drink } from './pice.js';
import { KOKTELI, BEZ, casa, vrsta } from './karta.js';
import { Kibla } from './kibla.js';

let gl = null, R = null, cam = null, GW = 0, GH = 0;
function engine() {
  if (R) return R; gl = document.createElement('canvas');
  R = new T.WebGLRenderer({ canvas: gl, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  R.setClearColor(0, 0); R.outputColorSpace = T.LinearSRGBColorSpace; R.sortObjects = true; cam = new T.PerspectiveCamera(24, 1, 1, 120); return R;
}
export function render(o, cv, w, h, dpr, t, e, yaw) {
  engine(); const W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  if (GW !== W || GH !== H) { GW = W; GH = H; R.setPixelRatio(1); R.setSize(W, H, false); }
  mood(...o.mood); o.draw(t, e, yaw, cam, w / h); o.scene.traverse(q => { if (q.isPoints) q.material.uniforms.uPx.value = H / (2 * Math.tan(cam.fov * Math.PI / 360)); });
  R.render(o.scene, cam); const x = cv.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(gl, 0, 0);
}
const loadTex = src => new Promise(res => { if (!src) return res(null); const i = new Image(); i.onload = () => { const t = new T.Texture(i); t.colorSpace = T.NoColorSpace; t.needsUpdate = true; t.generateMipmaps = true; t.anisotropy = 4; t._ar = i.naturalWidth / i.naturalHeight; res(t); }; i.onerror = () => res(null); i.src = src; });

/** piće iz cjenika → scena */
export async function piceIz(it, ctx, src) {
  const { ingredients: I, L, amt, fold } = ctx; let r = it.recipe || BEZ[it.id], k = KOKTELI[it.id];
  if (r && k) {
    const sp = k(r), ings = r.ings.map(([q, a]) => { const g = I[q] || I.secret || { color: '#d9ad5b' }; return { name: L(g), amt: a ? amt(a) : '', color: g.color }; });
    let layers = r.layers.map(l => l.slice()); if (sp.strip) layers = [layers[0], ...layers.slice(1).filter(() => false)].map(l => [l[0], .72]); const o = {}; if (sp.coffee) layers = [[layers[Math.min(1, layers.length - 1)][0], sp.fill || .74]]; if (r.glass === 'cup') sp.head = 3.4;
    return new Drink({ glass: casa(it.id, r.glass), layers, ings, spec: sp, mood: sp.mood, foamC: sp.coffee ? sp.foamC || '#e8c796' : null, photo: null });
  }
  if (it.recipe) { const ings = r.ings.map(([q, a]) => { const g = I[q] || I.secret || { color: '#d9ad5b' }; return { name: L(g), amt: a ? amt(a) : '', color: g.color }; }); const n = ings.length; return new Drink({ glass: casa(it.id, r.glass), layers: r.layers, ings, mood: [r.layers[0][0], '#8a5a3a'], spec: { ops: [['ice', 'cubes'], ...ings.map((_, i) => ['pour', i, (i + 1) / n]), ...(r.garnish ? [['garnish', r.garnish]] : []), ['fx', 'burst']] } }); }
  if (it.pour) { printTex(); await natpisSpreman; const c = it.pour.color || '#eda51e', hn = /heineken/i.test(it.id); return new Drink({ glass: (hn ? 'hajni' : 'pivo') + (ctx.size === 's' ? '25' : '5'), layers: [['#eda51e', .77]], ings: [], mood: ['#ffb43a', '#8a5a1a'], photo: null, spec: { head: 3.5, liq: { fizz: 1, glow: .3 }, ops: [['pipa', 1, { fizz: 1, foam: 1.35, settle: 1.0, stream: c }], ['fx', 'burst', { c: '#ffe2a0' }]] } }); }
  const v = vrsta(it, fold), t = await loadTex(src); if (/^hajni/.test(v.glass)) { printTex(); await natpisSpreman; } const served = t && (t._ar > .62 || /cijeden|cijeđen/i.test(it.id + ' ' + (it.name.hr || it.name))) && !/champagne|wine|beer|pint/.test(it.icon || it.cat.icon); return new Drink({ glass: v.glass, layers: v.layers, ings: [], spec: v.spec, mood: v.mood, foamC: v.foamC, photo: served ? null : t, ar: t ? t._ar : .3 });
}
/** zamjena slike boce kad oštrija stigne kasnije */
export const novaSlika = (o, src) => loadTex(src).then(t => { if (t && o.slika) o.slika(t); });
const loadLogo = l => { if (!l || !l.svg) return null; const [, , w, h] = l.vb.split(/[ ,]+/).map(Number), W = 768, H = Math.round(W * h / w); return loadTex('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="${l.vb}" style="color:#fff">${l.svg}</svg>`)); };
export async function kiblaIz(c) { const img = {}; const [logo] = await Promise.all([loadLogo(c.logo), ...Object.entries(c.imgs).map(async ([k, v]) => { img[k] = await loadTex(v.src); })]); return new Kibla(c, img, logo); }
export function onLost(fn) { engine(); gl.addEventListener('webglcontextlost', e => { e.preventDefault(); fn(); }); }
export { T, U };
