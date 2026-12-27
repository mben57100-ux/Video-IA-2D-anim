# Son de l'épisode 10 (synthèse + voix) : python3 son.py sortie.wav bus.npy
import sys
from montage import vers, FIN
D9 = FIN; src = open('../_test-baston/son.py').read(); exec(src[:src.index('# musique')].replace('D = 31.2', f'D = {D9}')); exec(src[src.index('def crac('):src.index('crac(.13')]); rz = np.random.default_rng(3); exec(src[src.index('def eclairs('):src.index('eclairs(14.0')])
POSE, DIRE = pose, dire   # à partir d'ici, tous les temps sont en « temps scène » (voir montage.py)
def pose(s, at, g=1.): POSE(s, vers(at), g)
def dire(s, at, g=1., e=13.): DIRE(s, vers(at), g, e)
BASE = voix; voix = lambda f, a=0, b=99, fin=.04: BASE('voix/' + f + '.wav', a, b, fin)
def rev(s, d=1.6, g=.35, lo=300, hi=6000): x = u(d); h = bp(rng.standard_normal(len(x)), lo, hi) * np.exp(-x * 4.2 / d); L = len(s) + len(h); w = np.fft.irfft(np.fft.rfft(s, 2 * L) * np.fft.rfft(h, 2 * L))[:L]; w *= g * np.abs(s).max() / np.abs(w).max(); w[:len(s)] += s; return w
def nappe(a, b, notes, g): d = b - a; x = u(d); e = np.minimum(1, x / .5) * np.minimum(1, (d - x) / .15); pose(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * x + .8 * np.sin(2 * np.pi * (.21 + .07 * i) * x)) for i, m in enumerate(notes)) * e, a, g)
def tonnerre(a, g=.8, d=1.8): x = u(d); pose(br(d, 25, 260) * np.minimum(1, x / .03) * np.exp(-x * 2.2), a, g); pose(br(.25, 400, 6000) * np.exp(-u(.25) * 18), a, g * .4)
def goutte(a, g=.5): x = u(.30); pose(np.sin(2 * np.pi * np.cumsum(700 + 900 * (x / .30) ** 2) / R) * np.sin(np.pi * x / .30) ** 2, a, g)
def verre_(a, g=1., n0=22):
    pose(br(.35, 2500, 13000) * np.exp(-u(.35) * 14), a, g)
    for i in range(n0): f = rng.uniform(2600, 7800); x = u(.22); pose(np.sin(2 * np.pi * f * x) * np.exp(-x * rng.uniform(18, 45)), a + rng.exponential(.14), g * rng.uniform(.08, .28))
verre_note = lambda: sum(np.sin(2 * np.pi * f * u(1.2)) * np.exp(-u(1.2) * q) for f, q in ((2093, 3), (2637, 4), (3136, 4), (4186, 6), (5274, 7)))
def montee(a, d, g, f0=90, f1=900): x = u(d); m = x / d; pose(np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * m ** 2) / R) * m * .35 + br(d, 300, 7000) * m ** 3 * .5, a, g)
def ambiance(a, b, f):      # f(durée) : son continu, fondu aux deux bouts
    d = b - a; x = u(d); s = f(d); e = np.minimum(1, x / .04) * np.minimum(1, (d - x) / .04); pose(s[:len(x)] * e, a)
def moteur(d, f=34, g=.10): x = u(d); w = 2 * np.pi * np.cumsum(f * (1 + .04 * np.sin(2 * np.pi * .7 * x) + .02 * np.sin(2 * np.pi * 3.1 * x))) / R; return g * (np.sin(w) + .6 * np.sin(2 * w + .4) + .5 * np.sin(3 * w) + .3 * np.sin(5 * w)) * (.85 + .15 * np.sin(w / 2)) + g * .30 * br(d, 60, 500)[:len(x)]
def pluie(d, g=.05, hi=7000): x = u(d); return g * br(d, 900, hi)[:len(x)]
def essuie(a, b): [pose(br(.30, 500, 2400) * np.sin(np.pi * u(.30) / .30) ** 2, k, .10) for k in np.arange(a, b, .604)]
dedans = lambda d: moteur(d) + pluie(d, .035, 3200)
def fouet(a, g=.38, d=.32): x = u(d); m = x / d; pose(br(d, 350, 6500)[:len(x)] * np.sin(np.pi * m ** 1.4) ** 2, a - d * .55, g)
def os_(a, g=.7): crac(a, g); crac(a + .05, g * .6); pose(boum(120, .12, 30), a, g * .7)
def cogne(a, f=42, g=1.4): pose(boum(f, 1., 4), a, g); pose(br(.4, 60, 5000) * np.exp(-u(.4) * 12), a, g * .7)
def battement(a, g=.8): pose(boum(48, .25, 14), a, g); pose(boum(44, .25, 14), a + .22, g * .7)
def tele_(a, g=.8): x = u(.16); pose(np.sin(2 * np.pi * np.cumsum(2600 - 2200 * x / .16) / R) * np.exp(-x * 16) * .45 + br(.16, 1500, 9000)[:len(x)] * np.exp(-x * 30), a, g); pose(boum(70, .2, 18), a, g * .8)
def hurle(n, a, g, d=.8, r=.2): pose(rev(voix(n), d, r), a, g)
def griffe_(a, g=.5): fouet(a, g * 1.3, .26); x = u(.22); pose(sum(np.sin(2 * np.pi * f * x * (1 - .25 * x / .22)) for f in (3100, 4270, 5530)) * np.sin(np.pi * x / .22) ** 2, a - .08, g * .10); pose(br(.18, 2500, 11000) * np.sin(np.pi * u(.18) / .18) ** 2, a - .07, g * .5)
def frappe(a, f=52, g=1.7): pose(br(.02, 1500, 9000), a, g * .5); pose(boum(f, .7, 6) + .9 * br(.7, 90, 6000) * np.exp(-u(.7) * 14), a, g); crac(a + .01, g * .4)
def galop(a, b): [(pose(boum(rng.uniform(80, 120), .12, 28), k, .6), pose(br(.09, 400, 3500) * np.exp(-u(.09) * 40), k, .35)) for k in np.arange(a, b, .118)]
def laser(a, g=.4, f0=3200, f1=300, d=.22): x = u(d); m = x / d; w = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * (1 - m) ** 2) / R; pose((np.sin(w) + .4 * np.sin(2.01 * w)) * np.sin(np.pi * m ** .6) ** 2 * .5 + br(d, 2500, 12000)[:len(x)] * np.exp(-x * 20) * .4, a, g)
def bullet(a, d, g=.5): x = u(d); m = x / d; pose(np.sin(2 * np.pi * np.cumsum(170 - 120 * np.sin(np.pi * m)) / R) * np.sin(np.pi * m) * .9 + br(d, 80, 600)[:len(x)] * np.sin(np.pi * m) ** 2 * .7, a, g)
# --- instruments de la fête : derbouka, youyous, foule
doum = lambda g=1.: g * (boum(82, .34, 11))
def tek(f=640): x = u(.12); return .5 * np.sin(2 * np.pi * f * x) * np.exp(-x * 55) + .8 * br(.12, 1500, 9000)[:len(x)] * np.exp(-x * 60)
def derb(a, b, bt=.23, g=.5, plus=0):      # maqsum ; plus : roulements
    k = 0
    while a + k * bt < b - .02:
        q = k % 8; x = a + k * bt
        if q in (0, 4): pose(doum(), x, g)
        elif q in (1, 3, 6): pose(tek(), x, g * .8)
        else: pose(tek(820), x, g * .28)
        if plus: pose(tek(900), x + bt / 2, g * .35 * plus)
        k += 1
def youyou(a, d=1.3, f=1050, g=.2): x = u(d); w = f * (1 + .10 * np.sign(np.sin(2 * np.pi * 11.5 * x)) * .8 + .04 * x / d); p = 2 * np.pi * np.cumsum(w) / R; pose(rev((np.sin(p) + .45 * np.sin(2 * p) + .22 * np.sin(3 * p)) * (.65 + .35 * np.sin(2 * np.pi * 23 * x)) * np.minimum(1, x / .06) * np.minimum(1, (d - x) / .2), 1.2, .30), a, g)
foule_ = lambda d: br(d, 250, 1800)[:int(d * R)] * (.7 + .3 * np.sin(2 * np.pi * 3.1 * u(d)[:int(d * R)])) * .10
vent = lambda d: br(d, 120, 700)[:int(d * R)] * .16 * (.6 + .4 * np.sin(2 * np.pi * .35 * u(d)[:int(d * R)]))
feu = lambda d: br(d, 60, 900)[:int(d * R)] * .16
def pas(a, b, e=.5, g=.22): [pose(br(.12, 400, 3000) * np.sin(np.pi * u(.12) / .12) ** 2, x, g) for x in np.arange(a, b, e)]
def sable(a, d, g=.6): x = u(d); pose(br(d, 700, 8000)[:len(x)] * np.sin(np.pi * x / d) ** 1.5, a, g)
def debris(a, n=9, g=.5): [pose(boum(rng.uniform(60, 130), .2, 20) + .7 * br(.2, 150, 2500) * np.exp(-u(.2) * 24), a + rng.exponential(.18), g) for _ in range(n)]
def murmure(a, b, g=.16): [pose(voix('r3', .1 + .5 * rng.random(), 2.6, .3) * (.5 + .5 * rng.random()), x, g) for x in np.arange(a, b, .9)]
for c in (1.5, 2.9, 9.1, 13.3, 17.0, 20.1, 21.7, 23.4, 37.3, 38.9, 40.4, 41.8, 43.2, 46.4, 49.4, 51.8, 53.7, 55.2, 57.0, 58.4, 60.4, 66.6): fouet(c, .30)
# --- ACCROCHE
ambiance(0, 6.44, foule_); derb(0, 6.40, g=.42); youyou(.05, 1.2, 1050, .16); youyou(2.0, 1.1, 1180, .10); dire(voix('n1'), .15, 1.15, 14)
[pose(boum(150, .10, 34), a, .9) for a in np.arange(3.22, 4.3, .23)]; os_(3.40, .30); dire(voix('p1'), 4.45, 1.15, 14)
cogne(6.44, 40, 1.3); pose(gong(87, .9), 6.45, .22); nappe(6.4, 7.2, (38, 39, 45), .10); battement(6.62, .8); pose(voix('r3', .3, 1.0, .2), 6.5, .12)
# --- LA PANNE
ambiance(7.2, 17.0, vent); dire(voix('n2'), 7.30, 1.12, 14); [pose(boum(70 - 6 * i, .16, 22) + .4 * br(.16, 200, 1500), 7.3 + i * .22, .55) for i in range(4)]; pose(br(.8, 1500, 8000) * np.exp(-u(.8) * 4), 8.2, .12)
[pose(np.sin(2 * np.pi * 880 * u(.09)) * np.exp(-u(.09) * 20), a, .16) for a in (9.80, 9.95)]
youyou(12.15, 1.5, 1000, .17); youyou(12.35, 1.4, 1160, .10); [pose(doum(.5), a, .22) for a in np.arange(12.0, 17.0, .92)]; [pose(tek() * .5, a, .16) for a in np.arange(12.23, 17.0, .46)]; dire(voix('p2'), 13.45, 1.15, 14); pas(15.7, 17.0)
# --- LE MARIAGE
ambiance(17.0, 25.96, foule_); derb(17.0, 25.90, g=.40); youyou(17.0, .9, 1080, .12); youyou(23.5, 1.4, 1120, .14); dire(voix('n3'), 17.10, 1.15, 14); [pose(br(.10, 500, 3500) * np.sin(np.pi * u(.10) / .10) ** 2, 18.68 + .07 * k, .30) for k in range(8)]
G = [voix('i%d' % i) for i in range(5)]; L = max(map(len, G)); c = np.zeros(L + 2000)
for i, v in enumerate(G): o = (0, 1300, 0, 1900, 700)[i]; c[o:o + len(v)] += v * (1, .8, .9, .7, .8)[i]
dire(rev(c[:L], .7, .18), 20.30, 1.25, 14); dire(voix('p3'), 21.85, 1.15, 14); pose(br(1.0, 2500, 9000) * np.sin(np.pi * u(1.0)) ** 2, 23.6, .10); pose(verre_note()[:int(.6 * R)], 24.0, .05); dire(voix('zb'), 25.35, 1.25, 16)
# --- LA BASCULE : silence, craquements
pose(boum(60, .5, 8), 25.97, .9); ambiance(26.0, 28.45, lambda d: vent(d) * .5); [os_(26.48 + .5 * h, .45) for h in (.02, .22, .38, .51, .74, .90, 1.15, 1.4)]; [pose(br(.16, 200, 2200) * np.exp(-u(.16) * 22), a, .35) for a in (26.75, 27.05, 27.35, 27.6, 27.85)]; nappe(26.3, 28.4, (26, 27), .07); battement(26.9); battement(27.6); montee(27.75, .70, .30)
cogne(28.47, 34, 1.7); debris(28.5, 10, .5); ambiance(28.45, 30.5, vent); dire(voix('n4'), 28.50, 1.2, 15); murmure(28.9, 30.3, .15); nappe(28.5, 30.5, (26, 33, 39), .10)
# --- LA MARIÉE
nappe(30.5, 34.0, (38, 39, 45), .10); ambiance(30.5, 34.0, vent); [(tele_(a, .7), os_(a + .03, .8), pose(gong(87, .5), a, .10)) for a in (31.05, 31.55, 32.0)]; [battement(a, .7) for a in (30.7, 31.3, 31.8, 32.4, 33.0, 33.5)]; pose(voix('r3', .2, 1.6, .3), 30.7, .10); sable(32.45, .7, .22)
dire(rev(voix('m1'), 1.0, .25), 32.55, 1.15, 13)
cogne(34.0, 34, 1.8); pose(rev(voix('m3', 0, 1.05, .15), .8, .16), 34.02, 1.35); pose(sum(gong(m, .9) for m in (86, 87, 93)), 34.0, .14); [os_(a, .3) for a in (34.22, 34.42, 34.62)]
fouet(35.36, .6, .3); pose(boum(120, .12, 26), 35.55, .5); dire(voix('p4'), 35.55, 1.25, 16); ambiance(35.3, 37.3, vent)
# --- CENT CONTRE UN
ambiance(37.3, 46.4, vent); galop(37.35, 38.9); murmure(37.3, 38.7, .12); dire(voix('n5'), 37.50, 1.25, 14); pas(37.4, 38.9, .52, .25)
bullet(39.05, 1.2, .8); [fouet(a, .55, .3) for a in (39.35, 39.62, 39.95)]; battement(39.5, .7)
fouet(40.66, .8, .25); frappe(40.70, 50, 2.2); fouet(41.18, .8, .25); frappe(41.22, 42, 2.5); debris(41.6, 6, .5)
galop(41.8, 42.5); montee(41.9, .58, .4, 80, 800); frappe(42.52, 34, 2.9); pose(boum(30, 1.0, 4), 42.52, 1.6); sable(42.5, .8, .7); debris(42.8, 10, .5)
[(fouet(43.2 + .13 + i * .15, .7, .2), frappe(43.2 + .15 + i * .15, 64 - 4 * i, 1.5)) for i in range(6)]; debris(44.0, 9, .5)
# --- LE ROI
montee(44.6, 1.0, .35, 40, 200); [cogne(44.75 + k * .17, 44 - 2 * k, .6 + .15 * k) for k in range(6)]; debris(44.9, 14, .5); ambiance(44.7, 60.4, feu); pose(rev(voix('r1'), 1.2, .25), 45.70, .85); pose(boum(32, 1.2, 3), 45.75, 1.3)
bullet(46.45, .5, .5); fouet(46.95, .9, .4); frappe(47.02, 34, 3.0); verre_(47.03, .9, 40); debris(47.1, 10, .4); sable(47.05, 1.0, .35); dire(voix('n6'), 46.90, 1.25, 14); [pose(verre_note()[:int(.2 * R)], 48.0 + .13 * k, .03) for k in range(4)]
dire(voix('p5'), 49.50, 1.3, 16); battement(49.45); montee(50.5, .75, .30); cogne(50.95, 40, 1.4); eclairs(51.0, 51.8, 8, .2)
# --- LE DUEL
fouet(52.24, .9, .35); frappe(52.30, 36, 2.8); pose(gong(38, .8), 52.31, .5); eclairs(52.35, 53.6, 12, .25); dire(voix('n7'), 52.0, 1.3, 13); pose(voix('r3', .3, 1.6, .3), 52.7, .20)
[pose(boum(95, .10, 30) + .4 * br(.10, 400, 3500), 53.76 + k * .105, .6) for k in range(6)]; fouet(54.40, 1., .25); frappe(54.44, 38, 3.0); os_(54.46, .6); pose(voix('r1', .1, .7, .2), 54.5, .35)
montee(55.2, 1.7, .45, 40, 700); cogne(55.6, 34, 1.8); ambiance(55.2, 60.4, lambda d: br(d, 500, 6000)[:int(d * R)] * .12 * np.linspace(.3, 1, int(d * R))); eclairs(55.4, 57.0, 16, .25); [battement(a, .8) for a in (55.7, 56.2, 56.65)]
# --- SUNA ARASHI
dire(rev(voix('jsuna', 0, .60, .08), 1.0, .25), 57.40, 1.35, 12); cogne(57.46, 36, 1.6); sable(57.3, 1.3, .5); dire(rev(voix('jarashi', 0, 2.0, .15), 1.2, .22), 58.50, 1.45, 11); galop(58.0, 60.6); galop(58.03, 60.6); galop(58.06, 60.6); cogne(59.35, 38, 1.4)
def hennir(a, g=.22, d=.8): x = u(d); m = x / d; p = 2 * np.pi * np.cumsum(1500 - 800 * m + 90 * np.sin(2 * np.pi * 13 * x)) / R; pose(rev((np.sin(p) + .5 * np.sin(2 * p) + .4 * br(d, 800, 4000)[:len(x)]) * np.sin(np.pi * m) ** .7, .8, .2), a, g)
hennir(57.95); hennir(60.45, .15); montee(60.4, .74, .6, 200, 2600); fouet(61.02, 1., .4)
pose(br(.03, 1500, 9000), 61.14, 1.3); frappe(61.15, 32, 3.2); pose(boum(26, 1.6, 2.4), 61.15, 2.2); pose(gong(38, .9), 61.16, .7); pose(boum(56, .5, 7) + .5 * gong(38, .5), 61.32, 1.5)
# --- TRÈS, TRÈS LOIN
cogne(61.88, 34, 2.3); debris(61.9, 22, .7); sable(61.8, 1.2, .8); dire(voix('n8'), 62.0, 1.3, 13); x = u(1.1); pose(np.sin(2 * np.pi * np.cumsum(1900 - 1300 * x / 1.1) / R) * np.sin(np.pi * x / 1.1) * (1 - .6 * x) * .30 + br(1.1, 400, 4000)[:len(x)] * np.exp(-x * 3) * .5, 62.92, .5); pose(verre_note(), 63.88, .16)
# --- L'AUBE
ambiance(64.4, 75.6, lambda d: vent(d) * .6); [pose(np.sin(2 * np.pi * np.cumsum(f + 500 * np.sin(2 * np.pi * 9 * u(.25))) / R) * np.sin(np.pi * u(.25) / .25) ** 2, a, .05) for a, f in ((64.7, 3400), (65.1, 3900), (65.8, 3300), (70.8, 3700), (71.3, 3400))]
pose(br(.2, 300, 2500) * np.exp(-u(.2) * 18), 65.05, .25); pose(boum(140, .12, 26), 65.5, .4); pas(66.7, 72.5); dire(voix('p6'), 66.80, 1.2, 14); dire(voix('n9'), 69.50, 1.2, 14)
sable(72.85, 1.4, .16); [pose(verre_note()[:int(.5 * R)], 72.9 + .25 * k, .035) for k in range(6)]; nappe(73.5, 75.5, (38, 39, 45), .11); battement(73.5); battement(74.2); battement(74.9); dire(rev(voix('m2'), 1.0, .28), 73.75, 1.2, 13); cogne(75.45, 36, 1.4); derb(75.0, 75.45, g=.3)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-3000:] *= np.linspace(1, 0, 3000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
