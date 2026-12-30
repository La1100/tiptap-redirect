"""upiše u vercel.json kamo vode kodovi /BHT001–/BHT220.

  python3 adrese.py              serija "12" (prosinac 2026.): sve kartice pokazuju broj 12, pa kod vodi samo na cjenik lokala.
                                 Tiskana je po izvornoj tablici: Q Club 001–080, Kafanica 081–130, Bure Bar 131–180, Brooklyn 181–220.
  python3 adrese.py stolovi      kasnija serija s pravim brojevima (RASPORED u kartice.py): svaki kod svoj stol, 076–080 je Kafanica.
                                 Tada i u api/redirect.js vratiti granicu Q Cluba s 80 na 75 (rezerva, stol iz Google tablice).
?kartica=1 služi samo brojanju otvaranja s kartice."""
import json, os, sys
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../vercel.json')
j = json.load(open(P))
B = '[bB][hH][tT]'
if sys.argv[1:] == ['stolovi']:
    from kartice import popis
    nove = [('/:b([bB][hH][tT])' + k[0][3:], f'/v/{v}' + (f'?stol={k[3]}' if k[3] else ''))
            for v, l in popis().items() for k in l if not k[4]]
else:
    nove = [(f'/:b({B}(?:{r}))', f'/v/{v}?kartica=1') for v, r in (
        ('q-club', r'00[1-9]|0[1-7]\d|080'), ('kafanica', r'08[1-9]|09\d|1[0-2]\d|130'),
        ('bure-bar', r'13[1-9]|1[4-7]\d|180'), ('brooklyn', r'18[1-9]|19\d|2[01]\d|220'))]
j['redirects'] = [x for x in j['redirects'] if '[bB][hH][tT]' not in x['source']] + [
    {'source': s, 'destination': d, 'permanent': False} for s, d in nove]
open(P, 'w').write(json.dumps(j, indent=2, ensure_ascii=False) + '\n'); print(len(j['redirects']), 'preusmjeravanja')
