# يضيف دفعة كلمات: python3 tools/add.py tools/batches/16.txt  ثم  python3 tools/order.py
# صيغة السطر: الكلمة|المعنى|الجملة|ترجمتها  ، وسطر @B1 بيحدد مستوى اللي بعده
import json,re,sys,os,unicodedata
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
P=R+'data/words.js';M=R+'tools/levels-manual.json'
W=[json.loads(l.rstrip(',\n')) for l in open(P) if l.startswith('["')]
man=json.load(open(M));have={w[0].lower() for w in W}
n=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
new=[];lv=None;bad=0
for l in open(sys.argv[1]).read().strip().split('\n'):
    if l[0]=='@': lv=l[1:].strip();continue
    p=l.split('|');k=p[0].lower()
    if k in have: print('موجودة',p[0]);continue
    e=None
    if len(p)!=4 or not all(p): e='صيغة'
    elif not re.search(r"(?<![a-z0-9])"+re.escape(n(p[0]))+r"(?![a-z0-9])",n(p[2])): e='الكلمة مش في الجملة'
    elif re.search('[^\u0600-\u06ff\\s\\d.،؛؟!:"/()+\\-–«»a-zA-Zàèéìòùù\'=]',p[1]+p[3]): e='حرف غريب'
    if e: print(e,l);bad+=1;continue
    have.add(k);man[str(len(W)+len(new))]=lv;new.append(p)
if bad: sys.exit('صلّح الأخطاء الأول، ومفيش حاجة اتكتبت')
j=lambda x:json.dumps(x,ensure_ascii=False)
open(P,'w').write('// [الكلمة، المعنى، الجملة، ترجمة الجملة]. ضيف في الآخر بس: مكان السطر هو رقم الكلمة في التقدّم المحفوظ\nwindow.WORDS=[\n'+',\n'.join(map(j,W+new))+'\n];\n')
json.dump(man,open(M,'w'),separators=(',',':'))
print('اتضاف',len(new),'المجموع',len(W)+len(new))
