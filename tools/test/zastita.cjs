/* Provjera zaštite BHT sustava, s podacima u memoriji (ne dira pravu bazu):  node tools/test/zastita.cjs */
'use strict';
const assert = require('assert');
const { handle } = require('../../api/tt.js');
const { memoryStore } = require('../../lib/tt/store.cjs');
const { clean } = require('../../lib/tt/odrzavanje.cjs');
const G = require('../../lib/tt/guard.cjs');
const { VENUES } = require('../../lib/tt/core.cjs').core;
const env = { SUPABASE_SERVICE_ROLE_KEY: 'test', ADMIN_PIN_QCLUB: '1111', ADMIN_PIN_BURE: '3333', OWNER_PIN: '2580' };

async function call(store, method, v, p, { body, ip = '1.1.1.1', pin, dev } = {}) {
  const h = {}; let text = ''; const [path, qs] = p.split('?');
  const req = { method, url: `/api/tt?__v=${v}&__p=${path}${qs ? '&' + qs : ''}`, headers: { host: 'x', 'x-real-ip': ip }, body: typeof body === 'string' ? body : body && JSON.stringify(body) };
  if (pin) req.headers['x-admin-pin'] = pin; if (dev) req.headers['x-tt-dev'] = dev;
  const res = { statusCode: 200, setHeader: (k, x) => { h[k] = x; }, end: t => { text = t || ''; } };
  await handle(req, res, { store, env });
  return { status: res.statusCode, json: JSON.parse(text), h };
}
/* poziv sa stola je od 30. 12. 2026. isključen; provjere ispod čuvaju ga ispravnim za dan kad se opet uključi */
const withCall = f => async s => { const V = [VENUES.qclub, VENUES.kafanica], old = V.map(v => v.features); V.forEach(v => { v.features = { ...v.features, tableMode: true }; }); try { await f(s); } finally { V.forEach((v, i) => { v.features = old[i]; }); } };
const T = [];
const test = (n, f) => T.push([n, f]);
const offer = { kind: 'call', table: '12', note: 'Kombo: Silver Goose' };
const admin = (s, p) => call(s, 'GET', 'qclub', p, { pin: '1111', ip: '9.9.9.9' }).then(r => r.json);

test('gost vidi cjenik; odgovor ide u predmemoriju', async s => { const r = await call(s, 'GET', 'qclub', 'menu'); assert.equal(r.status, 200); assert.match(r.h['cache-control'], /s-maxage=10/); });
test('zatvoreno je sve što cjenik ne koristi', async s => { for (const [m, p] of [['POST', 'reserve'], ['POST', 'cancel'], ['GET', 'availability'], ['GET', 'reservation'], ['POST', 'deposit'], ['GET', 'coat'], ['POST', 'menu'], ['GET', 'feedback']]) assert.equal((await call(s, m, 'qclub', p, { body: {} })).status, 404, p); });
test('poziv sa stola je isključen u sva 4 lokala', async s => { for (const v of ['qclub', 'kafanica', 'bure', 'brooklyn']) assert.equal((await call(s, 'POST', v, 'live', { body: { ...offer, note: { kafanica: 'Kombo: Gospodski stol', bure: 'Kombo: Double Pilot' }[v] || offer.note } })).status, v === 'brooklyn' ? 400 : 403, v); });
test('ponuda sa stola stiže voditelju', withCall(async s => { const r = await call(s, 'POST', 'qclub', 'live', { body: offer }); assert.equal(r.status, 200); const l = (await admin(s, 'admin/live')).list; assert.equal(l.length, 1); assert.equal(l[0].note, offer.note); assert.equal((await call(s, 'GET', 'qclub', `live/status?id=${r.json.id}&k=${r.json.k}`)).json.status, 'new'); }));
test('ponuda iz engleskog cjenika stiže na hrvatskom', withCall(async s => { const K = require('../../lib/tt/katalog.json').kafanica.offers['kombo-gospodski-stol']; assert.notEqual(K.en, K.note); assert.equal((await call(s, 'POST', 'kafanica', 'live', { body: { kind: 'call', table: '5', note: K.en, lang: 'en' } })).status, 200); assert.equal((await s.list('v/kafanica/live/*'))[0].v[0].note, 'Kombo: Gospodski stol'); }));
test('izmišljen tekst, stol ili vrsta poziva ne prolaze', withCall(async s => { for (const x of [{ note: 'uvreda' }, { note: 'Kombo: Silver Goose uvreda' }, { table: '<b>' }, { table: '' }, { kind: 'order' }]) assert.equal((await call(s, 'POST', 'qclub', 'live', { body: { ...offer, ...x } })).status, 400); assert.equal((await admin(s, 'admin/live')).list.length, 0); }));
test('zatrpavanje pozivima staje nakon 12', withCall(async s => { let ok = 0; for (let i = 1; i <= 40; i++) ok += (await call(s, 'POST', 'qclub', 'live', { body: { ...offer, table: i } })).status === 200; assert.equal(ok, 12); assert.equal((await call(s, 'POST', 'qclub', 'live', { body: { ...offer, table: 45 }, ip: '2.2.2.2' })).status, 200); }));
test('zatrpavanje porukama staje nakon 10, drugi gosti šalju dalje', async s => { let ok = 0; const m = { msg: 'Dugo smo čekali', stars: 2, contact: '0911234567' }; for (let i = 0; i < 30; i++) ok += (await call(s, 'POST', 'qclub', 'feedback', { body: m })).status === 200; assert.equal(ok, 10); assert.equal((await call(s, 'POST', 'qclub', 'feedback', { body: m, ip: '2.2.2.2' })).status, 200); assert.equal((await admin(s, 'admin/feedback')).list.length, 11); });
test('statistika: samo prava pića i pravi nazivi', async s => { await call(s, 'POST', 'qclub', 'hit', { body: { date: '2026-12-01', ev: [{ t: 'open', n: 500 }, { t: 'open' }, { t: 'view', id: 'jack-daniel-s-old-no-7', name: 'uvreda', n: 500 }, { t: 'view', id: 'izmisljeno', name: 'uvreda' }, { t: 'view', id: 'constructor' }, null] } }); const d = await admin(s, 'admin/stats?days=2'); assert.equal(d.total.open, 1); assert.equal(d.top.length, 1); assert.equal(d.top[0].n, 1); assert.doesNotMatch(JSON.stringify(d), /uvreda/); });
test('pokvareni i preveliki zahtjevi ne ruše sustav', async s => { for (const body of ['', '{', 'null', '[]', '"x"', '{"ev":7}', '{"msg":{}}', '{"stars":"x"}']) for (const p of ['hit', 'live', 'feedback']) assert.ok((await call(s, 'POST', 'qclub', p, { body })).status < 500, p + body); assert.equal((await call(s, 'POST', 'qclub', 'feedback', { body: { msg: 'a'.repeat(30000) } })).status, 413); });
test('PIN: pogađanje se zaključa, poznat uređaj radi i dalje', async s => {
  const ok = await call(s, 'GET', 'qclub', 'admin/login', { pin: '1111' }); assert.equal(ok.status, 200); const dev = ok.h['x-tt-dev']; assert.ok(dev);
  await s.setJSON('sec/pinday/' + G.sourceId('test', '1.1.1.1'), { n: 60 }, null);
  assert.equal((await call(s, 'GET', 'qclub', 'admin/login', { pin: '1111' })).status, 429);
  assert.equal((await call(s, 'GET', 'qclub', 'admin/login', { pin: '1111', dev })).status, 200);
  assert.equal((await call(s, 'GET', 'qclub', 'admin/login', { pin: '2222', dev })).status, 429);
  assert.equal((await call(s, 'GET', 'bure', 'admin/login', { pin: '1111', ip: '3.3.3.3' })).status, 401);
  assert.equal((await call(s, 'GET', 'group', 'summary', { ip: '3.3.3.3' })).status, 401);
});
test('PIN: pogrešan pokušaj se broji, IP adresa se ne sprema', async s => { await call(s, 'GET', 'qclub', 'admin/login', { pin: '9', ip: '203.0.113.77' }); await call(s, 'POST', 'qclub', 'feedback', { body: { msg: 'Poruka gosta' }, ip: '203.0.113.77' }); assert.equal((await s.getJSON('sec/pinday/' + G.sourceId('test', '203.0.113.77'))).data.n, 1); assert.doesNotMatch(JSON.stringify([...s._map]), /203[._]0[._]113/); });
test('IPv6: isti priključak = isti izvor', async () => { assert.equal(G.network('2001:db8:1:2::5'), G.network('2001:0db8:1:2:aaaa::1')); assert.notEqual(G.network('2001:db8:1:2::5'), G.network('2001:db8:1:3::5')); assert.equal(G.network('::ffff:1.2.3.4'), '1.2.3.4'); });
test('čišćenje: kontakt nakon 90 dana, poruke nakon godine, svježe ostaje', async s => {
  const now = Date.now(), d = n => new Date(now - n * 864e5).toISOString(), item = (id, n) => ({ id, msg: 'x', contact: '091', createdAt: d(n) });
  for (const [id, n] of [['a', 5], ['b', 100], ['c', 420]]) await s.setJSON(`v/bure/fb/${d(n).slice(0, 7)}`, [item(id, n)], null);
  await s.setJSON('sec/rl/x', {}, null); s._map.get('sec/rl/x').at = d(3); await s.setJSON('sec/rl/y', {}, null);
  await clean(s, now);
  const m = Object.fromEntries((await s.list('v/bure/fb/*')).flatMap(r => r.v).map(x => [x.id, x]));
  assert.equal(m.a.contact, '091'); assert.equal(m.b.contact, ''); assert.equal(m.b.hadContact, true); assert.equal(m.c, undefined);
  assert.equal(await s.getJSON('sec/rl/x'), null); assert.ok(await s.getJSON('sec/rl/y'));
});
(async () => { let bad = 0; for (const [n, f] of T) { try { await f(memoryStore()); console.log('✓', n); } catch (e) { bad++; console.log('✗', n, '\n   ', e.message); } } console.log(`${T.length - bad}/${T.length}`); process.exit(bad ? 1 : 0); })();
