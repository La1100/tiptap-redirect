/* TipTap × BHT — "Uz ovu bocu ide": što se toči uz koju bocu.
   Nudi samo sokove koje taj lokal ima u cjeniku. Izvori parova (proizvođači i barski vodiči): tools/live/boce.izvori.md */
(function () {
  'use strict';
  // sok → kako ga prepoznati u cjeniku; redoslijed je redoslijed traženja
  const SOK = { cola: /^coca-cola$/, tonik: /^schweppes-tonic/, bitter: /^schweppes-bitter/, mandarina: /^schweppes-tangerine/, sprite: /^sprite$/, fanta: /^fanta-orange$/, naranca: /^(juicy|cappy)-naranca$|^cijedeni-sok$/, jabuka: /^(juicy|cappy)-jabuka$/, voda: /^romerquelle-gazirana|^rq-gaz-033$/ };
  const N = (hr, en) => ({ hr, en }), KRATKO = { cola: N('Coca-Cola', 'Coca-Cola'), tonik: N('Tonik', 'Tonic'), bitter: N('Bitter Lemon', 'Bitter Lemon'), mandarina: N('Mandarina', 'Tangerine'), sprite: N('Sprite', 'Sprite'), fanta: N('Fanta', 'Fanta'), naranca: N('Sok od naranče', 'Orange juice'), jabuka: N('Sok od jabuke', 'Apple juice'), voda: N('Mineralna', 'Sparkling water') };
  const CIST = N('Prvo je probaj čistu, uz led.', 'Try it neat first, over ice.');
  // [ime, parovi (prvi je najbolji), ukras u čaši, slamka, savjet, scena bez soka]
  const P = [
    [/single barrel/, ['cola', 'sprite'], null, 0, CIST, 1],
    [/gentleman/, ['cola', 'sprite', 'jabuka'], 'lemon', 0, CIST],
    [/jack daniel/, ['cola', 'sprite', 'jabuka'], 'lemon', 1, N('Čaša puna leda, cola i kriška limuna.', 'A glass full of ice, cola and a slice of lemon.')],
    [/jim beam/, ['cola', 'sprite', 'jabuka'], 'lemon', 1, N('Cola naglašava vaniliju i karamelu u burbonu.', 'Cola brings out the vanilla and caramel in the bourbon.')],
    [/jameson/, ['cola', 'jabuka', 'tonik'], 'lime', 1, N('Uz puno leda i krišku limete.', 'With plenty of ice and a slice of lime.')],
    [/johnnie|walker|chivas/, ['voda', 'sprite', 'cola'], 'lemon', 0, N('Mineralna i kriška limuna otvaraju okus viskija.', 'Sparkling water and a slice of lemon open up the whisky.')],
    [/altius/, ['voda', 'tonik'], null, 0, CIST, 1],
    [/grey goose|belvedere/, ['voda', 'tonik', 'naranca'], 'lime', 0, N('Mineralna, puno leda i kriška limete.', 'Sparkling water, plenty of ice and a slice of lime.')],
    [/borovnic/, ['sprite', 'voda', 'tonik'], 'lemon', 1, N('Sprite i kriška limuna prate okus borovnice.', 'Sprite and a slice of lemon suit the blueberry.')],
    [/vodka|absolut/, ['naranca', 'voda', 'tonik', 'bitter', 'fanta'], 'lemon', 1, N('Sok od naranče za slađe, mineralna i limun za lakše piće.', 'Orange juice for a sweeter drink, sparkling water and lemon for a lighter one.')],
    [/hendrick/, ['tonik', 'voda'], 'krastavac', 0, N('Tonik, puno leda i kriška krastavca.', 'Tonic, plenty of ice and a slice of cucumber.')],
    [/pink/, ['tonik', 'sprite', 'bitter'], 'lemon', 0, N('Tonik za suše, Sprite za slađe piće.', 'Tonic for a drier drink, Sprite for a sweeter one.')],
    [/\bgin\b|bombay|botanist/, ['tonik', 'bitter', 'sprite'], 'lime', 0, N('Tonik, puno leda i kriška limete.', 'Tonic, plenty of ice and a slice of lime.')],
    [/fiero/, ['tonik', 'voda'], 'orange', 0, N('Tonik, puno leda i kriška naranče.', 'Tonic, plenty of ice and a slice of orange.')],
    [/^martini/, ['tonik', 'voda', 'sprite'], 'lime', 0, N('Tonik, puno leda i kriška limete.', 'Tonic, plenty of ice and a slice of lime.')],
    [/bacardi|havana/, ['cola', 'naranca', 'sprite'], 'lime', 1, N('Cola, led i limeta: Cuba Libre za cijeli stol.', 'Cola, ice and lime: a Cuba Libre for the whole table.')],
    [/hennessy/, ['tonik', 'voda'], 'lime', 0, N('Čist, ili s tonikom i kriškom limete.', 'Neat, or with tonic and a slice of lime.')],
    [/stock/, ['cola', 'tonik'], 'lemon', 1, N('Cola, led i kriška limuna.', 'Cola, ice and a slice of lemon.')],
    [/tequil|tekil/, ['naranca', 'fanta', 'sprite'], 'lemon', 0, N('Uz sol i limun, a sok sa strane.', 'With salt and lemon, juice on the side.'), 1],
    [/southern/, ['sprite', 'cola', 'naranca'], 'lime', 1, N('Sprite, puno leda i kriška limete.', 'Sprite, plenty of ice and a slice of lime.')],
    [/jager/, ['naranca', 'fanta', 'cola', 'voda'], 'orange', 1, N('Ledeno hladan, uz krišku naranče.', 'Ice cold, with a slice of orange.')],
    [/pelinkovac/, ['naranca', 'mandarina', 'tonik'], 'orange', 0, N('Dobro ohlađen, uz led i krišku naranče.', 'Well chilled, with ice and a slice of orange.')],
    [/slivovic|sljivovic|travaric|william|viljam|visnjev|medica/, ['voda'], null, 0, N('Pije se čista i ohlađena, a mineralna ide sa strane.', 'Served neat and chilled, with sparkling water on the side.'), 1]
  ];
  const BIS = /vodka|absolut|goose|belvedere|\bgin\b|bombay|botanist|hendrick|blanca|william|viljam/;
  const fold = s => String(s || '').toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ime = it => fold(it.name && it.name.hr || it.name);
  let natrag = null;
  /** podaci za bocu ili null ako piće nema cijenu za bocu žestokog */
  function za(it, by) {
    const c = it.cat || {}; if (it.recipe || (it.icon || c.icon) !== 'spirit' || !it.prices.some(p => p.unit === 'bottle')) return null; const n = ime(it), r = P.find(q => q[0].test(n)); if (!r) return null;
    const ids = Object.keys(by), nadi = r[1].map(k => [by[ids.find(i => SOK[k].test(i) && by[i].prices.length)], k]).filter(x => x[0] && !x[0]._so).slice(0, 3), par = nadi.map(x => x[0]); if (!par.length) return null;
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
