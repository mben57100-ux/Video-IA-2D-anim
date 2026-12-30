# Son de l'hadj 01 (synthèse + voix) : python3 son.py sortie.wav bus.npy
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
for c in (1.4, 2.6, 9.4, 13.9, 17.6, 20.7, 22.2, 24.6, 38.6, 40.1, 41.6, 43.1, 44.7, 46.2, 47.9, 50.2, 52.05, 54.7, 57.6, 59.9, 62.1, 64.4, 65.9, 68.3, 69.8, 77.9): fouet(c, .30)
H = lambda n, at, g=1.2, e=14: dire(voix('h%d' % n), at, g, e)
def tch(a, g=.6): pose(br(.10, 1200, 9000) * np.exp(-u(.10) * 30), a, g); pose(boum(170, .10, 30), a, g * .8)          # canne qui cogne le sol
def pouf_(a, g=.5): pose(br(.30, 200, 3500) * np.exp(-u(.30) * 14), a, g); pose(boum(110, .14, 24), a, g * .8)
def aura_(a, b, g=.13): ambiance(a, b, lambda d: (br(d, 90, 900)[:int(d * R)] + .5 * br(d, 1500, 6000)[:int(d * R)]) * g * (.75 + .25 * np.sin(2 * np.pi * 9 * u(d)[:int(d * R)])))
# --- ACCROCHE
ambiance(0, 6.04, foule_); derb(0, 6.0, g=.42); youyou(.02, .9, 1050, .14); youyou(2.6, 1.0, 1180, .10); dire(voix('n1'), .12, 1.15, 14)
[pose(boum(150, .10, 34), a, .9) for a in np.arange(2.8, 3.6, .23)]; H(1, 3.74)
cogne(6.04, 40, 1.3); pose(gong(87, .9), 6.05, .22); nappe(6.0, 6.7, (38, 39, 45), .10); battement(6.2, .8); pose(voix('r3', .3, 1.0, .2), 6.1, .12)
# --- LA PANNE
ambiance(6.7, 17.6, vent); dire(voix('n2'), 6.82, 1.12, 14); [pose(boum(70 - 6 * i, .16, 22) + .4 * br(.16, 200, 1500), 6.8 + i * .22, .55) for i in range(4)]; pose(br(.8, 1500, 8000) * np.exp(-u(.8) * 4), 7.7, .12)
H(2, 9.55); [pose(np.sin(2 * np.pi * 880 * u(.09)) * np.exp(-u(.09) * 20), a, .14) for a in (11.98, 12.08)]
youyou(12.3, 1.5, 1000, .13); youyou(12.5, 1.4, 1160, .08); dire(voix('n3'), 12.2, 1.15, 14); [pose(doum(.5), a, .20) for a in np.arange(12.4, 17.6, .92)]; [pose(tek() * .5, a, .14) for a in np.arange(12.63, 17.6, .46)]; H(3, 13.93); pas(16.4, 17.6, .56); [tch(a, .4) for a in (16.6, 17.2)]
# --- LE MARIAGE
ambiance(17.6, 27.16, foule_); derb(17.6, 27.1, g=.40); youyou(17.6, .9, 1080, .12); youyou(24.7, 1.2, 1120, .14); dire(voix('n4'), 17.7, 1.15, 14); [pose(br(.10, 500, 3500) * np.sin(np.pi * u(.10) / .10) ** 2, 19.28 + .07 * k, .30) for k in range(8)]
G = [voix('i%d' % i) for i in range(5)]; L = max(map(len, G)); c = np.zeros(L + 2000)
for i, v in enumerate(G): o = (0, 1300, 0, 1900, 700)[i]; c[o:o + len(v)] += v * (1, .8, .9, .7, .8)[i]
dire(rev(c[:L], .7, .18), 20.80, 1.25, 14); H(4, 22.27); pose(br(1.0, 2500, 9000) * np.sin(np.pi * u(1.0)) ** 2, 24.7, .10); H(5, 26.15, 1.25, 16)
# --- LA BASCULE
pose(boum(60, .5, 8), 27.17, .9); ambiance(27.2, 29.45, lambda d: vent(d) * .5); [os_(27.68 + .5 * h, .45) for h in (.02, .22, .38, .51, .74, .90, 1.15, 1.4)]; [pose(br(.16, 200, 2200) * np.exp(-u(.16) * 22), a, .35) for a in (27.95, 28.25, 28.55, 28.8, 29.05)]; nappe(27.5, 29.4, (26, 27), .07); battement(28.1); battement(28.8); montee(28.75, .70, .30)
cogne(29.47, 34, 1.7); debris(29.5, 10, .5); ambiance(29.45, 31.2, vent); dire(voix('n5'), 29.62, 1.2, 15); murmure(29.9, 31.0, .15); nappe(29.5, 31.2, (26, 33, 39), .10)
# --- LA MARIÉE
nappe(31.2, 34.7, (38, 39, 45), .10); ambiance(31.2, 34.7, vent); [(tele_(a, .7), os_(a + .03, .8), pose(gong(87, .5), a, .10)) for a in (31.75, 32.25, 32.7)]; [battement(a, .7) for a in (31.4, 32.0, 32.5, 33.1, 33.7, 34.2)]; pose(voix('r3', .2, 1.6, .3), 31.4, .10); sable(33.12, .7, .22)
dire(rev(voix('m1'), 1.0, .25), 33.2, 1.15, 13)
cogne(34.7, 34, 1.8); pose(rev(voix('m3', 0, 1.05, .15), .8, .16), 34.72, 1.35); pose(sum(gong(m, .9) for m in (86, 87, 93)), 34.7, .14); [os_(a, .3) for a in (34.92, 35.12, 35.32)]
fouet(35.96, .5, .3); H(6, 35.98, 1.25, 16); ambiance(35.9, 38.6, vent)
# --- CENT CONTRE UN
ambiance(38.6, 52.9, vent); galop(38.65, 40.1); murmure(38.6, 40.0, .12); dire(voix('n6'), 38.65, 1.25, 14); [tch(a, .5) for a in (38.9, 39.5)]
bullet(40.25, 1.2, .8); [fouet(a, .55, .3) for a in (40.55, 40.82, 41.15)]; battement(40.7, .7)
# clones
H(7, 41.68, 1.25); tch(41.72, .9); cogne(41.95, 40, 1.1); montee(41.95, 1.1, .35, 60, 500); aura_(41.9, 43.1); [pouf_(43.2 + .05 * j, .55) for j in range(12)]; dire(voix('n7'), 43.2, 1.25, 14)
for a in (45.0, 45.32, 45.72, 46.04): fouet(a - .04, .8, .2); [frappe(a + .02 * j, 64 - 6 * j, 1.3) for j in range(3)]; os_(a + .02, .5)
galop(44.7, 46.1); debris(45.1, 8, .5); debris(45.8, 8, .5); aura_(44.7, 46.2, .07)
# regard
pose(voix('r3', .1, .8, .2), 46.3, .20); H(8, 46.25, 1.25, 16); battement(46.5); battement(47.1); montee(46.9, 1.15, .40, 40, 300); eclairs(47.1, 47.9, 8, .25)
fouet(48.05, .9, .3); pose(br(.03, 1500, 9000), 48.12, 1.1); cogne(48.12, 26, 3.0); pose(boum(24, 1.8, 2.0), 48.12, 2.0); pose(gong(33, .9), 48.13, .5); eclairs(48.15, 49.8, 18, .25); [pose(boum(rng.uniform(70, 120), .16, 22) + .4 * br(.16, 150, 2500) * np.exp(-u(.16) * 24), 48.5 + .035 * k, .55) for k in range(30)]; sable(48.7, 1.2, .35); dire(voix('n8'), 47.98, 1.3, 14)
# foudre
eclairs(50.2, 52.9, 34, .30); cogne(50.27, 44, 1.2); montee(50.3, .62, .45, 200, 2200); aura_(50.2, 52.9, .10); dire(voix('n9'), 50.38, 1.3, 14); [laser(50.97 + .10 * k, .20, 2400, 500, .14) for k in range(18)]
[(fouet(51.05 + i * .15, .7, .2), frappe(51.08 + i * .15, 66 - 4 * i, 1.4)) for i in range(6)]; [frappe(52.08 + .088 * i, 70 - 4 * i, 1.4) for i in range(7)]; debris(52.4, 12, .5)
# --- LE ROI
montee(52.9, 1.0, .35, 40, 200); [cogne(53.05 + k * .17, 44 - 2 * k, .6 + .15 * k) for k in range(6)]; debris(53.2, 14, .5); ambiance(53.0, 73.4, feu); pose(rev(voix('r1'), 1.2, .25), 53.95, .85); pose(boum(32, 1.2, 3), 54.05, 1.3)
bullet(54.75, .5, .5); fouet(55.25, .9, .4); frappe(55.32, 34, 3.0); verre_(55.33, .9, 40); debris(55.4, 10, .4); sable(55.35, 1.0, .35); dire(voix('n10'), 55.25, 1.3, 14)
H(9, 57.62, 1.3, 16); battement(57.8); montee(58.6, .75, .30); cogne(59.1, 40, 1.4); eclairs(59.1, 59.9, 8, .25); aura_(58.8, 59.9, .10)
fouet(60.34, .9, .35); frappe(60.40, 36, 2.8); pose(gong(38, .8), 60.41, .5); eclairs(60.45, 61.8, 12, .25); dire(voix('n11'), 60.36, 1.35, 14); pose(voix('r3', .3, 1.6, .3), 61.2, .16)
H(10, 62.15, 1.3, 16); eclairs(62.2, 64.3, 8, .12); os_(62.9, .35)
[pose(boum(95, .10, 30) + .4 * br(.10, 400, 3500), 64.46 + k * .105, .6) for k in range(6)]; fouet(65.10, 1., .25); frappe(65.14, 38, 3.0); os_(65.16, .8); pose(gong(72, .5), 65.15, .22); pose(voix('r1', .1, .7, .2), 65.2, .35)
montee(65.9, 2.3, .45, 40, 700); cogne(66.4, 34, 1.8); aura_(66.1, 73.0, .13); eclairs(66.1, 68.3, 18, .22); [battement(a, .8) for a in (66.3, 66.9, 67.5, 68.1)]; dire(voix('n12'), 65.94, 1.3, 14)
# --- MÉGA COUP DE CANNE
H(11, 68.38, 1.3, 13); cogne(69.05, 36, 1.4); montee(69.05, .75, .5, 60, 900); dire(rev(voix('h12'), 1.1, .20), 69.88, 1.5, 11); montee(70.0, 2.0, .6, 80, 2400); [cogne(70.0 + .32 * k, 44 - 3 * k, .8 + .1 * k) for k in range(6)]; eclairs(69.9, 72.8, 26, .22); fouet(72.62, 1.1, .5)
pose(br(.03, 1500, 9000), 72.74, 1.3); frappe(72.75, 32, 3.2); pose(boum(26, 1.6, 2.4), 72.75, 2.2); pose(gong(38, .9), 72.76, .7); pose(boum(56, .5, 7) + .5 * gong(38, .5), 72.92, 1.5)
cogne(73.48, 34, 2.3); debris(73.5, 22, .7); sable(73.4, 1.2, .8); dire(voix('n13'), 73.6, 1.3, 13); x = u(1.1); pose(np.sin(2 * np.pi * np.cumsum(1900 - 1300 * x / 1.1) / R) * np.sin(np.pi * x / 1.1) * (1 - .6 * x) * .30 + br(1.1, 400, 4000)[:len(x)] * np.exp(-x * 3) * .5, 74.52, .5); pose(verre_note(), 75.48, .16)
# --- L'AUBE
ambiance(76.0, 88.5, lambda d: vent(d) * .6); [pose(np.sin(2 * np.pi * np.cumsum(f + 500 * np.sin(2 * np.pi * 9 * u(.25))) / R) * np.sin(np.pi * u(.25) / .25) ** 2, a, .05) for a, f in ((76.3, 3400), (76.7, 3900), (77.4, 3300), (81.8, 3700), (82.3, 3400))]
pose(br(.2, 300, 2500) * np.exp(-u(.2) * 18), 76.65, .25); pose(boum(140, .12, 26), 77.1, .4); pas(77.9, 83.0, .56); [tch(a, .35) for a in np.arange(78.2, 83.0, 1.12)]; H(13, 77.95); dire(voix('n14'), 80.45, 1.2, 14)
sable(83.25, 1.0, .16); [pose(verre_note()[:int(.5 * R)], 83.3 + .17 * k, .035) for k in range(6)]; nappe(83.9, 88.4, (38, 39, 45), .10); battement(83.9); battement(84.6); battement(85.2); dire(rev(voix('m2'), 1.0, .28), 84.2, 1.2, 13); H(14, 85.45, 1.25, 15); cogne(88.38, 36, 1.4)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-3000:] *= np.linspace(1, 0, 3000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
