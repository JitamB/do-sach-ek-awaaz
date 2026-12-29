# python3 score.py notices.jsonl   Every number in the study comes from here
import json,re,sys,collections,math
R=[json.loads(l) for l in open(sys.argv[1])]
def n(s): return re.sub(r'\s+',' ',re.sub(r"[^\w\s]",' ',s.lower().replace("'",''))).split()
def align(a,b):  # reference words a, heard words b -> list of (ref, heard, op)
    D=[[0]*(len(b)+1) for _ in range(len(a)+1)]
    for i in range(len(a)+1): D[i][0]=i
    for j in range(len(b)+1): D[0][j]=j
    for i in range(1,len(a)+1):
        for j in range(1,len(b)+1): D[i][j]=min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(a[i-1]!=b[j-1]))
    i,j,o=len(a),len(b),[]
    while i or j:
        if i and j and D[i][j]==D[i-1][j-1]+(a[i-1]!=b[j-1]): o.append((a[i-1],b[j-1],'ok' if a[i-1]==b[j-1] else 'changed'));i-=1;j-=1
        elif i and D[i][j]==D[i-1][j]+1: o.append((a[i-1],None,'dropped'));i-=1
        else: o.append((None,b[j-1],'added'));j-=1
    return o[::-1]
G=collections.defaultdict(list)
for r in R:
    a,b=n(r['ref']),n(r['heard']); r['joined']=''.join(a)==''.join(b); o=align(a,b); r['ops']=o; r['ok']=a==b or r['joined']; r['err']=0 if r['ok'] else sum(k!='ok' for *_,k in o); r['len']=len(a); r['letters']=sum(len(w)==1 and w not in('a','i') for w in b); G[(r['part'],r['model'],r['cond'],r['voice'] if r['part']=='voice' else '')].append(r)
def ci(k,m):
    if not m: return (0,0)
    p=k/m;z=1.96;d=1+z*z/m;c=p+z*z/(2*m);h=z*math.sqrt(p*(1-p)/m+z*z/(4*m*m));return ((c-h)/d,(c+h)/d)
if __name__=='__main__':
    print('part model condition voice | clips fully right | 95% range | word error rate | clips with letters read out')
    for k,v in sorted(G.items()):
        s=sum(r['ok'] for r in v);l,h=ci(s,len(v));print(' '.join(k).ljust(48),f"{s}/{len(v)} {100*s/len(v):.0f}% ({100*l:.0f}-{100*h:.0f}) wer {100*sum(r['err'] for r in v)/sum(r['len'] for r in v):.0f}% letters {sum(r['letters']>1 for r in v)}")
    def by(p,m,c):
        d=collections.defaultdict(list)
        for r in G.get((p,m,c,''),[]): d[r['sid']].append(r['ok'])
        return {s:sum(x)/len(x) for s,x in d.items()}
    def sign(A,B,name):
        k=[s for s in A if s in B];w=sum(A[s]>B[s] for s in k);l=sum(A[s]<B[s] for s in k);m=w+l;p=min(1,2*sum(math.comb(m,i) for i in range(min(w,l)+1))/2**m) if m else 1;print(f'{name}: first better in {w}, second better in {l}, same in {len(k)-m}; p={p:.2g}')
    sign(by('case','newest','lower'),by('case','newest','ALL'),'newest, small letters vs ALL CAPITALS')
    sign(by('case','public','ALL'),by('case','newest','ALL'),'ALL CAPITALS, public vs newest')
