"""ZEYRO vs LES LÉGENDES ép.5 — musique (bourdon crépuscule + cordes graves, percussions du combat), bruitages synthétisés,
fausse voix de la mère déformée, mix avec la voix -> build/mix.wav"""
import json, os, re, wave, unicodedata
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, "build")
SR = 44100
tl = json.load(open(os.path.join(B, "timeline.json")))
DUR = tl["duration"]; N = int(DUR * SR) + SR
R = np.random.default_rng(5)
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

VF = 1.25; FIGHT = A("FIGHT"); FEND = Bf("FIGHT"); MAISON = A("N11")
IMP = [FIGHT + (.85) / VF, FIGHT + (2.25) / VF, FIGHT + (3.4) / VF]; LAND = IMP[2] + (1.5) / VF; TJ = FIGHT + (5.75) / VF; TCR = TJ + (1.35) / VF   # TJ : clé de bras au sol, TCR : crac

# ---------- MUSIQUE ----------
t_all = tt(N / SR)
# bourdon de crépuscule : la mineur grave + quinte, qui respire
dr = (np.sin(2 * np.pi * 55 * t_all) * .5 + np.sin(2 * np.pi * 82.4 * t_all + np.sin(t_all * .25)) * .28
      + np.sin(2 * np.pi * 110.6 * t_all) * .12 + np.sin(2 * np.pi * 164.8 * t_all) * .05 * np.sin(t_all * .6)) * (.65 + .35 * np.sin(t_all * .21))
# vent glacé (bruit filtré qui ondule)
vent = bandnoise(N / SR, 250, 1400) * (.5 + .5 * np.sin(t_all * .37) * np.sin(t_all * .13 + 1))
pts = [(0, .0), (A("M1"), .0), (A("M1") + .1, .4), (A("N1"), .55), (A("TITRE"), .9), (A("N3"), .45), (A("Z1"), .35), (A("N4"), .6), (A("N7"), .85),
       (A("M1b"), .2), (A("Z2"), .3), (A("W1"), .7), (A("Z3"), .3), (A("W2"), .8), (A("Z5"), .5), (FIGHT - (.3) / VF, 1.0), (FIGHT, .0),
       (FEND, .0), (A("W3"), .35), (A("N10"), .55), (A("M2"), .4), (A("Z7"), .3), (MAISON - .2, .3), (MAISON, .0)]
lvl = np.interp(t_all, [p[0] for p in pts], [p[1] for p in pts])
music += np.stack([dr * lvl, dr * lvl], 1) * .3
music += np.stack([vent, np.roll(vent, 900)], 1) * (lvl * (t_all < MAISON))[:, None] * .07

def corde(f, d=2.0, g=1.0):
    t = tt(d); ph = 2 * np.pi * f * t + .6 * np.sin(2 * np.pi * 5.2 * t)
    return (np.sin(ph) + .45 * np.sin(2 * ph) + .25 * np.sin(3 * ph) + .12 * np.sin(4 * ph)) * env(d, .35, .6) * g
AM = [110.0, 123.5, 130.8, 146.8, 164.8, 174.6, 196.0, 220.0]          # la mineur
def ligne(t0, notes, mul=1, gain=.12, d=1.4, pan=0):
    for dt, k in notes: add(music, t0 + dt, reverb(corde(AM[k] * mul, d), 1.8, .4), gain, pan)
ligne(A("M1") + .1, [(0, 0), (1.2, 2), (2.4, 1)], .5, .14, 2.2)
ligne(A("N1"), [(0, 4), (1.0, 5), (2.0, 4), (3.0, 2)], .5, .13, 1.6, -.2)
ligne(A("N3"), [(0, 0), (1.4, 2), (2.8, 4)], .5, .12, 2.0, .2)
ligne(A("N7"), [(0, 7), (.9, 6), (1.8, 5), (2.7, 4)], .5, .16, 1.3)
ligne(A("W2"), [(0, 0), (.4, 1), (.8, 0), (1.2, 1), (1.6, 0)], .5, .2, .6)
# montée avant le combat (Z5 → FIGHT) : tambours qui accélèrent
def tom(f=70, d=.45): t = tt(d); return np.sin(2 * np.pi * f * t * (1 - .4 * t / d)) * np.exp(-t * 8)
t0, ti = A("Z5"), .55
while t0 < FIGHT - (.1) / VF: add(music, t0, tom(65), .5); t0 += ti; ti = max(.18, ti * .93)
# combat : percussions + cordes rapides (le ralenti coupe la musique autour des coups)
k = 0; tk = FIGHT
while tk < FEND:
    near = min(abs(tk - i) for i in IMP)
    if near > .25: add(music, tk, tom(72 if k % 2 == 0 else 98, .35), .55 if k % 4 == 0 else .3); add(music, tk, corde(AM[[0, 2, 4, 2, 5, 4, 2, 1][k % 8]], .22), .08, .3 * (-1) ** k)
    tk += .19; k += 1
ligne(A("W3"), [(0, 4), (1.2, 2), (2.4, 0)], .5, .12, 2.0)               # le Wendigo à genoux
ligne(A("N10"), [(0, 0), (1.0, 1), (2.0, 0), (3.0, 6)], .5, .12, 1.6)
# maison : petite musique douce et ironique (pizzicati)
def pizz(f, d=.35): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 12)
JOLI = [261.6, 293.7, 329.6, 349.2, 392.0, 440.0]
for i in range(int((DUR - MAISON) / .3)):
    add(music, MAISON + .1 + i * .3, pizz(JOLI[[0, 2, 4, 2, 3, 1, 5, 4][i % 8]]), .09, .25 * (-1) ** i)
    if i % 4 == 0: add(music, MAISON + .1 + i * .3, pizz(130.8, .5), .1)

# ---------- SFX ----------
def hit(d=1.2, f=48):
    t = tt(d); return np.sin(2 * np.pi * f * t * (1 - .35 * t / d)) * np.exp(-t * 3.5) + noise(d) * np.exp(-t * 18) * .4
def punch(): t = tt(.35); return np.sin(2 * np.pi * 85 * t * (1 - .5 * t)) * np.exp(-t * 14) + bandnoise(.35, 300, 5000) * np.exp(-t * 40) * .8
def whoosh(d=1.0, lo=300, hi=3000): t = tt(d); return bandnoise(d, lo, hi) * np.sin(np.pi * t / d) ** 2
def pasneige(): t = tt(.22); return bandnoise(.22, 400, 3500) * np.exp(-t * 16) * (R.random(len(t)) > .35)
def craque(): t = tt(.12); return bandnoise(.12, 800, 6000) * np.exp(-t * 50)
def branche(): x = np.zeros(int(.4 * SR)); [x.__setitem__(slice(int(o * SR), int(o * SR) + int(.12 * SR)), craque()) for o in (0, .07, .15)]; return x
def rugit(d=2.2, f0=70):
    t = tt(d); f = f0 * (1 + .25 * np.sin(t * 3)) * (1 - .3 * t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    v = np.tanh(3 * (np.sin(ph) + .6 * np.sin(2.01 * ph) + .4 * np.sin(3.03 * ph))) + bandnoise(d, 200, 2500) * .7
    return reverb(v * env(d, .08, .6) * (1 + .4 * np.sin(t * 37)), 2.0, .4)
def souffle(d=1.4): t = tt(d); return bandnoise(d, 200, 1800) * np.sin(np.pi * t / d) ** 1.5
def soupir(d=1.1): t = tt(d); return bandnoise(d, 300, 2600) * np.sin(np.pi * t / d) ** 1.2 * (1 - .6 * t / d)
def os_(): t = tt(.3); return (bandnoise(.3, 1200, 8000) * np.exp(-t * 30) + np.sin(2 * np.pi * 420 * t) * np.exp(-t * 40) * .5)
def ding(): t = tt(.7); return (np.sin(2 * np.pi * 1318 * t) + .6 * np.sin(2 * np.pi * 1976 * t)) * np.exp(-t * 6)
def blip(f=880): t = tt(.09); return np.sin(2 * np.pi * f * t) * np.exp(-t * 40)
def gps(): x = np.zeros(int(.5 * SR)); x[:int(.09 * SR)] += blip(988)[:int(.09 * SR)]; x[int(.15 * SR):int(.24 * SR)] += blip(1318)[:int(.09 * SR)]; return x
def erreur(): t = tt(.5); return np.sign(np.sin(2 * np.pi * 180 * t)) * .4 * env(.5, .005, .05) * (np.sin(2 * np.pi * 8 * t) > 0)
def glitch(d=.5):
    t = tt(d); return (np.sign(np.sin(2 * np.pi * 60 * t)) * (R.random(len(t)) > .5) * .5 + bandnoise(d, 2000, 9000) * .5) * (np.sin(2 * np.pi * 14 * t) > 0)
def riser(d): t = tt(d); return (bandnoise(d, 200, 3000) * .5 + np.sin(2 * np.pi * (60 + 140 * t / d) * t) * .5) * (t / d) ** 2
def chute(): t = tt(1.0); return np.sin(2 * np.pi * 50 * t * (1 - .3 * t)) * np.exp(-t * 4) + bandnoise(1.0, 200, 3000) * np.exp(-t * 6) * .6
def craquecou(): x = np.zeros(int(.5 * SR)); [x.__setitem__(slice(int(o * SR), int(o * SR) + int(.12 * SR)), craque() * .8) for o in (0, .11, .25)]; return x
def trombone():
    out = np.zeros(int(2.4 * SR))
    for k, (f0, d) in enumerate([(294, .45), (277, .45), (262, .45), (247, 1.0)]):
        t = tt(d); f = f0 * (1 + .01 * np.sin(2 * np.pi * 6 * t)) * (1 - (.06 * t / d if k == 3 else 0)); ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * env(d, .03, .1); i = int(k * .5 * SR); out[i:i + len(x)] += x[:len(out) - i]
    return out * .5
def vaisselle(d=1.5):
    t = tt(d); x = sum(np.sin(2 * np.pi * (1800 + R.random() * 3000) * t) * np.exp(-t * (10 + R.random() * 15)) * (t > o) for o in (0, .3, .7, 1.0))
    return x * .15 + bandnoise(d, 300, 2000) * env(d, .1, .3) * .3
def frigo(d): t = tt(d); return (np.sin(2 * np.pi * 50 * t) * .5 + np.sin(2 * np.pi * 100 * t) * .2) * env(d, .5, .5)

# ambiance forêt : vent (dans la musique) + craquements lointains
for k in range(14):
    tk = .5 + k * (MAISON - 1) / 14 + R.random() * 1.5
    if tk < MAISON - .5: add(sfx, tk, branche(), .12 + R.random() * .1, R.uniform(-.8, .8))
add(sfx, A("M1"), hit(.9, 45), .6)
# accroche : coup au ventre, puis uppercut (mêmes instants que la scène)
add(sfx, 0, whoosh(.25, 500, 5000), .7); add(sfx, .28, punch(), 1.4); add(sfx, .28, hit(.8, 55), .9); add(sfx, .33, rugit(.5, 95), .4)
add(sfx, 1.4, whoosh(.3, 300, 4000), .8); add(sfx, 1.69, punch(), 1.5); add(sfx, 1.69, hit(1.4, 40), 1.3); add(sfx, 1.74, os_(), .8); add(sfx, 1.8, rugit(.6, 110), .4)
for k in range(12): add(music, k * .15, tom(72 if k % 2 == 0 else 98, .3), .5 if k % 4 == 0 else .28)
for a, b in ((A("M1"), A("N2")), (A("N4"), A("N5"))):                         # le Wendigo rôde : pas rapides, secs
    for k in range(int((b - a) / .381)): add(sfx, a + .15 + k * .381, pasneige(), .45, .4 * (-1) ** k); add(sfx, a + .17 + k * .381, craque(), .2, .4 * (-1) ** k)
add(sfx, A("N1") - .1, whoosh(1.0, 100, 600), .35)
add(sfx, A("N2") - .2, rugit(1.6, 60), .35)
add(sfx, A("TITRE") - .5, whoosh(.5, 300, 4000)[::-1], .5); add(sfx, A("TITRE"), hit(1.4, 40), 1.1)
for k in range(int((Bf("Z1") + .1 - A("N3")) / .444)): add(sfx, A("N3") + .1 + k * .444, pasneige(), .4, .2 * (-1) ** k)
add(sfx, W("N3", "gps"), gps(), .5); add(sfx, W("Z1", "tout") , gps(), .45); add(sfx, Bf("Z1") - .6, erreur(), .25)
add(sfx, W("Z1", "putain"), soupir(), .55)
add(sfx, W("N4", "trois"), hit(1.0, 48), .8); add(sfx, W("N4", "crane"), os_(), .5)
add(sfx, A("N5"), whoosh(.6, 100, 900), .4); add(sfx, W("N5", "wendigo"), hit(1.4, 38), 1.0); add(sfx, W("N5", "wendigo"), rugit(1.8, 55), .45)
add(sfx, A("N7") + .1, hit(.6, 70), .5)
for k in range(int((A("M1b") - .25 - A("N7")) / .303)): add(sfx, A("N7") + .2 + k * .303, pasneige(), .5, -.3); add(sfx, A("N7") + .25 + k * .303, craque(), .25, -.3)   # pas lourds, à-coups
add(sfx, A("M1b") - .3, souffle(1.6), .25)
add(sfx, A("W1") + .15, soupir(), .45)                                   # Zeyro soupire
add(sfx, W("Z2", "jamais"), blip(660), .2)
add(sfx, A("Z3") - .25, whoosh(.4, 200, 2000), .45)                      # il se retourne
add(sfx, A("W2") - .1, riser(.3), .4); add(sfx, A("W2"), rugit(2.0, 65), .85); add(sfx, A("W2"), hit(1.0, 42), .7)
add(sfx, W("Z5", "viens") - .2, soupir(), .45)
add(sfx, A("Z5") + .4, craquecou(), .6)                                  # il fait craquer sa nuque
add(sfx, A("N9"), hit(.8, 55), .6)
add(sfx, FIGHT - (.4) / VF, riser(.4), .7)
for k in range(3): add(sfx, FIGHT + (5.08 + k * .15) / VF, pasneige(), .6)                                  # il court
add(sfx, TJ - (.3) / VF, whoosh(.35, 200, 2500), .6); add(sfx, TJ, chute(), .6); add(sfx, TJ + (.45) / VF, whoosh(.45, 150, 1200), .5); add(sfx, TJ + (.92) / VF, chute(), .7)   # saut, chute arrière
add(sfx, TJ + (.5) / VF, rugit(.8, 105), .4)
for k in range(5): add(sfx, TJ + (1.05 + k * .314) / VF, pasneige(), .7); add(sfx, TJ + (1.05 + k * .314) / VF, tom(90, .12), .3)    # il tape au sol
add(sfx, TCR - (.3) / VF, riser(.3), .5); add(sfx, TCR, os_(), 1.3); add(sfx, TCR + (.03) / VF, os_(), 1.0); add(sfx, TCR + (.07) / VF, craque(), .8); add(sfx, TCR, hit(1.2, 45), .9); add(sfx, TCR + (.1) / VF, rugit(1.3, 150), .6)
for i, ti in enumerate(IMP):
    add(sfx, ti - .25, whoosh(.3, 400, 5000), .7, .2 * (-1) ** i)
    add(sfx, ti, punch(), 1.3); add(sfx, ti, hit(1.6 if i == 2 else 1.0, 40 if i == 2 else 55), 1.2 if i == 2 else .8)
    add(sfx, ti + .05, os_(), .5 if i < 2 else .8)
add(sfx, IMP[0] + (.1) / VF, rugit(.6, 90), .4); add(sfx, IMP[1] + (.1) / VF, rugit(.6, 100), .4)
add(sfx, LAND, chute(), 1.1); add(sfx, IMP[2] + (.3) / VF, whoosh(1.1, 100, 900), .5)
add(sfx, TCR + (.75) / VF, ding(), .45)                                     # K.O.
add(sfx, FIGHT + (.05) / VF, whoosh(.45, 300, 3000), .7); add(sfx, FIGHT + (.3) / VF, rugit(.5, 95), .35)          # il se jette, griffe
add(sfx, FIGHT + (.4) / VF, whoosh(.25, 800, 6000), .5, -.3)                                              # esquive
add(sfx, FIGHT + (1.35) / VF, whoosh(.35, 600, 5000), .7, .3); add(sfx, FIGHT + (1.5) / VF, whoosh(.25, 800, 6000), .45, -.3)   # revers + esquive arrière
add(sfx, FIGHT + (2.7) / VF, pasneige(), .6); add(sfx, IMP[2] - (.4) / VF, whoosh(.35, 200, 2500), .6)          # appel, saut
add(sfx, IMP[2] + (.6) / VF, pasneige(), .7)                                                              # réception
add(sfx, A("W3"), souffle(1.4), .4)
add(sfx, A("N10") + .2, trombone(), .3)
add(sfx, A("M2") + .1, soupir(), .5)

for k in range(int((Bf("Z7") - A("Z7") - .5) / .444)): add(sfx, A("Z7") + .3 + k * .444, pasneige(), .3)
add(sfx, MAISON - .4, whoosh(.6, 80, 700), .45)
add(sfx, MAISON, frigo(DUR - MAISON), .08)
add(sfx, MAISON + .3, vaisselle(), .4)
add(sfx, A("W4") - .1, vaisselle(1.0), .3)
add(sfx, A("N12"), hit(.8, 60), .6); add(sfx, W("N12", "deux") + .2, hit(1.2, 45), 1.0); add(sfx, W("N12", "deux") + .2, ding(), .45)
add(sfx, A("N13") + .1, blip(988), .4); add(sfx, A("N13") + .2, blip(1318), .4)

# ---------- VOIX : fausse mère déformée (M1, M1b, M2), vraie mère propre (M3) ----------
with wave.open(os.path.join(B, "voice.wav")) as f:
    v = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32767
v = np.concatenate([v, np.zeros(max(0, N - len(v)))])[:N]
for c in ["M1", "M1b", "M2"]:
    i0, i1 = int(A(c) * SR), int(Bf(c) * SR) + int(.05 * SR); seg = v[i0:i1].copy(); t = tt(len(seg) / SR)[:len(seg)]
    grave = np.interp(np.arange(len(seg)) * .9, np.arange(len(seg)), seg)          # un peu plus grave
    wob = seg * (.75 + .25 * np.sin(2 * np.pi * 31 * t)) + grave * .55 + seg * np.sin(2 * np.pi * 70 * t) * .25
    wet = reverb(wob, 2.4, .55)[:len(seg) + int(1.2 * SR)]
    v[i0:i1] = 0; j = min(N, i0 + len(wet)); v[i0:j] += wet[:j - i0] * .9
voice = np.stack([v, v], 1)

# ---------- MIX ----------
venv = np.convolve(np.abs(voice[:, 0]), np.ones(2205) / 2205, "same")
parle = np.clip(venv / .04, 0, 1)
parle = np.convolve(parle, np.ones(int(.25 * SR)) / int(.25 * SR), "same").clip(0, 1)
duck = .6 * (1 - .7 * parle)
mix = voice * 1.0 + music * duck[:, None] + sfx * .38 * (1 - .55 * parle)[:, None]
end = int(DUR * SR); mix = mix[:end]
fade = int(.3 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix /= max(1e-9, np.abs(voice).max()) / .8
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
with wave.open(os.path.join(B, "mix.wav"), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix ok", round(len(mix) / SR, 2))
