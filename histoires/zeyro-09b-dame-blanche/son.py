# Son de l'épisode 9, version 4 (synthèse + voix), temps en secondes de la vidéo : python3 son.py sortie.wav bus.npy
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
for c in (1.62, 5.62, 10.0, 12.6, 18.35, 19.85, 25.6, 28.4, 31.95, 37.25, 42.2, 48.5, 52.9, 61.3, 100.0, 101.1, 170.0, 171.0, 172.2, 165.0, 166.1, 174.0, 175.2, 101.75, 102.7, 103.35, 104.0, 107.2, 108.3, 120.75, 121.35, 121.95, 123.15, 123.95, 124.95, 127.35, 128.35, 129.2, 140.0, 141.3, 160.0, 40.35, 78.1, 80.7): fouet(c)
# --- ACCROCHE : elle est déjà là
ambiance(0, 8.05, dedans); essuie(.2, 3.2); nappe(0, 4.2, (26, 33, 38, 39), .10); pose(voix('chant'), .1, .10); dire(voix('a1'), .12, 1.12, 15); battement(1.7); battement(2.35)
tonnerre(2.96, .9); pose(boum(40, 1., 4), 2.98, 1.3); pose(gong(87, .9), 2.99, .20); pose(voix('ral2'), 3.0, .25); pose(voix('inspi', 0, .62), 3.62, .8)
cogne(4.25, 34, 1.6); hurle('criA', 4.25, 1.25); nappe(5.7, 8.0, (38, 39), .02); pose(voix('ral'), 5.60, .04); dire(voix('z1'), 5.85, 1.35)
# --- RETOUR EN ARRIÈRE : on entend vraiment la bande revenir
av = (M + .8 * V)[:int(7.9 * R)][::-1].copy(); av = bp(av, 250, 6000)[::4]; pose(av * np.minimum(1, u(len(av) / R)[:len(av)] / .05), 8.06, .55); x = u(1.9); pose((np.sin(2 * np.pi * np.cumsum(500 + 1500 * x / 1.9 + 120 * np.sin(2 * np.pi * 14 * x)) / R) * .35 + br(1.9, 1500, 9000)[:len(x)] * .35) * np.minimum(1, (1.9 - x) / .05), 8.06, .28)
pose(boum(90, .15, 25), 8.05, 1.); dire(voix('n0'), 8.15, 1.15, 15); pose(boum(80, .2, 20), 9.98, 1.1)
# --- 1981
ambiance(10.0, 18.35, lambda d: pluie(d, .06)); nappe(10.05, 18.3, (26, 33, 38, 41), .07); pose(voix('chant'), 11.3, .16); dire(voix('n1'), 10.1, 1.1); tonnerre(12.7, .4)
ambiance(12.6, 15.34, lambda d: moteur(d, 46, .15) * np.linspace(.15, 1, int(d * R)) ** 2); x = u(.9); pose((np.sin(2 * np.pi * np.cumsum(480 - 60 * x) / R) + np.sin(2 * np.pi * np.cumsum(604 - 70 * x) / R)) * np.minimum(1, x / .03) * (x / .9 * .7 + .3), 14.45, .13)
cogne(15.33, 38, 1.7); verre_(15.36, .5); tonnerre(15.75, .6); [os_(a, .75) for a in (15.75, 16.1, 16.5, 16.85)]; pose(voix('ral'), 15.9, .30); tonnerre(17.25, .7); pose(boum(40, .9, 4), 17.25, 1.3); os_(17.3, .6); pose(voix('rire', 0, 1.1, .3), 17.35, .22)
# --- ELLE TE SUIT
ambiance(18.4, 23.1, lambda d: moteur(d, 38, .11) + pluie(d, .045)); dire(voix('n2'), 18.5, 1.1); tonnerre(19.03, .8); cogne(19.06, 60, .8); tonnerre(19.60, .6); [(pose(boum(88, .16, 26), a, .9), crac(a + .02, .4)) for a in (19.9, 20.15, 20.42, 20.7, 20.98)]; tonnerre(20.3, .5); cogne(21.64, 48, 1.4); verre_(21.66, .15, 6); x = u(.9); pose(np.sin(2 * np.pi * np.cumsum(1700 + 500 * np.sin(2 * np.pi * 5 * x)) / R) * br(.9, 1000, 5000)[:len(x)] * np.sin(np.pi * x / .9), 22.0, .30)
ambiance(23.1, 34.25, dedans); nappe(21.6, 25.5, (38, 39, 45), .09); dire(voix('n3'), 23.15, 1.1); cogne(24.52, 40, .8); hurle('criB', 24.55, .42); pose(boum(110, .08, 40), 27.0, .8); essuie(27.2, 31.9); [pose(boum(130, .14, 26) + .5 * br(.14, 300, 2500) * np.exp(-u(.14) * 30), a, .7) for a in (27.35, 27.95, 28.56, 29.16, 29.76)]; pose(voix('ral2'), 27.4, .25); dire(voix('z2'), 28.5, 1.2)
# --- LE VOLANT
nappe(30.5, 32.9, (38, 44, 50), .09); dire(voix('n4'), 30.55, 1.12); cogne(31.2, 58, .9); os_(31.3, .4); x = u(1.5); pose((np.sin(2 * np.pi * np.cumsum(1150 + 160 * np.sin(2 * np.pi * 9 * x)) / R) + .6 * np.sin(2 * np.pi * np.cumsum(1730 + 120 * np.sin(2 * np.pi * 13 * x)) / R) + .7 * br(1.5, 900, 4000)[:len(x)]) * np.sin(np.pi * x / 1.5) ** .6, 31.6, .30)
cogne(32.95, 40, 1.9); [pose(gong(m, .8), 32.96, .35) for m in (55, 61, 68)]; verre_(32.97, .5)
ambiance(33.0, 46.0, lambda d: br(d, 120, 900)[:int(d * R)] * .20 * (.7 + .3 * np.sin(2 * np.pi * .8 * u(d)[:int(d * R)]))); nappe(34.2, 37.3, (26, 38, 39), .12); dire(rev(voix('d1'), 1.0, .28), 34.35, 1.1, 12); pose(voix('ral'), 34.5, .18); battement(35.2); battement(36.4); os_(36.75, .4)
dire(voix('z3'), 37.35, 1.2); pose(voix('ral2'), 39.2, .2)
# --- C'EST LUI QUI A DISPARU
nappe(40.4, 44.4, (38, 45, 50), .06); dire(voix('n5'), 40.45, 1.1); tele_(41.30, .9); battement(42.0); battement(42.9); pose(voix('inspi'), 43.2, .3); fouet(44.3, .3); dire(voix('z4'), 44.5, 1.1); cogne(45.05, 50, .9); hurle('criB', 45.05, .65, .7)
cogne(46.17, 36, 2.0); [pose(gong(m, .7), 46.18, .3) for m in (50, 57, 63)]; pose(boum(60, .5, 8), 46.45, .8); ambiance(46.0, 50.54, lambda d: pluie(d, .05)); ambiance(50.57, 56.3, lambda d: pluie(d, .05)); dire(voix('n6'), 45.80, 1.15)
# il rattrape la voiture d'une main, debout sur l'eau, puis la renvoie sur la route
ambiance(180.0, 185.58, lambda d: pluie(d, .045) + br(d, 60, 500)[:int(d * R)] * .06); tele_(180.18, .7); pose(np.interp(u(.55), [0, .55], [.1, 1]) * br(.55, 200, 2600), 180.08, .7); cogne(180.62, 34, 1.7); pose(br(.9, 500, 7000) * np.exp(-u(.9) * 5), 180.64, .5); [goutte(180.9 + k * .13, .3) for k in range(5)]; dire(voix('h8'), 180.30, 1.25, 14); [os_(a, .18) for a in (181.3, 181.9)]
dire(voix('z15'), 182.35, 1.25, 14); fouet(184.10, .8); cogne(184.16, 44, 1.3); montee(184.16, 1.1, .35, 200, 1500); tele_(185.15, .7); dire(voix('h9'), 183.80, 1.25, 14)
[os_(a, .4) for a in (47.0, 47.5, 47.95)]; pose(voix('ral'), 47.0, .16); dire(voix('z5'), 48.6, 1.12)
# --- L'AURA NOIRE, LE TROU NOIR
montee(49.9, .8, .4); cogne(50.72, 34, 2.0); nappe(50.75, 54.2, (26, 33, 38), .13); ambiance(50.75, 54.3, lambda d: (br(d, 60, 700)[:int(d * R)] * .30 + br(d, 1500, 6000)[:int(d * R)] * .05) * (.75 + .25 * np.sin(2 * np.pi * 11 * u(d)[:int(d * R)]))); eclairs(50.8, 54.2, 30, .30); [pose(br(.3, 60, 2500) * np.exp(-u(.3) * 14), a, .7) for a in (51.0, 51.4, 51.9, 52.5)]; tonnerre(51.7, .7); pose(boum(46, .8, 5), 53.0, 1.2)
eclairs(54.4, 56.2, 16, .25); dire(rev(voix('e2a'), 1.2, .30), 54.35, 1.12, 13); montee(55.0, .92, .5); cogne(55.95, 36, 1.5); dire(rev(voix('e2b'), 1.6, .30), 55.95, 1.35, 14); pose(boum(26, 3.0, 1.3), 56.37, 2.0); pose(br(2., 40, 900) * np.exp(-u(2.) * 1.6), 56.37, .9); [pose(boum(70, .3, 13), 56.42 + k * .24, .9) for k in range(4)]
ambiance(56.4, 67.38, lambda d: .16 * np.sin(2 * np.pi * np.cumsum(38 + 5 * np.sin(2 * np.pi * .3 * u(d)[:int(d * R)])) / R) + br(d, 40, 420)[:int(d * R)] * .15); nappe(56.5, 67.38, (26, 38, 45), .06); dire(voix('n7'), 58.65, 1.12, 13)
pose(voix('inspi'), 62.2, .3); hurle('criC', 63.1, .72, 1.2, .3); x = u(1.5); pose(br(1.5, 200, 3000)[:len(x)] * (x / 1.5) ** 2, 63.3, .4)
[tele_(a) for a in (64.90, 65.18, 65.46, 65.74, 66.02)]; hurle('criB', 65.2, .25); dire(rev(voix('z6'), 1.2, .22), 66.35, 1.15)
# --- LE COMBAT, 1re manche : la route
def griffe_(a, g=.5): fouet(a, g * 1.3, .26); x = u(.22); pose(sum(np.sin(2 * np.pi * f * x * (1 - .25 * x / .22)) for f in (3100, 4270, 5530)) * np.sin(np.pi * x / .22) ** 2, a - .08, g * .10); pose(br(.18, 2500, 11000) * np.sin(np.pi * u(.18) / .18) ** 2, a - .07, g * .5)
def frappe(a, f=52, g=1.7): pose(br(.02, 1500, 9000), a, g * .5); pose(boum(f, .7, 6) + .9 * br(.7, 90, 6000) * np.exp(-u(.7) * 14), a, g); crac(a + .01, g * .4)
def galop(a, b): [(pose(boum(rng.uniform(80, 120), .12, 28), k, .6), pose(br(.09, 400, 3500) * np.exp(-u(.09) * 40), k, .35)) for k in np.arange(a, b, .118)]
def dragon_(a, d, g=.8): x = u(d); m = x / d; w = 2 * np.pi * np.cumsum(62 + 46 * np.sin(np.pi * m) + 7 * np.sin(2 * np.pi * 17 * x)) / R; e = np.minimum(1, x / .06) * np.minimum(1, (d - x) / (.35 * d)); pose(np.tanh((np.sin(w) + .8 * np.sin(2.02 * w) + .6 * np.sin(3.1 * w + 2 * np.sin(w / 2)) + .55 * br(d, 180, 2600)[:len(x)] * (.6 + .4 * np.sin(w / 2))) * 1.4) * e, a, g)
ambiance(100, 111.38, lambda d: pluie(d, .06)); nappe(100.0, 105.3, (26, 33, 39), .08); galop(100.05, 101.9); pose(voix('ral2'), 100.05, .30); tonnerre(100.15, .6); dire(voix('n9'), 100.08, 1.25, 14); dire(voix('h2'), 171.03, 1.25, 14); dire(voix('h3'), 111.10, 1.25, 15); dire(voix('h4'), 50.80, 1.2, 14); dire(voix('h5'), 174.05, 1.25, 14); dire(voix('h6'), 123.35, 1.25, 14); dire(voix('h7'), 69.62, 1.25, 14); fouet(101.62, .7, .4); hurle('criB', 101.45, .45, .6); tonnerre(101.35, .5)
griffe_(102.18, .8); dire(voix('z11'), 102.24, 1.2, 15); montee(101.75, .4, .15); pose(boum(46, .6, 6), 102.15, .6); cogne(102.90, 46, 1.9); [pose(boum(rng.uniform(60, 130), .2, 20) + .7 * br(.2, 150, 2500) * np.exp(-u(.2) * 24), 102.95 + rng.exponential(.18), .5) for _ in range(9)]
griffe_(103.50, .8); griffe_(103.83, .9); pose(voix('ral'), 103.4, .3); frappe(104.08, 62, 1.5); eclairs(104.1, 104.7, 6, .2); dire(voix('z9'), 104.45, 1.2, 15)
griffe_(105.46, .8); frappe(105.51, 40, 2.6); pose(gong(38, .8), 105.52, .6); verre_(105.53, .15, 6); fouet(105.95, .8, .5); dire(voix('n10'), 105.90, 1.3, 13); [cogne(a, 60 - 8 * i, .6 + .35 * i) for i, a in enumerate((106.30, 106.42))]; [pose(boum(rng.uniform(60, 130), .2, 20) + .7 * br(.2, 150, 2500) * np.exp(-u(.2) * 24), 106.45 + rng.exponential(.2), .5) for _ in range(8)]
nappe(107.2, 108.25, (38, 39, 45), .12); pose(voix('rire', 0, 1.05, .15), 107.22, .22); dire(rev(voix('a9'), .8, .22), 107.22, 1.2, 13); tonnerre(107.35, .7); [os_(a, .35) for a in (107.5, 107.85)]
pose(br(1.2, 200, 1800) * np.exp(-u(1.2) * 2.5), 108.3, .3); os_(109.20, 1.); os_(109.55, .9); dire(voix('z10'), 108.92, 1.15, 15); battement(110.3); battement(110.85)
# --- les mouvements du futur : esquives, lancer de marteau, retombée
def laser(a, g=.4, f0=3200, f1=300, d=.22): x = u(d); m = x / d; w = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * (1 - m) ** 2) / R; pose((np.sin(w) + .4 * np.sin(2.01 * w)) * np.sin(np.pi * m ** .6) ** 2 * .5 + br(d, 2500, 12000)[:len(x)] * np.exp(-x * 20) * .4, a, g)
def bullet(a, d, g=.5): x = u(d); m = x / d; pose(np.sin(2 * np.pi * np.cumsum(170 - 120 * np.sin(np.pi * m)) / R) * np.sin(np.pi * m) * .9 + br(d, 80, 600)[:len(x)] * np.sin(np.pi * m) ** 2 * .7, a, g)
ambiance(170, 170.98, lambda d: pluie(d, .05)); nappe(170.0, 173.0, (26, 33, 39), .08); [(griffe_(170.05 + i * .166, .75), laser(170.06 + i * .166, .22, 2600 + 300 * i, 500, .14)) for i in range(6)]; dire(voix('z12'), 170.30, 1.25, 15); bullet(101.9, .7, .4)
ambiance(171, 173.08, lambda d: pluie(d, .05)); os_(171.02, .6); hurle('criB', 171.35, .40, .5); montee(171.0, 1.1, .45, 60, 700); [fouet(a, .8, .26) for a in (171.30, 171.55, 171.74, 171.89, 172.02, 172.13)]; frappe(172.18, 60, 1.6)
cogne(172.24, 44, 1.7); x = u(.5); pose((br(.5, 1800, 9000)[:len(x)] * .6 + np.sin(2 * np.pi * np.cumsum(2900 + 900 * np.sin(2 * np.pi * 23 * x)) / R) * .3) * np.exp(-x * 5), 172.24, .5); pose(voix('ral2'), 172.42, .4); tonnerre(172.62, .6); fouet(172.95, 1., .5); hurle('criA', 172.70, .35, .4, .1)
ambiance(165, 167.68, lambda d: pluie(d, .045)); nappe(165.0, 167.6, (26, 33, 38), .09); [(pose(boum(74, .16, 24), a, .9), pose(br(.10, 300, 2600) * np.exp(-u(.10) * 34), a, .35)) for a in (165.18, 165.71, 166.24, 166.77, 167.30)]; dire(voix('z13'), 166.12, 1.25, 16); battement(165.4); battement(166.0); montee(167.0, .66, .35)
# --- 2e manche : le trou noir
grave = lambda d: .16 * np.sin(2 * np.pi * np.cumsum(38 + 5 * np.sin(2 * np.pi * .3 * u(d)[:int(d * R)])) / R) + br(d, 40, 420)[:int(d * R)] * .15
ambiance(120, 130.43, grave); griffe_(120.16, .8); frappe(120.20, 48, 2.0); dire(voix('z14'), 120.32, 1.2, 14); [pose(boum(62, .4, 9), 120.22 + k * .1, .7) for k in range(3)]; eclairs(120.22, 120.7, 6, .25); hurle('criC', 120.0, .12, .3)
frappe(120.92, 44, 2.3); os_(120.95, .5); pose(voix('ral2'), 120.98, .5); griffe_(121.66, .9)
for i, a in enumerate((121.97, 122.19, 122.41, 122.61, 122.81)): tele_(a - .03, .7); frappe(a, 58 - 3 * i, 1.7); pose(br(.6, 60, 1500) * np.exp(-u(.6) * 7), a, .5)
ambiance(174, 176.78, grave)
for i in range(6): frappe(174.06 + i * .1334, 66 - 3 * i, 1.25 + .06 * i); laser(174.03 + i * .1334, .18, 2400, 700, .10)
montee(174.70, .27, .5, 200, 1800); frappe(174.985, 36, 2.8); pose(gong(38, .8), 174.99, .5); pose(boum(30, 1., 4), 174.99, 1.4); hurle('criB', 175.02, .35, .5)
fouet(175.28, .9, .4); bullet(175.30, .80, .8); laser(175.32, .35, 900, 120, .8); [pose(boum(52, .3, 9), 175.4 + k * .2, .6) for k in range(4)]; cogne(176.08, 70, .7); fouet(176.24, .9, .3); frappe(176.285, 40, 2.6); os_(176.30, .6); hurle('criC', 176.34, .30, .5)
fouet(123.30, .6, .22); frappe(123.33, 38, 2.6); os_(123.36, .7); hurle('criB', 123.42, .34, .5); x = u(.5); pose(np.sin(2 * np.pi * np.cumsum(300 + 1300 * x) / R) * np.sin(np.pi * x / .5) * .3 + br(.5, 500, 5000)[:len(x)] * np.sin(np.pi * x / .5), 123.4, .4)
montee(123.95, .38, .5, 60, 400); eclairs(123.98, 124.9, 12, .3); cogne(124.33, 34, 2.4); pose(br(.7, 300, 7000) * np.exp(-u(.7) * 5), 124.34, .9); [pose(boum(rng.uniform(60, 130), .2, 20) + .7 * br(.2, 150, 2500) * np.exp(-u(.2) * 24), 124.35 + rng.exponential(.2), .5) for _ in range(9)]
# il charge : le dragon sort
montee(124.95, 3.38, .55, 50, 1500); eclairs(125.0, 128.3, 34, .28); [battement(a, .9) for a in (125.0, 125.6, 126.2, 126.8, 127.3, 127.7)]; pose(boum(28, 2.6, 1.3), 125.0, 1.4); dragon_(125.35, 1.5, .55); dragon_(126.62, 1.6, .95); dire(rev(voix('ryE'), 1.2, .28), 125.10, 1.25, 12)
x = u(1.); pose(br(1., 1500, 9000)[:len(x)] * x ** 2 * (np.sin(2 * np.pi * 24 * x) > -.2), 127.36, .4)
dire(rev(voix('ryF'), 1.1, .22), 128.42, 1.45, 10); dragon_(128.36, 2.0, .8); fouet(129.3, .9, .9); fouet(129.95, 1., .7); x = u(1.55); pose(br(1.55, 150, 3500)[:len(x)] * (x / 1.55) ** 2, 128.4, .7)
frappe(129.97, 46, 1.6); montee(129.98, .45, .6, 200, 2600); pose(br(.03, 1500, 9000), 130.44, 1.3); pose(boum(40, .9, 5) + .9 * br(.9, 60, 7000) * np.exp(-u(.9) * 11), 130.47, 2.8); pose(gong(38, .8), 130.48, .7); pose(boum(56, .6, 7) + .5 * gong(38, .6), 130.90, 1.7); pose(br(.35, 300, 6000) * (u(.35) / .35) ** 3, 130.95, .5)
# --- ELLE PART TRÈS, TRÈS LOIN
ambiance(140, 141.28, lambda d: br(d, 200, 2800)[:int(d * R)] * .30 * (.7 + .3 * np.sin(2 * np.pi * 9 * u(d)[:int(d * R)]))); dragon_(140.05, 1.3, .8); hurle('criA', 140.05, .55, .5); [pose(br(.16, 300, 3500) * np.sin(np.pi * u(.16) / .16) ** 2, a, .6) for a in np.arange(140.1, 141.2, .16)]
ambiance(141.3, 145.08, lambda d: pluie(d, .05)); x = u(.95); pose(np.sin(2 * np.pi * np.cumsum(1900 - 1300 * x / .95) / R) * np.sin(np.pi * x / .95) * (1 - .6 * x) * .35 + br(.95, 400, 4000)[:len(x)] * np.exp(-x * 3) * .5, 141.32, .5)
pose(br(.02, 1500, 9000), 142.25, .5); pose(boum(30, 2.6, 1.6) + .8 * br(2.6, 30, 900) * np.exp(-u(2.6) * 1.7), 142.40, 2.4); pose(boum(48, .8, 5), 142.40, 1.6); [tonnerre(a, .5) for a in (142.9, 143.7)]; dire(voix('n12'), 142.34, 1.3, 13)
# --- TROIS HEURES PLUS TARD
ambiance(150, 151.98, lambda d: pluie(d, .035)); dire(voix('n13'), 150.20, 1.2, 14); [(os_(a, .30), pose(br(.2, 200, 1500) * np.sin(np.pi * u(.2) / .2) ** 2, a + .1, .25)) for a in (150.2, 150.8, 151.4)]; pose(voix('ral'), 150.9, .22)
ambiance(160, 161.33, lambda d: br(d, 120, 900)[:int(d * R)] * .16)
# --- LA DESTRUCTION
[crac(131.32 + .50 * (1 - (1 - k / 13) ** .6), .45 + .05 * k) for k in range(14)]; [verre_(131.34 + .07 * k, .10 + .03 * k, 4) for k in range(7)]; montee(131.35, .55, .45, 1200, 5200); x = u(2.0); cogne(131.925, 34, 2.4); pose(boum(27, 2., 2), 131.93, 1.9); verre_(131.925, 1.7, 90); verre_(132.05, 1.1, 70); verre_(132.35, .7, 50); verre_(132.75, .45, 40); pose(br(1.4, 3500, 14000) * np.exp(-u(1.4) * 2.6), 131.93, .5); bullet(132.0, 1.2, .5); pose(rev(verre_note(), 1.6, .4), 132.0, .25)
ambiance(131.95, 133.38, lambda d: pluie(d, .03)); cogne(69.40, 36, 1.6); verre_(69.40, .4, 14); fouet(69.65, .8, .5); hurle('criB', 69.5, .30)
[crac(70.0 + k * .05, .9) for k in range(5)]; cogne(70.02, 52, 1.6); cogne(70.32, 38, 2.0); [pose(boum(rng.uniform(60, 130), .2, 20) + .7 * br(.2, 150, 2500) * np.exp(-u(.2) * 24), 70.4 + rng.exponential(.45), rng.uniform(.3, .8)) for _ in range(22)]; x = u(1.2); pose(br(1.2, 200, 3500)[:len(x)] * (x / 1.2) ** 1.5 * (np.sin(2 * np.pi * 13 * x) > -.3), 70.45, .35); cogne(71.6, 40, 1.6)
ambiance(69.4, 71.98, lambda d: pluie(d, .04)); ambiance(74.6, 87.0, lambda d: pluie(d, .04))
# --- MONTE
os_(74.75, .5); dire(voix('z8'), 74.7, 1.2); pose(voix('ral2'), 76.6, .2)
ambiance(78.1, 87.0, lambda d: moteur(d, 36, .11)); dire(voix('f3z'), 78.2, 1.2)
# --- « REGARDE TON RÉTRO »
dire(voix('g1'), 80.85, 1.1); nappe(83.9, 86.4, (26, 38, 39), .12); battement(84.1); tonnerre(84.93, .7); cogne(84.95, 40, 1.2); pose(gong(87, .9), 84.96, .22); pose(voix('rire', 0, 1.2, .2), 85.1, .22); pose(voix('inspi', 0, .5), 85.95, .7)
cogne(86.42, 34, 1.7); hurle('criA', 86.42, 1.3, .3, .1); m9 = int(vers(86.98) * R); M[m9:] *= np.exp(-np.arange(len(M) - m9) / R * 60)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-3000:] *= np.linspace(1, 0, 3000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
