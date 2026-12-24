"""Ép.6 — ouverture : assemble audio_ia/*.mp3, silences resserrés, mots alignés (whisper) -> build/voice.wav, timeline.json, env.json"""
import json, re, subprocess, os, difflib, unicodedata, wave
import numpy as np
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, 'build'); os.makedirs(B, exist_ok=True); SR = 44100
T = {'N1': "Les grands-mères apprennent qu'une [seule]R règle aux enfants.", 'G1': "Si une belle femme t'appelle près de la [rivière…]R tu [cours !]R",
     'N2': "Elle, c'est [Aïcha]R [Kandicha.]R La plus belle femme que t'as jamais vue…", 'N3': "Jusqu'à ce que tu regardes ses pieds. Des [sabots]R de [chèvre.]R",
     'N4': "Elle attire les hommes au bord de l'eau… et personne les a [jamais]R revus.", 'N5': "Sauf que ce soir… elle a appelé [Zeyro.]R",
     'A1': "Viens… approche…", 'Z1': "[Flemme.]R Viens, toi.", 'N6': "Personne lui avait jamais dit [« flemme ».]R"}
TEMPO = {'N': 1.33, 'G': 1.08, 'A': 1.02, 'Z': 1.25}; MAXP = {'N': .15, 'G': .28, 'A': .3, 'Z': .18}
GAP = {'N1': .15, 'G1': .12, 'N2': .3, 'N3': .1, 'N4': .3, 'N5': .2, 'A1': .3, 'Z1': .3, 'N6': .35}
def norm(w): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode())
def load(c):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{HERE}/audio_ia/{c}.mp3', '-af', f'atempo={TEMPO[c[0]]}', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    n = 441; m = len(x) // n; v = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12)) > -44; i = np.where(v)[0]; out = []; s = 0
    for q in range(max(0, i[0] - 4), min(m, i[-1] + 9)):
        s = 0 if v[q] else s + .01
        if s <= MAXP[c[0]]: out.append(x[q * n:(q + 1) * n])
    x = np.concatenate(out); return x / np.sqrt((x ** 2).mean()) * .12
model = WhisperModel('small', device='cpu', compute_type='int8'); clips, words, voix, t = {}, [], [], 0.
for c in T:
    x = load(c); D = len(x) / SR; voix.append(np.zeros(int(GAP[c] * SR), np.float32)); t += GAP[c]
    mots = [(re.sub(r'\]R?|\[', '', m), 'R' if ']R' in m or '[' in m else None) for m in re.sub(r'\[« flemme »\.\]R', '[«\u00a0flemme\u00a0».]R', T[c]).split(' ')]
    texte = ' '.join(m[0] for m in mots); x16 = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
    rec = [(norm(w.word), w.start, w.end) for s in model.transcribe(x16, language='fr', word_timestamps=True, initial_prompt=texte, condition_on_previous_text=False)[0] for w in s.words if norm(w.word)]
    A = [norm(m[0]) for m in mots]; a = [None] * len(A); b = [None] * len(A)
    for bl in difflib.SequenceMatcher(None, A, [r[0] for r in rec], autojunk=False).get_matching_blocks():
        for j in range(bl.size): a[bl.a + j], b[bl.a + j] = rec[bl.b + j][1:]
    ok = [i for i, v in enumerate(a) if v is not None]
    for i in range(len(A)):
        if a[i] is None:
            p = max([j for j in ok if j < i], default=-1); n = min([j for j in ok if j > i], default=len(A)); ta = b[p] if p >= 0 else 0; tb = a[n] if n < len(A) else D
            a[i] = ta + (tb - ta) * (i - p - 1) / (n - p - 1); b[i] = ta + (tb - ta) * (i - p) / (n - p - 1)
    clips[c] = [round(t, 3), round(t + D, 3)]; print(c, clips[c], f'{len(ok)}/{len(A)}')
    for i, m in enumerate(mots): words.append(dict(w=m[0], t0=round(t + a[i], 3), t1=round(t + max(b[i], a[i] + .05), 3), clip=c, **({'color': m[1]} if m[1] else {})))
    voix.append(x); t += D
voix.append(np.zeros(int(1.0 * SR), np.float32)); t += 1.0; v = np.concatenate(voix); v = v / np.abs(v).max() * .89
with wave.open(f'{B}/voice.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((v * 32767).astype(np.int16).tobytes())
json.dump({'duration': round(t, 3), 'clips': clips, 'words': words}, open(f'{B}/timeline.json', 'w'), ensure_ascii=False, indent=1)
h = SR // 30; r = np.array([np.sqrt((v[i * h:(i + 1) * h] ** 2).mean()) for i in range(len(v) // h)]); json.dump([round(float(q), 3) for q in np.clip(r / np.percentile(r[r > .01], 90), 0, 1)], open(f'{B}/env.json', 'w')); print('total', round(t, 2))
