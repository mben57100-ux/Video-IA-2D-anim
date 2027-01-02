"""Ambiance, bruitages et petite musique originale, tout synthétisé. usage: sons.py minutage.json voix.wav sortie.wav"""
import sys, json, wave, numpy as np
SR = 44100; R = np.random.default_rng(7)
T = json.load(open(sys.argv[1])); N = int(T['duree'] * SR) + 1; P = {p['plan']: p for p in T['plans']}; V = {r['id']: r for r in T['repliques']}; fx, mus = np.zeros(N), np.zeros(N)
tt = lambda d: np.arange(int(d * SR)) / SR
def pose(b, t, x, g=1.0):
    k = int(t * SR); x = x[:max(0, N - k)]; b[k:k + len(x)] += g * x
def filtre(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4), len(x))
def bruit(d, lo, hi): x = filtre(R.normal(size=int(d * SR)), lo, hi); return x / np.abs(x).max()
def boum(d=.9, f=70): t = tt(d); return np.sin(2 * np.pi * (f * t + f * .5 * (1 - np.exp(-t * 22)) / 22 * 4)) * np.exp(-t * 5) + .35 * bruit(d, 40, 900) * np.exp(-t * 18)
def souffle(d, lo=300, hi=2600, pic=.5): t = tt(d); return bruit(d, lo, hi) * np.sin(np.pi * np.clip(t / d, 0, 1) ** (np.log(.5) / np.log(pic))) ** 2
def gloup(): t = tt(.28); f = 150 + 420 * (t / .28) ** 2; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-((t - .12) / .07) ** 2) + .8 * np.pad(np.sin(2 * np.pi * np.cumsum(330 - 700 * tt(.12)) / SR) * np.exp(-tt(.12) * 25), (len(t) - len(tt(.12)), 0))
def metal(d=1.1, f=420, k=5): t = tt(d); return sum(np.sin(2 * np.pi * f * m * t + m) * np.exp(-t * (k + 2 * m)) / (1 + .4 * i) for i, m in enumerate((1, 1.51, 2.32, 2.95, 4.1, 5.3))) / 3 + .3 * bruit(d, 1500, 9000) * np.exp(-t * 60)
def pizz(f, d=.5): t = tt(d); return (np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9) + .2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 16)) * np.exp(-t * 8) * np.minimum(1, t * 400)
def nappe(d, fs): t = tt(d); return sum(np.sin(2 * np.pi * f * t + 3 * np.sin(.7 * t + i)) * (.7 + .3 * np.sin(2 * np.pi * 5.5 * t + i)) for i, f in enumerate(fs)) / len(fs) * np.minimum(1, t / (.3 * d)) * np.minimum(1, (d - t) / .15)
D = lambda p, a=0: P[p]['debut'] + a
fx += .020 * filtre(R.normal(size=N), 40, 180) / .1 * .1 + .006 * np.sin(2 * np.pi * 100 * np.arange(N) / SR)          # frigo
# bruitages
pose(fx, D('1', .15), souffle(.45, 200, 1800, .8), .5); pose(fx, D('1', .42), boum(1.2, 58), .6)
for k in range(11): pose(fx, D('4', .1 + .058 * k), bruit(.03, 700, 3500) * np.exp(-tt(.03) * 60), .22)
pose(fx, D('5', .05), nappe(1.2, (55, 58.3, 82)), .25); pose(fx, V['05b']['debut'] - .05, boum(1.1, 52), .5)
pose(fx, D('7', .0), souffle(.4), .18); pose(fx, D('7', 2.3), metal(1.3, 880, 3), .12)
g0 = V['08']['fin'] - .05; pose(fx, g0 - .1, souffle(.25, 500, 4000), .3); pose(fx, g0 + .1, metal(.3, 1300, 14), .15); pose(fx, g0 + .28, gloup(), .6)
pose(fx, D('11'), souffle(2.35, 250, 2200, .4), .75); pose(fx, D('11'), souffle(2.35, 60, 400, .4), .5)
for k, a in enumerate((.55, .8, 1.0, 1.3, 1.6)): pose(fx, D('11', a), metal(.7, (520, 410, 640, 350, 480)[k], 8), .16)
pose(fx, D('12', .84), boum(.3, 130), .3)
for i in range(3): a = D('16', i * (P['16']['fin'] - P['16']['debut']) / 3); pose(fx, a, souffle(.2, 500, 4000), .3); pose(fx, a + .1, metal(.3, 1300, 14), .14); pose(fx, a + .3, gloup(), .6); t = tt(.3); pose(fx, a + .36, np.sin(2 * np.pi * np.cumsum(90 + 260 * t / .3 * (1 + .2 * i)) / SR) * np.hanning(len(t)), .22)
pose(fx, D('18', .12), metal(1.5, 2100, 3), .10); pose(fx, D('18', .5), boum(1.5, 42), .55)
pose(fx, D('20', .0), souffle(.5, 150, 1500, .9), .35); pose(fx, D('20', .5), boum(1.4, 48), .8); pose(fx, D('20', .5), metal(1.8, 190, 3), .35); pose(fx, D('20', .72), metal(.6, 700, 9), .10)
for k in range(7): pose(fx, D('21', .9 + .17 * k), boum(.18, 85), .35)
for k in range(9): pose(fx, D('22', .1 + .24 * k), bruit(.09, 200, 1400) * np.hanning(len(bruit(.09, 200, 1400))), .25)
pose(fx, D('23', .02), souffle(.25), .15)
pose(fx, D('25'), bruit(3.0, 25, 110) * np.minimum(1, tt(3.0) * 2) * np.minimum(1, 3.0 - tt(3.0)), .5); pose(fx, D('25', .45), boum(1.2, 45), .5); pose(fx, V['25']['debut'], boum(1.4, 38), .7)
e = T['duree'] - .55; pose(fx, e, souffle(.55, 300, 5000, .9), .35)
# musique : pizzicati sournois en mi mineur, coupés sur les silences comiques
bpm = 104; n = 60 / bpm / 2; motif = [82.4, 0, 123.5, 0, 98, 0, 92.5, 0, 82.4, 0, 110, 0, 123.5, 116.5, 110, 98]; haut = [0, 329.6, 0, 311.1, 0, 329.6, 0, 0, 0, 392, 0, 370, 0, 0, 329.6, 0]
muet = [(0, D('2')), (D('5'), D('6')), (D('11'), D('13')), (D('18'), D('19')), (D('20'), D('20', 1.0)), (D('25'), T['duree'])]; k = 0; t = D('2')
while t < T['duree']:
    if not any(a <= t < b for a, b in muet):
        vite = D('16') <= t < D('17') or D('21') <= t < D('23')
        if motif[k % 16]: pose(mus, t, pizz(motif[k % 16], .55), .5)
        if haut[k % 16]: pose(mus, t, pizz(haut[k % 16], .3), .2)
        if vite: pose(mus, t + n / 2, pizz(motif[k % 16] * 2 or 164.8, .2), .25)
    k += 1; t += n
pose(mus, D('24'), nappe(P['24']['fin'] - D('24'), (164.8, 196, 246.9, 329.6)), .22); pose(mus, D('25'), nappe(P['26']['fin'] - D('25'), (41.2, 43.7, 61.7)), .35)
# mixage : la musique s'efface sous les voix
w = wave.open(sys.argv[2]); v = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; v = np.pad(v, (0, max(0, N - len(v))))[:N]
env = np.abs(v); h = int(.12 * SR); env = np.convolve(env, np.ones(h) / h, 'same'); duck = 1 - .6 * np.clip(env / .05, 0, 1)
y = v + .30 * mus * duck + .42 * fx * (1 - .35 * np.clip(env / .05, 0, 1)); y = np.where(np.abs(y) > .8, np.sign(y) * (.8 + .17 * np.tanh((np.abs(y) - .8) / .17)), y); print('crête', round(float(np.abs(y).max()), 3), 'voix/fond dB', round(20 * np.log10(np.sqrt((v[env > .03] ** 2).mean()) / np.sqrt(((y - v)[env > .03] ** 2).mean())), 1))
w = wave.open(sys.argv[3], 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
