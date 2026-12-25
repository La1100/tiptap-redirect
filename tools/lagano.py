"""Zadnji korak izrade v/ (poziva ga tools/build_live.py): stranice koje se brzo otvore i rade na starim mobitelima.
   • slike cjenika idu u zaseban paket v/slike/, pa se tekst i cijene vide odmah i na sporoj vezi
   • novija JavaScript sintaksa (?. i ??) prevodi se esbuildom, inače se na starom iPhoneu cjenik ne otvori
   • CSS koji stari preglednici ne znaju (inset, clamp, color-mix) dobije istovrijednu zamjenu"""
import hashlib, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LIVE = os.path.join(HERE, 'live')
BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#s'
DATA = re.compile(r'data:image/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+')
ANY = re.compile(r'data:[a-z]+/[a-z0-9.+-]+[;,][^"\')`\\\s]*')
read = lambda *p: open(os.path.join(*p), encoding='utf-8').read()


def esbuild():
    for p in (os.environ.get('ESBUILD'), os.path.join(HERE, 'bar3d', 'node_modules', '.bin', 'esbuild')):
        if p and os.path.exists(p):
            return p
    sys.exit('GREŠKA: nema esbuilda. U mapi tools/bar3d pokreni: npm install (ili postavi ESBUILD=putanja).')


def pictures(s, slug, out):
    """slike iz _P, TT_TILE i TT_COMBOS → v/slike/<lokal>.<hash>.js"""
    L, seen, lines = [], {}, s.split('\n')
    for i, ln in enumerate(lines):
        if ln.startswith(('const _P = ', 'window.TT_TILE=', 'window.TT_COMBOS=')):
            def sub(m):
                if m[0] not in seen:
                    seen[m[0]] = len(L); L.append(m[0])
                return BLANK + str(seen[m[0]])
            lines[i] = DATA.sub(sub, ln)
    js = f'TTSL.put({json.dumps(L)});'
    name = f'{slug}.{hashlib.sha256(js.encode()).hexdigest()[:10]}.js'
    open(os.path.join(out, 'slike', name), 'w', encoding='utf-8').write(js)
    s = '\n'.join(lines)
    a = '\nconst IMG = {'
    if s.count(a) != 1:
        sys.exit(f'GREŠKA: {slug}: nema mape IMG')
    j = s.index('</script>', s.index(a)) + len('</script>')
    s = s[:j] + '\n<script>\n' + read(LIVE, 'slike.js').replace('__SLIKE__', '/v/slike/' + name) + '</script>' + s[j:]
    return s, len(L), len(js)


def css(s):
    """istovrijedne zamjene; data: adrese se preskaču"""
    keep = []
    s = ANY.sub(lambda m: (keep.append(m[0]), f'\x00{len(keep) - 1}\x00')[1], s)

    def inset(m):
        v = m[1].strip().split()
        t, r, b, l = (v * 4)[:4] if len(v) == 1 else (v * 2)[:4] if len(v) == 2 else (v + [v[1]] if len(v) == 3 else v)
        return f'top:{t};right:{r};bottom:{b};left:{l}'
    s = re.sub(r'(?<![\w-])inset:([^;}"`$()<>=,]+)', inset, s)
    s = re.sub(r'(?<![\w-])clamp\(([^(),]+),([^(),]+),([^(),]+)\)', r'max(\1,min(\2,\3))', s)
    def os_(m):   # padding-inline / margin-block … (iOS prije 14.5)
        a, b = (m[3].strip().split() * 2)[:2]
        x, y = ('left', 'right') if m[2] == 'inline' else ('top', 'bottom')
        return f'{m[1]}-{x}:{a};{m[1]}-{y}:{b}'
    s = re.sub(r'(?<![\w-])(padding|margin)-(inline|block):([^;}"`()]+)', os_, s)
    # color-mix: najprije obična boja, pa nova vrijednost za novije preglednike
    s = re.sub(r'(?<=[;{])([a-z-]+):([^;{}]*color-mix\([^;{}]*)(?=[;}])',
               lambda m: m[1] + ':' + re.sub(r'color-mix\(in srgb,var\(--a\) \d+%,(transparent|var\(--vb\))\)', lambda x: 'rgba(242,208,140,.14)' if x[1] == 'transparent' else 'var(--vb)', m[2]) + ';' + m[0], s)
    return re.sub('\x00(\\d+)\x00', lambda m: keep[int(m[1])], s)


def js(s, bin_):
    def one(m):
        if not re.search(r'\?\.[A-Za-z_$\[(]|\?\?', m[1]):
            return m[0]
        r = subprocess.run([bin_, '--target=es2019', '--charset=utf8', '--log-level=error'], input=m[1], capture_output=True, encoding='utf-8')
        if r.returncode or '</script' in r.stdout:
            sys.exit('GREŠKA: esbuild: ' + r.stderr[:600])
        return '<script>\n' + r.stdout + '</script>'
    return re.sub(r'<script>(.*?)</script>', one, s, flags=re.S)


def run(out, venues):
    bin_ = esbuild()
    os.makedirs(os.path.join(out, 'slike'))
    head = '<script>\n' + read(LIVE, 'stari.js') + '</script>\n<style>\n' + read(LIVE, 'stari.css') + '</style>\n</head>'
    for dp, _, fs in os.walk(out):
        for f in fs:
            p = os.path.join(dp, f)
            if not f.endswith('.html') or os.path.getsize(p) < 2000:
                continue
            s, slug, info = read(p), os.path.relpath(dp, out), ''
            if slug in venues:
                s, n, size = pictures(s, slug, out)
                info = f', slike {n} ({size // 1024} KB)'
            s = js(css(s), bin_)
            if s.count('</head>') != 1:
                sys.exit(f'GREŠKA: {slug}: </head> {s.count("</head>")}x')
            s = s.replace('</head>', head)
            open(p, 'w', encoding='utf-8').write(s)
            print(f'lagano: {slug} {len(s.encode()) // 1024} KB{info}')
