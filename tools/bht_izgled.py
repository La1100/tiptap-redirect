"""TipTap × BHT — dorade izgleda i sadržaja prije postavljanja kartica (23. 12. 2026.).

Isti oblik kao tools/bht_paket.py: (staro, novo, broj pojavljivanja ili {lokal: broj}).
  GUEST  cjenik gosta      (uz tools/live/izgled.js i izgled.css)
  ADMIN  uprava lokala     (kartica "Posebno radno vrijeme")
  CORE   server + stranice (spremanje posebnih dana; najava večeri sama istekne)
Demo ostaje kakav jest.
"""
import hashlib
import os

HERE = os.path.dirname(os.path.abspath(__file__))
TABLES = {'q-club': 1, 'kafanica': 1, 'bure-bar': 1}   # lokali s ponudama za stol
OTHERS = {'q-club': 1, 'kafanica': 1, 'brooklyn': 1}   # noviji predložak cjenika (Bure Bar ima stariji)
OTHERS_2 = {k: 2 for k in OTHERS}


def script():
    js = open(os.path.join(HERE, 'live', 'izgled.js'), encoding='utf-8').read()
    css = open(os.path.join(HERE, 'live', 'izgled.css'), encoding='utf-8').read()
    bar = open(os.path.join(HERE, 'live', 'bar3d.js'), encoding='utf-8').read().replace('__BAR3D__', '/v/bar/' + bar3d()[0])
    boce = open(os.path.join(HERE, 'live', 'boce.js'), encoding='utf-8').read(); css += open(os.path.join(HERE, 'live', 'boce.css'), encoding='utf-8').read()
    return js.replace('/*CSS*/', '\n' + css) + '</script>\n<script>\n' + boce + '</script>\n<script>\n' + bar + '</script>\n<script>\n'


def bar3d():
    """3D bar (izvor: tools/bar3d, `npm run build`) → v/bar/bar3d.<hash>.js, zajednički za sva 4 cjenika."""
    b = open(os.path.join(HERE, 'live', 'bar3d.bundle.js'), 'rb').read()
    return 'bar3d.' + hashlib.sha256(b).hexdigest()[:10] + '.js', b


def config(cfg):
    """"uTvrđiranje petkom": tema, piće i DJ iz dema (Halloween) nisu stalni; na pravom cjeniku stoji samo ono što voditelj upiše."""
    if 'fort' in cfg:
        ev = cfg.get('ev') or {}
        cfg['fort'] = {**cfg['fort'], 'theme': {'hr': '', 'en': ''}, 'welcome': {'hr': '', 'en': ''}, 'dj': {'hr': ev.get('hr', ''), 'en': ev.get('en', '')}}
    return cfg


CORE = [
    ("async function getMenu(store) { return { ok: true, menu: await read(store, 'menu', EMPTY_MENU) }; }",
     "/** Najava večeri vrijedi do kraja vikenda (Bure Bar: do kraja petka), da stara tema ne ostane u cjeniku. */\n"
     "function tonightOver(x) {\n"
     "  if (!x.at) return false;\n"
     "  const n = bizNow().date, end = x.fort ? 6 : 1; let d = addDays(x.at, end === 1 ? 2 : 1);\n"
     "  while (weekday(d) !== end) d = addDays(d, 1);\n"
     "  return n >= d;\n"
     "}\n"
     "async function getMenu(store) {\n"
     "  const m = { ...await read(store, 'menu', EMPTY_MENU) }, y = bizNow().date;\n"
     "  if (m.tonight && tonightOver(m.tonight)) delete m.tonight;\n"
     "  if (m.special) m.special = Object.fromEntries(Object.entries(m.special).filter(([d]) => d >= y));\n"
     "  return { ok: true, menu: m };\n"
     "}", 1),
    ("m.tonight.fort ? { fort: 1 } : {});\n  }\n",
     "m.tonight.fort ? { fort: 1 } : {});\n"
     "    if (out.tonight) {   // dan upisa: ostaje isti dok se tekst ne promijeni\n"
     "      const key = x => JSON.stringify([x.txt || '', x.from || '', x.welcome || '', x.dj || '']), old = (await read(store, 'menu', EMPTY_MENU)).tonight;\n"
     "      out.tonight.at = old && old.at && key(old) === key(out.tonight) ? old.at : bizNow().date;\n"
     "    }\n"
     "  }\n"
     "  if (m.special && typeof m.special === 'object') {   // posebno radno vrijeme (blagdani): { 'YYYY-MM-DD': { closed: 1 } | { from, to } }\n"
     "    const okT = s => /^([01]\\d|2[0-4]):[0-5]\\d$/.test(s || ''), sp = {}, y = bizNow().date;\n"
     "    for (const [d, x] of Object.entries(m.special).slice(0, 60)) if (isDate(d) && d >= y && x) { if (x.closed) sp[d] = { closed: 1 }; else if (okT(x.from) && okT(x.to)) sp[d] = { from: x.from, to: x.to }; }\n"
     "    if (Object.keys(sp).length) out.special = sp;\n"
     "  }\n", 1),
]

BURE_AKCIJA = r"""const BPW={days:[5,6],from:'19:00',to:'22:30',pct:30};
const bmin=x=>+x.slice(0,2)*60+ +x.slice(3);
const promoLive=()=>{const z=zg();return BPW.days.includes(z.wd)&&z.min>=bmin(BPW.from)&&z.min<bmin(BPW.to);};
const shown=(p,it)=>it&&it.cat&&it.cat.promo&&p.unit==='bottle'&&promoLive()?{eur:Math.round(p.eur*(100-BPW.pct))/100,was:p.eur}:{eur:p.eur};
function promoStatus(){const z=zg(),f=bmin(BPW.from);
 if(promoLive()){const m=bmin(BPW.to)-z.min,h=Math.floor(m/60),d=h?`${h} h${m%60?` ${m%60} min`:''}`:`${m} min`;return lang==='hr'?`Vrijedi do ${BPW.to} · još ${d}`:`Until ${BPW.to} · ${d} left`;}
 let i=0;while(!(BPW.days.includes((z.wd+i)%7)&&(i>0||z.min<f)))i++;
 const five=(z.wd+i)%7===5,D=lang==='hr'?(i===0?'danas':i===1?'sutra':five?'petak':'subota'):(i===0?'today':i===1?'tomorrow':five?'Friday':'Saturday');
 return lang==='hr'?`Sljedeća akcija: ${D} u ${BPW.from}`:`Next deal: ${D} at ${BPW.from}`;}
const promoBox=st=>`<div class="promo${promoLive()?' on':''}"${st}><b>${lang==='hr'?'−30\u00a0%':'−30%'}</b><span class="ptx">${esc(L(MENU.meta.promo))}${TTD.only(lang)}<em class="pst"><i></i><span>${esc(promoStatus())}</span></em></span></div>`;
const tagText=()=>promoLive()?(lang==='hr'?'Sada −30\u00a0%':'Now −30%'):t('promoTag');
let promoWas=null;setInterval(()=>{if(document.hidden)return;const on=promoLive();$$('.promo .pst span').forEach(e=>e.textContent=promoStatus());$$('.tile .tag').forEach(e=>e.textContent=tagText());
 if(promoWas!==null&&on!==promoWas&&VIEW.v==='cat')renderCat(GBY[VIEW.g]);promoWas=on;},15000);
"""

GUEST = [
    ('"id": "heineken-draft", "name": "Heineken (točeno)"', '"id": "heineken-draft", "name": "Heineken (točeno)", "nameEn": "Heineken (draught)"', {'bure-bar': 1}),
    ('"id": "heineken-toceno", "name": "Heineken (točeno)"', '"id": "heineken-toceno", "name": "Heineken (točeno)", "nameEn": "Heineken (draught)"', {'brooklyn': 2}),
    # traka stola: promjena jezika odmah mijenja i natpise na njoj
    ("    document.body.appendChild(b);\n    paintBar();\n  }\n  let lastSig = null;", "    document.body.appendChild(b); b._l = M && M.lang;\n    paintBar();\n  }\n  let lastSig = null;\n  new MutationObserver(() => { const b = document.getElementById('ttbar'); if (b && M && b._l !== M.lang) { b.remove(); lastSig = null; bar(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });", 1),
    # engleski: decimalna točka i u ponudama za stol i kod točenog piva
    ("<small>${esc(l.x.vol)}", "<small>${esc(M.lang === 'en' ? String(l.x.vol).replace(',', '.') : l.x.vol)}", {'q-club': 1, 'kafanica': 1, 'bure-bar': 1}),
    ('aria-pressed="${k===size}">${l}</button>', 'aria-pressed="${k===size}">${lang===\'en\'?l.replace(\',\',\'.\'):l}</button>', {'bure-bar': 1, 'brooklyn': 1}),
    ("|lješnjak|štrukani/,'#e0a43a']", "|lješnjak/,'#e0a43a'],[/štrukani/,'#f7cf2c']", 1),
    # Q Club nema hranu (Lario, 2. 1. 2027.: kod vina bez savjeta uz jelo)
    ('zbog koje se odlično slaže s različitim jelima i ističe raskošne', 'i ističe raskošne', {'q-club': 1}),
    ('a roundness that pairs well with many kinds of food and highlights', 'a roundness that highlights', {'q-club': 1}),
    # kriška ananasa ide bez lišća (Lario, 28. 12.)
    ('<path d="M${x+14} ${y-14} l4-14 l2 12 l6-8 l-4 12" fill="#3fa34d"/>', '', 1),
    # čaše koje lokali stvarno imaju (Larijeve slike, 25. 12.): visoka kristalna na nozi i niska kristalna
    ("const GL={\n", "const CASA={mojito:'tall','tom-collins':'tall','mango-fusion':'tall','mai-tai':'amer','finlandia-caipiroska':'rocks','la-terra-spritz':'wine','bijela-kava':'kavaL'};\nconst GL={\n kavaS:{o:'M36 90 C36 112 43 132 51 137 H69 C77 132 84 112 84 90 C84 85 36 85 36 90 Z',c:'M39.5 94 C40.5 113 46 130 52 134 H68 C74 130 79.5 113 80.5 94 Z',x:'<path d=\"M37 97 C20 92 20 116 42 119\"/><path d=\"M16 142 C34 151 86 151 104 142\"/>',t:96,b:134,gx:82,gy:88},\n kavaL:{o:'M26 42 C27 88 36 138 41 147 H71 C76 138 85 88 86 42',c:'M28.3 44 C29.4 88 38 136 42.6 144.6 H69.4 C74 136 82.6 88 83.7 44 Z',x:'<path d=\"M85 62 C111 44 118 78 104 97 C97 107 88 114 79 119\"/>',t:48,b:144.6,gx:82,gy:42},\n amer:{o:'M24 66 L30 146 H90 L96 66',c:'M26.2 68 L31.6 139 H88.4 L93.8 68 Z',x:'<path d=\"M31 140 H89\" stroke-width=\"6\" />',t:76,b:139,gx:92,gy:66},\n tall:{o:'M26 16 V66 C26 82 40 88 60 89 C80 88 94 82 94 66 V16',c:'M28.4 18 V66 C28.4 80 42 85.6 60 86.6 C78 85.6 91.6 80 91.6 66 V18 Z',x:'<path d=\"M57 89 L55 140 M63 89 L65 140 M36 148 C43 141 77 141 84 148 Z\"/><path d=\"M29 54 L52 84 M44 54 L70 85 M60 54 L38 82 M60 54 L82 82 M76 54 L50 85 M91 54 L68 84 M60 26 V50 M50 36 L57 48 M70 36 L63 48\" stroke-width=\"1.2\" opacity=\".55\"/>',t:28,b:86,gx:91,gy:16},\n", 1),
    (" ITEMS.push(it);BYID[it.id]=it;", " if(it.recipe&&CASA[it.id])it.recipe.glass=CASA[it.id];if(it.id==='mai-tai'){it.recipe.layers=[['#f3b252',.45],['#ee8a30',.22],['#74190a',.19]];it.recipe.garnish='mint'}ITEMS.push(it);BYID[it.id]=it;", 1),
    ("rocks:'Niska čaša',", "rocks:'Niska kristalna čaša',tall:'Kristalna čaša na nozi',amer:'Niska čaša',kavaS:'Mala šalica',kavaL:'Velika šalica',", 1),
    ("rocks:'Rocks glass',", "rocks:'Crystal tumbler',tall:'Crystal stemmed glass',amer:'Short glass',kavaS:'Small cup',kavaL:'Large mug',", 1),
    ("x:'<path d=\"M31 140 H89\" stroke-width=\"6\"/>'", "x:'<path d=\"M31 140 H89\" stroke-width=\"6\"/><path d=\"M60 80 V108 M52 86 L59 108 M68 86 L61 108 M60 108 L46 134 M60 108 L74 134 M34 104 L50 134 M86 104 L70 134 M44 106 L34 128 M76 106 L86 128\" stroke-width=\"1.2\" opacity=\".55\"/>'", 1),
    # kava (Lario, 1. 1. 2027.): espresso mala šalica, kava s mlijekom srednja, bijela kava velika
    ("null,mini):glassSVG('cup',[[col||'#3b2314',.75]],null,mini);", "null,mini):/espresso|bez kofeina/.test(n)?glassSVG('kavaS',[['#2e180e',.66],['#b8763a',.12]],null,mini):/instant/.test(n)?glassSVG('kavaL',[['#b98a5c',.72],['#fbf5ea',.14]],null,mini):/melange/.test(n)?glassSVG('cup',[['#a9764a',.6],['#fffaf0',.25]],null,mini):glassSVG('cup',[[col||'#3b2314',.75]],null,mini);", 1),
    ("glassSVG('highball',[[col||'#f3a93a',.8]]", "glassSVG('rocks',[[col||'#f3a93a',.75]]", 1),
    # šampanjac se toči u visoke uske čaše (Lario, 25. 12.), pa opis ponude više ne spominje velike
    ("na ledu, u velikim čašama", "na ledu, u visokim čašama", {'bure-bar': 2}),
    ("over ice, in big glasses", "on ice, in tall flutes", {'bure-bar': 2}),
    # stranica se otvara kao /v/q-club (bez kose crte), pa '../hi/' vodi na krivo mjesto
    ('window.TT_HI={"b":"../hi/"', 'window.TT_HI={"b":"/v/hi/"', 1),
    # crtice prema čaši kreću iza natpisa, da ne prolaze kroz tekst
    ("const ox=p.col?p.x+ow/2-21:p.x-ow/2+21;return `<line x1=\"${ox}\" y1=\"${p.y}\" x2=\"${w/2+(p.col?18:-18)}\" y2=\"${h/2+(p.y-h/2)*.35}\"/>`", "const x2=w/2+(p.col?18:-18),y2=h/2+(p.y-h/2)*.35,q=document.createRange(),ob=orbs[pos.indexOf(p)],sk=ob.getBoundingClientRect().width/ow||1;q.selectNodeContents($('.t',ob));const od=$('.o',ob).offsetWidth+13+q.getBoundingClientRect().width/sk,ox=p.col?p.x+ow/2-od:p.x-ow/2+od,k=(ox-(p.col?p.x+ow/2-21:p.x-ow/2+21))/(x2-(p.col?p.x+ow/2-21:p.x-ow/2+21));return k>.85?'':`<line x1=\"${ox}\" y1=\"${p.y+(y2-p.y)*k}\" x2=\"${x2}\" y2=\"${y2}\"/>`", 1),
    # 3D bar: priprema svakog pića i ponude za stol
    ("if(window.TTX&&TTX.view)TTX.view(it,d);", "if(window.TTX&&TTX.view)TTX.view(it,d);if(window.TTB)TTB.view(it,d,{I,L,amt,fold,lang,explode,by:BYID,img:IMG,open:()=>openSheet===d&&!!d._b3it&&d._b3it===it,mark:d._b3it=it});", 1),
    ("st.addEventListener('click',()=>{explode(st,", "st.addEventListener('click',()=>{if(st._b3&&st._b3.swallow)return;explode(st,", 1),
    ("if(openSheet===d)explode(st,true);", "if(openSheet===d&&!st._b3)explode(st,true);", 1),
    ("function explode(st,on){st.classList.toggle('ex',on);", "function explode(st,on){st.classList.toggle('ex',on);if(st._b3)st._b3.explode(on);", 1),
    ("  function hiSwap(it, d) {", "  if (HI) TTX.hi = hiChunk;\n  function hiSwap(it, d) {", 1),
    ("    return api;\n  }\n  /* split-flap", "    if (window.TTB) TTB.combo(api, c, el);\n    return api;\n  }\n  /* split-flap", TABLES),
    # "Preporučujemo uz bocu": odmah ispod cijena
    (" if(R){\n  h+=`<div class=\"meta\">", " if(window.TTP)h+=TTP.html(it,{by:BYID,L,esc,nm,money,lang,thumb:x=>thumbFor(x,false),svg:svg('<path d=\"M15 6l-6 6 6 6\"/>',20)});\n if(R){\n  h+=`<div class=\"meta\">", 1),
    ("search:'Search the menu — e.g. mojito, gin, coffee'", "search:'E.g. mojito, gin, coffee…'", {'bure-bar': 1}),
    ("· ${t('from')} ${money(minPrice(items))}", "· <span style=\"white-space:nowrap\">${t('from')} ${money(minPrice(items))}</span>", 1),
    # točka i crta ostaju na kraju retka, a ne na početku idućeg
    ('<p class="tk-sum">${esc(L(c.sum))}</p>', '<p class="tk-sum">${esc(L(c.sum)).replace(/ · /g, "\u00a0· ")}</p>', {'q-club': 3, 'kafanica': 3, 'bure-bar': 3}),
    ("„Rastavi jelo” — vidite", "„Rastavi jelo”\u00a0— vidite", {'kafanica': 1}),
    # posebno radno vrijeme
    ("    OV = Object.assign({ soldOut: {}, price: {}, promo: null }, ov || {});",
     "    OV = Object.assign({ soldOut: {}, price: {}, promo: null }, ov || {}); TTD.sp = OV.special || {};", 1),
    ("function openState(){const z=zg();",
     "const hOn=k=>{const s=TTD.special(k);return s===undefined?HOURS[(zg().wd+k+7)%7]:s};   // redovno ili posebno radno vrijeme\nfunction openState(){const z=zg();", 1),
    ("const y=HOURS[(z.wd+6)%7];if(y){const c=tm(y[1]);", "const y=hOn(-1);if(y){const c=tm(y[1]);", 1),
    ("const h=HOURS[z.wd];if(h){", "const h=hOn(0);if(h){", 1),
    ("for(let i=1;i<8;i++){const n=HOURS[(z.wd+i)%7];", "for(let i=1;i<22;i++){const n=hOn(i);", 1),
    ("function eventToday(){const z=zg();", "function eventToday(){const z=zg();if(hOn(z.min<360?-1:0)===null)return undefined;", 1),
    ("const when=s.at?(", "const when=TTD?TTD.when(s,lang):s.at?(", OTHERS),
    ("${t('closedNow')}${s.at&&!s.day?` · ${t('opensAt')} ${s.at}`:''}", "${t('closedNow')}${TTD.when(s,lang)}", {'bure-bar': 1}),
    (".join('')}</table></div>", ".join('')}</table>${TTD.hoursHTML(lang)}</div>", 1),
    ("    if (FORT) return fortHTML(ev, lg);", "    if (FORT) return TTD.friClosed() ? null : fortHTML(ev, lg);", 1),
    ("if (!UTV || FORT ||", "if (!UTV || FORT || TTD.friClosed() ||", 1),
    # emoji → ikone u boji lokala
    ('<span class="e">❤️</span>', "<span class=\"e\">${TTD.ic('heart')}</span>", 1),
    ('<span class="e">⭐</span>', "<span class=\"e\">${TTD.ic('star')}</span>", 1),
    ("<span class=\"ring\">${txt.slice(0, 2)}</span>${esc(txt.slice(2))}", "<span class=\"ring\">${TTD.ic('bell')}</span>${esc(txt.slice(2).trim())}", 1),
    ("'👍 Konobar dolazi na vaš stol'", "'✓ Konobar dolazi na vaš stol'", 1),
    ("'👍 A waiter is coming to your table'", "'✓ A waiter is coming to your table'", 1),
    ("🥃 ${en", "${TTD.ic('glass')} ${en", 1),
    ('<span class="i">🥃</span>', "<span class=\"i\">${TTD.ic('glass')}</span>", 1),
    ("🎧 ${", "${TTD.ic('music')} ${", 1),
    ("📍 ${", "${TTD.ic('pin')} ${", 1),
    ("`☕ ", "`", 6),
    ("'⛔ ' + ", "", 1),
    ("⛔ ${tx('soSub')}", "${tx('soSub')}", TABLES),
    # ponuda za stol: ukupna cijena i jedan gumb uvijek vidljivi na dnu
    ("const btn = t ? `<button class=\"tt-big gold\" data-kcall${k.so ? ' disabled' : ''}>${sp ? tx('callS') : tx('call')}</button><p class=\"tk-fine\">${tx('callSub')}</p>` : `<p class=\"tk-fine\">${tx('noTable')}</p>`;",
     "const btn = t ? `<p class=\"tk-fine\">${tx('callSub').replace('. ', '.<br>')}</p><div class=\"tk-dock\"><span><small>${sp ? tx('priceS') : tx('price')}</small><b>${eur(k.price)}</b></span><button class=\"tt-big gold\" data-kcall${k.so ? ' disabled' : ''}>${TTD.ic('bell')}${tx('call')}</button></div>` : `<p class=\"tk-fine\">${tx('noTable')}</p>`;", TABLES),
    ("call: '🔔 Obavijestite osoblje', callS:", "call: 'Obavijestite osoblje', callS:", TABLES),
    ("call: '🔔 Notify the staff', callS:", "call: 'Notify the staff', callS:", TABLES),
    # popust u ponudi za stol: pravi postotak prema redovnoj cijeni boca (zaokružen nadolje); dodaci su po redovnoj cijeni
    ("    let sep = 0, deal = false, so =", "    let sep = 0, reg = 0, btl = 0, extra = false, deal = false, so =", TABLES),
    ("      sep += e * x.n;", "      sep += e * x.n; reg += (was || e) * x.n;\n      if (it && it.cat && it.cat.alcohol && it.prices[x.pi] && it.prices[x.pi].unit === 'bottle') btl += (was || e) * x.n; else extra = true;", TABLES),
    ("save: Math.round((sep - price) * 100) / 100, deal, so, lines };", "save: Math.round((sep - price) * 100) / 100, pct: btl ? Math.floor((reg - price) / btl * 100) : 0, extra, deal, so, lines };", TABLES),
    ("  function bodyHTML(c, k) {", "  const pctT = k => lang() === 'en' ? `−${k.pct}%` : `−${k.pct}\u00a0%`;\n  const offT = k => k.pct > 0 && k.save >= 1 ? `<p class=\"tk-off\">${lang() === 'en' ? 'Bottles' : 'Boce'} ${pctT(k)}</p>` : '';\n  function bodyHTML(c, k) {", TABLES),
    ("<div class=\"tk-row\">${price}<span class=\"tk-go\">", "${offT(k)}<div class=\"tk-row\">${price}<span class=\"tk-go\">", {'q-club': 2, 'kafanica': 2, 'bure-bar': 2}),
    ("      ${k.so ? `<div class=\"tt-sonote\">", "      ${k.pct > 0 && k.save >= 1 ? `<div class=\"tk-off2\"><b>${pctT(k)}</b><span><i>${lang() === 'en' ? 'Discount on bottles only.' : c.items.length === 1 ? 'Popust je na redovnu cijenu.' : 'Popust je samo na boce.'}</i>${k.extra ? `<i>${lang() === 'en' ? 'Mixers at regular price.' : 'Dodaci su po redovnoj cijeni.'}</i>` : ''}</span></div>` : ''}\n      ${k.so ? `<div class=\"tt-sonote\">", TABLES),
    # akcija na boce: do kada vrijedi i na što se odnosi
    ("`Upravo traje · još ${hms(promoLeft())}`:`On now · ${hms(promoLeft())} left`", "`Vrijedi do ${PW.to} · još ${hms(promoLeft())}`:`Until ${PW.to} · ${hms(promoLeft())} left`", OTHERS),
    ("<span class=\"ptx\">${esc(text)}${PW?", "<span class=\"ptx\">${esc(text)}${TTD.only(lang)}${PW?", OTHERS),
    # akcija na boce u Kafanici i Bure Baru traje do 22:30 (Lario, 30. 12. 2026.); u demu je još 21:30
    ("od 19:00 do 21:30 ", "od 19:00 do 22:30 ", {'kafanica': 1, 'bure-bar': 1}),
    ("19:00\u00a0–\u00a021:30", "19:00\u00a0–\u00a022:30", {'kafanica': 3}),
    ("\"from\": \"19:00\", \"to\": \"21:30\"", "\"from\": \"19:00\", \"to\": \"22:30\"", {'kafanica': 1}),
    ("19:00–21:30 ", "19:00–22:30 ", {'bure-bar': 1}),
    # Bure Bar: ista akcija kao u Kafanici; u vrijeme akcije cjenik sam pokaže snižene cijene i do kada vrijede
    ("const minPrice=items=>", BURE_AKCIJA + "const minPrice=items=>", {'bure-bar': 1}),
    ("<i></i><b>${money(p.eur)}</b></div>`).join('')}</div>`;", "<i></i><b>${money(shown(p,it).eur)}</b></div>${shown(p,it).was?`<div class=\"was\">${lang==='hr'?'redovno':'regular'} ${money(shown(p,it).was)}</div>`:''}`).join('')}</div>`;", {'bure-bar': 1}),
    ("</span><b>${money(p.eur)}</b></div>`).join('')}</div>\n", "</span><b>${money(shown(p,it).eur)}${shown(p,it).was?`<span class=\"was\">${lang==='hr'?'redovno':'regular'} ${money(shown(p,it).was)}</span>`:''}</b></div>`).join('')}</div>\n", {'bure-bar': 1}),
    ("`<div class=\"promo\"><b>−30%</b><span>${esc(L(MENU.meta.promo))}</span></div>`", "promoBox('')", {'bure-bar': 1}),
    ("`<div class=\"promo\" style=\"margin:10px 0 0\"><b>−30%</b><span>${esc(L(MENU.meta.promo))}</span></div>`", "promoBox(' style=\"margin:10px 0 0\"')", {'bure-bar': 1}),
    ("`<span class=\"tag\">${t('promoTag')}</span>`", "`<span class=\"tag\">${tagText()}</span>`", {'bure-bar': 1}),
    ("shown:(p,it)=>{const z=zg();return it&&it.cat&&it.cat.promo&&p.unit==='bottle'&&(z.wd===5||z.wd===6)&&z.min>=1140&&z.min<1290?{eur:Math.round(p.eur*70)/100,was:p.eur}:{eur:p.eur}}", "shown:(p,it)=>shown(p,it)", {'bure-bar': 1}),
    # tražilica oprašta tipfelere
    ("toks.every(k=>has(it._h,k)||has(it._d,k)));", "toks.every(k=>has(it._h,k)||has(it._d,k)));\n let near=false;if(!hits.length){hits=TTD.fuzzy(ITEMS.filter(visibleItem),toks);near=hits.length>0;}", OTHERS),
    ("const toks=fold(q).split(/\\s+/).filter(Boolean),hits=ITEMS.filter(it=>visibleItem(it)&&toks.every(k=>it._h.includes(k)));",
     "const toks=fold(q).split(/\\s+/).filter(Boolean);let hits=ITEMS.filter(it=>visibleItem(it)&&toks.every(k=>it._h.includes(k)));\n let near=false;if(!hits.length){hits=TTD.fuzzy(ITEMS.filter(visibleItem),toks);near=hits.length>0;}", {'bure-bar': 1}),
    ("<div class=\"res-n\">${t('resultsN')(hits.length)}</div>", "<div class=\"res-n\">${near?(lang==='hr'?'Jeste li mislili na ovo?':'Did you mean one of these?'):t('resultsN')(hits.length)}</div>", 1),
    # svaka rečenica u svom retku; broj pića ispod opisa kategorije
    ("<p>${t('eur')} ${t('algFoot')}</p>", "<p>${t('eur')}</p><p>${t('algFoot')}</p>", 1),
    ("<p class=\"lg\">${t('legal')}</p>", "<p class=\"lg\">${t('legal').split('. ').map((x,i,a)=>`<span>${x}${i<a.length-1?'.':''}</span>`).join('')}</p>", 1),
    ("<p>${esc(L(g.sub))} · ${t('count')(all.length)}</p>", "<p>${esc(L(g.sub))}<span>${t('count')(all.length)}</span></p>", 1),
    # tekstovi
    ("Pošalji anonimno", "Pošaljite anonimno", OTHERS_2),
    ('"Rezervirajte stol online ili telefonom."', '"Dodatne informacije"', {'bure-bar': 1}),
    ('"Book a table online or by phone."', '"More information"', {'bure-bar': 1}),
    # tražilica: najprije početak riječi ("jack" ne smije naći "ledenjačke"), tek onda bilo gdje
    ("let hits=ITEMS.filter(it=>visibleItem(it)&&toks.every(k=>it._h.includes(k)));", "const wd=toks.map(k=>new RegExp('(^|[^a-z0-9])'+k.replace(/[^a-z0-9]/g,'\\\\$&')));let hits=ITEMS.filter(it=>visibleItem(it)&&wd.every(r=>r.test(it._h)));if(!hits.length)hits=ITEMS.filter(it=>visibleItem(it)&&toks.every(k=>it._h.includes(k)));", {'bure-bar': 1}),
]

ADMIN_SPECIAL = r"""/* ---------- posebno radno vrijeme (blagdani): gost ga odmah vidi na vrhu cjenika i uz radno vrijeme ---------- */
const HOLI=[['12-24','Badnjak'],['12-25','Božić'],['12-26','Sveti Stjepan'],['12-31','Stara godina'],['01-01','Nova godina'],['01-06','Sveta tri kralja']];
function spCard(m){
 const td=TT.biz().date,sp=m.special||{},L=Object.keys(sp).sort();
 const next=HOLI.map(([k,n])=>{let d=td.slice(0,4)+'-'+k;if(d<td)d=(+td.slice(0,4)+1)+'-'+k;return [d,n]}).filter(([d])=>!sp[d]).sort((a,b)=>a[0]<b[0]?-1:1);
 const lab=d=>`${(HOLI.find(h=>h[0]===d.slice(5))||[])[1]||DS[TT.wd(d)]} · ${+d.slice(8)}. ${+d.slice(5,7)}.`;
 return `<div class="card" id="spCard"><b style="font-size:17px">Posebno radno vrijeme</b><p class="small" style="margin:4px 0 6px">Blagdani i dani kad radite drukčije. Gosti to odmah vide na vrhu cjenika.</p>
  ${L.map(d=>{const x=sp[d];return `<div class="setrow" style="flex-wrap:wrap"><b style="flex:1;min-width:130px">${esc(lab(d))}</b><label style="display:flex;align-items:center;gap:8px"><span class="small">${x.closed?'Zatvoreno':'Otvoreno'}</span><input type="checkbox" class="tog" data-spo="${d}" ${x.closed?'':'checked'} aria-label="Otvoreno ${esc(lab(d))}"></label>
   ${x.closed?'':`<span style="display:flex;gap:6px;align-items:center"><select data-spf="${d}" aria-label="Od" style="max-width:104px">${tOpts(x.from)}</select><span class="small">do</span><select data-spt="${d}" aria-label="Do" style="max-width:104px">${tOpts(x.to)}</select></span>`}<button class="btn sm" data-spx="${d}">Ukloni</button></div>`}).join('')}
  <span class="lbl" style="margin-top:12px">Dodajte dan</span><div style="display:flex;flex-wrap:wrap;gap:8px">${next.map(([d,n])=>`<button class="chip sm" data-spa="${d}">${n} · ${+d.slice(8)}. ${+d.slice(5,7)}.</button>`).join('')}</div>
  <div style="display:flex;gap:8px;margin-top:10px"><input type="date" id="spDate" min="${td}" aria-label="Drugi datum" style="flex:1;min-width:0"><button class="btn" id="spAdd">Dodaj</button></div></div>`;
}
function spWire(){
 const m=mdoc(),done=()=>{saveMenu();renderMenu()},add=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d<TT.biz().date){toast('Odaberite datum od danas nadalje');return}m.special=m.special||{};m.special[d]=m.special[d]||{closed:1};done()};
 $$('[data-spa]').forEach(b=>b.onclick=()=>add(b.dataset.spa));
 $('#spAdd').onclick=()=>add($('#spDate').value);
 $$('[data-spx]').forEach(b=>b.onclick=()=>{delete m.special[b.dataset.spx];done()});
 $$('[data-spo]').forEach(c=>c.onchange=()=>{m.special[c.dataset.spo]=c.checked?{from:'08:00',to:'14:00'}:{closed:1};done()});
 $$('[data-spf]').forEach(s=>s.onchange=()=>{m.special[s.dataset.spf].from=s.value;saveMenu()});
 $$('[data-spt]').forEach(s=>s.onchange=()=>{m.special[s.dataset.spt].to=s.value;saveMenu()});
}
function renderMenu(){
"""

ADMIN = [
    ("\"from\": \"19:00\", \"to\": \"21:30\"", "\"from\": \"19:00\", \"to\": \"22:30\"", {'kafanica': 1}),
    (".mi .pc small{color:var(--muted);", ".mi .pc small{font-size:12px;color:var(--muted);", 1),
    # čisti gumbi i naslovi bez emojija
    ('id="saveCfg">💾 Spremi', 'id="saveCfg">Spremi', 1),
    ('<span style="font-size:28px;line-height:1">🏰</span>', '', {'q-club': 0, 'kafanica': 0, 'bure-bar': 1, 'brooklyn': 0}),
    ("function renderMenu(){\n", ADMIN_SPECIAL, 1),
    ("  if(base){const days=p?p.days:base.days;", "  h+=spCard(m);\n  if(base){const days=p?p.days:base.days;", 1),
    ("  const mq=$('#mq');mq.oninput=", "  spWire();\n  const mq=$('#mq');mq.oninput=", 1),
    ('placeholder="${esc(F.theme.hr)}"', 'placeholder="npr. Večer hitova 2000-ih"', 1),
    ('placeholder="${esc(F.welcome.hr)}"', 'placeholder="npr. Aperol Spritz"', 1),
    ("Prazno polje = primjer iz demo cjenika.", "Prazno polje gosti ne vide. Upis vrijedi do kraja petka, zatim se sam makne.", 1),
    ("Prazno polje = zadani tekst.", "Prazno polje = zadani tekst. Upis vrijedi do kraja vikenda.", 1),
]
