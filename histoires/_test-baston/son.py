# Son de la baston (synthèse + voix) : python3 son.py sortie.wav
import sys, subprocess, numpy as np, wave
R = 44100; D = 31.2; n = int(R * D); t = np.arange(n) / R; rng = np.random.default_rng(8); M = np.zeros(n); u = lambda d: np.arange(int(d * R)) / R
def bp(x, a, b): f = np.fft.rfftfreq(len(x) * 2, 1 / R) + 1e-3; return np.fft.irfft(np.fft.rfft(x, len(x) * 2) / np.sqrt((1 + (a / f) ** 4) * (1 + (f / b) ** 4)))[:len(x)]
def pose(s, at, g=1.):
    i = int(at * R); s = s[max(0, -i):]; i = max(0, i); m = min(len(s), n - i)
    if m > 0: M[i:i + m] += s[:m] * g
V = np.zeros(n); K = np.full(n, 99.)   # V : piste des voix ; K : écart mini voix/bruitages (dB)
def dire(s, at, g=1., ecart=13.):
    i = int(at * R); s = s[:max(0, n - i)]; e = np.abs(s); a = s[e > .10 * e.max()]; s = s * (.17 * g / np.sqrt(np.mean(a ** 2))); V[i:i + len(s)] += s; f = np.flatnonzero(np.abs(s) > .02); K[i + f[0]:i + f[-1]] = np.minimum(K[i + f[0]:i + f[-1]], ecart)
def niveau(x, d): m = int(d * R); c = np.cumsum(np.concatenate([[0], x ** 2])); i = np.arange(len(x)); a, b = np.maximum(0, i - m // 2), np.minimum(len(x), i + m // 2); return np.sqrt((c[b] - c[a]) / (b - a) + 1e-12)
def mixe(M, V, K):
    M = M / np.abs(M).max(); m = niveau(M, .30); M = M * np.minimum(1, .19 / m)                       # aucun bruitage plus fort (en moyenne) qu'une voix
    m = niveau(M, .20); g = np.where(K < 90, np.minimum(1, .17 * 10 ** (-np.minimum(K, 90) / 20) / m), 1.); q = int(.01 * R); G = g[::q]; w = 12; pad = np.concatenate([np.ones(w), G, np.ones(w)]); G = np.array([pad[i:i + 2 * w + 1].min() for i in range(len(G))])
    o = np.empty(len(G)); y = 1.
    for i, x in enumerate(G): y += (x - y) * (.45 if x < y else .07); o[i] = y
    return M * np.interp(np.arange(len(M)), np.arange(len(o)) * q, o)
def limite(x, c=.89): e = np.abs(x); q = 220; P = np.pad(e, (0, -len(e) % q)).reshape(-1, q).max(1); P = np.maximum(P, np.maximum(np.r_[P[1:], 0], np.r_[0, P[:-1]])); G = np.minimum(1, c / np.maximum(P, 1e-6)); G = np.minimum(G, np.minimum(np.r_[G[1:], 1], np.r_[1, G[:-1]])); return np.clip(x * np.interp(np.arange(len(x)), np.arange(len(G)) * q + q / 2, G), -c, c)
def br(d, a, b): return bp(rng.standard_normal(int(d * R)), a, b)
def voix(f, a=0, b=99, fin=.04):
    v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768; v = v[int(a * R):int(b * R)].copy(); v /= np.abs(v).max(); m = int(fin * R); v[-m:] *= np.linspace(1, 0, m); v[:200] *= np.linspace(0, 1, 200)
    if 'cri1' in f or 'cri2' in f:   # cri d'horreur : une octave en dessous + un râle modulé + un filet suraigu
        i = np.arange(len(v)); lent = lambda k: np.interp(i * k, i, v, right=0); w = .55 * v + .95 * lent(.52) + .55 * lent(.74) * np.sign(np.sin(2 * np.pi * 38 * i / R)) + .30 * np.interp((i * 1.6) % max(1, len(v) - 1), i, v); w[-m:] *= np.linspace(1, 0, m); v = np.tanh(w / np.abs(w).max() * 2.6)
    return np.tanh(v * 1.3)
def boum(f, d, q=8): x = u(d); return np.sin(2 * np.pi * (f * x + f * .06 * (1 - np.exp(-x * 30)))) * np.exp(-x * q)
def souffle(d, a, b): x = u(d); return br(d, a, b)[:len(x)] * np.sin(np.pi * x / d) ** 2
def gong(m, d=1.): x = u(d); f = 440 * 2 ** ((m - 69) / 12); return sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * q) for r, a, q in ((1, .6, 3.5), (2.01, .28, 6), (2.9, .22, 9), (4.2, .12, 14)))
# musique : tambours et gongs rapides, coupés net quand il attrape le poignet
for k in range(26):
    a = 1.0 + k * .14
    if a > 4.62: break
    pose(boum(70 if k % 4 == 0 else 105, .3, 12), a, .55 if k % 4 == 0 else .26); pose(gong((50, 51, 57, 56)[k % 4], .5), a, .13); pose(br(.05, 3000, 9000) * np.exp(-u(.05) * 70), a, .16)
M *= np.where(t < 4.66, 1, np.exp(-np.maximum(0, t - 4.66) * 60))
# monstre
c1, c2 = voix('cri1.mp3', .15), voix('cri2.mp3', .1); pose(c2[:int(.60 * R)] * np.minimum(1, (.60 - u(.60)) / .03), 4.10, .62)
pose(souffle(.75, 250, 2200), 1.38, 1.5); pose(boum(48, .6, 5), .98, .7)
for a in (2.82, 3.34, 3.86): pose(souffle(.24, 1500, 8000), a - .13, 1.1); pose(sum(np.sin(2 * np.pi * f * u(.18)) for f in (3100, 4270, 5530)) * np.exp(-u(.18) * 32), a, .06)
for a in (1.12, 1.33, 1.95, 2.2): pose(souffle(.16, 120, 900), a, .8)
# poignet attrapé, bras qui tire
pose(br(.09, 500, 4500) * np.exp(-u(.09) * 50), 4.67, 1.1); pose(boum(95, .2, 18), 4.67, .9)
for a in (4.88, 5.80): pose(br(.13, 300, 1600) * np.exp(-u(.13) * 22), a, .28)
# LA baffe : claquement sec + grave, puis envol et crash
pose(souffle(.26, 700, 5000), 6.57, .9); x = u(.5); pose(br(.5, 700, 7500) * np.exp(-x * 26) + .5 * np.roll(br(.5, 900, 5000) * np.exp(-x * 40), 700), 6.795, 2.3); pose(boum(58, .8, 6), 6.795, 1.3)
x = u(.62); pose(np.sin(2 * np.pi * (1500 * x - 900 * x ** 2)) * np.sin(np.pi * x / .62) * .5 + souffle(.62, 300, 3000), 6.98, .30)
for a, g in ((7.62, 1.0), (7.92, .5), (8.1, .28)): x = u(.6); pose(boum(50, .7, 7), a, 1.2 * g); pose(br(.6, 120, 2500) * np.exp(-x * 11), a, 1.0 * g)
X = 18.8   # décalage de la fin
# elle se relève en hurlant ; photo du papi
pose(voix('cri2.mp3', .1, 1.0, .2), 8.80, .62); pose(souffle(.5, 200, 1800), 8.38, .8)
pose(souffle(.2, 900, 5000), 9.62, .6); dire(voix('papi.mp3', 0, 2.6, .1), 9.90); pose(gong(74, 1.2) + gong(78, 1.2) + gong(81, 1.2), 11.02, .22); dire(voix('mange.mp3', 0, 2.2, .1), 12.50)
# charge : grondement qui monte, battements, syllabes en écho
def echo(v, g=.38, d=.17, k=4): m = int(d * R); o = np.zeros(len(v) + m * k); [o.__setitem__(slice(i * m, i * m + len(v)), o[i * m:i * m + len(v)] + v * g ** i) for i in range(k)]; return o
x = u(6.0); mt = x / 6; f = 45 + 95 * mt ** 2; ph = 2 * np.pi * np.cumsum(f) / R; pose((np.sin(ph) + .5 * np.sin(2.01 * ph) + .3 * np.sin(5 * ph + 3 * np.sin(2 * np.pi * 7 * x))) * (.10 + .32 * mt) * np.minimum(1, x / .3), 14.0, 1.0); pose(br(6.0, 1800, 7000) * (.02 + .16 * mt ** 2) * (.6 + .4 * np.sin(2 * np.pi * 13 * x)), 14.0, 1.0)
for a in (14.66, 15.52, 16.40, 17.72): pose(boum(52, .6, 6), a, .85)
# UN SEUL cri du Ka au HAAA : chaque syllabe est tenue jusqu'à la suivante (étirée sans changer la hauteur), fondus croisés, réverbe diffuse (pas d'écho qui répète)
def tenue(f, a, b, d): v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', f, '-ac', '1', '-ar', str(R), '-af', f'rubberband=tempo={(b - a) / d:.4f}:formant=preserved:pitchq=quality:transients=smooth', '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768; v = v[:int(d * R)]; return np.tanh(v / np.abs(v).max() * 1.3)
KM = np.zeros(int(9.6 * R)); FX_ = .09
for f, a, b, p, q, g0, g1 in (('crie1', 0, 1.12, 14.66, 15.52, 1.12, 1.18), ('crie2', .05, 1.02, 15.52, 16.40, 1.18, 1.22), ('crie3', .04, .88, 16.40, 17.72, 1.20, 1.24), ('crie4', 0, .92, 17.72, 19.64, 1.15, 1.32), ('crie5', 0, 3.5, 19.64, 23.05, 1.35, 1.35)):
    v = tenue(f + '.mp3', a, b, q - p + FX_); e = np.linspace(g0, g1, len(v)); m = int(FX_ * R); e[:m // 3] *= np.linspace(0, 1, m // 3); e[-m:] *= np.linspace(1, 0, m); i = int((p - 14.66) * R); KM[i:i + len(v)] += v * e
ri = rng.standard_normal(int(.7 * R)) * np.exp(-u(.7) * 7); ri /= np.sqrt((ri ** 2).sum()); n2 = len(KM) + len(ri); KM = KM + .20 * np.fft.irfft(np.fft.rfft(KM, n2) * np.fft.rfft(ri, n2), n2)[:len(KM)]
dire(KM, 14.66, 1.20, 9)
for k in range(14): a = 14.7 + 5.0 * (1 - (1 - k / 14) ** 1.5); pose(boum(66, .25, 14), a, .35)
for a in (16.45, 16.65, 16.85, 17.2, 17.45): pose(boum(40, .9, 5), a, .8); pose(souffle(.6, 150, 1600), a - .05, .8)
x = u(.7); pose(np.sin(2 * np.pi * 2900 * x) * np.exp(-x * 7) + .6 * np.sin(2 * np.pi * 4350 * x) * np.exp(-x * 9), 18.28, .16)      # éclat dans l'œil
pose((lambda x: np.sin(2 * np.pi * np.cumsum(700 + 900 * (x / .30) ** 2) / R) * np.sin(np.pi * x / .30) ** 2)(u(.30)), 19.02, .5)   # goutte de sueur : elle est sans voix
# HA : coupure nette, puis le rayon
cut = (t > 19.98) & (t < 20.13); M[cut] *= .05
L = 5.5; x = u(L); en = np.minimum(1, x / .04) * np.where(x < 5.0, 1, np.exp(-(x - 5.0) * 6)); ro = br(L, 60, 900) * 1.5 + br(L, 900, 6000) * .42 * (.7 + .3 * np.sin(2 * np.pi * 17 * x)); to = np.sign(np.sin(2 * np.pi * (72 * x + 2 * np.sin(2 * np.pi * 5 * x)))) * .20 + np.sin(2 * np.pi * (320 * x + 6 * np.sin(2 * np.pi * 9 * x))) * .12
pose(np.tanh((ro + to) * 1.2) * en * np.where(x < 2.6, .55, np.minimum(1, .55 + (x - 2.6) * 1.5)), 20.13, .62); pose(boum(38, 1.6, 2.6), 20.13, 1.5); pose(br(.5, 300, 7000) * np.exp(-u(.5) * 9), 20.13, 1.3)
for a in (20.6, 21.7, 22.5, 23.9): pose(boum(44, .8, 5), a, .9)
pose(voix('cri1.mp3', .1, 1.85, .3), 23.05, 1.0)   # un seul hurlement
pose(boum(36, 1.2, 3), 24.62, 1.3); pose(br(.4, 500, 8000) * np.exp(-u(.4) * 12), 24.62, 1.1)
x = u(1.8); pose(boum(34, 1.8, 2.0) * 1.1 + br(1.8, 60, 1400) * np.exp(-x * 2.4), 25.97, 1.1)
# il repart : tongs, petits gongs paresseux, puis elle retombe du ciel
for k in range(7): a = X + 8.45 + k * .55; pose(boum(85, .12, 30) * .5 + br(.12, 300, 2200) * np.exp(-u(.12) * 45), a, .5); pose(br(.24, 700, 3800) * np.exp(-u(.24) * 10) * np.minimum(1, u(.24) / .09), a - .16, .18)
for k, m in enumerate((62, 67, 69, 74, 69)): pose(gong(m), X + 8.45 + k * .55, .16)
dire(voix('coucher.mp3', 0, .62, .1), X + 9.60); dire(voix('coucher.mp3', 1.68, 2.75, .1), X + 10.33)
x = u(.75); pose(np.sin(2 * np.pi * (1500 * x - 700 * x ** 2)) * (x / .75) ** 2, X + 10.63, .16)
for a, g in ((11.38, 1.), (11.55, .4)): x = u(.6); pose(boum(50, .7, 7), X + a, 1.2 * g); pose(br(.6, 120, 2500) * np.exp(-x * 11), X + a, 1.0 * g)
pose(gong(74, .6) + gong(81, .6), X + 11.95, .18)
for f, v, p in ((4300, 17, 0), (4750, 21, .4)): M += .012 * np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * v * t), 0, 1) ** 2 * (np.sin(2 * np.pi * (.8 * t + p)) > -.2) * ((t > 4.9) & (t < 6.5) | (t > 9.6) & (t < 14) | (t > 27.4))
# craquements d'os (tête qui se retourne), langue, éclairs
def crac(a, g=.5):
    for j, d in enumerate((0, .025, .06, .085, .12)): pose(br(.05, 900, 5200) * np.exp(-u(.05) * 95), a + d, g * (1 - .12 * j)); pose(boum(170 - 14 * j, .06, 45), a + d, g * .5)
crac(.13, .8); crac(8.52, .5); crac(8.72, .8); crac(8.95, .8); pose(souffle(.35, 250, 1100), .35, .5); pose(souffle(.35, 250, 1100), 9.05, .5)
rz = np.random.default_rng(3)
def eclairs(a, b, n, g):
    for x0 in np.sort(rz.uniform(a, b, n)):
        d = rz.uniform(.05, .22); x = u(d); s = br(d, 1500, 11000) * (rng.random(len(x)) < .35 + .3 * np.sin(2 * np.pi * rz.uniform(40, 110) * x)) * np.exp(-x * rz.uniform(10, 26)) + .35 * np.sign(np.sin(2 * np.pi * rz.uniform(90, 180) * x)) * np.exp(-x * 22); pose(s, x0, g * rz.uniform(.5, 1.1))
eclairs(14.0, 14.6, 5, .28); eclairs(14.6, 16.3, 22, .42); eclairs(16.4, 17.7, 24, .65); eclairs(17.7, 18.6, 10, .35); eclairs(19.5, 19.98, 12, .7); eclairs(20.13, 22.6, 24, .30); eclairs(22.6, 25.2, 34, .55); eclairs(25.3, 26.3, 8, .3)
for a in (16.45, 20.13, 24.62): x = u(1.1); pose(br(1.1, 80, 5000) * np.exp(-x * 5) * (1 + .8 * np.sin(2 * np.pi * 23 * x)), a, .8)
pose(souffle(.30, 300, 3500), 13.12, .8); pose(souffle(.48, 200, 2600), 13.44, .9); pose(boum(60, .35, 11), 13.92, .8); pose(souffle(.2, 500, 6000), 19.62, 1.3); pose(boum(52, .5, 8), 19.76, 1.2)
dire(voix('fini.mp3', 0, 1.0), 5.55)
M = np.tanh(M * 1.05); M[-3000:] *= np.linspace(1, 0, 3000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([M, V, K]))
F_ = limite((mixe(M, V, K) + V) * 1.6); w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((F_ * 32767).astype(np.int16).tobytes())
