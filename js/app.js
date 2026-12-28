{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const view = $('#view');

/* ---------- البيانات ---------- */
// ترتيب التعلّم جاي من data/levels.js، ورقم الكلمة الثابت (w + مكانها في words.js) مابيتغيرش عشان التقدّم المحفوظ
const LNAME = { A1: 'مبتدئ', A2: 'فوق المبتدئ', B1: 'متوسط', B2: 'فوق المتوسط', C1: 'متقدم', C2: 'إتقان', X: 'أسماء وكلمات أجنبية' };
const LEVELS = Object.entries(LEVEL_ORDER).map(([id, ix]) => ({ id, ids: ix.map(i => 'w' + i) }));
const MAIN = LEVELS.filter(l => l.id !== 'X');
const ITEMS = new Map();
const freqIds = LEVELS.flatMap(l => l.ids);
freqIds.forEach((id, k) => { const w = WORDS[+id.slice(1)]; ITEMS.set(id, { id, n: k + 1, it: w[0], ar: w[1], s: w[2], sa: w[3] }); });
LEVELS.forEach(l => l.ids.forEach(id => { ITEMS.get(id).lv = l.id; }));
// رقم الدرس ثابت لأن تقدّم المستخدم محفوظ بيه
UNITS.forEach((u, k) => {
  u.id = `${u.level}-${u.n}`.toLowerCase();
  u.ids = u.words.map((w, i) => { const id = `u${k}-${i}`; ITEMS.set(id, { id, it: w[0], ar: w[1], s: w[2], sa: w[3], lv: u.level, unit: u }); return id; });
});
const EXTRA = /لفظ نابي|كلمة إنجليزية|\(اسم\)|كتابة خاطئة/;

/* ---------- الحفظ على الجهاز ---------- */
const KEY = 'ciao-italia-1';
const DEF = { p: {}, days: {}, set: { goal: 10, rate: .9, auto: true, extra: false } };
function load(raw) { const d = JSON.parse(raw) || {}; return { p: d.p || {}, days: d.days || {}, set: { ...DEF.set, ...d.set } }; }
let db; try { db = load(localStorage.getItem(KEY)); } catch { db = structuredClone(DEF); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
const dayNo = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const log = k => { const t = dayNo(), d = db.days[t] ||= { n: 0, r: 0 }; d[k]++; };

/* ---------- المراجعة المتباعدة ---------- */
// p[id] = [المرحلة 1..7، يوم المراجعة الجاي، عدد مرات النسيان]
const GAP = [0, 1, 2, 4, 9, 20, 45, 120], MASTER = 5;
const box = id => db.p[id]?.[0] || 0;
function put(id, b) { const old = db.p[id]; db.p[id] = [b, dayNo() + GAP[b], old?.[2] || 0]; }
const dueIds = () => Object.keys(db.p).filter(id => ITEMS.has(id) && db.p[id][1] <= dayNo()).sort((a, b) => db.p[a][0] - db.p[b][0]);
const fresh = ids => ids.filter(id => !db.p[id] && (db.set.extra || !EXTRA.test(ITEMS.get(id).ar)));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const count = ids => { let a = 0, m = 0; for (const id of ids) { const b = box(id); if (b) a++; if (b >= MASTER) m++; } return { a, m }; };
function streak() { let t = dayNo(), n = 0; if (!db.days[t]) t--; while (db.days[t]) { n++; t--; } return n; }

/* ---------- أدوات العرض ---------- */
const ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l6 5V4L8 9z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const play = (t, big) => `<button class="play${big ? ' big' : ''}" data-say="${esc(t)}" aria-label="اسمع: ${esc(t)}">${ICON}</button>`;
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bare = s => s.replace(/^(il|lo|la|i|gli|le|un|uno|una) |^(l|un)'/i, '');
// بنحدد مكان الكلمة في الجملة؛ لو الأداة مختلفة بندور على الكلمة من غيرها
function locate(x) {
  for (const w of [x.it, bare(x.it)]) {
    const m = new RegExp(`(?<![\\p{L}])${reEsc(w)}(?![\\p{L}])`, 'iu').exec(x.s);
    if (m) return [m.index, m[0].length];
  }
}
const marked = x => { const l = locate(x); return l ? esc(x.s.slice(0, l[0])) + '<mark>' + esc(x.s.substr(...l)) + '</mark>' + esc(x.s.slice(l[0] + l[1])) : esc(x.s); };
const pron = x => EXTRA.test(x.ar) && !/كتابة|نابي/.test(x.ar) ? '' : Speech.arabic(x.it);
// الكلام الإيطالي جوه جملة عربي لازم يتعزل عشان الترتيب مايتلخبطش
const mix = s => esc(s).replace(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ']*(?:(?:&#39;| )[A-Za-zÀ-ÿ']+)*(?:…)?/g, m => `<bdi dir="ltr">${m}</bdi>`);
const it = (t, c = '') => `<span lang="it" class="${c}">${t}</span>`;
const say = t => Speech.say(t, +db.set.rate);
const STATE = b => !b ? 'جديدة' : b < 3 ? 'بتتعلمها' : b < MASTER ? 'قربت تثبت' : 'محفوظة';
const bars = ids => { const c = count(ids), n = ids.length; return `<div class="bar" role="img" aria-label="محفوظة ${c.m}، بتتعلمها ${c.a - c.m}"><i style="width:${c.m / n * 100}%"></i><i style="width:${(c.a - c.m) / n * 100}%"></i></div>`; };

document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) say(b.dataset.say); });

/* ---------- الأفعال وتكرار الجمل ---------- */
const VB = VERBS.map(([w, aux, ar, only3]) => { const x = ITEMS.get('w' + w); return x.vb = { id: x.id, it: x.it, ar: ar || x.ar, lv: x.lv, aux, only3 }; });
const VBI = new Map(VB.map(v => [v.it, v]));
const tab = v => v.t ||= Conj.table(v.it, v.aux);
function vforms(v) {
  if (v.f) return v.f;
  const b = Conj.base(v.it), t = Conj.table(b, 'a'), p = Conj.participle(b);
  return v.f = [...new Set([v.it, b, ...t.pres, ...t.impf, ...t.fut, ...t.cond, p, ...['a', 'i', 'e'].map(e => '*' + p.slice(0, -1) + e)])];
}
// الجملة الأصلية الأول، وبعدها كل جملة تانية فيها الكلمة (أو تصريف منها لو فعل)
function uses(x, max = 9) {
  const l = locate(x), own = { s: x.s, sa: x.sa, at: l, f: l ? x.s.substr(...l) : '' }, w = bare(x.it).toLowerCase();
  if (/[^\p{L}]/u.test(w)) return [own];
  return [own, ...Repeat.find(x.vb ? vforms(x.vb) : [w], max, !!x.vb, x.s)];
}
const markAt = u => u.at ? esc(u.s.slice(0, u.at[0])) + '<mark>' + esc(u.s.substr(...u.at)) + '</mark>' + esc(u.s.slice(u.at[0] + u.at[1])) : esc(u.s);
// كل مرة الكلمة ترجع في الجلسة بناخد جملة مختلفة؛ exact = الكلمة بنفس شكلها عشان «كمّل الجملة»
function turn(x, k, exact) {
  const w = bare(x.it).toLowerCase(); let u = uses(x);
  if (exact) u = u.filter(a => a.at && a.f.toLowerCase().endsWith(w) && a.s.split(' ').length > 2);
  return u[k % u.length];
}
const line = u => `<div class="say">${play(u.s)}<span>${it(markAt(u), 's')}<br><span class="soft">${esc(u.sa)}</span></span></div>`;

/* ---------- الرئيسية ---------- */
function home() {
  const pool = freqIds.filter(id => { const x = ITEMS.get(id); return x.it.length > 3 && !EXTRA.test(x.ar); });
  const x = ITEMS.get(pool[dayNo() * 37 % pool.length]), due = dueIds().length;
  view.innerHTML = `
<section class="hero">
  <div class="art">${ART}</div>
  <div class="txt">
    <h1>احفظ الإيطالي كلمة بكلمة</h1>
    <p>اسمع الكلمة، شوفها في جملة، واكتبها من دماغك. والموقع بيرجّعهالك في الوقت اللي قربت تنساها فيه.</p>
    <div class="row"><button class="btn gold" id="go">${due ? `راجع ${due} كلمة وكمّل` : 'ابدأ جلسة النهارده'}</button></div>
    <div class="nums"><span><b>${WORDS.length}</b>كلمة وجملة</span><span><b>${UNITS.length}</b>درس</span><span><b>${Object.keys(db.p).length}</b>كلمة بدأتها</span></div>
  </div>
</section>
<section class="day"><div class="wrap">
  <div class="stack"><h2>كلمة اليوم</h2><div class="say">${play(x.it, true)}${it(esc(x.it), 'w')}</div><p class="pron">${pron(x)}</p></div>
  <div class="stack"><h3>${esc(x.ar)}</h3><div class="say">${play(x.s)}${it(marked(x), 's')}</div><p>${esc(x.sa)}</p></div>
</div></section>
<section class="wrap"><h2>الكلمات مرتبة من أول مستوى لآخر مستوى</h2>
  <div class="lv">${MAIN.map(l => `<a href="#words-${l.id.toLowerCase()}">${it('<b>' + l.id + '</b>')}<strong>${LNAME[l.id]}</strong><br><span class="soft">${l.ids.length} كلمة</span>${bars(l.ids)}</a>`).join('')}</div>
</section>`;
  $('#go').onclick = () => start(daily());
}

/* ---------- الجلسة ---------- */
let S = null; // الجلسة الشغالة
const SKEY = KEY + '-s';
const keepS = () => { try { S ? localStorage.setItem(SKEY, JSON.stringify(S)) : localStorage.removeItem(SKEY); } catch {} };
try { S = JSON.parse(localStorage.getItem(SKEY)); if (S && !S.q.every(q => ITEMS.has(q.id))) S = null; } catch {}

const canCloze = x => locate(x) && x.s.split(' ').length > 2;
function testMode(id) {
  const b = box(id), x = ITEMS.get(id);
  const m = b < 2 ? ['mean', 'hear'] : b < 4 ? ['cloze', 'rev', 'type'] : ['type', 'dict', 'cloze'];
  const pick = m[Math.random() * m.length | 0];
  return pick === 'cloze' && !canCloze(x) ? 'rev' : pick;
}
function queue(news, revs) {
  const q = revs.map(id => ({ id, m: testMode(id), end: 1 }));
  for (let i = 0; i < news.length; i += 5) {
    const part = news.slice(i, i + 5);
    q.push(...part.map(id => ({ id, m: 'intro' })));
    q.push(...shuffle(part.map((id, k) => ({ id, m: k % 2 ? 'hear' : 'mean' }))));
    q.push(...shuffle(part.map(id => ({ id, m: canCloze(ITEMS.get(id)) ? 'cloze' : 'rev' }))));
    q.push(...shuffle(part.map(id => ({ id, m: 'type', end: 1 }))));
  }
  return q;
}
const daily = () => {
  const left = Math.max(0, db.set.goal - (db.days[dayNo()]?.n || 0));
  const revs = shuffle(dueIds().slice(0, 40));
  return queue(fresh(freqIds).slice(0, left || (revs.length ? 0 : db.set.goal)), revs);
};
function start(q) {
  if (!q.length) return;
  S = { q, total: q.length, ok: 0, bad: 0, fail: {}, news: q.filter(x => x.m === 'intro').length };
  keepS();
  if (location.hash === '#session') session(); else location.hash = 'session';
}
function finish(id, good) {
  const b = box(id);
  if (S.free) return;
  if (good && !S.fail[id]) put(id, Math.min(b + 1, 7)); else { put(id, 1); if (b) db.p[id][2]++; }
  log(b ? 'r' : 'n'); save();
}
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();

function options(x, key) {
  const pool = x.unit ? x.unit.ids.map(i => ITEMS.get(i)) : freqIds.slice(Math.max(0, x.n - 60), x.n + 60).map(i => ITEMS.get(i));
  const out = [x], seen = new Set([x.ar, x.it.toLowerCase()]);
  for (const y of shuffle([...pool])) {
    if (out.length === 4) break;
    if (seen.has(y.ar) || seen.has(y.it.toLowerCase()) || EXTRA.test(y.ar)) continue;
    // نتجنب اختيارين معناهم واحد
    if (y.ar.split(/ \/ /).some(a => x.ar.split(/ \/ /).includes(a))) continue;
    seen.add(y.ar).add(y.it.toLowerCase()); out.push(y);
  }
  return shuffle(out).map(y => ({ id: y.id, t: y[key] }));
}

function session() {
  if (!S) { location.hash = 'study'; return; }
  if (!S.q.length) return done();
  const { id, m } = S.q[0], x = ITEMS.get(id), pct = (S.total - S.q.length) / S.total * 100;
  const head = `<div class="pbar"><i style="width:${pct}%"></i></div><div class="row" style="justify-content:space-between;margin-bottom:12px"><span class="soft">فاضل ${S.q.length}</span><button class="btn" id="quit">إنهاء الجلسة</button></div>`;
  const ask = { mean: 'الكلمة دي معناها إيه؟', hear: 'اسمع واختار المعنى', rev: 'أنهي كلمة إيطالية معناها كده؟', cloze: 'كمّل الجملة', type: 'اكتبها بالإيطالي', dict: 'اسمع واكتب اللي سمعته', intro: 'كلمة جديدة' }[m];
  let card, below, cz;
  if (m === 'intro') {
    card = `${it(esc(x.it), 'w')}<p class="pron">${pron(x)}</p>${play(x.it, true)}<p class="m">${esc(x.ar)}</p>${it(marked(x), 's')}<p>${esc(x.sa)}</p>${play(x.s)}`;
    below = `<div class="acts"><button class="btn main" id="next">حفظتها، اللي بعدها</button><button class="btn" id="know">عارفها من زمان</button></div>`;
  } else if (m === 'mean' || m === 'hear') {
    card = (m === 'mean' ? it(esc(x.it), 'w') : '') + play(x.it, true);
    below = opts(options(x, 'ar'));
  } else if (m === 'rev') {
    card = `<p class="m">${esc(x.ar)}</p>`; below = opts(options(x, 'it'), 1);
  } else if (m === 'cloze') {
    cz = turn(x, box(id) + 1, true); const l = cz.at;
    card = `${it(esc(cz.s.slice(0, l[0])) + '<mark>……</mark>' + esc(cz.s.slice(l[0] + l[1])), 's')}<p>${esc(cz.sa)}</p>`;
    below = opts(options(x, 'it'), 1);
  } else {
    card = m === 'type' ? `<p class="m">${esc(x.ar)}</p><p class="soft">${esc(x.sa)}</p>` : play(x.it, true) + '<p class="soft">اضغط عشان تسمعها تاني</p>';
    below = `<form class="type" id="f"><label class="sr" for="ans">إجابتك بالإيطالي</label><input id="ans" lang="it" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="…"><div class="keys">${[..."àèéìòù'"].map(c => `<button type="button">${c}</button>`).join('')}</div><div class="acts" style="margin:0"><button class="btn main">تأكيد</button><button class="btn" type="button" id="dunno">مش فاكر</button></div></form>`;
  }
  view.innerHTML = `<section class="sess">${head}<div class="card"><h1 class="soft" style="font:500 16px var(--body)">${ask}</h1>${card}</div>${below}<div id="fb"></div></section>`;
  scrollTo(0, 0);
  $('#quit').onclick = () => { S = null; keepS(); Speech.stop(); location.hash = 'study'; };
  if (db.set.auto && ['intro', 'mean', 'hear', 'dict'].includes(m)) say(x.it);

  if (m === 'intro') {
    $('#next').onclick = () => { S.q.shift(); keepS(); session(); };
    $('#know').onclick = () => { put(id, MASTER); save(); const n = S.q.length; S.q = S.q.filter(q => q.id !== id); S.total -= n - S.q.length; S.news--; keepS(); session(); };
  }
  $$('.opts button').forEach(b => b.onclick = () => {
    const good = b.dataset.id === id;
    $$('.opts button').forEach(o => { o.disabled = true; if (o.dataset.id === id) o.classList.add('yes'); });
    if (!good) b.classList.add('no');
    answer(good);
  });
  const f = $('#f');
  if (f) {
    const inp = $('#ans'); if (matchMedia('(hover:hover)').matches) inp.focus();
    $$('.keys button').forEach(b => b.onclick = () => { const p = inp.selectionStart; inp.setRangeText(b.textContent, p, inp.selectionEnd, 'end'); inp.focus(); });
    const check = v => { const a = norm(v); $$('button,input', f).forEach(e => e.disabled = true); answer(!!a && (a === norm(x.it) || a === norm(bare(x.it))), v); };
    f.onsubmit = e => { e.preventDefault(); if (inp.value.trim()) check(inp.value); };
    $('#dunno').onclick = () => check('');
  }

  function answer(good, typed) {
    const cur = S.q.shift();
    if (good) { S.ok++; if (cur.end) finish(id, true); }
    else {
      S.bad++; S.fail[id] = 1;
      S.q.splice(Math.min(3, S.q.length), 0, { ...cur }); S.total++;
    }
    const spell = good && typed && typed.trim().toLowerCase() !== x.it.toLowerCase() && typed.trim().toLowerCase() !== bare(x.it).toLowerCase();
    keepS();
    const u = cz || turn(x, box(id) + ({ mean: 1, hear: 1, rev: 2, type: 3, dict: 4 }[m]));
    $('#fb').innerHTML = `<div class="fb"><strong class="${good ? 'ok' : 'bad'}">${good ? (spell ? 'صح، بس خد بالك من العلامة' : 'صح') : 'مش دي. هترجعلك بعد شوية'}</strong>
<div class="say">${play(x.it)}<span>${it('<b style="font-size:24px">' + esc(x.it) + '</b>')} <span class="pron">${pron(x)}</span><br>${esc(x.ar)}</span></div>
${line(u)}</div><div class="acts"><button class="btn main" id="next">كمّل</button></div>`;
    $('#say').textContent = good ? 'إجابة صح' : 'إجابة غلط، الصح ' + x.it;
    if (db.set.auto) say(cz ? cz.s : x.it);
    const n = $('#next'); n.onclick = session; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
  }
}
const opts = (o, ital) => `<div class="opts">${o.map(y => `<button data-id="${y.id}"${ital ? ' lang="it"' : ''}>${esc(y.t)}</button>`).join('')}</div>`;

function done() {
  const s = S, all = s.ok + s.bad; S = null; keepS();
  view.innerHTML = `<section class="sess"><div class="card"><h1>${it('Bravo!')} خلصت الجلسة</h1>
<p>${s.news ? `كلمات جديدة: ${s.news}. ` : ''}إجابات صح: ${s.ok} من ${all}.</p><p class="soft">أيام ورا بعض: ${streak()}</p></div>
<div class="acts"><button class="btn main" id="more">${db.set.goal} كلمات جديدة كمان</button><a class="btn" style="text-align:center;text-decoration:none" href="#progress">شوف تقدّمي</a></div></section>`;
  $('#more').onclick = () => start(queue(fresh(freqIds).slice(0, db.set.goal), []));
}

/* ---------- صفحة الحفظ ---------- */
function study() {
  const due = dueIds().length, d = db.days[dayNo()] || { n: 0 }, left = Math.max(0, db.set.goal - d.n);
  view.innerHTML = `<section class="wrap"><h1>احفظ</h1><p class="soft">كل كلمة بتعدي عليك أربع مرات في الجلسة: تتعرف عليها، تميّزها، تحطها في جملة، وتكتبها. وكل مرة بتشوفها في جملة مختلفة لو ليها أكتر من جملة.</p>
<div class="choose"><div class="today"><h2>جلسة النهارده</h2><div class="n"><span><b>${due}</b>للمراجعة</span><span><b>${left}</b>جديدة</span></div>
<p>لو كل كلمة إجابتها صح بترجعلك بعد يوم، وبعدين يومين، و4، و9، و20، و45. ولو نسيتها بترجع من الأول.</p>
<div class="row">${S ? '<button class="btn gold" id="res">كمّل اللي وقفت عنده</button>' : ''}<button class="btn ${S ? '' : 'gold'}" style="${S ? 'color:#fff;background:none' : ''}" id="go">${due || left ? 'ابدأ' : 'خد كلمات زيادة'}</button></div></div>
<div><h3>تدريب حر</h3><p class="soft" style="margin-bottom:12px">على الكلمات اللي اتعلمتها، ومن غير ما يأثر على مواعيد المراجعة.</p><div class="modes">
${[['mean','اختيار المعنى','تشوف الكلمة وتختار معناها'],['hear','تدريب السمع','تسمع من غير ما تشوف'],['cloze','كمّل الجملة','تحط الكلمة في مكانها'],['type','الكتابة','تكتب الكلمة من دماغك'],['dict','إملاء','تسمع وتكتب'],['verbs','تصريف الأفعال','تختار التصريف الصح للشخص والزمن']].map(([k, a, b]) => `<button data-m="${k}"><b>${a}</b><span class="soft">${b}</span></button>`).join('')}</div></div></div></section>`;
  if ($('#res')) $('#res').onclick = () => location.hash = 'session';
  $('#go').onclick = () => start(daily());
  $$('.modes button').forEach(b => b.onclick = () => {
    let ids = Object.keys(db.p).filter(id => ITEMS.has(id));
    if (ids.length < 10) ids = fresh(freqIds).slice(0, 60);
    const m = b.dataset.m;
    if (m === 'verbs') { location.hash = 'drill'; return; }
    const q = shuffle(ids).slice(0, 15).map(id => ({ id, m: m === 'cloze' && !canCloze(ITEMS.get(id)) ? 'rev' : m }));
    start(q); S.free = 1; keepS();
  });
}

/* ---------- الدروس ---------- */
let ulv = 'A1';
function lessons() {
  view.innerHTML = `<section class="wrap"><h1>الدروس</h1><p class="soft">30 درس بترتيب موضوعات ${it('Nuovo Espresso')}: في كل درس قاعدة مختصرة و12 كلمة جديدة بجملها.</p>
<div class="tabs">${['A1', 'A2', 'B1'].map((l, i) => `<button data-l="${l}" aria-pressed="${l === ulv}">الكتاب ${i + 1} · ${l}</button>`).join('')}</div>
<div class="units">${UNITS.filter(u => u.level === ulv).map(u => { const k = u.ids.filter(box).length; return `<a href="#unit-${u.id}"><span class="no" dir="ltr">${u.n}</span><span class="stack" style="gap:2px">${it(esc(u.it))}<strong>${esc(u.ar)}</strong><span class="soft">${esc(u.goal)}</span>${k ? `<span class="soft">${k} من ${u.ids.length} كلمة</span>` : ''}</span></a>`; }).join('')}</div></section>`;
  $$('.tabs button').forEach(b => b.onclick = () => { ulv = b.dataset.l; lessons(); });
}
function unit(id) {
  const u = UNITS.find(u => u.id === id); if (!u) return lessons();
  ulv = u.level;
  const i = UNITS.indexOf(u), next = UNITS[i + 1], nw = u.ids.filter(x => !box(x));
  view.innerHTML = `<section class="unit-h"><div class="wrap"><a href="#lessons">كل الدروس</a><h1 lang="it">${esc(u.it)}</h1><h3>${esc(u.ar)}</h3><p>${esc(u.goal)}</p>
<div class="row"><button class="btn gold" id="go">${nw.length ? `احفظ ${nw.length} كلمة` : 'راجع كلمات الدرس'}</button></div></div></section>
<section class="wrap stack" style="gap:36px"><div class="rule"><h2>القاعدة</h2><p>${mix(u.rule)}</p><div class="say">${play(u.ex)}<span>${it(esc(u.ex), 'ex')}<br>${esc(u.exAr)}</span></div></div>
<div><h2>كلمات الدرس</h2>${u.ids.map(row).join('')}</div>${next ? `<p><a href="#unit-${next.id}">الدرس الجاي: ${it(esc(next.it))}</a></p>` : ''}</section>`;
  $('#go').onclick = () => {
    if (nw.length) return start(queue(nw, []));
    start(shuffle(u.ids.map(id => ({ id, m: testMode(id) })))); S.free = 1; keepS();
  };
}

/* ---------- قائمة الكلمات ---------- */
function row(id) {
  const x = ITEMS.get(id), n = uses(x).length - 1;
  return `<article class="item" data-id="${id}">${play(x.it)}<div>${it(esc(x.it), 'w')} <span class="pron">${pron(x)}</span><br><strong>${esc(x.ar)}</strong><br><span class="st">${x.n ? x.n + ' · ' + (x.lv === 'X' ? LNAME.X : x.lv) + ' · ' : ''}${STATE(box(id))}</span></div><div class="sen say">${play(x.s)}<span>${it(marked(x), 's')}<br><span class="soft">${esc(x.sa)}</span></span></div>${n || x.vb ? `<div class="also">${n ? `<button data-uses="${id}" aria-expanded="false">${n > 8 ? 'جمل تانية فيها الكلمة' : n === 1 ? 'جملة تانية فيها الكلمة' : n === 2 ? 'جملتين كمان فيهم الكلمة' : n + ' جمل كمان فيها الكلمة'}</button>` : ''}${x.vb ? `<a href="#verb-${esc(x.it)}">تصريف الفعل</a>` : ''}</div>` : ''}</article>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-uses]'); if (!b) return;
  const p = b.parentElement, open = p.nextElementSibling;
  b.setAttribute('aria-expanded', !open);
  if (open) open.remove(); else p.insertAdjacentHTML('afterend', `<div class="uses">${uses(ITEMS.get(b.dataset.uses)).slice(1).map(line).join('')}</div>`);
});

/* ---------- تصريف الأفعال ---------- */
const WHO = [['io', 'أنا'], ['tu', 'إنت'], ['lui / lei', 'هو / هي'], ['noi', 'إحنا'], ['voi', 'إنتوا'], ['loro', 'هم']];
const TENSE = { pres: ['Presente', 'المضارع', 'بعمل، بيحصل دلوقتي أو دايمًا'], past: ['Passato prossimo', 'الماضي', 'عملت، حاجة حصلت وخلصت'], impf: ['Imperfetto', 'الماضي المستمر', 'كنت بعمل، عادة أو وصف في الماضي'], fut: ['Futuro', 'المستقبل', 'هعمل'], cond: ['Condizionale', 'الشرطي', 'كنت هعمل، أو طلب بأدب'] };
const KIND = v => /rsi$/.test(v.it) ? 'rif' : /are$/.test(v.it) ? 'are' : /ire$/.test(v.it) ? 'ire' : 'ere';
const agree = (v, k, i, f) => k === 'past' && (v.aux[0] === 'e') ? f + (i > 2 ? '/e' : '/a') : f;
const persons = v => v.only3 ? [2, 5] : [0, 1, 2, 3, 4, 5];
const G = { q: '', k: '', n: 40 };
function verbs() {
  view.innerHTML = `<section class="wrap"><h1>تصريف الأفعال</h1><p class="soft">${VB.length} فعل في خمس أزمنة، بالنطق وبجمل فيها الفعل متصرّف. ابحث بأي تصريف: لو كتبت ${it('vado')} هيطلعلك ${it('andare')}.</p>
<div class="row" style="margin-top:20px"><button class="btn main" id="dr">تدريب على التصريف</button></div>
<div class="find" style="grid-template-columns:minmax(0,1fr)"><div><label class="sr" for="vq">بحث في الأفعال</label><input id="vq" type="search" placeholder="ابحث بالعربي أو بأي تصريف" value="${esc(G.q)}"></div></div>
<div class="tabs" style="margin-top:0">${[['', 'الكل'], ['are', '-are'], ['ere', '-ere'], ['ire', '-ire'], ['rif', '-rsi']].map(([k, t]) => `<button data-k="${k}" aria-pressed="${G.k === k}"><bdi dir="ltr">${t}</bdi></button>`).join('')}</div>
<div class="vlist" id="vl"></div><p style="text-align:center;margin-top:24px"><button class="btn" id="more">اعرض كمان</button></p></section>`;
  const draw = () => {
    const q = G.q.trim(), n = norm(q), a = plainAr(q), ital = /[a-zà-ÿ]/i.test(q);
    let l = VB.filter(v => (!G.k || KIND(v) === G.k) && (!q || (ital ? norm(v.it).startsWith(n) || vforms(v).some(f => norm(f) === n) || Object.values(tab(v)).flat().some(f => norm(f) === n) : plainAr(v.ar).includes(a))));
    $('#vl').innerHTML = l.slice(0, G.n).map(v => `<a href="#verb-${esc(v.it)}">${it(esc(v.it), 'w')}<strong>${esc(v.ar)}</strong><span class="soft" dir="ltr">${esc(persons(v).slice(0, 3).map(i => tab(v).pres[i]).join(', '))}</span></a>`).join('') || '<p style="padding:32px 0">مفيش فعل بالشكل ده في القايمة. جرّب المصدر أو المعنى بالعربي.</p>';
    $('#more').hidden = l.length <= G.n;
  };
  $('#dr').onclick = () => location.hash = 'drill';
  $('#vq').oninput = e => { G.q = e.target.value; G.n = 40; draw(); };
  $('#more').onclick = () => { G.n += 80; draw(); };
  $$('.tabs button').forEach(b => b.onclick = () => { G.k = b.dataset.k; G.n = 40; $$('.tabs button').forEach(o => o.setAttribute('aria-pressed', o === b)); draw(); });
  draw();
}
function verb(name) {
  const v = VBI.get(name); if (!v) return verbs();
  const x = ITEMS.get(v.id), t = tab(v), stem = Conj.base(v.it).slice(0, -3), i = VB.indexOf(v), next = VB[i + 1];
  // بنلوّن النهاية لما الجذر يفضل زي ما هو، عشان العين تلقط النمط
  const end = (k, f) => { if (k === 'past') return f; const m = /^((?:mi|ti|si|ci|vi) )?(.*)$/.exec(f), a = m[1] || ''; return stem.length > 1 && m[2].startsWith(stem) ? esc(a + stem) + '<em>' + esc(m[2].slice(stem.length)) + '</em>' : esc(f); };
  const aux = { a: 'في الماضي بياخد avere', e: 'في الماضي بياخد essere، وآخره بيتغير حسب المذكر والمؤنث والجمع', ae: 'في الماضي بياخد avere، وممكن essere لو مفيش مفعول', ea: 'في الماضي بياخد essere، وممكن avere لو فيه مفعول' }[v.aux];
  // تصريف مختلف في كل جملة الأول، وبعدين نكمّل لحد 12
  const all = uses(x, 60), fs = new Set(), u = all.filter(a => { const f = a.f.toLowerCase(); return !fs.has(f) && fs.add(f); }).slice(0, 12);
  for (const a of all) if (u.length < 12 && !u.includes(a)) u.push(a);
  view.innerHTML = `<section class="unit-h"><div class="wrap"><a href="#verbs">كل الأفعال</a><div class="say">${play(v.it, true)}<h1 lang="it">${esc(v.it)}</h1></div><h3>${esc(v.ar)}</h3><p>${mix(aux)}. ${v.only3 ? 'الفعل ده بييجي مع الشخص التالت بس.' : ''}${v.it === 'piacere' ? mix('مع حاجة واحدة: mi piace، ومع أكتر من حاجة: mi piacciono.') : ''}</p>
<div class="row"><button class="btn gold" id="go">اتدرب على الفعل ده</button></div></div></section>
<section class="wrap"><div class="tenses">${Object.entries(TENSE).map(([k, [a, b, c]]) => `<div class="tense"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><h2>${b}</h2>${it(a)}</div><button class="play" data-say="${esc(persons(v).map(i => t[k][i]).join(', '))}" aria-label="اسمع ${b} كله">${ICON}</button></div><p class="soft">${c}</p>
${persons(v).map(i => `<button class="form" data-say="${esc(t[k][i])}"><span class="who">${WHO[i][1]} <bdi dir="ltr">${WHO[i][0]}</bdi></span>${it(k === 'past' ? esc(agree(v, k, i, t[k][i])) : end(k, t[k][i]))}</button>`).join('')}</div>`).join('')}</div>
<h2 style="margin-top:44px">الفعل في جمل</h2><div class="uses">${u.map(line).join('')}</div>${next ? `<p style="margin-top:32px"><a href="#verb-${esc(next.it)}">الفعل الجاي: ${it(esc(next.it))}</a></p>` : ''}</section>`;
  $('#go').onclick = () => { D.only = v; location.hash = 'drill'; };
}
const D = { only: null, k: '' };
function drill() {
  const only = D.only; D.only = null;
  let n = 0, ok = 0; const N = 10, asked = new Set();
  const known = VB.filter(v => box(v.id)), pool = only ? [only] : known.length > 9 ? known : VB.slice(0, 60);
  const one = a => a[Math.random() * a.length | 0];
  const ask = () => {
    if (n === N) return fin();
    let v, k, i, key, tries = 0;
    do { v = one(pool); k = D.k || one(Object.keys(TENSE)); i = one(persons(v)); key = v.it + k + i; } while (asked.has(key) && tries++ < 40);
    asked.add(key);
    const good = tab(v)[k][i], set = new Set([good]);
    // الاختيارات الغلط: نفس الزمن لأشخاص تانيين، وبعدين نفس الشخص في زمن تاني
    for (const f of [...shuffle([...tab(v)[k]]).slice(0, 4), ...shuffle(Object.keys(TENSE)).map(t => tab(v)[t][i]), ...shuffle(Object.values(tab(v)).flat())]) if (set.size < 4) set.add(f);
    view.innerHTML = `<section class="sess"><div class="pbar"><i style="width:${n / N * 100}%"></i></div><div class="row" style="justify-content:space-between;margin-bottom:12px"><span class="soft">${n + 1} من ${N}</span><a class="btn" style="text-decoration:none;color:inherit" href="${only ? '#verb-' + esc(only.it) : '#verbs'}">إنهاء التدريب</a></div>
<div class="card"><h1 class="soft" style="font:500 16px var(--body)">اختار التصريف الصح</h1>${it(esc(v.it), 'w')}<p class="m">${esc(v.ar)}</p><p style="font-size:20px"><strong>${WHO[i][1]}</strong> ${it('(' + WHO[i][0] + ')')} · <strong>${TENSE[k][1]}</strong></p></div>
<div class="opts">${shuffle([...set]).map(f => `<button lang="it" data-f="${esc(f)}">${esc(f)}</button>`).join('')}</div>
<div id="fb"></div>${n ? '' : `<label style="display:grid;gap:6px;margin-top:24px">الزمن<select id="tn"><option value="">كل الأزمنة</option>${Object.entries(TENSE).map(([a, b]) => `<option value="${a}" ${D.k === a ? 'selected' : ''}>${b[1]}</option>`).join('')}</select></label>`}</section>`;
    scrollTo(0, 0);
    if ($('#tn')) $('#tn').onchange = e => { D.k = e.target.value; ask(); };
    $$('.opts button').forEach(b => b.onclick = () => {
      const right = b.dataset.f === good; if (right) ok++;
      $$('.opts button').forEach(o => { o.disabled = true; if (o.dataset.f === good) o.classList.add('yes'); });
      if (!right) b.classList.add('no');
      n++; if ($('#tn')) $('#tn').parentElement.remove();
      const u = Repeat.find([good.split(' ').pop()], 1, true)[0];
      $('#fb').innerHTML = `<div class="fb"><strong class="${right ? 'ok' : 'bad'}">${right ? 'صح' : 'مش دي'}</strong><div class="say">${play(good)}<span>${it('<b style="font-size:24px">' + esc(good) + '</b>')}<br>${WHO[i][1]}، ${TENSE[k][1]}</span></div>${u ? line(u) : ''}</div><div class="acts"><button class="btn main" id="next">كمّل</button></div>`;
      $('#say').textContent = right ? 'إجابة صح' : 'إجابة غلط، الصح ' + good;
      if (db.set.auto) say(good);
      const nx = $('#next'); nx.onclick = ask; nx.focus({ preventScroll: true }); nx.scrollIntoView({ block: 'nearest' });
    });
  };
  const fin = () => {
    view.innerHTML = `<section class="sess"><div class="card"><h1>${it(ok > 7 ? 'Bravo!' : 'Dai!')} خلصت التدريب</h1><p>إجابات صح: ${ok} من ${N}.</p></div><div class="acts"><button class="btn main" id="again">تدريب كمان</button><a class="btn" style="text-align:center;text-decoration:none" href="#verbs">كل الأفعال</a></div></section>`;
    $('#again').onclick = () => { D.only = only; drill(); };
  };
  ask();
}
const F = { q: '', lv: '', st: '', n: 40 };
const plainAr = s => s.replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
function words(lv) {
  if (lv !== undefined) { F.lv = lv; F.n = 40; }
  view.innerHTML = `<section class="wrap"><h1>كل الكلمات</h1><div class="find"><div><label class="sr" for="q">بحث</label><input id="q" type="search" placeholder="ابحث بالعربي أو الإيطالي" value="${esc(F.q)}"></div>
<div><label class="sr" for="lv">المستوى</label><select id="lv"><option value="">كل المستويات</option>${LEVELS.map(l => `<option value="${l.id}" ${F.lv === l.id ? 'selected' : ''}>${l.id === 'X' ? '' : l.id + ' · '}${LNAME[l.id]}</option>`).join('')}</select></div>
<div><label class="sr" for="st">الحالة</label><select id="st">${[['', 'كل الحالات'], ['0', 'جديدة'], ['1', 'بتتعلمها'], ['2', 'محفوظة'], ['3', 'صعبة عليك']].map(([v, t]) => `<option value="${v}" ${F.st === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
<div class="row"><button class="btn main" id="listen">اسمع القايمة ورا بعض</button><button class="btn" id="learn">احفظ كلمات جديدة من هنا</button><span class="soft" id="cnt"></span></div><div id="list"></div><p style="text-align:center;margin-top:24px"><button class="btn" id="more">اعرض كمان</button></p></section>`;
  let ids = [], playing = false;
  const btn = $('#listen');
  const halt = () => { playing = false; Speech.stop(); btn.textContent = 'اسمع القايمة ورا بعض'; $('.item.on')?.classList.remove('on'); };
  const draw = () => {
    const q = F.q.trim(), a = plainAr(q), n = norm(q), ital = /[a-z]/i.test(q);
    ids = freqIds.concat(UNITS.flatMap(u => u.ids)).filter(id => {
      const x = ITEMS.get(id), b = box(id);
      if (x.unit && !q) return false;
      if (F.lv && x.lv !== F.lv) return false;
      if (F.st === '0' && b || F.st === '1' && !(b && b < MASTER) || F.st === '2' && b < MASTER || F.st === '3' && !(db.p[id]?.[2])) return false;
      return !q || (ital ? norm(x.it).includes(n) : /^\d+$/.test(q) ? x.n === +q : plainAr(x.ar).includes(a));
    });
    if (q) ids.sort((p, r) => { const g = id => { const x = ITEMS.get(id), t = ital ? norm(x.it) : plainAr(x.ar), k = ital ? n : a; return t === k ? 0 : t.startsWith(k) ? 1 : 2; }; return g(p) - g(r); });
    $('#cnt').textContent = ids.length + ' كلمة';
    $('#list').innerHTML = ids.slice(0, F.n).map(row).join('') || '<p style="padding:32px 0">مفيش كلمات بالاختيارات دي. جرّب تغيّر البحث أو الحالة.</p>';
    $('#more').hidden = ids.length <= F.n; btn.disabled = !ids.length; $('#learn').disabled = !ids.some(id => !box(id));
  };
  $('#learn').onclick = () => { halt(); start(queue(ids.filter(id => !box(id)).slice(0, db.set.goal), [])); };
  $('#q').oninput = e => { halt(); F.q = e.target.value; F.n = 40; draw(); };
  $('#lv').onchange = e => { halt(); F.lv = e.target.value; F.n = 40; draw(); };
  $('#st').onchange = e => { halt(); F.st = e.target.value; F.n = 40; draw(); };
  $('#more').onclick = () => { const at = F.n; F.n += 40; $('#list').insertAdjacentHTML('beforeend', ids.slice(at, F.n).map(row).join('')); $('#more').hidden = ids.length <= F.n; };
  btn.onclick = async () => {
    if (playing) return halt();
    playing = true; btn.textContent = 'وقّف';
    const el = $$('.item'), end = await Speech.list(el.map(e => { const x = ITEMS.get(e.dataset.id); return [x.it, x.it, x.s]; }), +db.set.rate, i => {
      $('.item.on')?.classList.remove('on'); el[i].classList.add('on'); el[i].scrollIntoView({ block: 'center' });
    });
    if (btn.isConnected && (end || !playing)) halt();
    else if (btn.isConnected) { playing = false; btn.textContent = 'اسمع القايمة ورا بعض'; $('.item.on')?.classList.remove('on'); }
  };
  draw();
}

/* ---------- التقدّم والإعدادات ---------- */
function progress() {
  const all = Object.keys(db.p), m = all.filter(id => box(id) >= MASTER).length, t = dayNo();
  view.innerHTML = `<section class="wrap"><h1>تقدّمي</h1><div class="big3"><span><b>${all.length}</b>كلمة بدأتها</span><span><b>${m}</b>محفوظة</span><span><b>${streak()}</b>أيام ورا بعض</span></div>
<div class="two"><div><h2>المستويات</h2>${MAIN.map(l => { const c = count(l.ids); return `<div style="margin-top:18px"><div class="row" style="justify-content:space-between"><strong>${l.id} · ${LNAME[l.id]}</strong><span class="soft">${c.a} من ${l.ids.length}</span></div>${bars(l.ids)}</div>`; }).join('')}
<p class="soft" style="margin-top:12px">الدهبي الفاتح للمحفوظة، والغامق للي بتتعلمها.</p><h2 style="margin-top:36px">آخر 30 يوم</h2><div class="heat" role="img" aria-label="نشاط آخر 30 يوم">${Array.from({ length: 30 }, (_, i) => { const d = db.days[t - 29 + i], n = d ? d.n + d.r : 0; return `<i class="${n > 40 ? 'c' : n > 14 ? 'b' : n ? 'a' : ''}"></i>`; }).join('')}</div></div>
<div><h2>الإعدادات</h2><div class="set">
<label>كلمات جديدة كل يوم<select id="goal">${[5, 10, 15, 20, 30, 50].map(n => `<option ${n === db.set.goal ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
<label>سرعة النطق<select id="rate">${[[.55, 'بطيئة جدًا'], [.75, 'بطيئة'], [.9, 'واضحة'], [1.05, 'طبيعية']].map(([v, n]) => `<option value="${v}" ${v === +db.set.rate ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
<label class="ck"><input type="checkbox" id="auto" ${db.set.auto ? 'checked' : ''}>انطق الكلمة لوحدها في الجلسة</label>
<label class="ck"><input type="checkbox" id="extra" ${db.set.extra ? 'checked' : ''}>ضمّ الأسماء والكلمات الإنجليزية والألفاظ النابية للحفظ</label></div>
<h2 style="margin-top:36px">نسخة احتياطية</h2><p class="soft">تقدّمك محفوظ على الجهاز ده بس. انسخ الكود عشان تنقله لجهاز تاني.</p>
<div class="set"><button class="btn" id="copy">انسخ كود التقدّم</button><label>الصق كود من جهاز تاني<textarea id="code" rows="3" dir="ltr"></textarea></label><button class="btn" id="imp">استرجع التقدّم</button><p id="msg" role="status"></p></div></div></div></section>`;
  const set = (k, f) => e => { db.set[k] = f(e.target); save(); };
  $('#goal').onchange = set('goal', e => +e.value); $('#rate').onchange = e => { db.set.rate = +e.target.value; save(); say('Mi piace imparare l\'italiano.'); };
  $('#auto').onchange = set('auto', e => e.checked); $('#extra').onchange = set('extra', e => e.checked);
  $('#copy').onclick = async () => { const c = JSON.stringify(db); try { await navigator.clipboard.writeText(c); $('#msg').textContent = 'اتنسخ.'; } catch { $('#code').value = c; $('#code').select(); $('#msg').textContent = 'النسخ التلقائي مش متاح. الكود في الخانة، انسخه منها.'; } };
  $('#imp').onclick = () => {
    try {
      const d = load($('#code').value.trim());
      for (const [k, v] of Object.entries(d.p)) if (!Array.isArray(v) || !(v[0] >= 1 && v[0] <= 7) || !Number.isFinite(v[1])) delete d.p[k];
      if (!Object.keys(d.p).length) throw 0;
      // بندمج: لكل كلمة بناخد المرحلة الأعلى
      for (const [k, v] of Object.entries(d.p)) if (!db.p[k] || v[0] > db.p[k][0]) db.p[k] = v;
      for (const [k, v] of Object.entries(d.days)) if (!db.days[k]) db.days[k] = { n: +v.n || 0, r: +v.r || 0 };
      save(); progress(); $('#msg').textContent = 'التقدّم رجع.';
    } catch { $('#msg').textContent = 'الكود ده مش سليم. انسخه كامل وجرّب تاني.'; }
  };
}

/* ---------- التنقل ---------- */
function route() {
  Speech.stop();
  const h = location.hash.slice(1) || 'home', w = /^words-(\w+)$/.exec(h);
  const tab = h.startsWith('unit-') ? 'lessons' : h.startsWith('verb-') || h === 'drill' ? 'verbs' : h === 'session' ? 'study' : w ? 'words' : h;
  $$('.top nav a').forEach(a => a.hash === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (h === 'session') session(); else if (h === 'study') study(); else if (h === 'lessons') lessons();
  else if (h.startsWith('unit-')) unit(h.slice(5)); else if (h === 'verbs') verbs(); else if (h.startsWith('verb-')) verb(decodeURIComponent(h.slice(5))); else if (h === 'drill') drill(); else if (h === 'words') words(); else if (w) words(w[1].toUpperCase());
  else if (h === 'progress') progress(); else home();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
}
