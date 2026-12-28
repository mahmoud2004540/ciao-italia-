// النطق: تسجيلات جوه الموقع (audio/)، وصوت الجهاز للي لسه مالوش تسجيل + كتابة النطق بحروف عربية
const Speech = (() => {
  const synth = window.speechSynthesis;
  let voice = null, keep = null, run = 0;
  function pick() {
    if (!synth) return;
    const all = synth.getVoices();
    const it = all.filter(v => /^it([-_]|$)/i.test(v.lang));
    voice = it.find(v => /premium|enhanced|natural|google/i.test(v.name)) || it.find(v => /alice|federica|elsa|isabella/i.test(v.name)) || it[0] || null;
    document.getElementById('novoice').hidden = !(all.length && !voice);
  }
  if (synth) { pick(); synth.addEventListener?.('voiceschanged', pick); setTimeout(pick, 1200); }
  else document.getElementById('novoice').hidden = false;

  // كل ملف mp3 فيه تسجيلات ورا بعض، وAUDIO بيقول كل نص في أنهي ملف وطوله كام بايت
  const clips = new Map(), files = new Map();
  (window.AUDIO || []).forEach((p, i) => { let at = 0; for (const x of p.split(' ')) { const [h, n] = x.split(':'), len = parseInt(n, 36); clips.set(h, [i, at, len]); at += len; } });
  function hash(t) { let a = 5381, b = 52711; for (const c of t) { const k = c.codePointAt(0); a = Math.imul(a, 33) ^ k; b = Math.imul(b, 31) + k | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }
  function file(i) {
    if (!files.has(i)) {
      const f = fetch(`audio/${i}.mp3`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); });
      files.set(i, f); f.catch(() => files.delete(i));
      if (files.size > 40) files.delete(files.keys().next().value);
    }
    return files.get(i);
  }
  const player = new Audio();
  player.preservesPitch = true;
  // الآيفون بيسمح بالصوت بعد أول لمسة بس، فبنشغّل ملف ساكت معاها
  const SILENT = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
  const AC = window.AudioContext || window.webkitAudioContext;
  let opened = false, finish = null, ctx = null, node = null;
  addEventListener('click', () => {
    try { ctx = ctx || (AC && new AC()); if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch {}
    if (opened) return;
    opened = true;
    if (player.paused) { player.src = SILENT; player.play().catch(() => {}); }
  }, true);
  const base64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); };
  // بيرجع true لما التسجيل يخلص، وfalse لو ما اشتغلش خالص
  const wait = (start, ms) => new Promise(done => {
    let t; const end = ok => { clearTimeout(t); finish = null; done(ok); };
    finish = () => end(true); t = setTimeout(() => end(false), 3000);
    start(end, () => { clearTimeout(t); t = setTimeout(() => end(true), ms); });
  });
  const viaPlayer = (src, rate) => wait((end, started) => {
    player.onended = () => end(true); player.onerror = () => end(false); player.onplaying = started;
    player.src = src; player.playbackRate = player.defaultPlaybackRate = rate;
    player.play().catch(() => end(false));
  }, 20000);
  async function viaContext(bytes, rate) {
    if (!ctx) return false;
    let sound; try { sound = await new Promise((ok, no) => ctx.decodeAudioData(bytes, ok, no)); } catch { return false; }
    return wait((end, started) => {
      if (ctx.state !== 'running') return end(false);
      node = ctx.createBufferSource(); node.buffer = sound; node.playbackRate.value = rate; node.connect(ctx.destination);
      node.onended = () => end(true); node.start(); started();
    }, 20000);
  }
  async function recorded(text, rate) {
    const c = clips.get(hash(text)), me = run;
    if (!c) return false;
    let buf; try { buf = await file(c[0]); } catch { return me !== run; }
    if (me !== run) return true;
    // بعض المتصفحات (زي سفاري) ممكن ترفض طريقة وتقبل التانية، فبنجرّب بالترتيب قبل ما نرجع لصوت الجهاز
    const bytes = buf.slice(c[1], c[1] + c[2]), r = Math.min(1.15, rate / .9);
    const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
    const tries = [() => viaPlayer('data:audio/mpeg;base64,' + base64(new Uint8Array(bytes)), r), () => viaPlayer(url, r), () => viaContext(bytes.slice(0), r)];
    let ok = false;
    for (const go of tries) { ok = await go(); if (ok || me !== run) break; player.pause(); }
    URL.revokeObjectURL(url);
    return ok || me !== run;
  }
  const ready = text => { const c = clips.get(hash(text)); if (c) file(c[0]).catch(() => {}); };

  async function one(text, rate) {
    const me = run, parts = text.split(', ');
    // تصريف زمن كامل: مالوش تسجيل واحد، فبنشغّل كل تصريف ورا التاني
    if (parts.length > 1 && !clips.has(hash(text)) && parts.every(p => clips.has(hash(p)))) {
      for (const p of parts) {
        await one(p, rate); if (me !== run) return;
        await new Promise(r => setTimeout(r, 250)); if (me !== run) return;
      }
      return;
    }
    if (await recorded(text, rate) || me !== run) return;
    return device(text, rate);
  }
  function device(text, rate) {
    return new Promise(done => {
      if (!synth) return done();
      const u = keep = new SpeechSynthesisUtterance(text);
      u.lang = 'it-IT'; u.rate = rate;
      if (voice) u.voice = voice;
      // بعض المتصفحات مابتبعتش onend، فبنحط حد أقصى للانتظار
      const t = setTimeout(done, 2500 + text.length * 160 / rate);
      u.onend = u.onerror = () => { clearTimeout(t); done(); };
      synth.speak(u);
    });
  }
  function stop() { run++; synth?.cancel(); player.pause(); try { node?.stop(); } catch {} node = null; finish?.(); }
  async function say(text, rate = .9) { stop(); await one(text, rate); }
  async function list(items, rate, onItem) {
    stop(); const me = run;
    for (const [i, x] of items.entries()) {
      if (me !== run) return false;
      onItem(i);
      for (const t of x) {
        await one(t, rate);
        if (me !== run) return false;
        await new Promise(r => setTimeout(r, 700));
      }
    }
    return me === run;
  }

  // قواعد القراءة الإيطالية بالترتيب
  const FOREIGN = /[jkwxy]/;
  const RULES = [
    [/^sch/, 'سك'], [/^sci(?=[aou])/, 'ش'], [/^sc(?=[ei])/, 'ش'],
    [/^cch/, 'كّ'], [/^cci(?=[aou])/, 'تّش'], [/^cc(?=[ei])/, 'تّش'],
    [/^ggh/, 'جّ'], [/^ggi(?=[aou])/, 'چّ'], [/^gg(?=[ei])/, 'چّ'],
    [/^ch/, 'ك'], [/^gh/, 'ج'], [/^ci(?=[aou])/, 'تش'], [/^c(?=[ei])/, 'تش'],
    [/^gli(?=[aeou])/, 'لي'], [/^gli/, 'لي'], [/^gn/, 'ني'],
    [/^gi(?=[aou])/, 'چ'], [/^g(?=[ei])/, 'چ'],
    [/^c?qu/, 'كو'], [/^zz/, 'تّس'], [/^z/, 'تس'], [/^h/, '']
  ];
  const ONE = { b:'ب', c:'ك', d:'د', f:'ف', g:'ج', l:'ل', m:'م', n:'ن', p:'پ', q:'ك', r:'ر', s:'س', t:'ت', v:'ڤ', a:'ا', e:'ي', i:'ي', o:'و', u:'و' };
  function arabic(word) {
    let s = word.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (FOREIGN.test(s) || !/[aeiou]/.test(s) || s === 'dna') return '';
    return s.split(/([ '])/).map(part => {
      if (part === ' ') return ' ';
      if (part === "'") return '';
      let out = '', rest = part, first = true;
      while (rest) {
        const r = RULES.find(([re]) => re.test(rest));
        if (r) { out += r[1]; rest = rest.replace(r[0], ''); }
        else {
          const c = rest[0];
          if (first && 'eiou'.includes(c)) out += c === 'e' || c === 'i' ? 'إي' : 'أو';
          else if (c === rest[1] && !'aeiou'.includes(c)) { out += (ONE[c] || '') + 'ّ'; rest = rest.slice(1); }
          else out += ONE[c] || '';
          rest = rest.slice(1);
        }
        first = false;
      }
      return out;
    }).join('');
  }
  return { say, list, stop, arabic, ready, hash };
})();
