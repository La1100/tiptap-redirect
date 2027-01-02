/* TipTap × BHT — "Preporučujemo uz bocu": što se toči uz koju bocu.
   Nudi samo sokove koje taj lokal ima u cjeniku. Popis je Lariov; ostali izvori: tools/live/boce.izvori.md */
(function () {
  'use strict';
  const N = (hr, en) => ({ hr, en });
  // piće → [kako ga prepoznati u cjeniku, kratko ime]; bez cijene u cjeniku ne nudi se (osim soli, limuna i obične vode); Q Club zasad nema štrukani limun (Lario, 28. 12.)
  const PICE = {
    cola: [/^coca-cola$/, N('Coca-Cola', 'Coca-Cola')], zero: [/^coca-cola-zero/, N('Coca-Cola Zero', 'Coca-Cola Zero')], tonik: [/^schweppes-tonic/, N('Tonik', 'Tonic')], bitter: [/^schweppes-bitter/, N('Bitter Lemon', 'Bitter Lemon')], tang: [/^schweppes-tangerine$/, N('Tangerine', 'Tangerine')],
    jabuka: [/^(juicy|cappy)-jabuka$/, N('Jabuka', 'Apple')], naranca: [/^(juicy|cappy)-naranca$/, N('Naranča', 'Orange')], ribiz: [/^(juicy|cappy)-(crni-)?ribiz$/, N('Crni ribiz', 'Blackcurrant')], marelica: [/^(juicy|cappy)-marelica$/, N('Marelica', 'Apricot')], jagoda: [/^(juicy|cappy)-jagoda$/, N('Jagoda', 'Strawberry')],
    voda: [/^romerquelle-gazirana|^rq-gaz-033$/, N('Mineralna', 'Sparkling water')], obicna: [/^romerquelle-negazirana|^rq-neg-033$/, N('Obična voda', 'Still water')], strukani: [/^strukani-limun$/, N('Štrukani limun', 'Squeezed lemon')],
    rb: [/^red-bull$/, N('Red Bull', 'Red Bull')], rbsf: [/^red-bull-(sugarfree|sf)$/, N('Red Bull Sugarfree', 'Red Bull Sugarfree')], peach: [/^red-bull-peach$/, N('Red Bull Peach', 'Red Bull Peach')], sol: [null, N('Sol', 'Salt')], limun: [null, N('Limun', 'Lemon')]
  };
  const crtez = d => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IKONA = {
    sol: crtez('<path d="M17 16h14l3 22a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z"/><path d="M17 16c0-6 3-9 7-9s7 3 7 9"/><path d="M21 11.5h.01M24 10h.01M27 11.5h.01" stroke-width="2.4"/><path d="M15.4 28h17.2"/>'),
    limun: crtez('<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="13.4"/><path d="M24 24V10.6M24 24l11.6-6.7M24 24l11.6 6.7M24 24v13.4M24 24l-11.6 6.7M24 24l-11.6-6.7"/>'),
    obicna: crtez('<path d="M13 8h22l-3 32a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2z"/><path d="M14.2 20c3.3-2 6.5 2 9.8 0s6.5-2 9.8 0"/>')
  };
  /* Lariov popis (27. 12.), ne mijenjati bez njega. Cijeđenog soka nema u noćnoj smjeni, pa se uz boce ne nudi (28. 12.).
     [ime, što ide uz bocu, ukras u čaši, slamka, savjet, što se toči u animaciji (null = samo boca)] */
  /* Lario (2. 1. 2027.): uz votku četiri uredne skupine umjesto niza kartica; u skupini je jedna slika svih okusa koje lokal ima.
     Skinny Bitch = štrukani limun + mineralna, cijena je zbroj; gdje nema štrukanog limuna (Q Club, Brooklyn) ostaje mineralna */
  const PO = N('po želji', 'of your choice');
  const SKUP = {
    sok: { ime: N('Prirodni sok', 'Fruit juice'), pod: PO, k: ['naranca', 'jabuka', 'ribiz', 'marelica', 'jagoda'] },
    bull: { ime: N('Red Bull', 'Red Bull'), pod: PO, k: ['rb', 'rbsf', 'peach'] },
    skinny: { ime: N('Skinny Bitch', 'Skinny Bitch'), pod: N('limun + mineralna', 'lemon + sparkling'), k: ['strukani', 'voda'], zbroj: 1 },
    schw: { ime: N('Schweppes', 'Schweppes'), pod: PO, k: ['tonik', 'bitter', 'tang'] }
  };
  const VOTKA = ['sok', 'bull', 'skinny', 'schw'], GIN = ['tonik', 'bitter', 'tang'];
  const COLA = N('Puno leda i cola.', 'Plenty of ice and cola.'), V = N('Puno leda i kriška limuna.', 'Plenty of ice and a slice of lemon.');
  const CIST = N('Prvo ga probaj čistog, uz led.', 'Try it neat first, over ice.'), C2 = ['cola', 'zero'];
  const P = [
    [/single barrel/, C2, null, 0, CIST, null],
    // Lario (28. 12.): muška pića (viski, rum, Stock, pelinkovac) bez limuna i bez slamke u čaši; uz Jäger ide limun, uz Black Label Cola Zero, uz Red Label cola
    [/gentleman|jack daniel|jim beam|stock|jameson|southern|bacardi|havana/, C2, null, 0, COLA, 'cola'],
    [/red label/, ['cola'], null, 0, COLA, 'cola'],
    [/black label/, ['zero'], null, 0, N('Puno leda i Cola Zero.', 'Plenty of ice and Coke Zero.'), 'zero'],
    [/johnnie|walker|chivas/, ['voda', 'cola', 'zero'], null, 0, N('Puno leda i mineralna.', 'Plenty of ice and sparkling water.'), 'voda'],
    [/altius/, VOTKA, null, 0, V, null],
    [/grey goose|belvedere/, VOTKA, 'lemon', 0, V, 'voda'],
    [/vodka|absolut/, VOTKA, 'lemon', 1, V, 'jabuka naranca ribiz'],
    // Lario (2. 1. 2027.): uz gin idu limun i slamke; Hendrick's uz to ima i krastavac u čaši
    [/hendrick/, GIN, 'lemon', 1, N('Puno leda, tonik, limun i kriška krastavca.', 'Ice, tonic, lemon and a slice of cucumber.'), 'tonik', 'krastavac'],
    [/\bgin\b|bombay|botanist/, GIN, 'lemon', 1, N('Puno leda, tonik i kriška limuna.', 'Ice, tonic and a slice of lemon.'), 'tonik'],
    [/hennessy/, [], null, 0, null, null],
    [/fiero/, [], 'orange', 0, null, null],
    [/^martini/, [], 'lemon', 0, null, null],
    [/pelinkovac/, ['cola', 'zero', 'strukani'], null, 0, N('Dobro ohlađen, uz puno leda.', 'Well chilled, with plenty of ice.'), 'cola'],
    [/jager/, ['cola', 'zero', 'strukani'], 'lemon', 0, N('Ledeno hladan, uz krišku limuna.', 'Ice cold, with a slice of lemon.'), 'cola'],
    [/tequil|tekil/, ['sol', 'limun'], 'lemon', 0, null, null],
    [/slivovic|sljivovic|travaric|william|viljam|visnjev|medica/, ['obicna'], null, 0, N('Čista i ohlađena, voda sa strane.', 'Neat and chilled, water on the side.'), null]
  ];
  const BIS = /vodka|absolut|goose|belvedere|\bgin\b|bombay|botanist|hendrick|blanca|william|viljam/;
  const fold = s => String(s || '').toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ime = it => fold(it.name && it.name.hr || it.name);
  let natrag = null, otv = null;
  /** podaci za bocu ili null ako piće nema cijenu za bocu žestokog */
  function za(it, by) {
    const c = it.cat || {}; if (it.recipe || (it.icon || c.icon) !== 'spirit' || !it.prices.some(p => p.unit === 'bottle')) return null; const n = ime(it), r = P.find(q => q[0].test(n)); if (!r) return null;
    const ids = Object.keys(by), u = k => { const x = PICE[k][0] && by[ids.find(i => PICE[k][0].test(i) && by[i].prices.length)]; return x && !x._so ? x : null; };
    // Q Club okuse Red Bulla ima u ponudi za stol, a u cjeniku su pod jednim imenom
    const okus = k => { if (k !== 'rbsf' && k !== 'peach') return null; const c = (window.TT_COMBOS || []).find(c => c.imgs && c.imgs[k]), x = c && u('rb'); return x ? { it: x, src: c.imgs[k].src } : null; };
    // Bure Bar ima Red Bull Peach (Lario, 28. 12.), u cjeniku je pod imenom Red Bull; cijena je ista kao za ostale okuse
    const bure = ((window.TT_COMBOS || [])[0] || {}).theme === 'pilot';
    const jedno = k => { const x = u(k); if (x) return { k, it: x }; const o = okus(k); if (o) return Object.assign({ k }, o); if (k === 'peach' && bure && u('rb')) return { k, it: u('rb'), src: '/v/hi/red-bull-peach.webp' }; return IKONA[k] ? { k } : null; }, spoj = ks => ks.map(jedno).filter(Boolean).map(x => Object.assign(x, { ime: PICE[x.k][1] }));
    const par = r[1].flatMap(k => { const g = SKUP[k]; if (!g) return spoj([k]); const l = spoj(g.k); if (g.zbroj && l.length < g.k.length) return l.filter(x => x.k === 'voda'); return l.length > 1 ? [{ g: k, ime: g.ime, pod: g.pod, zbroj: g.zbroj, l }] : l; });
    const mix = (r[5] || '').split(' ').filter(Boolean).map(u).find(Boolean) || null;
    return { par, skup: r[1] === VOTKA, mix, garn: r[2], straw: r[3], unutra: r[6] || null, tip: r[4], neat: !mix, clear: BIS.test(n) && !/pink|borovnic/.test(n), glass: it.prices.some(p => p.unit === 'glass') };
  }
  function html(it, h) {
    const { by, L, esc, nm, money, thumb, lang, svg } = h, hr = lang === 'hr'; let o = '';
    if (natrag && natrag.to === it.id && by[natrag.id]) { o += `<button type="button" class="ttp-back" data-ttp="${esc(natrag.id)}" data-back="1">${svg} <span>${hr ? 'Natrag na' : 'Back to'} ${esc(nm(by[natrag.id]))}</span></button>`; }
    const c0 = x => x.prices.find(p => p.unit === 'bottle') || x.prices[x.prices.length - 1], M = window.TTM, eur = x => { const q = c0(x); return (M && M.shown ? M.shown(q, x) : q).eur; }, p = za(it, by), n = p ? p.par.length : 0;
    // Lario (2. 1. 2027.): uz Aperol stoji da je najpopularniji za Aperol Spritz
    const as = it.id === 'aperol' && by['aperol-spritz']; if (as) return o + `<div class="box ttp"><h4>${hr ? 'Preporučujemo' : 'We recommend'}</h4><p class="ttp-n">${hr ? 'Najpopularniji je za Aperol Spritz.' : 'Most popular in an Aperol Spritz.'}</p><div class="ttp-l n1"><button type="button" class="ttp-i" data-ttp="aperol-spritz" data-od="aperol"><span class="ph">${thumb(as)}</span><b>${esc(nm(as))}</b><small>${money(eur(as))}</small></button></div></div>`;
    if (!p || !p.par.length) return o;
    const sl = x => x.src ? `<img src="${esc(x.src)}" alt="">` : x.it ? thumb(x.it) : IKONA[x.k], nas = `<h4>${hr ? 'Preporučujemo uz bocu' : 'We recommend with it'}</h4>`, np = `<p class="ttp-n">${hr ? 'Nije uključeno u cijenu boce.' : 'Not included in the bottle price.'}</p>`, kraj = `${p.tip ? `<p class="ttp-t">${esc(L(p.tip))}</p>` : ''}</div>`;
    if (p.skup) {
      // prvi okus stoji u sredini i naprijed, ostali lijevo i desno iza njega
      const slika = l => { const v = []; l.forEach((x, i) => { if (i % 2) v.unshift([x, i]); else v.push([x, i]); }); return `<span class="ph">${v.map(([x, i]) => `<span style="--d:${l.length === 2 ? 0 : Math.ceil(i / 2)}">${sl(x)}</span>`).join('')}</span>`; };
      const cj = g => { const v = g.l.map(x => eur(x.it)); if (g.zbroj) return money(v.reduce((a, b) => a + b, 0)); const a = Math.min(...v), b = Math.max(...v); return a === b ? money(a) : `${money(a)} ${hr ? 'do' : 'to'} ${money(b)}`; };
      const dolje = svg.replace(/<path[^>]*>/, '<path d="M6 9l6 6 6-6"/>'), desno = svg.replace(/<path[^>]*>/, '<path d="M9 6l6 6-6 6"/>');
      const kar = (x, i) => { if (!x.g) return `<button type="button" class="ttg" data-ttp="${esc(x.it.id)}" data-od="${esc(it.id)}">${slika([x])}<b>${esc(L(x.ime))}</b><i>${esc(c0(x.it).vol || '')}</i><small>+ ${money(eur(x.it))}</small></button>`;
        const on = otv === it.id + x.g, id = 'ttg-' + x.g; return `<button type="button" class="ttg" data-ttg="${x.g}" data-od="${esc(it.id)}" aria-expanded="${on}" aria-controls="${id}">${slika(x.l)}<b>${esc(L(x.ime))}</b><i>${esc(L(x.pod))}</i><small>+ ${cj(x)}${dolje}</small></button><div class="ttg-p s${i % 2}" id="${id}" role="group" aria-label="${esc(L(x.ime))}"${on ? '' : ' hidden'}>${x.l.map(y => `<button type="button" data-ttp="${esc(y.it.id)}" data-od="${esc(it.id)}"><span class="ph">${sl(y)}</span><b>${esc(L(y.ime))}</b><small>${x.zbroj ? '' : '+ '}${money(eur(y.it))}</small>${desno}</button>`).join('')}</div>`; };
      return o + `<div class="box ttp">${nas}${np}<div class="ttg-l o${n % 2}">${p.par.map(kar).join('')}</div>${kraj}`;
    }
    const tri = n === 3 && p.par.every(x => L(x.ime).length < 13);
    const pl = (x, i) => { const cl = `ttp-i${!i && n < 4 && x.it && n > 1 ? ' top' : ''}${x.it || x.src ? '' : ' ik'}`, t = `<span class="ph">${sl(x)}</span><b>${esc(L(x.ime))}</b>`; return x.it ? `<button type="button" class="${cl}" data-ttp="${esc(x.it.id)}" data-od="${esc(it.id)}">${t}<small>+ ${money(eur(x.it))}</small></button>` : `<div class="${cl}">${t}</div>`; };
    return o + `<div class="box ttp">${nas}${p.par.some(x => x.it) ? np : ''}<div class="ttp-l ${n > 2 && !tri ? `puno o${n % 2}` : 'n' + n}">${p.par.map(pl).join('')}</div>${kraj}`;
  }
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-ttg]'); if (!g) return; e.preventDefault(); e.stopPropagation();
    const on = g.getAttribute('aria-expanded') !== 'true'; otv = on ? g.dataset.od + g.dataset.ttg : null;
    g.parentNode.querySelectorAll('[data-ttg]').forEach(b => { const a = b === g && on; b.setAttribute('aria-expanded', String(a)); document.getElementById(b.getAttribute('aria-controls')).hidden = !a; });
    if (on) requestAnimationFrame(() => document.getElementById(g.getAttribute('aria-controls')).scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ttp]'); if (!b || !window.TTM) return; const it = TTM.BYID[b.dataset.ttp]; if (!it) return; e.preventDefault(); e.stopPropagation();
    natrag = b.dataset.back ? null : { id: b.dataset.od, to: it.id }; TTM.openDetail(it);
  }, true);
  window.TTP = { za, html };
})();
