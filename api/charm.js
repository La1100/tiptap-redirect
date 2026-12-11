/* Studio Charm — rezervacije.  /api/charm?a=…
   Javno:  GET  a=avail            slobodni termini i tretmani (bez ičijih podataka)
           POST a=book             nova rezervacija klijentice
   Salon (zaglavlje x-pin = CHARM_PIN iz Vercela):
           GET  a=list             sve rezervacije s imenima i brojevima
           POST a=add              termin dogovoren telefonom ili zauzeto vrijeme
           POST a=cancel {id}      otkazivanje (termin se opet nudi na stranici)
   Podaci su u Supabaseu (isti projekt i tablica tt_kv kao BHT, ključ charm/bookings). */
'use strict';
const crypto = require('crypto');
const C = require('../lib/charm/core.cjs');
const { supabaseStore } = require('../lib/tt/store.cjs');

const env = k => { const v = process.env[k]; return typeof v === 'string' ? v.trim() : ''; };
let store = null;
function getStore() {
  if (store) return store;
  const key = env('SUPABASE_SERVICE_ROLE_KEY') || env('SUPABASE_SECRET_KEY');
  if (!key) return null;
  return (store = supabaseStore({ url: env('SUPABASE_URL') || 'https://lrnqfgfraziwacxehdrk.supabase.co', key }));
}

function send(res, status, obj) { res.statusCode = status; res.setHeader('content-type', 'application/json; charset=utf-8'); res.end(JSON.stringify(obj)); }
function ipOf(req) { const h = req.headers || {}; return String(h['x-real-ip'] || String(h['x-forwarded-for'] || '').split(',')[0] || (req.socket && req.socket.remoteAddress) || '').trim().slice(0, 64); }
function readBody(req) {
  if (req.body !== undefined) return Promise.resolve(typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}));
  return new Promise(ok => { let d = ''; req.on('data', c => { d += c; if (d.length > 2e4) req.destroy(); }); req.on('end', () => ok(d)); req.on('error', () => ok('')); });
}

// zaštita od previše rezervacija i pogađanja PIN-a (po instanci poslužitelja)
const hits = new Map();
function tooMany(k, max, ms) {
  const now = Date.now(), l = (hits.get(k) || []).filter(t => now - t < ms);
  const over = l.length >= max; if (!over) l.push(now); hits.set(k, l);
  if (hits.size > 5000) hits.clear();
  return over;
}
/* PIN salona: CHARM_PIN u Vercelu, ili (ako Vercel nije dostupan) redak "charm/pin" u Supabaseu,
   tablica tt_kv, vrijednost {"pin":"…"}. Tablicu vidi samo poslužitelj. */
async function pinOk(req, S) {
  let want = env('CHARM_PIN');
  if (!want) { try { const r = await S.getJSON('charm/pin'); want = r && r.data && r.data.pin ? String(r.data.pin).trim() : ''; } catch (e) { want = ''; } }
  const got = String((req.headers || {})['x-pin'] || '');
  if (want.length < 6) return null;   // PIN nije postavljen
  const a = crypto.createHash('sha256').update(want).digest(), b = crypto.createHash('sha256').update(got).digest();
  return crypto.timingSafeEqual(a, b);
}

async function handle(req, res, opt = {}) {
  res.setHeader('cache-control', 'no-store');
  const S = opt.store || getStore();
  if (!S) return send(res, 503, { error: 'nodb' });
  const u = new URL(req.url, 'https://x');
  const a = u.searchParams.get('a') || '';
  const ip = ipOf(req);
  let body = {};
  if (req.method === 'POST') { try { body = JSON.parse(await readBody(req) || '{}') || {}; } catch (e) { return send(res, 400, { error: 'json' }); } }
  try {
    if (a === 'avail' && req.method === 'GET') return send(res, 200, C.publicAvailability(await C.readList(S)));
    if (a === 'book' && req.method === 'POST') {
      if (tooMany('b' + ip, 5, 36e5)) return send(res, 429, { error: 'limit' });
      const r = await C.book(S, body);
      if (r.error) return send(res, r.error === 'busy' ? 503 : 400, { error: r.error });
      const b = r.booking;
      return send(res, 200, { ok: true, booking: { id: b.id, date: b.date, start: b.start, end: b.end, services: b.services } });
    }
    if (['list', 'add', 'cancel', 'check'].includes(a)) {
      if (tooMany('p' + ip, 30, 9e5)) return send(res, 429, { error: 'limit' });
      const ok = await pinOk(req, S);
      if (ok === null) return send(res, 503, { error: 'nopin' });
      if (!ok) return send(res, 401, { error: 'pin' });
      hits.delete('p' + ip);
      if (a === 'check') return send(res, 200, { ok: true });
      if (a === 'list' && req.method === 'GET') {
        const list = await C.readList(S);
        return send(res, 200, { list, avail: C.publicAvailability(list), today: C.zagrebNow().date });
      }
      if (a === 'add' && req.method === 'POST') {
        const r = await C.book(S, body, { asSalon: true });
        return r.error ? send(res, r.error === 'busy' ? 503 : 400, { error: r.error }) : send(res, 200, { ok: true, booking: r.booking });
      }
      if (a === 'cancel' && req.method === 'POST') {
        const r = await C.cancel(S, String(body.id || ''));
        return r.error ? send(res, 400, { error: r.error }) : send(res, 200, { ok: true });
      }
    }
    return send(res, 404, { error: 'notfound' });
  } catch (e) {
    console.error(e);
    // kratki razlog bez tajni (npr. "supabase 404 …" ili "fetch failed"), da se kvar vidi bez Vercel zapisa
    return send(res, 500, { error: 'server', why: String((e && e.message) || e).replace(/eyJ[\w.-]+|sb_[\w-]+/g, '…').slice(0, 160) });
  }
}

module.exports = (req, res) => handle(req, res);
module.exports.handle = handle;
