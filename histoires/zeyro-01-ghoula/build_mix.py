"""ZEYRO vs LES LÉGENDES ép.1 — musique (drone + luth hijaz), bruitages synthétisés, mix avec la voix -> build/mix.wav"""
import json, os, re, wave, unicodedata
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, "build")
SR = 44100
tl = json.load(open(os.path.join(B, "timeline.json")))
DUR = tl["duration"]; N = int(DUR * SR) + SR
R = np.random.default_rng(11)
def norm(s): return re.sub(r"[^a-z'-]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
def A(c): return tl["clips"][c][0]
def Bf(c): return tl["clips"][c][1]
def W(c, s, n=0):
    ws = [w for w in tl["words"] if w["clip"] == c and norm(w["w"]) == norm(s)]
    return ws[min(n, len(ws) - 1)]["t0"]
CLACS = [w["t0"] for w in tl["words"] if w["clip"] == "N11" and norm(w["w"]) == "clac"]

music = np.zeros((N, 2)); sfx = np.zeros((N, 2))
def add(buf, t, x, gain=1.0, pan=0.0):
    i = int(max(0, t) * SR); x = np.asarray(x, dtype=float)
    if x.ndim == 1: x = np.stack([x * (1 - max(pan, 0)), x * (1 + min(pan, 0))], 1)
    j = min(N, i + len(x)); buf[i:j] += x[:j - i] * gain
def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=.01, r=.2):
    t = tt(d); return np.clip(np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(r, 1e-4)), 0, 1)
def noise(d): return R.standard_normal(int(d * SR))
def bandnoise(d, lo, hi):
    x = noise(d); X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, len(x)); return y / (np.abs(y).max() + 1e-9)
def reverb(x, d=1.6, mix=.35):
    ir = noise(d) * np.exp(-tt(d) * 4.5); ir /= np.abs(ir).sum() ** .5 * 6
    y = np.fft.irfft(np.fft.rfft(x, len(x) + len(ir)) * np.fft.rfft(ir, len(x) + len(ir)))
    out = np.zeros(len(y)); out[:len(x)] += x * (1 - mix); return out + y * mix

# ---------- MUSIQUE ----------
t_all = tt(N / SR)
dr = (np.sin(2 * np.pi * 55 * t_all) * .5 + np.sin(2 * np.pi * 82.4 * t_all + np.sin(t_all * .3)) * .3
      + np.sin(2 * np.pi * 110.3 * t_all) * .1 + np.sin(2 * np.pi * 58.3 * t_all) * .15) * (.6 + .4 * np.sin(t_all * .25))
# niveaux : coupure nette juste avant chaque screamer, plus fort la nuit
pts = [(0, 0), (A("N1"), .5), (A("TITRE"), .8), (A("Z1"), .45), (A("M1"), .25), (A("N6"), .7),
       (A("G4") + .25, .8), (A("G4") + .33, 0), (A("G4") + .9, .9), (A("N10"), .5), (A("M2"), .35), (A("N11"), .6),
       (A("G6"), .9), (A("G7") - .25, 1.1), (A("G7") - .15, 0), (A("N12"), .5), (Bf("N12") + .2, .3), (DUR, .2)]
lvl = np.interp(t_all, [p[0] for p in pts], [p[1] for p in pts])
music += np.stack([dr * lvl, dr * lvl], 1) * .3
wn = bandnoise(N / SR, 150, 900) * (.5 + .5 * np.sin(t_all * .7 + 1) ** 2)
wl = np.interp(t_all, [0, A("N1"), A("M1"), A("M1") + .3, A("N6"), A("N6") + .5, A("M2"), A("M2") + .3, DUR], [0, .5, .5, .15, .15, .5, .5, 0, 0])
music += np.stack([wn * wl, wn * wl * .9], 1) * .1

HIJAZ = [146.8, 155.6, 185.0, 196.0, 220.0, 233.1, 261.6, 293.7]
def pluck(f, d=1.6, bright=.5):
    n = int(SR / f); buf = R.uniform(-1, 1, n); out = np.empty(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = .996 * (bright * buf[i % n] + (1 - bright) * buf[(i + 1) % n])
    return out * env(d, .002, .6)
def phrase(t0, notes, mul=1, gain=.18, pan=0, d=1.3):
    for dt, k in notes: add(music, t0 + dt, pluck(HIJAZ[k] * mul, d), gain, pan)
phrase(A("N1") + .3, [(0, 4), (.4, 3), (.8, 2), (1.2, 1), (1.6, 0), (2.4, 4), (2.8, 5), (3.2, 4)], 1, .2, -.2)
phrase(A("N2"), [(0, 0), (.35, 2), (.7, 4), (1.05, 3), (1.4, 2), (2.1, 1), (2.45, 0)], 2, .14, .2)
phrase(A("M1"), [(0, 0), (.5, 1), (1.0, 2), (1.5, 1), (2.2, 0)], 1, .18, -.1, 1.6)
phrase(A("N6"), [(0, 0), (1.4, 1), (2.8, 0)], .5, .25, 0, 2.5)
phrase(A("N10"), [(0, 4), (.3, 5), (.6, 7), (1.2, 4)], 1, .18, .1)
phrase(A("N11"), [(0, 1), (1.2, 0)], .5, .25, 0, 2.5)
phrase(Bf("N12") + .3, [(0, 4), (.5, 3), (1.0, 2), (1.6, 0)], 1, .16, 0, 1.6)
# petites ponctuations comiques après les répliques de Zeyro
for t0 in [W("Z1", "tranquille") + .6, Bf("Z3") - .05, Bf("Z5") + .05]:
    phrase(t0, [(0, 4), (.12, 7)], 2, .14, .3, .8)

# ---------- SFX ----------
def hit(d=1.2, f=48):
    t = tt(d); return np.sin(2 * np.pi * f * t * (1 - .35 * t / d)) * np.exp(-t * 3.5) + noise(d) * np.exp(-t * 18) * .4
def click(): t = tt(.06); return bandnoise(.06, 1500, 6000) * np.exp(-t * 90)
def whoosh(d=1.0, lo=300, hi=3000): t = tt(d); return bandnoise(d, lo, hi) * np.sin(np.pi * t / d) ** 2
def step(): t = tt(.14); return bandnoise(.14, 60, 900) * np.exp(-t * 30)
def scream(d=1.8, f0=311):
    t = tt(d); v = np.sin(2 * np.pi * f0 * t * (1 + .04 * np.sin(t * 30))) + np.sin(2 * np.pi * f0 * 1.06 * t)
    return reverb((np.sign(v) * .5 + bandnoise(d, 1200, 8000) * .8) * np.exp(-t * 1.4) * env(d, .02, .3), 1.4, .4)
def clang(d=2.2):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(523, 2.2), (1187, 3), (1873, 4), (2741, 5.5), (3920, 7)])
    return reverb(x * .5 + noise(d) * np.exp(-t * 40) * .8, 1.8, .35)
def ding(): t = tt(.7); return (np.sin(2 * np.pi * 1318 * t) + .6 * np.sin(2 * np.pi * 1976 * t)) * np.exp(-t * 6)
def buzz(): t = tt(.45); return np.sign(np.sin(2 * np.pi * 110 * t)) * .5 * env(.45, .005, .05)
def clac():
    t = tt(.25); return reverb((np.sin(2 * np.pi * 900 * t) * .6 + bandnoise(.25, 1500, 7000)) * np.exp(-t * 55) + np.sin(2 * np.pi * 160 * t) * np.exp(-t * 30) * .6, .9, .45)
def lock(): t = tt(.18); return (bandnoise(.18, 300, 4000) + np.sin(2 * np.pi * 220 * t)) * np.exp(-t * 35)
def vibre(d=.8): t = tt(d); return np.sin(2 * np.pi * 150 * t) * (np.sin(2 * np.pi * 18 * t) > 0) * env(d, .01, .05)
def riser(d): t = tt(d); return (bandnoise(d, 200, 3000) * .5 + np.sin(2 * np.pi * (60 + 140 * t / d) * t) * .5) * (t / d) ** 2
def powerdown(d=.8): t = tt(d); return np.sin(2 * np.pi * (440 - 400 * t / d) * t) * env(d, .01, .2)
def blip(f=880): t = tt(.09); return np.sin(2 * np.pi * f * t) * np.exp(-t * 40)

# hook : screamer image 1
add(sfx, 0, hit(1.8, 42), 1.2); add(sfx, 0, scream(1.6), .7)
add(sfx, A("N1") - .1, whoosh(1.2, 100, 600), .3)
# générique : aspiration + basse
add(sfx, A("TITRE") - .5, whoosh(.5, 300, 4000)[::-1], .5); add(sfx, A("TITRE"), hit(1.4, 40), 1.1)
for k in range(2): add(sfx, A("TITRE") + .5 + k * .12, blip(660 + k * 220), .3)
add(sfx, A("N2"), whoosh(.6, 200, 2000), .4); add(sfx, A("N2") + .35, hit(.5, 80), .5)
# cartes règles
for c in ["N3", "N4", "N5"]: add(sfx, A(c), whoosh(.35, 400, 4000), .4); add(sfx, A(c) + .25, hit(.5, 70), .6)
for k in range(3): add(sfx, A("N3") + .3 + k * 1.0, vibre(.7), .25)
add(sfx, W("N5", "deuxieme"), hit(1.2, 38), .9); add(sfx, W("N5", "deuxieme"), whoosh(.8, 2000, 7000), .2)
# soir au bled : grillons
cr = np.concatenate([bandnoise(.05, 4000, 4600) * np.sin(np.pi * tt(.05) / .05) for _ in range(1)])
for k in range(int((A("N6") - A("M1")) / .32)): add(sfx, A("M1") + k * .32, cr, .08, .6 if k % 2 else -.6)
# FPS téléphone + silhouette
add(sfx, A("G2") - .2, whoosh(2.0, 60, 300), .35)
add(sfx, W("Z2", "jamais") + .05, ding(), .35)
add(sfx, A("N7"), whoosh(1.5, 80, 500), .3)
add(sfx, A("Z3"), whoosh(.25, 800, 5000), .4); add(sfx, W("Z3", "promo") + .1, ding(), .35)
# transformation / screamer 2
t0 = A("G4") + .35; add(sfx, A("G4"), riser(.35), .5); add(sfx, t0, hit(1.8, 40), 1.2); add(sfx, t0, scream(1.5, 290), .65)
# elle fonce, il marche, la pelle, CLANG
_tp = W("N9", "une") - .15
for i in range(4):   # 4 à-coups d'araignée : craquements d'os + frottement sur le sable
    tb = A("N9") + (_tp - A("N9")) * i / 4
    for j in range(5): add(sfx, tb + j * .045 + R.random() * .02, click(), .45, .25)
    add(sfx, tb, bandnoise(.25, 200, 2500) * env(.25, .01, .15), .3, .25)
for k in range(4): add(sfx, A("N9") + k * .5, step(), .55, -.2)
tp = W("N9", "une") - .15; add(sfx, tp + .15, bandnoise(.4, 300, 3000) * env(.4, .02, .2), .4)
ts = W("N9", "seul") - .2; add(sfx, ts, riser(W("N9", "coup") - ts), .5)
ti = W("N9", "coup"); add(sfx, ti, clang(), 1.0); add(sfx, ti, hit(1.5, 45), 1.0)
add(sfx, A("G5"), whoosh(1.5, 60, 300), .25)
add(sfx, A("Z4") + .5, whoosh(.6, 300, 2500), .45); add(sfx, A("Z4") + 1.6, step(), .5)
add(sfx, W("Z4", "fois") + .2, ding(), .35)
# score 1-0 puis extinction
add(sfx, A("N10") + .2, blip(880), .35); add(sfx, A("N10") + .32, blip(1320), .35)
add(sfx, W("N10", "croyait"), powerdown(), .4)
# porte, verrou, sabots
add(sfx, A("Z5"), whoosh(.3, 500, 3000), .25)
dt = W("N11", "double")
for k in range(2): add(sfx, dt + .15 + k * .45, lock(), .9); add(sfx, dt + .35 + k * .45, hit(.3, 90), .5)
add(sfx, W("N11", "et") - .05, whoosh(.6, 100, 900), .35)
for c in CLACS: add(sfx, c, clac(), 1.0)
add(sfx, CLACS[-1] + .25, buzz(), .35)
# Mémé se déchire → screamer final
add(sfx, A("G6"), riser(A("G7") - A("G6")), .55)
t7 = A("G7") - .05; add(sfx, t7, hit(2.2, 38), 1.3); add(sfx, t7, scream(2.0, 330), .8)
# tableau des scores + bouton
add(sfx, A("N12"), hit(.8, 60), .6); add(sfx, W("N12", "legendes"), hit(1.0, 50), .9); add(sfx, W("N12", "legendes"), buzz(), .3)
add(sfx, W("N12", "commente"), blip(988), .4); add(sfx, W("N12", "commente") + .1, blip(1318), .4)
# grotte : gouttes + torche
for k in range(6): add(sfx, Bf("N12") + .4 + k * .45, np.sin(2 * np.pi * (1800 + k * 90) * tt(.08)) * np.exp(-tt(.08) * 60), .2, .4)
fire = bandnoise(DUR - Bf("N12"), 200, 3000) * (np.abs(noise(DUR - Bf("N12"))) > 2.5)
add(sfx, Bf("N12") + .3, fire * .5, .2)

# ---------- MIX ----------
with wave.open(os.path.join(B, "voice.wav")) as f:
    v = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32767
voice = np.zeros((N, 2)); voice[:len(v)] = np.stack([v, v], 1)
venv = np.convolve(np.abs(voice[:, 0]), np.ones(2205) / 2205, "same")
parle = np.clip(venv / .04, 0, 1)
parle = np.convolve(parle, np.ones(int(.25 * SR)) / int(.25 * SR), "same").clip(0, 1)   # ducking doux, sans pompage
duck = .6 * (1 - .7 * parle)                    # musique : -4 dB, et -15 dB sous la voix
mix = voice * 1.0 + music * duck[:, None] + sfx * .38 * (1 - .55 * parle)[:, None]
end = int(DUR * SR); mix = mix[:end]
fade = int(.3 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix /= max(1e-9, np.abs(voice).max()) / .8
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
with wave.open(os.path.join(B, "mix.wav"), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix ok", round(len(mix) / SR, 2))
