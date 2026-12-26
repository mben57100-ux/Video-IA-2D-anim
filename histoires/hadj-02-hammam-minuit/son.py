# Son de l'hadj 02 (synthèse + voix) : python3 son.py sortie.wav bus.npy
import sys
from montage import vers, FIN
D9 = FIN; src = open('../_test-baston/son.py').read(); exec(src[:src.index('# musique')].replace('D = 31.2', f'D = {D9}')); exec(src[src.index('def crac('):src.index('crac(.13')]); rz = np.random.default_rng(3); exec(src[src.index('def eclairs('):src.index('eclairs(14.0')])
POSE, DIRE = pose, dire   # à partir d'ici, tous les temps sont en « temps scène » (voir montage.py)
BRUT = 0                 # 1 : temps vidéo directs (corps à corps, page de BD)
def pose(s, at, g=1.): POSE(s, at if BRUT else vers(at), g)
def dire(s, at, g=1., e=13.): DIRE(s, at if BRUT else vers(at), g, e)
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
for c in (1.6, 9.3, 11.8, 17.3, 24.15, 26.0, 27.95, 29.5, 31.8, 33.8, 36.5, 37.95, 44.5, 46.75, 52.4, 54.5, 56.7, 59.1, 60.6, 62.6, 66.9, 69.8): fouet(c, .30)
H = lambda n, at, g=1.2, e=14: dire(voix('h%d' % n), at, g, e)
def tch(a, g=.6): pose(br(.10, 1200, 9000) * np.exp(-u(.10) * 30), a, g); pose(boum(170, .10, 30), a, g * .8)          # canne qui cogne le sol
def pouf_(a, g=.5): pose(br(.30, 200, 3500) * np.exp(-u(.30) * 14), a, g); pose(boum(110, .14, 24), a, g * .8)
def aura_(a, b, g=.13): ambiance(a, b, lambda d: (br(d, 90, 900)[:int(d * R)] + .5 * br(d, 1500, 6000)[:int(d * R)]) * g * (.75 + .25 * np.sin(2 * np.pi * 9 * u(d)[:int(d * R)])))
# --- eau, vapeur, savon
def coule(a, b, g=.16, lo=500, hi=7000): ambiance(a, b, lambda d: (br(d, lo, hi)[:int(d * R)] + .8 * br(d, 150, 900)[:int(d * R)]) * g * (.8 + .2 * np.sin(2 * np.pi * 7 * u(d)[:int(d * R)])))
def plouf(a, g=1.): pose(br(.9, 200, 6000) * np.exp(-u(.9) * 5) * np.minimum(1, u(.9) / .015), a, g); pose(boum(70, .4, 9), a, g); [goutte(a + .1 + rng.exponential(.22), g * .25) for _ in range(10)]
def pschit(a, d=1., g=.4): x = u(d); pose(br(d, 2500, 13000)[:len(x)] * np.minimum(1, x / .03) * np.exp(-x * 3 / d), a, g)
def frotte(a, b, e=.137, g=.5): [pose(br(.11, 900 if k % 2 else 1400, 8000) * np.sin(np.pi * u(.11) / .11) ** 1.5, x, g) for k, x in enumerate(np.arange(a, b, e))]
def glisse(a, g=.3): x = u(.38); pose(np.sin(2 * np.pi * np.cumsum(500 + 1500 * (x / .38) ** 1.5) / R) * np.sin(np.pi * x / .38) ** 1.3 + .15 * br(.38, 1500, 7000)[:len(x)], a, g); pose(boum(95, .16, 20) + .5 * br(.16, 200, 2500) * np.exp(-u(.16) * 26), a + .42, g * 2.2)
def ding(a, g=.2): x = u(1.); pose(sum(np.sin(2 * np.pi * f * x) * np.exp(-x * q) for f, q in ((2217, 4), (4434, 6), (6100, 9))), a, g)
def goutter(a, b, g=.14, e=.6):
    t0 = a
    while t0 < b: goutte(t0, g * rng.uniform(.5, 1.2)); t0 += rng.exponential(e) + .12
salle = lambda d: br(d, 80, 700)[:int(d * R)] * .06
N_ = lambda n, at, g=1.18, e=14: dire(voix('n%d' % n), at, g, e)
# --- ACCROCHE : le massage
ambiance(0, 5.2, salle); goutter(0, 5.2); N_(1, .06); [(pose(br(.14, 200, 2400) * np.sin(np.pi * u(.14) / .14) ** 2, a, .5), os_(a + .04, .22)) for a in np.arange(.15, 3.0, .29)]; pose(voix('r3', .3, 1.6, .3), 1.6, .13); pschit(.02, 1.2, .16)
H(1, 3.16); [os_(a, .35) for a in (3.2, 3.62, 4.05, 4.5, 4.85)]
# --- LA RUE, LA SALLE
ambiance(5.2, 7.4, vent); N_(2, 5.3); pas(5.3, 9.2, .5, .26); [tch(a, .4) for a in (5.4, 6.4, 7.6, 8.6)]; pose(voix('r3', .1, .6, .3), 6.6, .07); pschit(7.4, 1.6, .18); ambiance(7.4, 17.3, salle); goutter(7.4, 17.3, .13); nappe(7.3, 9.3, (50, 57, 62), .05)
H(2, 9.36)
# --- LES PIEDS
[pose(br(.18, 300, 2600) * np.sin(np.pi * u(.18) / .18) ** 2, a, .32) for a in np.arange(11.9, 15.0, .52)]; N_(3, 13.33, 1.2); nappe(13.2, 15.1, (38, 39, 45), .10); battement(13.4, .7); battement(14.1, .8); [pose(boum(210, .07, 40) + .4 * br(.07, 900, 5000) * np.exp(-u(.07) * 60), a, .9) for a in (14.12, 14.30)]; pose(gong(75, .7), 14.1, .12)
H(3, 15.2); ambiance(17.3, 24.15, lambda d: salle(d) * .7); H(4, 17.34); [pose(boum(160, .09, 34) + .3 * br(.09, 500, 4000) * np.exp(-u(.09) * 40), a, .8) for a in np.arange(17.42, 19.2, .70)]
dire(rev(voix('c1'), .5, .10), 19.62, 1.15, 14); [pose(boum(200, .09, 32) + .6 * br(.09, 800, 6000) * np.exp(-u(.09) * 50), a, 1.3) for a in (19.69,)]; battement(20.1, .8); montee(20.15, .60, .30)
cogne(20.75, 34, 1.7); hurle('b2', 20.76, .80, .8, .2) if 0 else pose(rev(voix('b2', 0, 1.05, .15), .7, .16), 20.76, 1.15); pose(sum(gong(m, .9) for m in (86, 87, 93)), 20.76, .13); [os_(a, .3) for a in (20.95, 21.12, 21.3)]; H(5, 21.98, 1.25, 15)
# --- LA VAPEUR
ambiance(24.15, 36.5, salle); pschit(24.15, 1.8, .45); pschit(24.5, 1.6, .35); murmure(24.6, 27.9, .16); N_(4, 24.25, 1.22); [battement(a, .7) for a in (24.8, 25.5, 26.2, 26.9)]; bullet(26.05, 1.6, .5); nappe(24.2, 27.9, (26, 33, 39), .09)
H(6, 28.02, 1.3); plouf(28.1, .5); montee(28.3, 1.2, .5, 80, 900); aura_(28.0, 29.5); eclairs(28.4, 29.5, 8, .2); cogne(28.55, 40, .9); coule(28.2, 31.8, .15)
plouf(29.5, 1.2); pose(rev(voix('r1'), 1.2, .25), 29.52, .7); N_(5, 29.6, 1.3); [(fouet(a, .7, .3), frappe(a + .03, 60, 1.0), plouf(a + .05, .5)) for a in (29.95, 30.35, 30.75, 31.2)]; debris(30.2, 10, .5); debris(31.0, 10, .5)
# --- LE GANT
H(7, 31.85, 1.28); fouet(32.4, .5); ding(32.55, .10)
N_(6, 33.85, 1.3)
for j in range(5):
    a = 33.8 + .62 * j; frotte(a, min(a + .40, 36.45)); (a + .42 < 36.4) and (ding(a + .38, .16), fouet(a + .52, .7, .28))
[goutte(a, .2) for a in np.arange(33.9, 36.4, .17)]
# --- LE SAVON
H(8, 36.55, 1.35, 13); battement(36.6); cogne(36.72, 40, 1.2); aura_(36.9, 38.0); montee(36.9, 1.05, .5, 60, 1400); pose(gong(45, .9), 36.75, .25)
cogne(37.95, 28, 2.6); pose(gong(57, .9), 37.96, .4); pschit(37.96, 1.4, .3); [pose(verre_note()[:int(.5 * R)], 38.5 + .17 * k, .07) for k in range(2)]; [frappe(a, 60, .8) for a in (38.50, 38.67)]; [goutte(a, .22) for a in np.arange(38.0, 42.3, .13)]
N_(7, 39.85, 1.3); [glisse(a, .22 if k % 2 else .28) for k, a in enumerate(np.arange(39.82, 41.9, .29))]
# --- LE MAITRE
ambiance(42.4, 66.9, feu); montee(42.0, .5, .3); cogne(42.70, 32, 2.6); debris(42.7, 14, .6); pschit(42.7, 1.6, .5); B1 = voix('b1'); dire(rev(B1, 1.2, .25), 42.85, 1.45, 14); [cogne(a, 40, .8) for a in (43.3, 43.8, 44.2)]; [pschit(a, .5, .25) for a in (43.5, 44.1)]
H(9, 44.58, 1.28, 15); pose(voix('r3', .2, 1.0, .3), 45.4, .10)
pose(rev(voix('b2', 0, .8, .2), .8, .2), 46.8, .55); N_(8, 46.85, 1.3); bullet(46.9, .7, .4); plouf(47.65, 1.5); coule(47.5, 52.3, .20); pschit(47.68, 2.2, .5)
H(10, 49.25, 1.42, 16); [goutte(a, .16) for a in np.arange(49.4, 52.2, .21)]
goutter(52.4, 56.6, .30, .28); pose(boum(60, .5, 8), 52.42, .7); N_(9, 52.45, 1.25); [battement(a, .7) for a in (53.1, 53.8)]
H(11, 54.55, 1.3, 15); montee(55.1, 1.5, .45, 50, 800); aura_(55.2, 59.1, .11); eclairs(55.6, 56.7, 10, .2); cogne(55.6, 38, 1.4)
N_(10, 56.78, 1.28); fouet(57.0, .8); pschit(57.1, 1.8, .40); eclairs(57.1, 59.0, 12, .18); pose(gong(62, .8), 57.12, .22)
# --- LE CORPS A CORPS (temps vidéo)
BRUT = 1; ambiance(56.7, 87.3 - 11, feu)
def choc(a, g=1., f=46): pose(br(.02, 1800, 12000), a - .012, g * .9); frappe(a, f, 2.0 * g); pose(boum(f * .62, .9, 5), a, 1.3 * g); os_(a + .02, .55 * g); pose(br(.16, 300, 3000) * np.exp(-u(.16) * 22), a + .01, 1.1 * g)
dire(voix('na'), 56.60, 1.32, 14); pose(rev(voix('bc', 0, .95, .15), .8, .2), 57.35, .55); [cogne(a, 40, 1.0) for a in (56.78, 57.0)]; fouet(57.12, 1.3, .5); bullet(57.10, .70, .55); fouet(57.72, .8, .4)
pose(rev(voix('bc', 0, .6, .1), .6, .2), 57.98, .75); fouet(58.30, 1.4, .42); choc(58.35, 1.25, 40); pose(gong(43, .8), 58.36, .35); sable(58.42, .75, .9); [tch(a, .3) for a in (58.62, 58.78, 58.92)]; debris(58.5, 7, .3)
goutter(59.2, 60.6, .22, .3); dire(voix('ha'), 59.42, 1.35, 15); pose(br(.18, 900, 6000) * np.sin(np.pi * u(.18) / .18) ** 2, 59.62, .25); montee(60.55, .80, .55, 60, 1200); aura_(60.8, 67.9, .13); cogne(61.30, 36, 1.7); eclairs(60.9, 61.5, 8, .22)
dire(voix('nc'), 61.42, 1.34, 14); fouet(61.62, 1.2, .4); galop(61.65, 62.25); fouet(62.28, 1.2, .3); choc(62.35, 1.0, 62); os_(62.38, .9); pose(rev(voix('ba', 0, .9, .1), .6, .15), 62.42, .8)
fouet(63.08, 1.4, .34); choc(63.15, 1.45, 36); pose(gong(38, .9), 63.16, .45); pschit(63.18, .9, .45); [pose(br(.05, 2500, 9000), 63.2 + rng.random() * .3, .25) for _ in range(5)]; bullet(63.22, .5, .4)
dire(voix('nd'), 64.02, 1.36, 14); pose(rev(voix('bb', .1, 2.4, .2), .5, .12), 64.15, .50)
for j in range(20):
    a = 64.05 + (j + .42) / 9
    if a < 66.28: choc(a, .50 + .12 * (j % 3), 62 + 9 * (j % 4)); fouet(a - .01, .35, .12)
[(tch(a, .9), pose(boum(90, .2, 16), a, 1.)) for a in (65.33, 65.46, 65.59)]
fouet(66.60, 1.6, .42); choc(66.65, 1.7, 30); pose(gong(33, 1.), 66.66, .6); bullet(66.72, .42, .5); cogne(67.18, 28, 2.8); debris(67.2, 18, .7); pschit(67.2, 1.2, .35); eclairs(67.2, 68.1, 8, .16)
dire(voix('hb', 0, .95, .06), 67.34, 1.42, 15); pose(gong(57, .9), 67.42, .30); pose(voix('r1', .1, 1.0, .3), 68.25, .12)
# la page de BD : chaque case claque, puis la pleine page
[(pose(br(.03, 1500, 10000), 75.0 + x, 1.1 * q), pose(boum(62 - 6 * k, .35, 9), 75.0 + x, 1.3 * q), cogne(75.0 + x, 48 - 4 * k, .7 * q)) for k, (x, q) in enumerate(((.02, .8), (.24, 1.2), (.46, .9), (.62, .9)))]; pose(gong(38, .7), 75.24, .5); montee(75.55, .40, .4, 200, 3000); frappe(75.95, 28, 2.6); pose(boum(26, 1., 3), 75.95, 1.6); pose(gong(45, 1.), 75.96, .5)
BRUT = 0
# --- LA CLAQUETTE
H(12, 59.15, 1.32, 14); aura_(59.1, 63.4, .14); cogne(59.7, 36, 1.3); montee(59.6, 1.0, .5, 60, 900); eclairs(59.2, 60.5, 10, .2); pose(gong(45, .9), 59.9, .2)
dire(rev(voix('h13'), 1.1, .20), 60.68, 1.5, 11); [cogne(60.75 + .3 * k, 44 - 3 * k, .8 + .1 * k) for k in range(6)]; montee(60.8, 1.8, .6, 80, 2400); eclairs(60.6, 63.3, 22, .22); fouet(63.05, 1.1, .5)
pose(br(.03, 1500, 9000), 63.21, 1.3); pose(br(.10, 900, 9000) * np.exp(-u(.10) * 34), 63.22, 2.2); frappe(63.22, 32, 3.0); plouf(63.22, 1.3); pose(boum(26, 1.4, 2.6), 63.22, 2.); pose(gong(38, .9), 63.23, .6)
cogne(64.0, 34, 2.0); fouet(64.2, 1., .4); pose(rev(voix('r1', .1, 1.1, .3), 1., .3), 64.05, .5); debris(64.3, 16, .6); N_(11, 64.08, 1.3, 13); cogne(64.72, 46, 2.2); pose(gong(50, .9), 64.73, .45); pschit(64.75, 1.4, .35); debris(64.8, 8, .4)
# --- LA NOTE
ambiance(66.9, 75, lambda d: salle(d) * .8); H(14, 66.96); fouet(68.2, .4); ding(68.42, .22); [pose(boum(240, .04, 60), a, .22) for a in np.arange(69.15, 69.8, .085)]
[pose(br(.26, 500, 5000) * np.sin(np.pi * u(.26) / .26) ** 2, a, .16) for a in np.arange(69.85, 72.8, .45)]; [pose(br(.13, 700, 6500) * np.sin(np.pi * u(.13) / .13) ** 2, a, .22) for a in np.arange(73.2, 74.85, .21)]; pas(69.9, 72.8, .5); [tch(a, .4) for a in (70.1, 71.1, 72.1)]; N_(12, 69.86, 1.25); H(15, 72.95, 1.32, 15); cogne(74.88, 40, 1.2)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-3000:] *= np.linspace(1, 0, 3000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
