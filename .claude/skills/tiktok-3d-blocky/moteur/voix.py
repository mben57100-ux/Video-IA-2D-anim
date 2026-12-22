"""Voix -> minutage mot par mot. Un fichier par réplique dans <projet>/voix/<id>.(mp3|wav|m4a) (ElevenLabs).
À défaut, voix provisoire Piper si PIPER_DIR est défini."""
import json, os, re, subprocess, glob
import numpy as np
SR = 44100

def lire(f, vitesse=1.):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", f"atempo={vitesse}", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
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
    os.makedirs(projet, exist_ok=True); plans = []; T = 0.; piste = []; music = []; tau = 0.; suite = False
    for p in H.PLANS:
        t = p.get("avant", .08); ms = []; plage = []; amp = {}
        for r in p.get("repliques", []):
            if "duree" in r:                 # passage chanté : la musique remplace la voix
                q = r.get("qui", "chanson"); G = r.get("temps") or [m[1] for m in mots(r["texte"], np.ones(int(r["duree"] * SR), np.float32))]
                W = r["texte"].split(" "); F = list(G[1:]) + [r["duree"]]
                ms += [dict(m=w, a=t + a, b=t + b, qui=q) for w, a, b in zip(W, G, F)]; plage.append((q, t, t + r["duree"])); t += r["duree"]; continue
            f = [q for e in ("mp3", "wav", "m4a") for q in glob.glob(f"{projet}/voix/{r.get('fichier', r['id'])}.{e}")]
            if f: V = getattr(H, "VITESSE", {}); x = lire(f[0], V.get(r.get("qui", "narrateur"), V.get("autres", 1.)))   # sans changer le timbre
            elif "PIPER_DIR" in os.environ: x = provisoire(r.get("dire", r["texte"]), r.get("voix", "homme"))
            else: raise SystemExit(f"Voix manquante : {projet}/voix/{r['id']}.mp3")
            x = nettoie(x); qui = r.get("qui", "narrateur")
            e = enveloppe(x, 1 / H.FPS); e = np.clip(e / (np.percentile(e, 92) + 1e-6), 0, 1); q = amp.setdefault(qui, []); i0 = int(round(t * H.FPS)); q += [0.] * (i0 + len(e) - len(q))
            for i, v in enumerate(e): q[i0 + i] = round(float(v), 2)      # ouverture de la bouche, image par image
            for m, a, b in mots(r["texte"], x): ms.append(dict(m=m, a=t + a, b=t + b, qui=qui))
            plage.append((qui, t, t + len(x) / SR)); piste.append((T + t, x)); t += len(x) / SR + r.get("pause", .06)
        d = round((max(t + p.get("apres", .1), p.get("min", 0))) * H.FPS) / H.FPS
        ch = [q for q in plage if q[0] == "chanson"]
        if "musique" in p:                   # musique = volume de fond ; plein volume pendant « chanson »
            deb = ch[0][1] if p.get("attend") else 0.
            if not suite: tau = 0.
            if p.get("depuis"): tau = 0.
            music.append((T, d, deb, tau, p["musique"], ch)); zero = deb - tau + H.MUSIQUE["temps0"]; tau += d - deb; suite = True
        else: suite = False; zero = 0.
        plans.append(dict(nom=p["nom"], beat0=zero, debut=T, duree=d, mots=ms, parle=plage, amp=amp)); T += d
    y = np.zeros(int(T * SR) + SR // 10, np.float32)
    for a, x in piste: i = int(a * SR); n = min(len(x), len(y) - i); y[i:i + n] += x[:n]
    if music:                                # boucle calée sur les temps, volume lissé
        M = H.MUSIQUE; x = lire(os.path.join(projet, M["fichier"])); x = x[int(M["debut"] * SR):int((M["debut"] + M["boucle"]) * SR)]
        x = x * (.16 / np.sqrt((x ** 2).mean())); g = np.zeros(len(y)); idx = np.zeros(len(y), int)
        for a, d, deb, ta, fond, ch in music:
            i, j = int((a + deb) * SR), min(len(y), int((a + d) * SR)); idx[i:j] = (np.arange(j - i) + int(ta * SR)) % len(x); g[i:j] = fond
            for _, u, v in ch: g[int((a + u) * SR):int((a + v) * SR)] = 1.
        n = int(.05 * SR); g = np.convolve(g, np.ones(n) / n, "same"); y = (y + x[idx] * g).astype(np.float32)
    json.dump(plans, open(f"{projet}/chronologie.json", "w"), ensure_ascii=False, indent=1)
    np.save(f"{projet}/voix.npy", y)
    return plans
