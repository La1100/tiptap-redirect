# tiptapreviews.com

| Mapa | Adresa | Što je |
|---|---|---|
| `index.html`, `en.html` | tiptapreviews.com, /en | TipTap: glavna stranica na hrvatskom i engleskom; upiti iz obrasca idu preko FormSubmita na tiptapbus@gmail.com |
| `privatnost.html`, `privacy.html` | /privatnost, /privacy | Politika privatnosti (HR, EN) |
| `media/`, `tiptap-og.jpg`, `tiptap-og-en.jpg` | /media/… | Videi i slike četiri paketa, slike za pregled poveznice na mrežama |
| `demo.html` | /demo | Stariji primjer za kupce (engleski) |
| `api/` | tiptapreviews.com/‹kod› | preusmjeravanje NFC/QR kartica (kodovi su u Google tablici) |
| `demo/` | /demo/ | BHT: Bure Bar, Brooklyn, Q Club, Kafanica, kartice za sastanak, pregled za direktore (puni demo, sa svim dodacima) |
| `v/`, `api/tt.js`, `lib/tt/` | /v/‹lokal›/, /v/grupa/ | BHT: pravi sustav prema ugovorenom paketu (`tools/bht_paket.py`); gradi se s `python3 tools/build_live.py` |
| `lib/tt/guard.cjs`, `lib/tt/odrzavanje.cjs` | /api/tt?job=health | BHT: zaštita od zlouporabe, automatsko brisanje podataka gostiju (cron) i provjera rada; provjera: `node tools/test/zastita.cjs` |
| `lib/tt/report.cjs`, `tools/live/izvjestaj.*` | /v/grupa/izvjestaj/ | BHT: mjesečni izvještaj za direktore (PIN direktora); Google ocjene automatski uz `GOOGLE_PLACES_KEY` u Vercelu, inače ručno s `?uredi=1` |
| `kosnica/` | /kosnica/ | Košnica Gastro Pub, Šabac |
| `ultra-caffe/` | /ultra-caffe/ | Ultra Caffe Zrenjanin — meni sa rastavljanjem jela i pića, rezervacije na tlocrtu, uprava (TipTap demo) |
| `osjecki-taxi/` | /osjecki-taxi | Osječki taxi |
| `studio-charm/` | /studio-charm | Studio Charm, Osijek |
| `vela/` | /vela | VELA Charging Case (privremeno ovdje, kasnije na vlastitu domenu) |

`vercel.json` drži čiste adrese, stare adrese (`*.html`, stari Bure) i preusmjeravanje kartica.
