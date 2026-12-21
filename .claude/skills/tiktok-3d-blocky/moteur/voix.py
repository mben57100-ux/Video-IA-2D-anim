"""Voix -> minutage mot par mot. Un fichier par réplique dans <projet>/voix/<id>.(mp3|wav|m4a) (ElevenLabs).
À défaut, voix provisoire Piper si PIPER_DIR est défini."""
import json, os, re, subprocess, glob
import numpy as np
SR = 44100

def lire(f):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).copy()

_tts = None
def provisoire(txt, voix):
    global _tts
    from piper import PiperVoice, SynthesisConfig
    if _tts is None: _tts = PiperVoice.load(glob.glob(os.environ["PIPER_DIR"] + "/*.onnx")[0])
    c = list(_tts.synthesize(txt, SynthesisConfig(speaker_id=0 if voix == "femme" else 1, length_scale=.9)))
    x = np.concatenate([k.audio_float_array for k in c]); n = int(len(x) * SR / c[0].sample_rate)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)

def enveloppe(x, pas=.01):
    n = int(SR * pas); m = len(x) // n
    return np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12)

def nettoie(x):
    e = enveloppe(x); v = np.where(e > e.max() * .03)[0]
    x = x[max(0, v[0] - 3) * SR // 100:(v[-1] + 8) * SR // 100]
    e = enveloppe(x); r = np.sqrt((e[e > e.max() * .1] ** 2).mean())
    return np.clip(x * (.14 / r), -.95, .95)

def syllabes(m): return max(1, len(re.findall(r"[aeiouyàâäéèêëîïôöùûüœ]+", re.sub(r"e[s]?$", "", m.lower().strip(".,!?…:;»«\"")) or "a")))

def mots(txt, x):
    """[(mot, début, fin)] : cale les groupes de ponctuation sur les silences, puis répartit par syllabes."""
    W = re.sub(r"\s+([!?:;»])", "\u00a0\\1", txt).split(" "); W = [w for w in W if w]
    G = [[]]
    for w in W:
        G[-1].append(w)
        if w[-1] in ".,!?…:;" and w is not W[-1]: G.append([])
    G = [g for g in G if g]
    e = enveloppe(x); mu = e < e.max() * .05; sil = []; i = 0
    while i < len(mu):
        j = i
        while j < len(mu) and mu[j]: j += 1
        if j - i >= 9 and i > 0 and j < len(mu): sil.append((i / 100, j / 100))
        i = max(j, i + 1)
    D = len(x) / SR
    if len(sil) >= len(G) - 1:
        sil = sorted(sorted(sil, key=lambda s: s[0] - s[1])[:len(G) - 1])
        B = list(zip([0] + [s[1] for s in sil], [s[0] for s in sil] + [D]))
    else:
        tot = sum(syllabes(w) for w in W); a = 0; B = []
        for g in G: b = a + D * sum(map(syllabes, g)) / tot; B.append((a, b)); a = b
    out = []
    for g, (a, b) in zip(G, B):
        n = sum(syllabes(w) + .35 for w in g)
        for w in g: c = a + (b - a) * (syllabes(w) + .35) / n; out.append((w, round(a, 3), round(c, 3))); a = c
    return out

def prepare(H, projet):
    """Retourne la chronologie : plans [{nom, debut, duree, mots, audio}] et la piste voix."""
    os.makedirs(projet, exist_ok=True); plans = []; T = 0.; piste = []
    for p in H.PLANS:
        t = p.get("avant", .08); ms = []; plage = []
        for r in p.get("repliques", []):
            f = [q for e in ("mp3", "wav", "m4a") for q in glob.glob(f"{projet}/voix/{r['id']}.{e}")]
            if f: x = lire(f[0])
            elif "PIPER_DIR" in os.environ: x = provisoire(r.get("dire", r["texte"]), r.get("voix", "homme"))
            else: raise SystemExit(f"Voix manquante : {projet}/voix/{r['id']}.mp3")
            x = nettoie(x); qui = r.get("qui", "narrateur")
            for m, a, b in mots(r["texte"], x): ms.append(dict(m=m, a=t + a, b=t + b, qui=qui))
            plage.append((qui, t, t + len(x) / SR)); piste.append((T + t, x)); t += len(x) / SR + r.get("pause", .12)
        d = round((max(t + p.get("apres", .1), p.get("min", 0))) * H.FPS) / H.FPS
        plans.append(dict(nom=p["nom"], debut=T, duree=d, mots=ms, parle=plage)); T += d
    y = np.zeros(int(T * SR) + SR // 10, np.float32)
    for a, x in piste: i = int(a * SR); n = min(len(x), len(y) - i); y[i:i + n] += x[:n]
    json.dump(plans, open(f"{projet}/chronologie.json", "w"), ensure_ascii=False, indent=1)
    np.save(f"{projet}/voix.npy", y)
    return plans
