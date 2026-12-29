"""Exams 3 and 4: script scores plus hand corrections, each with its reason. python3 eval/heldout-3/score.py"""
import json,os
D=os.path.dirname(os.path.abspath(__file__))
FIX={3:[(17,'after',True,'"प्रति के जी" is per kilogram; the answer list had it without the space'),(32,'before',True,'"अट्ठारह प्लस" is eighteen plus'),(32,'after',True,'the same'),(22,'after',False,'"चालीस से पचपन" could be a range; a rise in the fare is not clear')],
     4:[(17,'after',True,'"twelve o seven a m" is 12:07 am; the answer list spells it "oh"')]}
def run(n):
    E=json.load(open(f'{D}/../heldout-{n}/cases.json'));R={r['id']:r for r in json.load(open(f'{D}/../heldout-{n}/results.json'))};S={}
    for e in E:
        for k in('before','after'):
            h=R[e['id']][k].lower();S[e['id'],k]=all(any(p.lower() in h for p in g) for g in e['must']) and not any(p.lower() in h for p in e.get('mustnot') or [])
    T=dict(S)
    for i,k,v,_ in FIX[n]: assert S[i,k]!=v,(n,i,k); T[i,k]=v
    out={}
    for kind in('risky','ordinary'):
        g=[e['id'] for e in E if e['kind']==kind];out[kind]=dict(all=len(g),script=[sum(S[i,k] for i in g) for k in('before','after')],reviewed=[sum(T[i,k] for i in g) for k in('before','after')],broken=[i for i in g if T[i,'before'] and not T[i,'after']],stillWrong=[i for i in g if not T[i,'after']])
    return out
if __name__=='__main__':
    for n in(3,4):
        for k,v in run(n).items(): print('exam',n,k,v)
