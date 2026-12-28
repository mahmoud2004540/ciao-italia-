"""تسجيل صوت الكلمات والجمل (Supertonic، صوت F1) وتجميعها في audio/*.mp3 وdata/audio.js.
for l in A1,A2 B1 B2 C1 C2 verbs; do node tools/audio-texts.js $l > $l.json; done
SHARD=0/4 python tools/audio.py make cache B1.json     # بيكمّل من مكان ما وقف
python tools/audio.py pack cache A1,A2.json B1.json ... # بنفس الترتيب دايمًا، عشان الملفات القديمة ماتتغيرش
"""
import json, os, re, subprocess, sys, pathlib
cmd, cache, *src = sys.argv[1:]
L = [json.load(open(x)) for x in src]; G = [g for x in L for g in x]; C = pathlib.Path(cache); C.mkdir(exist_ok=True)
VOICE, STEPS = 'F1', 6

def b36(n):
    s = ''
    while True:
        n, r = divmod(n, 36); s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
        if not n: return s
def h(t):  # نفس الدالة اللي في js/speech.js
    a, b = 5381, 52711
    for c in t:
        k = ord(c); a = (a * 33 & 0xffffffff) ^ k; b = (b * 31 + k) & 0xffffffff
    return b36(a) + b36(b)

if cmd == 'make':
    import numpy as np, supertonic
    from faster_whisper import WhisperModel
    i, n = map(int, os.environ['SHARD'].split('/'))
    # كلمة أو تعبير قصير: بيتراجع بالتعرّف على الكلام. الجمل بتتراجع بمدتها
    words = {g[0] for g in G if len(g[0].split()) < 4} | {t for g in G for t in g if len(t.split()) < 3}
    T = supertonic.TTS(intra_op_num_threads=1); st = T.get_voice_style(VOICE); W = WhisperModel('small', compute_type='int8', cpu_threads=1)
    norm = lambda t: re.sub(r'[^\w]', '', t.lower())
    todo = [t for t in list(dict.fromkeys(t for g in G for t in g))[i::n] if not (C / (h(t) + '.mp3')).exists()]
    log = open(C / f'log{i}.txt', 'a')
    def tts(t, sp, steps=STEPS):
        a = T.synthesize(t, voice_style=st, lang='it', speed=sp, total_steps=steps)[0].reshape(-1)
        loud = np.where(abs(a) > .012 * max(1e-6, abs(a).max()))[0]
        a = a[max(0, loud[0] - 2200):loud[-1] + 5000]
        # الموديل ساعات بيهمهم بصوت واطي قبل الكلام (خصوصًا Gua/Gra)؛ لو أطول من .4 ثانية بيتقص
        F = T.sample_rate // 50; m = max(1e-6, abs(a).max())
        on = [k for k in range(0, len(a) - F, F) if np.sqrt((a[k:k + F] ** 2).mean()) > .04 * m]
        if on and on[0] > .4 * T.sample_rate: a = a[on[0] - 8 * F:]
        return a * (.8 / m)
    x16 = lambda a: np.interp(np.arange(0, len(a), T.sample_rate / 16000), np.arange(len(a)), a).astype('float32')
    def hear(clips):
        x = np.concatenate([np.pad(x16(a), (1600, 8000)) for a in clips])
        return ' '.join(s.text for s in W.transcribe(x, language='it', beam_size=2)[0]).strip()
    def save(t, a):
        f = C / (h(t) + '.mp3'); tmp = f.with_suffix('.part')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(T.sample_rate), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '32k',
                        '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', tmp], input=a.astype('float32').tobytes(), check=True)
        tmp.rename(f)
    cap = lambda t: t[0].upper() + t[1:]
    def word(t):  # كلمات G ساعات بتطلع فيها همهمة أو تكرار: بناخد أقصر محاولة سليمة
        a = tts(cap(t), .95); want = .053 * (len(t) + 6) * T.sample_rate
        if t[0] not in 'gG' or len(a) < 1.3 * want: return a
        low = t[0].lower() + t[1:]
        return min((b for b in [a] + [tts(y, sp, k) for y in (low, low + '.', cap(t) + '!') for sp, k in ((.95, 6), (1, 10))] if len(b) > .6 * want), key=len, default=a)
    def check(batch):  # بنسمع 6 كلمات مرة واحدة (أسرع)، واللي ما بانش بيتسمع لوحده ويتعاد
        full = hear([a for _, a in batch]); parts = {norm(x) for x in re.split(r'[\s,.!?;]+', full)}; run = norm(full)
        for t, a in batch:
            k = norm(t)
            if not (k in parts or (len(t.split()) > 1 and k in run)):
                got = [hear([a])]
                for y, sp, steps in ((cap(t) + '.', .95, 8), (cap(t) + '.', .85, 10)):
                    if norm(got[-1]) == k: break
                    b = tts(y, sp, steps); got.append(hear([b]))
                    if norm(got[-1]) == k or len(b) < .6 * len(a): a = b
                if norm(got[-1]) != k: print('?', t, got, sep='\t', file=log, flush=True)
            save(t, a)
    def sentence(t):
        a = tts(t, .95); want = .053 * (len(t) + 6) * T.sample_rate
        if len(a) > (1.17 if re.match('G(ua|ra)', t) else 1.5) * want and not re.search(r'\d', t):
            more = [a] + [tts(y, sp, k) for y in (t, t.replace("'", ' '), t[0].lower() + t[1:]) for sp, k in ((.95, 8), (1, 10))]
            a = min((b for b in more if len(b) > .7 * want), key=len, default=a)
            if len(a) > 1.5 * want: print('long', t, round(len(a) / T.sample_rate, 2), sep='\t', file=log, flush=True)
        elif len(a) < .6 * want: print('short', t, round(len(a) / T.sample_rate, 2), sep='\t', file=log, flush=True)
        save(t, a)
    batch = []
    for t in todo:
        if t not in words: sentence(t); continue
        batch.append((t, word(t)))
        if len(batch) == 6: check(batch); batch = []
    if batch: check(batch)
else:
    out = pathlib.Path('audio'); out.mkdir(exist_ok=True)
    for p in out.glob('*.mp3'): p.unlink()
    seen, packs, cur, size = set(), [], [], 0
    def flush():
        global cur, size
        if cur:
            (out / f'{len(packs)}.mp3').write_bytes(b''.join(d for _, d in cur)); packs.append(' '.join(f'{k}:{b36(len(d))}' for k, d in cur))
        cur, size = [], 0
    for n, x in enumerate(L):
        for g in x:
            for t in g:
                k = h(t)
                if k in seen: continue
                seen.add(k); d = (C / (k + '.mp3')).read_bytes(); cur.append((k, d)); size += len(d)
            if size > (800_000 if n else 400_000): flush()
        flush()
    assert len(seen) == len({t for g in G for t in g}), 'hash clash'
    open('data/audio.js', 'w').write('// فهرس التسجيلات: كل سطر ملف في audio/، وكل خانة «بصمة النص:الطول بالبايت». بيتعمل من tools/audio.py\nwindow.AUDIO=' + json.dumps(packs, separators=(',\n', ':')) + ';\n')
    print(len(seen), 'clips', len(packs), 'packs')
