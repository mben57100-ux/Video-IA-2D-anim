"""ZEYRO vs LES LÉGENDES ép.2 — musique (drone + koto en gamme hirajoshi), bruitages synthétisés, mix avec la voix -> build/mix.wav"""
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
TEKES = [w["t0"] for w in tl["words"] if w["clip"] in ("N2", "T2") and norm(w["w"]) == "teke"]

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
# niveaux : coupure nette juste avant chaque screamer
pts = [(0, 0), (A("T1"), .4), (A("N1"), .5), (A("TITRE"), .8), (A("N2"), .45), (A("N6"), .35), (A("T2"), .7),
       (A("T4") - .1, .8), (A("T4") - .02, 0), (A("T4") + .7, .7), (A("N7"), 1.0), (A("Z6") + .3, .2), (A("N8"), .35), (A("N9"), .6), (Bf("N9"), .35), (DUR, .15)]
lvl = np.interp(t_all, [p[0] for p in pts], [p[1] for p in pts])
music += np.stack([dr * lvl, dr * lvl], 1) * .3
wn = bandnoise(N / SR, 150, 900) * (.5 + .5 * np.sin(t_all * .7 + 1) ** 2)
wl = np.interp(t_all, [0, A("N6"), A("N6") + 1, DUR], [.2, .2, .45, .45])
music += np.stack([wn * wl, wn * wl * .9], 1) * .08

HIJAZ = [146.8, 164.8, 174.6, 220.0, 233.1, 293.7, 329.6, 349.2]   # hirajoshi (ré)
def pluck(f, d=1.6, bright=.5):
    n = int(SR / f); buf = R.uniform(-1, 1, n); out = np.empty(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = .996 * (bright * buf[i % n] + (1 - bright) * buf[(i + 1) % n])
    return out * env(d, .002, .6)
def phrase(t0, notes, mul=1, gain=.18, pan=0, d=1.3):
    for dt, k in notes: add(music, t0 + dt, pluck(HIJAZ[k] * mul, d), gain, pan)
phrase(A("N1") + .3, [(0, 4), (.5, 3), (1.0, 2), (1.5, 1), (2.0, 0), (3.0, 4), (3.4, 5), (3.8, 4)], 1, .2, -.2, 1.8)
phrase(A("N2"), [(0, 0), (.4, 2), (.8, 4), (1.2, 3), (1.6, 2), (2.4, 1), (2.8, 0)], 2, .14, .2)
phrase(A("N6"), [(0, 0), (1.4, 1), (2.8, 0)], .5, .25, 0, 2.5)
phrase(A("N8"), [(0, 4), (.6, 3), (1.2, 2), (2.0, 4), (2.6, 5), (3.2, 4)], 1, .16, .1, 1.8)
phrase(Bf("N9") + .3, [(0, 4), (.5, 3), (1.0, 2), (1.6, 0)], 1, .16, 0, 1.6)
for t0 in [W("Z1", "tranquille") + .6, Bf("Z3") - .05, Bf("Z4") + .05, Bf("Z8") + .1]:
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

def coude(): t = tt(.12); return (bandnoise(.12, 120, 1800) * 1.2 + np.sin(2 * np.pi * 95 * t)) * np.exp(-t * 45)
def train(d): t = tt(d); return (bandnoise(d, 40, 900) * (1 + .5 * np.sin(2 * np.pi * 7 * t)) + np.sin(2 * np.pi * 330 * t) * .3 * (t / d)) * (t / d) ** 1.5
def coeur(): t = tt(.35); return np.sin(2 * np.pi * 50 * t) * np.exp(-t * 14) + np.sin(2 * np.pi * 45 * (t - .16).clip(0)) * np.exp(-(t - .16).clip(0) * 14) * (t > .16)
def lame(): t = tt(.6); return reverb(bandnoise(.6, 3000, 9000) * np.exp(-t * 6) + np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 4) * .3, 1.2, .4)
def roule(d): t = tt(d); return bandnoise(d, 80, 1200) * (.6 + .4 * np.sin(2 * np.pi * 14 * t)) * env(d, .05, .3)
# ouverture : « teke teke » dans le noir
for k in range(6): add(sfx, .05 + k * .11, coude(), .8, .2 * (-1) ** k)
add(sfx, A("T1") - .1, whoosh(1.5, 60, 400), .4)
# image figée, fissure, coupure
add(sfx, A("N1"), hit(.6, 70), .5); dx = W("N1", "deux"); add(sfx, dx, clang(1.2), .6); add(sfx, dx, hit(1.2, 40), .9)
add(sfx, W("N1", "morceaux") + .4, whoosh(.8, 200, 3000)[::-1], .4)
# générique
add(sfx, A("TITRE") - .5, whoosh(.5, 300, 4000)[::-1], .5); add(sfx, A("TITRE"), hit(1.4, 40), 1.1)
for k in range(2): add(sfx, A("TITRE") + .5 + k * .12, blip(660 + k * 220), .3)
add(sfx, A("N2"), whoosh(.6, 200, 2000), .4); add(sfx, A("N2") + .35, hit(.5, 80), .5)
# flash-back : le train
le = W("N2", "le"); dd = W("N2", "deux"); add(sfx, le - .1, train(dd - le + .1), .9); add(sfx, dd, hit(2.0, 36), 1.2); add(sfx, dd, clang(1.5), .4)
for k in range(3): add(sfx, dd - .6 + k * .2, np.sin(2 * np.pi * 880 * tt(.15)) * env(.15, .01, .05), .25)   # sifflet
for x in TEKES:
    for j in range(2): add(sfx, x + j * .14, coude(), .7, -.2 + .4 * j)
# cartes règles
for c in ["N3", "N4", "N5"]: add(sfx, A(c), whoosh(.35, 400, 4000), .4); add(sfx, A(c) + .25, hit(.5, 70), .6)
for k in range(10): add(sfx, A("N3") + .3 + k * .1, coude(), .35, .3)
add(sfx, A("N5") + .4, lame(), .5)
# dernier train parti : carillon + panneau
for k, f0 in enumerate([659, 523, 587, 392]): add(sfx, A("N6") + .2 + k * .3, np.sin(2 * np.pi * f0 * tt(.6)) * np.exp(-tt(.6) * 5), .25)
add(sfx, W("N6", "dernier"), buzz(), .25)
# elle approche
for k in range(14): add(sfx, A("T2") - .2 + k * .2, coude(), .5 + k * .02, .3 - k * .02)
add(sfx, W("Z2", "jamais") + .1, ding(), .35)
add(sfx, A("T3") - .3, whoosh(1.0, 60, 400), .35)
add(sfx, W("Z3", "franchement") + .1, ding(), .35)
# screamer « COMMENT TU SAIS ÇA ?! »
t0 = A("T4") + .12; add(sfx, t0 - .3, riser(.3), .5); add(sfx, t0 + .17, bandnoise(.4, 200, 2500) * np.exp(-tt(.4) * 9), .9); add(sfx, t0, hit(1.8, 40), 1.2); add(sfx, t0, scream(1.3, 340), .6)
add(sfx, Bf("Z4") - .05, blip(988), .3)
# la faux, le cœur, la lame qui s'arrête
add(sfx, A("T5") + .3, lame(), .6)
for k in range(int((A("Z6") - A("N7")) / .62)): add(sfx, A("N7") + k * .62, coeur(), .9)
add(sfx, A("T6"), whoosh(.5, 1500, 7000), .5)
add(sfx, W("Z6", "kashima") + .1, lame(), .8); add(sfx, W("Z6", "kashima") + .1, hit(.5, 90), .5)
add(sfx, W("Z6", "reiko") + .25, ding(), .4)
# le skate roule, elle file
sk = W("Z7", "skate"); add(sfx, sk, roule(1.4), .5)
add(sfx, A("N9"), roule(W("N9", "zeyro", 1) - A("N9")), .6); add(sfx, A("N9"), whoosh(1.3, 200, 3000), .5)
z2 = W("N9", "zeyro", 1) - .15; add(sfx, z2 - .4, whoosh(.4, 300, 4000)[::-1], .5); add(sfx, z2, hit(1.0, 50), .7)
un = W("N9", "un"); add(sfx, un, hit(1.2, 45), 1.0); add(sfx, un, clang(1.0), .35)
add(sfx, W("N9", "commente"), blip(988), .4); add(sfx, W("N9", "commente") + .1, blip(1318), .4)
# fin : néon qui grésille et s'éteint
for k in range(8): add(sfx, B_ := Bf("Z8") - .2 + k * .07, buzz()[:2000], .2)
add(sfx, DUR - .4, powerdown(.4), .3)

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
