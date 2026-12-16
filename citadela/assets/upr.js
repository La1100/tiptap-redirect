/* =====================================================================
   RESTORAN CITADELA · TipTap Signature demo — uprava: statistika i analitika
   Demo podaci (assets/mock.js) + stvarni događaji iz digitalnog jelovnika
   i rezervacija na ovom uređaju (localStorage cit_ev, cit_myres).
   ===================================================================== */
(function () {
'use strict';
const U = window.UC, M = window.UCM, K = window.KART, O = window.TT_OFFER;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f1 = n => Math.round(n * 10) / 10;
const nf = n => Math.round(n).toLocaleString('hr-HR');
const nfp = n => (+n).toLocaleString('hr-HR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rsd = n => n >= 1e6 ? `${(n / 1e6).toFixed(2).replace('.', ',')} mil.` : nf(n);
const pct = (a, b) => (b ? (a - b) / b * 100 : 0);
const C = { citadela: '#CFA670', prev: 'rgba(233,226,214,.55)' };
const SRC = [['Digitalni jelovnik', '#CFA670'], ['Telefon', '#3F8F99'], ['Instagram', '#E39AAE'], ['Uživo', '#E9E2D6']];
const WD = ['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned'];
const MON = ['sij', 'velj', 'ožu', 'tra', 'svi', 'lip', 'srp', 'kol', 'ruj', 'lis', 'stu', 'pro'];
const qs = new URLSearchParams(location.search);
const ALL = U.locs.map(l => l.id), SHORT = id => (U.locs.find(l => l.id === id) || {}).short || id;
let LOCS = ALL.includes(qs.get('lokal')) ? [qs.get('lokal')] : ALL.slice();
let P = 7;
const ITEMS = U.items.concat(U.kolaci); const BY = {}; ITEMS.forEach(i => BY[i.id] = i);
const now = new Date(), rawH = now.getHours() + now.getMinutes() / 60, late = rawH < 6;
const today = M.day0(late ? M.addD(now, -1) : now), nowH = late ? rawH + 24 : rawH; // poslovni dan traje do 06h
const IC = {
  home: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/></svg>',
  cash: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/></svg>',
  menu: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 5h14M5 12h14M5 19h9"/></svg>',
  cal: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  star: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
  pin: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  cake: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 20h16M5 20v-7h14v7M5 16c2 1.4 4 1.4 7 0s5-1.4 7 0M12 13V8M12 5.5v.5"/></svg>',
  plan: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2.2"/><rect x="13" y="13" width="5" height="5" rx="1.2"/></svg>',
  spark: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3.5 13.9 9.1 19.5 11 13.9 12.9 12 18.5 10.1 12.9 4.5 11 10.1 9.1Z"/><path d="M18.5 3.5v3M17 5h3M5.5 16.5v3M4 18h3" stroke-linecap="round"/></svg>',
  eye: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  cup: '<svg viewBox="0 0 24 24" fill="none" stroke="#CFA670" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9h12v4.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.7a2.3 2.3 0 0 1 0 4.6h-1.9"/></svg>',
  chart: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'
};

// ---------------------------------------------------------------- podaci za izabrani period
const range = (end, n) => Array.from({ length: n }, (_, i) => M.addD(end, i - n + 1));
function daySales(d, cut) { // zbir izabranih lokala; cut = samo sati koji su prošli (danas i isti dan prošle godine)
  let rev = 0, cov = 0, tk = 0; const by = {};
  LOCS.forEach(l => { const s = M.sales(l, d); let r = 0, c = 0, t = 0; s.hours.forEach(h => { const hh = h.h < 6 ? h.h + 24 : h.h; if (cut != null && hh + 1 > cut + .001) return; r += h.rev; c += h.covers; }); t = Math.round(c / 2.1); by[l] = r; rev += r; cov += c; tk += t; });
  return { d, rev, cov, tk, by };
}
const LY = 364; // isti dan u nedelji, godinu dana ranije: poređenje sa istim periodom prošle godine (sezona je ista)
function period(n, offset = 0) { const end = M.addD(today, -offset); return range(end, n).map((d, i) => daySales(d, i === n - 1 && (offset === 0 || offset === LY) ? nowH : null)); }
function resIn(days) { const out = []; days.forEach(x => LOCS.forEach(l => M.reservations(l, x.d).forEach(r => out.push(r)))); return out; }

// ---------------------------------------------------------------- tooltip
const tip = document.createElement('div'); tip.className = 'tip'; document.body.appendChild(tip);
function showTip(e, html) { tip.innerHTML = html; tip.classList.add('on'); const x = Math.min(innerWidth - tip.offsetWidth - 12, e.clientX + 14), y = Math.max(8, e.clientY - tip.offsetHeight - 14); tip.style.left = x + 'px'; tip.style.top = y + 'px'; }
const hideTip = () => tip.classList.remove('on');
function bindTips(root, fn) { $$('[data-tip]', root).forEach(el => { el.addEventListener('pointermove', e => showTip(e, fn(el.dataset.tip))); el.addEventListener('pointerleave', hideTip); }); }

// ---------------------------------------------------------------- grafikoni (SVG)
function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v || 1))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
function spark(vals, col) {
  const w = 160, h = 34, mx = Math.max(...vals, 1), mn = Math.min(...vals), k = vals.length > 1 ? w / (vals.length - 1) : w;
  const pts = vals.map((v, i) => [i * k, h - 4 - (v - mn) / ((mx - mn) || 1) * (h - 10)]);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="${f1(pts[pts.length - 1][0])}" cy="${f1(pts[pts.length - 1][1])}" r="2.6" fill="${col}"/></svg>`;
}
function barsDaily(days, W = 760) {
  const H = W < 520 ? 220 : 250, l = 46, r = 8, tp = 12, b = 26, n = days.length, iw = W - l - r, ih = H - tp - b;
  const mx = niceMax(Math.max(...days.map(x => x.rev))), bw = iw / n, gap = Math.max(2, Math.min(6, bw * .22));
  let s = `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Promet po danima"><g class="g">`;
  for (let i = 0; i <= 4; i++) { const y = tp + ih - ih * i / 4; s += `<line x1="${l}" x2="${W - r}" y1="${f1(y)}" y2="${f1(y)}"/><text x="${l - 8}" y="${f1(y + 4)}" text-anchor="end">${rsd(mx * i / 4).replace(' mil.', 'M')}</text>`; }
  s += '</g>';
  days.forEach((x, i) => {
    const x0 = l + i * bw + gap / 2, w = bw - gap; let y = tp + ih;
    LOCS.forEach((loc, k) => { const v = x.by[loc] || 0, hh = v / mx * ih; y -= hh; const top = k === LOCS.length - 1; s += top ? `<path d="M${f1(x0)} ${f1(y + hh)}V${f1(y + Math.min(4, hh))}Q${f1(x0)} ${f1(y)} ${f1(x0 + Math.min(4, w / 2))} ${f1(y)}H${f1(x0 + w - Math.min(4, w / 2))}Q${f1(x0 + w)} ${f1(y)} ${f1(x0 + w)} ${f1(y + Math.min(4, hh))}V${f1(y + hh)}Z" fill="${C[loc]}"/>` : `<rect x="${f1(x0)}" y="${f1(y + 1)}" width="${f1(w)}" height="${f1(Math.max(0, hh - 1))}" fill="${C[loc]}"/>`; });
    if (n <= 31 && ((n <= 14 && (W >= 560 || i % 2 === 0)) || (n > 14 && i % (W >= 560 ? 3 : 5) === 0))) s += `<text x="${f1(x0 + w / 2)}" y="${H - 8}" text-anchor="middle">${n <= 14 && W >= 560 ? WD[(x.d.getDay() + 6) % 7] + ' ' + x.d.getDate() : x.d.getDate() + '.'}</text>`;
    else if (n > 31 && x.d.getDate() === 1) s += `<text x="${f1(x0)}" y="${H - 8}">${MON[x.d.getMonth()]}</text>`;
    s += `<rect class="hit" x="${f1(l + i * bw)}" y="${tp}" width="${f1(bw)}" height="${ih}" data-tip="${i}"/>`;
  });
  return s + '</svg>';
}
function linesHourly(a, b, W = 760) { // a = danas (do sada), b = isti dan prošle godine
  const H = 230, l = 46, r = 10, tp = 12, bt = 26, iw = W - l - r, ih = H - tp - bt, hrs = b.map(x => x.h), n = hrs.length;
  const mx = niceMax(Math.max(...a.map(x => x.rev), ...b.map(x => x.rev), 1)), X = i => l + iw * i / Math.max(1, n - 1), Y = v => tp + ih - v / mx * ih;
  let s = `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Promet po satu"><g class="g">`;
  for (let i = 0; i <= 4; i++) { const y = tp + ih - ih * i / 4; s += `<line x1="${l}" x2="${W - r}" y1="${f1(y)}" y2="${f1(y)}"/><text x="${l - 8}" y="${f1(y + 4)}" text-anchor="end">${mx >= 8000 ? nf(mx * i / 4 / 1000) + 'k' : nf(mx * i / 4)}</text>`; }
  s += '</g>';
  hrs.forEach((h, i) => { if (i % (W < 420 ? 3 : 2) === 0) s += `<text x="${f1(X(i))}" y="${H - 8}" text-anchor="middle">${String(h).padStart(2, '0')}</text>`; });
  s += `<path d="M${b.map((x, i) => f1(X(i)) + ' ' + f1(Y(x.rev))).join('L')}" fill="none" stroke="${C.prev}" stroke-width="2" stroke-dasharray="5 5"/>`;
  if (a.length) { s += `<path d="M${a.map((x, i) => f1(X(i)) + ' ' + f1(Y(x.rev))).join('L')}L${f1(X(a.length - 1))} ${tp + ih}L${l} ${tp + ih}Z" fill="url(#ag)" opacity=".5"/><path d="M${a.map((x, i) => f1(X(i)) + ' ' + f1(Y(x.rev))).join('L')}" fill="none" stroke="#CFA670" stroke-width="2.4" stroke-linejoin="round"/><circle cx="${f1(X(a.length - 1))}" cy="${f1(Y(a[a.length - 1].rev))}" r="5" fill="#CFA670" stroke="#1A120D" stroke-width="2"/>`; }
  s += `<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFA670" stop-opacity=".35"/><stop offset="1" stop-color="#CFA670" stop-opacity="0"/></linearGradient></defs>`;
  hrs.forEach((h, i) => { s += `<rect class="hit" x="${f1(X(i) - iw / n / 2)}" y="${tp}" width="${f1(iw / n)}" height="${ih}" data-tip="${i}"/>`; });
  return s + '</svg>';
}
function heatmap(grid, hours, Wt = 640) {
  const l = 40, cw = Math.max(20, Math.min(44, (Wt - l - 4) / hours.length)), chh = Math.max(24, Math.min(40, cw * 1.05)), tp = 18, W = l + hours.length * cw + 4, H = tp + 7 * chh + 4, mx = Math.max(...grid.flat(), 1);
  let s = `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gosti po danu i satu">`;
  hours.forEach((h, j) => { if (j % 2 === 0) s += `<text x="${l + j * cw + cw / 2}" y="11" text-anchor="middle">${String(h).padStart(2, '0')}</text>`; });
  grid.forEach((row, i) => { s += `<text x="${l - 8}" y="${tp + i * chh + chh / 2 + 4}" text-anchor="end">${WD[i]}</text>`; row.forEach((v, j) => { const a = .05 + .95 * Math.pow(v / mx, 1.15); s += `<rect x="${l + j * cw + 1}" y="${tp + i * chh + 1}" width="${cw - 2}" height="${chh - 2}" rx="4" fill="#CFA670" fill-opacity="${a.toFixed(3)}" data-tip="${i}|${j}"/>`; }); });
  return s + '</svg>';
}
function scatter(rows, W = 760) {
  const H = W < 520 ? 300 : 340, l = 48, r = 14, tp = 14, b = 34, iw = W - l - r, ih = H - tp - b;
  const mxq = niceMax(Math.max(...rows.map(x => x.q))), mxm = niceMax(Math.max(...rows.map(x => x.margin)));
  const medQ = rows.map(x => x.q).sort((a, c) => a - c)[Math.floor(rows.length / 2)], medM = rows.map(x => x.margin).sort((a, c) => a - c)[Math.floor(rows.length / 2)];
  const X = q => l + q / mxq * iw, Y = m => tp + ih - m / mxm * ih;
  let s = `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Inženjering jelovnika"><g class="g">`;
  for (let i = 0; i <= 4; i++) { const y = tp + ih - ih * i / 4, x = l + iw * i / 4; s += `<line x1="${l}" x2="${W - r}" y1="${f1(y)}" y2="${f1(y)}"/><text x="${l - 8}" y="${f1(y + 4)}" text-anchor="end">${nf(mxm * i / 4)}</text><text x="${f1(x)}" y="${H - 14}" text-anchor="middle">${nf(mxq * i / 4)}</text>`; }
  s += `</g><path d="M${f1(X(medQ))} ${tp}V${tp + ih}M${l} ${f1(Y(medM))}H${W - r}" stroke="rgba(241,234,223,.22)" stroke-dasharray="4 5"/>`;
  [['Zvijezde', W - r - 8, tp + 14, 'end'], ['Zagonetke', l + 8, tp + 14, 'start'], ['Radni konji', W - r - 8, tp + ih - 8, 'end'], ['Za preispitivanje', l + 8, tp + ih - 8, 'start']].forEach(([t2, x, y, a]) => { s += `<text x="${x}" y="${y}" text-anchor="${a}" style="font:600 12.5px var(--f-b);fill:rgba(241,234,223,.5)">${t2}</text>`; });
  s += `<text x="${l + iw / 2}" y="${H}" text-anchor="middle">Prodato porcija u periodu</text><text x="12" y="${tp + ih / 2}" transform="rotate(-90 12 ${tp + ih / 2})" text-anchor="middle">Zarada po porciji, €</text>`;
  rows.forEach((x, i) => { const sig = x.it.sig; s += `<circle cx="${f1(X(x.q))}" cy="${f1(Y(x.margin))}" r="${sig ? 6.5 : 4.5}" fill="${sig ? '#CFA670' : 'rgba(233,226,214,.55)'}" stroke="#1A120D" stroke-width="2" data-tip="${i}"/>`; });
  const placed = [];
  rows.filter(x => x.it.sig).forEach(x => { const tw = x.it.sr.length * 6.4, cx = X(x.q), cy = Y(x.margin); const cand = [[cx + 9, cy + 4, 'start'], [cx - 9, cy + 4, 'end'], [cx + 9, cy - 10, 'start'], [cx + 9, cy + 17, 'start']];
    for (const [tx, ty, an] of cand) { const x0 = an === 'end' ? tx - tw : tx, bb = [x0 - 2, ty - 11, x0 + tw + 2, ty + 3]; if (bb[2] > W - 4 || bb[0] < l) continue; if (placed.some(p => !(bb[2] < p[0] || bb[0] > p[2] || bb[3] < p[1] || bb[1] > p[3]))) continue; placed.push(bb); s += `<text x="${f1(tx)}" y="${f1(ty)}" text-anchor="${an}" style="font:600 11.5px var(--f-b);fill:#E6C899">${esc(x.it.sr)}</text>`; break; } });
  return { svg: s + '</svg>', medQ, medM };
}
function hbars(rows, col, fmt) { const mx = Math.max(...rows.map(r => r[1]), 1); return `<div class="stars">${rows.map(r => `<div style="grid-template-columns:120px 1fr 64px"><span>${esc(r[0])}</span><i><em style="width:${f1(r[1] / mx * 100)}%;background:${r[2] || col}"></em></i><b class="num" style="text-align:right;font-weight:600">${fmt(r[1])}</b></div>`).join('')}</div>`; }


// ---------------------------------------------------------------- ponuda za mirne sate
// Vlasnik odabere dane, sate i ponudu; gost je u jelovniku vidi samo tada (assets/ponuda.js).
// Stavke se biraju po kategorijama iz data.js, pa isti šabloni rade i za sljedeće lokale.
const DRS = U.drinks.map((d, i) => Object.assign({ id: 'd' + i, kind: 'drink' }, d));
const ANY = id => BY[id] || DRS.find(d => d.id === id);
const OFFER_PICK = { coffee: /^cappuccino/i };
function offerTemplates() {
  const dr = (cat, re) => DRS.find(d => d.cat === cat && (!re || re.test(d.sr))) || DRS.find(d => d.cat === cat);
  const coffee = dr('topli', OFFER_PICK.coffee), pal = BY['palacinke-cokolada'], juha = BY['dnevna-juha'], cob = BY['cobanac'], fis = BY['fis-paprikas'], gras = DRS.find(d => /^Graševina \(Belje\) 1 l/.test(d.sr)) || dr('vina');
  return [
    { id: 'kava-palacinke', sr: 'Kava i palačinke', en: 'Coffee and pancakes', items: [coffee, pal], fit: [9, 12] },
    { id: 'rucak', sr: 'Ručak radnim danom', en: 'Weekday lunch', items: [juha, cob], fit: [12, 16] },
    { id: 'fis-vino', sr: 'Fiš i graševina', en: 'Fiš and Graševina', items: [fis, gras], fit: [15, 19] }
  ].filter(t => t.items.every(Boolean) && new Set(t.items.map(i => i.id)).size === t.items.length)
    .map(t => Object.assign(t, { ids: t.items.map(i => i.id), sum: Math.round(t.items.reduce((a, i) => a + i.price, 0) * 100) / 100 }));
}
function othumb(it) {
  if (!it) return '';
  if (it.kind === 'drink') return it.img ? `<img src="../img/f/${it.img}-t.webp" alt="">` : it.pack ? `<img class="ct" src="../img/p/${it.pack}-t.webp" alt="">` : IC.cup;
  if (it.cut) return `<img class="ct" src="../img/c/${it.cut}-t.webp" alt="">`;
  if (it.img && it.img.length) return `<img src="../img/f/${it.img[0]}-t.webp" alt="">`;
  return `<img class="ct" src="../img/i/${it.id}.webp" alt="">`;
}
const OH = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
function guestGrid(locs) { // prosječno gostiju po danu u nedelji i satu (zbir lokala), posljednja 4 tjedna
  const g = Array.from({ length: 7 }, () => OH.map(() => 0)), n = [0, 0, 0, 0, 0, 0, 0];
  range(M.addD(today, -1), 28).forEach(d => { const wd = (d.getDay() + 6) % 7; n[wd]++; locs.forEach(l => M.sales(l, d).hours.forEach(h => { const j = OH.indexOf(h.h); if (j >= 0) g[wd][j] += h.covers; })); });
  return g.map((r, i) => r.map(v => n[i] ? v / n[i] : 0));
}
function slowWindow(grid) { // najmirnija dva sata radnim danima (pon–čet), između 9 i 21h
  const days = [0, 1, 2, 3]; let best = null;
  for (let j = OH.indexOf(9); j <= OH.indexOf(19); j++) { const v = days.reduce((a, d) => a + grid[d][j] + grid[d][j + 1], 0) / (days.length * 2); if (!best || v < best.v) best = { v, from: OH[j], to: OH[j] + 2 }; }
  return { days, from: best.from, to: best.to, perHour: Math.round(best.v), peak: Math.round(Math.max(...grid.flat())) };
}
function offerGuests(grid, days, from, to) { let s = 0; days.forEach(d => { for (let h = from; h < to; h++) { const j = OH.indexOf(h); if (j >= 0) s += grid[d][j]; } }); return s; }
function logEv(type, id) { try { const ev = JSON.parse(localStorage.getItem('cit_ev') || '[]'); ev.push({ t: Date.now(), type, id, loc: 'uprava' }); if (ev.length > 400) ev.splice(0, ev.length - 400); localStorage.setItem('cit_ev', JSON.stringify(ev)); } catch (e) { } }
const plPon = n => { const a = n % 10, b = n % 100; return a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'ponude' : 'ponuda'; };
const locWord = locs => !locs || locs.length !== 1 ? (ALL.length > 1 ? 'svi lokali' : SHORT(ALL[0])) : SHORT(locs[0]);
function offerBlock() {
  const o = O.get(), now = new Date();
  if (!o) {
    const w = slowWindow(guestGrid(LOCS));
    return `<div class="ofb" id="ofb"><div class="ofb-h">${IC.spark}<div><b>Popunite mirne sate</b><p>Najmirnije je ${esc(O.winLabel(w))}: oko ${w.perHour} gostiju na sat, a u najjačem terminu ${w.peak}. Pokrenite ponudu koju gosti u jelovniku vide samo tada.</p></div></div><button class="btn btn-m btn-s" id="ofNew">${IC.spark}Napravi ponudu</button></div>`;
  }
  const parts = o.items.map(ANY).filter(Boolean), on = O.live(o, now), nx = O.next(o, now);
  const st = on ? `U toku · gosti je vide do ${O.hh(o.to)}h` : nx ? `Zakazano · sljedeći put ${nx.days === 0 ? 'danas' : nx.days === 1 ? 'sutra' : ['u ponedjeljak', 'u utorak', 'u srijedu', 'u četvrtak', 'u petak', 'u subotu', 'u nedjelju'][nx.wd]} u ${O.hh(nx.h)}h` : 'Nije zakazana';
  let ev = []; try { ev = JSON.parse(localStorage.getItem('cit_ev') || '[]'); } catch (e) { }
  const cnt = k => ev.filter(e => e.type === k && e.t >= o.created).length;
  const est = Math.round(offerGuests(guestGrid(o.locs || ALL), o.days, o.from, o.to) * .1);
  return `<div class="ofb on" id="ofb"><div class="ofb-st${on ? ' live' : ''}"><i></i>${esc(st)}</div>
    <div class="ofb-o"><span class="ofb-th">${parts.map(p => `<span>${othumb(p)}</span>`).join('')}</span><div><b>${esc(o.sr)}</b><span>${esc(parts.map(p => p.sr).join(' + '))}</span><span><b class="num">${nfp(o.price)} €</b> umjesto ${nfp(o.was)} · ${esc(O.winLabel(o))} · ${locWord(o.locs)}</span></div></div>
    <div class="mini"><div><span>Vidjeli u jelovniku</span><b class="num">${nf(cnt('offer_view'))}</b></div><div><span>Dodali na popis</span><b class="num">${nf(cnt('offer_add'))}</b></div><div><span>Procjena tjedno</span><b class="num">≈ ${nf(est)}</b><span>${plPon(est)}, ${nf(est * o.price)} €</span></div></div>
    <div class="ofb-a"><a class="btn btn-m btn-s" href="../?ponuda=pregled&amp;bez-uvoda${o.locs && o.locs.length === 1 ? '&amp;lokal=' + o.locs[0] : ''}" target="_blank" rel="noopener">${IC.eye}Pogledaj kako gost vidi</a><button class="btn btn-o btn-s" id="ofEdit">Uredi</button><button class="btn btn-o btn-s" id="ofStop">Zaustavi</button></div>
    <p class="note">„Vidjeli” i „Dodali” broje goste u jelovniku na ovom uređaju. Procjena računa da ponudu uzme svaki deseti gost u tom terminu.</p></div>`;
}
function openComposer() {
  const T = offerTemplates(); if (!T.length) return;
  const cur = O.get(); let s;
  if (cur) s = { days: cur.days.slice(), from: cur.from, to: cur.to, locs: (cur.locs || ALL).slice(), tpl: (T.find(t => t.id === cur.tpl) || T[0]).id, price: cur.price };
  else { const w = slowWindow(guestGrid(ALL)), tp = T.find(t => w.from >= t.fit[0] && w.from < t.fit[1]) || T[0]; s = { days: w.days, from: w.from, to: w.to, locs: ALL.slice(), tpl: tp.id, price: O.suggestPrice(tp.sum) }; }
  const box = document.createElement('div'); box.className = 'ofm'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'ofmT');
  document.body.appendChild(box); document.body.classList.add('lock'); requestAnimationFrame(() => box.classList.add('on'));
  const back = document.activeElement, onKey = e => { if (e.key === 'Escape') close(); };
  function close() { box.classList.remove('on'); document.body.classList.remove('lock'); removeEventListener('keydown', onKey); setTimeout(() => box.remove(), 220); if (back && back.focus) back.focus(); }
  addEventListener('keydown', onKey);
  const hrs = (a, b, sel) => { let o = ''; for (let h = a; h <= b; h++) o += `<option value="${h}"${h === sel ? ' selected' : ''}>${String(h).padStart(2, '0')}:00</option>`; return o; };
  function draw(focusSel) {
    const tp = T.find(t => t.id === s.tpl), grid = guestGrid(s.locs), g = offerGuests(grid, s.days, s.from, s.to), n = Math.round(g * .1), off = Math.round((1 - s.price / tp.sum) * 100);
    const per = s.days.length ? g / (s.days.length * (s.to - s.from)) : 0, pnow = new Date(); pnow.setHours(s.from, 40, 0, 0);
    const draft = { sr: tp.sr, en: tp.en, items: tp.ids, price: s.price, was: tp.sum, days: s.days, from: s.from, to: s.to, locs: s.locs };
    const allL = s.locs.length === ALL.length;
    box.innerHTML = `<div class="ofm-c"><button class="ofm-x" id="ofX" aria-label="Zatvori">×</button>
     <h2 id="ofmT">Popunite mirne sate</h2><p class="ofm-l">Gosti ponudu vide u digitalnom jelovniku samo u terminu koji odaberete. Izvan tog termina jelovnik izgleda kao i inače.</p>
     <div class="ofm-g"><div class="ofm-f">
      <h3>Kada</h3>
      <div class="ofm-days" role="group" aria-label="Dani">${O.WD.sr.map((d, i) => `<button type="button" class="chip" data-d="${i}" aria-pressed="${s.days.includes(i)}">${d}</button>`).join('')}</div>
      <div class="ofm-hrs"><label>Od<select id="ofFrom">${hrs(9, 22, s.from)}</select></label><label>Do<select id="ofTo">${hrs(s.from + 1, 24, s.to)}</select></label>
       ${ALL.length > 1 ? `<div class="segm" role="group" aria-label="Lokal">${[['all', 'Svi lokali']].concat(ALL.map(l => [l, SHORT(l)])).map(([k, v]) => `<button type="button" data-ol="${k}" aria-pressed="${k === 'all' ? allL : !allL && s.locs[0] === k}">${v}</button>`).join('')}</div>` : ''}</div>
      <p class="ofm-n">${s.days.length ? `U tom terminu prosječno dolazi oko <b class="num">${nf(per)}</b> gostiju na sat (posljednja 4 tjedna).` : 'Odaberite barem jedan dan.'}</p>
      <h3>Ponuda</h3>
      <div class="ofm-t">${T.map(t => `<button type="button" class="ofm-tp" data-t="${t.id}" aria-pressed="${t.id === s.tpl}"><span class="ofm-th">${t.items.map(i => `<span>${othumb(i)}</span>`).join('')}</span><b>${esc(t.sr)}</b><small>${esc(t.items.map(i => i.sr).join(' + '))}</small><small class="num">redovno ${nfp(t.sum)} €</small></button>`).join('')}</div>
      <div class="ofm-p"><span>Cijena ponude</span><div class="ofm-st"><button type="button" id="ofMinus" aria-label="50 centi manje">−</button><b class="num">${nfp(s.price)}<small>€</small></b><button type="button" id="ofPlus" aria-label="50 centi više">+</button></div><span class="num">umjesto ${nfp(tp.sum)} € · ${off > 0 ? '−' + off + '%' : 'bez popusta'}</span></div>
     </div><div class="ofm-v">
      <h3>Kako gost vidi</h3>
      <div class="ofm-pv" aria-hidden="true">${O.cardHTML(draft, { lang: 'sr', parts: tp.items.map(i => ({ name: i.sr, thumb: othumb(i) })), now: pnow, add: 'Dodaj na popis' })}</div>
      <div class="ofm-e"><b>Procjena</b><p>${s.days.length ? `U tom terminu tjedno dođe oko ${nf(g)} gostiju. Ako ponudu uzme svaki deseti, to je oko ${nf(n)} ${plPon(n)} i ${nf(n * s.price)} € tjedno.` : '—'}</p></div>
     </div></div>
     <div class="ofm-a"><button type="button" class="btn btn-m" id="ofGo"${s.days.length ? '' : ' disabled'}>${cur ? 'Spremi izmjene' : 'Pokreni ponudu'}</button><button type="button" class="btn btn-o" id="ofCancel">Odustani</button></div></div>`;
    $$('[data-d]', box).forEach(b => b.onclick = () => { const d = +b.dataset.d; s.days = s.days.includes(d) ? s.days.filter(x => x !== d) : s.days.concat(d).sort((a, c) => a - c); draw('[data-d="' + d + '"]'); });
    $('#ofFrom', box).onchange = e => { const d = s.to - s.from; s.from = +e.target.value; s.to = Math.min(24, Math.max(s.from + 1, s.from + d)); draw('#ofFrom'); };
    $('#ofTo', box).onchange = e => { s.to = +e.target.value; draw('#ofTo'); };
    $$('[data-ol]', box).forEach(b => b.onclick = () => { s.locs = b.dataset.ol === 'all' ? ALL.slice() : [b.dataset.ol]; draw('[data-ol="' + b.dataset.ol + '"]'); });
    $$('[data-t]', box).forEach(b => b.onclick = () => { if (s.tpl !== b.dataset.t) { s.tpl = b.dataset.t; s.price = O.suggestPrice(T.find(t => t.id === s.tpl).sum); } draw('[data-t="' + b.dataset.t + '"]'); });
    $('#ofMinus', box).onclick = () => { s.price = Math.max(.5, Math.round((s.price - .5) * 100) / 100); draw('#ofMinus'); };
    $('#ofPlus', box).onclick = () => { s.price = Math.min(tp.sum, Math.round((s.price + .5) * 100) / 100); draw('#ofPlus'); };
    $('#ofX', box).onclick = close; $('#ofCancel', box).onclick = close;
    box.onclick = e => { if (e.target === box) close(); };
    $('#ofGo', box).onclick = () => {
      const keep = cur && cur.tpl === tp.id;
      logEv(cur ? 'offer_edit' : 'offer_on', tp.sr); // prvo događaj, pa ponuda: meni u drugom tabu odmah upisuje svoj događaj
      O.set({ id: keep ? cur.id : 'p' + Date.now(), tpl: tp.id, sr: tp.sr, en: tp.en, items: tp.ids, price: s.price, was: tp.sum, days: s.days.slice(), from: s.from, to: s.to, locs: s.locs.slice(), created: keep ? cur.created : Date.now() });
      close(); render();
      const b = $('#ofb'); if (b) { b.scrollIntoView({ block: 'center', behavior: 'smooth' }); b.classList.add('flash'); }
    };
    const f = focusSel && $(focusSel, box); (f || $('#ofX', box)).focus({ preventScroll: true });
  }
  draw();
}

// ---------------------------------------------------------------- iscrtavanje
function render() {
  const cur = period(P), prev = period(P, LY), sum = (a, k) => a.reduce((x, y) => x + y[k], 0);
  const rev = sum(cur, 'rev'), revP = sum(prev, 'rev'), cov = sum(cur, 'cov'), covP = sum(prev, 'cov'), tk = sum(cur, 'tk'), tkP = sum(prev, 'tk');
  const avg = tk ? rev / tk : 0, avgP = tkP ? revP / tkP : 0;
  const res = resIn(cur), resP = resIn(prev), dig = res.filter(r => r.src === 'Digitalni jelovnik').length;
  const dayN = Math.max(P, 14), daysChart = P >= 14 ? cur : period(14);
  const delta = (a, b, inv) => { const d = pct(a, b), up = d >= 0; return `<span class="dl ${up !== !!inv ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${Math.abs(d).toFixed(1).replace('.', ',')}%<em>&nbsp;u odnosu na prošlu godinu</em></span>`; };
  const lab = { 1: 'danas do sada', 7: 'posljednjih 7 dana', 30: 'posljednjih 30 dana', 90: 'posljednjih 90 dana' }[P];
  // recenzije: Google ocjena s njihova profila; nove recenzije uz TipTap kartice su procjena
  const RV = {}; ALL.forEach(l => RV[l] = [U.google[l].r, U.google[l].n]); const rvBase = LOCS.reduce((a, l) => a + RV[l][1], 0);
  const newRev = Math.round(cov * .004), newRevP = Math.round(covP * .0014) /* ≈ 1 recenzija na 250 gostiju uz kartice, bez njih ≈ 1 na 700 */, rating = (LOCS.reduce((a, l) => a + RV[l][0] * RV[l][1], 0) / rvBase).toFixed(1);
  // događaji sa ovog uređaja
  let ev = []; try { ev = JSON.parse(localStorage.getItem('cit_ev') || '[]'); } catch (e) { }
  const evC = k => ev.filter(e => e.type === k).length;
  // funnel digitalnog jelovnika (demo + uživo)
  const scans = Math.round(cov * .64) + evC('open'), opened = Math.round(scans * .82) + Math.min(evC('view'), 1), split = Math.round(scans * .46) + Math.min(evC('split'), 1), added = Math.round(scans * .34) + Math.min(evC('add'), 1), shown = Math.round(scans * .19) + Math.min(evC('show'), 1);
  // prodaja jela
  const from = cur[0].d; let sales = []; LOCS.forEach(l => M.itemSales(l, from, P).forEach(x => { const e = sales.find(y => y.id === x.id); if (e) { e.q += x.q; e.rev += x.rev; } else sales.push(Object.assign({}, x)); }));
  sales.sort((a, b) => b.q - a.q);
  const dishes = sales.filter(x => x.it.kind !== 'cake' && !['kolaci', 'deserti', 'prilozi'].includes(x.it.cat)), cakes = sales.filter(x => x.it.cat === 'deserti');
  const top = dishes.slice(0, 10), topMx = top[0] ? top[0].q : 1;
  // heatmap: posljednjih 28 dana
  const hrs = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0]; const grid = Array.from({ length: 7 }, () => hrs.map(() => 0)), cnt = Array.from({ length: 7 }, () => hrs.map(() => 0));
  range(M.addD(today, -1), 28).forEach(d => LOCS.forEach(l => { const s = M.sales(l, d), wd = (d.getDay() + 6) % 7; s.hours.forEach(h => { const j = hrs.indexOf(h.h); if (j >= 0) { grid[wd][j] += h.covers; cnt[wd][j]++; } }); }));
  const avgGrid = grid.map((r, i) => r.map((v, j) => cnt[i][j] ? Math.round(v / cnt[i][j] * LOCS.length) : 0));
  // po satu: danas vs isti dan prošle godine
  const hourOf = (d, onlyNow) => { const map = {}; LOCS.forEach(l => M.sales(l, d).hours.forEach(h => { map[h.h] = (map[h.h] || 0) + h.rev; })); const ordered = Object.keys(map).map(Number).sort((a, b) => (a < 6 ? a + 24 : a) - (b < 6 ? b + 24 : b)); return ordered.map(h => ({ h, rev: map[h] })).filter(x => !onlyNow || ((x.h < 6 ? x.h + 24 : x.h) + 1 <= nowH)); };
  const hb = hourOf(M.addD(today, -LY)), ha = hourOf(today, true), lastW = hb.slice(0, ha.length).reduce((a, x) => a + x.rev, 0), todayRev = ha.reduce((a, x) => a + x.rev, 0);
  // rezervacije: izvori i zone
  const srcN = SRC.map(([k, c]) => [k, res.filter(r => r.src === k).length, c]), srcT = srcN.reduce((a, x) => a + x[1], 0) || 1;
  const zoneN = {}; res.forEach(r => { zoneN[r.zone] = (zoneN[r.zone] || 0) + r.party; });
  // jela po narudžbi (demo): narudžbe za idućih 7 dana
  const RT = M.rng(M.hash('narudzbe' + M.dkey(today)));
  const PRE = [['Šaran u rašljama', 'saran-rasljama'], ['Šaran iz krušne peći', 'saran-krusna-pec'], ['Teletina ispod peke', 'teletina-peka'], ['Fiš paprikaš u kotliću za društvo', 'fis-paprikas']];
  const pre = range(M.addD(today, 7), 7).map(d => { const wk = (d.getDay() + 6) % 7 >= 4; return { d, rows: PRE.map(p => [p[0], Math.round(RT() * (wk ? 5 : 2))]).filter(x => x[1] > 0) }; });
  const groups = range(M.addD(today, 30), 30).map(d => ({ d, r: RT() })).filter(x => (x.d.getDay() === 6 || x.d.getDay() === 0) ? x.r < .55 : x.r < .08).slice(0, 6).map(x => ({ d: x.d, n: 20 + Math.round(RT() * 60), what: ['Rođendan', 'Krštenje', 'Obiteljski ručak', 'Proslava firme', 'Godišnjica'][Math.floor(RT() * 5)] }));
  const locName = LOCS.length > 1 ? 'Svi lokali' : U.locs.find(l => l.id === LOCS[0]).name;
  const thumb = it => it.cut ? `<span class="th cut"><img src="../img/k/${it.cut}.webp" alt=""></span>` : it.img && it.img.length ? `<span class="th"><img src="../img/f/${it.img[0]}-t.webp" alt=""></span>` : `<span class="th">${K.top(((it.comps || []).slice().sort((a, b) => b.g - a.g)[0] || {}).a || 'fries', 1)}</span>`;
  const evName = e => { const it = BY[e.id]; const nm = it ? it.sr : (U.drinks.find((d, i) => 'd' + i === e.id) || {}).sr || e.id; return { view: `Gost je otvorio „${nm}”`, split: `Gost je rastavio „${nm}”`, add: `„${nm}” dodano na popis`, pair: `Gost je otvorio preporuku „${nm}”`, open: 'Novi gost je otvorio jelovnik', show: 'Gost je pokazao popis konobaru', call: 'Gost je pozvao konobara', res: e.st === 'pending' ? `Novi zahtjev za rezervaciju (${e.party || 2} ${(e.party || 2) % 10 >= 2 && (e.party || 2) % 10 <= 4 ? 'osobe' : 'osoba'}) preko jelovnika · stol ${e.id} · čeka potvrdu` : `Nova rezervacija za ${e.party || 2} preko jelovnika · stol ${e.id}${e.st === 'ok' ? ' · potvrđena automatski' : ''}`, jump: `Brzi skok u jelovniku: ${({ 'g-hrana': 'Hrana', 'g-slatko': 'Slatko', 'g-pice': 'Piće' })[e.id] || e.id}`, resok: `Hostesa je potvrdila rezervaciju${e.name ? ' · ' + e.name : ''} · stol ${e.id}`, resno: `Hostesa je odbila zahtjev${e.name ? ' · ' + e.name : ''} · stol ${e.id}`, mood: e.id === 'surprise' ? 'Gost je pritisnuo „Iznenadite me” u pićima' : `Gost bira piće po raspoloženju: ${({ fresh: 'osvježavajuće', warm: 'toplo', sweet: 'slatko', free: 'bez alkohola', strong: 'jako', party: 'za proslavu' })[e.id] || e.id}`, story: `Gost pravi Instagram story: „${nm}”`, rit: `Gost je pogledao kako nastaje „${nm}”`, torta: 'Novi zahtjev za narudžbu', grev: 'Gost je otvorio Google recenziju', mgr: 'Gost je poslao poruku menadžeru', rev: null, help: `Gost je tražio prijedlog (${e.id})`, offer_on: `Pokrenuta ponuda „${nm}”`, offer_edit: `Izmijenjena ponuda „${nm}”`, offer_off: `Zaustavljena ponuda „${nm}”`, offer_view: `Gost je vidio ponudu „${nm}”`, offer_add: `Gost je dodao ponudu „${nm}” na popis`, loc: `Gost je odabrao lokal ${SHORT(e.id)}`, sec: null }[e.type]; };
  const feed = ev.slice().reverse().filter(evName).slice(0, 40);

  $('#main').innerHTML = `
  <div class="dh"><div><h1>${rawH >= 6 && rawH < 12 ? 'Dobro jutro' : rawH >= 12 && rawH < 18 ? 'Dobar dan' : 'Dobra večer'}, Restoran Citadela</h1><p>${esc(locName)} · ${lab}<span class="live"><i></i>Uživo</span></p></div>
   <div class="filters">${ALL.length > 1 ? `<div class="segm" role="group" aria-label="Lokal">${[['all', 'Svi']].concat(ALL.map(l => [l, SHORT(l)])).map(([k, n]) => `<button data-l="${k}" aria-pressed="${(k === 'all' && LOCS.length === ALL.length) || (LOCS.length === 1 && LOCS[0] === k)}">${n}</button>`).join('')}</div>` : ''}
   <div class="segm" role="group" aria-label="Period">${[[1, 'Danas'], [7, '7 dana'], [30, '30 dana'], [90, '90 dana']].map(([k, n]) => `<button data-p="${k}" aria-pressed="${P === k}">${n}</button>`).join('')}</div></div></div>

  <section class="sect" id="pregled"><div class="grid">
   ${[['Promet', `${rsd(rev)}<small>€</small>`, delta(rev, revP), cur.map(x => x.rev)], ['Gosti', nf(cov), delta(cov, covP), cur.map(x => x.cov)], ['Prosječan račun', `${nfp(avg)}<small>€</small>`, delta(avg, avgP), cur.map(x => x.tk ? x.rev / x.tk : 0)],
      ['Rezervacije', `${nf(res.length)}`, `<span class="dl up" style="color:var(--krem2)">${Math.round(dig / Math.max(1, res.length) * 100)}% <em>preko digitalnog jelovnika</em></span>`, cur.map((x, i) => resIn([x]).length)]].map(([k, v, d, sp]) => `<div class="panel c3"><div class="kp"><span>${k}</span><b class="num">${v}</b>${d}</div>${P > 1 ? spark(sp, '#CFA670') : ''}</div>`).join('')}
  </div></section>

  <section class="sect" id="prodaja"><h3>Prodaja</h3><div class="grid">
   <div class="panel c8"><div class="ph2"><div><h2>Promet po danima</h2><div class="sub">€, ${daysChart.length} dana · prijeđite preko stupca za detalje</div></div><div class="legend2">${LOCS.map(l => `<span><i style="background:${C[l]}"></i>${esc(SHORT(l))}</span>`).join('')}</div></div><div id="cDaily"></div></div>
   <div class="panel c4"><div class="ph2"><div><h2>${late ? 'Jučer po satu' : 'Danas po satu'}</h2><div class="sub">${late ? 'jučer do zatvaranja' : 'do ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')} · ${rsd(todayRev)} € ${lastW ? `(${pct(todayRev, lastW) >= 0 ? '+' : '−'}${Math.abs(pct(todayRev, lastW)).toFixed(0)}% od prošle godine)` : ''}</div></div></div>
     <div class="legend2" style="margin-bottom:8px"><span><i class="ln" style="background:#CFA670;width:16px"></i>${late ? 'Jučer' : 'Danas'}</span><span><i class="dash"></i>Isti dan prošle godine</span></div><div id="cHour"></div></div>
   <div class="panel c7"><div class="ph2"><div><h2>Kada dolaze gosti</h2><div class="sub">Prosječan broj gostiju po satu, posljednja 4 tjedna</div></div></div><div id="cHeat" style="overflow-x:auto"></div>
     ${(() => { let best = [0, 0, 0], low = [0, 0, 1e9]; avgGrid.forEach((r, i) => r.forEach((v, j) => { if (v > best[2]) best = [i, j, v]; if (v < low[2] && hrs[j] >= 9 && hrs[j] <= 21) low = [i, j, v]; })); const tot = avgGrid.flat().reduce((a, b) => a + b, 0) || 1, brk = avgGrid.reduce((a, r) => a + r.slice(0, 3).reduce((x, y) => x + y, 0), 0);
       return `<div class="mini" style="margin-top:14px"><div><span>Najjači termin</span><b class="num">${WD[best[0]]} ${String(hrs[best[1]]).padStart(2, '0')}h</b><span>≈ ${best[2]} gostiju na sat</span></div><div><span>Najmirnije</span><b class="num">${WD[low[0]]} ${String(hrs[low[1]]).padStart(2, '0')}h</b><span>≈ ${low[2]} gostiju na sat</span></div><div><span>Prije podne 9–12h</span><b class="num">${Math.round(brk / tot * 100)}%</b><span>gostiju u tjednu</span></div></div>`; })()}
     ${offerBlock()}</div>
   <div class="panel c5"><div class="ph2"><div><h2>Najprodavanija jela</h2><div class="sub">Porcija u periodu · ${lab}</div></div></div>
     <ol class="rank">${top.map((x, i) => `<li><span class="n">${i + 1}</span>${thumb(x.it)}<span class="nm"><b>${esc(x.it.sr)}</b><span class="bar"><i style="width:${f1(x.q / topMx * 100)}%"></i></span></span><span class="v"><b class="num">${nf(x.q)}</b>${rsd(x.rev)} €</span></li>`).join('')}</ol></div>
  </div></section>

  <section class="sect" id="jelovnik"><h3>Jelovnik</h3><div class="grid">
   <div class="panel c8"><div class="ph2"><div><h2>Inženjering jelovnika</h2><div class="sub">Svako jelo prema prodaji i zaradi po porciji. Zlatne točke su preporuke kuće.</div></div></div><div id="cScat"></div>
     <p class="note">Zvijezde držite na vrhu jelovnika i u preporukama. Zagonetke imaju dobru zaradu, ali ih gosti rijetko biraju — njih guramo kroz preporuke u digitalnom jelovniku i „Savršeno uz”. Zarada je procjena (nabavna cijena 27–39% od prodajne) dok ne povežemo blagajnu.</p></div>
   <div class="panel c4"><div class="ph2"><div><h2>Deserti</h2><div class="sub">Porcija u periodu</div></div></div>
     <ol class="rank">${cakes.slice(0, 7).map((x, i) => `<li><span class="n">${i + 1}</span>${thumb(x.it)}<span class="nm"><b>${esc(x.it.sr)}</b><span class="bar"><i style="width:${f1(x.q / (cakes[0] || { q: 1 }).q * 100)}%"></i></span></span><span class="v"><b class="num">${nf(x.q)}</b>${rsd(x.rev)} €</span></li>`).join('')}</ol></div>
   <div class="panel c6"><div class="ph2"><div><h2>Digitalni jelovnik</h2><div class="sub">Gosti koji su skenirali QR kod na stolu · ${lab}</div></div></div>
     <div class="funnel">${[['Otvorili jelovnik', scans], ['Pogledali barem jedno jelo', opened], ['Rastavili jelo', split], ['Dodali na popis', added], ['Pokazali popis konobaru', shown]].map(([k, v], i) => `<div class="fs"><span>${k}</span><span class="bw"><i style="width:${f1(Math.max(3, v / scans * 100))}%"></i></span><b class="num">${nf(v)}</b><span class="pc">${i ? Math.round(v / scans * 100) + '%' : '100%'}</span></div>`).join('')}</div>
     <p class="note">Gosti koji rastave jelo češće ga i naruče. Najviše se rastavljaju fiš paprikaš, mesna plata i riblja plata.</p></div>
   <div class="panel c6"><div class="ph2"><div><h2>Uživo s ovog uređaja</h2><div class="sub">Otvorite <a href="../" style="color:var(--mesing2)">jelovnik</a> ili <a href="../rezervacije/" style="color:var(--mesing2)">rezervacije</a> i vratite se ovdje</div></div><button class="btn btn-o btn-s" id="clr">Obriši</button></div>
     <ul class="feed">${feed.length ? feed.map(e => { const d = new Date(e.t); return `<li><span>${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</span><b style="font-weight:500">${esc(evName(e))}</b></li>`; }).join('') : '<li class="empty" style="display:block;border:0;background:none">Još nema događaja. Otvorite jelovnik na ovom uređaju, rastavite neko jelo i dodajte ga na popis — pojavit će se ovdje.</li>'}</ul></div>
  </div></section>

  <section class="sect" id="rezervacije"><h3>Gosti i rezervacije</h3><div class="grid">
   <div class="panel c4"><div class="ph2"><div><h2>Odakle dolaze rezervacije</h2><div class="sub">${nf(res.length)} rezervacija · ${lab}</div></div></div>
     <svg class="ch" viewBox="0 0 400 34" style="margin:4px 0 12px">${(() => { let x = 0; return srcN.map(([k, v, c]) => { const w = v / srcT * 400; const r = `<rect x="${f1(x + 1)}" y="0" width="${f1(Math.max(0, w - 2))}" height="34" rx="6" fill="${c}" data-tip="${k}"/>`; x += w; return r; }).join(''); })()}</svg>
     <div class="legend2" style="display:grid;gap:8px">${srcN.map(([k, v, c]) => `<span style="justify-content:space-between;display:flex"><span><i style="background:${c}"></i>${k}</span><b class="num" style="font-weight:600">${Math.round(v / srcT * 100)}%</b></span>`).join('')}</div></div>
   <div class="panel c4"><div class="ph2"><div><h2>Gosti po zonama</h2><div class="sub">Zbir gostiju sa rezervacijom</div></div></div>${hbars(Object.entries(zoneN).sort((a, b) => b[1] - a[1]).map(([z, v]) => [U.zones[z] ? U.zones[z][0] : z, v]), '#CFA670', nf)}</div>
   <div class="panel c4"><div class="ph2"><div><h2>Prije nego što dođu</h2><div class="sub">Rezervacije u periodu</div></div></div>
     <div class="mini"><div><span>Prosječno osoba</span><b class="num">${(res.reduce((a, r) => a + r.party, 0) / Math.max(1, res.length)).toFixed(1).replace('.', ',')}</b></div><div><span>Proslave</span><b class="num">${res.filter(r => r.occ).length}</b></div><div><span>Nisu došli</span><b class="num">${Math.round(res.length * .055)}</b></div></div>
     <p class="note">Potvrda porukom dan ranije smanjuje broj gostiju koji ne dođu. Za proslave i jela po narudžbi gost dobije podsjetnik dan ranije.</p>
     <a class="btn btn-o btn-s" href="../rezervacije/?mod=sala" style="margin-top:6px">${IC.plan}Otvori salu uživo</a></div>
  </div></section>

  <section class="sect" id="recenzije"><h3>Recenzije</h3><div class="grid">
   <div class="panel c4"><div class="kp"><span>Google ocjena</span><b class="num">${rating.replace('.', ',')}<small>/ 5</small></b><span class="dl">${nf(rvBase)} recenzija na Google kartama</span></div>
     <div class="gloc">${LOCS.map(l => `<a href="${U.google[l].pid ? `https://search.google.com/local/reviews?placeid=${U.google[l].pid}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(U.locs.find(x => x.id === l).name + ' ' + U.locs.find(x => x.id === l).city)}`}" target="_blank" rel="noopener"><span><i style="background:${C[l]}"></i>${esc(SHORT(l))}</span><b class="num">${String(RV[l][0]).replace('.', ',')}</b><small class="num">${nf(RV[l][1])} recenzija</small></a>`).join('')}</div>
     <p class="note">Ocjena s Google profila restorana. Dodirnite da otvorite sve recenzije.</p></div>
   <div class="panel c4"><div class="ph2"><div><h2>TipTap kartice i jelovnik</h2><div class="sub">Procjena za ${lab}, uz kartice na stolovima</div></div></div>
     <div class="mini"><div><span>Dodira kartice</span><b class="num">${nf(newRev * 3.4)}</b></div><div><span>Novih recenzija</span><b class="num">${nf(newRev)}</b></div><div><span>Prošle godine, bez kartica</span><b class="num">${nf(newRevP)}</b></div></div>
     <div class="mini" style="margin-top:8px"><div><span>Google recenzija iz jelovnika</span><b class="num">${nf(evC('grev'))}</b></div><div><span>Poruka menadžeru</span><b class="num">${nf(evC('mgr'))}</b></div><div><span>Otvorena ocjena</span><b class="num">${nf(evC('rev'))}</b></div></div>
     <p class="note">Gornji red je procjena. Donji red broji šta su gosti uradili u jelovniku na ovom uređaju. Gost uvijek bira sam: javna recenzija na Google-u ili privatna poruka menadžeru.</p></div>
   <div class="panel c4"><div class="ph2"><div><h2>O čemu gosti pišu</h2><div class="sub">Teme iz recenzija, bez imena gostiju</div></div></div>
     <p class="note" style="margin-top:4px">Ovdje se slažu teme iz recenzija: što gosti hvale, a što im smeta. Popunjava se samo od sebe kad povežemo Google profil restorana. Do tada ne prikazujemo ništa izmišljeno.</p></div>
  </div></section>

  <section class="sect" id="narudzbe"><h3>Jela po narudžbi i grupe</h3><div class="grid">
   <div class="panel c6"><div class="ph2"><div><h2>Jela po narudžbi</h2><div class="sub">Narudžbe za idućih 7 dana · specijaliteti koje treba najaviti</div></div></div>
     <table class="tbl"><thead><tr><th>Dan</th><th>Naručeno</th></tr></thead><tbody>${pre.map(x => `<tr><td>${WD[(x.d.getDay() + 6) % 7]} ${x.d.getDate()}. ${MON[x.d.getMonth()]}</td><td style="color:var(--krem2)">${x.rows.length ? x.rows.map(r => `${esc(r[0])} <b class="num" style="color:var(--krem)">×${r[1]}</b>`).join(' · ') : '—'}</td></tr>`).join('')}</tbody></table>
     <p class="note">Gost jelo naruči iz digitalnog jelovnika ili uz rezervaciju, a kuhinja ga vidi ovdje s danom i brojem porcija.</p></div>
   <div class="panel c6"><div class="ph2"><div><h2>Grupe i proslave</h2><div class="sub">Idućih 30 dana · sale i sjenica</div></div></div>
     <table class="tbl"><thead><tr><th>Dan</th><th class="r">Gostiju</th><th>Povod</th></tr></thead><tbody>${groups.map(x => `<tr><td>${WD[(x.d.getDay() + 6) % 7]} ${x.d.getDate()}. ${MON[x.d.getMonth()]}</td><td class="r num">${x.n}</td><td style="color:var(--krem2)">${esc(x.what)}</td></tr>`).join('')}</tbody></table>
     <p class="note">Za vikend s tamburašima i veće grupe sve je na jednom mjestu: broj gostiju, sala i jela unaprijed.</p></div>
  </div></section>
  <p class="note" style="margin-top:22px">TipTap demo za Restoran Citadela. Brojevi su primjer kako će izgledati vaša uprava. Promet i gosti povezuju se s blagajnom, a rezervacije i digitalni jelovnik rade odmah. Jelovnik, cijene i fotografije su s restorancitadela.com.hr.</p>`;

  const draw = () => {
    const w = id => Math.max(280, $(id).clientWidth);
    $('#cDaily').innerHTML = barsDaily(daysChart, w('#cDaily')); $('#cHour').innerHTML = linesHourly(ha, hb, w('#cHour'));
    $('#cHeat').innerHTML = heatmap(avgGrid, hrs, w('#cHeat')); sc = scatter(dishes.slice(0, 70), w('#cScat')); $('#cScat').innerHTML = sc.svg;
    bindTips($('#cDaily'), i => { const x = daysChart[+i]; return `<b>${WD[(x.d.getDay() + 6) % 7]}, ${x.d.getDate()}. ${MON[x.d.getMonth()]}</b>${LOCS.map(l => `<div class="r"><span><i style="background:${C[l]}"></i>${esc(SHORT(l))}</span><span class="num">${nf(x.by[l] || 0)}</span></div>`).join('')}<div class="r"><span>Ukupno</span><b class="num" style="display:inline">${nf(x.rev)} €</b></div><div class="r"><span>Gosti</span><span class="num">${nf(x.cov)}</span></div>`; });
    bindTips($('#cHour'), i => { const h = hb[+i], a = ha[+i]; return `<b>${String(h.h).padStart(2, '0')}:00–${String((h.h + 1) % 24).padStart(2, '0')}:00</b><div class="r"><span><i style="background:#CFA670"></i>${late ? 'Jučer' : 'Danas'}</span><span class="num">${a ? nf(a.rev) : '—'}</span></div><div class="r"><span><i style="background:rgba(233,226,214,.55)"></i>Prošle godine</span><span class="num">${nf(h.rev)}</span></div>`; });
    bindTips($('#cHeat'), k => { const [i, j] = k.split('|').map(Number); return `<b>${WD[i]}, ${String(hrs[j]).padStart(2, '0')}h</b><div class="r"><span>Prosječno gostiju</span><span class="num">${avgGrid[i][j]}</span></div>`; });
    const scRows = dishes.slice(0, 70); bindTips($('#cScat'), i => { const x = scRows[+i]; const q = x.q >= sc.medQ, m = x.margin >= sc.medM; return `<b>${esc(x.it.sr)}</b><div class="r"><span>Prodato</span><span class="num">${nf(x.q)} porcija</span></div><div class="r"><span>Zarada po porciji</span><span class="num">${nfp(x.margin)} €</span></div><div class="r"><span>Grupa</span><span>${q && m ? 'Zvijezda' : q ? 'Radni konj' : m ? 'Zagonetka' : 'Za preispitivanje'}</span></div>`; });
  };
  let sc; draw(); window.__ucDraw = draw;
  // događaji
  $$('[data-l]').forEach(b => b.onclick = () => { LOCS = b.dataset.l === 'all' ? ALL.slice() : [b.dataset.l]; render(); });
  $$('[data-p]').forEach(b => b.onclick = () => { P = +b.dataset.p; render(); });
  const cl = $('#clr'); if (cl) cl.onclick = () => { try { localStorage.removeItem('cit_ev'); } catch (e) { } render(); };
  const on = $('#ofNew'); if (on) on.onclick = openComposer;
  const oe = $('#ofEdit'); if (oe) oe.onclick = openComposer;
  const os = $('#ofStop'); if (os) os.onclick = () => { const o = O.get(); if (o) logEv('offer_off', o.sr); O.clear(); render(); };
  bindTips($('#rezervacije'), k => { const s = srcN.find(x => x[0] === k); return s ? `<b>${k}</b><div class="r"><span>Rezervacija</span><span class="num">${nf(s[1])}</span></div>` : ''; });
}

// ---------------------------------------------------------------- ljuska
function shell() {
  document.body.classList.add('upr');
  $('#app').innerHTML = `<div class="shell"><aside class="side"><img src="../img/logo.webp" alt="Restoran Citadela">
    ${[['pregled', 'Pregled', IC.home], ['prodaja', 'Prodaja', IC.cash], ['jelovnik', 'Jelovnik', IC.menu], ['rezervacije', 'Gosti i rezervacije', IC.cal], ['recenzije', 'Recenzije', IC.star], ['narudzbe', 'Narudžbe i grupe', IC.pin]].map(([id, n, ic], i) => `<a href="#${id}" class="${i ? '' : 'on'}">${ic}${n}</a>`).join('')}
    <div class="bt">TipTap demo za Restoran Citadela.<br><a href="../">Digitalni jelovnik</a> · <a href="../rezervacije/">Rezervacije</a></div></aside>
   <div><header class="mtop"><img src="../img/logo.webp" alt="Restoran Citadela"><span class="sp"></span><span class="who"><i>RC</i>Vlasnik</span></header><main class="main" id="main"></main></div></div>`;
  const links = $$('.side a[href^="#"]');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-30% 0px -60% 0px' });
  render(); $$('.sect').forEach(s => io.observe(s));
  addEventListener('storage', e => { if (e.key === 'cit_ev' || e.key === 'cit_myres' || e.key === 'cit_resdec' || e.key === O.KEY) render(); });
  let ofLive = O.live(O.get()); setInterval(() => { const l = O.live(O.get()); if (l !== ofLive && !$('.ofm')) { ofLive = l; render(); } }, 30000); // ponuda počinje ili ističe
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => window.__ucDraw && window.__ucDraw(), 180); });
}
function demoBadge() {
  const b = document.createElement('button'); b.className = 'demo'; b.innerHTML = '<i></i><span class="sh-t">TipTap demo</span><span class="lg-t">TipTap demo za Restoran Citadela</span>'; document.body.appendChild(b);
  const p = document.createElement('div'); p.className = 'demo-p'; p.innerHTML = `<h4>TipTap demo za Restoran Citadela</h4><p>Tri dijela istog sustava. Ono što gost napravi u jelovniku i rezervacijama na ovom uređaju pojavljuje se ovdje u dijelu „Uživo”.</p>
   <nav><a href="../">${IC.menu}<span><b>Digitalni jelovnik</b><span>Ono što gost vidi za stolom</span></span></a><a href="../rezervacije/">${IC.plan}<span><b>Rezervacije i tlocrt</b><span>Gost bira stol, hostesa vodi salu</span></span></a><a class="cur" href="./">${IC.chart}<span><b>Uprava i analitika</b><span>Promet, gosti, jelovnik, recenzije</span></span></a></nav>
   <footer>Promet, gosti i rezervacije su demo podaci. Google ocjena je s njihova profila. Napravio TipTap.</footer>`;
  document.body.appendChild(p); b.onclick = e => { e.stopPropagation(); p.classList.toggle('on'); }; document.addEventListener('click', e => { if (!p.contains(e.target)) p.classList.remove('on'); });
}
demoBadge(); shell();
})();
