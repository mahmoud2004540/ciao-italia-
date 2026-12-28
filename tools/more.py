# يبني data/more.js من tools/more.txt (A1/A2) وtools/more-b1.txt
import json,os,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
o=[];seen=set()
for n,l in enumerate([l for f in('more','more-b1') for l in open(R+'tools/'+f+'.txt')],1):
    l=l.strip()
    if not l:continue
    p=[x.strip() for x in l.split('|')]
    assert len(p)==2 and all(p),(n,l)
    assert not re.search('[A-Za-z]',p[1]) and not re.search('[؀-ۿ]',p[0]),(n,l)
    if p[0] in seen:print('مكررة',p[0]);continue
    seen.add(p[0]);o.append(p)
open(R+'data/more.js','w').write('// جمل التكرار: كلمات A1 وA2 وB1 في مواقف جديدة. [الجملة، الترجمة]\nwindow.MORE=[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in o)+'\n];\n')
print(len(o))
