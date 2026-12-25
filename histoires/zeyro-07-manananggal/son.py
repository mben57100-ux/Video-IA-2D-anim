# Son de l'épisode 7 : ouverture + baston (mixée par _test-baston/son.py) + chute. python3 son.py sortie.wav
import sys, subprocess, tempfile, os
src = open('../_test-baston/son.py').read(); exec(src[:src.index('# musique')].replace('D = 31.2', 'D = 72.1')); fc = src[src.index('def crac('):src.index('crac(.13')]; exec(fc); echo_ = src[src.index('def echo('):src.index('x = u(6.0)')]; exec(echo_)
DEC = .7; pose0, dire0 = pose, dire   # hook de 3.7 s à la place des 3 premières secondes : tout le reste est décalé
def pose(s, at, g=1.): pose0(s, at + DEC, g)
def dire(s, at, g=1., e=13.): dire0(s, at + DEC, g, e)
OUT = 32.4; F = 63.6; BASE = voix; rz = np.random.default_rng(3); fe = src[src.index('def eclairs('):src.index('eclairs(14.0')]; exec(fe)
voix = lambda f, a=0, b=99, fin=.04: BASE('voix/' + f + '.mp3' if '/' not in f else f, a, b, fin)
cri1, cri2 = '../_test-baston/cri1.mp3', '../_test-baston/cri2.mp3'
def nappe(a, b, notes, g): d = b - a; x = u(d); e = np.minimum(1, x / .5) * np.minimum(1, (d - x) / .15); pose(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * x + .8 * np.sin(2 * np.pi * (.21 + .07 * i) * x)) for i, m in enumerate(notes)) * e, a, g)
def tam(a, b, pas, g=1.):
    k = 0
    while a + k * pas < b: pose(boum(70 if k % 4 == 0 else 105, .3, 12), a + k * pas, (.42 if k % 4 == 0 else .18) * g); pose(gong((50, 51, 57, 56)[k % 4], .5), a + k * pas, .09 * g); k += 1
# HOOK : sel, jambes qui gigotent, hurlement ; elle plonge ; éclair du kaméhaméha
def grains(a, b, g):
    for x0 in rng.uniform(a, b, int((b - a) * 70)): pose(br(.02, 5000, 14000) * np.exp(-u(.02) * 260), x0, g * rng.uniform(.3, 1))
h = -DEC   # 0 : elle fonce sur nous, « T'ES MORT » ; 0.9 : il sale les jambes, « une seule issue »
pose(boum(40, .9, 5), h + .30, 1.2); pose(souffle(.5, 250, 2600), h + .45, 1.0); pose(voix(cri1, .15, .55, .1), h + .62, .6); dire(voix('t1'), h, 1.3, 18); h2 = h + .9
pose(boum(46, .8, 5), h2, 1.3); nappe(h2, h2 + 2.12, (26, 38, 39, 45), .16); [pose(boum(48, .4, 9), h2 + a, .9) for a in (.22, .80, 1.02, 1.55, 1.75)]; [crac(h2 + a, .7) for a in (.38, .80, 1.22, 1.62)]; dire(voix('t2'), h2 + .12, 1.1)
for k in range(9): pose(br(.07, 2500, 9000) * np.exp(-u(.07) * 45), h2 + k * .2417, .4)
grains(h2, h2 + 2.1, .35)
pose(br(.7, 60, 5000) * np.minimum(1, (.7 - u(.7)) / .1), h + 3.0, 1.1); pose(boum(38, .7, 4), h + 3.0, 1.4); eclairs(h + 3.0, h + 3.65, 9, .6)
# C1 : tête penchée, déchirure, elle s'arrache et fonce
crac(9.12, .5); x = u(.55); pose(br(.55, 300, 3800) * (.3 + .7 * x / .55) * (rng.random(len(x)) < .6), 10.0, .5); pose(br(.4, 200, 5000) * np.exp(-u(.4) * 11), 10.53, 1.4); pose(boum(44, .9, 5), 10.53, 1.2); nappe(9.1, 10.5, (26, 38, 39), .14); pose(souffle(.6, 200, 2400), 10.95, 1.1); pose(voix(cri1, .15, .75, .06), 10.98, .5)
# B : mamie, petits gongs, bougie
nappe(3.0, 9.1, (50, 57, 62), .030); [pose(gong(m, 1.2), 3.05 + i * .52, .13) for i, m in enumerate((62, 65, 69, 74, 72, 69))]; dire(voix('n2'), 3.08); pose(souffle(.25, 600, 4000), 5.48, .5); dire(voix('g'), 5.75); pose(gong(50, 1.6) + gong(51, 1.6), 8.02, .35); pose(boum(60, .5, 8), 8.02, .9)
# C : explication
tam(9.1, 14.5, .17, .9); tam(15.55, 17.7, .15, 1.); dire(voix('n3a'), 9.12); dire(voix('n3b'), 10.36); dire(voix('n3c'), 12.16); dire(voix('n4a'), 13.50); dire(voix('n4b'), 14.76); dire(voix('n4c'), 15.98); dire(voix('n4d'), 16.84)
crac(11.66, .5); crac(12.0, .35); crac(12.55, 1.0); pose(boum(48, .5, 8), 12.55, .9); crac(12.95, .45); crac(13.12, .4); nappe(11.55, 13.35, (26, 38, 39), .12)   # les jambes : os qui craquent
grains(13.5, 14.6, .5); eclairs(14.55, 15.4, 16, .5); pose(voix(cri2, .1, .8, .1), 14.62, .38); pose(boum(52, .6, 7), 14.66, 1.0)
x = u(2.1); pose(br(2.1, 300, 6000) * np.minimum(1, x / .4) * (.5 + .5 * (rng.random(len(x)) < .5)), 15.65, .45); pose(voix(cri1, .1, 1.75, .3), 15.95, .42); pose(boum(40, 1.4, 3), 15.6, 1.1); nappe(15.55, 17.75, (50, 54, 57, 62), .05)
# D–E : il marche, sale les jambes
def tong(a, g=1.): pose(boum(85, .12, 30) * .5 + br(.12, 300, 2200) * np.exp(-u(.12) * 45), a, .5 * g); pose(br(.24, 700, 3800) * np.exp(-u(.24) * 10) * np.minimum(1, u(.24) / .09), a - .16, .18 * g)
[tong(17.95 + k * .48) for k in range(3)]; [pose(gong(m), 17.85 + k * .55, .15) for k, m in enumerate((62, 67, 69, 74))]; dire(voix('n7'), 18.05); dire(voix('z1'), 19.82)
for k in range(12): pose(br(.07, 2500, 9000) * np.exp(-u(.07) * 45), 22.05 + k * .2417, .40)
grains(22.1, 25.2, .34)
for a in (21.9, 22.5, 22.95, 23.35, 23.7, 24.2, 24.65): crac(a, .45)
[pose(gong(m), 21.3 + k * .42, .13) for k, m in enumerate((62, 62, 69, 67, 62, 65, 69, 74, 72))]
# F : silence, elle descend
nappe(27.1, 32.3, (26, 38, 39, 45), .13); crac(27.5, .4); crac(28.0, .4); pose(souffle(.9, 120, 800), 27.35, .8); dire(voix('m1'), 28.15, 1.05, 10); dire(voix('z3'), 30.06)
for a in (30.92, 31.37): pose(boum(400, .05, 60), a, .35)
pose(voix(cri1, .15, .75, .05), 31.78, .75); crac(31.75, .7)
# FIN : aube, les jambes le suivent
nappe(F, F + 7.7, (50, 57, 62, 66), .028); [pose(gong(m), F + .1 + k * .42, .15) for k, m in enumerate((62, 67, 69, 74, 72, 69))]; [tong(F + .25 + k * .55) for k in range(5)]; [pose(boum(130, .09, 34) + .3 * br(.09, 500, 3000) * np.exp(-u(.09) * 50), F + .1 + k * .3125, .28) for k in range(8)]
dire(voix('n5'), F + .15); dire(voix('z4'), F + 3.10); [pose(boum(130, .09, 34) + .3 * br(.09, 500, 3000) * np.exp(-u(.09) * 50), F + 5.62 + k * .3125, .22) for k in range(7)]; [tong(F + 5.5 + k * .55, .8) for k in range(4)]; dire(voix('n6'), F + 5.62); pose(gong(74, .8) + gong(81, .8), F + 7.35, .16)
# grillons
te = t - DEC
for f, v, p in ((4300, 17, 0), (4750, 21, .4)): M += .010 * np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * v * t), 0, 1) ** 2 * (np.sin(2 * np.pi * (.8 * t + p)) > -.2) * ((te > 17.8) & (te < 27.3) | (te > F))
M = np.tanh(M * 1.05); M /= np.abs(M).max(); d = tempfile.mkdtemp(); subprocess.run([sys.executable, 'son.py', d + '/b.wav', d + '/b.npy'], cwd='../_test-baston', check=True); b = np.load(d + '/b.npy'); i = int((OUT + DEC) * R); m = min(b.shape[1], len(M) - i); M[i:i + m] = b[0, :m] / np.abs(b[0]).max(); V[i:i + m] += b[1, :m]; K[i:i + m] = b[2, :m]
# coupe : 25.0 → 27.1 supprimé (« il manque la sauce »), raccord fondu de 20 ms
c0, c1, f = int((25.0 + DEC) * R), int((27.1 + DEC) * R), int(.02 * R); q = np.linspace(0, 1, f); coupe = lambda x: np.concatenate([x[:c0 - f], x[c0 - f:c0] * (1 - q) + x[c1 - f:c1] * q, x[c1:]]); M, V, K = map(coupe, (M, V, K))
B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-6000:] *= np.linspace(1, 0, 6000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
