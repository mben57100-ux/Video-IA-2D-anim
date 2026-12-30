"""Recale le timing de chaque mot de build/timeline.json sur la vraie voix (faster-whisper, timestamps par mot).
Chaque réplique est transcrite seule ; les mots du script sont appariés aux mots reconnus (difflib),
les mots non reconnus sont interpolés entre leurs voisins."""
import json, os, re, difflib, unicodedata, subprocess
import numpy as np
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, 'build')
TL = json.load(open(os.path.join(B, 'timeline.json')))
SR = 16000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(B, 'voice.wav'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32)
m = WhisperModel('medium', device='cpu', compute_type='int8')
def norm(w): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode())
out = []
for c, (a, b) in TL['clips'].items():
    ws = [w for w in TL['words'] if w['clip'] == c]
    if not ws: continue
    a0 = max(0, a - .15); seg = x[int(a0 * SR):int((b + .25) * SR)]
    texte = ' '.join(w['w'] for w in ws)
    for retry in (0, 1):   # si la transcription guidée échoue (hallucination), on retente sans le texte
        segs, _ = m.transcribe(seg, language='fr', word_timestamps=True, initial_prompt=(None if retry else texte), beam_size=5, vad_filter=False, condition_on_previous_text=False)
        rec = [(norm(w.word), a0 + w.start, a0 + w.end) for s in segs for w in s.words if norm(w.word)]
        if len(rec) >= .5 * len(ws): break
    A = [norm(w['w']) for w in ws]; Bn = [r[0] for r in rec]
    t0 = [None] * len(ws); t1 = [None] * len(ws)
    for blk in difflib.SequenceMatcher(None, A, Bn, autojunk=False).get_matching_blocks():
        for k in range(blk.size): t0[blk.a + k], t1[blk.a + k] = rec[blk.b + k][1], rec[blk.b + k][2]
    ok = sum(v is not None for v in t0)
    # interpolation des trous (bornes : début/fin du clip)
    idx = [i for i, v in enumerate(t0) if v is not None]
    for i in range(len(ws)):
        if t0[i] is not None: continue
        p = max([j for j in idx if j < i], default=None); n = min([j for j in idx if j > i], default=None)
        ta = t1[p] if p is not None else a; tb = t0[n] if n is not None else b
        ia = p if p is not None else -1; ib = n if n is not None else len(ws)
        fr0 = (i - ia - 1 + .0) / (ib - ia - 1); fr1 = (i - ia) / (ib - ia - 1)
        t0[i], t1[i] = ta + (tb - ta) * fr0, ta + (tb - ta) * fr1
    for i, w in enumerate(ws): w['t0'], w['t1'] = round(t0[i], 3), round(max(t1[i], t0[i] + .05), 3)
    print(f'{c}: {ok}/{len(ws)} mots calés | {" ".join(r[0] for r in rec)[:90]}')
json.dump(TL, open(os.path.join(B, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
