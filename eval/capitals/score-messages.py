# python3 score-messages.py   Did words that failed alone also fail in new sentences, as predicted?
import json,re,math,sys,collections,os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
n=lambda s:re.sub(r"[^\w\s]",' ',s.lower().replace("'",'')).split()
R=[r for r in map(json.loads,open(sys.argv[1] if len(sys.argv)>1 else 'messages.jsonl')) if r['part']=='predict'];K=collections.defaultdict(int);M=collections.Counter();T=collections.Counter();A=collections.Counter()
for r in R:
    a,b=n(r['ref']),n(r['heard']);r['whole']=a==b or (''.join(a)==''.join(b) and sum(len(w)==1 for w in b)<=sum(len(w)==1 for w in a)+1);r['target']=r['whole'] or r['word'] in b
    k=(r['predicted'],r['cond']);T[k]+=1;M[k]+=r['target'];A[k]+=r['whole']
    if r['cond']=='CAPS': K[r['word']]+=r['target']
for k in sorted(T): print(k,'target word right',M[k],'of',T[k],'| whole message right',A[k],'of',T[k])
P=json.load(open('pairs.json'));b=sum(K[p['good']]>K[p['bad']] for p in P);c=sum(K[p['good']]<K[p['bad']] for p in P);print(f'pairs: good better {b}, bad better {c}, same {len(P)-b-c}, sign p={min(1,2*sum(math.comb(b+c,i) for i in range(min(b,c)+1))/2**max(1,b+c)):.2g}')
C=[r for r in R if r['cond']=='CAPS'];h=sum((r['predicted']=='fine')==r['target'] for r in C);print('predictions right',h,'of',len(C));print('any warning from the API:',sum(bool(r['meta'].get('warnings')) for r in R),'of',len(R))
if '-v' in sys.argv or len(sys.argv)<2:
    for r in sorted(C,key=lambda r:(r['predicted'],r['target'])): print(r['predicted'].ljust(6),'ok ' if r['target'] else 'BAD',r['text'],'->',r['heard'])
