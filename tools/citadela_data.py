#!/usr/bin/env python3
"""Citadela (Vardarac) · podaci za TipTap demo → citadela/assets/data.js

Jelovnik i cijene: slika jelovnika s restorancitadela.com.hr (Jelovnik.webp, 11/2023), prepisano 16. 12. 2026.
Fotografije: restorancitadela.com.hr. Gramaže, kalorije i alergeni su okvirni (procjena dok kuhinja ne potvrdi).
Tlocrt: okvirni (3 sale, zatvorena terasa, sjenica; > 250 mjesta prema njihovoj stranici).

Pokretanje iz korijena repozitorija:  python3 tools/citadela_data.py
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'ultra-caffe', 'assets', 'data.js')
OUT = os.path.join(ROOT, 'citadela', 'assets', 'data.js')

_s = open(SRC, encoding='utf-8').read()
UC = json.loads(_s[_s.index('=') + 1:].rstrip().rstrip(';'))

# ------------------------------------------------------------------ sastojci
# C(art, hr, en, g, kcal, grp, side=0)
def C(a, hr, en, g, kcal, grp, side=0, i=None):
    c = {'i': i or a, 'a': a, 'sr': hr, 'en': en, 'g': g, 'kcal': kcal, 'grp': grp}
    if side: c['side'] = 1
    return c

PEK = lambda g=200: C('potato_sp', 'Pekarski krumpir', 'Roast potatoes', g, round(g * 1.3), 'prilog', 1, 'pek_krumpir')
KSAL = lambda g=180: C('mash', 'Krumpir salata', 'Potato salad', g, round(g * 1.1), 'prilog', 1, 'krumpir_salata')
TART = lambda g=40: C('mayo', 'Tartar umak', 'Tartar sauce', g, round(g * 4.5), 'sos', 1, 'tartar')
TJEST = lambda g=200: C('pasta', 'Domaća tjestenina', 'Homemade noodles', g, round(g * 1.5), 'prilog', 1, 'tjestenina')
TJ_SIR = lambda g=220: C('pasta', 'Domaća tjestenina sa sirom i slaninom', 'Homemade noodles with cheese and bacon', g, round(g * 2.3), 'prilog', 1, 'tjestenina_sir')
KRUH = lambda g=80: C('toast', 'Domaći kruh', 'Homemade bread', g, round(g * 2.6), 'prilog', 1, 'kruh')
NJOKI = lambda g=200: C('mlinci', 'Njoki', 'Gnocchi', g, round(g * 1.6), 'prilog', 1, 'njoki')
LEP = lambda g=120: C('lepinja', 'Lepinja', 'Flatbread', g, round(g * 2.7), 'prilog', 0, 'lepinja')
LUK = lambda g=30: C('onion', 'Luk', 'Onion', g, round(g * .4), 'povrce', 0, 'luk')
AJV = lambda g=40: C('ajvar', 'Ajvar', 'Ajvar (roasted pepper relish)', g, round(g * 1.1), 'sos', 0, 'ajvar')
VRH = lambda g=40: C('cream', 'Vrhnje', 'Sour cream', g, round(g * 2), 'sos', 0, 'vrhnje')

D = []  # jela
def dish(id, cat, hr, en, desc, desc_en, price, comps, nut, al, prep, pair, hero=None, img=None, mode='plate', tags=None, story=None, sig=0, note=None, ai=0):
    it = {'id': id, 'cat': cat, 'sr': hr, 'en': en, 'desc': desc, 'desc_en': desc_en, 'mode': mode, 'comps': comps, 'price': price,
          'nut': dict(zip(['kcal', 'p', 'c', 'f'], nut)), 'al': al, 'tags': tags or [], 'prep': prep, 'pair': pair,
          'hero': hero or comps[0]['i']}
    if img: it['img'] = img
    if ai: it['ai'] = 1
    if story: it['story'], it['story_en'] = story
    if sig: it['sig'] = 1
    if note: it['note'], it['note_en'] = note
    D.append(it)

W_GRAS = 'd:Graševina (Belje) 0,75'
W_GRAS_L = 'd:Graševina (Belje) 1 l'
W_FRANK = 'd:Frankovka (Belje) 1 l'
W_MERLOT = 'd:Merlot (Belje) 0,75'
W_CAB = 'd:Cabernet sauvignon (Kalazić) 0,75'
B_OS = 'd:Osječko 0,5'
B_OS_T = 'd:Osječko tamno 0,5'
R_DUNJA = 'd:Zlatna dunja 0,03'
R_RAK = 'd:Rakija 0,03'
R_VILJ = 'd:Viljamovka 0,03'
COLA = 'd:Coca-Cola 0,25'
VODA = 'd:Prirodna voda 0,75'

# --- Predjela
dish('cips-saran', 'predjela', 'Čips od šarana', 'Carp crisps', 'tartar', 'tartar sauce', 7.00,
     [C('fries', 'Hrskave trakice šarana', 'Crispy carp strips', 180, 470, 'riba', i='cips_saran'), TART(50)],
     [700, 32, 22, 52], ['riba', 'gluten', 'jaja'], 12, [B_OS, W_GRAS], tags=['deljenje'],
     story=('Šaran narezan na tanke trakice i ispržen dok ne zahrska. Baranjska grickalica uz hladno pivo.', 'Carp cut into thin strips and fried until crisp. A Baranja snack for a cold beer.'))
dish('sir', 'predjela', 'Sir (100 g)', 'Cheese (100 g)', '', '', 3.00,
     [C('gouda', 'Sir', 'Cheese', 100, 350, 'sir', i='sir')], [350, 25, 1, 28], ['mleko'], 3, [W_GRAS, R_RAK], tags=['vege'])
dish('kulen', 'predjela', 'Kulen (100 g)', 'Kulen (100 g)', '', '', 7.00,
     [C('kulen', 'Domaći kulen', 'Homemade kulen (spicy paprika sausage)', 100, 450, 'meso', i='kulen')], [450, 27, 2, 37], [], 3, [R_RAK, W_FRANK],
     img=['kulen'], tags=['ljuto'], story=('Slavonski kulen: svinjetina, ljuta paprika i češnjak, sušen na domaći način.', 'Slavonian kulen: pork, hot paprika and garlic, cured the traditional way.'))
dish('pasteta-saran', 'predjela', 'Pašteta od šarana', 'Carp pâté', 'lepinja', 'flatbread', 7.00,
     [C('mush_sauce', 'Pašteta od šarana', 'Carp pâté', 100, 230, 'riba', i='pasteta'), LEP(100)], [500, 22, 56, 20], ['riba', 'gluten', 'mleko'], 5, [W_GRAS, B_OS],
     story=('Kućna pašteta od dimljenog šarana, za mazanje na toplu lepinju.', 'House-made smoked carp pâté to spread on warm flatbread.'))
# --- Juhe
dish('dnevna-juha', 'juhe', 'Dnevna juha', 'Soup of the day', 'pitajte konobara što se danas kuha', 'ask your waiter what’s cooking today', 3.50,
     [C('soup', 'Juha dana', 'Soup of the day', 300, 150, 'povrce', i='juha')], [150, 7, 16, 6], ['celer', 'gluten'], 5, [VODA])
# --- Vegetarijanski meni
dish('povrtni-rizoto', 'vege', 'Povrtni rižoto', 'Vegetable risotto', 'tikvice, paprika, rajčice, gljive, luk', 'courgette, peppers, tomatoes, mushrooms, onion', 8.00,
     [C('risotto', 'Rižoto', 'Risotto rice', 220, 300, 'prilog', i='rizoto'), C('zucchini', 'Tikvice', 'Courgette', 50, 9, 'povrce'), C('pepper', 'Paprika', 'Peppers', 40, 12, 'povrce'),
      C('cherry', 'Rajčice', 'Tomatoes', 40, 8, 'povrce'), C('mushroom', 'Gljive', 'Mushrooms', 40, 9, 'povrce'), LUK(20)],
     [350, 9, 64, 6], ['mleko'], 18, [W_GRAS], hero='rizoto', tags=['vege'])
dish('pohani-sir', 'vege', 'Pohani sir', 'Breaded cheese', 'steakhouse fries, tartar', 'steakhouse fries, tartar sauce', 10.00,
     [C('mozz_fried', 'Pohani sir', 'Breaded cheese', 180, 590, 'sir', i='pohani_sir'), C('fries', 'Steakhouse fries', 'Steakhouse fries', 180, 560, 'prilog', 1, 'steak_fries'), TART()],
     [1330, 42, 98, 86], ['mleko', 'gluten', 'jaja'], 12, [COLA, B_OS], tags=['vege'])
# --- Mesna jela
dish('becki-svinjetina', 'mesna', 'Bečki odrezak (svinjetina)', 'Wiener schnitzel (pork)', 'pekarski krumpir', 'roast potatoes', 10.00,
     [C('breading', 'Pohani svinjski odrezak', 'Breaded pork escalope', 220, 560, 'meso', i='becki'), C('lemon', 'Limun', 'Lemon', 15, 4, 'voce'), PEK()],
     [820, 46, 70, 38], ['gluten', 'jaja'], 15, [B_OS, W_GRAS])
dish('becki-piletina', 'mesna', 'Bečki odrezak (piletina)', 'Wiener schnitzel (chicken)', 'pekarski krumpir', 'roast potatoes', 10.00,
     [C('chicken_panko', 'Pohani pileći odrezak', 'Breaded chicken escalope', 220, 500, 'meso', i='becki_pile'), C('lemon', 'Limun', 'Lemon', 15, 4, 'voce'), PEK()],
     [760, 50, 68, 30], ['gluten', 'jaja'], 15, [B_OS, W_GRAS])
dish('zagrebacki', 'mesna', 'Zagrebački odrezak (svinjetina)', 'Zagreb-style schnitzel (pork)', 'šunka, sir, pekarski krumpir', 'ham, cheese, roast potatoes', 12.00,
     [C('breading', 'Pohani svinjski odrezak', 'Breaded pork escalope', 220, 560, 'meso', i='zagrebacki'), C('ham', 'Šunka', 'Ham', 40, 60, 'meso'), C('kackavalj', 'Sir', 'Cheese', 40, 140, 'sir'), PEK()],
     [1020, 60, 70, 52], ['gluten', 'jaja', 'mleko'], 18, [B_OS, W_GRAS])
dish('baranjski-odrezak', 'mesna', 'Baranjski odrezak', 'Baranja-style schnitzel', 'kulen, sir, pekarski krumpir', 'kulen, cheese, roast potatoes', 13.00,
     [C('breading', 'Pohani svinjski odrezak', 'Breaded pork escalope', 220, 560, 'meso', i='baranjski'), C('kulen', 'Kulen', 'Kulen', 40, 180, 'meso'), C('kackavalj', 'Sir', 'Cheese', 40, 140, 'sir'), PEK()],
     [1140, 62, 70, 64], ['gluten', 'jaja', 'mleko'], 18, [B_OS, W_FRANK], tags=['ljuto'],
     story=('Zagrebački odrezak na baranjski: umjesto šunke unutra je ljuti domaći kulen.', 'A Zagreb schnitzel, Baranja style: spicy homemade kulen instead of ham.'))
# --- Jela s roštilja
dish('mijesano-meso', 'rostilj', 'Miješano meso', 'Mixed grill', 'ćevapi, pljeskavica, slanina, piletina, svinjetina, pekarski krumpir, luk, ajvar',
     'ćevapi, burger patty, bacon, chicken, pork, roast potatoes, onion, ajvar', 12.00,
     [C('cevapi', 'Ćevapi', 'Ćevapi', 100, 280, 'meso'), C('patty', 'Pljeskavica', 'Burger patty', 100, 260, 'meso'), C('bacon', 'Slanina', 'Bacon', 40, 180, 'meso'),
      C('chicken', 'Piletina', 'Chicken', 100, 165, 'meso'), C('pork', 'Svinjetina', 'Pork', 100, 240, 'meso'), PEK(), LUK(), AJV()],
     [1450, 92, 50, 96], [], 20, [B_OS, W_FRANK], hero='cevapi')
dish('punjena-vjesalica', 'rostilj', 'Punjena vješalica', 'Stuffed pork loin', 'pekarski krumpir, luk, ajvar', 'roast potatoes, onion, ajvar', 13.00,
     [C('pork', 'Punjena vješalica (sir i šunka)', 'Pork loin stuffed with cheese and ham', 280, 620, 'meso', i='vjesalica'), PEK(), LUK(), AJV()],
     [960, 62, 52, 54], ['mleko'], 20, [B_OS, W_FRANK])
dish('cevapi-lepinja', 'rostilj', 'Ćevapi u lepinji', 'Ćevapi in flatbread', 'luk, vrhnje', 'onion, sour cream', 9.00,
     [C('cevapi', 'Ćevapi', 'Ćevapi', 250, 700, 'meso'), LEP(), LUK(), VRH()],
     [1110, 54, 76, 62], ['gluten', 'mleko'], 15, [B_OS, COLA])
dish('gurmanska-pljeskavica', 'rostilj', 'Gurmanska pljeskavica', 'Gourmet burger patty', 'pekarski krumpir, luk, vrhnje', 'roast potatoes, onion, sour cream', 11.00,
     [C('patty', 'Gurmanska pljeskavica (sir, slanina, ljuta papričica)', 'Gourmet patty (cheese, bacon, chilli)', 250, 720, 'meso', i='gurmanska'), PEK(), LUK(), VRH()],
     [1110, 58, 52, 74], ['mleko'], 18, [B_OS, W_FRANK], tags=['ljuto'])
dish('pileci-citadela', 'rostilj', 'Pileći odrezak »Citadela«', 'Chicken steak “Citadela”', 'šunka, sir, pekarski krumpir, vrhnje', 'ham, cheese, roast potatoes, sour cream', 12.00,
     [C('chicken', 'Pileći odrezak sa žara', 'Grilled chicken breast', 220, 360, 'meso', i='pileci_cit'), C('ham', 'Šunka', 'Ham', 40, 60, 'meso'), C('kackavalj', 'Sir', 'Cheese', 40, 140, 'sir'), PEK(), VRH()],
     [900, 70, 48, 40], ['mleko'], 18, [W_GRAS, COLA])
dish('mesna-plata', 'rostilj', 'Mesna plata »Citadela« za 2 osobe', 'Meat platter “Citadela” for two',
     'ćevapi, gurmanska pljeskavica, slanina, piletina, svinjetina, pileći odrezak Citadela, pekarski krumpir, riža s povrćem, luk, ajvar',
     'ćevapi, gourmet patty, bacon, chicken, pork, chicken steak Citadela, roast potatoes, rice with vegetables, onion, ajvar', 29.00,
     [C('cevapi', 'Ćevapi', 'Ćevapi', 150, 420, 'meso'), C('patty', 'Gurmanska pljeskavica', 'Gourmet patty', 150, 430, 'meso'), C('bacon', 'Slanina', 'Bacon', 60, 270, 'meso'),
      C('chicken', 'Piletina', 'Chicken', 150, 250, 'meso'), C('pork', 'Svinjetina', 'Pork', 150, 360, 'meso'), C('chicken_roll', 'Pileći odrezak Citadela', 'Chicken steak Citadela', 180, 360, 'meso'),
      PEK(300), C('rice', 'Riža s povrćem', 'Rice with vegetables', 200, 260, 'prilog', 1, 'riza'), LUK(50), AJV(60)],
     [3080, 190, 120, 196], ['mleko'], 30, [B_OS, W_FRANK], mode='board', hero='cevapi', tags=['deljenje'], sig=1,
     story=('Sve s našeg roštilja na jednoj dasci, za dvoje gladnih.', 'Everything from our grill on one board, for two hungry guests.'))
# --- Jela od podolca
POD_S = ('Podolac je stara autohtona pasmina sivog goveda s pašnjaka uz Kopački rit.', 'Podolac is an old native breed of grey cattle grazing beside Kopački Rit.')
dish('perklet-podolac', 'podolac', 'Perklet od podolca', 'Podolac beef perkelt', 'domaća tjestenina sa sirom i slaninom', 'homemade noodles with cheese and bacon', 13.00,
     [C('soup_dark', 'Perklet od podolca', 'Podolac beef stew', 300, 420, 'meso', i='perklet'), TJ_SIR()],
     [930, 52, 60, 50], ['gluten', 'jaja', 'mleko'], 10, [W_FRANK, W_CAB], tags=['ljuto'], sig=1, story=POD_S, img=['ai-perklet-podolac'], ai=1)
dish('odresci-podolac', 'podolac', 'Odresci u umaku od vina i suhih šljiva', 'Podolac steaks in wine and prune sauce', 'njoki', 'gnocchi', 12.00,
     [C('steak', 'Odresci od podolca', 'Podolac beef steaks', 200, 400, 'meso', i='odresci'), C('bbq', 'Umak od crnog vina i suhih šljiva', 'Red wine and prune sauce', 80, 120, 'sos', i='umak_sljive'), NJOKI()],
     [840, 48, 82, 32], ['gluten', 'jaja', 'sumpor'], 20, [W_FRANK, W_MERLOT], story=POD_S, img=['ai-odresci-podolac'], ai=1)
dish('pecenje-podolac', 'podolac', 'Pečenje od podolca', 'Roast Podolac beef', 'pekarski krumpir s povrćem', 'roast potatoes with vegetables', 12.00,
     [C('steak', 'Pečenje od podolca', 'Roast Podolac beef', 220, 430, 'meso', i='pecenje'), C('potato_sp', 'Pekarski krumpir s povrćem', 'Roast potatoes with vegetables', 250, 300, 'prilog', 1, 'pek_povrce'),
      C('carrot', 'Mrkva', 'Carrot', 40, 16, 'povrce')], [750, 50, 52, 34], ['celer'], 15, [W_CAB, W_FRANK], story=POD_S)
# --- Specijaliteti kuće
FIS_S = ('Kuha se u kotliću na otvorenoj vatri, po tajnom receptu obitelji Lazar koji se prenosi s koljena na koljeno.',
         'Cooked in a cauldron over an open fire, to the Lazar family’s secret recipe, handed down through generations.')
dish('fis-paprikas', 'specijaliteti', 'Fiš paprikaš', 'Fiš paprikaš (fish stew)', 'domaća tjestenina, kruh', 'homemade noodles, bread', 12.00,
     [C('pelat', 'Fiš paprikaš (šaran, som, štuka)', 'Paprika fish stew (carp, catfish, pike)', 400, 420, 'riba', i='fis'), C('feferoni', 'Ljuta paprika', 'Hot pepper', 10, 3, 'povrce'), TJEST(), KRUH()],
     [930, 42, 112, 30], ['riba', 'gluten', 'jaja'], 12, [W_GRAS, W_GRAS_L], img=['fis-paprikas', 'kotlici'], tags=['ljuto'], sig=1, story=FIS_S)
dish('fis-bez-glave', 'specijaliteti', 'Fiš paprikaš bez glave i repa', 'Fiš paprikaš, no heads or tails', 'domaća tjestenina, kruh', 'homemade noodles, bread', 13.00,
     [C('pelat', 'Fiš paprikaš, samo fileti', 'Paprika fish stew, fillets only', 400, 420, 'riba', i='fis_file'), C('feferoni', 'Ljuta paprika', 'Hot pepper', 10, 3, 'povrce'), TJEST(), KRUH()],
     [930, 44, 112, 30], ['riba', 'gluten', 'jaja'], 12, [W_GRAS, W_GRAS_L], img=['kotlici-2', 'fis-paprikas'], tags=['ljuto'],
     story=('Isti fiš, samo bez glave i repa: u kotliću su samo komadi ribe, bez traženja kostiju.', 'The same fiš without heads or tails: only pieces of fish in the pot, no bones to hunt for.'))
dish('srnetina', 'specijaliteti', 'Srnetina u umaku od borovnice', 'Venison in blueberry sauce', 'njoki', 'gnocchi', 13.00,
     [C('steak', 'Srnetina', 'Venison', 200, 300, 'meso', i='srnetina'), C('forest_top', 'Umak od borovnice', 'Blueberry sauce', 80, 110, 'sos', i='umak_borovnica'), NJOKI()],
     [740, 50, 88, 16], ['gluten', 'jaja', 'sumpor'], 20, [W_CAB, W_MERLOT],
     story=('Divljač iz baranjskih šuma u slatko-kiselom umaku od borovnice.', 'Game from the Baranja forests in a sweet-and-sour blueberry sauce.'))
dish('saran-rasljama', 'specijaliteti', 'Šaran u rašljama (po osobi)', 'Carp on forked sticks (per person)', 'krumpir salata, pekarski krumpir · pripremamo za najmanje 2 osobe',
     'potato salad, roast potatoes · prepared for at least 2 people', 15.00,
     [C('trout', 'Šaran pečen u rašljama uz žar', 'Carp roasted on forked sticks by the embers', 350, 560, 'riba', i='saran'), C('pepper_sauce', 'Paprika i začini', 'Paprika and spices', 10, 30, 'sos', i='paprika_zacin'), KSAL(), PEK()],
     [1020, 64, 66, 52], ['riba'], 45, [W_GRAS, R_DUNJA], img=['saran-rasljama', 'saran-rasljama-2', 'saran-rasljama-3'], sig=1,
     note=('Pripremamo za najmanje 2 osobe · najavite se', 'For at least 2 people · please book ahead'),
     story=('Šaran razapet na drvenim rašljama peče se polako uz žar, kako se radi u Baranji stoljećima.', 'Carp spread on wooden forks roasts slowly beside the embers, as Baranja has done for centuries.'))
dish('saran-krusna-pec', 'specijaliteti', 'Šaran na baranjski iz krušne peći (po osobi)', 'Baranja-style carp from the bread oven (per person)', 'krumpir · minimalno za 2 osobe',
     'potatoes · minimum 2 people', 15.00,
     [C('trout', 'Šaran iz krušne peći', 'Carp baked in the bread oven', 350, 560, 'riba', i='saran_pec'), C('potato_sp', 'Krumpir pečen ispod šarana', 'Potatoes baked under the carp', 250, 320, 'prilog', 0, 'krumpir_pec'),
      C('onion', 'Luk', 'Onion', 40, 16, 'povrce'), C('pepper', 'Paprika', 'Peppers', 40, 12, 'povrce')],
     [910, 62, 64, 42], ['riba'], 50, [W_GRAS, R_DUNJA], img=['saran-krusna-pec'],
     note=('Minimalno za 2 osobe · najavite se', 'Minimum 2 people · please book ahead'),
     story=('Šaran zasječen, posut paprikom i pečen u krušnoj peći na krumpiru, luku i paprici.', 'Scored carp dusted with paprika and baked in the bread oven over potatoes, onion and peppers.'))
dish('perkelt-som', 'specijaliteti', 'Perkelt od dunavskog soma', 'Danube catfish perkelt', 'domaća tjestenina sa sirom i slaninom', 'homemade noodles with cheese and bacon', 12.50,
     [C('soup_dark', 'Perkelt od soma', 'Catfish stew', 300, 330, 'riba', i='perkelt_som'), TJ_SIR()],
     [840, 46, 60, 42], ['riba', 'gluten', 'jaja', 'mleko'], 12, [W_GRAS, W_GRAS_L], tags=['ljuto'], img=['ai-perkelt-som'], ai=1)
dish('cobanac', 'specijaliteti', 'Čobanac', 'Čobanac (shepherd’s stew)', 'domaća tjestenina, kruh', 'homemade noodles, bread', 10.50,
     [C('soup_dark', 'Čobanac (više vrsta mesa)', 'Shepherd’s stew of several meats', 400, 460, 'meso', i='cobanac'), TJEST(), KRUH()],
     [970, 46, 112, 36], ['gluten', 'jaja', 'celer'], 10, [W_FRANK, B_OS_T], tags=['ljuto'],
     story=('Gusti slavonski gulaš od više vrsta mesa i puno paprike, kuha se satima.', 'A thick Slavonian stew of several meats and plenty of paprika, simmered for hours.'))
dish('teletina-peka', 'specijaliteti', 'Teletina ispod peke (porcija)', 'Veal under the bell (portion)', 'krumpir, povrće · pripremamo za najmanje 5 osoba, naručiti dan ranije',
     'potatoes, vegetables · for at least 5 people, order a day ahead', 14.00,
     [C('ribs', 'Teletina ispod peke', 'Veal roasted under the bell', 300, 540, 'meso', i='teletina'), C('potato_sp', 'Krumpir ispod peke', 'Potatoes from under the bell', 250, 330, 'prilog', 0, 'krumpir_peka'),
      C('carrot', 'Mrkva', 'Carrot', 40, 16, 'povrce'), C('onion', 'Luk', 'Onion', 40, 16, 'povrce')],
     [900, 66, 60, 42], [], 120, [W_CAB, W_FRANK],
     note=('Za najmanje 5 osoba · naručiti dan ranije', 'For at least 5 people · order a day ahead'))
dish('zablji-kraci', 'specijaliteti', 'Žablji kraci', 'Frog legs', 'krumpir salata, pekarski krumpir, tartar umak', 'potato salad, roast potatoes, tartar sauce', 13.00,
     [C('chicken_panko', 'Pohani žablji kraci', 'Breaded frog legs', 250, 450, 'meso', i='zablji'), C('lemon', 'Limun', 'Lemon', 15, 4, 'voce'), KSAL(), PEK(), TART()],
     [1100, 52, 92, 56], ['gluten', 'jaja'], 15, [W_GRAS, B_OS], img=['zablji-kraci'],
     story=('Specijalitet iz Kopačkog rita: nježni žablji kraci, pohani i prženi.', 'A Kopački Rit speciality: tender frog legs, breaded and fried.'))
# --- Jela od riječne ribe
dish('saran-po-zelji', 'riba', 'Šaran pripremljen po želji gosta', 'Carp, cooked as you like', 'pohan ili pržen · krumpir salata, pekarski krumpir', 'breaded or fried · potato salad, roast potatoes', 11.00,
     [C('zander', 'Šaran, pohan ili pržen', 'Carp, breaded or fried', 280, 530, 'riba', i='saran_file'), KSAL(), PEK()], [1030, 52, 76, 52], ['riba', 'gluten', 'jaja'], 15, [W_GRAS, B_OS])
dish('som-po-zelji', 'riba', 'Som pripremljen po želji gosta', 'Catfish, cooked as you like', 'pohan ili pržen · krumpir salata, pekarski krumpir', 'breaded or fried · potato salad, roast potatoes', 13.00,
     [C('zander', 'Som, pohan ili pržen', 'Catfish, breaded or fried', 280, 510, 'riba', i='som_file'), KSAL(), PEK()], [1010, 54, 76, 50], ['riba', 'gluten', 'jaja'], 15, [W_GRAS, B_OS])
dish('smud-po-zelji', 'riba', 'Smuđ pripremljen po želji gosta', 'Pike-perch, cooked as you like', 'pohan ili na žaru · krumpir salata, pekarski krumpir', 'breaded or grilled · potato salad, roast potatoes', 13.00,
     [C('zander', 'Smuđ, pohan ili na žaru', 'Pike-perch, breaded or grilled', 260, 340, 'riba', i='smud_file'), KSAL(), PEK()], [840, 58, 70, 30], ['riba'], 15, [W_GRAS, 'd:Chardonnay (Kalazić) 0,75'])
dish('smud-porcijas', 'riba', 'Smuđ porcijaš (žar ili pržen)', 'Whole pike-perch (grilled or fried)', 'krumpir salata, pekarski krumpir', 'potato salad, roast potatoes', 16.00,
     [C('trout', 'Cijeli smuđ', 'Whole pike-perch', 400, 360, 'riba', i='smud_cijeli'), C('lemon', 'Limun', 'Lemon', 15, 4, 'voce'), KSAL(), PEK()], [870, 70, 66, 30], ['riba'], 25, ['d:Chardonnay (Kalazić) 0,75', W_GRAS])
dish('smud-orly', 'riba', 'Smuđ Orly', 'Pike-perch Orly', 'krumpir salata, pekarski krumpir, tartar', 'potato salad, roast potatoes, tartar sauce', 13.00,
     [C('chicken_panko', 'Smuđ u pivskom tijestu', 'Pike-perch in beer batter', 260, 520, 'riba', i='orly'), KSAL(), PEK(), TART()], [1200, 54, 98, 62], ['riba', 'gluten', 'jaja'], 15, [B_OS, W_GRAS])
dish('keciga', 'riba', 'Kečiga 1 kg', 'Sterlet, 1 kg', 'krumpir salata, pekarski krumpir', 'potato salad, roast potatoes', 36.00,
     [C('trout', 'Kečiga na žaru (1 kg, za dvoje)', 'Grilled sterlet (1 kg, for two)', 700, 800, 'riba', i='keciga'), C('lemon', 'Limun', 'Lemon', 20, 5, 'voce'), KSAL(300), PEK(300)],
     [1500, 110, 126, 60], ['riba'], 30, ['d:Chardonnay (Kalazić) 0,75', 'd:Traminac (Kalazić) 0,75'], tags=['deljenje'],
     story=('Dunavska kečiga na žaru, riba koja se rijetko nađe na jelovniku.', 'Grilled Danube sterlet, a fish you rarely find on a menu.'))
dish('perkelt-riba', 'riba', 'Perkelt od miješane ribe', 'Mixed fish perkelt', 'domaća tjestenina sa sirom i slaninom', 'homemade noodles with cheese and bacon', 12.00,
     [C('soup_dark', 'Perkelt od miješane ribe', 'Mixed fish stew', 300, 320, 'riba', i='perkelt_riba'), TJ_SIR()], [830, 44, 60, 42], ['riba', 'gluten', 'jaja', 'mleko'], 12, [W_GRAS, W_GRAS_L], img=['ai-perkelt-riba'], ai=1)
dish('riblja-plata', 'riba', 'Riblja plata »Citadela« za 2 osobe', 'Fish platter “Citadela” for two',
     'smuđ, som, šaran, Orly, čips od šarana, žablji kraci · krumpir salata, pekarski krumpir, tartar umak',
     'pike-perch, catfish, carp, Orly, carp crisps, frog legs · potato salad, roast potatoes, tartar sauce', 32.00,
     [C('zander', 'Smuđ', 'Pike-perch', 150, 200, 'riba', i='pl_smud'), C('zander', 'Som', 'Catfish', 150, 270, 'riba', i='pl_som'), C('trout', 'Šaran', 'Carp', 150, 280, 'riba', i='pl_saran'),
      C('chicken_panko', 'Smuđ Orly', 'Pike-perch Orly', 120, 240, 'riba', i='pl_orly'), C('fries', 'Čips od šarana', 'Carp crisps', 100, 260, 'riba', i='pl_cips'),
      C('chicken_panko', 'Žablji kraci', 'Frog legs', 120, 220, 'meso', i='pl_zablji'), KSAL(300), PEK(300), TART(60)],
     [2420, 150, 150, 130], ['riba', 'gluten', 'jaja'], 30, [W_GRAS, 'd:Graševina (Kalazić) 0,75'], mode='board', hero='pl_saran', tags=['deljenje'], sig=1,
     story=('Sva riba iz Dunava i Drave koju pripremamo, na jednoj dasci za dvoje.', 'All the Danube and Drava fish we cook, on one board for two.'))
# --- Salate
for id_, hr, en, pr, comps, nut, al in [
    ('mijesana-salata', 'Miješana salata', 'Mixed salad', 3.50, [C('lettuce', 'Zelena salata', 'Lettuce', 60, 9, 'povrce'), C('tomato', 'Rajčica', 'Tomato', 60, 11, 'povrce'), C('cucumber', 'Krastavac', 'Cucumber', 50, 8, 'povrce'), C('cabbage', 'Kupus', 'Cabbage', 50, 13, 'povrce')], [70, 3, 10, 2], []),
    ('rajcica-salata', 'Rajčica / kupus / zelena salata', 'Tomato / cabbage / green salad', 3.50, [C('tomato', 'Rajčica, kupus ili zelena salata', 'Tomato, cabbage or lettuce', 200, 40, 'povrce')], [50, 2, 8, 1], []),
    ('krastavci-vrhnje', 'Krastavci s vrhnjem', 'Cucumbers with sour cream', 3.50, [C('cucumber', 'Krastavci', 'Cucumbers', 180, 27, 'povrce'), C('cream', 'Vrhnje', 'Sour cream', 50, 100, 'sos'), C('garlic', 'Češnjak', 'Garlic', 5, 7, 'povrce')], [140, 3, 8, 10], ['mleko']),
    ('sopska', 'Šopska salata', 'Shopska salad', 5.00, [C('tomato', 'Rajčica', 'Tomato', 100, 18, 'povrce'), C('cucumber', 'Krastavac', 'Cucumber', 80, 12, 'povrce'), C('pepper', 'Paprika', 'Peppers', 50, 15, 'povrce'), C('onion', 'Luk', 'Onion', 20, 8, 'povrce'), C('feta', 'Sir', 'White cheese', 60, 160, 'sir')], [220, 11, 14, 14], ['mleko'])]:
    dish(id_, 'salate', hr, en, '', '', pr, comps, nut, al, 5, [], tags=['vege'] + (['posno'] if not al else []))
# --- Deserti
dish('palacinke-cokolada', 'deserti', 'Palačinke s čokoladom', 'Crêpes with chocolate', '', '', 4.00,
     [C('crepe', 'Palačinke', 'Crêpes', 160, 340, 'slatko'), C('choc_top', 'Čokolada', 'Chocolate', 50, 270, 'slatko')], [610, 13, 82, 26], ['gluten', 'jaja', 'mleko'], 8, ['d:Kava s mlijekom'], tags=['vege'])
dish('palacinke-fantazija', 'deserti', 'Palačinke »Fantazija«', 'Crêpes “Fantazija”', 'pitajte konobara za današnji nadjev', 'ask your waiter about today’s filling', 4.00,
     [C('crepe', 'Palačinke', 'Crêpes', 160, 340, 'slatko'), C('nutella', 'Čokoladni krem', 'Chocolate cream', 40, 220, 'slatko'), C('walnut', 'Orasi', 'Walnuts', 20, 130, 'slatko'), C('whip', 'Šlag', 'Whipped cream', 30, 100, 'slatko')],
     [790, 16, 88, 42], ['gluten', 'jaja', 'mleko', 'orasasti'], 8, ['d:Cappuccino'], tags=['vege'])
dish('lava-cake', 'deserti', 'Lava cake', 'Lava cake', 'čokoladni kolač s tekućom sredinom', 'chocolate cake with a molten centre', 5.00,
     [C('choc_cream', 'Lava cake', 'Lava cake', 120, 440, 'slatko', i='lava'), C('ice_cream', 'Kuglica sladoleda', 'Scoop of ice cream', 50, 100, 'slatko', 1)], [540, 8, 58, 30], ['gluten', 'jaja', 'mleko'], 10, ['d:Kava'], tags=['vege'])
dish('cheesecake', 'deserti', 'Cheesecake', 'Cheesecake', '', '', 5.00,
     [C('biscuit_base', 'Podloga od keksa', 'Biscuit base', 40, 190, 'slatko'), C('vanilla_cream', 'Krem od sira', 'Cream cheese filling', 90, 290, 'slatko'), C('forest_top', 'Šumsko voće', 'Forest fruits', 40, 50, 'slatko')],
     [530, 8, 46, 34], ['gluten', 'jaja', 'mleko'], 3, ['d:Kava'], tags=['vege'])
dish('pita-jabuka', 'deserti', 'Pita od jabuka', 'Apple pie', '', '', 5.00,
     [C('sponge', 'Tijesto', 'Pastry', 70, 280, 'slatko', i='tijesto'), C('fruit_fill', 'Jabuke s cimetom', 'Apples with cinnamon', 90, 90, 'voce', i='jabuke')], [370, 4, 58, 13], ['gluten', 'jaja'], 3, ['d:Čaj'], tags=['vege'])
# --- Prilozi
for id_, hr, en, pr, a, g, kc, grp, al, tg in [
    ('p-ajvar', 'Ajvar', 'Ajvar', 1.50, 'ajvar', 50, 55, 'sos', [], ['posno']), ('p-ketchup', 'Ketchup', 'Ketchup', 1.00, 'ketchup', 40, 45, 'sos', [], ['posno']),
    ('p-tartar', 'Tartar', 'Tartar sauce', 2.00, 'mayo', 50, 230, 'sos', ['jaja'], ['vege']), ('p-lepinja', 'Lepinja', 'Flatbread', 1.00, 'lepinja', 120, 320, 'prilog', ['gluten'], ['posno']),
    ('p-fries', 'SteakHouse fries', 'SteakHouse fries', 1.50, 'fries', 180, 560, 'prilog', [], ['posno']), ('p-pek', 'Pekarski krumpir', 'Roast potatoes', 1.50, 'potato_sp', 200, 260, 'prilog', [], ['posno']),
    ('p-povrce', 'Povrće sa žara', 'Grilled vegetables', 5.00, 'veg_grill', 250, 120, 'povrce', [], ['posno'])]:
    dish(id_, 'prilozi', hr, en, '', '', pr, [C(a, hr, en, g, kc, grp, i=id_.replace('-', '_'))], [kc, 3, 20, 5], al, 5, [], tags=tg)

# ------------------------------------------------------------------ pića
DR = []
def drink(cat, hr, en, price, **k):
    d = {'cat': cat, 'sr': hr, 'en': en, 'price': price, 'note': k.pop('note', ''), 'split': k.pop('split', 0), 'str': k.pop('str', 0), 'kcal': k.pop('kcal', 0)}
    d.update(k); DR.append(d)
packs = {d['pack']: (d['pw'], d['ph']) for d in UC['drinks'] if d.get('pack')}
def pk(name): w, h = packs[name]; return {'pack': name, 'pw': w, 'ph': h}

T_COF = ('Pijte je dok je topla, u prvih par minuta.', 'Drink it while it’s hot, in the first few minutes.')
drink('topli', 'Kava', 'Coffee', 2.00, note='šalica', glass='espresso', layers=[['espresso', 28], ['crema', 5]], kcal=1, tip=['Promiješajte prije prvog gutljaja: najjači okus skupi se na dnu.', 'Stir before the first sip: the strongest flavour settles at the bottom.'], tipb=1)
drink('topli', 'Kava s mlijekom', 'Coffee with milk', 2.00, note='mlijeko ili šlag', glass='espresso', layers=[['espresso', 28], ['foam', 18]], kcal=10, tip=list(T_COF), tipb=1)
drink('topli', 'Cappuccino', 'Cappuccino', 2.00, glass='cup', layers=[['espresso', 30], ['milk', 80], ['foam', 60]], split=1, kcal=65, tip=['Pijte ga u prvih par minuta, dok je pjena topla i gusta.', 'Drink it in the first few minutes, while the foam is warm and thick.'], tipb=1)
drink('topli', 'Čaj', 'Tea', 2.00, glass='teacup', layers=[['tea', 200]], kcal=2, tip=['Ostavite čaj 3 do 5 minuta, pa izvadite vrećicu da ne bude gorak.', 'Steep for 3 to 5 minutes, then take the bag out so it doesn’t turn bitter.'], tipb=1)
for n, p, kc in [('coca-cola', 'Coca-Cola', 105), ('fanta', 'Fanta', 80), ('sprite', 'Sprite', 70), ('schweppes', 'Schweppes', 90)]:
    drink('sokovi', f'{p} 0,25', f'{p} 0.25', 2.50, size='0,25 l', kcal=kc, **pk(n))
drink('sokovi', 'Cockta 0,25', 'Cockta 0.25', 2.50, size='0,25 l', kcal=90, **pk('cockta'))
drink('sokovi', 'Orangina 0,25', 'Orangina 0.25', 2.50, size='0,25 l', glass='highball', layers=[['oj', 230]], kcal=100)
drink('sokovi', 'Cedevita 0,2', 'Cedevita 0.2', 2.00, size='0,2 l', glass='highball', layers=[['cedevita', 200]], kcal=70)
drink('sokovi', 'Prirodni sok 0,2', 'Fruit juice 0.2', 2.50, size='0,2 l', glass='highball', layers=[['orange', 200]], kcal=90)
drink('sokovi', 'Ledeni čaj 0,2', 'Iced tea 0.2', 2.60, size='0,2 l', glass='highball', layers=[['icetea', 200]], kcal=60)
drink('vode', 'Mineralna voda 1 l', 'Sparkling water 1 l', 3.00, size='1 l', glass='jug', layers=[['soda', 300]], kcal=0)
drink('vode', 'Mineralna voda 0,25', 'Sparkling water 0.25', 2.00, size='0,25 l', glass='highball', layers=[['soda', 230]], kcal=0)
drink('vode', 'Prirodna voda 0,75', 'Still water 0.75', 3.00, size='0,75 l', glass='jug', layers=[['water', 300]], kcal=0)
OS = ('Osječko, pivo iz Osijeka od 1664.: svijetli lager, svjež i pitak.', 'Osječko, brewed in Osijek since 1664: a crisp, easy-drinking pale lager.')
drink('piva', 'Osječko 0,5', 'Osječko 0.5', 2.50, size='0,5 l', glass='krigla', layers=[['beer', 450], ['beer_foam', 50]], gk=1, str=1, abv=5, kcal=210, opis=list(OS), tip=['Najbolje na 4 do 6 °C, uz fiš ili roštilj.', 'Best at 4 to 6 °C, with fiš or the grill.'], tipb=0)
drink('piva', 'Osječko tamno 0,5', 'Osječko dark 0.5', 2.50, size='0,5 l', glass='krigla', layers=[['beer_dark', 450], ['beer_foam_d', 50]], gk=1, str=1, abv=5.5, kcal=230, opis=['Tamno osječko pivo: karamela i prženi slad.', 'Dark Osječko: caramel and roasted malt.'], tip=['Malo toplije od svijetlog, oko 7 °C, uz čobanac.', 'A little warmer than lager, about 7 °C, with čobanac.'], tipb=0)
drink('piva', 'Osječko 0,33', 'Osječko 0.33', 2.50, size='0,33 l', glass='stem', layers=[['beer', 300], ['beer_foam', 30]], gk=.86, str=1, abv=5, kcal=140, opis=list(OS), tip=['Najbolje na 4 do 6 °C.', 'Best at 4 to 6 °C.'], tipb=0)
drink('piva', 'Heineken 0,25', 'Heineken 0.25', 2.50, size='0,25 l', str=1, abv=5, kcal=105, opis=['Nizozemski lager, od 1873.: osvježavajući, blage gorčine.', 'Dutch lager since 1873: refreshing, with a gentle bitterness.'], tip=['Najbolje na 4 do 6 °C.', 'Best at 4 to 6 °C.'], tipb=0, **pk('heineken'))
# vina
WT = ['Najbolje na 8 do 10 °C. Držite čašu za nožicu da se vino ne zagrije.', 'Best at 8 to 10 °C. Hold the glass by the stem so the wine stays cool.']
RT = ['Na 16 do 18 °C, uz meso, divljač i perkelt.', 'At 16 to 18 °C, with meat, game and perkelt.']
for hr, w, pr, kind, opis in [
    ('Graševina', 'Belje', 27.00, 'w', ('Graševina iz Belja, s baranjskih brežuljaka: svježa i pitka, savršena uz fiš.', 'Graševina from Belje on the Baranja hills: fresh and easy, perfect with fiš.')),
    ('Graševina', 'Kutjevo', 27.00, 'w', ('Graševina iz Kutjeva, iz srca Slavonije: voćna i zaokružena.', 'Graševina from Kutjevo in the heart of Slavonia: fruity and rounded.')),
    ('Merlot', 'Belje', 30.00, 'r', ('Merlot iz Belja: mekan, s notama zrele šljive i višnje.', 'Merlot from Belje: soft, with ripe plum and cherry.')),
    ('Chardonnay', 'Gerstmajer', 32.00, 'w', ('Chardonnay obitelji Gerstmajer iz Kutjeva: pun i kremast.', 'Chardonnay by the Gerstmajer family of Kutjevo: full and creamy.')),
    ('Traminac', 'Kalazić', 32.00, 'w', ('Traminac iz baranjske vinarije Kalazić: aromatičan, miris ruže i začina.', 'Traminac from the Kalazić winery in Baranja: aromatic, rose and spice.')),
    ('Graševina', 'Kalazić', 32.00, 'w', ('Graševina iz vinarije Kalazić u Baranji: svježa, s notom zelene jabuke.', 'Graševina from the Kalazić winery in Baranja: fresh, with green apple.')),
    ('Chardonnay', 'Kalazić', 32.00, 'w', ('Chardonnay iz vinarije Kalazić: voćan i zaokružen, uz bijelu ribu.', 'Chardonnay from the Kalazić winery: fruity and rounded, with white fish.')),
    ('Rose', 'Kalazić', 32.00, 'ro', ('Rose iz vinarije Kalazić: lagan, s notama crvenog voća.', 'Rosé from the Kalazić winery: light, with red fruit.')),
    ('Cabernet sauvignon', 'Kalazić', 32.00, 'r', ('Cabernet sauvignon iz vinarije Kalazić: pun i strukturiran, uz divljač.', 'Cabernet Sauvignon from the Kalazić winery: full and structured, with game.'))]:
    col = {'w': 'Bijelo', 'r': 'Crno', 'ro': 'Rose'}[kind]
    drink('vina', f'{hr} ({w}) 0,75', f'{hr} ({w}) 0.75', pr, note=f'{col} · {w}', size='0,75 l', glass='redwine' if kind == 'r' else 'wine', layers=[['wine_' + kind, 125]],
          str=3, abv=13, kcal=100, kper='glass125', opis=list(opis), tip=list(RT if kind == 'r' else WT), tipb=0)
for hr, w, pr, kind in [('Graševina', 'Belje', 11.00, 'w'), ('Graševina', 'Pinkert', 12.00, 'w'), ('Graševina', 'Gerstmajer', 12.00, 'w'), ('Frankovka', 'Belje', 11.00, 'r')]:
    drink('vina-litra', f'{hr} ({w}) 1 l', f'{hr} ({w}) 1 l', pr, note=f'{"Bijelo" if kind == "w" else "Crno"} · {w} · na litru', size='1 l', glass='jug', layers=[['wine_' + kind, 300]],
          str=3, abv=12, kcal=100, kper='glass125', opis=[f'{hr} ({w}) u bokalu od litre, za cijeli stol.', f'{hr} ({w}) in a one-litre jug, for the whole table.'], tip=list(RT if kind == 'r' else WT), tipb=0)
# žestoka
RAK_T = ['Prvo pomirišite, pa pijte polako, gutljaj po gutljaj.', 'Smell it first, then sip slowly.']
for hr, en, pr, lay, gl, opis, extra in [
    ('Stock / Konjak', 'Stock / Brandy', 2.50, 'sp_amber', 'snifter', ('Vinjak: suho voće, vanilija i hrast.', 'Brandy: dried fruit, vanilla and oak.'), {}),
    ('Vodka', 'Vodka', 2.50, 'sp_clear', 'shot', ('Čista i hladna.', 'Clean and cold.'), {}),
    ('Pelinkovac', 'Pelinkovac', 2.50, 'sp_dark', 'cokanj', ('Gorki liker od pelina, za probavu poslije jela.', 'A bitter wormwood liqueur, for digestion after a meal.'), {}),
    ('Rakija', 'Rakija', 2.50, 'sp_clear', 'cokanj', ('Domaća rakija.', 'Homemade rakija.'), {}),
    ('Zlatna dunja', 'Golden quince brandy', 3.00, 'sp_gold', 'cokanj', ('Rakija od dunje: mirisna, slatkasta, s okusom zrele dunje.', 'Quince brandy: fragrant and sweetish, like ripe quince.'), {}),
    ('Kajsija', 'Apricot brandy', 3.00, 'sp_gold', 'cokanj', ('Rakija od marelice: voćna i topla.', 'Apricot brandy: fruity and warming.'), {}),
    ('Gin', 'Gin', 2.50, 'sp_clear', 'shot', ('Gin s notama borovice.', 'Gin with juniper notes.'), {}),
    ('Viljamovka', 'Williams pear brandy', 3.00, 'sp_clear', 'cokanj', ('Rakija od kruške viljamovke: mirisna i sočna, kao zrela kruška.', 'Williams pear brandy: fragrant and juicy, like a ripe pear.'), {}),
    ('Whiskey', 'Whiskey', 3.00, 'sp_amber', 'rocks', ('Viski, čist ili s ledom.', 'Whiskey, neat or on the rocks.'), {}),
    ('Jägermeister', 'Jägermeister', 3.00, 'sp_dark', 'shot', ('Biljni liker od 56 biljaka, najbolji jako hladan.', 'A herbal liqueur of 56 botanicals, best ice cold.'), pk('jagermeister')),
    ('Antique Pelinkovac', 'Antique Pelinkovac', 3.00, 'sp_dark', 'cokanj', ('Stari pelinkovac, gorko-sladak i biljni.', 'Aged pelinkovac, bittersweet and herbal.'), {})]:
    drink('zestoka', f'{hr} 0,03', f'{en} 0.03', pr, size='0,03 l', glass=gl, layers=[[lay, 30]], fill=.4, str=5, abv=40, kcal=70, opis=list(opis), tip=list(RAK_T), tipb=0, **extra)

DCATS = [{'id': 'topli', 'sr': 'Topli napitci', 'en': 'Hot drinks', 'hero': ''}, {'id': 'sokovi', 'sr': 'Sokovi', 'en': 'Soft drinks', 'hero': ''},
         {'id': 'vode', 'sr': 'Mineralna voda', 'en': 'Water', 'hero': ''}, {'id': 'piva', 'sr': 'Pivo', 'en': 'Beer', 'hero': ''},
         {'id': 'vina', 'sr': 'Vinska karta · butelje 0,75 l', 'en': 'Wine list · 0.75 l bottles', 'hero': 'vinski-zid'},
         {'id': 'vina-litra', 'sr': 'Vina na litru', 'en': 'Wine by the litre', 'hero': ''}, {'id': 'zestoka', 'sr': 'Žestoka pića', 'en': 'Spirits', 'hero': ''}]
CATS = [
    ('predjela', 'Predjela', 'Starters', 'kulen'), ('juhe', 'Juhe', 'Soups', ''), ('specijaliteti', 'Specijaliteti kuće', 'House specialities', 'fis-paprikas'),
    ('podolac', 'Jela od podolca', 'Podolac beef', 'perklet-podolac'), ('riba', 'Jela od riječne ribe', 'River fish', 'riblja-plata'),
    ('rostilj', 'Jela s roštilja', 'From the grill', 'mesna-plata'), ('mesna', 'Mesna jela', 'Meat dishes', ''), ('vege', 'Vegetarijanski meni', 'Vegetarian', ''),
    ('salate', 'Salate', 'Salads', ''), ('prilozi', 'Prilozi', 'Sides', ''), ('deserti', 'Deserti', 'Desserts', '')]
CAT_NOTE = {'specijaliteti': ('Neka jela kuhamo samo po narudžbi: najavite se', 'Some dishes are cooked to order only: please book ahead'),
            'podolac': ('Autohtono baranjsko sivo govedo', 'Native Baranja grey cattle')}
cats = [{'id': i, 'sr': s, 'en': e, 'note': CAT_NOTE.get(i, ('', ''))[0], 'note_en': CAT_NOTE.get(i, ('', ''))[1], 'hero': h, 'until': ''} for i, s, e, h in CATS]
GROUPS = [
    {'id': 'specijaliteti', 'sr': 'Specijaliteti kuće', 'en': 'House specialities', 'sec': 'hrana', 'cats': ['specijaliteti'], 'tile': 'f:fis-paprikas'},
    {'id': 'riba', 'sr': 'Riječna riba', 'en': 'River fish', 'sec': 'hrana', 'cats': ['riba'], 'tile': 'f:saran-krusna-pec'},
    {'id': 'podolac', 'sr': 'Podolac', 'en': 'Podolac beef', 'sec': 'hrana', 'cats': ['podolac'], 'tile': 'f:kotlici-3'},
    {'id': 'predjela', 'sr': 'Predjela i juhe', 'en': 'Starters & soups', 'sec': 'hrana', 'cats': ['predjela', 'juhe'], 'tile': 'f:kulen'},
    {'id': 'rostilj', 'sr': 'Roštilj i mesna jela', 'en': 'Grill & meat', 'sec': 'hrana', 'cats': ['rostilj', 'mesna'], 'tile': 'f:kotlici-4'},
    {'id': 'vege', 'sr': 'Salate i bez mesa', 'en': 'Salads & meat-free', 'sec': 'hrana', 'cats': ['vege', 'salate', 'prilozi'], 'tile': 'i:sopska'},
    {'id': 'deserti', 'sr': 'Deserti', 'en': 'Desserts', 'sec': 'slatko', 'cats': ['deserti'], 'tile': 'i:palacinke-cokolada'},
    {'id': 'vino', 'sr': 'Vino', 'en': 'Wine', 'sec': 'pice', 'cats': ['vina', 'vina-litra'], 'tile': 'f:vinski-zid'},
    {'id': 'pivo', 'sr': 'Pivo', 'en': 'Beer', 'sec': 'pice', 'cats': ['piva'], 'tile': 'p:heineken'},
    {'id': 'zestoko', 'sr': 'Rakije i žestoka pića', 'en': 'Rakija & spirits', 'sec': 'pice', 'cats': ['zestoka'], 'tile': 'p:jagermeister'},
    {'id': 'sokovi', 'sr': 'Sokovi i voda', 'en': 'Soft drinks & water', 'sec': 'pice', 'cats': ['sokovi', 'vode'], 'tile': 'p:coca-cola,fanta,sprite'},
    {'id': 'kava', 'sr': 'Kava i čaj', 'en': 'Coffee & tea', 'sec': 'pice', 'cats': ['topli'], 'tile': 'f:sala-2'}]

AL = {'gluten': ['Gluten', 'Gluten'], 'jaja': ['Jaja', 'Eggs'], 'mleko': ['Mlijeko', 'Milk'], 'riba': ['Riba', 'Fish'], 'orasasti': ['Orašasti plodovi', 'Tree nuts'],
      'kikiriki': ['Kikiriki', 'Peanuts'], 'soja': ['Soja', 'Soy'], 'celer': ['Celer', 'Celery'], 'senf': ['Senf', 'Mustard'], 'susam': ['Sezam', 'Sesame'],
      'sumpor': ['Sumporni dioksid', 'Sulphites'], 'rakovi': ['Rakovi', 'Crustaceans'], 'mekusci': ['Mekušci', 'Molluscs'], 'lupina': ['Lupina', 'Lupin']}

# ------------------------------------------------------------------ lokal i tlocrt (okvirno)
T = lambda id, z, sh, x, y, s, **k: dict({'id': id, 'zone': z, 'shape': sh, 'x': x, 'y': y, 'seats': s}, **k)
def sala(prefix, zone, cols, rows, x0, y0, dx, dy, shape='rect', seats=6, w=150):
    out, n = [], 1
    for r in range(rows):
        for c in range(cols):
            out.append(T(f'{prefix}{n}', zone, shape, x0 + c * dx, y0 + r * dy, seats, **({'w': w} if shape == 'rect' else {}))); n += 1
    return out
floors = [
    {'id': 'velika', 'sr': 'Velika sala', 'en': 'Main hall', 'w': 1200, 'h': 760, 'walls': [[40, 40, 1160, 40], [1160, 40, 1160, 720], [40, 40, 40, 720], [40, 720, 520, 720], [660, 720, 1160, 720]],
     'doors': [[520, 720, 660, 720]],
     'fixtures': [{'t': 'bar', 'x': 70, 'y': 110, 'w': 86, 'h': 300, 'label': 'Šank'}, {'t': 'kids', 'x': 960, 'y': 70, 'w': 170, 'h': 150, 'label': 'Tamburaši'},
                  {'t': 'wc', 'x': 70, 'y': 560, 'w': 130, 'h': 70, 'label': 'Toaleti'}, {'t': 'plant', 'x': 1120, 'y': 680, 'r': 20}, {'t': 'column', 'x': 565, 'y': 375, 'r': 14}],
     'tables': [dict(t, id=f'V{i + 1}') for i, t in enumerate(sala('V', 'sala', 4, 1, 280, 150, 190, 0, 'square', 4) + sala('V', 'sala', 4, 1, 280, 300, 190, 0, 'rect', 6, 150)
                + sala('V', 'sala', 4, 1, 280, 450, 190, 0, 'square', 4) + sala('V', 'sala', 4, 1, 280, 600, 190, 0, 'rect', 6, 150))] + [T('V17', 'sala', 'rect', 1040, 380, 8, w=200), T('V18', 'sala', 'rect', 1040, 560, 8, w=200)]},
    {'id': 'male', 'sr': 'Male sale', 'en': 'Small rooms', 'w': 1200, 'h': 760, 'walls': [[40, 40, 1160, 40], [1160, 40, 1160, 720], [40, 40, 40, 720], [40, 720, 1160, 720], [600, 40, 600, 330], [600, 450, 600, 720]],
     'fixtures': [{'t': 'plant', 'x': 580, 'y': 690, 'r': 18}, {'t': 'sofa', 'x': 100, 'y': 70, 'w': 420, 'h': 50, 'label': 'Stari obiteljski ormar'}],
     'tables': sala('S', 'stara', 2, 4, 180, 200, 220, 140, 'square', 4) +
               sala('O', 'etno', 2, 3, 760, 160, 240, 170, 'rect', 6, 150) + [T('O7', 'etno', 'rect', 880, 650, 10, w=260)]},
    {'id': 'terasa', 'sr': 'Terasa i sjenica', 'en': 'Terrace & gazebo', 'w': 1200, 'h': 760, 'walls': [[40, 40, 560, 40], [40, 40, 40, 420], [560, 40, 560, 420], [40, 420, 560, 420]],
     'glass': [40, 40, 560, 40], 'awning': [640, 60, 1160, 520],
     'fixtures': [{'t': 'tree', 'x': 120, 'y': 640, 'r': 40}, {'t': 'tree', 'x': 400, 'y': 680, 'r': 36}, {'t': 'planter', 'x': 600, 'y': 560, 'w': 560, 'h': 26, 'label': 'Cvijeće'}],
     'tables': sala('Z', 'terasa', 3, 3, 130, 110, 170, 110, 'square', 4) + sala('J', 'sjenica', 2, 3, 760, 130, 260, 140, 'rect', 8, 200)}]
LOCS = [{'id': 'citadela', 'name': 'Restoran Citadela', 'short': 'Vardarac', 'addr': 'Ul. Šandora Petefija 39', 'city': '31327 Vardarac', 'phone': '031 753 184',
         'hours': [['Pon – Čet', '09–23h'], ['Pet – Sub', '09–01h'], ['Nedjelja', '09–23h']], 'open': [[9, 23], [9, 23], [9, 23], [9, 23], [9, 25], [9, 25], [9, 23]],
         'hero': 'kotlici', 'floors': floors}]
ZONES = {'sala': ['Velika sala', 'Main hall'], 'stara': ['Sala sa starim fotografijama', 'Old photographs room'], 'etno': ['Etno sala', 'Folk heritage room'],
         'terasa': ['Zatvorena terasa', 'Covered terrace'], 'sjenica': ['Sjenica pod trskom', 'Thatched gazebo']}

DATA = {'venue': {'name': 'Restoran Citadela', 'city': 'Vardarac', 'tagline': 'Tradicionalni baranjski restoran od 1978.', 'tagline_en': 'A traditional Baranja restaurant since 1978',
                  'instagram': 'restoran.citadela', 'since_note': 'Obitelj Lazar, od 1978. godine', 'torte_phone': '', 'torte_addr': ''},
        'locs': LOCS, 'zones': ZONES, 'cats': cats, 'items': D, 'kolaci': [], 'torte': [], 'torte_gal': [], 'dcats': DCATS, 'drinks': DR,
        'lq': UC['lq'], 'al': AL, 'groups': GROUPS,
        'google': {'citadela': {'r': 4.6, 'n': 3151, 'pid': ''}}}

# provjere
ids = [i['id'] for i in D]; assert len(ids) == len(set(ids)), 'dupli id'
names = {'d:' + d['sr'] for d in DR}
for i in D:
    for p in i['pair']:
        assert p in names or p[2:] in ids, (i['id'], p)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, 'w', encoding='utf-8') as f:
    f.write('window.UC=' + json.dumps(DATA, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(f'{len(D)} jela, {len(DR)} pića → {OUT}')
