"""Ép.5 — assemble les répliques ElevenLabs (audio_ia/*.mp3) dans l'ordre du montage : léger atempo, silences resserrés,
timing exact de chaque mot (faster-whisper aligné sur le texte du script) -> build/voice.wav + build/timeline.json + build/env.json"""
import json, re, subprocess, os, difflib, unicodedata, wave
import numpy as np
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, 'build'); os.makedirs(B, exist_ok=True)
SR = 44100; HOP = .01
FICH = {'N': 'NARRATEUR', 'Z': 'ZEYRO', 'W': 'WENDIGO', 'M': 'MAMAN'}
TEMPO = {'N': 1.33, 'Z': 1.34, 'W': 1.1, 'M': 1.12}
MAXP = {'N': .14, 'Z': .16, 'W': .22, 'M': .3}
# ordre du montage ; FIGHT = combat sans voix (N9 « Trois coups » posé dessus) ; M1b = rappel de la fausse voix
ORDRE = 'M1 N1 N2 TITRE N3 Z1 N4 N5 N6 N7 M1b Z2 W1 Z3 Z4 N8 W2 Z5 N9 FIGHT W3 Z6 N10 M2 Z7 N11 M3 Z8 W4 N12 N13'.split()
ALIAS = {'M1b': 'M1'}
GAP = {'M1': 0.18, 'N1': 0.30, 'N2': 0.12, 'TITRE': 0.03, 'N3': 0.09, 'M1b': 0.30, 'Z2': 0.15, 'W1': 0.09, 'Z3': 0.21, 'N8': 0.15, 'W2': 0.12, 'Z5': 0.12,
       'N9': 0.15, 'FIGHT': 0.00, 'W3': 0.18, 'N10': 0.24, 'M2': 0.24, 'Z7': 0.24, 'N11': 0.30, 'M3': 0.18, 'W4': 0.18, 'N12': 0.30, 'N13': 0.12}
# v4 : règle n°1, lore et N8 supprimés (clips de durée nulle : la scène garde ses repères) ; COUPE = (premier mot gardé, dernier mot gardé)
VIDE = ('N6', 'N8'); COUPE = {'N4': ('trois', None), 'N7': ('sil', None), 'N10': (None, 'neige')}
ACC, ACCD = ('Z5', 'jvais'), 2.35                                          # accroche : cette réplique ouvre la vidéo (clip T0)
LONG = {'TITRE': 1.0, 'FIGHT': 7.2}
def load(p, tempo):
    af = f'atempo={tempo}' if tempo != 1 else 'anull'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def serre(x, maxp, thr=-44):
    n = int(SR * HOP); m = len(x) // n
    e = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12)); v = e > thr
    idx = np.where(v)[0]
    if not len(idx): return x
    a, b = max(0, idx[0] - 4), min(m, idx[-1] + 8)
    out, i, sil = [], a, 0
    while i < b:
        if v[i]: out.append(x[i * n:(i + 1) * n]); sil = 0
        else:
            sil += HOP
            if sil <= maxp: out.append(x[i * n:(i + 1) * n])
        i += 1
    return np.concatenate(out)
def norm(w):
    w = re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode())
    return {'zero': 'zeyro', '0': 'zeyro', '3': 'trois', '2': 'deux', '200': 'deux', '1': 'un'}.get(w, w)
def textes(nom):
    L = [l.strip() for l in open(os.path.join(HERE, 'voix', nom + '.txt')).read().split('\n') if l.strip() and l.strip() != '[long pause]']
    return [re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', l)).strip() for l in L]
model = WhisperModel('small', device='cpu', compute_type='int8')
clips, words, voice, t = {}, [], [], 0.0
for c in ORDRE:
    if c in VIDE: clips[c] = [round(t, 3)] * 2; continue
    g = GAP.get(c, .12); voice.append(np.zeros(int(g * SR), np.float32)); t += g
    if c in LONG:
        clips[c] = [round(t, 3), round(t + LONG[c], 3)]; voice.append(np.zeros(int(LONG[c] * SR), np.float32)); t += LONG[c]; continue
    r = ALIAS.get(c, c); code, k = r[0], int(r[1:])
    x = serre(load(os.path.join(HERE, 'audio_ia', f'{FICH[code]}_{k:02d}.mp3'), TEMPO[code]), MAXP[code])
    if c == 'M1b': x = x * .8
    texte = textes(FICH[code])[k - 1]; mots = texte.split()
    x16 = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
    segs, _ = model.transcribe(x16, language='fr', word_timestamps=True, initial_prompt=texte, condition_on_previous_text=False)
    rec = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    A = [norm(w) for w in mots]; t0 = [None] * len(mots); t1 = [None] * len(mots)
    for bl in difflib.SequenceMatcher(None, A, [q[0] for q in rec], autojunk=False).get_matching_blocks():
        for j in range(bl.size): t0[bl.a + j], t1[bl.a + j] = rec[bl.b + j][1], rec[bl.b + j][2]
    D = len(x) / SR; ok = [i for i, v in enumerate(t0) if v is not None]
    for i in range(len(mots)):
        if t0[i] is not None: continue
        pi = max([j for j in ok if j < i], default=None); ni = min([j for j in ok if j > i], default=None)
        ta = t1[pi] if pi is not None else 0; tb = t0[ni] if ni is not None else D; ia = pi if pi is not None else -1; ib = ni if ni is not None else len(mots)
        t0[i] = ta + (tb - ta) * (i - ia - 1) / (ib - ia - 1); t1[i] = ta + (tb - ta) * (i - ia) / (ib - ia - 1)
    if c in COUPE:                                                        # coupe au creux de volume le plus proche du mot
        d0, d1 = COUPE[c]; creux = lambda s0: min((max(0, s0 + k * .005) for k in range(-24, 9)), key=lambda q: float(np.abs(x[int(q * SR):int((q + .012) * SR)]).mean()))
        i0 = A.index(d0) if d0 else 0; i1 = A.index(d1) if d1 else len(A) - 1
        a = creux(t0[i0]) if d0 else 0; b = min(D, creux(t0[i1 + 1])) if d1 else D
        x = x[int(a * SR):int(b * SR)].copy(); fd = int(.01 * SR); x[:fd] *= np.linspace(0, 1, fd); x[-fd:] *= np.linspace(1, 0, fd); D = len(x) / SR
        mots, t0, t1 = mots[i0:i1 + 1], [max(0, q - a) for q in t0[i0:i1 + 1]], [min(D, q - a) for q in t1[i0:i1 + 1]]
    clips[c] = [round(t, 3), round(t + D, 3)]
    for i, w in enumerate(mots):
        if not norm(w): continue
        words.append(dict(w=w, t0=round(t + t0[i], 3), t1=round(t + max(t1[i], t0[i] + .05), 3), clip=c))
    voice.append(x); t += D
    print(c, clips[c], f'{len(ok)}/{len(mots)}', texte[:60])
voice.append(np.zeros(int(.5 * SR), np.float32)); t += .5
v = np.concatenate(voice)
aw = [w for w in words if w['clip'] == ACC[0]]; k = next(i for i, w in enumerate(aw) if norm(w['w']) == ACC[1]); a0 = aw[k]['t0'] - .04; a1 = clips[ACC[0]][1]
x = v[int(a0 * SR):int(a1 * SR)].copy(); fd = int(.01 * SR); x[:fd] *= np.linspace(0, 1, fd); v = np.concatenate([x, np.zeros(int(ACCD * SR) - len(x), np.float32), v])
tete = [dict(w, t0=round(w['t0'] - a0, 3), t1=round(w['t1'] - a0, 3), clip='T0') for w in aw[k:]]
for w in words: w['t0'] = round(w['t0'] + ACCD, 3); w['t1'] = round(w['t1'] + ACCD, 3)
clips = {'T0': [0, ACCD], **{c: [round(q + ACCD, 3) for q in e] for c, e in clips.items()}}; words = tete + words; t += ACCD
v = v / (np.abs(v).max() + 1e-9) * .89
with wave.open(os.path.join(B, 'voice.wav'), 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((v * 32767).astype(np.int16).tobytes())
json.dump({'duration': round(t, 3), 'clips': clips, 'words': words}, open(os.path.join(B, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
hop = SR // 30; r = np.array([np.sqrt(np.mean(v[i * hop:(i + 1) * hop] ** 2)) for i in range(len(v) // hop)])
r = np.clip(r / np.percentile(r[r > .01], 90), 0, 1); json.dump([round(float(q), 3) for q in r], open(os.path.join(B, 'env.json'), 'w'))
print('durée totale', round(t, 2), 's')
