// كام جملة فيها كل كلمة من A1 وA2 (تصريفات الأفعال محسوبة)
const fs=require('fs');global.window=global;process.chdir(__dirname+'/..');
for(const f of ['data/words','data/levels','data/units','data/verbs','data/more'])eval(fs.readFileSync(f+'.js','utf8'));
global.Conj=eval(fs.readFileSync('js/conj.js','utf8')+';Conj');const Repeat=eval(fs.readFileSync('js/repeat.js','utf8')+';Repeat');
const V=new Map(VERBS.map(v=>[v[0],v]));
const forms=i=>{const w=WORDS[i][0].toLowerCase(),v=V.get(i);if(!v)return [w];const b=Conj.base(w),t=Conj.table(b,'a'),p=Conj.participle(b);return[...new Set([w,b,...t.pres,...t.impf,...t.fut,...t.cond,p,'*'+p.slice(0,-1)+'a','*'+p.slice(0,-1)+'i','*'+p.slice(0,-1)+'e'])]};
for(const l of (process.argv[2]||'A1,A2').split(',')){const c={},low=[];LEVEL_ORDER[l].forEach(i=>{const w=WORDS[i][0].toLowerCase();const n=/[ ']/.test(w)?9:Repeat.find(forms(i),9,V.has(i)).length;c[Math.min(n,4)]=(c[Math.min(n,4)]||0)+1;if(n<3)low.push(WORDS[i][0]+(3-n>1?'²':''))});console.log(l,c);console.log(low.join(' '))}
if(process.argv[3]){for(const v of process.argv[3].split(','))console.log(v,Repeat.find(forms(WORDS.findIndex(w=>w[0]===v)),+process.argv[4]||12,true).map(x=>x.s+' ['+x.f+']'))}
