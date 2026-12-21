"""Découpe chaque MP3 de voix en blocs (séparés par [long pause]), resserre les silences, assemble dans l'ordre
de ORDRE.md et estime le timing des mots -> build/voice.wav + build/timeline.json
Découpage : programmation dynamique sur les silences, guidée par la longueur du texte de chaque bloc."""
import json, re, subprocess, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, 'build'); os.makedirs(B, exist_ok=True)
SR = 44100; HOP = .01
VOIX = {'N': 'NARRATEUR', 'Z': 'ZEYRO', 'G': 'GHOULA', 'M': 'MEME'}
ORDRE = 'G1 N1 TITRE Z1 N2 N3 N4 N5 M1 N6 G2 Z2 N7 G3 N8 Z3 G4 N9 G5 Z4 N10 M2 Z5 M3 N11 G6 G7 N12 Z6'.split()
# silence avant chaque réplique (s) ; défaut 0.28
GAP = {'G1': .15, 'N1': .35, 'TITRE': 0, 'Z1': .25, 'M1': .4, 'N6': .45, 'G2': .35, 'Z2': .35, 'N7': .4, 'N8': .25, 'Z3': .25, 'G4': .2, 'N9': .3,
       'G5': .4, 'Z4': .3, 'N10': .35, 'M2': .5, 'Z5': .2, 'N11': .4, 'G6': .35, 'G7': .2, 'N12': .9, 'Z6': .7}
TITRE = 1.4        # durée du générique-éclair (sans voix)
TEMPO = {'N': 1.22, 'Z': 1.14, 'G': 1.12, 'M': 1.15}   # accélération légère (rythme TikTok, ton conservé)
MAXP = {'N': .26, 'Z': .32, 'G': .3, 'M': .3}   # pause interne max dans un bloc
MAXP_BLOC = {'N11': .6}                         # « clac… clac… clac » : on garde les silences

def load(p, tempo=1.0):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', f'atempo={tempo}', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()
def regions(x, thr=-42):
    n = int(SR * HOP); m = len(x) // n; e = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12))
    v = e > thr; out = []; i = 0
    while i < m:
        if v[i]:
            j = i
            while j < m and v[j]: j += 1
            out.append([i * HOP, j * HOP]); i = j
        else: i += 1
    merged = []
    for r in out:
        if merged and r[0] - merged[-1][1] < .12: merged[-1][1] = r[1]
        else: merged.append(r)
    return [r for r in merged if r[1] - r[0] > .05]
def blocs_texte(nom):
    txt = open(os.path.join(HERE, 'voix', nom + '.txt')).read()
    return [re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', b)).strip() for b in txt.split('[long pause]')]
def decoupe(regs, textes):
    """choisit len(textes)-1 frontières parmi les silences entre régions"""
    n = len(textes); L = np.array([max(len(t), 4) for t in textes], float)
    parle = sum(r[1] - r[0] for r in regs); k_rate = parle / L.sum()
    R = len(regs); INF = 1e18
    # cout(i, j) : bloc = régions i..j-1 ; écart à la durée attendue + bonus pour les grands silences aux frontières
    def dur(i, j): return regs[j - 1][1] - regs[i][0]
    best = [[INF] * (R + 1) for _ in range(n + 1)]; prv = [[-1] * (R + 1) for _ in range(n + 1)]
    best[0][0] = 0
    for b in range(1, n + 1):
        for j in range(b, R + 1):
            for i in range(b - 1, j):
                if best[b - 1][i] >= INF: continue
                exp = L[b - 1] * k_rate
                c = ((dur(i, j) - exp) / max(exp, .6)) ** 2
                if j < R: c -= 6 * (regs[j][0] - regs[j - 1][1])          # gros silence après le bloc = frontière probable
                v = best[b - 1][i] + c
                if v < best[b][j]: best[b][j] = v; prv[b][j] = i
    cuts = []; j = R
    for b in range(n, 0, -1): i = prv[b][j]; cuts.append((i, j)); j = i
    return cuts[::-1]

clips, words, voice, t = {}, [], [], 0.0
data = {}
for code, nom in VOIX.items():
    x = load(os.path.join(HERE, 'audio', nom + '.mp3'), TEMPO[code]); regs = regions(x); textes = blocs_texte(nom)
    cuts = decoupe(regs, textes)
    for b, (i, j) in enumerate(cuts):
        data[f'{code}{b + 1}'] = (x, regs[i:j], textes[b])
    print(nom, [(f'{code}{b+1}', round(regs[j-1][1] - regs[i][0], 2), len(textes[b])) for b, (i, j) in enumerate(cuts)])

def mot_timings(rs, texte, t0):
    """répartit les mots du texte sur les régions parlées (proportionnel au nombre de lettres)"""
    ws = texte.split(); lettres = np.array([max(len(re.sub(r'[^\wÀ-ÿ]', '', w)), 1) + 1.5 for w in ws], float)
    tot = sum(b - a for a, b in rs); cum = np.concatenate([[0], np.cumsum(lettres)]) / lettres.sum() * tot
    def at(s):
        for a, b in rs:
            if s <= b - a + 1e-9: return a + s
            s -= b - a
        return rs[-1][1]
    return [{'w': w, 't0': round(t0 + at(cum[k]), 3), 't1': round(t0 + at(cum[k + 1]), 3)} for k, w in enumerate(ws)]

for c in ORDRE:
    gap = GAP.get(c, .14) * .75
    voice.append(np.zeros(int(gap * SR), np.float32)); t += gap
    if c == 'TITRE':
        clips[c] = [t, t + TITRE]; voice.append(np.zeros(int(TITRE * SR), np.float32)); t += TITRE; continue
    x, rs, texte = data[c]; mp = MAXP_BLOC.get(c, MAXP[c[0]]); pad = .05
    seg, nrs, tl = [], [], 0.0
    for k, (a, b) in enumerate(rs):
        a2, b2 = max(0, a - pad), min(len(x) / SR, b + pad)
        if k: g = min(max(a2 - (rs[k - 1][1] + pad), 0), mp); seg.append(np.zeros(int(g * SR), np.float32)); tl += g
        seg.append(x[int(a2 * SR):int(b2 * SR)]); nrs.append([tl + (a - a2), tl + (a - a2) + (b - a)]); tl += b2 - a2
    y = np.concatenate(seg)
    clips[c] = [round(t, 3), round(t + tl, 3)]
    words += [dict(wd, clip=c) for wd in mot_timings(nrs, texte, t)]
    voice.append(y); t += tl
voice.append(np.zeros(int(.8 * SR), np.float32)); t += .8
v = np.concatenate(voice); v = v / (np.abs(v).max() + 1e-9) * .89
open(os.path.join(B, 'voice.f32'), 'wb').write(v.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', os.path.join(B, 'voice.f32'), os.path.join(B, 'voice.wav')], check=True)
os.remove(os.path.join(B, 'voice.f32'))
json.dump({'duration': round(t, 3), 'clips': clips, 'words': words}, open(os.path.join(B, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
print('durée totale', round(t, 2), 's')

# ---------- enveloppe de la voix à 30 i/s (lip-sync des personnages) -> build/env.json ----------
import numpy as _np, wave
with wave.open(os.path.join(B, "voice.wav")) as _w:
    _sr = _w.getframerate(); _x = _np.frombuffer(_w.readframes(_w.getnframes()), _np.int16).astype(float) / 32767
    if _w.getnchannels() == 2: _x = _x.reshape(-1, 2).mean(1)
_hop = _sr // 30; _r = _np.array([_np.sqrt(_np.mean(_x[i * _hop:(i + 1) * _hop] ** 2)) for i in range(len(_x) // _hop)])
_r = _np.clip(_r / _np.percentile(_r[_r > .01], 90), 0, 1)
json.dump([round(float(v), 3) for v in _r], open(os.path.join(B, "env.json"), "w"))
