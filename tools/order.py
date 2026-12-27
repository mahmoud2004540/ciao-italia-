# pip install wordfreq simplemma
# يرتب الكلمات في مستويات: A1/A2 بترتيب الموضوعات اليدوي، والباقي بالشيوع
import json,re,sys,collections,simplemma
from wordfreq import zipf_frequency as z
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
T=R+'tools/'
W=[json.loads(l.rstrip(',\n')) for l in open(R+'data/words.js') if l.startswith('["')]
X=re.compile(r'لفظ نابي|كلمة إنجليزية|\(اسم\)|كتابة خاطئة')
man=json.load(open(T+'levels-manual.json'))
lists={L:list(dict.fromkeys(x.lower() for x in open(T+L+'.txt').read().split())) for L in('A1','A2')}
pos={}
for L in('A2','A1'):
    for k,w in enumerate(lists[L]):pos[w]=(L,k)
lem=lambda w:simplemma.lemmatize(w,'it').lower()
S=re.compile(r'(assi|essi|issi|asse|esse|isse|assero|essero|rebbe|rebbero|remmo|resti|reste|remo|rete|ranno|iate|iano|gano|gli.|[aei]r[cmtv][iei])$')
out=collections.defaultdict(list)
for i,(w,ar,*_) in enumerate(W):
    x=w.lower();l=lem(x);f=z(x,'it');fl=max(f,z(l,'it'))
    if X.search(ar): out['X'].append((i,));continue
    if x not in pos and str(i) in man: out[man[str(i)]].append((4000-f if man[str(i)]=='A2' else -f,i));continue
    if x in pos: L,k=pos[x];out[L].append((k,i));continue
    form=l!=x and l in pos
    if form: L='B1' if (S.search(x) or f<4.4) else 'A2'; out[L].append((5000-f,i) if L=='A2' else (-f,i));continue
    if i<3600: L='B1' if fl>=4.35 or l!=x and fl>=4.2 else 'B2'
    elif i<3902: L='B1' if f>=4.3 else 'B2' if f>=3.3 else 'C1'
    elif i<4320: L='B2'
    else: out['A2'].append((4000-f,i));continue
    out[L].append((-f,i))
o={k:[t[-1] for t in sorted(out[k])] for k in('A1','A2','B1','B2','C1','C2','X') if out[k]}
assert sorted(sum(o.values(),[]))==list(range(len(W)))
open(R+'data/levels.js','w').write('// ترتيب التعلّم: رقم كل كلمة في words.js جوه مستواها (X = أسماء وكلمات أجنبية)\nwindow.LEVEL_ORDER='+json.dumps(o,separators=(',',':'))+';\n')
print({k:len(v) for k,v in o.items()})
