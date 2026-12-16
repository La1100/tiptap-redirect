/* Citadela: bogatiji crteži glavnih namirnica odozgo (viewBox 120×120).
   Nadjačava KART.top za ključeve iz NEW; ostalo ide na original. */
(function () {
  const K = window.KART; if (!K) return;
  const orig = K.top;
  let N = 0;
  const f = n => Math.round(n * 10) / 10;
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // glatki zatvoreni oblik (catmull-rom → bezier)
  function blob(cx, cy, rx, ry, irr, n, R, rot = 0) {
    const p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + (R() * 2 - 1) * irr, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
      p.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); }
    let d = `M${f(p[0][0])} ${f(p[0][1])}`;
    for (let i = 0; i < n; i++) { const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`; }
    return d + 'Z';
  }
  const inE = (R, cx, cy, rx, ry) => { const a = R() * Math.PI * 2, r = Math.sqrt(R()); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; };
  const lg = (id, x1, y1, x2, y2, st) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (id, cx, cy, r, st, fx, fy) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${fx != null ? ` fx="${fx}" fy="${fy}"` : ''}>${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const flecks = (R, n, cx, cy, rx, ry, cols, s0, s1) => { let s = ''; for (let i = 0; i < n; i++) { const [x, y] = inE(R, cx, cy, rx, ry), w = s0 + R() * (s1 - s0); s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * .55)}" transform="rotate(${f(R() * 180)} ${f(x)} ${f(y)})" fill="${cols[i % cols.length]}"/>`; } return s; };
  const salt = (R, n, cx, cy, rx, ry) => { let s = ''; for (let i = 0; i < n; i++) { const [x, y] = inE(R, cx, cy, rx, ry), w = .7 + R() * 1.1; s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" transform="rotate(${f(R() * 90)} ${f(x)} ${f(y)})" fill="#fffdf6" opacity=".9"/>`; } return s; };
  const pepper = (R, n, cx, cy, rx, ry) => { let s = ''; for (let i = 0; i < n; i++) { const [x, y] = inE(R, cx, cy, rx, ry); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.45 + R() * .6)}" fill="#1c120c" opacity=".8"/>`; } return s; };
  const herbs = (R, n, cx, cy, rx, ry) => flecks(R, n, cx, cy, rx, ry, ['#4f7d2a', '#6c9a35', '#3a6420', '#87b04a'], .9, 2.1);
  // grančica (ružmarin / timijan)
  function sprig(R, x, y, len, ang, col = '#4b6e2b') {
    let s = `<path d="M${f(x)} ${f(y)}l${f(Math.cos(ang) * len)} ${f(Math.sin(ang) * len)}" stroke="#5a4a2a" stroke-width=".9" stroke-linecap="round"/>`;
    for (let i = 1; i < 10; i++) { const t = i / 10, px = x + Math.cos(ang) * len * t, py = y + Math.sin(ang) * len * t;
      [-1, 1].forEach(sd => { const a = ang + sd * (.75 + R() * .2), l = 4.5 - t * 2; s += `<path d="M${f(px)} ${f(py)}l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}" stroke="${col}" stroke-width="1.5" stroke-linecap="round"/>`; }); }
    return s;
  }
  // list peršina
  function parsley(R, x, y, s = 1) {
    let o = ''; for (let i = 0; i < 3; i++) { const a = -1.9 + i * 1.25 + R() * .3, cx = x + Math.cos(a) * 4.5 * s, cy = y + Math.sin(a) * 4.5 * s;
      o += `<path d="${blob(cx, cy, 4.4 * s, 3.4 * s, .3, 7, R, a)}" fill="${i % 2 ? '#3f7322' : '#4f8a2a'}"/><path d="M${f(x)} ${f(y)}L${f(cx)} ${f(cy)}" stroke="#86b356" stroke-width=".7"/>`; }
    return o;
  }

  /* -------------------- juhe i variva u zdjeli -------------------- */
  function bowlSoup(R, u, o) {
    const id = 'kp' + u;
    let s = `<defs>${rg(id + 'b', .4, .35, .7, [[0, '#4a3f36'], [.75, '#241c17'], [1, '#120d0a']])}` +
      `${rg(id + 'l', .38, .34, .7, o.broth)}${rg(id + 'e', .5, .5, .5, [[.78, '#000', 0], [1, '#000', .55]])}</defs>`;
    s += `<ellipse cx="60" cy="64" rx="55" ry="54" fill="#000" opacity=".35"/>`;
    s += `<circle cx="60" cy="60" r="54" fill="url(#${id}b)"/>`;
    s += `<path d="M22 32A48 48 0 0 1 78 13" stroke="#fff" stroke-opacity=".22" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="60" cy="60" r="45" fill="url(#${id}l)"/>`;
    // komadi
    (o.chunks || []).forEach(([cx, cy, rx, ry, c1, c2]) => { const d = blob(cx, cy, rx, ry, .22, 7, R, R() * 3);
      s += `<path d="${d}" fill="${c2}"/><path d="${blob(cx - 1, cy - 1.2, rx * .72, ry * .66, .2, 7, R, R() * 3)}" fill="${c1}"/>`; });
    // masne kapljice (paprika)
    for (let i = 0; i < (o.fat || 16); i++) { const [x, y] = inE(R, 60, 60, 38, 38), r = .9 + R() * 2.6;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${o.fatC}" opacity=".85"/><circle cx="${f(x - r * .35)}" cy="${f(y - r * .35)}" r="${f(r * .35)}" fill="#fff" opacity=".55"/>`; }
    if (o.extra) s += o.extra(R);
    s += herbs(R, o.herbs || 18, 60, 60, 36, 36);
    s += `<ellipse cx="44" cy="40" rx="17" ry="7" transform="rotate(-35 44 40)" fill="#fff" opacity=".13"/>`;
    s += `<circle cx="60" cy="60" r="45" fill="url(#${id}e)"/>`;
    s += `<circle cx="60" cy="60" r="45" fill="none" stroke="#0b0806" stroke-opacity=".6" stroke-width="1.2"/>`;
    return s;
  }
  const meatC = (R, n) => Array.from({ length: n }, () => { const [x, y] = inE(R, 60, 60, 28, 28), r = 6 + R() * 3; return [x, y, r, r * (.8 + R() * .3), '#8a4424', '#4a1f0e']; });
  const fishC = (R, n) => Array.from({ length: n }, () => { const [x, y] = inE(R, 60, 60, 27, 27), r = 6 + R() * 3; return [x, y, r * 1.2, r * .85, '#f4e6cc', '#c9a982']; });

  const NEW = {
    soup_dark: (R, u) => bowlSoup(R, u, { broth: [[0, '#c2552a'], [.6, '#8f2e14'], [1, '#5a1a0a']], fatC: '#f08a2a', chunks: meatC(R, 6), fat: 18,
      extra: R => { let s = ''; for (let i = 0; i < 4; i++) { const [x, y] = inE(R, 60, 60, 30, 30), a = R() * 6; s += `<g transform="rotate(${f(a * 57)} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y)}" rx="6" ry="2.4" fill="#d92a16"/><ellipse cx="${f(x - 1)}" cy="${f(y - .8)}" rx="3.4" ry=".7" fill="#ff8a6a" opacity=".7"/></g>`; } return s; } }),
    soup: (R, u) => bowlSoup(R, u, { broth: [[0, '#f2c35a'], [.6, '#d39a2c'], [1, '#9b6414']], fatC: '#ffd36a', chunks: [...Array.from({ length: 7 }, () => { const [x, y] = inE(R, 60, 60, 30, 30); return [x, y, 3.2, 2.4, '#f4a04a', '#d0742a']; }), ...Array.from({ length: 5 }, () => { const [x, y] = inE(R, 60, 60, 30, 30); return [x, y, 6, 1.6, '#fbf0c8', '#e4cf96']; })], fat: 22, herbs: 26 }),
    fish_soup: (R, u) => bowlSoup(R, u, { broth: [[0, '#d24a22'], [.6, '#a1280e'], [1, '#5e1406']], fatC: '#f59a34', chunks: fishC(R, 5), fat: 20 }),

    /* -------------------- odrezak, narezan -------------------- */
    steak: (R, u) => { const id = 'kp' + u;
      let s = `<defs>${rg(id + 'm', .5, .5, .5, [[0, '#ec9a90'], [.45, '#d4646a'], [.72, '#a8404a'], [.86, '#6a2a18'], [1, '#2e1408']])}${lg(id + 't', 0, 0, 0, 1, [[0, '#fff', .2], [.5, '#fff', 0], [1, '#000', .3]])}</defs>`;
      s += `<ellipse cx="60" cy="64" rx="48" ry="32" fill="#000" opacity=".3"/>`;
      for (let i = 0; i < 6; i++) { const x = 24 + i * 14.5, y = 60 + Math.abs(i - 2.5) * 2, a = -22 + i * 9, d = blob(0, 0, 13, 27, .05, 10, R);
        s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="${d}" fill="#1e0c05" transform="translate(2 2)"/><path d="${d}" fill="url(#${id}m)"/><path d="${d}" fill="url(#${id}t)"/>` +
          `<path d="M-5 -10Q-2 0 -5 12M3 -12Q6 0 3 10" stroke="#f9c0b4" stroke-width=".8" fill="none" opacity=".45"/></g>`; }
      s += salt(R, 26, 60, 58, 40, 22) + pepper(R, 30, 60, 58, 40, 24) + sprig(R, 20, 96, 30, -.3) + parsley(R, 98, 30, .9);
      return s; },

    /* -------------------- riblji file -------------------- */
    zander: (R, u) => fillet(R, u, { a: '#f8ead0', b: '#e9bd76', c: '#b8792c', skin: '#5c5a52', skin2: '#8e8b80' }),
    trout: (R, u) => fillet(R, u, { a: '#f8c6a2', b: '#e39466', c: '#a85a2c', skin: '#4f4a3c', skin2: '#9a9070' }),

    /* -------------------- pire -------------------- */
    mash: (R, u) => { const id = 'kp' + u, d = blob(60, 62, 44, 37, .07, 12, R);
      let s = `<defs>${rg(id + 'm', .38, .34, .75, [[0, '#fffaf0'], [.6, '#f3e6c6'], [1, '#d8c495']])}${rg(id + 'b', .4, .4, .6, [[0, '#ffe58a'], [.7, '#f2c443'], [1, '#e0a92a', .85]])}<clipPath id="${id}c"><path d="${d}"/></clipPath></defs>`;
      s += `<path d="${d}" fill="#000" opacity=".28" transform="translate(1 3)"/><path d="${d}" fill="url(#${id}m)"/><g clip-path="url(#${id}c)">`;
      for (let i = 0; i < 5; i++) { const r = 7 + i * 6.5, ry = r * .8; s += `<path d="M${f(60 + r)} 62A${f(r)} ${f(ry)} 0 1 1 ${f(60 - r * .8)} ${f(62 + ry * .55)}" stroke="#c4aa74" stroke-width="2.4" fill="none" opacity=".5"/><path d="M${f(60 + r)} 60.6A${f(r)} ${f(ry)} 0 1 1 ${f(60 - r * .8)} ${f(60.6 + ry * .55)}" stroke="#fff" stroke-width="1.4" fill="none" opacity=".75"/>`; }
      s += `</g><path d="${blob(58, 58, 11, 8, .25, 8, R)}" fill="url(#${id}b)"/><ellipse cx="54" cy="55" rx="4" ry="1.6" fill="#fff" opacity=".75"/>`;
      for (let i = 0; i < 14; i++) { const [x, y] = inE(R, 60, 60, 32, 26), a = R() * 3; s += `<path d="M${f(x)} ${f(y)}l${f(Math.cos(a) * 3.4)} ${f(Math.sin(a) * 3.4)}" stroke="#3f7a22" stroke-width="1.6" stroke-linecap="round"/>`; }
      return s + pepper(R, 18, 60, 60, 32, 26); },

    /* -------------------- ćevapi -------------------- */
    cevapi: (R, u) => { const id = 'kp' + u;
      let s = `<defs>${lg(id + 'c', 0, 0, 0, 1, [[0, '#b0703f'], [.3, '#8a4a26'], [.75, '#5a2a12'], [1, '#2e1408']])}</defs>`;
      for (let i = 0; i < 6; i++) { const y = 26 + i * 12.5, x = 60 + (R() - .5) * 6, a = -8 + R() * 16;
        s += `<g transform="rotate(${f(a)} ${f(x)} ${y})"><rect x="${f(x - 26)}" y="${y - 4}" width="52" height="13" rx="6.5" fill="#000" opacity=".35"/><rect x="${f(x - 26)}" y="${y - 6.5}" width="52" height="13" rx="6.5" fill="url(#${id}c)"/>` +
          [-14, -3, 8, 18].map(o => `<path d="M${f(x + o)} ${y - 6}l-3.5 12" stroke="#1e0c04" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>`).join('') +
          `<path d="M${f(x - 20)} ${y - 3.5}h38" stroke="#e8b080" stroke-width="1.4" stroke-linecap="round" opacity=".45"/></g>`; }
      return s + pepper(R, 14, 60, 60, 30, 36); },

    /* -------------------- pečeni krumpir -------------------- */
    potato_sp: (R, u) => { const id = 'kp' + u;
      let s = `<defs>${rg(id + 'p', .45, .7, .8, [[0, '#ffe8a8'], [.5, '#f3bd58'], [.9, '#d08428'], [1, '#9a5616']])}</defs>`;
      const pos = [[60, 60, 0]]; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + R() * .5, r = 22 + R() * 12; pos.push([60 + Math.cos(a) * r, 62 + Math.sin(a) * r * .9, R() * 360]); }
      pos.forEach(([x, y, rot], i) => {
        const w = 17, h = 11, body = `M${-w} 4Q${-w} ${-h} 0 ${-h - 2}Q${w} ${-h} ${w} 4Q0 8 ${-w} 4Z`;
        s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><path d="${body}" fill="#000" opacity=".32" transform="translate(1.2 2.4)"/><path d="${body}" fill="url(#${id}p)"/>` +
          `<path d="M${-w} 4Q0 8 ${w} 4" stroke="#7a3e0e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${-w + 2} 3Q0 6.4 ${w - 2} 3" stroke="#b86e2a" stroke-width="1" fill="none"/>` +
          `<path d="M-9 -4Q-2 -10 6 -8" stroke="#fff6d2" stroke-width="1.6" fill="none" opacity=".75" stroke-linecap="round"/><circle cx="4" cy="-2" r="1.6" fill="#c9802c" opacity=".6"/></g>`; });
      return s + salt(R, 24, 60, 60, 40, 36) + sprig(R, 78, 22, 24, 2.4) + herbs(R, 10, 60, 60, 36, 32); },

    /* -------------------- odrezak u mrvicama (bečki, zagrebački) -------------------- */
    breading: (R, u) => schnitzel(R, u, 1), chicken_panko: (R, u) => schnitzel(R, u, 0),

    /* -------------------- medaljoni / svinjetina -------------------- */
    pork: (R, u) => { const id = 'kp' + u;
      let s = `<defs>${rg(id + 'r', .45, .4, .6, [[0, '#e7b48a'], [.55, '#b87444'], [.85, '#7a3a18'], [1, '#3e1a08']])}</defs>`;
      [[38, 44, 21], [82, 48, 20], [60, 84, 22]].forEach(([x, y, r]) => {
        s += `<circle cx="${x + 1.5}" cy="${y + 2.5}" r="${r}" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}r)"/>` +
          [-8, 0, 8].map(o => `<path d="M${x - r * .7 + o} ${y - r * .55}l${f(r * .9)} ${f(r * 1.1)}" stroke="#2a1206" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>`).join('') +
          `<ellipse cx="${x - r * .32}" cy="${y - r * .38}" rx="${r * .32}" ry="${r * .13}" transform="rotate(-30 ${x} ${y})" fill="#fff" opacity=".22"/>`; });
      return s + salt(R, 14, 60, 60, 38, 38) + pepper(R, 16, 60, 60, 38, 38) + sprig(R, 18, 76, 22, -1.0); },

    chicken: (R, u) => { const id = 'kp' + u, d = blob(60, 60, 44, 27, .07, 10, R, -.35);
      let s = `<defs>${lg(id + 'g', 0, 0, 1, 1, [[0, '#f7d39a'], [.5, '#e0a35e'], [1, '#a5602a']])}</defs><path d="${d}" fill="#000" opacity=".32" transform="translate(1.5 3)"/><path d="${d}" fill="url(#${id}g)"/><clipPath id="${id}k"><path d="${d}"/></clipPath><g clip-path="url(#${id}k)">`;
      for (let i = 0; i < 6; i++) { const x = 26 + i * 13; s += `<path d="M${x} 30l18 50" stroke="#5a2a0c" stroke-width="3.4" stroke-linecap="round" opacity=".6"/>`; }
      return s + '</g>' + `<ellipse cx="46" cy="48" rx="14" ry="5" transform="rotate(-25 46 48)" fill="#fff" opacity=".22"/>` + herbs(R, 12, 60, 60, 30, 14) + pepper(R, 14, 60, 60, 32, 16); },
  };

  function fillet(R, u, c) {
    const id = 'kp' + u, d = 'M10 74C22 44 70 28 110 42C106 66 66 92 10 74Z';
    let s = `<defs>${lg(id + 'f', 0, 0, .3, 1, [[0, c.a], [.55, c.b], [1, c.c]])}${lg(id + 's', 0, 0, 1, 0, [[0, c.skin], [.5, c.skin2], [1, c.skin]])}</defs>`;
    s += `<path d="${d}" fill="#000" opacity=".32" transform="translate(1.5 3.5)"/><path d="${d}" fill="url(#${id}s)" transform="translate(0 2.6)"/><path d="${d}" fill="url(#${id}f)"/>`;
    // ljuspice / listići mesa
    for (let i = 0; i < 7; i++) { const x = 24 + i * 12, y = 66 - (x - 20) * .3; s += `<path d="M${x} ${f(y - 10)}q6 7 2 16" stroke="${c.c}" stroke-width="1.5" fill="none" opacity=".55"/><path d="M${x + 1.4} ${f(y - 10)}q6 7 2 16" stroke="#fff" stroke-width=".9" fill="none" opacity=".5"/>`; }
    // pečena korica uz rub
    s += `<path d="M14 72C30 50 70 36 106 44" stroke="${c.c}" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>`;
    // maslac sa začinskim biljem
    s += `<path d="${blob(60, 58, 13, 6, .3, 8, R, -.3)}" fill="#fff2b8" opacity=".5"/><ellipse cx="54" cy="55" rx="7" ry="2" transform="rotate(-18 54 55)" fill="#fff" opacity=".6"/>`;
    return s + herbs(R, 16, 62, 58, 30, 10) + pepper(R, 10, 62, 58, 30, 10) + parsley(R, 92, 40, .8);
  }
  function schnitzel(R, u, veal) {
    const id = 'kp' + u, d = blob(60, 60, 48, 36, .14, 13, R, -.2);
    let s = `<defs>${rg(id + 'z', .4, .36, .75, [[0, '#f8cf72'], [.55, '#e1993a'], [.9, '#b5671e'], [1, '#7a4010']])}</defs>`;
    s += `<path d="${d}" fill="#000" opacity=".32" transform="translate(1.5 3.5)"/><path d="${d}" fill="url(#${id}z)"/>`;
    for (let i = 0; i < 260; i++) { const [x, y] = inE(R, 60, 60, 44, 32), w = .5 + R() * 1.4, k = R();
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(w)}" fill="${k < .45 ? '#fbe0a0' : k < .8 ? '#c67a26' : '#8f4c12'}" opacity="${f(.5 + R() * .4)}"/>`; }
    s += `<ellipse cx="44" cy="44" rx="18" ry="7" transform="rotate(-25 44 44)" fill="#fff" opacity=".15"/>`;
    return s + (veal ? '' : herbs(R, 6, 60, 60, 36, 26));
  }

  // obujam i tekstura za svaki sloj: sjaj na rubovima (kao zaobljeno), sitna zrnatost, meka sjena
  const vol = (id, sd, sc, grain, gf) => `<filter id="${id}" x="-5%" y="-10%" width="110%" height="130%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="${sd}" result="b"/>` +
    `<feSpecularLighting in="b" surfaceScale="${sc}" specularConstant=".55" specularExponent="16" lighting-color="#fff3dc" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>` +
    `<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>` +
    `<feDiffuseLighting in="b" surfaceScale="${sc}" diffuseConstant="1" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting>` +
    `<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1=".78" k2=".4" result="lit"/>` +
    `<feTurbulence type="fractalNoise" baseFrequency="${gf}" numOctaves="2" seed="7" result="n"/>` +
    `<feColorMatrix in="n" type="matrix" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 0  -1.4 0 0 0 ${grain}" result="n2"/>` +
    `<feComposite in="n2" in2="SourceAlpha" operator="in" result="g"/>` +
    `<feComposite in="lit" in2="SourceAlpha" operator="in" result="lit2"/>` +
    `<feMerge><feMergeNode in="lit2"/><feMergeNode in="g"/><feMergeNode in="s2"/></feMerge></filter>`;
  const wrap = (svg, id, f) => svg.replace(/(<svg[^>]*>)([\s\S]*)(<\/svg>)$/, (m, a, b, c) => `${a}<defs>${f}</defs><g filter="url(#${id})">${b}</g>${c}`);
  const origLayer = K.layer;
  K.layer = function (key, o) {
    const r = origLayer(key, o); if (!r || !r.svg) return r;
    const id = 'kv' + (++N); r.svg = wrap(r.svg, id, vol(id, 9, 7, .5, .55)); return r;
  };
  K.top = function (key, seed) {
    const fn = NEW[key];
    if (!fn) { const id = 'kv' + (++N); return wrap(orig(key, seed), id, vol(id, 2.2, 3, .42, 1.6)); }
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${fn(rng(hash(key) + (seed || 0)), ++N)}</svg>`;
  };
  K.plus = { blob, rng, parsley, sprig, herbs, keys: Object.keys(NEW) };
})();
