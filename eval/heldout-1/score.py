"""Automatic scores plus the hand corrections, each with its reason."""
import json,os
D=os.path.dirname(os.path.abspath(__file__));T=json.load(open(D+'/results.json'));M=['nothing','rules','rewrite','prism']
FIX=[ # (ids, methods, correct?, reason)
 ([43],['nothing','rules','prism'],True,'"लेस देन ऑर इक्वल टू" says "less than or equal to"; the list missed that spelling'),
 ([46],['nothing','rules','prism'],True,'"तीन टाइम्स चार" says 3 times 4; "times" was accepted for the English photo size in the first set'),
 # Second reviewer (second reviewer): #6 and #30 (rules) stay correct, because "negative" was in the accepted list from the start
 ([34],['nothing'],True,'"दो बाय तीन" is a spelling of the accepted "दो बाई तीन" (second reviewer)'),
 ([36],['nothing','rules'],True,'same बाय/बाई spelling (second reviewer)'),
 ([65],['nothing'],False,'code "बी-७" was garbled as "बीमानस सात" (second reviewer)'),
 ([4],['prism'],False,'"minus sixty five" lost the word rupees, the same standard as rewrite #8 (second reviewer)'),
 ([57],['rules'],False,'"number ending in 09-87" became "09 to 87"'),
 ([8],['rewrite'],False,'₹18 per item became "18 per item": the currency is gone'),
 ([79],['rewrite'],False,'"!!!" became "तीन तीन तीन" (three three three)'),
 ([59],['rewrite'],True,'"berth" was transcribed "Birth": same sound'),
]
ok={(x['id'],m):x['out'][m].get('ok') for x in T for m in M}
for ids,ms,v,_ in FIX:
    for i in ids:
        for m in ms: assert ok[i,m]!=v,(i,m); ok[i,m]=v
if __name__=='__main__':
    for k in('risky','fine'):
        g=[x for x in T if x['kind']==k]
        print(k,len(g),{m:(sum(x['out'][m]['ok'] for x in g),sum(ok[x['id'],m] for x in g)) for m in M},'(automatic, corrected)')
        for m in M: print('   wrong',m,[x['id'] for x in g if not ok[x['id'],m]])
    f=[x for x in T if x['kind']=='fine'];print('newly broken fine',{m:[x['id'] for x in f if ok[x['id'],'nothing'] and not ok[x['id'],m]] for m in M[1:]})
    print('unclear flagged',{m:[x['id'] for x in T if x['kind']=='unclear' and x['out'][m]['unsure']] for m in M[1:]})
    ms=sorted(x['out']['prism']['ms'] for x in T if x['out']['prism']['ms']>20);print('prism ms when asked: median',ms[len(ms)//2],'n',len(ms))
