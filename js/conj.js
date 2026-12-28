// تصريف الأفعال الإيطالية: القواعد المنتظمة + الشواذ. بيرجّع ست أشخاص لكل زمن
const Conj = (() => {
  const PRES = {
    essere: 'sono sei è siamo siete sono', avere: 'ho hai ha abbiamo avete hanno', andare: 'vado vai va andiamo andate vanno',
    fare: 'faccio fai fa facciamo fate fanno', dare: 'do dai dà diamo date danno', stare: 'sto stai sta stiamo state stanno',
    potere: 'posso puoi può possiamo potete possono', dovere: 'devo devi deve dobbiamo dovete devono', volere: 'voglio vuoi vuole vogliamo volete vogliono',
    sapere: 'so sai sa sappiamo sapete sanno', uscire: 'esco esci esce usciamo uscite escono', bere: 'bevo bevi beve beviamo bevete bevono',
    dire: 'dico dici dice diciamo dite dicono', morire: 'muoio muori muore moriamo morite muoiono', salire: 'salgo sali sale saliamo salite salgono',
    possedere: 'possiedo possiedi possiede possediamo possedete possiedono', riempire: 'riempio riempi riempie riempiamo riempite riempiono',
    soddisfare: 'soddisfo soddisfi soddisfa soddisfiamo soddisfate soddisfano', rimanere: 'rimango rimani rimane rimaniamo rimanete rimangono',
    spegnere: 'spengo spegni spegne spegniamo spegnete spengono', valere: 'valgo vali vale valiamo valete valgono'
  };
  // عائلات: كل فعل آخره كده بيمشي على نفس النمط
  const FAM = [
    [/^(.*)venire$/, 'vengo vieni viene veniamo venite vengono'], [/^(.*)tenere$/, 'tengo tieni tiene teniamo tenete tengono'],
    [/^(.*)porre$/, 'pongo poni pone poniamo ponete pongono'], [/^(.*)durre$/, 'duco duci duce duciamo ducete ducono'],
    [/^(.*)trarre$/, 'traggo trai trae traiamo traete traggono'], [/^(.*)gliere$/, 'lgo gli glie gliamo gliete lgono'],
    [/^(.*)piacere$/, 'piaccio piaci piace piacciamo piacete piacciono'], [/^(app|scomp)arire$/, 'aio ari are ariamo arite aiono'],
    [/^(ri)uscire$/, 'esco esci esce usciamo uscite escono'], [/^(ri)dare$/, 'dò dai dà diamo date danno']
  ];
  const NOISC = /(sentire|dormire|partire|aprire|servire|vestire|seguire|frire|coprire|vertire|mentire|bollire|nutrire|fuggire)$/;
  const FUT = [[/^essere$/, 'sar'], [/^avere$/, 'avr'], [/^andare$/, 'andr'], [/^fare$/, 'far'], [/^(ri)?dare$/, '$1dar'], [/^stare$/, 'star'], [/^potere$/, 'potr'],
    [/^dovere$/, 'dovr'], [/^sapere$/, 'sapr'], [/^volere$/, 'vorr'], [/^valere$/, 'varr'], [/^bere$/, 'berr'], [/^rimanere$/, 'rimarr'], [/^vedere$/, 'vedr'],
    [/^(.*)vivere$/, '$1vivr'], [/^(ac)?cadere$/, '$1cadr'], [/^(.*)tenere$/, '$1terr'], [/^(.*)venire$/, '$1verr'], [/^(.*)rre$/, '$1rr']];
  const PP = [[/^(essere|stare)$/, 'stato'], [/^avere$/, 'avuto'], [/^fare$/, 'fatto'], [/^soddisfare$/, 'soddisfatto'], [/venire$/, 'venuto'], [/^dire$/, 'detto'], [/vivere$/, 'vissuto'], [/^bere$/, 'bevuto'],
    [/scrivere$/, 'scritto'], [/^vedere$/, 'visto'], [/^vendere$/, 'venduto'], [/endere$/, 'eso'], [/mettere$/, 'messo'], [/(ap|cop|off|soff|scop)rire$/, '$1erto'],
    [/udere$/, 'uso'], [/correre$/, 'corso'], [/chiedere$/, 'chiesto'], [/rispondere$/, 'risposto'], [/nascondere$/, 'nascosto'], [/fondere$/, 'fuso'],
    [/^rimanere$/, 'rimasto'], [/^succedere$/, 'successo'], [/^perdere$/, 'perso'], [/vincere$/, 'vinto'], [/idere$/, 'iso'], [/vadere$/, 'vaso'], [/plodere$/, 'ploso'],
    [/gliere$/, 'lto'], [/stringere$/, 'stretto'], [/ngere$/, 'nto'], [/rompere$/, 'rotto'], [/spegnere$/, 'spento'], [/uggere$/, 'utto'], [/iggere$/, 'itto'], [/eggere$/, 'etto'],
    [/muovere$/, 'mosso'], [/cutere$/, 'cusso'], [/^nascere$/, 'nato'], [/^morire$/, 'morto'], [/solvere$/, 'solto'], [/volgere$/, 'volto'], [/scere$/, 'sciuto'],
    [/piacere$/, 'piaciuto'], [/durre$/, 'dotto'], [/porre$/, 'posto'], [/trarre$/, 'tratto'], [/primere$/, 'presso'], [/sumere$/, 'sunto'], [/sistere$/, 'sistito'],
    [/mergere$/, 'merso'], [/tinguere$/, 'tinto'], [/dirigere$/, 'diretto'], [/^valere$/, 'valso']];
  const base = v => v.replace(/rsi$/, 're');
  function present(v) {
    if (PRES[v]) return PRES[v].split(' ');
    for (const [re, t] of FAM) { const m = re.exec(v); if (m) return t.split(' ').map(x => m[1] + x); }
    const s = v.slice(0, -3);
    if (/are$/.test(v)) {
      const i = s.endsWith('i') ? (v === 'inviare' || v === 'sciare' ? s + 'i' : s) : /[cg]$/.test(s) ? s + 'hi' : s + 'i';
      return [s + 'o', i, s + 'a', (s.endsWith('i') ? s : /[cg]$/.test(s) ? s + 'hi' : s + 'i') + 'amo', s + 'ate', s + 'ano'];
    }
    if (/ire$/.test(v)) return NOISC.test(v) ? [s + 'o', s + 'i', s + 'e', s + 'iamo', s + 'ite', s + 'ono'] : [s + 'isco', s + 'isci', s + 'isce', s + 'iamo', s + 'ite', s + 'iscono'];
    return [s + 'o', s + 'i', s + 'e', s + 'iamo', s + 'ete', s + 'ono'];
  }
  function futStem(v) {
    for (const [re, t] of FUT) if (re.test(v)) return v.replace(re, t);
    if (!/are$/.test(v)) return v.slice(0, -1);
    const s = v.slice(0, -3);
    return (/[cg]$/.test(s) ? s + 'h' : /[cg]i$/.test(s) && v !== 'sciare' && v !== 'associare' ? s.slice(0, -1) : s) + 'er';
  }
  function imperfect(v) {
    if (v === 'essere') return 'ero eri era eravamo eravate erano'.split(' ');
    const s = /^(soddis)?fare$/.test(v) ? v.slice(0, -2) + 'ce' : v === 'dire' ? 'dice' : v === 'bere' ? 'beve' : /porre$/.test(v) ? v.slice(0, -3) + 'ne' : /durre$/.test(v) ? v.slice(0, -3) + 'ce' : /trarre$/.test(v) ? v.slice(0, -3) + 'e' : v.slice(0, -2);
    return ['vo', 'vi', 'va', 'vamo', 'vate', 'vano'].map(e => s + e);
  }
  function participle(v) {
    v = base(v);
    if (/^(app|scomp)arire$/.test(v)) return v.slice(0, -3) + 'so';
    for (const [re, t] of PP) if (re.test(v)) return v.replace(re, t);
    return v.slice(0, -3) + (/are$/.test(v) ? 'ato' : /ire$/.test(v) ? 'ito' : 'uto');
  }
  const RIF = ['mi', 'ti', 'si', 'ci', 'vi', 'si'];
  // aux: a = avere، e = essere، ae/ea = الاتنين والأول هو الأشهر
  function table(v, aux) {
    const r = /rsi$/.test(v), b = base(v), f = futStem(b), p = participle(b), e = r || aux[0] === 'e';
    const own = a => a.map((x, i) => (r ? RIF[i] + ' ' : '') + x), h = PRES[e ? 'essere' : 'avere'].split(' ');
    return {
      pres: own(present(b)),
      past: own(h.map((x, i) => x + ' ' + (e && i > 2 ? p.slice(0, -1) + 'i' : p))),
      impf: own(imperfect(b)),
      fut: own(['ò', 'ai', 'à', 'emo', 'ete', 'anno'].map(x => f + x)),
      cond: own(['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'].map(x => f + x))
    };
  }
  return { table, participle, present, base };
})();
