from urllib.parse import quote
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
  works_h=("Odabrani ", "radovi."), works=("Noćni klubovi, restorani, kafići i taxi.", "Studiji ljepote, teretane i barbershopovi.", "Svi su najjači u svom gradu.", "Imena ostaju diskretna."),
  note="Prikazi su ilustracije naših sustava. Dodirni ih.",
  w=dict(club=("Noćni klub", "Rezervacija stola na 3D tlocrtu.", "Subota, 23:00", "Odaberi slobodan stol", "Bina", "Šank", "Separe"),
         plate=("Restoran", "Beef Wellington, sloj po sloj.", "Dodirni jelo", ["Lisnato tijesto", "Pršut", "Duxelles od gljiva", "Goveđi file"], ["kcal", "Proteini", "Masti", "UH"], "Okvirno po porciji. Crta: udio dnevnog unosa."),
         drink=("Kafić", "Long Island, korak po korak.", "Dodirni za ponovno"),
         taxi=("Taxi", "Vožnja jednim dodirom i ocjena vozača.", "Odredište: centar", "Naruči vožnju"),
         beauty=("Studio za ljepotu", "Termini bez bilježnice i poziva.", "Odaberi termin", ["Pon 21", "Uto 22", "Sri 23", "Čet 24"]),
         gym=("Teretana", "Kako se koristi sprava.", "Prisloni mobitel na spravu", ["Namjesti jastuk na bedra.", "Uhvati šipku šire od ramena.", "Povuci do brade i izdahni.", "Polako vrati šipku gore."]),
         barber=("Barbershop", "Kartica vjernosti i bonus za prijatelja.", "Dodirni karticu", "Kartica vjernosti", "Dovedi prijatelja", "Oboje dobivate 50 % popusta.", "Pošalji pozivnicu")),
  world_h=("Diljem ", "svijeta."), world=("Počeli smo u Osijeku.", "Gradimo za odabrane firme, gdje god bile."),
  inv_h=("Kako do ", "poziva."), kw="SELEKCIJA",
  steps=("Pošalji nam poruku {kw}.", "Javit ćemo ti se osobno.", "Odabrane firme dobivaju poziv."),
  ig_btn="Pošalji poruku na Instagramu",
  d_intro="Ili nam se javi izravno.", wa_text="SELEKCIJA", mail_subj="Selekcija 2027",
  f_intro="Ili ostavi upit ovdje.", f=dict(ime="Ime i prezime", firma="Firma", grad="Grad", kontakt="E-mail ili mobitel", web="Instagram ili web stranica", poruka="Poruka (nije obavezno)"),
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
  works_h=("Selected ", "work."), works=("Night clubs, restaurants, cafés and taxis.", "Beauty studios, gyms and barbershops.", "Each one is the best in its city.", "Names stay discreet."),
  note="These are illustrations of our systems. Tap them.",
  w=dict(club=("Night club", "Table booking on a 3D floor plan.", "Saturday, 11 pm", "Choose a free table", "Stage", "Bar", "Booth"),
         plate=("Restaurant", "Beef Wellington, layer by layer.", "Tap the dish", ["Puff pastry", "Prosciutto", "Mushroom duxelles", "Beef fillet"], ["kcal", "Protein", "Fat", "Carbs"], "Approx. per portion. Bar: share of daily intake."),
         drink=("Café", "Long Island, step by step.", "Tap to replay"),
         taxi=("Taxi", "A ride in one tap, and a driver rating.", "Destination: city centre", "Request a ride"),
         beauty=("Beauty studio", "Bookings without notebooks or calls.", "Choose a time", ["Mon 21", "Tue 22", "Wed 23", "Thu 24"]),
         gym=("Gym", "How to use the machine.", "Tap your phone on the machine", ["Set the pad on your thighs.", "Grip the bar wider than shoulders.", "Pull to your chin and breathe out.", "Slowly let the bar back up."]),
         barber=("Barbershop", "A loyalty card and a friend bonus.", "Tap the card", "Loyalty card", "Bring a friend", "You both get 50 % off.", "Send an invite")),
  world_h=("", "Worldwide."), world=("We started in Osijek.", "We build for selected companies, anywhere."),
  inv_h=("Getting ", "invited."), kw="SELECTION",
  steps=("Message us {kw}.", "We will reply personally.", "Selected companies receive an invitation."),
  ig_btn="Message us on Instagram",
  d_intro="Or reach us directly.", wa_text="SELECTION", mail_subj="The 2027 Selection",
  f_intro="Or leave a request here.", f=dict(ime="Full name", firma="Company", grad="City", kontakt="Email or phone", web="Instagram or website", poruka="Message (optional)"),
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
    # 3D tlocrt kluba (CSS 3D): bina, šank, separei uz zid i stolovi
    T = [(1, 64, 70, 26, 4, 0), (2, 118, 70, 26, 6, 1), (3, 172, 70, 26, 4, 0), (4, 92, 122, 30, 6, 0), (5, 150, 122, 30, 6, 1),
         (6, 64, 176, 26, 4, 1), (7, 118, 176, 34, 8, 0), (8, 176, 176, 26, 4, 0), (9, 20, 96, 22, 6, 0), (10, 20, 150, 22, 6, 1), (11, 20, 204, 22, 8, 0)]
    tb = "".join(f'<i class="tb{" taken" if tk else ""}{" vip" if n >= 9 else ""}" data-t="{n}" data-n="{p}" style="--x:{x}px;--y:{y}px;--s:{sz}px"></i>' for n, x, y, sz, p, tk in T)
    return (f'<div class="bar">{e(w[2])}</div><div class="iso"><div class="floor">'
            f'<b class="blk" style="--x:70px;--y:8px;--w:100px;--d:36px;--h:12px"><span>{e(w[4])}</span></b>'
            f'<b class="blk" style="--x:44px;--y:248px;--w:170px;--d:22px;--h:20px"><span>{e(w[5])}</span></b>'
            f'<b class="blk wall" style="--x:6px;--y:80px;--w:8px;--d:150px;--h:16px"></b>{tb}</div></div>'
            f'<div class="info">{e(w[3])}</div>')

def plate(w):
    # Beef Wellington sa strane: zatvoren je cijeli komad s presjekom, otvoren se rastavi na slojeve
    XR = 236
    L = [(50, 0, "url(#wPa)", "#e9b764", "url(#wLat)"), (43, 10, "#9e3a3b", "#b6494b", "url(#wFat)"),
         (38, 20, "#47371f", "#5a4628", "url(#wSpk)"), (31, 30, "url(#wSe)", "url(#wPk)", None)]
    KC = (300, 50, 60, 300)
    YS = (106, 216, 316, 404)
    def body(r, off):
        xl = 62 + off; rx = round(r * .32, 1)
        return f"M{XR} {-r}H{xl}A{rx} {r} 0 0 0 {xl} {r}H{XR}Z"
    bodies = caps = labels = ""
    for k in (3, 2, 1, 0):
        r, off, fill, cap, tex = L[k]
        d = body(r, off)
        bodies += f'<g class="wl" style="--k:{k};--y:{YS[k]}px"><path d="{d}" fill="{fill}"/>' + (f'<path d="{d}" fill="{tex}"/>' if tex else "") + \
                  f'<path d="{d}" fill="url(#wSh)"/></g>'
    for k in range(4):
        r, off, fill, cap, tex = L[k]
        caps += f'<g class="wl" style="--k:{k};--y:{YS[k]}px"><ellipse cx="{XR}" cy="0" rx="{round(r * .32, 1)}" ry="{r}" fill="{cap}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/></g>'
        labels += (f'<g class="wl wt" style="--k:{k};--y:{YS[k]}px"><text x="{62 + L[k][1]}" y="{-r - 9}">{e(w[3][k])}</text>'
                   f'<text x="262" y="{-r - 9}" text-anchor="end" class="kc">{KC[k]} kcal</text></g>')
    stats = "".join(f'<div><b data-to="{v}">0</b><span>{e(n)}{" g" if i else ""}</span><i style="--v:{p}"></i></div>'
                    for i, (v, n, p) in enumerate(zip((710, 48, 44, 30), w[4], (.36, .96, .63, .12))))
    return (f'<div class="bar">{e(w[2])}</div><svg class="well" viewBox="0 0 300 470" aria-hidden="true"><defs>'
            '<linearGradient id="wPa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3cd82"/><stop offset=".55" stop-color="#cf913f"/><stop offset="1" stop-color="#7a4a1b"/></linearGradient>'
            '<linearGradient id="wSe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e3420"/><stop offset="1" stop-color="#2f140b"/></linearGradient>'
            '<linearGradient id="wSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>'
            '<radialGradient id="wPk" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ee9a98"/><stop offset=".55" stop-color="#d46e72"/><stop offset=".85" stop-color="#9a4036"/><stop offset="1" stop-color="#5e2617"/></radialGradient>'
            '<pattern id="wLat" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V16M0 0H16" stroke="#7a4a1b" stroke-opacity=".55" stroke-width="2.2"/></pattern>'
            '<pattern id="wFat" width="22" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><path d="M0 4Q6 1 11 4T22 4" fill="none" stroke="#f2c6c0" stroke-opacity=".45" stroke-width="1.4"/></pattern>'
            '<pattern id="wSpk" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#7d6541"/><circle cx="5.5" cy="5" r=".8" fill="#2a1f10"/></pattern>'
            '</defs><ellipse class="dish" cx="150" cy="316" rx="138" ry="24" fill="#16130e" stroke="rgba(212,175,90,.28)"/>'
            f'{bodies}{caps}{labels}</svg><div class="nut">{stats}</div><div class="fine">{e(w[5])}</div>')

def drink(w):
    # Long Island Iced Tea: led, pet alkohola, limun, cola, ukras; animaciju vodi sections.js
    ice = "".join(f'<rect class="cube" x="{x}" y="{y}" width="30" height="27" rx="6"/>' for x, y in ((112, 462), (150, 458), (126, 436), (160, 430), (118, 408)))
    return (f'<div class="bar">{e(w[2])}</div><svg class="liit" viewBox="0 0 300 560" aria-hidden="true">'
            '<defs><clipPath id="lgI"><path d="M108 262 H192 L187 516 Q187 524 179 524 H121 Q113 524 113 516 Z"/></clipPath>'
            '<linearGradient id="lgSh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient></defs>'
            '<text class="lt1" x="150" y="96" text-anchor="middle">Long Island Iced Tea</text><text class="lt2" x="150" y="124" text-anchor="middle"></text>'
            '<g clip-path="url(#lgI)"><rect class="liq" x="100" y="524" width="100" height="0"/><g class="ice">' + ice + '</g></g>'
            '<path d="M105 258 H195 L190 518 Q190 528 180 528 H120 Q110 528 110 518 Z" fill="url(#lgSh)" stroke="rgba(236,229,213,.55)" stroke-width="1.6"/>'
            '<line class="stream" x1="150" y1="230" x2="150" y2="230" stroke-width="3.5" stroke-linecap="round"/>'
            '<g class="btl" transform="translate(420 150) rotate(0)"><path d="M-6 0h12v30l14 14v104q0 8-8 8h-24q-8 0-8-8v-104l14-14z" fill="rgba(236,229,213,.16)" stroke="rgba(236,229,213,.55)" stroke-width="1.2"/>'
            '<rect x="-20" y="78" width="40" height="44" fill="rgba(212,175,90,.85)"/><text class="bl" x="0" y="104" text-anchor="middle" transform="rotate(0)"></text></g>'
            '<g class="garn" opacity="0"><line x1="168" y1="300" x2="208" y2="196" stroke="#d4af5a" stroke-width="5" stroke-linecap="round"/><path d="M96 262 a22 22 0 0 1 44 0z" fill="#f3e07a" stroke="#c9b24a"/><path d="M101 262 a17 17 0 0 1 34 0" fill="none" stroke="#fff6c0" stroke-width="2"/></g>'
            '</svg><div class="stats"></div>')

def taxi(w):
    return (f'<div class="bar">{e(w[2])}</div><div class="map"><svg aria-hidden="true"><path class="route" d="M 40 330 C 60 260, 150 260, 150 190 S 220 110, 210 60"/></svg>'
            f'<div class="pin" style="left:205px;top:55px"></div><div class="car"></div></div><div class="drv"></div><button type="button">{e(w[3])}</button>'
            '<div class="rate"><p class="r1"></p><p class="r2"></p><div class="stars">' + "".join(f'<i data-s="{i}"></i>' for i in range(1, 6)) + '</div><p class="r3"></p></div><div class="info"></div>')

def beauty(w):
    slots = [("09:00", 0), ("10:30", 1), ("12:00", 0), ("13:30", 0), ("15:00", 1), ("16:30", 0), ("18:00", 0), ("19:30", 1)]
    return (f'<div class="bar">{e(w[2])}</div><div class="days">' + "".join(f'<span class="{"on" if i == 1 else ""}">{e(d)}</span>' for i, d in enumerate(w[3])) +
            '</div><div class="slots">' + "".join(f'<div class="slot{" busy" if b else ""}">{s}</div>' for s, b in slots) + '</div><div class="info"></div>')

def gym(w):
    # lat pulldown: čovjek povlači šipku (SMIL animacija), ispod koraci
    up = ("128,312 114,250 104,192", "172,312 186,250 196,192"); dn = ("128,312 104,344 104,298", "172,312 196,344 196,298")
    arms = "".join(f'<polyline points="{u}" class="arm"><animate attributeName="points" values="{u};{d};{d};{u}" keyTimes="0;.42;.55;1" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .2 1;0 0 1 1;.4 0 .2 1"/></polyline>' for u, d in zip(up, dn))
    anim = 'values="192;298;298;192" keyTimes="0;.42;.55;1" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .2 1;0 0 1 1;.4 0 .2 1"'
    steps = "".join(f'<li><b>{i + 1}</b>{e(s)}</li>' for i, s in enumerate(w[3]))
    return (f'<div class="bar">{e(w[2])}</div><svg class="gymsv" viewBox="0 0 300 470" aria-hidden="true">'
            '<text class="lt1" x="150" y="84" text-anchor="middle">Lat pulldown</text><text class="lt2" x="150" y="106" text-anchor="middle">3 × 12</text>'
            '<g class="mach"><line x1="62" y1="130" x2="62" y2="450"/><line x1="238" y1="130" x2="238" y2="450"/><line x1="56" y1="130" x2="244" y2="130"/><circle cx="150" cy="140" r="9"/>'
            '<rect x="98" y="396" width="104" height="12" rx="4"/><rect x="106" y="362" width="88" height="12" rx="6" class="pad"/><line x1="150" y1="408" x2="150" y2="450"/></g>'
            f'<line class="cable" x1="150" y1="149" x2="150" y2="192"><animate attributeName="y2" {anim}/></line>'
            f'<line class="sbar" x1="82" y1="192" x2="218" y2="192"><animate attributeName="y1" {anim}/><animate attributeName="y2" {anim}/></line>'
            '<g class="body"><circle cx="150" cy="282" r="16"/><path d="M128 312 Q150 302 172 312 L166 392 H134 Z"/><path d="M134 392 L118 398 M166 392 L182 398"/></g>'
            f'{arms}</svg><ol class="gsteps">{steps}</ol>')

def barber(w):
    return (f'<div class="bar">{e(w[2])}</div><div class="card"><div class="ttl">{e(w[3])}</div><div class="stamps">' +
            '<div class="stamp"></div>' * 10 + f'</div></div><div class="ref"><b>{e(w[4])}</b><p>{e(w[5])}</p><button type="button">{e(w[6])}</button><div class="acc"></div></div>')

def build(L):
    c = C[L]; w = c["w"]
    works = ""
    for k, fn in (("club", club), ("plate", plate), ("drink", drink), ("taxi", taxi), ("beauty", beauty), ("gym", gym), ("barber", barber)):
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
      <div class="direct" data-reveal data-d="2">
        <p class="intro">{e(c['d_intro'])}</p>
        <div class="dbtn"><a class="cta" href="https://wa.me/385957684505?text={quote(c['wa_text'])}" target="_blank" rel="noopener"><i aria-hidden="true"></i>WhatsApp</a><a class="cta" href="mailto:tiptapbus@gmail.com?cc=larryveky@gmail.com&amp;subject={quote(c['mail_subj'])}"><i aria-hidden="true"></i>E-mail</a></div>
        <ul class="dlist"><li><a href="tel:+385957684505">+385 95 768 4505</a></li><li><a href="mailto:tiptapbus@gmail.com">tiptapbus@gmail.com</a></li><li><a href="mailto:larryveky@gmail.com">larryveky@gmail.com</a></li></ul>
      </div>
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
  <a href="tel:+385957684505">+385 95 768 4505</a>
  <a href="mailto:tiptapbus@gmail.com">tiptapbus@gmail.com</a>
  <a href="mailto:larryveky@gmail.com">larryveky@gmail.com</a>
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
