/* TipTap × BHT — zaštita javnog dijela sustava (poziva je api/tt.js prije jezgre lib/tt/core.cjs).
   • gost može samo ono što cjenik stvarno koristi; sve ostalo je zatvoreno
   • sve što gost pošalje provjerava se prema popisu pića i ponuda (lib/tt/katalog.json),
     pa nitko ne može upisati svoj tekst u statistiku ni u obavijest o ponudi
   • ograničen je broj slanja s iste adrese. Granice su visoke jer svi gosti na Wi-Fiju lokala
     dijele jednu adresu
   • PIN: najviše 60 pogrešnih pokušaja dnevno s iste adrese; uređaj koji se već prijavio ima svoj
     brojač, pa ga gost na istom Wi-Fiju ne može zaključati
   IP adresa se nigdje ne sprema: u bazu ide samo otisak koji se mijenja svaki dan. */
'use strict';
const crypto = require('crypto');
const CATALOG = require('./katalog.json');

const MAX_BODY = 20000;                       // znakova; cjenik šalje najviše nekoliko KB
const PIN_DAY = 60;
const LIMITS = {                              // [najviše, u koliko ms]
  live: [12, 10 * 60e3], feedback: [10, 10 * 60e3], feedbackDay: [60, 24 * 3600e3], hit: [400, 60e3]
};
const PUBLIC = new Set(['GET menu', 'GET live/status', 'POST live', 'POST feedback', 'POST hit']);
const HIT_TYPES = new Set(['open', 'review', 'table', 'r1', 'r2', 'r3', 'r4', 'r5']);
// broj stola (5, 46B, VIP, T10); stol se upisuje u karticu, a ovdje se samo odbacuje besmislen tekst
const TABLE_RE = /^(?:\d{1,3}[A-Z]?|[A-Z]{1,4}\d{0,3})$/;

const hmac = (secret, s) => crypto.createHmac('sha256', String(secret)).update(s).digest('hex').slice(0, 40);
const today = () => new Date().toISOString().slice(0, 10);

/** IPv6: jedan priključak ima cijeli /64 raspon, pa se broji raspon, a ne pojedina adresa. */
function network(ip) {
  const s = String(ip || '').toLowerCase().replace(/^::ffff:(?=\d+\.)/, '');
  if (!s.includes(':')) return s;
  const [head, tail] = s.split('::');
  const a = head ? head.split(':') : [], b = tail ? tail.split(':') : [];
  const full = s.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return full.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
}
const sourceId = (secret, ip) => hmac(secret, `ip|${today()}|${network(ip)}`);

/* ---------- brojači ---------- */
const mem = new Map();
function tooManyMem(key, [max, ms]) {
  const now = Date.now(); let x = mem.get(key);
  if (!x || now - x.t > ms) x = { t: now, n: 0 };
  x.n++; mem.set(key, x);
  if (mem.size > 5000) for (const [k, v] of mem) if (now - v.t > 600e3 || mem.size > 8000) mem.delete(k);
  return x.n > max;
}
/** Zajednički brojač svih poslužitelja (u bazi). Ako baza ne radi, slanje ionako ne uspijeva. */
async function tooManyDb(store, src, kinds) {
  const key = 'sec/rl/' + src, now = Date.now();
  const r = await store.getJSON(key), d = (r && r.data) || {};
  for (const k of kinds) {
    const [max, ms] = LIMITS[k]; let x = d[k];
    if (!x || now - x.t > ms) x = { t: now, n: 0 };
    if (x.n >= max) return true;
    x.n++; d[k] = x;
  }
  await store.setJSON(key, d, null);
  return false;
}

/* ---------- sadržaj koji šalje gost ---------- */
const table = t => { const s = String(t == null ? '' : t).trim().toUpperCase().slice(0, 8); return TABLE_RE.test(s) ? s : ''; };
const text = (o, ...ks) => { for (const k of ks) if (typeof o[k] === 'string' || typeof o[k] === 'number') return String(o[k]); return ''; };

function cleanHit(v, b) {
  const cat = CATALOG[v] || { items: {}, offers: {} }, seen = new Set(), ev = [];
  for (const e of Array.isArray(b.ev) ? b.ev.slice(0, 40) : []) {
    if (!e || typeof e !== 'object') continue;
    const t = String(e.t), id = String(e.id || '');
    if (t === 'view') {
      const name = Object.hasOwn(cat.items, id) ? cat.items[id] : Object.hasOwn(cat.offers, id) ? cat.offers[id].view : null;
      if (!name || seen.has(id)) continue;
      seen.add(id); ev.push({ t, id, name });
    } else if (HIT_TYPES.has(t) && !seen.has('#' + t)) { seen.add('#' + t); ev.push({ t }); }
  }
  return { ev };
}
function cleanLive(v, b) {
  const note = String(b.note || ''), offers = Object.values((CATALOG[v] || { offers: {} }).offers);
  const o = offers.find(x => note === x.note || note === x.en);   // gost s engleskim cjenikom šalje engleski naziv, voditelj čita hrvatski
  if (b.kind !== 'call' || !o) return null;     // jedini poziv sa stola u paketu je ponuda (kombo, 1AM Special)
  const t = table(b.table);
  return t ? { kind: 'call', table: t, note: o.note, lang: b.lang === 'en' ? 'en' : 'hr' } : null;
}
function cleanFeedback(b) {
  const out = { topic: text(b, 'topic', 'tema'), msg: text(b, 'msg', 'poruka'), when: text(b, 'when', 'kada'), contact: text(b, 'contact', 'kontakt'), table: table(b.table), lang: b.lang === 'en' ? 'en' : 'hr', hp: text(b, 'hp', 'bot-field') };
  const s = Math.round(+b.stars); if (s >= 1 && s <= 5) out.stars = s;
  return out;
}

/** Javni zahtjev gosta → { body } koji ide u jezgru, { status, error } ili { status: 200, ok: true } (tiho odbačeno). */
async function guest({ v, p, method, body, src, store }) {
  if (!PUBLIC.has(method + ' ' + p)) return { status: 404, error: 'notfound' };
  if (method === 'GET') return {};
  if ((body || '').length > MAX_BODY) return { status: 413, error: 'size' };
  let b; try { b = JSON.parse(body || '{}'); } catch (e) { return { status: 400, error: 'json' }; }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { status: 400, error: 'json' };
  if (p === 'hit') {
    if (tooManyMem('hit|' + src, LIMITS.hit)) return { status: 200, ok: true };
    const x = cleanHit(v, b);
    return x.ev.length ? { body: JSON.stringify(x) } : { status: 200, ok: true };
  }
  const x = p === 'live' ? cleanLive(v, b) : cleanFeedback(b);
  if (!x) return { status: 400, error: 'offer' };
  if (await tooManyDb(store, src, p === 'live' ? ['live'] : ['feedback', 'feedbackDay'])) return { status: 429, error: 'limit' };
  return { body: JSON.stringify(x) };
}

/* ---------- PIN ---------- */
const deviceToken = (secret, pin) => hmac(secret, 'uredaj|' + pin);
/** Poznat uređaj = oznaka koju je poslužitelj izdao baš za taj PIN; bez ispravnog PIN-a ne može nastati. */
function knownDevice(secret, pin, dev) {
  const want = Buffer.from(deviceToken(secret, pin)), got = Buffer.from(String(dev || ''));
  return !!pin && want.length === got.length && crypto.timingSafeEqual(want, got);
}
async function pinBlocked(store, src) { const r = await store.getJSON('sec/pinday/' + src); return !!(r && r.data && r.data.n >= PIN_DAY); }
async function pinWrong(store, src) { const k = 'sec/pinday/' + src, r = await store.getJSON(k); await store.setJSON(k, { n: ((r && r.data && r.data.n) || 0) + 1 }, null); }

module.exports = { guest, sourceId, network, deviceToken, knownDevice, pinBlocked, pinWrong, MAX_BODY };
