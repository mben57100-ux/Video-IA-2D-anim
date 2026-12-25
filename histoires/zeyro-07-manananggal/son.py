# Son de l'épisode 7 : ouverture + baston (mixée par _test-baston/son.py) + chute. python3 son.py sortie.wav
import sys, subprocess, tempfile, os
src = open('../_test-baston/son.py').read(); exec(src[:src.index('# musique')].replace('D = 31.2', 'D = 71.4')); fc = src[src.index('def crac('):src.index('crac(.13')]; exec(fc); echo_ = src[src.index('def echo('):src.index('x = u(6.0)')]; exec(echo_)
OUT = 32.4; F = 63.6; BASE = voix; rz = np.random.default_rng(3); fe = src[src.index('def eclairs('):src.index('eclairs(14.0')]; exec(fe)
voix = lambda f, a=0, b=99, fin=.04: BASE('voix/' + f + '.mp3' if '/' not in f else f, a, b, fin)
cri1, cri2 = '../_test-baston/cri1.mp3', '../_test-baston/cri2.mp3'
def nappe(a, b, notes, g): d = b - a; x = u(d); e = np.minimum(1, x / .5) * np.minimum(1, (d - x) / .15); pose(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * x + .8 * np.sin(2 * np.pi * (.21 + .07 * i) * x)) for i, m in enumerate(notes)) * e, a, g)
def tam(a, b, pas, g=1.):
    k = 0
    while a + k * pas < b: pose(boum(70 if k % 4 == 0 else 105, .3, 12), a + k * pas, (.42 if k % 4 == 0 else .18) * g); pose(gong((50, 51, 57, 56)[k % 4], .5), a + k * pas, .09 * g); k += 1
# A : tête qui claque, déchirure, elle fonce
nappe(0, 1.98, (38, 39), .10); pose(boum(46, .8, 5), .0, .9); crac(.10, .5); crac(1.25, .22); crac(1.55, .25); pose(voix(cri2, .1, .6, .1), .10, .10); x = u(.55); pose(br(.55, 300, 3800) * (.3 + .7 * x / .55) * (rng.random(len(x)) < .6), 1.45, .16); pose(br(.4, 200, 5000) * np.exp(-u(.4) * 16), 1.98, .7); pose(boum(44, .9, 5), 1.98, .9); pose(voix(cri1, .15, .75, .06), 2.44, .80); pose(souffle(.6, 200, 2400), 2.4, 1.2)
pose(voix('n1', 0, .36), .06, 1.5); pose(voix('n1', .74), .50, 1.6)
# B : mamie, petits gongs, bougie
nappe(3.0, 9.1, (50, 57, 62), .030); [pose(gong(m, 1.2), 3.05 + i * .52, .13) for i, m in enumerate((62, 65, 69, 74, 72, 69))]; pose(voix('n2'), 3.08, 1.05); pose(souffle(.25, 600, 4000), 5.48, .5); pose(voix('g'), 5.75, 1.15); pose(gong(50, 1.6) + gong(51, 1.6), 8.02, .35); pose(boum(60, .5, 8), 8.02, .9)
# C : explication
tam(9.1, 14.5, .17, .9); tam(15.55, 17.7, .15, 1.); pose(voix('n3'), 9.18, 1.2); pose(voix('n4'), 13.38, 1.2)
for k in range(8): pose(souffle(.17, 120, 900), 9.15 + k * .29, .7)
pose(souffle(.8, 250, 2400), 10.7, 1.1); pose(voix(cri2, .1, .8, .1), 10.75, .25)
for k in range(5): pose(boum(120, .1, 32) + .4 * br(.1, 400, 2600) * np.exp(-u(.1) * 50), 11.62 + (k + .5) * .419, .45)
def grains(a, b, g):
    for x0 in rng.uniform(a, b, int((b - a) * 70)): pose(br(.02, 5000, 14000) * np.exp(-u(.02) * 260), x0, g * rng.uniform(.3, 1))
grains(13.5, 14.6, .5); eclairs(14.55, 15.4, 16, .5); pose(voix(cri2, .1, .8, .1), 14.62, .38); pose(boum(52, .6, 7), 14.66, 1.0)
x = u(2.1); pose(br(2.1, 300, 6000) * np.minimum(1, x / .4) * (.5 + .5 * (rng.random(len(x)) < .5)), 15.65, .45); pose(voix(cri1, .1, 1.75, .3), 15.95, .42); pose(boum(40, 1.4, 3), 15.6, 1.1); nappe(15.55, 17.75, (50, 54, 57, 62), .05)
# D–E : il marche, sale les jambes
def tong(a, g=1.): pose(boum(85, .12, 30) * .5 + br(.12, 300, 2200) * np.exp(-u(.12) * 45), a, .5 * g); pose(br(.24, 700, 3800) * np.exp(-u(.24) * 10) * np.minimum(1, u(.24) / .09), a - .16, .18 * g)
[tong(17.95 + k * .48) for k in range(3)]; [pose(gong(m), 17.85 + k * .55, .15) for k, m in enumerate((62, 67, 69, 74))]; pose(voix('z1'), 19.82, 1.15)
for k in range(12): pose(br(.07, 2500, 9000) * np.exp(-u(.07) * 45), 22.05 + k * .2417, .40)
grains(22.1, 25.2, .34)
for k in range(17): pose(boum(130, .09, 34), 22.6 + k * .185, .30)
[pose(gong(m), 21.3 + k * .42, .13) for k, m in enumerate((62, 62, 69, 67, 62, 65, 69, 74, 72))]; pose(voix('z2'), 25.58, 1.2)
# F : silence, elle descend
nappe(27.1, 32.3, (38, 39, 45), .07); crac(27.5, .4); crac(28.0, .4); pose(souffle(.9, 120, 800), 27.35, .8); pose(voix('m1'), 28.15, 1.0); pose(voix('z3'), 30.06, 1.2)
for a in (30.92, 31.37): pose(boum(400, .05, 60), a, .35)
pose(voix(cri1, .15, .75, .05), 31.78, .75); crac(31.75, .7)
# FIN : aube, les jambes le suivent
nappe(F, F + 7.7, (50, 57, 62, 66), .028); [pose(gong(m), F + .1 + k * .42, .15) for k, m in enumerate((62, 67, 69, 74, 72, 69))]; [tong(F + .25 + k * .55) for k in range(5)]; [pose(boum(130, .09, 34) + .3 * br(.09, 500, 3000) * np.exp(-u(.09) * 50), F + .1 + k * .3125, .28) for k in range(8)]
pose(voix('n5'), F + .18, 1.2); pose(voix('z4'), F + 3.10, 1.2); [pose(boum(130, .09, 34) + .3 * br(.09, 500, 3000) * np.exp(-u(.09) * 50), F + 5.62 + k * .3125, .22) for k in range(7)]; [tong(F + 5.5 + k * .55, .8) for k in range(4)]; pose(voix('n6'), F + 5.62, 1.2); pose(gong(74, .8) + gong(81, .8), F + 7.35, .16)
# grillons
for f, v, p in ((4300, 17, 0), (4750, 21, .4)): M += .010 * np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * v * t), 0, 1) ** 2 * (np.sin(2 * np.pi * (.8 * t + p)) > -.2) * ((t > 17.8) & (t < 27.3) | (t > F))
M = np.tanh(M * 1.05); M = M / np.abs(M).max() * .89
tmp = tempfile.mktemp(suffix='.wav'); subprocess.run([sys.executable, 'son.py', tmp], cwd='../_test-baston', check=True); b = np.frombuffer(wave.open(tmp).readframes(10 ** 9), np.int16) / 32768; os.remove(tmp); i = int(OUT * R); M[i:i + len(b)] = b[:len(M) - i]; M[-6000:] *= np.linspace(1, 0, 6000)
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((M * 32767).astype(np.int16).tobytes())
