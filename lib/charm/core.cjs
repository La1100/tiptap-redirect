/* Studio Charm — online rezervacije kod Kristine.
   Slobodni termini i trajanja tretmana su ovdje (CONFIG). Rezervacije su u Supabaseu, tablica tt_kv,
   ključ "charm/bookings" (jedan zapis, upis s etagom da se dva ista termina ne mogu rezervirati u isto vrijeme).
   Klijentice vide samo zauzeta vremena, nikad tuđa imena ni brojeve. Popis s imenima vidi salon uz PIN (CHARM_PIN u Vercelu). */
'use strict';
const crypto = require('crypto');

const CONFIG = {
  staff: 'Kristina',
  step: 30,              // ponuđeni početci svakih 30 minuta unutar slobodnog vremena
  leadMinutes: 120,      // najranije 2 sata od sada
  maxActivePerPhone: 2,
  // Slobodno vrijeme po danu: [od, do] u minutama od ponoći (sat × 60)
  windows: {
    '2026-12-16': [[16 * 60, 18 * 60]],
    '2026-12-24': [[8 * 60, 13 * 60]],
    '2026-12-28': [[14 * 60, 18 * 60]],
    '2026-12-29': [[11 * 60, 13 * 60], [14 * 60, 16 * 60]],
    '2026-12-30': [[14 * 60, 15 * 60]]
  },
  groups: [
    { id: 'trep', name: 'Trepavice' },
    { id: 'nokti', name: 'Nokti' },
    { id: 'obrve', name: 'Obrve i lice' }
  ],
  services: [
    { id: 'trep-ugr', g: 'trep', name: 'Ugradnja trepavica', min: 90, offer: '−25 %' },
    { id: 'trep-nad', g: 'trep', name: 'Nadopuna trepavica', min: 60 },
    { id: 'lashlift', g: 'trep', name: 'Lash lift', min: 60 },
    { id: 'gel-ugr', g: 'nokti', name: 'Ugradnja gel noktiju', min: 90, offer: '−20 %' },
    { id: 'gel-nad', g: 'nokti', name: 'Nadopuna gel noktiju', min: 60 },
    { id: 'lak-ruke', g: 'nokti', name: 'Trajni lak na rukama', min: 45 },
    { id: 'lak-noge', g: 'nokti', name: 'Trajni lak na nogama', min: 45 },
    { id: 'pedikura', g: 'nokti', name: 'Pedikura', min: 45 },
    { id: 'obrve-vosak', g: 'obrve', name: 'Depilacija obrva', min: 10 },
    { id: 'obrve-boja', g: 'obrve', name: 'Bojanje obrva', min: 10 },
    { id: 'nausnice', g: 'obrve', name: 'Depilacija nausnica', min: 5 }
  ],
  sources: ['Instagram', 'Facebook', 'Preporuka prijateljice', 'Google', 'Već sam klijentica', 'Drugo']
};

const KEY = 'charm/bookings';
const pad = n => String(n).padStart(2, '0');
const hm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const toMin = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '')); return m ? +m[1] * 60 + +m[2] : NaN; };

function zagrebNow(d = new Date()) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zagreb', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
  const g = t => p.find(x => x.type === t).value;
  return { date: `${g('year')}-${g('month')}-${g('day')}`, min: (+g('hour') % 24) * 60 + +g('minute') };
}

function duration(ids) {
  if (!Array.isArray(ids) || !ids.length || ids.length > 4) return 0;
  const seen = new Set(); let t = 0;
  for (const id of ids) {
    const s = CONFIG.services.find(x => x.id === id);
    if (!s || seen.has(id)) return 0;
    seen.add(id); t += s.min;
  }
  return t;
}

// slobodni intervali dana = slobodno vrijeme minus aktivne rezervacije
function freeOf(date, bookings) {
  let free = (CONFIG.windows[date] || []).map(w => w.slice());
  for (const b of bookings) {
    if (b.status !== 'active' || b.date !== date) continue;
    const out = [];
    for (const [s, e] of free) {
      if (b.end <= s || b.start >= e) { out.push([s, e]); continue; }
      if (b.start > s) out.push([s, b.start]);
      if (b.end < e) out.push([b.end, e]);
    }
    free = out;
  }
  return free.filter(([s, e]) => e > s);
}

function startsFor(free, dur, from = -1) {
  const out = [];
  for (const [s, e] of free) {
    const first = Math.ceil(s / CONFIG.step) * CONFIG.step;
    const cand = new Set([s]);
    for (let t = first; t + dur <= e; t += CONFIG.step) cand.add(t);
    for (const t of [...cand].sort((a, b) => a - b)) if (t + dur <= e && t >= from) out.push(t);
  }
  return out;
}

function earliest(date, now) {
  if (date < now.date) return Infinity;
  return date === now.date ? Math.ceil((now.min + CONFIG.leadMinutes) / CONFIG.step) * CONFIG.step : -1;
}

function publicAvailability(bookings, now = zagrebNow()) {
  const days = Object.keys(CONFIG.windows).sort().filter(d => d >= now.date).map(date => {
    const from = earliest(date, now);
    const free = freeOf(date, bookings).map(([s, e]) => [Math.max(s, from), e]).filter(([s, e]) => e > s);
    return { date, free };
  }).filter(d => d.free.length);
  return {
    staff: CONFIG.staff, step: CONFIG.step,
    groups: CONFIG.groups,
    services: CONFIG.services.map(({ id, g, name, min, offer }) => ({ id, g, name, min, offer: offer || null })),
    sources: CONFIG.sources, days
  };
}

const cleanText = (s, n) => String(s || '').normalize('NFC').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
function cleanPhone(s) {
  let d = String(s || '').replace(/[^\d+]/g, '');
  if (d.startsWith('00')) d = '+' + d.slice(2);
  if (/^0\d{7,10}$/.test(d)) d = '+385' + d.slice(1);
  return /^\+?\d{8,15}$/.test(d) ? d : '';
}

/* Upis s etagom: ako se popis promijenio između čitanja i upisa, čita se ponovno (do 4 puta). */
async function mutate(store, fn) {
  for (let i = 0; i < 4; i++) {
    const cur = await store.getJSON(KEY);
    const list = cur && cur.data && Array.isArray(cur.data.list) ? cur.data.list : [];
    const r = fn(list.map(x => Object.assign({}, x)));
    if (r.error) return r;
    const ok = await store.setJSON(KEY, { list: r.list }, cur ? cur.etag : 'new');
    if (ok) return r;
  }
  return { error: 'busy' };
}

async function readList(store) {
  const cur = await store.getJSON(KEY);
  return cur && cur.data && Array.isArray(cur.data.list) ? cur.data.list : [];
}

/** Nova rezervacija. asSalon: salon upisuje termin dogovoren telefonom (smije i izvan objavljenog slobodnog vremena, ali ne preko druge rezervacije). */
async function book(store, input, { asSalon = false, now = zagrebNow() } = {}) {
  const services = Array.isArray(input.services) ? input.services.map(String) : [];
  const dur = asSalon && !services.length ? Math.max(5, Math.min(600, +input.minutes || 0)) : duration(services);
  const date = String(input.date || ''), start = toMin(input.start);
  const name = cleanText(input.name, 60), phone = asSalon ? (cleanPhone(input.phone) || cleanText(input.phone, 20)) : cleanPhone(input.phone);
  if (!dur) return { error: 'services' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !(start >= 0 && start < 24 * 60) || start % 5) return { error: 'time' };
  if (!asSalon) {
    if (input.hp) return { error: 'time' };
    if (name.length < 2) return { error: 'name' };
    if (!phone) return { error: 'phone' };
    if (!input.agree) return { error: 'agree' };
  }
  const end = start + dur;
  return mutate(store, list => {
    if (asSalon) {
      if (date < now.date) return { error: 'time' };
      const clash = list.some(b => b.status === 'active' && b.date === date && start < b.end && end > b.start);
      if (clash) return { error: 'taken' };
    } else {
      const free = freeOf(date, list);
      if (!startsFor(free, dur, earliest(date, now)).includes(start)) return { error: 'taken' };
      const mine = list.filter(b => b.status === 'active' && b.phone === phone && b.date >= now.date).length;
      if (mine >= CONFIG.maxActivePerPhone) return { error: 'limit' };
    }
    const b = {
      id: crypto.randomBytes(5).toString('hex'), date, start, end, services,
      name: name || (asSalon ? 'Zauzeto' : ''), phone, note: cleanText(input.note, 300),
      source: asSalon ? 'Salon' : (CONFIG.sources.includes(input.source) ? input.source : ''),
      by: asSalon ? 'salon' : 'web', status: 'active', created: new Date().toISOString()
    };
    list.push(b);
    return { list, booking: b };
  });
}

async function cancel(store, id) {
  return mutate(store, list => {
    const b = list.find(x => x.id === id);
    if (!b) return { error: 'notfound' };
    b.status = 'cancelled'; b.cancelled = new Date().toISOString();
    return { list, booking: b };
  });
}

module.exports = { CONFIG, KEY, zagrebNow, duration, freeOf, startsFor, publicAvailability, book, cancel, readList, cleanPhone, hm, toMin };
