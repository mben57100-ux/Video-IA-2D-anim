# Son de l'épisode 9, version 2 (synthèse + voix), temps en secondes de la vidéo : python3 son.py sortie.wav bus.npy
import sys
D9 = 87.2; src = open('../_test-baston/son.py').read(); exec(src[:src.index('# musique')].replace('D = 31.2', f'D = {D9}')); exec(src[src.index('def crac('):src.index('crac(.13')]); rz = np.random.default_rng(3); exec(src[src.index('def eclairs('):src.index('eclairs(14.0')])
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
def fouet(a, g=.38, d=.32): x = u(d); m = x / d; pose(br(d, 350, 6500)[:len(x)] * np.sin(np.pi * m ** 1.4) ** 2, a - d * .55, g)
def os_(a, g=.7): crac(a, g); crac(a + .05, g * .6); pose(boum(120, .12, 30), a, g * .7)
def cogne(a, f=42, g=1.4): pose(boum(f, 1., 4), a, g); pose(br(.4, 60, 5000) * np.exp(-u(.4) * 12), a, g * .7)
def battement(a, g=.8): pose(boum(48, .25, 14), a, g); pose(boum(44, .25, 14), a + .22, g * .7)
def tele_(a, g=.8): x = u(.16); pose(np.sin(2 * np.pi * np.cumsum(2600 - 2200 * x / .16) / R) * np.exp(-x * 16) * .45 + br(.16, 1500, 9000)[:len(x)] * np.exp(-x * 30), a, g); pose(boum(70, .2, 18), a, g * .8)
def hurle(n, a, g, d=.8, r=.2): pose(rev(voix(n), d, r), a, g)
for c in (1.62, 5.62, 10.0, 12.6, 18.35, 19.85, 25.6, 28.4, 31.95, 37.25, 42.2, 48.5, 52.9, 61.3, 72.0, 73.35, 78.1, 80.7): fouet(c)
# --- ACCROCHE : elle est déjà là
ambiance(0, 8.05, dedans); essuie(.2, 3.2); nappe(0, 4.2, (26, 33, 38, 39), .10); pose(voix('chant'), .1, .10); dire(voix('a1'), .12, 1.12, 15); battement(1.7); battement(2.35)
tonnerre(2.96, .9); pose(boum(40, 1., 4), 2.98, 1.3); pose(gong(87, .9), 2.99, .20); pose(voix('ral2'), 3.0, .25); pose(voix('inspi', 0, .62), 3.62, .8)
cogne(4.25, 34, 1.6); hurle('criA', 4.25, 1.25); nappe(5.7, 8.0, (38, 39), .06); pose(voix('ral'), 5.75, .16); dire(voix('z1'), 5.85, 1.12)
# --- RETOUR EN ARRIÈRE : on entend vraiment la bande revenir
av = (M + .8 * V)[:int(7.9 * R)][::-1].copy(); av = bp(av, 250, 6000)[::4]; pose(av * np.minimum(1, u(len(av) / R)[:len(av)] / .05), 8.06, .55); x = u(1.9); pose((np.sin(2 * np.pi * np.cumsum(500 + 1500 * x / 1.9 + 120 * np.sin(2 * np.pi * 14 * x)) / R) * .35 + br(1.9, 1500, 9000)[:len(x)] * .35) * np.minimum(1, (1.9 - x) / .05), 8.06, .28)
pose(boum(90, .15, 25), 8.05, 1.); dire(voix('n0'), 8.15, 1.15, 15); pose(boum(80, .2, 20), 9.98, 1.1)
# --- 1981
ambiance(10.0, 18.35, lambda d: pluie(d, .06)); nappe(10.05, 18.3, (26, 33, 38, 41), .07); pose(voix('chant'), 11.3, .16); dire(voix('n1'), 10.1, 1.1); tonnerre(12.7, .4)
ambiance(12.6, 15.34, lambda d: moteur(d, 46, .15) * np.linspace(.15, 1, int(d * R)) ** 2); x = u(.9); pose((np.sin(2 * np.pi * np.cumsum(480 - 60 * x) / R) + np.sin(2 * np.pi * np.cumsum(604 - 70 * x) / R)) * np.minimum(1, x / .03) * (x / .9 * .7 + .3), 14.45, .13)
cogne(15.33, 38, 1.7); verre_(15.36, .5); tonnerre(15.75, .6); [os_(a, .75) for a in (15.75, 16.1, 16.5, 16.85)]; pose(voix('ral'), 15.9, .30); tonnerre(17.25, .7); pose(boum(40, .9, 4), 17.25, 1.3); os_(17.3, .6); pose(voix('rire', 0, 1.1, .3), 17.35, .22)
# --- ELLE TE SUIT
ambiance(18.4, 23.1, lambda d: moteur(d, 38, .11) + pluie(d, .045)); dire(voix('n2'), 18.5, 1.1); tonnerre(19.03, .8); cogne(19.06, 60, .8); tonnerre(19.60, .6); [(pose(boum(88, .16, 26), a, .9), crac(a + .02, .4)) for a in (19.9, 20.15, 20.42, 20.7, 20.98)]; tonnerre(20.3, .5); cogne(21.64, 48, 1.4); verre_(21.66, .15, 6); x = u(.9); pose(np.sin(2 * np.pi * np.cumsum(1700 + 500 * np.sin(2 * np.pi * 5 * x)) / R) * br(.9, 1000, 5000)[:len(x)] * np.sin(np.pi * x / .9), 22.0, .30)
ambiance(23.1, 34.25, dedans); nappe(21.6, 25.5, (38, 39, 45), .09); dire(voix('n3'), 23.15, 1.1); cogne(24.52, 40, .8); hurle('criB', 24.55, .42); pose(boum(110, .08, 40), 27.0, .8); essuie(27.2, 31.9); [pose(boum(130, .14, 26) + .5 * br(.14, 300, 2500) * np.exp(-u(.14) * 30), a, .7) for a in (27.35, 27.95, 28.56, 29.16, 29.76)]; pose(voix('ral2'), 27.4, .25); dire(voix('z2'), 28.5, 1.1)
# --- LE VOLANT
nappe(30.5, 32.9, (38, 44, 50), .09); dire(voix('n4'), 30.55, 1.12); cogne(31.2, 58, .9); os_(31.3, .4); x = u(1.5); pose((np.sin(2 * np.pi * np.cumsum(1150 + 160 * np.sin(2 * np.pi * 9 * x)) / R) + .6 * np.sin(2 * np.pi * np.cumsum(1730 + 120 * np.sin(2 * np.pi * 13 * x)) / R) + .7 * br(1.5, 900, 4000)[:len(x)]) * np.sin(np.pi * x / 1.5) ** .6, 31.6, .30)
cogne(32.95, 40, 1.9); [pose(gong(m, .8), 32.96, .35) for m in (55, 61, 68)]; verre_(32.97, .5)
ambiance(33.0, 46.0, lambda d: br(d, 120, 900)[:int(d * R)] * .20 * (.7 + .3 * np.sin(2 * np.pi * .8 * u(d)[:int(d * R)]))); nappe(34.2, 37.3, (26, 38, 39), .12); dire(rev(voix('d1'), 1.0, .28), 34.35, 1.1, 12); pose(voix('ral'), 34.5, .18); battement(35.2); battement(36.4); os_(36.75, .4)
dire(voix('z3'), 37.35, 1.1); pose(voix('ral2'), 39.2, .2)
# --- C'EST LUI QUI A DISPARU
nappe(40.4, 44.4, (38, 45, 50), .06); dire(voix('n5'), 40.4, 1.1); tele_(41.30, .9); battement(42.0); battement(42.9); pose(voix('inspi'), 43.2, .3); fouet(44.3, .3); dire(voix('z4'), 44.5, 1.1); cogne(45.05, 50, .9); hurle('criB', 45.05, .65, .7)
cogne(46.17, 36, 2.0); [pose(gong(m, .7), 46.18, .3) for m in (50, 57, 63)]; pose(boum(60, .5, 8), 46.45, .8); ambiance(46.0, 56.3, lambda d: pluie(d, .05)); dire(voix('n6'), 45.9, 1.12); [os_(a, .4) for a in (47.0, 47.5, 47.95)]; pose(voix('ral'), 47.0, .16); dire(voix('z5'), 48.6, 1.12)
# --- L'AURA NOIRE, LE TROU NOIR
montee(49.9, .8, .4); cogne(50.72, 34, 2.0); nappe(50.75, 54.2, (26, 33, 38), .13); ambiance(50.75, 54.3, lambda d: (br(d, 60, 700)[:int(d * R)] * .30 + br(d, 1500, 6000)[:int(d * R)] * .05) * (.75 + .25 * np.sin(2 * np.pi * 11 * u(d)[:int(d * R)]))); eclairs(50.8, 54.2, 30, .30); [pose(br(.3, 60, 2500) * np.exp(-u(.3) * 14), a, .7) for a in (51.0, 51.4, 51.9, 52.5)]; tonnerre(51.7, .7); pose(boum(46, .8, 5), 53.0, 1.2)
eclairs(54.4, 56.2, 16, .25); dire(rev(voix('e2a'), 1.2, .30), 54.35, 1.12, 13); montee(55.0, .92, .5); cogne(55.95, 36, 1.5); dire(rev(voix('e2b'), 1.6, .30), 55.95, 1.35, 14); pose(boum(26, 3.0, 1.3), 56.37, 2.0); pose(br(2., 40, 900) * np.exp(-u(2.) * 1.6), 56.37, .9); [pose(boum(70, .3, 13), 56.42 + k * .24, .9) for k in range(4)]
ambiance(56.4, 69.35, lambda d: .16 * np.sin(2 * np.pi * np.cumsum(38 + 5 * np.sin(2 * np.pi * .3 * u(d)[:int(d * R)])) / R) + br(d, 40, 420)[:int(d * R)] * .15); nappe(56.5, 68.4, (26, 38, 45), .06); dire(voix('n7'), 58.65, 1.12, 13)
pose(voix('inspi'), 62.2, .3); hurle('criC', 63.1, .72, 1.2, .3); x = u(1.5); pose(br(1.5, 200, 3000)[:len(x)] * (x / 1.5) ** 2, 63.3, .4)
[tele_(a) for a in (64.90, 65.18, 65.46, 65.74, 66.02)]; hurle('criB', 65.2, .25); dire(rev(voix('z6'), 1.2, .22), 66.35, 1.15); eclairs(67.3, 68.4, 14, .3)
# --- LE POING
dire(rev(voix('z7'), .9, .18), 67.5, 1.35, 14); montee(67.75, .75, .45, 200, 1700); pose(br(.03, 1500, 9000), 68.50, 1.3); pose(boum(42, .8, 6) + .9 * br(.8, 60, 7000) * np.exp(-u(.8) * 12), 68.55, 2.4); pose(boum(56, .6, 7) + .5 * gong(38, .6), 68.99, 1.6); pose(br(.35, 300, 6000) * (u(.35) / .35) ** 3, 69.02, .7)
crac(69.38, 1.); cogne(69.40, 36, 1.9); verre_(69.40, 1.2, 50); verre_(69.65, .6, 30); fouet(69.65, .8, .5); hurle('criB', 69.5, .30)
[crac(70.0 + k * .05, .9) for k in range(5)]; cogne(70.02, 52, 1.6); cogne(70.32, 38, 2.0); [pose(boum(rng.uniform(60, 130), .2, 20) + .7 * br(.2, 150, 2500) * np.exp(-u(.2) * 24), 70.4 + rng.exponential(.45), rng.uniform(.3, .8)) for _ in range(22)]; x = u(1.2); pose(br(1.2, 200, 3500)[:len(x)] * (x / 1.2) ** 1.5 * (np.sin(2 * np.pi * 13 * x) > -.3), 70.45, .35); cogne(71.6, 40, 1.6)
ambiance(69.4, 87.0, lambda d: pluie(d, .04)); dire(rev(voix('n8'), .8, .10), 72.1, 1.4, 15); [pose(boum(130, .15, 25), a, .3) for a in (73.0, 73.6)]
# --- MONTE
pose(voix('ral'), 74.0, .22); os_(74.75, .5); dire(voix('z8'), 74.7, 1.1); pose(voix('ral2'), 76.6, .2)
ambiance(78.1, 87.0, lambda d: moteur(d, 36, .11)); dire(voix('f3z'), 78.2, 1.1)
# --- « REGARDE TON RÉTRO »
dire(voix('g1'), 80.85, 1.1); nappe(83.9, 86.4, (26, 38, 39), .12); battement(84.1); tonnerre(84.93, .7); cogne(84.95, 40, 1.2); pose(gong(87, .9), 84.96, .22); pose(voix('rire', 0, 1.2, .2), 85.1, .22); pose(voix('inspi', 0, .5), 85.95, .7)
cogne(86.42, 34, 1.7); hurle('criA', 86.42, 1.3, .3, .1); M[int(86.98 * R):] *= np.exp(-np.arange(len(M) - int(86.98 * R)) / R * 60)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-3000:] *= np.linspace(1, 0, 3000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
