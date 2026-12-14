"""Nova naslovna (Selekcija 2027): jedan predložak -> index.html (hr) i en.html (en).
   python3 tools/build_home.py"""
import os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

C = {
 "hr": dict(
  lang="hr", other="en", other_href="/en", other_label="EN", self_url="https://tiptapreviews.com/",
  title="TipTap | Private Systems",
  desc="Samo uz poziv. TipTap gradi privatne sustave za odabrane firme: noćne klubove, restorane, kafiće, taxi, studije ljepote i barbershopove.",
  og="https://tiptapreviews.com/tiptap-og-2027.jpg", locale="hr_HR",
  series="Selekcija 2027",
  hero=("Samo uz ", "poziv."), lead=("Built for the best.", "Not for everyone."), cta="Zatraži poziv",
  sel_h="Nije za svakoga.", sel=("TipTap ne radi sa svima.", "Gradimo sustave za odabrane firme.", "Ako je tvoja među njima, znat ćeš."),
  sys_h=("Sve.", "Jedan sustav."), sys=("Svaki sustav gradimo posebno.", "Za firme koje žele biti prvi izbor."),
  caps=[("Prvi dojam", "Gost prisloni mobitel i ulazi u svijet lokala."), ("Rezervacije", "Gost bira stol na tlocrtu."),
        ("Meni", "Jela i kokteli otvaraju se sloj po sloj."), ("Vjernost", "Gosti se vraćaju, a vi znate tko."), ("Uvid", "Vlasnik vidi sve na jednom mjestu.")],
  works_h=("Odabrani ", "radovi."), works=("Noćni klubovi, restorani, kafići i taxi.", "Studiji ljepote i barbershopovi.", "Svi su najjači u svom gradu.", "Imena ostaju diskretna."),
  note="Prikazi su ilustracije naših sustava. Dodirni ih.",
  w=dict(club=("Noćni klub", "Rezervacija stola na tlocrtu.", "Subota, 23:00", "Odaberi slobodan stol", "Bina", "Šank"),
         plate=("Restoran", "Jelo koje se otvara sloj po sloj.", "Dodirni jelo", ["", "Jus od teletine", "Pire od celera", "Teleći obraz", "Mikro bilje"]),
         drink=("Kafić", "Koktel rastavljen na sastojke.", "Dodirni koktel", ["Led", "Sirup od bazge", "Gin", "Pjena od limete"]),
         taxi=("Taxi", "Vožnja u jednom dodiru.", "Odredište: centar", "Naruči vožnju"),
         beauty=("Studio za ljepotu", "Termini bez bilježnice i poziva.", "Odaberi termin", ["Pon 21", "Uto 22", "Sri 23", "Čet 24"]),
         barber=("Barbershop", "Kartica vjernosti koja se puni sama.", "Dodirni karticu", "Kartica vjernosti")),
  world_h=("Diljem ", "svijeta."), world=("Počeli smo u Osijeku.", "Gradimo za odabrane firme, gdje god bile."),
  inv_h=("Kako do ", "poziva."), kw="SELEKCIJA",
  steps=("Pošalji nam poruku {kw}.", "Javit ćemo ti se osobno.", "Odabrane firme dobivaju poziv."),
  ig_btn="Pošalji poruku na Instagramu",
  f_intro="Ili nam se javi ovdje.", f=dict(ime="Ime i prezime", firma="Firma", grad="Grad", kontakt="E-mail ili mobitel", web="Instagram ili web stranica", poruka="Poruka (nije obavezno)"),
  f_send="Pošalji upit", f_need="Upiši ime, firmu i kontakt.", f_sending="Šaljemo…", f_ok="Primili smo upit. Javit ćemo ti se osobno.",
  f_fail="Slanje nije uspjelo. Piši nam na Instagramu ili na tiptapbus@gmail.com.",
  privacy=("Privatnost", "/privatnost"), privacy_note="Podatke koristimo samo da ti odgovorimo.",
 ),
 "en": dict(
  lang="en", other="hr", other_href="/", other_label="HR", self_url="https://tiptapreviews.com/en",
  title="TipTap | Private Systems",
  desc="Invitation only. TipTap builds private systems for selected companies: night clubs, restaurants, cafés, taxis, beauty studios and barbershops.",
  og="https://tiptapreviews.com/tiptap-og-2027-en.jpg", locale="en_US",
  series="The 2027 Selection",
  hero=("Invitation ", "only."), lead=("Built for the best.", "Not for everyone."), cta="Request an invitation",
  sel_h="Not for everyone.", sel=("TipTap does not work with everyone.", "We build systems for selected companies.", "If yours is among them, you will know."),
  sys_h=("Everything.", "One system."), sys=("Every system is built individually.", "For companies that intend to be first."),
  caps=[("First impression", "A guest taps the phone and enters your world."), ("Reservations", "Guests choose a table on the floor plan."),
        ("Menu", "Dishes and cocktails open layer by layer."), ("Loyalty", "Guests come back, and you know who."), ("Insight", "Owners see everything in one place.")],
  works_h=("Selected ", "work."), works=("Night clubs, restaurants, cafés and taxis.", "Beauty studios and barbershops.", "Each one is the best in its city.", "Names stay discreet."),
  note="These are illustrations of our systems. Tap them.",
  w=dict(club=("Night club", "Table reservation on the floor plan.", "Saturday, 11 pm", "Choose a free table", "Stage", "Bar"),
         plate=("Restaurant", "A dish that opens layer by layer.", "Tap the dish", ["", "Veal jus", "Celeriac purée", "Braised veal cheek", "Micro herbs"]),
         drink=("Café", "A cocktail taken apart.", "Tap the cocktail", ["Ice", "Elderflower syrup", "Gin", "Lime foam"]),
         taxi=("Taxi", "A ride in a single tap.", "Destination: city centre", "Request a ride"),
         beauty=("Beauty studio", "Bookings without notebooks or calls.", "Choose a time", ["Mon 21", "Tue 22", "Wed 23", "Thu 24"]),
         barber=("Barbershop", "A loyalty card that fills itself.", "Tap the card", "Loyalty card")),
  world_h=("", "Worldwide."), world=("We started in Osijek.", "We build for selected companies, anywhere."),
  inv_h=("Getting ", "invited."), kw="SELECTION",
  steps=("Message us {kw}.", "We will reply personally.", "Selected companies receive an invitation."),
  ig_btn="Message us on Instagram",
  f_intro="Or reach us here.", f=dict(ime="Full name", firma="Company", grad="City", kontakt="Email or phone", web="Instagram or website", poruka="Message (optional)"),
  f_send="Send request", f_need="Please add your name, company and contact.", f_sending="Sending…", f_ok="We received your request. We will reply personally.",
  f_fail="Sending failed. Message us on Instagram or at tiptapbus@gmail.com.",
  privacy=("Privacy", "/privacy"), privacy_note="We use your details only to reply to you.",
 ),
}
e = html.escape

def lines(xs, cls="lines", extra=""):
    return f'<p class="{cls}"{extra}>' + "".join(f"<span>{e(x)}</span>" for x in xs) + "</p>"

def head2(pair, extra=""):
    a, b = pair
    inner = (e(a) if a else "") + f'<span class="gold" style="display:inline">{e(b)}</span>'
    return f'<h2{extra}><span>{inner}</span></h2>'

def club(w):
    T = [(1, 60, 92, 4), (2, 120, 92, 6), (3, 180, 92, 4), (4, 40, 150, 6), (5, 95, 150, 4), (6, 145, 150, 4), (7, 200, 150, 8),
         (8, 55, 210, 4), (9, 120, 210, 6), (10, 185, 210, 4), (11, 80, 262, 4), (12, 160, 262, 6)]
    taken = {2, 5, 9, 11}
    c = "".join(f'<circle data-t="{n}" data-n="{p}" cx="{x}" cy="{y}" r="{11 if p < 6 else 14}" class="{"taken" if n in taken else ""}"/>' for n, x, y, p in T)
    return (f'<div class="bar">{e(w[2])}</div><div class="plan"><svg viewBox="0 0 240 300" aria-hidden="true">'
            f'<rect class="stagebox" x="70" y="10" width="100" height="34" rx="6"/><text x="120" y="31" text-anchor="middle">{e(w[4].upper())}</text>'
            f'<rect class="stagebox" x="20" y="286" width="200" height="12" rx="4"/><text x="120" y="282" text-anchor="middle">{e(w[5].upper())}</text>{c}</svg></div>'
            f'<div class="info">{e(w[3])}</div>')

def plate(w):
    return f'<div class="bar">{e(w[2])}</div><div class="stack">' + "".join(f'<div class="ly" data-i="{i}" style="--i:{i}" data-l="{e(l)}"></div>' for i, l in enumerate(w[3])) + '</div><div class="info"></div>'

def drink(w):
    spec = [(58, 0, "linear-gradient(180deg,rgba(225,236,242,.34),rgba(225,236,242,.12))"), (40, 58, "linear-gradient(180deg,#e2a94e,#9a6420)"), (90, 98, "linear-gradient(90deg,rgba(236,229,213,.14),rgba(236,229,213,.30) 45%,rgba(236,229,213,.12))"), (42, 188, "linear-gradient(180deg,#fff6dc,#d9c79c)")]
    return (f'<div class="bar">{e(w[2])}</div><div class="glass">' +
            "".join(f'<div class="lq" style="--h:{h};--b:{b};--k:{k};background:{c}" data-l="{e(l)}"></div>' for k, ((h, b, c), l) in enumerate(zip(spec, w[3]))) +
            '</div><div class="info"></div>')

def taxi(w):
    return (f'<div class="bar">{e(w[2])}</div><div class="map"><svg aria-hidden="true"><path class="route" d="M 40 330 C 60 260, 150 260, 150 190 S 220 110, 210 60"/></svg>'
            f'<div class="pin" style="left:205px;top:55px"></div><div class="car"></div></div><button type="button">{e(w[3])}</button><div class="info"></div>')

def beauty(w):
    slots = [("09:00", 0), ("10:30", 1), ("12:00", 0), ("13:30", 0), ("15:00", 1), ("16:30", 0), ("18:00", 0), ("19:30", 1)]
    return (f'<div class="bar">{e(w[2])}</div><div class="days">' + "".join(f'<span class="{"on" if i == 1 else ""}">{e(d)}</span>' for i, d in enumerate(w[3])) +
            '</div><div class="slots">' + "".join(f'<div class="slot{" busy" if b else ""}">{s}</div>' for s, b in slots) + '</div><div class="info"></div>')

def barber(w):
    return (f'<div class="bar">{e(w[2])}</div><div class="card"><div class="ttl">{e(w[3])}</div><div class="stamps">' +
            '<div class="stamp"></div>' * 10 + '</div></div><div class="info"></div>')

def build(L):
    c = C[L]; w = c["w"]
    works = ""
    for k, fn in (("club", club), ("plate", plate), ("drink", drink), ("taxi", taxi), ("beauty", beauty), ("barber", barber)):
        works += f'<article class="work" data-work="{k}"><div class="phone"><div class="screen" role="button" tabindex="0" aria-label="{e(w[k][0])}">{fn(w[k])}</div></div><h3>{e(w[k][0])}</h3><p>{e(w[k][1])}</p></article>'
    caps = "".join(f'<li><button type="button" aria-pressed="false"><i class="dot"></i><span class="nm">{e(n)}</span><span class="ds">{e(d)}</span></button></li>' for n, d in c["caps"])
    kw = f'<b>{e(c["kw"])}</b>'
    steps = "".join(f'<li data-n="{i + 1}"><span>{e(s).replace("{kw}", kw)}</span></li>' for i, s in enumerate(c["steps"]))
    f = c["f"]
    alt_lang = c["other"]
    return f"""<!DOCTYPE html>
<html lang="{c['lang']}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(c['title'])}</title>
<meta name="description" content="{e(c['desc'])}">
<link rel="canonical" href="{c['self_url']}">
<link rel="alternate" hreflang="hr" href="https://tiptapreviews.com/">
<link rel="alternate" hreflang="en" href="https://tiptapreviews.com/en">
<link rel="alternate" hreflang="x-default" href="https://tiptapreviews.com/">
<meta name="theme-color" content="#0A0907">
<meta property="og:type" content="website"><meta property="og:site_name" content="TipTap"><meta property="og:locale" content="{c['locale']}">
<meta property="og:title" content="{e(c['title'])}"><meta property="og:description" content="{e(c['desc'])}">
<meta property="og:url" content="{c['self_url']}"><meta property="og:image" content="{c['og']}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230A0907'/%3E%3Ccircle cx='32' cy='32' r='15' fill='none' stroke='%23D4AF5A' stroke-width='2.5'/%3E%3Ccircle cx='32' cy='32' r='4.5' fill='%23F4E1AA'/%3E%3C/svg%3E">
<link rel="preload" href="/assets/home/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/home/home.css">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"Organization","name":"TipTap","url":"https://tiptapreviews.com","email":"tiptapbus@gmail.com","sameAs":["https://www.instagram.com/tiptapcom/"],"address":{{"@type":"PostalAddress","addressLocality":"Osijek","addressCountry":"HR"}}}}</script>
</head>
<body>
<header class="top">
  <a class="wordmark" href="{'/' if L == 'hr' else '/en'}">TipTap</a>
  <div class="top-r"><span class="series">{e(c['series'])}</span><a href="{c['other_href']}" hreflang="{alt_lang}" lang="{alt_lang}">{c['other_label']}</a></div>
</header>
<main>
  <section class="hero" aria-label="{e(''.join(c['hero']))}">
    <canvas aria-hidden="true"></canvas>
    <div class="grain" aria-hidden="true"></div>
    <svg class="thread" aria-hidden="true"><path d=""/></svg>
    <div class="lock" aria-hidden="true"><svg viewBox="0 0 120 120"><circle class="ring" cx="60" cy="60" r="30" transform="rotate(-90 60 60)"/><g class="spin"><line class="tick" x1="60" y1="16" x2="60" y2="24"/><line class="tick" x1="104" y1="60" x2="96" y2="60"/><line class="tick" x1="60" y1="104" x2="60" y2="96"/><line class="tick" x1="16" y1="60" x2="24" y2="60"/></g></svg></div>
    <div class="copy">
      <h1 data-split><span>{e(c['hero'][0])}</span><span class="gold">{e(c['hero'][1])}</span></h1>
      {lines(c['lead'], 'lead fade', ' style="animation-delay:1.1s"')}
      <a class="cta fade" style="animation-delay:1.5s" href="#poziv"><i aria-hidden="true"></i>{e(c['cta'])}</a>
    </div>
    <div class="hint" aria-hidden="true"></div>
  </section>

  <section id="selekcija" aria-label="{e(c['sel_h'])}">
    <div class="stage">
      <canvas aria-hidden="true"></canvas>
      <div class="txt">
        <h2 data-at="0.02"><span>{e(c['sel_h'])}</span></h2>
        <p class="lines"><span data-at="0.10">{e(c['sel'][0])}</span><span data-at="0.40">{e(c['sel'][1])}</span><span data-at="0.72">{e(c['sel'][2])}</span></p>
      </div>
    </div>
  </section>

  <section id="sustav" aria-label="{e(' '.join(c['sys_h']))}">
    <div class="stage">
      <canvas aria-hidden="true"></canvas>
      <div class="panel">
        <h2><span>{e(c['sys_h'][0])}</span><span class="gold">{e(c['sys_h'][1])}</span></h2>
        {lines(c['sys'])}
        <ul class="caps">{caps}</ul>
      </div>
    </div>
  </section>

  <section id="radovi">
    <div class="wrap">
      {head2(c['works_h'], ' data-reveal')}
      {lines(c['works'], 'lines', ' data-reveal data-d="1"')}
    </div>
    <div class="works">{works}</div>
    <p class="note">{e(c['note'])}</p>
  </section>

  <section id="svijet">
    <canvas aria-label="{e(c['world_h'][1])}"></canvas>
    <div class="mark" aria-hidden="true"><i></i><b></b><span>Osijek</span></div>
    <div class="txt">
      {head2(c['world_h'], ' data-reveal')}
      {lines(c['world'], 'lines', ' data-reveal data-d="1"')}
    </div>
  </section>

  <section id="poziv">
    <div class="wrap">
      {head2(c['inv_h'], ' data-reveal')}
      <ol class="steps" data-reveal data-d="1">{steps}</ol>
      <a class="cta solid" data-reveal data-d="2" href="https://ig.me/m/tiptapcom" target="_blank" rel="noopener"><i aria-hidden="true"></i>{e(c['ig_btn'])}</a>
      <form novalidate data-need="{e(c['f_need'])}" data-sending="{e(c['f_sending'])}" data-ok="{e(c['f_ok'])}" data-fail="{e(c['f_fail'])}">
        <p class="intro">{e(c['f_intro'])}</p>
        <div class="row"><label>{e(f['ime'])}<input name="ime" autocomplete="name" required></label><label>{e(f['firma'])}<input name="firma" autocomplete="organization" required></label></div>
        <div class="row"><label>{e(f['grad'])}<input name="grad" autocomplete="address-level2"></label><label>{e(f['kontakt'])}<input name="kontakt" autocomplete="email" required></label></div>
        <label>{e(f['web'])}<input name="web" inputmode="url"></label>
        <label>{e(f['poruka'])}<textarea name="poruka"></textarea></label>
        <input class="hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button type="submit" class="cta"><i aria-hidden="true"></i>{e(c['f_send'])}</button>
        <p class="status" role="status" aria-live="polite"></p>
        <p class="note" style="padding:0">{e(c['privacy_note'])} <a href="{c['privacy'][1]}">{e(c['privacy'][0])}</a></p>
      </form>
    </div>
  </section>
</main>
<footer>
  <span class="wm">TipTap</span>
  <span>Private Systems</span>
  <span>Osijek</span>
  <a href="https://www.instagram.com/tiptapcom/" target="_blank" rel="noopener">@tiptapcom</a>
  <a href="mailto:tiptapbus@gmail.com">tiptapbus@gmail.com</a>
  <a href="{c['privacy'][1]}">{e(c['privacy'][0])}</a>
</footer>
<script>
document.querySelectorAll("[data-split]").forEach(h => {{
  let i = 0; const label = h.textContent;
  h.querySelectorAll("span").forEach(sp => {{
    const txt = sp.textContent, gold = sp.classList.contains("gold"); sp.textContent = "";
    for (const ch of txt) {{ const x = document.createElement("span"); x.className = "ch" + (gold ? " gold" : ""); x.textContent = ch === " " ? "\\u00a0" : ch; x.style.animationDelay = (0.25 + i++ * 0.035) + "s"; sp.appendChild(x); }}
    sp.classList.remove("gold");
  }});
  h.setAttribute("aria-label", label);
}});
</script>
<script type="module" src="/assets/home/hero.js"></script>
<script type="module" src="/assets/home/sections.js"></script>
</body>
</html>
"""

if __name__ == "__main__":
    for L, name in (("hr", "index.html"), ("en", "en.html")):
        open(os.path.join(ROOT, name), "w").write(build(L)); print("napisano", name)
