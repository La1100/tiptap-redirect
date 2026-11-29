/* Blue Gym × Trainside · demo: trenerov plan na spravi
   Trener u Trainsideu složi plan, član prisloni mobitel na spravu i vidi ga, serije se vraćaju treneru.
   Stranice: /bluegym/<teretana>/trainside (demo za prezentaciju), /trener (Trainside, trenerov pogled), /povezi (pozivnica).
   Demo sve sprema samo u ovom pregledniku (localStorage). U pravom radu isto ide preko Trainside API-ja. */
(function () {
  'use strict';
  var U = null; // pomoćne funkcije iz app.js, stižu kroz BGTS.init
  var K = { pair: 'bg_ts', plan: 'bg_ts_plan', feed: 'bg_ts_feed', log: 'bg_ts_dnevnik' };
  var embed = (function () { try { return window.top !== window.self; } catch (e) { return true; } })();
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var STR = {
    hr: {
      yourCoach: 'tvoj trener', planToday: 'Plan od trenera',
      lSets: 'serije × ponavljanja', lKg: 'težina', lRest: 'odmor',
      prog: '{d} od {n} {w}', quick: 'Gotova serija', other: 'Upiši drugačije',
      doneT: 'Gotovo za danas', doneS: 'Marko vidi tvoje serije.', next: 'Sljedeće: ', allDone: 'Cijeli plan je gotov. Bravo!',
      sentTo: 'Spremljeno i poslano treneru Marku.', savedTo: 'Poslano Marku', newPlan: 'Marko je poslao novi plan',
      homeT: 'Danas s Markom', homeS: '{t}, {n} {w}', linked: 'Mobitel je povezan s trenerom Markom.', unlink: 'Prekini vezu',
      unlinked: 'Veza s trenerom je prekinuta.', noPlan: 'Marko ti još nije poslao plan za danas.',
      dDemo: 'Demo s trenerom', dCoach: 'Pogledaj kao Marko', dTap: 'Prisloni mobitel kao Ana', dHub: 'Demo',
      tapT: 'Prisloni mobitel na karticu', tapOk: 'Kartica prepoznata', nfcTap: 'Prisloni mobitel',
      hi0: 'Dobro jutro, Marko', hi1: 'Dobar dan, Marko', hi2: 'Dobra večer, Marko',
      stGym: 'u dvorani', stNeed: 'treba te', stSets: 'serija danas',
      liveT: 'Uživo sa sprava', needT: 'Treba te', planT: 'Anin plan za danas',
      liveEmpty: 'Kad Ana upiše seriju na spravi, vidjet ćeš je ovdje.',
      anaWait: 'Danas ima plan. Još nije na spravi.', anaLive: 'Na spravi: {m}',
      setN: '{n}. serija', more: '+{x} kg od prošlog puta', now: 'sad', min: 'prije {n} min',
      msgL: 'Poruka za Anu', send: 'Pošalji Ani', sentAt: 'Ana vidi plan na spravi. Poslano u {h}.', sentToast: 'Poslano. Ana ga vidi na spravi.',
      ivN: 'Ivana K.', ivW: 'Nije trenirala 9 dana. Prije je dolazila triput tjedno.', ivA: 'Pošalji poruku', ivT: 'Poruka poslana Ivani',
      peN: 'Petar M.', peW: 'Tri tjedna isti kilogrami na potisku za prsa.', peA: 'Podigni plan', peT: 'Petar dobiva teži plan', doneA: 'Poslano',
      reset: 'Kreni ispočetka', tsFoot: 'Demo veze Trainsidea i BlueGym kartica. Sve se sprema samo u ovom pregledniku.',
      hubT: 'Trener na svakoj spravi',
      hubS: 'Marko složi plan u Trainsideu. Ana prisloni mobitel na spravu i vidi ga. Marko odmah vidi njezine serije.',
      st1: 'Marko šalje plan', st2: 'Ana prisloni mobitel', st3: 'Marko vidi serije',
      ph1: 'Marko, trener', ph1s: 'Trainside na mobitelu', ph2: 'Ana, članica', ph2s: 'Blue Gym kartica na spravi',
      tapBtn: 'Prisloni mobitel', tapHint: 'Ili klikni karticu na spravi.',
      c1T: 'Budi Marko', c1S: 'Pogledaj tko te treba i pošalji Ani plan za danas.', c1B: 'Otvori Trainside',
      c2T: 'Budi Ana', c2S: 'Prisloni mobitel na karticu Lat mašine i odradi seriju.', c2B: 'Prisloni mobitel',
      c3T: 'Natrag kod Marka', c3S: 'Anina serija već je stigla treneru.', c3B: 'Pogledaj kao Marko',
      howPair: 'Kako se član poveže', dEnd: 'Završi demo', hubGot: 'Marko je dobio seriju', lockHint: 'Prisloni mobitel na karticu', lockAgo: 'jutros',
      pT: 'Marko te zove u Trainside', pS: 'Poveži mobitel s trenerom. Njegov plan vidjet ćeš na svakoj spravi.',
      pSee: 'Marko vidi', pSee1: 'Sprave na kojima treniraš', pSee2: 'Kilograme i ponavljanja', pSee3: 'Dan i vrijeme treninga',
      pNot: 'Marko ne vidi', pNot1: 'Kontakte, lokaciju ni ništa drugo s mobitela',
      pYes: 'Poveži se s Markom', pNo: 'Ne sada', pFoot: 'Vezu možeš prekinuti kad god želiš.',
      pDoneT: 'Mobitel je povezan', pDoneS: 'Prisloni mobitel na spravu. Plan te čeka.', pGo: 'Na sprave'
    },
    en: {
      yourCoach: 'your coach', planToday: 'Plan from your coach',
      lSets: 'sets × reps', lKg: 'weight', lRest: 'rest',
      prog: '{d} of {n} {w}', quick: 'Set done', other: 'Log different',
      doneT: 'Done for today', doneS: 'Marko can see your sets.', next: 'Next: ', allDone: 'The whole plan is done. Well done!',
      sentTo: 'Saved and sent to your coach Marko.', savedTo: 'Sent to Marko', newPlan: 'Marko sent a new plan',
      homeT: 'Today with Marko', homeS: '{t}, {n} {w}', linked: 'This phone is linked to your coach Marko.', unlink: 'Unlink',
      unlinked: 'Unlinked from your coach.', noPlan: 'Marko hasn’t sent today’s plan yet.',
      dDemo: 'Coach demo', dCoach: 'See it as Marko', dTap: 'Tap the phone as Ana', dHub: 'Demo',
      tapT: 'Hold your phone to the card', tapOk: 'Card recognised', nfcTap: 'Tap your phone',
      hi0: 'Good morning, Marko', hi1: 'Good afternoon, Marko', hi2: 'Good evening, Marko',
      stGym: 'in the gym', stNeed: 'need you', stSets: 'sets today',
      liveT: 'Live from the machines', needT: 'Needs you', planT: 'Ana’s plan for today',
      liveEmpty: 'When Ana logs a set on a machine, you’ll see it here.',
      anaWait: 'Has a plan today. Not on a machine yet.', anaLive: 'On a machine: {m}',
      setN: 'set {n}', more: '+{x} kg on last time', now: 'now', min: '{n} min ago',
      msgL: 'Message for Ana', send: 'Send to Ana', sentAt: 'Ana sees the plan on the machine. Sent at {h}.', sentToast: 'Sent. Ana sees it on the machine.',
      ivN: 'Ivana K.', ivW: 'Hasn’t trained for 9 days. Used to come three times a week.', ivA: 'Send a message', ivT: 'Message sent to Ivana',
      peN: 'Petar M.', peW: 'Same weight on the chest press for three weeks.', peA: 'Raise the plan', peT: 'Petar gets a heavier plan', doneA: 'Sent',
      reset: 'Start over', tsFoot: 'Demo of Trainside with BlueGym machine cards. Everything stays in this browser.',
      hubT: 'A coach on every machine',
      hubS: 'Marko builds a plan in Trainside. Ana taps her phone on the machine and sees it. Marko sees her sets right away.',
      st1: 'Marko sends the plan', st2: 'Ana taps her phone', st3: 'Marko sees the sets',
      ph1: 'Marko, coach', ph1s: 'Trainside on his phone', ph2: 'Ana, member', ph2s: 'Blue Gym card on the machine',
      tapBtn: 'Tap the phone', tapHint: 'Or click the card on the machine.',
      c1T: 'Be Marko', c1S: 'See who needs you and send Ana today’s plan.', c1B: 'Open Trainside',
      c2T: 'Be Ana', c2S: 'Tap the phone on the lat pulldown card and do a set.', c2B: 'Tap the phone',
      c3T: 'Back to Marko', c3S: 'Ana’s set has already reached her coach.', c3B: 'See it as Marko',
      howPair: 'How a member links up', dEnd: 'End the demo', hubGot: 'Marko got the set', lockHint: 'Hold your phone to the card', lockAgo: 'this morning',
      pT: 'Marko invites you to Trainside', pS: 'Link your phone to your coach. You’ll see his plan on every machine.',
      pSee: 'Marko sees', pSee1: 'The machines you train on', pSee2: 'Weights and reps', pSee3: 'Day and time of your workout',
      pNot: 'Marko doesn’t see', pNot1: 'Your contacts, location or anything else on your phone',
      pYes: 'Link with Marko', pNo: 'Not now', pFoot: 'You can unlink at any time.',
      pDoneT: 'Phone linked', pDoneS: 'Tap your phone on a machine. Your plan is waiting.', pGo: 'To the machines'
    }
  };
  function lang() { return U ? U.lang() : 'hr'; }
  function s(k, o) {
    var v = (STR[lang()] || STR.hr)[k] || STR.hr[k] || '';
    if (o) Object.keys(o).forEach(function (x) { v = v.replace('{' + x + '}', o[x]); });
    return v;
  }
  var MON = {
    hr: ['siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  };
  function hm(ts) { var d = new Date(ts); return d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); }
  function dayKey(ts) { var d = new Date(ts); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function isToday(ts) { return dayKey(ts) === dayKey(Date.now()); }
  function todayAt(h, m) { var d = new Date(); d.setHours(h, m, 0, 0); return Math.min(d.getTime(), Date.now()); }
  function longDate(d) { return U.days()[d.getDay()] + ', ' + (lang() === 'hr' ? d.getDate() + '. ' + MON.hr[d.getMonth()] : d.getDate() + ' ' + MON.en[d.getMonth()]); }
  function ago(ts) { var m = Math.floor((Date.now() - ts) / 60000); return m < 1 ? s('now') : m < 60 ? s('min', { n: m }) : hm(ts); }
  function num(w) { return U.kg(w).replace(' kg', ''); }
  // pomiče samo ovaj prozor; scrollIntoView bi u demu pomaknuo i stranicu oko mobitela
  function scrollToEl(el, center) {
    if (!el) return;
    var r = el.getBoundingClientRect(), y = r.top + window.pageYOffset - (center ? Math.max(0, (window.innerHeight - r.height) / 2) : 0);
    window.scrollTo({ top: Math.max(0, y), behavior: U.reduce ? 'auto' : 'smooth' });
  }
  // hrvatski: "od 3 serije", "od 5 serija"; "3 sprave", "5 sprava"
  function few(n) { var a = n % 10, b = n % 100; return (a === 1 && b !== 11) || (a >= 2 && a <= 4 && (b < 12 || b > 14)); }
  function sets(n) { return lang() === 'hr' ? (few(n) ? 'serije' : 'serija') : (n === 1 ? 'set' : 'sets'); }
  function machinesW(n) { return lang() === 'hr' ? (n % 10 === 1 && n % 100 !== 11 ? 'sprava' : few(n) ? 'sprave' : 'sprava') : (n === 1 ? 'machine' : 'machines'); }

  // znak Trainsidea: privremeno slovo T dok Luka ne pošalje pravi logo
  function mark(cls) {
    return '<svg class="tsm' + (cls ? ' ' + cls : '') + '" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="8" fill="var(--tsg)"/>' +
      '<path d="M8.5 9h11M14 9v11" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></svg>';
  }
  var NFC = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 8.6a4.8 4.8 0 0 1 0 6.8"/><path d="M12.2 5.6a9 9 0 0 1 0 12.8"/><path d="M15.4 2.8a13 13 0 0 1 0 18.4"/><circle cx="5.6" cy="12" r="1.2" fill="currentColor" stroke="none"/></svg>';

  // ---------- podaci za demo ----------
  function defPlan() {
    return {
      at: todayAt(8, 15),
      title: { hr: 'Leđa i prsa', en: 'Back and chest' },
      msg: { hr: 'Danas dižemo lat na 40 kg. Javi kako je išlo.', en: 'Lat goes up to 40 kg today. Tell me how it went.' },
      items: [
        { id: 'lat-masina', sets: 3, reps: 12, kg: 40, rest: 90, note: { hr: 'Lopatice dolje prije svakog povlačenja.', en: 'Shoulders down before every pull.' } },
        { id: 'veslanje-na-sajli', sets: 3, reps: 12, kg: 35, rest: 90, note: { hr: 'Prsa naprijed, bez ljuljanja.', en: 'Chest up, no swinging.' } },
        { id: 'potisak-za-prsa', sets: 3, reps: 10, kg: 25, rest: 90, note: { hr: 'Polako dolje, dvije sekunde.', en: 'Two seconds on the way back.' } }
      ]
    };
  }
  // Anini prošli treninzi: lat je prošli tjedan išao 35 kg × 12 u sve tri serije, pa Marko danas diže na 40
  function seedLog() {
    var now = Date.now(), L = {};
    function sess(id, daysAgo, w, reps) {
      var t0 = now - daysAgo * 864e5;
      L[id] = L[id] || [];
      reps.forEach(function (r, i) { L[id].push({ t: t0 + i * 150000, w: w, r: r }); });
    }
    sess('lat-masina', 21, 30, [12, 12, 12]); sess('lat-masina', 14, 32.5, [12, 12, 10]); sess('lat-masina', 7, 35, [12, 12, 12]);
    sess('veslanje-na-sajli', 14, 30, [12, 12, 12]); sess('veslanje-na-sajli', 7, 32.5, [12, 12, 11]);
    sess('potisak-za-prsa', 7, 22.5, [10, 10, 10]);
    put(K.log, L);
  }

  var TS = {
    K: K, embed: embed, str: s, mark: mark,
    init: function (ui) { U = ui; },
    on: function () { return !!get(K.pair); },
    demo: function () { var p = get(K.pair); return !!(p && p.demo); },
    // današnji plan; u demu plan uvijek vrijedi za danas
    plan: function () {
      if (!TS.on()) return null;
      var p = get(K.plan);
      return p && p.items && (TS.demo() || isToday(p.at)) ? p : null;
    },
    item: function (id) {
      var p = TS.plan(); if (!p) return null;
      for (var i = 0; i < p.items.length; i++) if (p.items[i].id === id) return p.items[i];
      return null;
    },
    logAll: function () { return get(K.log) || {}; },
    today: function (id) { return (TS.logAll()[id] || []).filter(function (x) { return isToday(x.t); }); },
    // najveća težina na zadnjem treningu prije danas
    prevTop: function (id) {
      var l = (TS.logAll()[id] || []).filter(function (x) { return !isToday(x.t); });
      if (!l.length) return null;
      var last = dayKey(l[l.length - 1].t);
      return Math.max.apply(null, l.filter(function (x) { return dayKey(x.t) === last; }).map(function (x) { return x.w; }));
    },
    nextItem: function (after) {
      var p = TS.plan(); if (!p) return null;
      var open = p.items.filter(function (it) { return U.S[it.id] && TS.today(it.id).length < it.sets; });
      if (!open.length) return null;
      var idx = -1;
      p.items.forEach(function (it, i) { if (it.id === after) idx = i; });
      for (var i = 0; i < open.length; i++) if (p.items.indexOf(open[i]) > idx) return open[i];
      return open[0];
    },
    onSet: function (id, w, r) {
      var f = get(K.feed) || [];
      f.unshift({ t: Date.now(), id: id, w: w, r: r, n: TS.today(id).length });
      put(K.feed, f.slice(0, 60));
    },
    onUndo: function (id) {
      var f = get(K.feed) || [];
      for (var i = 0; i < f.length; i++) if (f[i].id === id && isToday(f[i].t)) { f.splice(i, 1); break; }
      put(K.feed, f);
    },
    seed: function (force) {
      if (!force && TS.on()) return;
      put(K.pair, { coach: 'Marko', member: 'Ana', demo: true, at: Date.now() });
      put(K.plan, defPlan()); seedLog(); del(K.feed);
    },
    reset: function () { [K.pair, K.plan, K.feed, K.log].forEach(del); },

    // ---------- član: kartica s planom na stranici sprave ----------
    cardHTML: function (loc, id) {
      var it = TS.item(id); if (!it) return '';
      var done = TS.today(id).length, n = it.sets, fin = done >= n, dots = '';
      for (var i = 0; i < n; i++) dots += '<i' + (i < done ? ' class="on"' : '') + '></i>';
      var head = '<div class="tsp-h"><span class="tsp-av" aria-hidden="true">M</span><span class="tsp-who"><b>Marko</b><small>' + s('yourCoach') + '</small></span>' +
        '<span class="tsp-mark">' + mark() + 'Trainside</span></div>';
      var foot = '<div class="tsp-f"><span class="tsp-dots" aria-hidden="true">' + dots + '</span><span class="tsp-pr">' + s('prog', { d: Math.min(done, n), n: n, w: sets(n) }) + '</span>';
      if (fin) {
        var nx = TS.nextItem(id);
        return '<section class="tsp is-done" aria-label="' + s('planToday') + '">' + head +
          '<div class="tsp-done"><span class="tsp-ck">' + U.I.check + '</span><span><b>' + s('doneT') + '</b><small>' + s('doneS') + '</small></span></div>' +
          foot + '</div>' +
          (nx ? '<a class="tsp-next" href="/bluegym/' + loc + '/' + nx.id + '"><span>' + s('next') + U.esc(U.tx(U.S[nx.id].name)) + '</span>' + U.I.chev + '</a>'
              : '<p class="tsp-note">' + s('allDone') + '</p>') + '</section>';
      }
      return '<section class="tsp" aria-label="' + s('planToday') + '">' + head +
        '<div class="tsp-nums"><div><b>' + it.sets + ' × ' + it.reps + '</b><span>' + s('lSets') + '</span></div>' +
        '<div><b>' + U.kg(it.kg) + '</b><span>' + s('lKg') + '</span></div><div><b>' + it.rest + ' s</b><span>' + s('lRest') + '</span></div></div>' +
        (it.note ? '<p class="tsp-note">„' + U.esc(U.tx(it.note)) + '“</p>' : '') +
        foot + '<button class="tsp-other" type="button">' + s('other') + '</button></div>' +
        '<button class="btn tsp-go" type="button">' + U.I.check + s('quick') + ' <span>' + num(it.kg) + ' × ' + it.reps + '</span></button></section>';
    },
    bindCard: function (loc, id) {
      var sec = U.app.querySelector('.tsp'); if (!sec) return;
      var it = TS.item(id), go = sec.querySelector('.tsp-go'), ot = sec.querySelector('.tsp-other');
      if (go && it) go.onclick = function () { U.addSet(id, it.kg, it.reps); };
      if (ot) ot.onclick = function () {
        scrollToEl(U.app.querySelector('.log'), true);
      };
    },

    // ---------- član: današnji plan na početnoj teretane ----------
    homeHTML: function (loc) {
      if (!TS.on()) return '';
      var p = TS.plan();
      var head = '<div class="tsp-h"><span class="tsp-av" aria-hidden="true">M</span><span class="tsp-who"><b>' + s('homeT') + '</b><small>' +
        (p ? U.esc(s('homeS', { t: U.tx(p.title), n: p.items.length, w: machinesW(p.items.length) })) : s('noPlan')) + '</small></span><span class="tsp-mark">' + mark() + '</span></div>';
      var rows = p ? p.items.map(function (it) {
        var m = U.S[it.id]; if (!m) return '';
        var d = TS.today(it.id).length, fin = d >= it.sets;
        return '<a class="tsh-r' + (fin ? ' is-done' : '') + '" href="/bluegym/' + loc + '/' + it.id + '"><span class="tth" data-id="' + it.id + '"></span>' +
          '<span class="tx"><b>' + U.esc(U.tx(m.name)) + '</b><small>' + it.sets + ' × ' + it.reps + ', ' + U.kg(it.kg) + '</small></span>' +
          (fin ? '<span class="tsh-ok">' + U.I.check + '</span>' : '<span class="tsh-n">' + d + '/' + it.sets + '</span>') + U.I.chev + '</a>';
      }).join('') : '';
      return '<section class="tsh">' + head + (p && p.msg ? '<p class="tsh-msg">„' + U.esc(U.tx(p.msg)) + '“</p>' : '') +
        (rows ? '<div class="tsh-list">' + rows + '</div>' : '') +
        '<p class="tsh-f">' + s('linked') + ' <button class="tsh-un" type="button">' + s('unlink') + '</button></p></section>';
    },
    bindHome: function (loc, rerender) {
      var sec = U.app.querySelector('.tsh'); if (!sec) return;
      sec.querySelectorAll('.tth').forEach(function (h) { U.R.still(h, U.S[h.getAttribute('data-id')].anim, .55, 72 / 58); });
      var b = sec.querySelector('.tsh-un');
      if (b) b.onclick = function () { TS.reset(); U.toast(s('unlinked')); rerender(); };
    },

    // ---------- traka za demo (dolje na ekranu) ----------
    mountBar: function (role, loc) {
      var old = document.querySelector('.dbar'); if (old) old.remove();
      U.root.classList.remove('has-dbar');
      if (embed || !TS.demo()) return;
      var b = document.createElement('div');
      b.className = 'dbar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', s('dDemo'));
      b.innerHTML = '<a class="dbar-hub" href="/bluegym/' + loc + '/trainside">' + U.I.back + s('dHub') + '</a>' +
        (role === 'coach' ? '<button class="dbar-go" type="button">' + NFC + s('dTap') + '</button>'
                          : '<a class="dbar-go" href="/bluegym/' + loc + '/trener#uzivo">' + mark() + s('dCoach') + '</a>');
      document.body.appendChild(b);
      U.root.classList.add('has-dbar');
      var tp = b.querySelector('button.dbar-go');
      if (tp) tp.onclick = function () { var nx = TS.nextItem(null); TS.tap(loc, nx ? nx.id : 'lat-masina'); };
    },

    // ---------- NFC kartica i dodir mobitelom ----------
    nfcHTML: function (id) {
      return '<span class="nfc"><img class="nfc-lg" src="/bluegym/assets/img/logo.jpg" alt="" width="26" height="26"><span class="nfc-ic">' + NFC + '</span>' +
        '<b>' + U.esc(U.tx(U.S[id].name)) + '</b><small>' + s('nfcTap') + '</small></span>';
    },
    tap: function (loc, id) {
      var url = '/bluegym/' + loc + '/' + id;
      if (U.reduce) { location.href = url; return; }
      var ov = document.createElement('div');
      ov.className = 'tap';
      ov.innerHTML = '<div class="tap-sc"><span class="tap-rg" aria-hidden="true"><i></i><i></i></span>' + TS.nfcHTML(id) + '<span class="tap-ph" aria-hidden="true"><i></i></span></div>' +
        '<p class="tap-t" role="status">' + s('tapT') + '</p>';
      document.body.appendChild(ov);
      requestAnimationFrame(function () { requestAnimationFrame(function () { ov.classList.add('is-on'); }); });
      setTimeout(function () {
        ov.classList.add('is-hit');
        ov.querySelector('.tap-t').textContent = s('tapOk') + ': ' + U.tx(U.S[id].name);
        if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
      }, 1000);
      setTimeout(function () { location.href = url; }, 1650);
    },

    // ---------- Trainside: trenerov pogled ----------
    trainer: function (loc) {
      TS.seed();
      var L = U.G.locations[loc], p = TS.plan() || defPlan(), now = new Date(), h = now.getHours();
      var work = JSON.parse(JSON.stringify(p));
      document.title = 'Trainside · Marko';
      U.root.classList.add('ts-page');
      var tc = document.querySelector('meta[name=theme-color]');
      if (tc) tc.setAttribute('content', U.root.getAttribute('data-theme') === 'dark' ? '#101412' : '#F1F4F1');
      function planRows() {
        return work.items.map(function (it, i) {
          var m = U.S[it.id]; if (!m) return '';
          return '<div class="ts-pr" data-i="' + i + '"><span class="tth" data-id="' + it.id + '"></span><span class="tx"><b>' + U.esc(U.tx(m.name)) + '</b>' +
            '<small>' + it.sets + ' × ' + it.reps + '</small></span>' +
            '<span class="ts-kg"><button type="button" data-d="-1" aria-label="−">−</button><output aria-live="polite">' + U.kg(it.kg) + '</output><button type="button" data-d="1" aria-label="+">+</button></span></div>';
        }).join('');
      }
      function needRows() {
        return [['I', 'ivN', 'ivW', 'ivA', 'ivT'], ['P', 'peN', 'peW', 'peA', 'peT']].map(function (r) {
          return '<div class="ts-nr"><span class="ts-av is-amber" aria-hidden="true">' + r[0] + '</span><span class="tx"><b>' + s(r[1]) + '</b><small>' + s(r[2]) + '</small>' +
            '<button class="ts-act" type="button" data-t="' + r[4] + '">' + s(r[3]) + '</button></span></div>';
        }).join('');
      }
      U.app.innerHTML = '<div class="ts">' +
        '<header class="ts-top"><div class="ts-top-in"><span class="ts-brand">' + mark() + 'Trainside</span>' +
        '<span class="ts-gym">' + U.esc(L.name) + '</span><span class="ts-me" aria-label="Marko">M</span></div></header>' +
        '<main class="ts-wrap"><p class="ts-date">' + longDate(now) + '</p><h1 class="ts-h1">' + (h < 12 ? s('hi0') : h < 18 ? s('hi1') : s('hi2')) + '</h1>' +
        '<div class="ts-stats" id="ts-stats"></div>' +
        '<h2 class="ts-sh">' + s('planT') + '</h2><div class="ts-card ts-plan">' + planRows() +
        '<label class="ts-msg"><span>' + s('msgL') + '</span><textarea rows="2" maxlength="160">' + U.esc(U.tx(p.msg)) + '</textarea></label></div>' +
        '<button class="ts-btn" type="button">' + s('send') + '</button><p class="ts-sent" id="ts-sent">' + s('sentAt', { h: hm(p.at) }) + '</p>' +
        '<h2 class="ts-sh" id="uzivo"><i class="ts-live" aria-hidden="true"></i>' + s('liveT') + '</h2><div class="ts-card" id="ts-live"></div>' +
        '<h2 class="ts-sh">' + s('needT') + '</h2><div class="ts-card ts-need">' + needRows() + '</div>' +
        '<p class="ts-foot">' + s('tsFoot') + ' <button class="ts-reset" type="button">' + s('reset') + '</button></p>' +
        '</main></div>';
      var seen = -1;
      function live() {
        var feed = (get(K.feed) || []).filter(function (x) { return isToday(x.t) && U.S[x.id]; }), pl = TS.plan(), tot = 0, dn = 0;
        if (pl) pl.items.forEach(function (it) { tot += it.sets; dn += Math.min(it.sets, TS.today(it.id).length); });
        U.app.querySelector('#ts-stats').innerHTML =
          '<div><b>' + (feed.length ? 1 : 0) + '</b><span>' + s('stGym') + '</span></div>' +
          '<div class="is-amber"><b>2</b><span>' + s('stNeed') + '</span></div>' +
          '<div><b>' + feed.length + '</b><span>' + s('stSets') + '</span></div>';
        var fresh = seen >= 0 && feed.length > seen, groups = [], by = {};
        // jedan redak po spravi: najnovija sprava gore, serije redom kako ih je Ana radila
        feed.forEach(function (x) { if (!by[x.id]) { by[x.id] = { id: x.id, t: x.t, sets: [] }; groups.push(by[x.id]); } by[x.id].sets.unshift(x); });
        var rows = groups.map(function (g, i) {
          var pt = TS.prevTop(g.id), top = Math.max.apply(null, g.sets.map(function (x) { return x.w; })), up = pt != null && top > pt ? top - pt : 0;
          return '<div class="ts-fr' + (i === 0 && fresh ? ' is-new' : '') + '"><span class="tth" data-id="' + g.id + '"></span><span class="tx"><b>' + U.esc(U.tx(U.S[g.id].name)) + '</b>' +
            '<span class="ts-chips">' + g.sets.map(function (x) { return '<span>' + num(x.w) + ' × ' + x.r + '</span>'; }).join('') + '</span>' +
            (up ? '<span class="ts-up">' + s('more', { x: num(up) }) + '</span>' : '') + '</span><span class="ts-tm">' + ago(g.t) + '</span></div>';
        }).join('');
        var box = U.app.querySelector('#ts-live');
        box.innerHTML = '<div class="ts-ana"><span class="ts-av" aria-hidden="true">A</span><span class="tx"><b>Ana</b><small>' +
          (feed.length ? U.esc(s('anaLive', { m: U.tx(U.S[feed[0].id].name) })) : s('anaWait')) + '</small></span><span class="ts-pn">' + dn + '/' + tot + '</span></div>' +
          '<div class="ts-bar"><i style="width:' + (tot ? Math.round(dn / tot * 100) : 0) + '%"></i></div>' +
          (rows || '<p class="ts-empty">' + s('liveEmpty') + '</p>');
        box.querySelectorAll('.tth').forEach(function (t) { U.R.still(t, U.S[t.getAttribute('data-id')].anim, .55, 72 / 58); });
        if (fresh) scrollToEl(U.app.querySelector('#uzivo'));
        seen = feed.length;
      }
      live();
      U.app.querySelectorAll('.ts-plan .tth').forEach(function (t) { U.R.still(t, U.S[t.getAttribute('data-id')].anim, .55, 72 / 58); });
      U.app.querySelectorAll('.ts-pr').forEach(function (row) {
        var it = work.items[+row.getAttribute('data-i')], m = U.S[it.id], out = row.querySelector('output');
        row.querySelectorAll('button').forEach(function (b) {
          b.onclick = function () {
            it.kg = Math.max(0, Math.round((it.kg + (+b.getAttribute('data-d')) * (m.inc || 2.5)) * 10) / 10);
            out.textContent = U.kg(it.kg);
          };
        });
      });
      U.app.querySelector('.ts-btn').onclick = function () {
        var msg = U.app.querySelector('.ts-msg textarea').value.trim().slice(0, 160);
        work.at = Date.now(); work.msg = msg;
        put(K.plan, work);
        work = JSON.parse(JSON.stringify(work));
        U.app.querySelector('#ts-sent').textContent = s('sentAt', { h: hm(Date.now()) });
        U.toast(s('sentToast'));
      };
      U.app.querySelectorAll('.ts-act').forEach(function (b) {
        b.onclick = function () { U.toast(s(b.getAttribute('data-t'))); b.disabled = true; b.innerHTML = U.I.check + s('doneA'); };
      });
      U.app.querySelector('.ts-reset').onclick = function () { TS.reset(); TS.seed(true); location.reload(); };
      window.addEventListener('storage', function (e) { if (e.key === K.feed || e.key === K.log) live(); });
      setInterval(live, 30000);
      TS.mountBar('coach', loc);
      if (location.hash === '#uzivo') setTimeout(function () { window.scrollTo(0, U.app.querySelector('#uzivo').getBoundingClientRect().top + window.pageYOffset); }, 60);
    },

    // ---------- pozivnica: član povezuje mobitel s trenerom ----------
    pairPage: function (loc) {
      var L = U.G.locations[loc];
      document.title = s('pT');
      function render(done) {
        U.app.innerHTML = '<main class="wrap pair"><div class="pair-c">' +
          '<div class="pair-lg"><img src="' + L.logo + '" alt="Blue Gym" width="36" height="36">' + mark() + '</div>' +
          (done
            ? '<div class="pair-ok">' + U.I.check + '</div><h1>' + s('pDoneT') + '</h1><p class="pair-s">' + s('pDoneS') + '</p>' +
              '<a class="btn ts" href="/bluegym/' + loc + '">' + s('pGo') + '</a>'
            : '<div class="pair-av" aria-hidden="true">M</div><h1>' + s('pT') + '</h1><p class="pair-s">' + s('pS') + '</p>' +
              '<span class="pair-h">' + s('pSee') + '</span><ul class="pair-l">' +
              ['pSee1', 'pSee2', 'pSee3'].map(function (k) { return '<li><span class="ok">' + U.I.check + '</span>' + s(k) + '</li>'; }).join('') + '</ul>' +
              '<span class="pair-h">' + s('pNot') + '</span><ul class="pair-l"><li><span class="no">' + U.I.x + '</span>' + s('pNot1') + '</li></ul>' +
              '<button class="btn ts pair-yes" type="button">' + s('pYes') + '</button><a class="btn plain" href="/bluegym/' + loc + '">' + s('pNo') + '</a>' +
              '<p class="pair-f">' + s('pFoot') + '</p>') +
          '</div></main>';
        var y = U.app.querySelector('.pair-yes');
        if (y) y.onclick = function () { TS.seed(); render(true); };
      }
      render(false);
    },

    // ---------- demo za prezentaciju: dva mobitela i kartica na spravi ----------
    hub: function (loc) {
      TS.seed();
      var L = U.G.locations[loc], first = 'lat-masina', done = {}, scene = null;
      document.title = 'Blue Gym × Trainside · demo';
      U.root.classList.add('hub-page');
      function lockHTML() {
        var p = TS.plan(), d = new Date();
        return '<div class="lock"><span class="lock-d">' + longDate(d) + '</span><span class="lock-t">' + hm(Date.now()) + '</span>' +
          (p ? '<span class="lock-n">' + mark() + '<span class="lock-tx"><span class="lock-a"><span>Trainside</span><span class="lock-ago">' + (p.at > Date.now() - 60000 ? s('now') : s('lockAgo')) + '</span></span>' +
            '<b>Marko</b><span class="lock-m">' + U.esc(U.tx(p.msg) || s('newPlan')) + '</span></span></span>' : '') +
          '<span class="lock-h">' + NFC + s('lockHint') + '</span></div>';
      }
      function phone(role, title, sub, src, extra) {
        return '<figure class="hub-ph hub-ph-' + role + '"><div class="ph-box"><div class="ph-frame"><iframe src="' + src + '" title="' + U.esc(title) + '"></iframe>' + (extra || '') + '</div></div>' +
          '<figcaption><b>' + title + '</b><span>' + sub + '</span></figcaption></figure>';
      }
      U.app.innerHTML = '<main class="hub">' +
        '<header class="hub-h"><div class="hub-lg"><img src="' + L.logo + '" alt="Blue Gym" width="40" height="40"><span class="hub-x" aria-hidden="true">×</span>' + mark() + '</div>' +
        '<h1 class="hub-t">' + s('hubT') + '</h1><p class="hub-s">' + s('hubS') + '</p></header>' +
        '<ol class="hub-steps">' + [1, 2, 3].map(function (n) { return '<li data-s="' + n + '"' + (n === 1 ? ' class="is-now"' : '') + '><span class="n">' + n + '</span><span>' + s('st' + n) + '</span></li>'; }).join('') + '</ol>' +
        '<div class="hub-stage">' +
        phone('coach', s('ph1'), s('ph1s'), '/bluegym/' + loc + '/trener') +
        '<div class="hub-mid"><div class="hub-mach"><div class="hub-scene"></div><button class="hub-card" type="button" aria-label="' + s('tapBtn') + '">' + TS.nfcHTML(first) + '</button></div>' +
        '<button class="hub-tap" type="button">' + NFC + s('tapBtn') + '</button><p class="hub-hint">' + s('tapHint') + '</p></div>' +
        phone('member', s('ph2'), s('ph2s'), '/bluegym/' + loc + '/' + first, lockHTML()) +
        '</div>' +
        '<div class="hub-cards">' +
        '<article class="hub-c"><span class="n">1</span><h2>' + s('c1T') + '</h2><p>' + s('c1S') + '</p><a class="btn ts" href="/bluegym/' + loc + '/trener">' + s('c1B') + '</a></article>' +
        '<article class="hub-c"><span class="n">2</span><h2>' + s('c2T') + '</h2><p>' + s('c2S') + '</p><button class="hub-c-card" type="button" aria-label="' + s('c2B') + '">' + TS.nfcHTML(first) + '</button>' +
        '<button class="btn hub-c-tap" type="button">' + NFC + s('c2B') + '</button></article>' +
        '<article class="hub-c"><span class="n">3</span><h2>' + s('c3T') + '</h2><p>' + s('c3S') + '</p><a class="btn plain" href="/bluegym/' + loc + '/trener#uzivo">' + s('c3B') + '</a></article>' +
        '</div>' +
        '<footer class="hub-f"><button class="hub-reset" type="button">' + s('reset') + '</button><a href="/bluegym/' + loc + '/povezi">' + s('howPair') + '</a>' +
        '<button class="hub-end" type="button">' + s('dEnd') + '</button></footer></main>';

      var stage = U.app.querySelector('.hub-stage');
      // mobiteli se smanje da stanu u prozor
      function fit() {
        var top = stage.getBoundingClientRect().top + window.pageYOffset;
        var k = Math.min(1, (window.innerHeight - top - 64) / 868, (window.innerWidth - 290 - 170) / (2 * 414));
        stage.style.setProperty('--k', Math.max(.6, k).toFixed(3));
      }
      fit(); window.addEventListener('resize', fit);
      var sc = U.app.querySelector('.hub-scene');
      if (sc && window.matchMedia('(min-width: 980px)').matches) {
        scene = new U.R.Scene(sc, U.S[first].anim, { label: U.tx(U.S[first].label) });
        scene.setMode('ok');
        if (!U.reduce) scene.play(); else scene.tick(0);
      }
      function step(n) {
        if (n) done[n] = true;
        var now = 0;
        [1, 2, 3].forEach(function (k) { if (!done[k] && !now) now = k; });
        U.app.querySelectorAll('.hub-steps li').forEach(function (li) {
          var k = +li.getAttribute('data-s');
          li.className = done[k] ? 'is-done' : k === now ? 'is-now' : '';
          li.querySelector('.n').innerHTML = done[k] ? U.I.check : k;
        });
      }
      var mem = U.app.querySelector('.hub-ph-member'), box = mem.querySelector('.ph-box'), card = U.app.querySelector('.hub-card');
      function unlock() { var l = mem.querySelector('.lock'); if (l) l.classList.add('is-open'); }
      function tap() {
        if (box.classList.contains('is-tap')) return;
        var a = box.getBoundingClientRect(), b = card.getBoundingClientRect();
        box.style.setProperty('--dx', Math.round(b.left + b.width * .55 - (a.left + a.width * .3)) + 'px');
        box.classList.add('is-tap');
        setTimeout(function () {
          card.classList.add('is-hit');
          if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
          unlock(); step(2);
        }, 480);
        setTimeout(function () { box.classList.remove('is-tap'); }, 1050);
        setTimeout(function () { card.classList.remove('is-hit'); }, 1600);
      }
      card.onclick = tap;
      U.app.querySelector('.hub-tap').onclick = tap;
      mem.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.lock')) tap(); });
      U.app.querySelector('.hub-c-card').onclick = U.app.querySelector('.hub-c-tap').onclick = function () { TS.tap(loc, first); };
      U.app.querySelector('.hub-reset').onclick = function () {
        TS.reset(); TS.seed(true); done = {}; step(0);
        U.app.querySelectorAll('.ph-frame iframe').forEach(function (f) { f.src = f.getAttribute('src'); });
        var l = mem.querySelector('.lock'); if (l) l.outerHTML = lockHTML();
      };
      U.app.querySelector('.hub-end').onclick = function () { TS.reset(); location.href = '/bluegym/' + loc; };
      window.addEventListener('storage', function (e) {
        if (e.key === K.plan && e.newValue) {
          step(1);
          var l = mem.querySelector('.lock');
          if (l && !l.classList.contains('is-open')) {
            l.outerHTML = lockHTML();
            var n = mem.querySelector('.lock-n'); if (n) n.classList.add('is-new');
          }
        }
        if (e.key === K.feed && (get(K.feed) || []).length) { step(3); U.toast(s('hubGot')); }
      });
    }
  };
  window.BGTS = TS;
})();
