/* TipTap × BHT — dorade cjenika gosta (samo produkcija; ubacuje ih tools/build_live.py, zamjene su u tools/bht_izgled.py)
   • TTD.ic        zlatne linijske ikone umjesto emojija
   • TTD.special   posebno radno vrijeme (blagdani): voditelj ga upisuje u upravi → Cjenik
   • TTD.fuzzy     tražilica koja oprašta tipfelere ("mohito" → Mojito)                      */
(function () {
  'use strict';
  const P = {
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    heart: '<path d="M12 20s-7-4.4-9-9.2C1.6 7.4 3.8 4 7.2 4c2 0 3.4 1.1 4.8 2.8C13.4 5.1 14.8 4 16.8 4c3.4 0 5.6 3.4 4.2 6.8C19 15.6 12 20 12 20z"/>',
    bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10z"/><path d="M10 20a2.2 2.2 0 0 0 4 0M12 4V2.5"/>',
    glass: '<path d="M6 4h12l-1.5 16h-9z"/><path d="M6.8 11h10.4"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    pin: '<path d="M12 21s-6-5.4-6-11a6 6 0 0 1 12 0c0 5.6-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'
  };
  const ic = k => `<svg class="ttd-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || ''}</svg>`;

  const DAY = { hr: ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
  const U = ['nedjelju', 'ponedjeljak', 'utorak', 'srijedu', 'četvrtak', 'petak', 'subotu'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const NAMES = { '12-24': ['Badnjak', 'Christmas Eve'], '12-25': ['Božić', 'Christmas Day'], '12-26': ['Sveti Stjepan', 'St Stephen’s Day'], '12-31': ['Stara godina', 'New Year’s Eve'], '01-01': ['Nova godina', 'New Year’s Day'], '01-06': ['Sveta tri kralja', 'Epiphany'] };
  const short = (d, en) => en ? `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}` : `${+d.slice(8)}. ${+d.slice(5, 7)}.`;

  const TTD = window.TTD = { ic, sp: {} };
  /** Radno vrijeme za dan udaljen k dana: undefined = redovno, null = zatvoreno, ['HH:MM','HH:MM'] = posebno. */
  TTD.special = k => { const x = TTD.sp[TT.addDays(TT.now().date, k)]; return !x ? undefined : x.closed ? null : [x.from, x.to]; };
  /** Zatvoreno ovog petka? (najava "uTvrđiranje petkom" se tada ne prikazuje) */
  TTD.friClosed = () => { const b = TT.biz(), w = TT.wd(b.date); if (w < 1 || w > 5) return false; const x = TTD.sp[TT.addDays(b.date, 5 - w)]; return !!(x && x.closed); };
  /** " · otvaramo sutra u 22:00" iz stanja openState() */
  /** uz akciju na boce: na što se popust odnosi (svaka rečenica u svom retku) */
  TTD.only = lg => `<em class="ponly"><i>${lg === 'en' ? 'Applies to bottles only.' : 'Vrijedi samo za boce.'}</i><i>${lg === 'en' ? 'Mixers at regular price.' : 'Dodaci su po redovnoj cijeni.'}</i></em>`;
  TTD.when = (s, lg) => {
    if (!s.at) return '';
    const en = lg === 'en', k = s.day || 0, d = TT.addDays(TT.now().date, k), w = TT.wd(d);
    if (!k) return en ? ` · opens at ${s.at}` : ` · otvaramo u ${s.at}`;
    if (k === 1) return en ? ` · opens tomorrow at ${s.at}` : ` · otvaramo sutra u ${s.at}`;
    if (k < 7) return en ? ` · opens ${DAY.en[w]} at ${s.at}` : ` · otvaramo u ${U[w]} u ${s.at}`;
    return en ? ` · opens ${short(d, true)} at ${s.at}` : ` · otvaramo ${short(d)} u ${s.at}`;
  };
  /** Popis posebnih dana u kartici "Radno vrijeme" (iduća tri tjedna). */
  TTD.hoursHTML = lg => {
    const en = lg === 'en', now = TT.biz().date, end = TT.addDays(now, 21);
    const L = Object.keys(TTD.sp).filter(d => d >= now && d <= end).sort(); if (!L.length) return '';
    return `<h4 class="ttd-sp">${en ? 'Holiday hours' : 'Posebno radno vrijeme'}</h4><table class="hours">${L.map(d => {
      const x = TTD.sp[d], n = NAMES[d.slice(5)];
      return `<tr class="${d === now ? 'today' : ''}"><td>${n ? n[en ? 1 : 0] : DAY[en ? 'en' : 'hr'][TT.wd(d)]}, ${short(d, en)}</td><td>${x.closed ? (en ? 'closed' : 'zatvoreno') : `${x.from} – ${x.to}`}</td></tr>`;
    }).join('')}</table>`;
  };

  /* udaljenost dviju riječi; prekida čim prijeđe dopušteno */
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let lo = i;
      for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); lo = Math.min(lo, c[j]); }
      if (lo > max) return max + 1;
      p = c;
    }
    return p[b.length];
  }
  TTD.fuzzy = (items, toks) => {
    if (!toks.length) return [];
    const near = (h, k) => {
      if (h.includes(k)) return true;
      if (k.length < 4) return false;
      const max = k.length > 6 ? 2 : 1;
      return h.split(/[^a-z0-9]+/).some(w => w.length > 2 && w[0] === k[0] && (dist(k, w, max) <= max || dist(k, w.slice(0, k.length), max) <= max));
    };
    return items.filter(it => toks.every(k => near(it._h, k)));
  };

  const s = document.createElement('style'); s.id = 'ttd-css'; s.textContent = `/*CSS*/`;
  (document.head || document.documentElement).appendChild(s);
})();
