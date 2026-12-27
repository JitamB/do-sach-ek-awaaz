"""Second comparison: automatic scores plus hand corrections, each with its reason."""
import json,os
D=os.path.dirname(os.path.abspath(__file__));R=D+('/results.json' if os.path.exists(D+'/results.json') else '/out.json');T=json.load(open(R));M=['nothing','rules','rewrite','prism']
FIX=[ # (ids, methods, correct?, reason)
 ([35],['rules','prism'],True,'"सफ़ेद" is white; the answer list has the same word stored with a different dot character'),
 ([72],['nothing','rules','prism'],True,'"बासठ पॉइंट शून्य पाँच" says 62.05'),
 ([73],['nothing','rules','prism'],True,'"एल एम थ्री फाइव" says LM35'),
 ([61],['rewrite'],True,'"Rhea" and "Riya" sound the same'),
 ([9],['nothing'],False,'the crossed-out word came out as a string of letters'),
 ([32],['nothing'],False,'the crossed-out gate number is still read: "गेट तीन अभी पाँच"'),
 ([70],['rewrite'],False,'it added the word "unsure" to a Diwali greeting'),
 # second reviewer (GPT)
 ([10],['rewrite'],True,'"up and to the right" is the arrow'),
 ([16],['rewrite'],False,'"star star twice" could mean four presses'),
 ([18],['rewrite'],True,'"zero zero three five hours" is valid; the never list caught "three five hours" by accident'),
 ([41],['nothing','rules','rewrite','prism'],True,'"शून्य शून्य चार पाँच" keeps 0045'),
 ([59],['rewrite'],True,'"five L" keeps the label'),
 ([74,75],['nothing','rules','prism'],True,'"टू जीरो डब्ल्यू" and "टू एल" keep the labels'),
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
