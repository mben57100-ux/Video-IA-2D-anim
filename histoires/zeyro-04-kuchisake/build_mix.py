"""ZEYRO vs LES LÉGENDES ép.4 — musique (drone + koto gamme hirajōshi), bruitages synthétisés, mix avec la voix -> build/mix.wav"""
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
T3 = A("K3") + .02
dr = (np.sin(2 * np.pi * 55 * t_all) * .5 + np.sin(2 * np.pi * 82.4 * t_all + np.sin(t_all * .3)) * .25
      + np.sin(2 * np.pi * 58.3 * t_all) * .15 + np.sin(2 * np.pi * 220 * t_all) * .04 * np.sin(t_all * .7)) * (.6 + .4 * np.sin(t_all * .25))
pts = [(0, .35), (A("N1"), .5), (A("TITRE"), .85), (A("N2"), .45), (A("N3"), .7), (A("N4"), .5), (A("N8"), .3),
       (A("K1b"), .15), (A("Z2"), .35), (A("N9"), .55), (T3 - .3, .9), (T3 - .1, 0), (T3 + .5, .9), (A("Z3"), .2),
       (A("N10"), .6), (A("Z4"), .3), (A("N11"), .4), (A("Z5"), .15), (A("N12"), .95), (A("N13") - .1, .9), (A("N13"), .15),
       (A("Z6"), .3), (A("N14"), .6), (Bf("N14"), .5), (A("K4"), .3), (DUR, .4)]
lvl = np.interp(t_all, [p[0] for p in pts], [p[1] for p in pts])
music += np.stack([dr * lvl, dr * lvl], 1) * .3
HIRA = [146.8, 164.8, 174.6, 220.0, 233.1, 293.7, 329.6, 349.2]     # hirajōshi sur ré
def pluck(f, d=1.6, bright=.5):
    n = int(SR / f); buf = R.uniform(-1, 1, n); out = np.empty(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = .997 * (bright * buf[i % n] + (1 - bright) * buf[(i + 1) % n])
    return out * env(d, .002, .6)
def phrase(t0, notes, mul=1, gain=.18, pan=0, d=1.3):
    for dt, k in notes: add(music, t0 + dt, pluck(HIRA[k] * mul, d), gain, pan)
phrase(.1, [(0, 5), (.7, 4), (1.4, 3)], 1, .16, -.2, 1.8)
phrase(A("N1") + .2, [(0, 3), (.3, 4), (.6, 5), (.9, 6), (1.5, 5), (1.8, 4)], 1, .2, -.2)
phrase(A("N2"), [(0, 0), (.6, 1), (1.2, 2), (1.8, 1), (2.6, 0), (3.4, 3), (4.0, 4)], 1, .17, -.1, 1.6)
phrase(A("N3"), [(0, 0), (1.0, 2), (2.0, 1)], .5, .25, 0, 2.5)
phrase(A("N8"), [(0, 5), (.5, 4), (1.0, 2), (1.5, 1)], 1, .16, .2, 1.8)
# poursuite : taiko + arpèges rapides
for k in range(int((Bf("N12") - A("N12")) / .214)):
    tk = A("N12") + k * .214
    add(music, tk, np.sin(2 * np.pi * 70 * tt(.4) * (1 - .4 * tt(.4))) * np.exp(-tt(.4) * 9), .55 if k % 2 == 0 else .3)
    add(music, tk, pluck(HIRA[[0, 2, 3, 5, 6, 5, 3, 2][k % 8]] * 2, .5), .1, .3 * (-1) ** k)
phrase(A("Z6"), [(0, 3), (.8, 2), (1.6, 1), (2.6, 0)], .5, .2, 0, 2.2)          # triste
phrase(A("K4"), [(0, 5), (.6, 4), (1.2, 3)], 1, .15, 0, 2)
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

def snip(): t = tt(.12); return (bandnoise(.12, 2500, 9000) * np.exp(-t * 60) + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 80) * .5)
def shing(d=1.2): t = tt(d); return reverb(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(2400, 3), (3600, 4), (5100, 6)]) * .4 + bandnoise(d, 4000, 12000) * np.exp(-t * 10) * .6, 1.2, .3)
def neon(d): t = tt(d); return (np.sin(2 * np.pi * 120 * t) * .5 + np.sin(2 * np.pi * 240 * t) * .25) * (.7 + .3 * (R.random(len(t)) > .02))
def pluieS(d): return bandnoise(d, 1500, 9000) * .5 + bandnoise(d, 200, 900) * .2
def trombone():
    out = np.zeros(int(2.4 * SR))
    for k, (f0, d) in enumerate([(294, .45), (277, .45), (262, .45), (247, 1.0)]):
        t = tt(d); f = f0 * (1 + .01 * np.sin(2 * np.pi * 6 * t)) * (1 - (.06 * t / d if k == 3 else 0)); ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * env(d, .03, .1); i = int(k * .5 * SR); out[i:i + len(x)] += x[:len(out) - i]
    return out * .5
# ambiance : pluie + bourdonnement néon sur les scènes de rue
ville = [(0, A("N13")), (A("K4"), Bf("K4"))]
for a, b in ville: add(sfx, a, pluieS(b - a) * env(b - a, .3, .3), .18); add(sfx, a, neon(b - a) * env(b - a, .3, .3), .08)
add(sfx, .02, hit(.8, 50), .5)
add(sfx, A("Z1"), whoosh(.3, 800, 5000), .3)
add(sfx, A("N1") - .1, whoosh(1.0, 100, 600), .35)
add(sfx, W("N1", "grosse"), hit(1.2, 42), 1.0); add(sfx, W("N1", "grosse"), clac(), .4)
add(sfx, A("TITRE") - .5, whoosh(.5, 300, 4000)[::-1], .5); add(sfx, A("TITRE"), hit(1.4, 40), 1.1)
add(sfx, A("TITRE") + .3, shing(), .4)
for k in range(int((A("N2") + 2.5 - A("N2")) / .45)): add(sfx, A("N2") + .3 + k * .45, step(), .25, .2)       # talons
add(sfx, W("N2", "ciseaux"), shing(1.4), .55)
add(sfx, W("N3", "kuchisake"), hit(1.0, 48), .8); add(sfx, A("N3"), buzz(), .12); add(sfx, A("N3") + .6, buzz(), .1)
add(sfx, A("N4") + .1, hit(.7, 60), .5)
for c in ["N5", "N6", "N7"]: add(sfx, A(c), whoosh(.35, 400, 4000), .4); add(sfx, A(c) + .25, hit(.5, 70), .6)
add(sfx, W("N5", "tue"), snip(), .7); add(sfx, W("N5", "tue"), hit(.6, 55), .7)
add(sfx, W("N7", "sourire"), scream(.5, 420), .45); add(sfx, W("N7", "sourire"), hit(.5, 45), .8)
for k in range(12): add(sfx, A("N8") + .1 + k * .1, blip(1760 if k % 4 == 0 else 0.0001), .2)
add(sfx, W("N8", "vide"), hit(1.0, 40), .7); add(sfx, W("N8", "vide") + .05, whoosh(.6, 60, 300), .4)
add(sfx, W("Z2", "six"), ding(), .45); add(sfx, W("Z2", "sept"), ding(), .35)
add(sfx, A("N9") + .2, powerdown(1.2), .25)
add(sfx, A("K2") + .2, hit(.6, 60), .5)
add(sfx, A("K3") - .25, riser(.25), .6)
add(sfx, T3, hit(2.2, 38), 1.3); add(sfx, T3, scream(2.0, 300), .85); add(sfx, T3 + .02, snip(), .6)
add(sfx, W("Z3", "trois"), buzz(), .3)
add(sfx, A("N10"), shing(1.4), .7); [add(sfx, A("N10") + .4 + k * .18, snip(), .5) for k in range(4)]
add(sfx, W("Z4", "reddit"), blip(988), .35); add(sfx, W("Z4", "reddit") + .1, blip(1318), .35)
add(sfx, A("N11") + .2, bandnoise(.9, 200, 2500) * env(.9, .05, .3), .3)
add(sfx, W("N11", "trouve") + .2, bandnoise(.5, 1500, 7000) * env(.5, .02, .2) * (R.random(int(.5 * SR)) > .7), .5)
add(sfx, W("N11", "vide"), trombone(), .35)
add(sfx, W("N11", "il", 1), whoosh(.3, 600, 4000), .3)
add(sfx, W("Z5", "cours"), whoosh(.5, 300, 4000), .7)
for k in range(int((Bf("N12") - A("N12")) / .16)): add(sfx, A("N12") + k * .16, step(), .5, (-1) ** k * .3)
add(sfx, A("N12"), whoosh(Bf("N12") - A("N12"), 100, 2500), .4)
for k in range(6): add(sfx, A("N12") + 1.2 + k * .25, snip(), .35, .3)
add(sfx, W("N12", "cent"), riser(.6), .5)
add(sfx, A("N13") - .05, hit(.8, 40), .8)
add(sfx, W("N13", "quelque"), hit(.7, 60), .4)
add(sfx, W("Z6", "coupe"), trombone(), .3)
add(sfx, A("N14"), hit(.8, 60), .6); add(sfx, W("N14", "legendes") + .5, hit(1.2, 45), 1.0); add(sfx, W("N14", "legendes") + .5, clang(), .3)
add(sfx, W("N14", "egalite"), ding(), .4); add(sfx, W("N14", "egalite"), hit(.6, 70), .6)
add(sfx, W("N14", "commente"), blip(988), .4); add(sfx, W("N14", "commente") + .1, blip(1318), .4)
add(sfx, A("K4") - .3, whoosh(.6, 80, 600), .4)
for k in range(5): add(sfx, A("K4") + .9 + k * .2, snip(), .3)
add(sfx, W("Z7", "cheveux") + .3, hit(.5, 70), .4)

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
