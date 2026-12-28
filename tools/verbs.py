# يبني data/verbs.js من قائمة الأفعال: رقم الكلمة في words.js + الفعل المساعد + معنى معدّل لو لازم
import json,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
W=[json.loads(l.rstrip(',\n')) for l in open(R+'data/words.js') if l.startswith('["')]
ix={}
for i,w in enumerate(W):ix.setdefault(w[0],i)
E=set('essere andare venire stare arrivare partire tornare entrare uscire piacere rimanere diventare sembrare succedere costare restare cadere mancare nascere morire riuscire bastare apparire accadere sparire risultare impazzire emergere scomparire capitare scivolare dispiacere intervenire ritornare esistere scappare dipendere sopravvivere scorrere'.split())
EA=set('salire scendere crescere passare durare valere esplodere appartenere'.split())
AE=set('vivere correre saltare volare iniziare finire cominciare terminare continuare cambiare aumentare diminuire migliorare peggiorare bruciare fallire procedere avanzare trascorrere'.split())
M={'piacere':'يعجب (mi piace = بحب)','potere':'يقدر','dovere':'لازم (devo = لازم أعمل)','volere':'يعوز','stare':'يكون (حاله) / يقعد','dispiacere':'يزعّل (mi dispiace = آسف)','importare':'يستورد / يهم'}
T3='succedere accadere'.split() # بيتصرفوا مع الشخص التالت بس
V=[w for w in open(R+'tools/verbs.txt').read().split()]
o=[]
for v in V:
    r=[ix[v],'e' if v in E or v.endswith('rsi') else 'ea' if v in EA else 'ae' if v in AE else 'a']
    if v in M or v in T3:r.append(M.get(v,''))
    if v in T3:r.append(1)
    o.append(r)
assert not (E|EA|AE)-set(V),(E|EA|AE)-set(V)
open(R+'data/verbs.js','w').write('// الأفعال: [رقم الكلمة في words.js، المساعد a=avere / e=essere / ae,ea=الاتنين، معنى معدّل، 1=شخص تالت بس]\nwindow.VERBS='+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(o))
