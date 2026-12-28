"""تسجيل صوت الكلمات والجمل (Supertonic، صوت F1) وتجميعها في audio/*.mp3 وdata/audio.js.
node tools/audio-texts.js A1,A2 > g.json
python tools/audio.py make g.json cache SHARD SHARDS     # بيكمّل من مكان ما وقف
python tools/audio.py pack g.json cache
"""
import json, os, re, subprocess, sys, pathlib
cmd, src, cache = sys.argv[1:4]
G = json.load(open(src)); C = pathlib.Path(cache); C.mkdir(exist_ok=True)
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
    i, n = map(int, sys.argv[4:6])
    words = {g[0] for g in G if len(g[0].split()) < 4} | {g[k] for g in G for k in range(1, len(g), 2) if len(g[k].split()) < 3}
    T = supertonic.TTS(intra_op_num_threads=1); st = T.get_voice_style(VOICE); W = None
    norm = lambda t: re.sub(r'[^\w]', '', t.lower())
    # الكلمة وجملتها لكل المجموعات الأول، وبعدها جمل التكرار واحدة واحدة
    rounds = [[t for g in G for t in g[:2]]] + [[g[k] for g in G if len(g) > k] for k in range(2, max(map(len, G)))]
    todo = list(dict.fromkeys(t for r in rounds for t in r))[i::n]
    log = open(C / f'log{i}.txt', 'a')
    def tts(t, sp):
        a = T.synthesize(t, voice_style=st, lang='it', speed=sp, total_steps=STEPS)[0].reshape(-1)
        loud = np.where(abs(a) > .012 * max(1e-6, abs(a).max()))[0]
        a = a[max(0, loud[0] - 2200):loud[-1] + 5000]
        # الموديل ساعات بيهمهم بصوت واطي قبل الكلام (خصوصًا Gua/Gra)؛ لو أطول من .4 ثانية بيتقص
        F = T.sample_rate // 50; m = max(1e-6, abs(a).max())
        on = [k for k in range(0, len(a) - F, F) if np.sqrt((a[k:k + F] ** 2).mean()) > .04 * m]
        if on and on[0] > .4 * T.sample_rate: a = a[on[0] - 8 * F:]
        return a * (.8 / max(1e-6, abs(a).max()))
    def hear(a):
        global W
        W = W or WhisperModel('small', compute_type='int8', cpu_threads=1)
        x = np.interp(np.arange(0, len(a), T.sample_rate / 16000), np.arange(len(a)), a).astype('float32')
        return ' '.join(s.text for s in W.transcribe(np.pad(x, 1600), language='it', beam_size=2)[0]).strip()
    for t in todo:
        f = C / (h(t) + '.mp3')
        if f.exists(): continue
        if t in words:
            C1 = t[0].upper() + t[1:]; got = []
            for y, sp in ((C1, .95), (C1 + '.', .95), (C1 + '.', .85)):
                a = tts(y, sp); r = hear(a); got.append((a, r))
                if norm(r) == norm(t): break
            else: a = got[0][0]; print('?', t, [r for _, r in got], sep='\t', file=log, flush=True)
        else:
            a = tts(t, .95); d = len(a) / T.sample_rate
            if not .035 < d / len(t) < .16: print('len', t, round(d, 2), sep='\t', file=log, flush=True)
        tmp = f.with_suffix('.part')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(T.sample_rate), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '32k',
                        '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', tmp], input=a.astype('float32').tobytes(), check=True)
        tmp.rename(f)
else:
    out = pathlib.Path('audio'); out.mkdir(exist_ok=True)
    for p in out.glob('*.mp3'): p.unlink()
    seen, packs, cur, size = set(), [], [], 0
    def flush():
        global cur, size
        if cur:
            (out / f'{len(packs)}.mp3').write_bytes(b''.join(d for _, d in cur)); packs.append(' '.join(f'{k}:{b36(len(d))}' for k, d in cur))
        cur, size = [], 0
    for g in G:
        for t in g:
            k = h(t)
            if k in seen: continue
            seen.add(k); d = (C / (k + '.mp3')).read_bytes(); cur.append((k, d)); size += len(d)
        if size > 400_000: flush()
    flush()
    assert len(seen) == len({t for g in G for t in g}), 'hash clash'
    open('data/audio.js', 'w').write('// فهرس التسجيلات: كل سطر ملف في audio/، وكل خانة «بصمة النص:الطول بالبايت». بيتعمل من tools/audio.py\nwindow.AUDIO=' + json.dumps(packs, separators=(',\n', ':')) + ';\n')
    print(len(seen), 'clips', len(packs), 'packs')
