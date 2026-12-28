// كل النصوص اللي محتاجة صوت مسجّل، بترتيب التعلّم. الاستخدام: node tools/audio-texts.js A1,A2 > texts.json (أو verbs للتصريف، أو X للكلمات الإضافية)
const fs = require('fs'); global.window = global; process.chdir(__dirname + '/..');
for (const f of ['data/words', 'data/levels', 'data/units', 'data/verbs', 'data/more']) eval(fs.readFileSync(f + '.js', 'utf8'));
global.Conj = eval(fs.readFileSync('js/conj.js', 'utf8') + ';Conj'); const Repeat = eval(fs.readFileSync('js/repeat.js', 'utf8') + ';Repeat');
const V = new Set(VERBS.map(v => v[0])), MAX = 12;
const forms = i => { const w = WORDS[i][0].toLowerCase(); if (!V.has(i)) return [w]; const b = Conj.base(w), t = Conj.table(b, 'a'), p = Conj.participle(b); return [...new Set([w, b, ...t.pres, ...t.impf, ...t.fut, ...t.cond, p, ...['a', 'i', 'e'].map(e => '*' + p.slice(0, -1) + e)])]; };
const groups = [];
for (const l of (process.argv[2] || 'A1,A2').split(',')) {
  if (l === 'verbs') { // كل تصريف لوحده؛ زرار الزمن كله بيشغّلهم ورا بعض
    VERBS.forEach(([i, aux, , only3]) => groups.push(Object.values(Conj.table(WORDS[i][0].toLowerCase(), aux)).flatMap(f => only3 ? [f[2], f[5]] : f)));
    groups.push(["Mi piace imparare l'italiano."]);
    continue;
  }
  UNITS.filter(u => u.level === l).forEach(u => groups.push([u.ex, ...u.words.flatMap(w => [w[0], w[2]])]));
  LEVEL_ORDER[l].forEach(i => groups.push([WORDS[i][0], WORDS[i][2], ...Repeat.find(forms(i), MAX, V.has(i), WORDS[i][2]).map(x => x.s)]));
}
console.log(JSON.stringify(groups));
