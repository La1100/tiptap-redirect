#!/usr/bin/env python3
"""TipTap × BHT — pravi sustav iz provjerenog dema.

Demo (demo/…) je izvor istine: sve stranice i zajednička jezgra (lokali, rezervacije,
osoblje, cjenik, statistika, HTTP router) već su testirane. Ova skripta iz njih radi:

  lib/tt/core.cjs   jezgra + router za server (Vercel funkcija api/tt.js)
  v/<lokal>/…       stranice u načinu rada "live" (podaci na serveru, bez demo vodiča)

Pokretanje (iz korijena repozitorija):  python3 tools/build_live.py
Svaka zamjena provjerava da se tekst nalazi točno onoliko puta koliko očekujemo,
pa se promjena u demu ne može tiho izgubiti.

Ugovoreni paket (bez rezervacija, hostese i garderobe; poziv voditelju; ocjena 5 ★ → Google,
1–4 ★ → voditelj) opisan je u tools/bht_paket.py. Demo ostaje pun, za prezentaciju dodataka.
"""
import subprocess, base64, hashlib, json, os, re, shutil, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bht_paket as PAKET
import bht_izgled as IZGLED
import lagano as LAGANO
import bure_logo as BURE_LOGO

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEMO = os.path.join(ROOT, 'demo')
OUT = os.path.join(ROOT, 'v')
VENUE_DIRS = ['q-club', 'kafanica', 'bure-bar', 'brooklyn', 'grupa']
CORE_START = '(function () {\n"use strict";\nconst __m = {};'
CORE_END = 'window.TTCore = { core: __m["core"], router: __m["router"] };\n})();'

# produkcijske razlike od dema (dogovor s BHT-om, 30. 10. 2026; paket 13. 11. 2026. u bht_paket.py)
CORE_FIXES = [
    # jamstvo karticom 29 € uključuje se kad lokali otvore Stripe; do tada voditelj potvrđuje
    # rezervaciju i jednim dodirom šalje gostu WhatsApp poruku sa svim podacima
    ("  policy: { guarantee: { eur: 29, hours: 12 }, terms: true },   // jamstvo karticom: ništa se ne naplaćuje; besplatan otkaz do 12 h prije dolaska, inače 29 €",
     "  policy: { terms: true },   // jamstvo karticom (29 €) uključuje se kad lokal otvori Stripe", 2),
    ("    guarantee: { eur: 29, hours: 12 },   // jamstvo karticom: ništa se ne naplaćuje; besplatan otkaz do 12 h prije dolaska, inače 29 €",
     "    // jamstvo karticom (29 €) uključuje se kad lokal otvori Stripe", 1),
] + PAKET.CORE + IZGLED.CORE


# Gumb "Pošalji na WhatsApp" u adminu: na računalu ide izravno na WhatsApp Web
# (wa.me na računalu bez aplikacije nudi samo instalaciju); mobitel i tablet ostaju na aplikaciji.
WA_DESKTOP = r'''<script>/* WhatsApp na računalu → WhatsApp Web */
(function () {
  var ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua))) return;
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="https://wa.me/"]') : null;
    var m = a && /^https:\/\/wa\.me\/(\d+)(?:\?(.*))?$/.exec(a.getAttribute('href') || '');
    if (!m) return;
    var text = new URLSearchParams(m[2] || '').get('text') || '';
    a.setAttribute('href', 'https://web.whatsapp.com/send?phone=' + m[1] + '&text=' + encodeURIComponent(text));
  }, true);
})();
</script>
'''


def rep(s, old, new, n, what):
    c = s.count(old)
    if c != n:
        sys.exit(f'GREŠKA [{what}]: očekivano {n}, nađeno {c} :: {old[:90]!r}')
    return s.replace(old, new)


def core_from(html, what):
    a = html.find(CORE_START)
    b = html.find(CORE_END, a)
    if a < 0 or b < 0:
        sys.exit(f'GREŠKA: nema jezgre u {what}')
    return a, b + len(CORE_END)


def build_core():
    src = open(os.path.join(DEMO, 'bure-bar', 'admin', 'index.html'), encoding='utf-8').read()
    a, b = core_from(src, 'bure-bar/admin')
    code = src[a:b]
    for old, new, n in CORE_FIXES:
        code = rep(code, old, new, n, 'core')
    out = ("/* GENERIRANO skriptom tools/build_live.py iz demo/bure-bar/admin — ne uređivati ručno.\n"
           "   Jezgra TipTap sustava (lokali, rezervacije, stol uživo, garderoba, cjenik, statistika)\n"
           "   i HTTP router za /api/<lokal>/… — isti kod koji radi u demu. */\n"
           "'use strict';\nconst window = {};\n" + code + "\nmodule.exports = window.TTCore;\n")
    p = os.path.join(ROOT, 'lib', 'tt', 'core.cjs')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(out)
    print('lib/tt/core.cjs', len(out) // 1024, 'KB')


def live_cfg(s, rel):
    """window.TT_CFG: način rada "live" i mogućnosti iz ugovorenog paketa (bht_paket.FEATURES)."""
    key = 'window.TT_CFG='
    if s.count(key + '{') != 1:
        sys.exit(f'GREŠKA: {rel} treba imati točno jedan window.TT_CFG')
    i = s.find(key + '{') + len(key)
    cfg, end = json.JSONDecoder().raw_decode(s, i)
    if cfg.get('mode', 'demo') != 'demo':
        sys.exit(f'GREŠKA: {rel} ima nepoznat "mode" u TT_CFG')
    cfg = {'mode': 'live', **{k: v for k, v in cfg.items() if k != 'mode'}}
    if cfg.get('venue') in PAKET.FEATURES:
        cfg['features'] = PAKET.FEATURES[cfg['venue']]
    cfg = IZGLED.config(cfg)
    return s[:i] + json.dumps(cfg, ensure_ascii=False) + s[end:]


def fixes(s, lst, rel, slug):
    for old, new, n in lst:
        k = n.get(slug, 0) if isinstance(n, dict) else n
        s = rep(s, old, new, k, rel) if k else s
    return s


def links(s, slug, rel):
    """Adrese pravog cjenika (/v/<lokal>), bez relativnih putanja: kartica smije voditi i na adresu bez kose crte."""
    base = f'https://tiptapreviews.com/v/{slug}'
    if slug == 'bure-bar':
        s = rep(s, '<meta property="og:image" content="og-image.png">', f'<meta property="og:url" content="{base}">\n<meta property="og:image" content="{base}/og-image.jpg">', 1, rel + ' og')
        s = rep(s, '"meta": {"name": "Bure Bar", "url": ""', f'"meta": {{"name": "Bure Bar", "url": "{base}"', 1, rel + ' url')
    else:
        s = rep(s, f'https://tiptapreviews.com/{slug}/og-image.jpg', f'{base}/og-image.jpg', 1, rel + ' og')
        s = rep(s, f'"https://tiptapreviews.com/{slug}/"', f'"{base}"', 2, rel + ' url')
    if slug == 'kafanica':
        s = rep(s, 'src="jela/kart.js"', 'src="/v/kafanica/jela/kart.js"', 1, rel + ' jela')
        s = rep(s, "const IMG = 'jela/';", "const IMG = '/v/kafanica/jela/';", 1, rel + ' jela')
    return s


def build_catalog():
    """lib/tt/katalog.json: pića i ponude svakog lokala; poslužitelj prihvaća samo njih (lib/tt/guard.cjs)."""
    out = {}
    for venue, slug in (('qclub', 'q-club'), ('kafanica', 'kafanica'), ('bure', 'bure-bar'), ('brooklyn', 'brooklyn')):
        s = open(os.path.join(OUT, slug, 'index.html'), encoding='utf-8').read()
        read = lambda key: json.JSONDecoder().raw_decode(s, s.index(key) + len(key))[0]
        menu = read('const MENU = ')
        offers = {}
        for c in read('window.TT_COMBOS=') if 'window.TT_COMBOS=' in s else []:
            special, name = c['kind'] == 'special', c['name']['hr']
            offers[c['id']] = {'view': f"{name} ({'1AM' if special else 'kombo'})", 'note': f"{'1AM Special' if special else 'Kombo'}: {name}",
                                'en': f"{'1AM Special' if special else 'Kombo'}: {c['name']['en']}"}
        out[venue] = {'items': {it['id']: it['name'] for c in menu['categories'] for it in c['items']}, 'offers': offers}
    p = os.path.join(ROOT, 'lib', 'tt', 'katalog.json')
    open(p, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    print('lib/tt/katalog.json:', {v: len(x['items']) for v, x in out.items()})


def live_page(path, rel):
    s = open(path, encoding='utf-8').read()
    if 'window.TT_CFG={' in s:
        s = live_cfg(s, rel)
    if CORE_START in s:
        a, b = core_from(s, rel)
        core = s[a:b]
        for old, new, n in CORE_FIXES:
            core = rep(core, old, new, n, rel + ' core')
        s = s[:a] + core + s[b:]
    parts = rel.split(os.sep)
    slug = parts[0]
    if parts == [slug, 'index.html'] and slug != 'grupa':        # cjenik gosta
        s = fixes(s, PAKET.GUEST, rel, slug)
        s = fixes(s, IZGLED.GUEST, rel, slug)
        s = links(s, slug, rel)
        s = rep(s, PAKET.GUEST_ANCHOR, PAKET.guest_script().replace('</script>\n<script>\n', '</script>\n<script>\n' + IZGLED.script(), 1), 1, rel + ' ocjena')
    elif parts == [slug, 'admin', 'index.html']:                  # uprava lokala
        s = fixes(s, PAKET.ADMIN, rel, slug)
        s = fixes(s, IZGLED.ADMIN, rel, slug)
        s = rep(s, "url('../kat/", f"url('/v/{slug}/kat/", 1, rel + ' slike zona')
    elif parts == ['grupa', 'index.html']:                         # pregled za direktore
        s = fixes(s, PAKET.GRUPA, rel, slug)
    if slug in ('kafanica', 'bure-bar') and parts[1:] in (['index.html'], ['admin', 'index.html']):
        s = strukani(s, rel)
    if slug in ('bure-bar', 'brooklyn') and parts[1:] == ['index.html']:
        s = bez_jela(s, rel)
    if 'TT.api = async function' in s:                             # poznat uređaj (lib/tt/guard.cjs)
        for old, new in PAKET.DEVICE:
            s = rep(s, old, new, 1, rel + ' uređaj')
    if 'class="btn wa block"' in s:
        s = rep(s, '</body>', WA_DESKTOP + '</body>', 1, rel + ' whatsapp')
    return s


def bez_jela(s, rel):
    """Bure Bar i Brooklyn nemaju hranu, pa uz vina i šampanjce ne piše "Uz jelo" (Lario, 2. 1. 2027.). Kafanica ima kuhinju i tamo ostaje."""
    if 'Iz kuhinje' in s:
        sys.exit(f'GREŠKA: {rel} ima kuhinju, a uklanja se "Uz jelo"')
    t = r'"(?:[^"\\]|\\.)*"'
    par = r'\[\{"hr": "Uz jelo", "en": ' + t + r'\}, \{"hr": ' + t + r', "en": ' + t + r'\}\]'
    s, a = re.subn(r', ' + par, '', s)
    s, b = re.subn(par + r'(?:, )?', '', s)
    if a + b < 15 or '"Uz jelo"' in s:
        sys.exit(f'GREŠKA: "Uz jelo" u {rel}: {a + b}')
    return s


def strukani(s, rel):
    """Štrukani limun je iscijeđeni limun u karafi (Lario, 27. 12.), a u demu piše kao liker s pelinkovcem: premjesti ga u sokove i ispravi podatke."""
    # isto piće stoji i na popisu za probne podatke (bez "prices"); premješta se samo ono iz cjenika
    dec = json.JSONDecoder()
    m = [x.start() for x in re.finditer(r'(?<="items": \[)\{ ?"id": "strukani-limun", "name": "Štrukani [lL]imun",', s) if 'prices' in dec.raw_decode(s, x.start())[0]]
    if len(m) != 1:
        sys.exit(f'GREŠKA: štrukani limun u {rel}: {len(m)}')
    i = m[0]
    it, end = dec.raw_decode(s, i)
    s = s[:i] + s[re.compile(r',\s*').match(s, end).end():]
    it['name'] = 'Štrukani limun'
    if 'desc' in it:
        for k in ('abv', 'check'):
            it.pop(k, None)
        it['nameEn'] = 'Squeezed lemon juice'
        it['desc'] = {'hr': 'Iscijeđeni sok od limuna. Ide uz votku, pelinkovac i Jägermeister.', 'en': 'Squeezed lemon juice. Goes with vodka, pelinkovac and Jägermeister.'}
        for p in it['prices']:                       # okvirno: 22 kcal na 100 ml limunova soka
            p.pop('kpour', None)
            p['kcal'] = round(float(p['vol'].split()[0].replace(',', '.')) * 220)
    j = s.index('"items": [', s.index('"id": "soft"')) + len('"items": ')
    _, end = dec.raw_decode(s, j)
    return s[:end - 1] + ', ' + json.dumps(it, ensure_ascii=False) + s[end - 1:]


def build_pages():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    n = st = 0
    for d in VENUE_DIRS:
        for dp, _, fs in os.walk(os.path.join(DEMO, d)):
            for f in fs:
                src = os.path.join(dp, f)
                rel = os.path.relpath(src, DEMO)
                dst = os.path.join(OUT, rel)
                if f == 'index.html' and os.path.getsize(src) == 0:
                    continue   # prazni preusmjerni stubovi iz dema (npr. brooklyn/rezervacije)
                sub = rel.split(os.sep)[1] if rel.count(os.sep) >= 2 else ''
                if sub in PAKET.STUBS:   # rezervacije, hostesa, garderoba: nisu u paketu → preusmjeravanje
                    if f == 'index.html':
                        os.makedirs(os.path.dirname(dst), exist_ok=True)
                        open(dst, 'w', encoding='utf-8').write(PAKET.stub(PAKET.STUBS[sub].replace('../', f'/v/{rel.split(os.sep)[0]}/'))); st += 1
                    continue
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                if f.endswith('.html'):
                    open(dst, 'w', encoding='utf-8').write(live_page(src, rel)); n += 1
                else:
                    shutil.copy2(src, dst)
    shutil.copy2(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'live', 'bure-og.jpg'), os.path.join(OUT, 'bure-bar', 'og-image.jpg'))
    name, bundle = IZGLED.bar3d()
    os.makedirs(os.path.join(OUT, 'bar'))
    open(os.path.join(OUT, 'bar', name), 'wb').write(bundle)
    # prethodna objavljena verzija ostaje uz novu: gost kojem je stranica već otvorena i dalje može učitati svoju
    git = lambda *a: subprocess.run(['git', '-C', os.path.dirname(OUT), *a], capture_output=True).stdout
    for f in git('ls-tree', '--name-only', 'origin/main', 'v/bar/').decode().split():
        if os.path.basename(f) != name:
            open(os.path.join(OUT, 'bar', os.path.basename(f)), 'wb').write(git('show', 'origin/main:' + f))
    shutil.copytree(os.path.join(DEMO, 'hi'), os.path.join(OUT, 'hi'))
    shutil.copy2(os.path.join(PAKET.HERE, 'live', 'slike', 'strukani-limun-malo.webp'), os.path.join(OUT, 'hi', 'strukani-limun.webp'))   # Q Club ga nema u cjeniku, ali stoji uz boce
    shutil.copy2(os.path.join(PAKET.HERE, 'live', 'slike', 'red-bull-peach-malo.webp'), os.path.join(OUT, 'hi', 'red-bull-peach.webp'))   # Bure Bar: stoji uz votke, u cjeniku ga nema
    print('v/:', n, 'stranica,', st, 'preusmjeravanja (nije u paketu)')


def build_photos():
    """Oštre slike Cappy sokova, karafa i kokteli (tools/live/slike, izrada: tools/slike): još jedan paket u v/hi i nova mala slika na stranici."""
    d = os.path.join(PAKET.HERE, 'live', 'slike')
    uri = lambda f: 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(d, f), 'rb').read()).decode()
    names = sorted(f[:-5] for f in os.listdir(d) if f.endswith('.webp') and not f.endswith('-malo.webp'))
    big = {n: uri(n + '.webp') for n in names}
    js = None
    for slug in ('q-club', 'kafanica', 'bure-bar', 'brooklyn'):
        p = os.path.join(OUT, slug, 'index.html')
        s = open(p, encoding='utf-8').read()
        i = s.index('window.TT_HI=') + len('window.TT_HI=')
        hi, end = json.JSONDecoder().raw_decode(s, i)
        n = len(hi['v'])
        js = f'TTHI.put({n},{json.dumps(big)});'
        # isto ime pića, a slika vrijedi samo za jedan lokal
        samo = {'hawaiian-bure': ('bure-bar', 'hawaiian'), 'caipiroska-brooklyn': ('brooklyn', 'finlandia-caipiroska'), 'antique-brooklyn': ('brooklyn', 'antique-summer-mix')}
        piece = {(samo[x][1] if x in samo else x): x for x in names if x not in samo or samo[x][0] == slug}
        used = [x for x in piece if re.search(rf'"{x}":_P\.p\d+', s)]
        hi['v'].append(hashlib.sha256(js.encode()).hexdigest()[:8])
        hi['m'].update({x: [n, piece[x]] for x in used})
        s = s[:i] + json.dumps(hi, separators=(',', ':')) + s[end:]
        for x in used:
            k = re.search(rf'"{x}":_P\.(p\d+)', s)[1]
            s, c = re.subn(rf'"{k}":\s*"data:image/[^"]+"', lambda _: f'"{k}":"{uri(piece[x] + "-malo.webp")}"', s)
            if c != 1:
                sys.exit(f'GREŠKA: slika {x} u {slug}: {c}')
        open(p, 'w', encoding='utf-8').write(s)
        open(os.path.join(OUT, 'hi', f'{n}.js'), 'w', encoding='utf-8').write(js)
        print('oštre slike:', slug, used)
    # Belje Frankovka 0,187 l: isto piće, a Kafanica i Brooklyn u demu nemaju sliku, pa se vino točilo iz vrča (2. 1. 2027.)
    page = lambda g: open(os.path.join(OUT, g, 'index.html'), encoding='utf-8').read()
    hi_of = lambda t: json.JSONDecoder().raw_decode(t, t.index('window.TT_HI=') + len('window.TT_HI='))
    q, x = page('q-club'), 'belje-frankovka'
    k = re.search(rf'"{x}":_P\.(p\d+)', q)[1]
    img, h0 = re.search(rf'"{k}":\s*"(data:image/[^"]+)"', q)[1], hi_of(q)[0]
    for slug in ('kafanica', 'brooklyn'):
        s = page(slug)
        hi, end = hi_of(s)
        if f'"{x}":_P' in s or hi['v'] != h0['v']:
            sys.exit(f'GREŠKA: slika {x} u {slug}')
        hi['m'][x] = h0['m'][x]
        s = s[:s.index('window.TT_HI=') + len('window.TT_HI=')] + json.dumps(hi, separators=(',', ':')) + s[end:]
        for pat, put in ((r'const _P ?= ?\{', f'"fr":"{img}",'), (r'const IMG ?= ?\{', f'"{x}":_P.fr,')):
            s, c = re.subn(pat, lambda m: m[0] + put, s)
            if c != 1:
                sys.exit(f'GREŠKA: slika {x} u {slug}: {pat} {c}')
        open(os.path.join(OUT, slug, 'index.html'), 'w', encoding='utf-8').write(s)


def build_report():
    """v/grupa/izvjestaj/: mjesečni izvještaj za direktore — isti izgled, fontovi, logotipi i prijava
    kao pregled grupe; drukčiji su samo sadržaj stranice i skripta (tools/live/izvjestaj.*)."""
    g = open(os.path.join(OUT, 'grupa', 'index.html'), encoding='utf-8').read()
    head = rep(g[:g.index('</head>')], '<title>BHT · direktori</title>', '<title>BHT · mjesečni izvještaj</title>', 1, 'izvjestaj naslov')
    b = g.index('<body>')
    s1 = g.index('<script>', b)
    client = g[s1:g.index('</script>', s1) + len('</script>')]   # TT_CFG + jezgra + TT klijent + TT_VENUES
    if 'window.TT_VENUES=' not in client or 'TT.api = async function' not in client:
        sys.exit('GREŠKA: u pregledu grupe nema očekivanog klijenta (TT_VENUES / TT.api)')
    live = os.path.join(PAKET.HERE, 'live')
    css = open(os.path.join(live, 'izvjestaj.css'), encoding='utf-8').read()
    body = open(os.path.join(live, 'izvjestaj.html'), encoding='utf-8').read()
    js = open(os.path.join(live, 'izvjestaj.js'), encoding='utf-8').read()
    out = f'{head}<style>\n{css}</style>\n</head>\n<body>\n{body}{client}\n<script>\n{js}</script>\n</body>\n</html>\n'
    p = os.path.join(OUT, 'grupa', 'izvjestaj', 'index.html')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(out)
    print('v/grupa/izvjestaj:', len(out) // 1024, 'KB')


if __name__ == '__main__':
    sys.dont_write_bytecode = True
    build_core()
    build_pages()
    build_photos()
    build_report()
    build_catalog()
    BURE_LOGO.run(OUT)
    LAGANO.run(OUT, ('q-club', 'kafanica', 'bure-bar', 'brooklyn'))
