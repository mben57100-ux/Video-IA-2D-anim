# Son de l'épisode 9 (synthèse + voix), temps en secondes de la vidéo : python3 son.py sortie.wav bus.npy
import sys
D9 = 85.9; src = open('../_test-baston/son.py').read(); exec(src[:src.index('# musique')].replace('D = 31.2', f'D = {D9}')); exec(src[src.index('def crac('):src.index('crac(.13')]); rz = np.random.default_rng(3); exec(src[src.index('def eclairs('):src.index('eclairs(14.0')])
BASE = voix; voix = lambda f, a=0, b=99, fin=.04: BASE('voix/' + f + '.wav', a, b, fin)
def rev(s, d=1.6, g=.35, lo=300, hi=6000): x = u(d); h = bp(rng.standard_normal(len(x)), lo, hi) * np.exp(-x * 4.2 / d); L = len(s) + len(h); w = np.fft.irfft(np.fft.rfft(s, 2 * L) * np.fft.rfft(h, 2 * L))[:L]; w *= g * np.abs(s).max() / np.abs(w).max(); w[:len(s)] += s; return w
def nappe(a, b, notes, g): d = b - a; x = u(d); e = np.minimum(1, x / .5) * np.minimum(1, (d - x) / .15); pose(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * x + .8 * np.sin(2 * np.pi * (.21 + .07 * i) * x)) for i, m in enumerate(notes)) * e, a, g)
def tonnerre(a, g=.8, d=1.8): x = u(d); pose(br(d, 25, 260) * np.minimum(1, x / .03) * np.exp(-x * 2.2), a, g); pose(br(.25, 400, 6000) * np.exp(-u(.25) * 18), a, g * .4)
def goutte(a, g=.5): x = u(.30); pose(np.sin(2 * np.pi * np.cumsum(700 + 900 * (x / .30) ** 2) / R) * np.sin(np.pi * x / .30) ** 2, a, g)
def verre_(a, g=1., n0=22):
    pose(br(.35, 2500, 13000) * np.exp(-u(.35) * 14), a, g)
    for i in range(n0): f = rng.uniform(2600, 7800); x = u(.22); pose(np.sin(2 * np.pi * f * x) * np.exp(-x * rng.uniform(18, 45)), a + rng.exponential(.14), g * rng.uniform(.08, .28))
def montee(a, d, g, f0=90, f1=900): x = u(d); m = x / d; pose(np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * m ** 2) / R) * m * .35 + br(d, 300, 7000) * m ** 3 * .5, a, g)
def ambiance(a, b, f):      # f(durée) : son continu, fondu aux deux bouts
    d = b - a; x = u(d); s = f(d); e = np.minimum(1, x / .04) * np.minimum(1, (d - x) / .04); pose(s[:len(x)] * e, a)
def moteur(d, f=34, g=.10): x = u(d); w = 2 * np.pi * np.cumsum(f * (1 + .04 * np.sin(2 * np.pi * .7 * x) + .02 * np.sin(2 * np.pi * 3.1 * x))) / R; return g * (np.sin(w) + .6 * np.sin(2 * w + .4) + .5 * np.sin(3 * w) + .3 * np.sin(5 * w)) * (.85 + .15 * np.sin(w / 2)) + g * .30 * br(d, 60, 500)[:len(x)]
def pluie(d, g=.05, hi=7000): x = u(d); return g * br(d, 900, hi)[:len(x)]
def essuie(a, b): [pose(br(.30, 500, 2400) * np.sin(np.pi * u(.30) / .30) ** 2, k, .10) for k in np.arange(a, b, .604)]
dedans = lambda d: moteur(d) + pluie(d, .035, 3200)
# --- ACCROCHE
ambiance(0, 4.95, dedans); essuie(.2, 4.7); nappe(0, 4.9, (26, 33, 38), .09); tonnerre(1.32, .9); dire(voix('a1'), .35, 1.12, 15); pose(boum(46, .5, 8), 2.62, .7); nappe(2.62, 4.95, (38, 39, 45), .10); pose(br(1.0, 250, 2400) * (u(1.0)) ** 5, 3.95, .5); crac(4.05, .4); crac(4.22, .35)
x = u(1.9); cri = voix('cri', 0, 1.9, .25); i = np.arange(len(cri)); lent = np.interp(i * .55, i, cri, right=0); aigu = np.sin(2 * np.pi * np.cumsum(1500 + 500 * np.sin(2 * np.pi * 31 * x) + 260 * np.sin(2 * np.pi * 73 * x)) / R) * np.minimum(1, x / .01) * np.exp(-x * 2.0); cri = np.tanh((cri + .8 * lent) * 1.8); cri += .32 * aigu[:len(cri)]
pose(boum(34, 1.1, 3), 4.95, 1.6); pose(br(.5, 60, 9000) * np.exp(-u(.5) * 9), 4.95, 1.1); pose(rev(cri, .8, .22)[:int(2.05 * R)] * np.minimum(1, (2.05 - u(2.05)) / .08), 4.95, 1.2)
ambiance(6.95, 11.68, dedans); essuie(7.2, 11.5); dire(voix('a2'), 7.1, 1.12); goutte(7.40); goutte(7.95, .3); dire(voix('a3'), 8.25, 1.05); goutte(10.2, .3)
# --- MAMIE
nappe(11.7, 18.45, (50, 57, 62), .028); [pose(gong(m, 1.2), 11.72 + i * .5, .12) for i, m in enumerate((62, 65, 69, 74, 72, 69))]; dire(voix('b1'), 11.75); pose(souffle(.25, 600, 4000), 15.08, .45); dire(voix('b2'), 15.35, 1.08); pose(boum(58, .6, 7), 18.2, .9)
# --- LA LÉGENDE
ambiance(18.5, 29.2, lambda d: pluie(d, .055)); tonnerre(18.75, .9); dire(voix('c1'), 18.6); nappe(18.5, 24.5, (26, 32, 38, 39), .10); pose(boum(44, .9, 5), 18.52, 1.); tonnerre(21.3, .7); pose(souffle(.3, 400, 5000), 22.85, .5)
ambiance(24.6, 27.2, lambda d: moteur(d, 40, .10) * np.linspace(1, .45, int(d * R))); x = u(1.1); pose(np.sin(2 * np.pi * np.cumsum(1900 - 500 * x) / R) * np.sin(np.pi * x / 1.1) ** 2 + br(1.1, 1500, 5000) * np.sin(np.pi * x / 1.1) ** 2 * .4, 25.4, .14); dire(voix('c2'), 24.65); tonnerre(27.9, .5)
ambiance(29.22, 33.95, lambda d: moteur(d) + pluie(d, .035, 3200)); dire(voix('c3'), 29.25, 1.05, 12); pose(boum(40, 1.0, 4), 29.95, 1.1); pose(voix('cri', .1, 1.1, .3), 29.98, .22); pose(boum(38, .8, 5), 32.2, 1.1); [goutte(32.55 + k * .38, .55) for k in range(4)]; nappe(32.35, 33.95, (26, 38, 39, 45), .11)
ambiance(33.95, 37.75, lambda d: moteur(d, 38, .13) + pluie(d, .05)); dire(voix('c4'), 34.0); pose(boum(50, .5, 7), 36.3, .7)
# --- LE VIRAGE
ambiance(37.75, 43.9, dedans); essuie(37.9, 43.3); nappe(37.75, 40.0, (26, 38, 39), .10); dire(rev(voix('d1'), .9, .25), 37.9, 1.02, 11); dire(voix('d2'), 40.1, 1.08); goutte(41.85); dire(voix('d3'), 42.4, 1.02, 11); pose(boum(46, .6, 6), 43.55, 1.2); pose(voix('cri', .1, .9, .2), 43.5, .20)
x = u(1.1); pose((np.sin(2 * np.pi * np.cumsum(1150 + 160 * np.sin(2 * np.pi * 9 * x)) / R) + .6 * np.sin(2 * np.pi * np.cumsum(1730 + 120 * np.sin(2 * np.pi * 13 * x)) / R) + .7 * br(1.1, 900, 4000)) * np.sin(np.pi * x / 1.1) ** .6, 43.62, .30)      # les pneus
pose(boum(42, 1.2, 3.5), 44.70, 1.8); pose(br(.6, 60, 8000) * np.exp(-u(.6) * 9), 44.70, 1.4); verre_(44.72, .7); [pose(gong(m, .8), 44.71, .35) for m in (55, 61, 68)]; pose(br(4.1, 120, 900) * np.minimum(1, u(4.1) / .3) * (.7 + .3 * np.sin(2 * np.pi * .8 * u(4.1))), 44.75, .28)      # la tôle, puis le vent
dire(voix('d4'), 46.2, 1.05, 11)
# --- L'EXTENSION DU TERRITOIRE
dire(voix('e1'), 48.9, 1.05, 12); nappe(48.85, 53.0, (38, 45, 50), .07); montee(50.8, 2.2, .6); pose(gong(74, 1.2), 51.78, .3); pose(boum(50, .6, 6), 51.78, 1.0); eclairs(51.8, 53.9, 18, .28)
dire(rev(voix('e2a'), 1.2, .30), 53.1, 1.12, 13); pose(boum(36, 1.6, 2.6), 54.02, 1.7); pose(br(1.2, 60, 5000) * np.exp(-u(1.2) * 4), 54.02, 1.1); dire(rev(voix('e2b'), 1.6, .30), 54.0, 1.35, 14); [pose(boum(70, .3, 13), 54.10 + k * .26, .9) for k in range(4)]; montee(55.0, 1.25, .7, 60, 500); pose(br(1.25, 100, 1500) * (u(1.25) / 1.25) ** 2, 55.0, .6)
pose(boum(30, 2.6, 1.7), 56.25, 1.8); [pose(gong(m, 2.2), 56.26, .18) for m in (62, 69, 74, 81)]; nappe(56.3, 68.25, (38, 45, 57, 64), .030); dire(voix('e3'), 56.3, 1.05, 12)
goutte(59.22, .8); pose(gong(86, 1.4), 59.23, .25); pose(gong(93, 1.2), 59.30, .14); goutte(61.7); goutte(62.2, .3)
for k in range(7): pose(boum(88, .16, 34) * .4 + br(.16, 500, 3500) * np.exp(-u(.16) * 26) * .5, 63.2 + k * .40, .45); goutte(63.24 + k * .40, .22)
dire(rev(voix('e4'), 1.4, .22), 63.5, 1.12); dire(rev(voix('e5'), 1.4, .22), 66.2, 1.12); montee(67.45, .72, .35, 200, 1700); eclairs(67.7, 68.2, 6, .3)
pose(br(.03, 1500, 9000), 68.20, 1.2); pose(boum(52, .55, 9) + .9 * br(.55, 60, 7000) * np.exp(-u(.55) * 16), 68.36, 2.2); pose(boum(62, .7, 7) + .5 * gong(38, .7), 68.76, 1.5); pose(br(.40, 300, 6000) * (u(.40) / .40) ** 3, 68.80, .7)
crac(69.20, 1.0); pose(boum(40, 1., 4), 69.26, 1.5); verre_(69.26, 1.2, 50); verre_(69.55, .7, 40); pose(boum(55, .5, 7) + .5 * br(.5, 100, 2500) * np.exp(-u(.5) * 14), 69.94, 1.6); ambiance(69.3, 74.8, lambda d: pluie(d, .05) * np.linspace(1, .1, int(d * R))); ambiance(69.95, 72.2, lambda d: moteur(d, 30, .07) * np.linspace(1, .5, int(d * R)))
# --- SA MAISON
dire(voix('f1'), 71.1); [pose(gong(m, 1.8), 73.5 + k * .28, .06) for k, m in enumerate((74, 78, 81, 86, 90, 93, 98))]; x = u(1.2); pose((.5 + .5 * np.sin(2 * np.pi * np.cumsum(6 + 12 * x) / R)) ** 6 * br(1.2, 500, 2200) * np.sin(np.pi * x / 1.2), 73.7, .35)
dire(rev(voix('f2'), .8, .28), 75.9, .95, 8); pose(souffle(1.1, 900, 8000), 76.2, .35); [pose(gong(m, 1.4), 76.35 + k * .09, .07) for k, m in enumerate((86, 90, 93, 98, 102))]
dire(voix('f3'), 77.1, 1.08); pose(boum(110, .22, 20) + .5 * br(.22, 200, 2500) * np.exp(-u(.22) * 28), 79.35, .9)      # la portière claque
# --- « REGARDE TON RÉTRO »
ambiance(79.65, 83.65, lambda d: moteur(d, 36, .11) * np.linspace(1, .6, int(d * R)) + pluie(d, .045)); ambiance(83.65, 85.72, lambda d: dedans(d) * .8); dire(voix('g1'), 79.75); nappe(83.65, 85.7, (26, 38, 39), .12); pose(boum(40, .9, 4), 84.45, 1.5); pose(gong(87, .9), 84.46, .22); pose(br(.9, 250, 2400) * (u(.9) / .9) ** 5, 84.82, .5)
for f, v, p in ((4300, 17, 0), (4750, 21, .4)): M += .008 * np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * v * t), 0, 1) ** 2 * (np.sin(2 * np.pi * (.8 * t + p)) > -.2) * ((t > 72.5) & (t < 79.6))
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-3000:] *= np.linspace(1, 0, 3000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
