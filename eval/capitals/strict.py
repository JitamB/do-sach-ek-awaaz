# python3 strict.py: same as score.py, but a word read out letter by letter ("W E T") counts as wrong. Added after seeing the results
import sys;import os;os.chdir(os.path.dirname(os.path.abspath(__file__)));sys.argv=['','notices.jsonl'];import score,collections,math
spelled=lambda r:r['joined'] and score.n(r['ref'])!=score.n(r['heard']) and sum(len(w)==1 for w in score.n(r['heard']))-sum(len(w)==1 for w in score.n(r['ref']))>1
for r in score.R: r['ok2']=r['ok'] and not spelled(r)
def show(p,m,c):
    v=[r for r in score.R if (r['part'],r['model'],r['cond'])==(p,m,c)];a=sum(r['ok'] for r in v);b=sum(r['ok2'] for r in v);l,h=score.ci(b,len(v));print(f'{p} {m} {c}'.ljust(28),f'as frozen {a}/{len(v)}, strict {b}/{len(v)} = {100*b/len(v):.0f}% ({100*l:.0f}-{100*h:.0f})')
if __name__=='__main__':
    for k in [('case','newest',c) for c in('lower','Sentence','Title','one','ALL')]+[('case','public','Sentence'),('case','public','ALL'),('voice','newest','Sentence'),('voice','newest','ALL')]+[('word','newest',g+s) for g in('2','3','4','5','6-7','8-12') for s in(' small',' CAPS')]: show(*k)
    d=collections.defaultdict(list)
    for r in score.R:
        if (r['part'],r['model'],r['cond'])==('case','newest','ALL'): d[r['sid']].append(r)
    print('sentences: both takes right',sum(all(r['ok2'] for r in v) for v in d.values()),'| one right',sum(sum(r['ok2'] for r in v)==1 for v in d.values()),'| both wrong',sum(not any(r['ok2'] for r in v) for v in d.values()),'| both wrong, same words',sum(not any(r['ok2'] for r in v) and score.n(v[0]['heard'])==score.n(v[1]['heard']) for v in d.values()))
    print('small-letter word misses:',[(r['sid'],r['heard']) for r in score.R if r['part']=='word' and 'small' in r['cond'] and not r['ok2']])
