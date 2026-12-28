// تكرار الكلمات: بيلاقي كل جملة في الموقع ظهرت فيها الكلمة أو أي تصريف للفعل
const Repeat = (() => {
  const RUDE = /لفظ نابي/, WORD = /[\p{L}]+/gu;
  // [الجملة، الترجمة] مرتبين من الأسهل للأصعب: جمل التكرار، بعدين جمل كل مستوى
  const S = [], own = new Map();
  let IX, NOUN;
  const ART = new Set('il un del dal al nel sul i dei ai nei uno una questo quel mio tuo suo una della alla dalla sulla nella questa quella mia tua sua delle alle dei degli'.split(' '));
  // قبل اسم مش فعل: la sveglia = المنبّه
  const DET = new Set([...ART, 'la', 'le', 'gli', 'l', 'lo', 'ogni', 'dell', 'all', 'un', 'nell', 'sull', 'dall', 'nessuna', 'altra']);
  // وبعد حرف جر بييجي اسم أو مصدر بس: dopo cena، per cenare
  const PREP = new Set('a ad dopo di da per in con senza su fra tra'.split(' '));
  const AUX = /^(ho|hai|ha|abbiamo|avete|hanno|avev.*|avr.*|è|er.*)$/;
  const SUBJ = new Set('io tu lui lei noi voi loro non mi ti si ci vi che chi ho hai ha è abbiamo avete hanno sono sei siamo siete stato stata stati state'.split(' '));
  function build() {
    const push = (a, b, k) => { if (k !== undefined) own.set(k, S.length); S.push([a, b]); };
    const rest = [];
    ['A1', 'A2'].forEach(l => LEVEL_ORDER[l].forEach(i => push(WORDS[i][2], WORDS[i][3], i)));
    MORE.forEach(m => push(m[0], m[1]));
    UNITS.forEach(u => u.words.forEach(w => push(w[2], w[3])));
    ['B1', 'B2', 'C1', 'C2'].forEach(l => LEVEL_ORDER[l].forEach(i => { if (!RUDE.test(WORDS[i][1])) push(WORDS[i][2], WORDS[i][3], i); }));
    IX = new Map(); NOUN = new Set();
    S.forEach(([s], n) => {
      let prev = '';
      for (const m of s.toLowerCase().matchAll(WORD)) {
        const t = m[0]; let a = IX.get(t); if (!a) IX.set(t, a = []);
        a.push([n, m.index, t.length, prev]);
        if (ART.has(prev)) NOUN.add(t);
        prev = t;
      }
    });
  }
  // كل الجمل اللي فيها أي شكل من forms؛ strict = نتجنب الشكل اللي بيبقى اسم كمان زي sale (ملح / بيطلع)
  function find(forms, max, strict, skip) {
    if (!IX) build();
    const hit = new Map();
    // * قبل الشكل = مؤنث أو جمع اسم المفعول، بيتقبل بس بعد فعل مساعد (sono partiti مش le partite)
    for (const g of forms) { const f = g.replace('*', ''); for (const h of IX.get(f) || []) {
      if (hit.has(h[0]) || strict && !AUX.test(f) && (DET.has(h[3]) || PREP.has(h[3]) && !/r(e|si|ci|mi|ti|vi)$/.test(f)) || strict && (f !== g || NOUN.has(f)) && !SUBJ.has(h[3])) continue;
      hit.set(h[0], h);
    } }
    const seen = new Set(skip ? [skip] : []), out = [];
    for (const h of [...hit.values()].sort((a, b) => a[0] - b[0])) {
      const [s, sa] = S[h[0]]; if (seen.has(s)) continue;
      seen.add(s); out.push({ s, sa, at: [h[1], h[2]], f: s.slice(h[1], h[1] + h[2]) });
      if (out.length === max) break;
    }
    return out;
  }
  return { find };
})();
