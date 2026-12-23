/* Provjera posebnog radnog vremena i isteka najave večeri (lib/tt/core.cjs), u memoriji.
   node tools/test/cjenik.cjs */
'use strict';
const assert = require('assert');
const { core: C } = require('../../lib/tt/core.cjs');
const { memoryStore } = require('../../lib/tt/store.cjs');
const at = (date, min) => C.setClock(() => ({ date, min }));
let n = 0; const test = async (name, fn) => { await fn(memoryStore()); n++; console.log('✓ ' + name); };
const tonight = async S => (await C.getMenu(S)).menu.tonight;

(async () => {
  await test('Bure Bar: tema upisana u srijedu vrijedi do petka u noć, u subotu ujutro nestaje', async S => {
    at('2026-12-23', 1080); await C.adminSaveMenu(S, { menu: { tonight: { txt: 'Tema', from: '22:00', fort: 1 } } });
    at('2026-12-26', 90); assert(await tonight(S));      // subota 01:30 = još petak navečer
    at('2026-12-26', 600); assert(!await tonight(S));
  });
  await test('Bure Bar: tema upisana u subotu čeka idući petak', async S => {
    at('2026-12-26', 720); await C.adminSaveMenu(S, { menu: { tonight: { txt: 'Tema', from: '22:00', fort: 1 } } });
    at('2027-01-01', 1300); assert(await tonight(S));
    at('2027-01-02', 600); assert(!await tonight(S));
  });
  await test('ostali: najava vrijedi do ponedjeljka; promjena cijene je ne produljuje', async S => {
    at('2026-12-24', 1080); await C.adminSaveMenu(S, { menu: { tonight: { txt: 'Bend', from: '' } } });
    at('2026-12-27', 720); const m = (await C.getMenu(S)).menu; assert(m.tonight);
    await C.adminSaveMenu(S, { menu: { ...m, price: { x: { 0: 5 } } } });
    at('2026-12-28', 600); assert(!await tonight(S));
  });
  await test('posebni dani: neispravni se odbacuju, prošli nestaju', async S => {
    at('2026-12-23', 720);
    const r = await C.adminSaveMenu(S, { menu: { special: { '2026-12-24': { from: '08:00', to: '14:00' }, '2026-12-25': { closed: 1 }, '2026-12-26': { from: '99:00', to: 'x' }, '<b>': { closed: 1 }, '2026-12-01': { closed: 1 } } } });
    assert.deepStrictEqual(r.menu.special, { '2026-12-24': { from: '08:00', to: '14:00' }, '2026-12-25': { closed: 1 } });
    at('2026-12-25', 720); assert.deepStrictEqual((await C.getMenu(S)).menu.special, { '2026-12-25': { closed: 1 } });
  });
  C.setClock(null); console.log(n + '/' + n);
})().catch(e => { console.error(e); process.exit(1); });
