"""Ép.4 — découpe chaque MP3 de voix en répliques grâce à faster-whisper (timestamps par mot appariés au script),
resserre les silences, assemble dans l'ordre de ORDRE et écrit build/voice.wav + build/timeline.json (timing exact par mot)."""
import json, re, subprocess, os, difflib, unicodedata
import numpy as np
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, 'build'); os.makedirs(B, exist_ok=True)
SR = 44100; HOP = .01
VOIX = {'N': 'NARRATEUR', 'Z': 'ZEYRO', 'K': 'KUCHISAKE'}
ALIAS = {'K1b': 'K1'}
ORDRE = 'K1 Z1 N1 TITRE N2 N3 N4 N5 N6 N7 N8 K1b Z2 N9 K2 K3 Z3 N10 Z4 N11 Z5 N12 N13 Z6 N14 K4 Z7'.split()
GAP = {'K1': .05, 'Z1': .2, 'N1': .3, 'TITRE': .05, 'N3': .4, 'N8': .5, 'K1b': .6, 'Z2': .5, 'N9': .4, 'K2': .3, 'K3': .2, 'Z3': .3, 'Z4': .2,
       'N12': .3, 'N13': .6, 'Z6': .5, 'N14': .6, 'K4': 1.0, 'Z7': .5}
GAPK = .5
TITRE = 1.7
TEMPO = {'N': 1.25, 'Z': 1.2, 'K': 1.05}
# frontières vérifiées à la main (silences réels, temps après atempo) quand Whisper se perd sur les chuchotements
FORCE = {}
FORCE_B = {'N': {7: 25.95}}   # « Minuit » collé à la réplique précédente
MAXP = {'N': .2, 'Z': .26, 'K': .4}

def load(p, tempo, sr):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', f'atempo={tempo}', '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()
def regions(x, a, b, thr=-42):
    i0, i1 = int(a * SR), int(b * SR); y = x[i0:i1]; n = int(SR * HOP); m = len(y) // n
    if m == 0: return [[a, b]]
    e = 20 * np.log10(np.sqrt((y[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12)); v = e > thr; out = []; i = 0
    while i < m:
        if v[i]:
            j = i
            while j < m and v[j]: j += 1
            out.append([a + i * HOP, a + j * HOP]); i = j
        else: i += 1
    merged = []
    for r in out:
        if merged and r[0] - merged[-1][1] < .12: merged[-1][1] = r[1]
        else: merged.append(r)
    return [r for r in merged if r[1] - r[0] > .04] or [[a, b]]
SYN = {'zero': 'zeyro', 'zeiro': 'zeyro', 'zairo': 'zeyro', 'jnun': 'jnoun', 'djinia': 'djinniya', 'djinnia': 'djinniya', 'djinya': 'djinniya', 'kuchisakeonna': 'kuchisake', 'kuchisakeona': 'kuchisake', '6': 'six', '10': 'dix', '7': 'sept', '3': 'trois', '100': 'cent', '2': 'deux', 'court': 'cours', 'brose': 'grose'}
def norm(w):
    w = re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode())
    w = re.sub(r'(.)\1+', r'\1', w)          # « Zeyrooooo » -> « zeyro »
    return SYN.get(w, w)
def blocs_texte(nom):
    txt = open(os.path.join(HERE, 'voix', nom + '.txt')).read()
    return [t for t in (re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', b)).strip() for b in txt.split('[long pause]')) if t]

model = WhisperModel('medium', device='cpu', compute_type='int8')
data = {}
for code, nom in VOIX.items():
    p = os.path.join(HERE, 'audio', nom + '.mp3'); x = load(p, TEMPO[code], SR); x16 = load(p, TEMPO[code], 16000)
    textes = blocs_texte(nom)
    mots = [(b, w) for b, t in enumerate(textes) for w in t.split()]
    A = [norm(w) for _, w in mots]; t0 = [None] * len(mots); t1 = [None] * len(mots)
    best = None
    for prompt in (' '.join(textes), None):        # avec et sans prompt : on garde la transcription qui colle le mieux au script
        segs, _ = model.transcribe(x16, language='fr', word_timestamps=True, initial_prompt=prompt, beam_size=5, condition_on_previous_text=False)
        r = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
        sc = sum(bl.size for bl in difflib.SequenceMatcher(None, A, [q[0] for q in r], autojunk=False).get_matching_blocks())
        if best is None or sc > best[0]: best = (sc, r)
    rec = best[1]
    for blk in difflib.SequenceMatcher(None, A, [r[0] for r in rec], autojunk=False).get_matching_blocks():
        for k in range(blk.size): t0[blk.a + k], t1[blk.a + k] = rec[blk.b + k][1], rec[blk.b + k][2]
    ok = sum(v is not None for v in t0); idx = [i for i, v in enumerate(t0) if v is not None]; D = len(x) / SR
    for i in range(len(mots)):
        if t0[i] is not None: continue
        pi = max([j for j in idx if j < i], default=None); ni = min([j for j in idx if j > i], default=None)
        ta = t1[pi] if pi is not None else 0; tb = t0[ni] if ni is not None else D
        ia = pi if pi is not None else -1; ib = ni if ni is not None else len(mots)
        t0[i] = ta + (tb - ta) * (i - ia - 1) / (ib - ia - 1); t1[i] = ta + (tb - ta) * (i - ia) / (ib - ia - 1)
    print(f'{nom}: {ok}/{len(mots)} mots reconnus, {len(textes)} répliques')
    # bornes de chaque réplique = milieu du silence entre la dernière et la première syllabe
    deb = [min(t0[i] for i, (b, _) in enumerate(mots) if b == k) for k in range(len(textes))]
    fin = [max(t1[i] for i, (b, _) in enumerate(mots) if b == k) for k in range(len(textes))]
    # frontière entre deux répliques = milieu du plus long VRAI silence autour de la frontière Whisper
    n = int(SR * HOP); m = len(x) // n
    eng = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12))
    def frontiere(f0, d1):
        lo, hi = max(0, int((min(f0, d1) - .6) / HOP)), min(m, int((max(f0, d1) + .6) / HOP))
        best, i = None, lo
        while i < hi:
            if eng[i] < -45:
                j = i
                while j < hi and eng[j] < -45: j += 1
                c = (i + j) / 2 * HOP
                if best is None or (j - i) - abs(c - (f0 + d1) / 2) * 20 > best[0]: best = ((j - i) - abs(c - (f0 + d1) / 2) * 20, c)
                i = j
            else: i += 1
        return best[1] if best else (f0 + d1) / 2
    bornes = [0] + (FORCE[code] if code in FORCE else [FORCE_B.get(code, {}).get(k) or frontiere(fin[k - 1], deb[k]) for k in range(1, len(textes))]) + [D]
    for k in range(len(textes)):
        a, b = bornes[k], bornes[k + 1]
        rs = regions(x, a, b, -45)
        ws = [dict(w=w, t0=t0[i], t1=t1[i]) for i, (bb, w) in enumerate(mots) if bb == k]
        r0, r1 = rs[0][0], rs[-1][1]
        if ws[0]['t0'] < r0 - .3 or ws[-1]['t1'] > r1 + .3 or ws[-1]['t1'] < r0 or ws[0]['t0'] > r1:   # Whisper perdu : on répartit
            L = [len(w['w']) + 2 for w in ws]; tot = sum(L); c = r0
            for w, l in zip(ws, L): w['t0'] = c; c += (r1 - r0) * l / tot; w['t1'] = c
        data[f'{code}{k + 1}'] = (x, rs, ws, textes[k])

clips, words, voice, t = {}, [], [], 0.0
for c in ORDRE:
    gap = GAP.get(c, .28) * GAPK; voice.append(np.zeros(int(gap * SR), np.float32)); t += gap
    if c == 'TITRE':
        clips[c] = [round(t, 3), round(t + TITRE, 3)]; voice.append(np.zeros(int(TITRE * SR), np.float32)); t += TITRE; continue
    x, rs, ws, texte = data[ALIAS.get(c, c)]; mp = MAXP[c[0]]; pad = .05
    seg, carte, tl = [], [], 0.0       # carte : (début original, fin originale, début dans le clip)
    for k, (a, b) in enumerate(rs):
        a2, b2 = max(0, a - pad), min(len(x) / SR, b + pad)
        if k:
            prev = carte[-1][1]; g = min(max(a2 - prev, 0), mp); seg.append(np.zeros(int(g * SR), np.float32)); tl += g
            a2 = max(a2, prev)
        seg.append(x[int(a2 * SR):int(b2 * SR)]); carte.append((a2, b2, tl)); tl += b2 - a2
    def mappe(s):
        for k, (a, b, o) in enumerate(carte):
            if s < a: return o if k == 0 else min(o, carte[k - 1][2] + carte[k - 1][1] - carte[k - 1][0])
            if s <= b: return o + s - a
        a, b, o = carte[-1]; return o + b - a
    clips[c] = [round(t, 3), round(t + tl, 3)]
    for w in ws:
        a0, a1 = mappe(w['t0']), mappe(w['t1'])
        words.append(dict(w=w['w'], t0=round(t + a0, 3), t1=round(t + max(a1, a0 + .05), 3), clip=c))
    voice.append(np.concatenate(seg)); t += tl
voice.append(np.zeros(int(.8 * SR), np.float32)); t += .8
v = np.concatenate(voice); v = v / (np.abs(v).max() + 1e-9) * .89
open(os.path.join(B, 'voice.f32'), 'wb').write(v.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', os.path.join(B, 'voice.f32'), os.path.join(B, 'voice.wav')], check=True)
os.remove(os.path.join(B, 'voice.f32'))
json.dump({'duration': round(t, 3), 'clips': clips, 'words': words}, open(os.path.join(B, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
for c in ORDRE: print(c, clips[c], ' '.join(w['w'] for w in words if w['clip'] == c)[:70])
print('durée totale', round(t, 2), 's')
# ---------- enveloppe de la voix à 30 i/s (lip-sync des personnages) -> build/env.json ----------
import numpy as _np, wave
with wave.open(os.path.join(B, "voice.wav")) as _w:
    _sr = _w.getframerate(); _x = _np.frombuffer(_w.readframes(_w.getnframes()), _np.int16).astype(float) / 32767
    if _w.getnchannels() == 2: _x = _x.reshape(-1, 2).mean(1)
_hop = _sr // 30; _r = _np.array([_np.sqrt(_np.mean(_x[i * _hop:(i + 1) * _hop] ** 2)) for i in range(len(_x) // _hop)])
_r = _np.clip(_r / _np.percentile(_r[_r > .01], 90), 0, 1)
json.dump([round(float(v), 3) for v in _r], open(os.path.join(B, "env.json"), "w"))
