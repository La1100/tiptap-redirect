import { T, U, printTex, natpisSpreman, v3c, mood, rng, clamp, lerp } from './jezgra.js';
import { Drink } from './pice.js';
import { KOKTELI, BEZ, casa, vrsta, cep } from './karta.js';
import { Kibla } from './kibla.js';
import { Boca } from './boca.js';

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
/** boca u kibli: o = { theme, logo, it, mix, neat, garn, straw, clear }, slike = [boca, sok]; bez slike boce vraća null pa ostaje čaša */
export async function bocaIz(o, ctx, slike) {
  const { fold } = ctx, v = vrsta(o.it, fold), ime = x => fold(x.name && x.name.hr || x.name || ''), ik = x => x.icon || (x.cat || {}).icon;
  const [logo, b, m0] = await Promise.all([loadLogo(o.logo), slike[0], slike[1]].map((p, i) => i ? Promise.resolve(p).then(loadTex) : p)); if (!b || b._ar > .62) return null;
  const m = o.mix && m0 && m0._ar < .62 ? m0 : null, mv = m && vrsta(o.mix, fold), h = b._ar > .42 ? 6.0 : 7.7, col = m && mv.layers[0][0], op = v.spec.ops.find(q => q[0] === 'bottle');
  const bis = m && /tonic|sprite|romerq|jamnic/.test(ime(o.mix)), liq = o.clear ? '#eef5f8' : v.layers[0][0];
  const c = { theme: o.theme, kind: 'boca', logo: o.logo, tex: { b, m }, cap: op && op[2] && op[2].cap || .08, glass: /^martini/.test(ime(o.it)) ? 'visoka' : v.glass, ice: !/rakij/.test((o.it.cat || {}).base || '') && v.glass !== 'shot', liq, clear: !!o.clear, garn: o.garn, straw: m ? o.straw : null, guske: /grey goose/.test(ime(o.it)),
    mix: m && { h: m._ar > .4 ? 3.6 : 4.7, cap: cep(ime(o.mix), ik(o.mix)), color: col, fizz: (mv.spec.liq.fizz || 0) > 0, clear: bis, mut: bis && !o.clear ? v3h(liq, .55) : col }, scene: [['b', 146, 224, h * 30, .30, -5, 0]] };
  return new Boca(c, { b }, logo);
}
/** boja razrijeđena bistrim sokom */
const v3h = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k * .5) + 250 * k * .5).toString(16).padStart(2, '0')).join('');
export function onLost(fn) { engine(); gl.addEventListener('webglcontextlost', e => { e.preventDefault(); fn(); }); }
export { T, U };
