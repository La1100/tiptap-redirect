/* TipTap × BHT — dnevno održavanje (Vercel cron → /api/tt?job=clean) i provjera rada (/api/tt?job=health).
   Rokovi su isti kao u politici privatnosti (/privatnost#lokali):
     kontakt gosta   briše se 90 dana nakon poruke (ostaje samo podatak da ga je ostavio)
     poruke gostiju  brišu se po mjesecima, najkasnije 13 mjeseci nakon slanja
     otisci adresa   (zaštita od zlouporabe) brišu se nakon 2 dana
   Dnevni upis usput drži besplatnu Supabase bazu budnom. */
'use strict';
const { core: C } = require('./core.cjs');
const DAY = 86400e3;

async function clean(store, now = Date.now()) {
  const cut = new Date(now - 90 * DAY).toISOString(), today = new Date(now).toISOString().slice(0, 10);
  const oldest = `${+today.slice(0, 4) - 1}-${today.slice(5, 7)}`;   // mjesec prije točno godinu dana
  let contacts = 0, months = 0;
  await store.remove('sec/*', new Date(now - 2 * DAY).toISOString());
  for (const v of C.VENUE_IDS) {
    for (const { k } of await store.list(`v/${v}/fb/*`)) {
      if (k.split('/')[3] < oldest) { await store.remove(k); months++; continue; }
      for (let i = 0; i < 5; i++) {
        const r = await store.getJSON(k); if (!r || !Array.isArray(r.data)) break;
        const old = r.data.filter(x => x.contact && x.createdAt < cut); if (!old.length) break;
        old.forEach(x => { x.contact = ''; x.hadContact = true; });
        if (await store.setJSON(k, r.data, r.etag)) { contacts += old.length; break; }
      }
    }
  }
  await store.setJSON('sys/clean', { at: new Date(now).toISOString(), contacts, months }, null);
  return { ok: true, contacts, months };
}

let last = null;   // najviše jedna provjera baze u 30 s po poslužitelju
async function health(store) {
  if (last && Date.now() - last.t < 30e3) return last.r;
  let r;
  try {
    const at = new Date().toISOString(); await store.setJSON('sys/health', { at }, null);
    const x = await store.getJSON('sys/health'), c = await store.getJSON('sys/clean');
    r = { ok: !!(x && x.data), db: !!(x && x.data), clean: (c && c.data && c.data.at) || null };
  } catch (e) { r = { ok: false, db: false }; }
  last = { t: Date.now(), r };
  return r;
}
module.exports = { clean, health };
