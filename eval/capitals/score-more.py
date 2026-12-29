# python3 score-more.py   Words that fail every time, how many capitals it takes, Sarvam's dictionary, and Indian languages
import json,re,collections,os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
L=lambda f:[json.loads(l) for l in open(f)];n=lambda s:re.sub(r"[^\w\s]",' ',s.lower().replace("'",'')).split()
def ok(r): a,b=n(r['ref']),n(r['heard']);return a==b or (''.join(a)==''.join(b) and sum(len(w)==1 for w in b)<2)
W=collections.defaultdict(list)
for r in L('words.jsonl'):
    if r['cond']=='CAPS': W[r['sid']].append(ok(r))
c=collections.Counter(sum(v) for v in W.values());print(f"{len(W)} words in capitals, two takes: right twice {c[2]}, once {c[1]}, never {c[0]}, both takes agree on {c[2]+c[0]}")
for f in('how-many-capitals.jsonl','dictionary.jsonl'):
    T=collections.OrderedDict()
    for r in L(f): T.setdefault(r['cond'],[]).append(ok(r))
    for k,v in T.items(): print(k.ljust(14),sum(v),'of',len(v))
# How each word is written when it is heard correctly
RIGHT={'danger':'डेंजर|ডেঞ্জার','blocked':'ब्लॉक्ड|ব্লকড','ticket':'टिकट|तिकीट|টিকিট|টিকেট','emergency':'इमरजेंसी|एमरजेंसी|इमर्जन्सी|एमर्जन्सी|এমার্জেন্সি|ইমার্জেন্সি','payment':'पेमेंट|পেমেন্ট','insulin':'इंसुलिन|इन्सुलिन|ইনসুলিন'}
B=collections.defaultdict(list)
for r in L('indian-languages.jsonl'):
    if (r['word'],r['lang'])==('ticket','bn'): B[r['cond']].append('বাতিল' in r['heard'])
print('"cancelled" heard in the Bengali ticket sentence:',{k:f'{sum(v)} of {len(v)}' for k,v in B.items()})
T=collections.defaultdict(list)
for r in L('indian-languages.jsonl'):
    if r['cond'] in('CAPS','normal'): T[r['word'],r['cond']].append((r['lang'],bool(re.search(RIGHT[r['word']],r['heard'])),bool(r['meta'].get('warnings'))))
for (w,k),v in sorted(T.items()): print(w.ljust(10),k.ljust(7),sum(o for _,o,_ in v),'of',len(v),{l:f"{sum(o for a,o,_ in v if a==l)}/{sum(a==l for a,*_ in v)}" for l in('hi','bn','mr')},'warnings',sum(x for *_,x in v))
