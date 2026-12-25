# Son de l'épisode 8 (synthèse + voix) : python3 son.py sortie.wav bus.npy
import sys, os
src = open('../_test-baston/son.py').read(); exec(src[:src.index('# musique')].replace('D = 31.2', 'D = 87.0')); fc = src[src.index('def crac('):src.index('crac(.13')]; exec(fc)
rz = np.random.default_rng(3); fe = src[src.index('def eclairs('):src.index('eclairs(14.0')]; exec(fe)
# temps du découpage d'origine → temps de la vidéo (temps.json) ; poseT / direT : temps de la vidéo directement
import json; TPS = np.array(json.load(open('temps.json')), float); vers = lambda a: float(np.interp(a, TPS[:, 0], TPS[:, 1])); poseT, direT = pose, dire
def pose(s, at, g=1.): poseT(s, vers(at), g)
def dire(s, at, g=1., ecart=13.): direT(s, vers(at), g, ecart)
BASE = voix; voix = lambda f, a=0, b=99, fin=.04: BASE('voix/' + f + ('.mp3' if f.startswith('cri') else '.wav'), a, b, fin)
def rev(s, d=1.6, g=.35, lo=300, hi=6000): x = u(d); h = bp(rng.standard_normal(len(x)), lo, hi) * np.exp(-x * 4.2 / d); L = len(s) + len(h); w = np.fft.irfft(np.fft.rfft(s, 2 * L) * np.fft.rfft(h, 2 * L))[:L]; w *= g * np.abs(s).max() / np.abs(w).max(); w[:len(s)] += s; return w
def nappe(a, b, notes, g): d = vers(b) - vers(a); x = u(d); e = np.minimum(1, x / .5) * np.minimum(1, (d - x) / .15); pose(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * x + .8 * np.sin(2 * np.pi * (.21 + .07 * i) * x)) for i, m in enumerate(notes)) * e, a, g)
def goutte(a, g=.5): x = u(.30); pose(np.sin(2 * np.pi * np.cumsum(700 + 900 * (x / .30) ** 2) / R) * np.sin(np.pi * x / .30) ** 2, a, g)
# le sifflement de la légende : do ré mi fa sol la si, soufflé, avec un vibrato ; loin = étouffé et réverbéré
def siffle(a, g, pas=.23, notes=(72, 74, 76, 77, 79, 81, 83), loin=0., tenue=.7):
    d = pas * (len(notes) - 1) + tenue; x = u(d); f = np.empty(len(x)); k = np.minimum((x / pas).astype(int), len(notes) - 1); cibles = np.array(notes)[k].astype(float); q = int(.045 * R); f = np.convolve(np.pad(cibles, (q, 0), mode='edge'), np.ones(q) / q)[q:q + len(x)]; f -= 1.4 * np.maximum(0, x - (d - .35)) / .35
    f = 440 * 2 ** ((f + .14 * np.sin(2 * np.pi * 5.6 * x) - 69 + 12) / 12); e = np.minimum(1, x / .05) * np.minimum(1, (d - x) / .25) * (.72 + .28 * np.minimum(1, (x % pas) / .05)); s = np.sin(2 * np.pi * np.cumsum(f) / R) * e; s += .22 * br(d, 1500, 5000)[:len(x)] / 1. * e * .5
    s = bp(s, 200, 9000 * (1 - loin) + 1500 * loin); pose(rev(s, 2.2, .25 + .55 * loin), a, g)
def tong(a, g=1.): pose(boum(85, .12, 30) * .5 + br(.12, 300, 2200) * np.exp(-u(.12) * 45), a, .5 * g); pose(br(.24, 700, 3800) * np.exp(-u(.24) * 10) * np.minimum(1, u(.24) / .09), a - .16, .18 * g)
def tonnerre(a, g=.8, d=1.8): x = u(d); pose(br(d, 25, 260) * np.minimum(1, x / .03) * np.exp(-x * 2.2), a, g); pose(br(.25, 400, 6000) * np.exp(-u(.25) * 18), a, g * .4)
def os_(a, g=.4, f=900): x = u(.09); pose((np.sin(2 * np.pi * f * x) + .6 * np.sin(2 * np.pi * f * 2.3 * x)) * np.exp(-x * 70) + .3 * br(.09, 800, 5000)[:len(x)] * np.exp(-x * 90), a, g)
def verre_(a, g=1.):
    pose(br(.35, 2500, 13000) * np.exp(-u(.35) * 14), a, g)
    for i in range(22): f = rng.uniform(2600, 7800); d = .22; x = u(d); pose(np.sin(2 * np.pi * f * x) * np.exp(-x * rng.uniform(18, 45)), a + rng.exponential(.12), g * rng.uniform(.08, .28))
def lame(a, g=1.): pose(souffle(.20, 1200, 8500), a - .06, 1.3 * g); pose(souffle(.16, 250, 1400), a - .02, .8 * g)
def aura(a, b, g):
    d = vers(b) - vers(a); x = u(d); e = np.minimum(1, x / .15) * np.minimum(1, (d - x) / .15); pose(br(d, 90, 900) * (.65 + .35 * np.sin(2 * np.pi * 9 * x + 2 * np.sin(2 * np.pi * 1.7 * x))) * e, a, .55 * g); pose((np.sin(2 * np.pi * 55 * x) + .6 * np.sin(2 * np.pi * 110.7 * x + np.sin(2 * np.pi * 6 * x))) * e, a, .16 * g); pose(br(d, 2500, 9000) * e * (.5 + .5 * np.sin(2 * np.pi * 13 * x)) ** 2, a, .10 * g)
def monstre(f): s = voix(f); return s
# --- ACCROCHE
nappe(0, 4.0, (26, 33, 38), .10); tonnerre(.02, .7); siffle(.02, .55, .20, loin=.75, tenue=.75); dire(voix('s1'), .5, 1.15, 16)
for a, g in ((2.90, .5), (3.38, .45), (3.82, .8)): poseT(boum(46, .5, 8), a, g); poseT(br(.05, 900, 5000) * np.exp(-u(.05) * 60), a, .5 * g)      # il se rapproche dans le noir
poseT(br(.95, 250, 1800) * (u(.95) / .95) ** 5, 3.20, .32); crac(3.42, .3)
x = u(1.0); cri = voix('cri1', .15, 1.15, .22); aigu = np.sin(2 * np.pi * np.cumsum(1500 + 500 * np.sin(2 * np.pi * 31 * x) + 260 * np.sin(2 * np.pi * 73 * x)) / R) * np.minimum(1, x / .01) * np.exp(-x * 2.2); cri[:len(aigu)] += .34 * aigu[:len(cri)]; 
if not os.environ.get('SANSCRI'): poseT(boum(34, 1.1, 3), 4.15, 1.6); poseT(br(.5, 60, 9000) * np.exp(-u(.5) * 9), 4.15, 1.1); poseT(rev(cri, 1.0, .25), 4.15, 1.15)
# --- MAMIE
nappe(4.0, 11.4, (50, 57, 62), .028); [pose(gong(m, 1.2), 4.05 + i * .5, .12) for i, m in enumerate((62, 65, 69, 74, 72, 69))]; dire(voix('s2'), 4.05); pose(souffle(.25, 600, 4000), 7.08, .45); dire(voix('s3'), 7.35, 1.05); pose(boum(58, .6, 7), 10.97, 1.0); pose(gong(50, 1.6), 10.97, .3)
# --- LA LÉGENDE
dire(voix('s4'), 11.45); [poseT(boum(58, .20, 18) + .5 * br(.20, 200, 1800) * np.exp(-u(.20) * 26), a, .6) for a in (14.14, 15.48)]; [poseT(br(.34, 300, 2600) * np.sin(np.pi * u(.34) / .34), a, .40) for a in (13.14, 14.48, 15.80)]; [poseT(boum(66, .16, 24), a, .4) for a in (13.51, 14.85)]; [os_(11.5 + k * .33 + .03 * (k % 3), .20, 700 + 130 * (k * 5 % 4)) for k in range(9)]; siffle(12.6, .20, .20, loin=.55, tenue=.5)
[os_(14.8 + k * .11, .35, 620 + 110 * (k * 7 % 5)) for k in range(7)]; crac(15.35, .6); crac(15.8, .5); nappe(14.75, 17.5, (26, 32, 38, 39), .10)
dire(voix('s5'), 17.55); [os_(17.8 + k * .45, .35, 640 + 90 * (k * 3 % 4)) for k in range(7)]; [os_(20.98 + k * .28, .55, 700 + 60 * k) for k in range(5)]; nappe(20.9, 23.6, (26, 38, 39, 45), .13); pose(boum(44, .9, 5), 22.42, 1.0); crac(22.55, .5)
# --- LA MAUVAISE PORTE
dire(voix('s6'), 23.65); x = u(.95); pose((.5 + .5 * np.sin(2 * np.pi * np.cumsum(7 + 16 * x) / R)) ** 6 * br(.95, 500, 2600) * np.sin(np.pi * x / .95), 25.18, .9)      # la porte grince
nappe(27.05, 30.4, (26, 38, 39), .09); dire(monstre('s7'), 27.08, 1.05, 9); [os_(27.2 + a, .5, 760 + 60 * i) for i, a in enumerate((.45, 1.75, 2.62))]; [os_(29.6 + k * .24, .28, 260) for k in range(4)]
[pose(br(.07, 1500, 6000) * np.sin(np.pi * u(.07) / .07), 30.5 + k * .157, .28) for k in range(10)]; dire(voix('s8'), 30.85, 1.05); pose(boum(50, .5, 7), 32.28, .7); dire(voix('s9'), 32.30, 1.05); goutte(32.72); goutte(33.25, .3); goutte(34.7, .3)
# --- IL CASSE LE CADRE
dire(voix('s10'), 35.20, 1.05); [crac(35.1 + k * .15, .55) for k in range(5)]; pose(boum(40, 1.2, 4), 35.75, 1.2); pose(voix('cri1', .15, 1.15, .15), 35.78, .34); nappe(35, 37, (26, 38, 39, 45), .12)
lame(37.10, 1.3); pose(boum(60, .5, 9), 37.13, 1.4); verre_(37.13, .9); pose(boum(110, .2, 22) + .4 * br(.2, 300, 3000) * np.exp(-u(.2) * 30), 38.12, .9); verre_(38.13, .45)
dire(voix('s11'), 39.45, 1.1); x = u(1.8); pose(br(1.8, 90, 700) * np.sin(np.pi * x / 1.8) ** 2, 39.2, .25)
# --- ULTRA INSTINCT
x = u(5.95); mt = x / 5.95; f = 42 + 80 * mt ** 2; ph = 2 * np.pi * np.cumsum(f) / R; pose((np.sin(ph) + .5 * np.sin(2.01 * ph)) * (.06 + .30 * mt) * np.minimum(1, x / .4), 40.98, 1.); pose(br(5.95, 150, 1500) * (.08 + .22 * mt) * (.7 + .3 * np.sin(2 * np.pi * .9 * x)), 40.98, 1.); dire(voix('s12'), 41.2, 1.05, 12)
[pose(boum(120 - 8 * k, .2, 18), 41.6 + k * .23, .30) for k in range(6)]; [pose(boum(50, .55, 7), a, .9) for a in (43.22, 43.78, 44.33)]; eclairs(43.2, 45.0, 22, .40); tonnerre(42.02, .5); tonnerre(43.62, .5, 1.2); aura(43.2, 45.0, .5)
pose(boum(36, 1.4, 3), 45.92, 1.3); [pose(gong(m, 1.6), 45.92, .22) for m in (86, 93, 98)]; pose(br(.5, 3000, 14000) * np.exp(-u(.5) * 8), 45.92, .7)      # l'œil s'ouvre
dire(voix('u_ultra'), 46.52, 1.2, 12); dire(voix('u_instinct'), 47.24, 1.4, 13); pose(boum(40, 1.0, 4), 47.24, 1.2); pose(souffle(.6, 200, 4000), 47.05, .9); aura(47.24, 50.5, .75); pose(boum(34, 1.8, 2.6), 48.56, 1.7); pose(br(1.4, 60, 5000) * np.exp(-u(1.4) * 3.4), 48.56, 1.2); eclairs(48.6, 50.4, 24, .42); tonnerre(48.6, .8)
# --- COMBAT
aura(50.5, 58.1, .32); FR = [50.62, 51.05, 51.48, 51.92]; [lame(a + .10, 1.) for a in FR]; [lame(52.45 + k * .36, .55) for k in range(4)]; dire(voix('u_lent'), 52.60, 1.15); [lame(54.05 + k * .245 + .08, .85) for k in range(9)]; dire(voix('s15'), 54.0, 1.1, 12); pose(souffle(.22, 400, 9000), 56.24, 1.5); pose(gong(81, .6), 56.32, .12)
pose(boum(48, .6, 6), 56.66, .8); goutte(56.95); goutte(57.5, .3); dire(voix('u_allez'), 58.1, 1.15, 12); dire(voix('u_moi'), 58.86, 1.3, 12)
x = u(.95); mt = x / .95; pose(np.sin(2 * np.pi * np.cumsum(200 + 1700 * mt ** 2) / R) * mt * .30 + br(.95, 2000, 9000) * mt ** 2 * .4, 58.45, .8); eclairs(58.7, 59.38, 10, .5)
os_(59.42, 1.2, 1500); poseT(boum(52, .55, 9) + .9 * br(.55, 60, 7000) * np.exp(-u(.55) * 16), 65.10, 2.2); poseT(souffle(.16, 1500, 9000), 65.02, 1.2)      # l'impact, puis presque plus rien : la planche manga
poseT(boum(62, .7, 7) + .5 * gong(38, .7), 65.53, 1.5); poseT(br(.42, 300, 6000) * (u(.42) / .42) ** 3, 65.55, .8)
poseT(boum(30, 2.2, 2.2), 65.97, 2.0); poseT(br(2.0, 40, 4200) * np.exp(-u(2.0) * 2.4), 65.98, 1.8); poseT(boum(40, .9, 5) + .4 * br(.9, 60, 1500) * np.exp(-u(.9) * 6), 67.35, .8); direT(voix('s22'), 67.84, 1.2, 14); poseT(gong(81, .7), 69.12, .16); poseT(br(.45, 400, 5000) * np.exp(-u(.45) * 8), 68.85, .30); pose(souffle(1.4, 90, 900), 60.0, 1.2); eclairs(59.95, 60.9, 12, .4); aura(60.05, 61.72, .30); tonnerre(60.1, .7, 1.7)
# --- LE PÈRE
dire(voix('s17'), 62.05, 1.05); os_(62.95, .3, 700); dire(voix('s18'), 64.36, 1.05, 14); [pose(gong(m, 1.8), 66.9 + k * .28, .07) for k, m in enumerate((74, 78, 81, 86, 90, 93, 98))]
dire(rev(monstre('s21')[:int(.82 * R)], .5, .3), 68.97, .95, 6); pose(souffle(1.0, 800, 7000), 68.5, .35)
# --- LE CADRE, PUIS IL REPART
verre_(69.32, .10); dire(voix('s19'), 69.45, 1.05); [(poseT(boum(85, .12, 30) * .5 + br(.12, 300, 2200) * np.exp(-u(.12) * 45), a, .5), poseT(br(.24, 700, 3800) * np.exp(-u(.24) * 10) * np.minimum(1, u(.24) / .09), a - .16, .18)) for a in np.arange(81.62, 85.4, .53)]; dire(voix('s20'), 71.55, 1.05); tonnerre(74.9, .4, 1.4); siffle(74.78, .22, .15, loin=.8, tenue=.6)
# grillons
for f, v, p in ((4300, 17, 0), (4750, 21, .4)): M += .010 * np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * v * t), 0, 1) ** 2 * (np.sin(2 * np.pi * (.8 * t + p)) > -.2) * ((t > 13.1) & (t < 23.3) | (t > 26.2) & (t < 35) | (t > 70.8))
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-3000:] *= np.linspace(1, 0, 3000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
