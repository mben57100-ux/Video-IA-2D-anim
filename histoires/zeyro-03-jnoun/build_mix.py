"""ZEYRO vs LES LÉGENDES ép.3 — musique (drone + luth hijaz), bruitages synthétisés, mix avec la voix -> build/mix.wav"""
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
    ws = [w for w in tl["words"] if w["clip"] == c and norm(w["w"]).startswith(norm(s))]
    return ws[min(n, len(ws) - 1)]["t0"] if ws else A(c)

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
T3 = A("D4") + .06
dr = (np.sin(2 * np.pi * 55 * t_all) * .5 + np.sin(2 * np.pi * 82.4 * t_all + np.sin(t_all * .3)) * .3
      + np.sin(2 * np.pi * 110.3 * t_all) * .1 + np.sin(2 * np.pi * 58.3 * t_all) * .15) * (.6 + .4 * np.sin(t_all * .25))
pts = [(0, .25), (A("N1"), .5), (A("TITRE"), .8), (A("N2"), .45), (A("N3"), .7), (A("M1"), .35), (A("N4"), .6),
       (A("N8"), .2), (A("D1"), .7), (A("Z2"), .4), (A("N9"), .6), (T3 - .3, .9), (T3 - .15, 0), (T3 + .6, .9),
       (A("Z4"), .2), (A("N10"), .4), (A("N11"), .6), (A("D5"), .3), (A("N12"), .5), (A("D6"), .4),
       (W("D6", "on"), .9), (A("N13"), .6), (Bf("N13"), .3), (DUR, .5)]
lvl = np.interp(t_all, [p[0] for p in pts], [p[1] for p in pts])
music += np.stack([dr * lvl, dr * lvl], 1) * .3
HIJAZ = [146.8, 155.6, 185.0, 196.0, 220.0, 233.1, 261.6, 293.7]
def pluck(f, d=1.6, bright=.5):
    n = int(SR / f); buf = R.uniform(-1, 1, n); out = np.empty(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = .996 * (bright * buf[i % n] + (1 - bright) * buf[(i + 1) % n])
    return out * env(d, .002, .6)
def phrase(t0, notes, mul=1, gain=.18, pan=0, d=1.3):
    for dt, k in notes: add(music, t0 + dt, pluck(HIJAZ[k] * mul, d), gain, pan)
phrase(A("N1") + .2, [(0, 4), (.4, 3), (.8, 2), (1.2, 1), (1.6, 0), (2.4, 4), (2.8, 5)], 1, .2, -.2)
phrase(A("M1"), [(0, 0), (.5, 1), (1.0, 2), (1.5, 1), (2.2, 0)], 1, .16, -.1, 1.6)
phrase(A("N4"), [(0, 0), (1.4, 1), (2.8, 0)], .5, .25, 0, 2.5)
phrase(A("N12"), [(0, 0), (.4, 2), (.8, 4), (1.3, 7), (2.0, 4)], 1, .18, .1, 1.6)
phrase(A("D7"), [(0, 1), (1.0, 0)], .5, .25, 0, 2.5)
for t0 in [Bf("Z2") + .05, Bf("Z7") + .05]: phrase(t0, [(0, 4), (.12, 7)], 2, .14, .3, .8)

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

def bulles(d):
    x = np.zeros(int(d * SR))
    for k in range(int(d * 40)):
        i = int(R.random() * (len(x) - 3000)); f = 300 + R.random() * 900; tb = tt(.05)
        x[i:i + len(tb)] += np.sin(2 * np.pi * f * tb * (1 + 3 * tb)) * np.exp(-tb * 70)
    return x * .5 + bandnoise(d, 2000, 8000) * .25
def enfant(d=1.6):
    t = tt(d); f0 = 620 + 140 * np.sin(t * 9) + 200 * t / d
    v = np.sin(2 * np.pi * np.cumsum(f0) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f0) / SR)
    return reverb(v * env(d, .05, .5) * (1 - .3 * np.sin(t * 25) ** 2), 2.5, .7)
def verre(d=1.2):
    t = tt(d); x = sum(np.sin(2 * np.pi * (2500 + R.random() * 5000) * t) * np.exp(-t * (8 + R.random() * 20)) * (t > R.random() * .2) for _ in range(18))
    return reverb(x * .15 + bandnoise(d, 3000, 10000) * np.exp(-t * 12), 1.2, .3)
def grince(d=1.2): t = tt(d); return np.sin(2 * np.pi * np.cumsum(180 + 90 * np.sin(t * 7)) / SR) * env(d, .1, .3) * (.5 + .5 * np.sign(np.sin(t * 60)))
def robinet(d): return bandnoise(d, 800, 6000) * env(d, .1, .3) * .6

# hook : pop commentaire + ding
add(sfx, A("Z1"), whoosh(.3, 800, 5000), .4); add(sfx, A("Z1") + .15, blip(1100), .35)
add(sfx, 1.3, hit(.6, 50), .4)       # easter egg silhouette
add(sfx, W("Z1", "d'accord"), hit(.5, 70), .5)
add(sfx, A("N1") - .1, whoosh(1.2, 100, 600), .3)
for k in range(int((A("TITRE") - A("N1")) / .3)): add(sfx, A("N1") + k * .3, bandnoise(.05, 4000, 4600) * np.sin(np.pi * tt(.05) / .05), .07, .6 if k % 2 else -.6)
add(sfx, A("TITRE") - .5, whoosh(.5, 300, 4000)[::-1], .5); add(sfx, A("TITRE"), hit(1.4, 40), 1.1)
for k in range(2): add(sfx, A("TITRE") + .5 + k * .12, blip(660 + k * 220), .3)
# eau bouillante
add(sfx, A("N2"), bulles(W("N2", "siphon") - A("N2")), .25)
sp = W("N2", "siphon") - .5; add(sfx, sp, bandnoise(A("N3") - sp, 300, 5000) * env(A("N3") - sp, .1, .3), .45); add(sfx, sp, bulles(A("N3") - sp), .4)
add(sfx, W("N2", "sans"), hit(1.2, 40), .9)
# tuyau : chute + cri d'enfant
add(sfx, A("N3"), whoosh(Bf("N3") - A("N3"), 60, 400), .5)
add(sfx, W("N3", "hurle") - .1, enfant(1.8), .55); add(sfx, W("N3", "hurle"), hit(1.0, 45), .7)
# ampoule qui grésille chez mémé
add(sfx, A("M1"), buzz(), .15); add(sfx, A("M1") + 1.7, buzz(), .12); add(sfx, W("M1", "djinniya"), hit(.9, 50), .8)
# règles
add(sfx, A("N4") + .1, hit(.8, 55), .7)
for c in ["N5", "N6", "N7"]: add(sfx, A(c), whoosh(.35, 400, 4000), .4); add(sfx, A(c) + .25, hit(.5, 70), .6)
add(sfx, A("N7") + .6, grince(), .25)
# 03:00 : bip réveil
for k in range(3): add(sfx, A("N8") + k * .22, blip(1760), .3)
# trois appels : la porte grince à chaque fois
for c in ["D1", "D2", "D3"]: add(sfx, A(c) - .1, grince(.9), .2 + .1 * ["D1", "D2", "D3"].index(c))
add(sfx, A("D3"), whoosh(1.2, 60, 300), .4)
add(sfx, Bf("Z2") - .4, hit(.5, 70), .6); add(sfx, Bf("Z2") - .3, ding(), .3)    # tampon ✔
# salle de bain : néon, puis screamer
add(sfx, A("N9"), buzz(), .1); add(sfx, W("N9", "miroir"), hit(1.0, 48), .6)
add(sfx, A("Z3") + 1.5, riser(T3 - A("Z3") - 1.5), .5)
add(sfx, T3, hit(2.2, 38), 1.3); add(sfx, T3, scream(2.0, 300), .85); add(sfx, T3, verre(1.4), .8)
# armoire, crème, ding
add(sfx, A("N10") + .1, grince(.8), .3); add(sfx, Bf("N10") - .2, hit(.3, 120), .4)
add(sfx, W("Z5", "biafine"), ding(), .55); add(sfx, W("Z5", "biafine"), whoosh(.25, 800, 5000), .3)
add(sfx, A("N11"), bandnoise(.8, 200, 1500) * env(.8, .05, .3), .3)
hu = W("N11", "hurlement"); add(sfx, hu - .4, enfant(.7), .45); add(sfx, hu + .3, powerdown(), .4)
# fin heureuse puis sinistre
add(sfx, W("D6", "on"), hit(1.5, 38), 1.0); add(sfx, W("D6", "on"), whoosh(1.0, 60, 400), .4)
add(sfx, W("Z6", "promis"), hit(.5, 70), .6); add(sfx, W("Z6", "promis") + .1, ding(), .3)
# score 2-1 + bouton
add(sfx, A("N13"), hit(.8, 60), .6); add(sfx, W("N13", "deux"), hit(1.2, 45), 1.0); add(sfx, W("N13", "deux"), blip(880), .35)
add(sfx, W("N13", "commente"), blip(988), .4); add(sfx, W("N13", "commente") + .1, blip(1318), .4)
# post-générique Lyon : robinet tout seul + yeux
t0 = Bf("N13") + .3
add(sfx, t0, whoosh(.8, 80, 600), .4); add(sfx, t0 + .8, lock(), .5); add(sfx, t0 + .9, robinet(DUR - t0 - .9), .3)
for i in range(9): add(sfx, A("D7") + i * .25, blip(220 + 30 * i), .12, (-1) ** i * .5)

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
