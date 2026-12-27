/* Karafa štrukanog limuna (crtež prema Lariovoj slici, 27. 12.): node karafa.cjs <izlaz.png>  (traži playwright)
   pa u webp: strukani-limun.webp (visina 900) i strukani-limun-malo.webp (visina 260) u tools/live/slike */
const { chromium } = require('playwright');
const T = 'M62 40 C70 95 100 150 104 205 C104 300 30 430 30 560 C30 610 36 640 52 648 L268 648 C284 640 290 610 290 560 C290 430 216 300 216 205 C220 150 250 95 258 40 Z';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1000" viewBox="0 0 480 667"><defs>
<linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#e39a00"/><stop offset=".13" stop-color="#ffc91a"/><stop offset=".3" stop-color="#ffe04a"/><stop offset=".62" stop-color="#ffd022"/><stop offset=".9" stop-color="#f6b000"/><stop offset="1" stop-color="#cf8600"/></linearGradient>
<linearGradient id="d" x1="0" x2="0" y1="0" y2="1"><stop offset=".6" stop-color="#b86a00" stop-opacity="0"/><stop offset="1" stop-color="#b86a00" stop-opacity=".38"/></linearGradient>
<linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".14" stop-color="#dfe8f0" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset=".84" stop-color="#dfe8f0" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity=".66"/></linearGradient>
<radialGradient id="k" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff07a"/><stop offset=".45" stop-color="#ffd61f"/><stop offset="1" stop-color="#cc8e00"/></radialGradient>
<filter id="b"><feGaussianBlur stdDeviation="5"/></filter><clipPath id="c"><path d="${T}"/></clipPath></defs>
<g clip-path="url(#c)"><rect x="20" y="212" width="290" height="426" fill="url(#s)"/><rect x="20" y="212" width="290" height="426" fill="url(#d)"/><ellipse cx="160" cy="212" rx="57" ry="7" fill="#fff0a0"/>
<path d="M88 260 C66 350 48 440 50 590" stroke="#fff" stroke-width="15" fill="none" opacity=".62" filter="url(#b)"/><path d="M262 470 C268 520 268 570 262 615" stroke="#fff" stroke-width="8" fill="none" opacity=".5" filter="url(#b)"/></g>
<path d="${T}" fill="url(#g)" stroke="#f4f8fc" stroke-opacity=".75" stroke-width="3"/><ellipse cx="160" cy="40" rx="98" ry="10" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".95" stroke-width="5"/>
<path d="M99 199 Q160 211 221 199" stroke="#fff" stroke-opacity=".9" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M84 62 C92 105 112 145 116 185" stroke="#fff" stroke-width="7" fill="none" opacity=".6" stroke-linecap="round"/>
<g transform="translate(372 560)"><path d="M-92 12 C-92 -44 -52 -78 -4 -80 C10 -92 26 -88 26 -74 C66 -62 92 -30 92 12 C92 56 52 88 0 88 C-52 88 -92 56 -92 12Z" fill="url(#k)"/><ellipse cx="0" cy="14" rx="77" ry="72" fill="#fff8dc"/>
${Array.from({ length: 9 }, (_, i) => `<path transform="translate(0 14) scale(1 .935) rotate(${i * 40})" d="M0 -9 C-9 -24 -21 -46 -20 -57 Q0 -74 20 -57 C21 -46 9 -24 0 -9Z" fill="#ffdf3e" stroke="#ffee8a" stroke-width="2"/>`).join('')}<circle cx="0" cy="14" r="5" fill="#fff8dc"/></g></svg>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 720, height: 1000 }, deviceScaleFactor: 2 }); await p.setContent(`<body style="margin:0">${svg}`); await p.screenshot({ path: process.argv[2], omitBackground: true }); await b.close(); })();
