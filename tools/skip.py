# يعرض المرشحين الجايين: python3 tools/skip.py <آخر كلمة اتراجعت> <العدد>
import json,re,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
have={json.loads(l.rstrip(',\n'))[0].lower() for l in open(R+'data/words.js') if l.startswith('["')}
t=[w for w in open(R+'tools/next-words.txt').read().split('\n') if w and w[0]!='#']
i=t.index(sys.argv[1])+1;b=[w for w in t[i:] if w not in have][:int(sys.argv[2])];print(' '.join(b))
