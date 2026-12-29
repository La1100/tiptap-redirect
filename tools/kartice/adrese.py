"""upiše u vercel.json kamo vodi svaki kod /BHT001–/BHT220 koji ima stol (i cijeli Brooklyn).
Rezervu (00) rješava api/redirect.js: stol se može upisati u Google tablicu preusmjeravanja."""
import json, os
from kartice import popis
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../vercel.json')
j = json.load(open(P))
j['redirects'] = [x for x in j['redirects'] if 'tT])' not in x['source']] + [
    {'source': '/:b([bB][hH][tT])' + k[0][3:], 'destination': f'/v/{v}' + (f'?stol={k[3]}' if k[3] else ''), 'permanent': False}
    for v, l in popis().items() for k in l if not k[4]]
open(P, 'w').write(json.dumps(j, indent=2, ensure_ascii=False) + '\n'); print(len(j['redirects']), 'preusmjeravanja')
