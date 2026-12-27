/* TipTap × BHT — "Uz ovu bocu ide": što se toči uz koju bocu.
   Nudi samo sokove koje taj lokal ima u cjeniku. Izvori parova (proizvođači i barski vodiči): tools/live/boce.izvori.md */
(function () {
  'use strict';
  // sok → kako ga prepoznati u cjeniku; redoslijed je redoslijed traženja
  const SOK = { cola: /^coca-cola$/, zero: /^coca-cola-zero/, tonik: /^schweppes-tonic/, naranca: /^(juicy|cappy)-naranca$|^cijedeni-sok$/, voda: /^romerquelle-gazirana|^rq-gaz-033$/ };
  const N = (hr, en) => ({ hr, en }), KRATKO = { cola: N('Coca-Cola', 'Coca-Cola'), zero: N('Coca-Cola Zero', 'Coca-Cola Zero'), tonik: N('Tonik', 'Tonic'), naranca: N('Sok od naranče', 'Orange juice'), voda: N('Mineralna', 'Sparkling water') };
  const CIST = N('Prvo je probaj čistu, uz led.', 'Try it neat first, over ice.');
  // samo osnovno (Lario, 27. 12.): uz Jack ne ide Sprite, uz rum ne ide sok od naranče; uz colu se uvijek nudi i Cola Zero
  // [ime, parovi (prvi je glavni), ukras u čaši, slamka, savjet, scena bez soka]
  const COLA = N('Puno leda, cola i kriška limuna.', 'Plenty of ice, cola and a slice of lemon.'), TONIK = N('Puno leda, tonik i kriška limete.', 'Plenty of ice, tonic and a slice of lime.');
  const P = [
    [/single barrel/, ['cola'], null, 0, CIST, 1],
    [/gentleman/, ['cola'], 'lemon', 0, COLA],
    [/jack daniel|jim beam|stock/, ['cola'], 'lemon', 1, COLA],
    [/jameson|southern|bacardi|havana/, ['cola'], 'lime', 1, N('Puno leda, cola i kriška limete.', 'Plenty of ice, cola and a slice of lime.')],
    [/red label/, ['cola', 'voda'], 'lemon', 1, COLA],
    [/johnnie|walker|chivas/, ['voda', 'cola'], 'lemon', 0, N('Puno leda, mineralna i kriška limuna.', 'Plenty of ice, sparkling water and a slice of lemon.')],
    [/altius/, ['voda'], null, 0, CIST, 1],
    [/grey goose|belvedere/, ['voda', 'naranca'], 'lime', 0, N('Puno leda, mineralna i kriška limete.', 'Plenty of ice, sparkling water and a slice of lime.')],
    [/borovnic/, ['voda'], 'lemon', 1, N('Puno leda, mineralna i kriška limuna.', 'Plenty of ice, sparkling water and a slice of lemon.')],
    [/vodka|absolut/, ['naranca', 'voda'], 'lemon', 1, N('Sok od naranče za slađe, mineralna za lakše piće.', 'Orange juice for a sweeter drink, sparkling water for a lighter one.')],
    [/hendrick/, ['tonik'], 'krastavac', 0, N('Puno leda, tonik i kriška krastavca.', 'Plenty of ice, tonic and a slice of cucumber.')],
    [/\bgin\b|bombay|botanist|^martini(?! fiero)|hennessy/, ['tonik'], 'lime', 0, TONIK],
    [/fiero|pelinkovac/, ['tonik'], 'orange', 0, N('Puno leda, tonik i kriška naranče.', 'Plenty of ice, tonic and a slice of orange.')],
    [/jager/, ['cola'], 'orange', 1, N('Ledeno hladan, sam ili uz colu.', 'Ice cold, on its own or with cola.')],
    [/tequil|tekil/, ['naranca'], 'lemon', 0, N('Uz sol i limun, a sok sa strane.', 'With salt and lemon, juice on the side.'), 1],
    [/slivovic|sljivovic|travaric|william|viljam|visnjev|medica/, ['voda'], null, 0, N('Pije se čista i ohlađena, a mineralna ide sa strane.', 'Served neat and chilled, with sparkling water on the side.'), 1]
  ];
  const BIS = /vodka|absolut|goose|belvedere|\bgin\b|bombay|botanist|hendrick|blanca|william|viljam/;
  const fold = s => String(s || '').toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ime = it => fold(it.name && it.name.hr || it.name);
  let natrag = null;
  /** podaci za bocu ili null ako piće nema cijenu za bocu žestokog */
  function za(it, by) {
    const c = it.cat || {}; if (it.recipe || (it.icon || c.icon) !== 'spirit' || !it.prices.some(p => p.unit === 'bottle')) return null; const n = ime(it), r = P.find(q => q[0].test(n)); if (!r) return null;
    const ids = Object.keys(by), nadi = r[1].flatMap(k => k === 'cola' ? ['cola', 'zero'] : [k]).map(k => [by[ids.find(i => SOK[k].test(i) && by[i].prices.length)], k]).filter(x => x[0] && !x[0]._so).slice(0, 3), par = nadi.map(x => x[0]); if (!par.length) return null;
    return { par, zove: nadi.map(x => KRATKO[x[1]]), garn: r[2], straw: r[3], tip: r[4], neat: !!r[5], clear: BIS.test(n) && !/pink|borovnic/.test(n), glass: it.prices.some(p => p.unit === 'glass') };
  }
  function html(it, h) {
    const { by, L, esc, nm, money, thumb, lang, svg } = h, hr = lang === 'hr'; let o = '';
    if (natrag && natrag.to === it.id && by[natrag.id]) { o += `<button type="button" class="ttp-back" data-ttp="${esc(natrag.id)}" data-back="1">${svg} <span>${hr ? 'Natrag na' : 'Back to'} ${esc(nm(by[natrag.id]))}</span></button>`; }
    const p = za(it, by); if (!p) return o;
    const cij = x => { const q = x.prices.find(p => p.unit === 'bottle') || x.prices[0], M = window.TTM; return money((M && M.shown ? M.shown(q, x) : q).eur); };
    return o + `<div class="box ttp"><h4>${hr ? 'Uz ovu bocu ide' : 'Goes well with'}</h4><div class="ttp-l n${p.par.length}">${p.par.map((x, i) => `<button type="button" class="ttp-i${i ? '' : ' top'}" data-ttp="${esc(x.id)}" data-od="${esc(it.id)}"><span class="ph">${thumb(x)}</span><b>${esc(L(p.zove[i]))}</b><small>${cij(x)}</small></button>`).join('')}</div><p class="ttp-t">${esc(L(p.tip))}</p></div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ttp]'); if (!b || !window.TTM) return; const it = TTM.BYID[b.dataset.ttp]; if (!it) return; e.preventDefault(); e.stopPropagation();
    natrag = b.dataset.back ? null : { id: b.dataset.od, to: it.id }; TTM.openDetail(it);
  }, true);
  window.TTP = { za, html };
})();
