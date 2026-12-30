"""Découpe les 4 MP3 (un par voix) en répliques, les remet dans l'ordre du dialogue (ORDRE), insère les temps d'action
(combat sans paroles), aligne les mots → build/voice.wav + build/timeline.json"""
import json, os, re, subprocess, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "build"); os.makedirs(OUT, exist_ok=True)
U = "/root/.claude/uploads/09eeced6-c1e2-5be1-8c27-f4399ad30118/"
SRC = {  # voix -> fichier, nb de répliques, tempo, effet
    "A": (U + "04f1aa43-ElevenLabs_2026-12-17T02_23_00_Koraly_-_Storyteller_eleven_v4.mp3", 9, 1.05, "aecho=0.8:0.5:40:0.18"),
    "N": (U + "55b7a375-ElevenLabs_2026-12-17T02_23_31_Nicolas_Petit_-_Deep_Narrator_eleven_v4.mp3", 8, 1.08, None),
    "Y": (U + "385536a4-ElevenLabs_2026-12-17T02_24_01_Hugo_-_News_Narrator_eleven_v4.mp3", 9, 1.05, None),
    "S": (U + "92b225ff-ElevenLabs_2026-12-17T02_24_38_Hugo_-_News_Narrator_eleven_v4.mp3", 6, 1.0, "aecho=0.8:0.6:60|120:0.3|0.2"),
}
SR = 44100
def texts(name):
    t = open(os.path.join(HERE, "voix", name)).read()
    parts = [re.sub(r"\[[^\]]*\]", "", p).strip() for p in t.split("[long pause]")]
    return [re.sub(r"\s+", " ", p) for p in parts if p]
TXT = {"A": texts("AICHA.txt"), "N": texts("NARRATEUR.txt"), "Y": texts("YANIS.txt"), "S": texts("ANNONCEUR.txt")}
# mots-clés en rouge (R) / jaune (J)
RED = {"magnifique", "sabots", "Kandicha.", "Aïcha", "bugué.", "FOU", "fer.", "jamais.", "fous", "pieds", "pieds.", "pieds", "bulles", "réseau.", "ferrés,", "talons.", "loin.", "Suivante."}
YEL = {"Maroc,", "oued.", "Yanis.", "Yanis...", "maréchal-ferrant.", "chewing-gum.", "Round", "trois", "mètres."}
# ordre du montage ; ("beat", nom, durée) = temps d'action sans paroles
ORDER = ["A1", "N1", "S1", ("beat", "titre", 1.2), "N2", "A2", "Y1", "A3", "N3", "Y2", "A4", "Y3", "N4", ("beat", "transfo", .8), "A5", "Y4",
         "S2", ("beat", "r1_coup", 2.2), "N5", "A6", "Y5", "S3", "N6", ("beat", "r2_cheveux", 1.4), "N7", "A7", "S4", "Y6", ("beat", "super", 2.6),
         "S5", "S6", ("beat", "ko", 1.0), "A8", "Y7", "A9", ("beat", "clac", 1.2), "Y8", "N8", ("beat", "verdict", 2.4), "Y9", ("beat", "fin", 1.2)]

def load(path, tempo, fx):
    af = f"atempo={tempo}" + ("," + fx if fx else "")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()
def regions(x, thr=-42, min_sil=.16):
    n = int(SR * .01); m = len(x) // n
    db = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12)); v = db > thr
    out, i = [], 0
    while i < m:
        if v[i]:
            j = i
            while j < m and v[j]: j += 1
            out.append([i * .01, j * .01]); i = j
        else: i += 1
    mg = []
    for r in out:
        if mg and r[0] - mg[-1][1] < min_sil: mg[-1][1] = r[1]
        else: mg.append(r)
    return [r for r in mg if r[1] - r[0] > .06]
def split_lines(x, k, txts):
    """DP : découpe les régions de parole en k répliques en combinant la longueur des pauses et la durée attendue (nb de caractères)."""
    rg = regions(x); n = len(rg)
    ch = np.array([max(4, len(re.sub(r"[^\wÀ-ÿ]", "", t))) for t in txts], float)
    sp = np.array([b - a for a, b in rg]); rate = sp.sum() / ch.sum()
    gap = [rg[i + 1][0] - rg[i][1] for i in range(n - 1)]
    INF = 1e9; D = np.full((k + 1, n + 1), INF); D[0, 0] = 0; B = np.zeros((k + 1, n + 1), int)
    for l in range(1, k + 1):
        for j in range(l, n - (k - l) + 1):
            for i in range(l - 1, j):
                if D[l - 1, i] >= INF: continue
                dur = rg[j - 1][1] - rg[i][0]; exp = ch[l - 1] * rate + .15
                c = (np.log(dur / exp)) ** 2 * 3
                if j < n: c -= min(gap[j - 1], 2.0) * 2.5
                if D[l - 1, i] + c < D[l, j]: D[l, j] = D[l - 1, i] + c; B[l, j] = i
    j, segs = n, []
    for l in range(k, 0, -1): i = B[l, j]; segs.append(rg[i:j]); j = i
    return segs[::-1]
def align(words, regs):
    wt = np.array([.6 + len(re.sub(r"[^\wÀ-ÿ']", "", w)) for w in words]); tot_sp = sum(b - a for a, b in regs)
    # répartition proportionnelle sur les régions de parole (enchaînées)
    times, acc, rate = [], 0, tot_sp / wt.sum()
    flat = []
    for a, b in regs: flat.append((a, b))
    def at(s):  # temps parlé cumulé -> temps réel
        for a, b in flat:
            if s <= b - a: return a + s
            s -= b - a
        return flat[-1][1]
    for w in wt: times.append((at(acc), at(acc + w * rate * .95))); acc += w * rate
    return times

lines = {}
for v, (path, k, tempo, fx) in SRC.items():
    x = load(path, tempo, fx); L = split_lines(x, k, TXT[v])
    assert len(L) == k, (v, len(L))
    for i, rg in enumerate(L):
        a, b = max(0, rg[0][0] - .05), rg[-1][1] + .08
        seg = x[int(a * SR):int(b * SR)]
        lines[f"{v}{i + 1}"] = (seg, [[r0 - a, r1 - a] for r0, r1 in rg], TXT[v][i])
    print(v, [round(len(lines[f'{v}{i+1}'][0]) / SR, 1) for i in range(k)])

audio, words, clips, beats, t = [np.zeros(int(.25 * SR), np.float32)], [], {}, {}, .25
for it in ORDER:
    if isinstance(it, tuple):
        _, name, d = it; beats[name] = [round(t, 3), round(t + d, 3)]; audio.append(np.zeros(int(d * SR), np.float32)); t += d; continue
    seg, rg, txt = lines[it]
    ws = txt.split(); tm = align(ws, rg)
    for w, (a, b) in zip(ws, tm):
        c = "R" if w in RED else ("J" if w in YEL else None)
        words.append({"w": w, "color": c, "clip": it, "style": "narr" if it[0] in "NS" else "dlg", "t0": round(t + a, 3), "t1": round(t + b, 3)})
    clips[it] = [round(t, 3), round(t + len(seg) / SR, 3)]
    audio.append(seg); t += len(seg) / SR
    gap = .12 if it[0] == "S" else .22
    audio.append(np.zeros(int(gap * SR), np.float32)); t += gap
full = np.concatenate(audio)
with wave.open(os.path.join(OUT, "voice.wav"), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump({"duration": round(len(full) / SR, 3), "words": words, "clips": clips, "beats": beats}, open(os.path.join(OUT, "timeline.json"), "w"), ensure_ascii=False, indent=1)
print("durée", round(len(full) / SR, 1))
