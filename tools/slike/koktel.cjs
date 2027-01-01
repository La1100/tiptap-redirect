/* Male slike koktela iz naše 3D scene (prozirna podloga), da slika odgovara animaciji:
   node koktel.cjs <lokal> <id> <izlaz.png>   (traži playwright i pokrenut tools/dev_server.cjs 8861) */
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const [, , v, id, out] = process.argv, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 390, height: 720 } });
  await p.goto('http://localhost:8861/v/' + v); await p.waitForTimeout(900);
  const u = await p.evaluate(async id => {
    document.querySelector('#intro')?.remove(); TTM.openDetail(TTM.BYID[id]); let s; for (let i = 0; i < 150 && !(s && s.o); i++) { await new Promise(r => setTimeout(r, 80)); s = document.querySelector('#detail #stage')?._b3s; }
    s.vis = false; const o = s.o; for (const q of [...o.halo, o.caus, o.dots, o.solid]) q.parent.remove(q); o.world.children.filter(q => q.renderOrder === -2 || q.renderOrder === 27).forEach(q => o.world.remove(q));
    s.m.crtaj(o, 900, 900, 1, o.T + 1.5, 0, 0); return s.m.platno().toDataURL();
  }, id);
  fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
