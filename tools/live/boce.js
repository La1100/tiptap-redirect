/* TipTap × BHT — "Preporučujemo uz bocu": što se toči uz koju bocu.
   Nudi samo sokove koje taj lokal ima u cjeniku. Popis je Lariov; ostali izvori: tools/live/boce.izvori.md */
(function () {
  'use strict';
  const N = (hr, en) => ({ hr, en });
  // piće → [kako ga prepoznati u cjeniku, kratko ime]; bez cijene u cjeniku ne nudi se (osim soli, limuna i obične vode); Q Club zasad nema štrukani limun (Lario, 28. 12.)
  const PICE = {
    cola: [/^coca-cola$/, N('Coca-Cola', 'Coca-Cola')], zero: [/^coca-cola-zero/, N('Coca-Cola Zero', 'Coca-Cola Zero')], tonik: [/^schweppes-tonic/, N('Tonik', 'Tonic')], bitter: [/^schweppes-bitter/, N('Bitter Lemon', 'Bitter Lemon')],
    jabuka: [/^(juicy|cappy)-jabuka$/, N('Sok od jabuke', 'Apple juice')], naranca: [/^(juicy|cappy)-naranca$/, N('Sok od naranče', 'Orange juice')], ribiz: [/^(juicy|cappy)-(crni-)?ribiz$/, N('Crni ribiz', 'Black-currant')],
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
  const VOTKA = ['jabuka', 'naranca', 'ribiz', 'voda', 'strukani', 'rb', 'rbsf', 'peach', 'bitter', 'tonik'];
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
    [/hendrick/, ['tonik'], 'krastavac', 0, N('Puno leda, tonik i kriška krastavca.', 'Ice, tonic and a slice of cucumber.'), 'tonik'],
    [/\bgin\b|bombay|botanist/, ['tonik'], 'lime', 0, N('Puno leda, tonik i kriška limete.', 'Ice, tonic and a slice of lime.'), 'tonik'],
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
  let natrag = null;
  /** podaci za bocu ili null ako piće nema cijenu za bocu žestokog */
  function za(it, by) {
    const c = it.cat || {}; if (it.recipe || (it.icon || c.icon) !== 'spirit' || !it.prices.some(p => p.unit === 'bottle')) return null; const n = ime(it), r = P.find(q => q[0].test(n)); if (!r) return null;
    const ids = Object.keys(by), u = k => { const x = PICE[k][0] && by[ids.find(i => PICE[k][0].test(i) && by[i].prices.length)]; return x && !x._so ? x : null; };
    // Q Club okuse Red Bulla ima u ponudi za stol, a u cjeniku su pod jednim imenom
    const okus = k => { if (k !== 'rbsf' && k !== 'peach') return null; const c = (window.TT_COMBOS || []).find(c => c.imgs && c.imgs[k]), x = c && u('rb'); return x ? { it: x, src: c.imgs[k].src } : null; };
    // Bure Bar ima Red Bull Peach (Lario, 28. 12.), u cjeniku je pod imenom Red Bull; cijena je ista kao za ostale okuse
    const bure = ((window.TT_COMBOS || [])[0] || {}).theme === 'pilot';
    const par = r[1].map(k => { const x = u(k); if (x) return { k, it: x }; const o = okus(k); if (o) return Object.assign({ k }, o); if (k === 'peach' && bure && u('rb')) return { k, it: u('rb'), src: '/v/hi/red-bull-peach.webp' }; return IKONA[k] ? { k } : null; }).filter(Boolean);
    const mix = (r[5] || '').split(' ').filter(Boolean).map(u).find(Boolean) || null;
    return { par: par.map(x => Object.assign(x, { ime: PICE[x.k][1] })), mix, garn: r[2], straw: r[3], tip: r[4], neat: !mix, clear: BIS.test(n) && !/pink|borovnic/.test(n), glass: it.prices.some(p => p.unit === 'glass') };
  }
  function html(it, h) {
    const { by, L, esc, nm, money, thumb, lang, svg } = h, hr = lang === 'hr'; let o = '';
    if (natrag && natrag.to === it.id && by[natrag.id]) { o += `<button type="button" class="ttp-back" data-ttp="${esc(natrag.id)}" data-back="1">${svg} <span>${hr ? 'Natrag na' : 'Back to'} ${esc(nm(by[natrag.id]))}</span></button>`; }
    const p = za(it, by); if (!p || !p.par.length) return o;
    const cij = x => { const q = x.prices.find(p => p.unit === 'bottle') || x.prices[x.prices.length - 1], M = window.TTM; return money((M && M.shown ? M.shown(q, x) : q).eur); }, n = p.par.length;
    const pl = (x, i) => { const cl = `ttp-i${!i && n < 4 && x.it && n > 1 ? ' top' : ''}${x.it || x.src ? '' : ' ik'}`, sl = x.src ? `<img src="${esc(x.src)}" alt="">` : x.it ? thumb(x.it) : IKONA[x.k], t = `<span class="ph">${sl}</span><b>${esc(L(x.ime))}</b>`; return x.it ? `<button type="button" class="${cl}" data-ttp="${esc(x.it.id)}" data-od="${esc(it.id)}">${t}<small>+ ${cij(x.it)}</small></button>` : `<div class="${cl}">${t}</div>`; };
    return o + `<div class="box ttp"><h4>${hr ? 'Preporučujemo uz bocu' : 'We recommend with it'}</h4>${p.par.some(x => x.it) ? `<p class="ttp-n">${hr ? 'Nije uključeno u cijenu boce.' : 'Not included in the bottle price.'}</p>` : ''}<div class="ttp-l ${n > 2 ? `puno o${n % 2}` : 'n' + n}">${p.par.map(pl).join('')}</div>${p.tip ? `<p class="ttp-t">${esc(L(p.tip))}</p>` : ''}</div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ttp]'); if (!b || !window.TTM) return; const it = TTM.BYID[b.dataset.ttp]; if (!it) return; e.preventDefault(); e.stopPropagation();
    natrag = b.dataset.back ? null : { id: b.dataset.od, to: it.id }; TTM.openDetail(it);
  }, true);
  window.TTP = { za, html };
})();
