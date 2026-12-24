"""Ép.6 ouverture — ambiance d'oued (eau, grillons), oud, bendir, bruitages, mix avec la voix -> build/mix.wav"""
import json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, 'build'); SR = 44100; R = np.random.default_rng(6)
tl = json.load(open(f'{B}/timeline.json')); DUR = tl['duration']; N = int(DUR * SR); A = lambda c: tl['clips'][c][0]; F = lambda c: tl['clips'][c][1]
def W(c, s): return next((w['t0'] for w in tl['words'] if w['clip'] == c and s in w['w'].lower()), A(c))
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
def add(b, t, x, g=1., pan=0.):
    i = int(max(0, t) * SR); x = x[:max(0, N - i)]; b[i:i + len(x)] += np.stack([x * (1 - max(pan, 0)), x * (1 + min(pan, 0))], 1) * g
def band(d, lo, hi):
    n = int(d * SR); X = np.fft.rfft(R.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(X, n); return y / np.abs(y).max()
def rev(x, d=1.8, m=.35):
    ir = R.standard_normal(int(d * SR)) * np.exp(-tt(d) * 4); ir /= np.sqrt((ir ** 2).sum()); L = len(x) + len(ir); y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L); y *= np.abs(x).max() / (np.abs(y).max() + 1e-9); o = y * m; o[:len(x)] += x * (1 - m); return o
def oud(f, d=1.6):                                                             # corde pincée (Karplus-Strong), attaque de plectre
    n = int(SR / f); L = int(d * SR); b = np.convolve(R.uniform(-1, 1, n), [.3, .4, .3], 'same'); y = np.zeros(L); y[:n] = b
    for i in range(n, L, n):
        k = min(n, L - i); p = y[i - n:i]; y[i:i + k] = (.996 * (.62 * p + .38 * np.roll(p, 1)))[:k]
    return y / np.abs(y).max() * np.minimum(1, (d - tt(d)) / .2)
def dum(g=1.): t = tt(.7); return (np.sin(2 * np.pi * (62 * t + 5 * (1 - np.exp(-t * 28)))) * np.exp(-t * 7) + band(.7, 300, 2500) * np.exp(-t * 60) * .25) * g
def tek(): t = tt(.16); return band(.16, 1400, 6000) * np.exp(-t * 45)
def plouf(d=.7, lo=250, hi=2600): t = tt(d); return band(d, lo, hi) * np.exp(-t * 6) * np.minimum(1, t / .01) + np.sin(2 * np.pi * (260 * t + 380 * t * t)) * np.exp(-t * 14) * .4
t = np.arange(N) / SR; piece = ((t > A('G1') - .06) & (t < A('N2') - .12)).astype(float); piece = np.convolve(piece, np.ones(2000) / 2000, 'same'); deh = 1 - piece
eau = band(DUR, 350, 2400) * (.6 + .4 * np.sin(t * 1.3) * np.sin(t * .47 + 1)); sfx += np.stack([eau, np.roll(eau, 1100)], 1) * (deh * .10)[:, None]
gr = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > .1) * (np.sin(2 * np.pi * .9 * t) > -.2); sfx += np.stack([gr, np.roll(gr, 9000) * .6], 1) * (deh * .018)[:, None]
feu = (R.random(N) > .9997).astype(float); feu = np.convolve(feu, np.exp(-np.arange(500) / 60) * R.standard_normal(500), 'same'); sfx += np.stack([feu, feu], 1) * (piece * .35)[:, None]
# bourdon + coupure sèche quand Zeyro répond
lv = np.interp(t, [0, .2, A('G1'), A('N2') - .1, A('N3'), A('N4'), F('N4'), A('N5'), A('A1'), A('Z1') - .1, A('Z1') - .05, DUR], [0, .7, .5, .8, 1, .9, .9, .45, .8, .9, 0, 0]); bd = np.sin(2 * np.pi * 73.4 * t) * .5 + np.sin(2 * np.pi * 110 * t + np.sin(t * .4)) * .3 + np.sin(2 * np.pi * 146.8 * t) * .1 * np.sin(t * .7); mus += np.stack([bd, bd], 1) * (lv * .28)[:, None]
# oud : ré hijaz
H = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 261.63, 293.66]
def phrase(t0, L, g=.34, m=1):
    for dt, k in L: add(mus, t0 + dt, rev(oud(H[k] * m), 1.6, .3), g, -.2 + .1 * (k % 4))
phrase(.02, [(0, 4), (.18, 3), (.36, 2), (.54, 1), (.9, 0), (1.5, 2), (1.8, 1), (2.1, 0)]); phrase(A('N2') - .05, [(0, 7), (.2, 6), (.4, 5), (.6, 4), (1.2, 5), (1.4, 4), (1.6, 2), (1.8, 1), (2.4, 0)]); phrase(A('N4'), [(0, 0), (.5, 1), (1.0, 2), (1.5, 1), (2.4, 0)], .36, .5)
phrase(A('N5'), [(0, 4), (.25, 4), (.5, 5), (.75, 4), (1.0, 2), (1.25, 2), (1.5, 1), (1.75, 0)], .3); phrase(F('N6') + .1, [(0, 0), (.14, 2), (.28, 4)], .45)
for a, b in ((A('N2'), A('N3') + 1.5), (A('N5'), A('A1'))):                  # bendir
    x = a
    while x < b: add(mus, x, dum(), .5); add(mus, x + .36, tek(), .22, .3); add(mus, x + .54, tek(), .16, -.3); add(mus, x + .72, dum(.7), .4); add(mus, x + 1.08, tek(), .22, .2); x += 1.44
for c in ('G1', 'N2', 'N4', 'N5'): d = .32; add(sfx, A(c) - .3, band(d, 400, 5000) * np.linspace(0, 1, int(d * SR)) ** 3, .28)
tc = W('G1', 'cours'); add(sfx, tc - .04, rev(dum(1.3), 1.6, .4), .9); ts = W('N3', 'sabots') - .04; add(sfx, ts + .1, rev(dum(1.6), 2.2, .5), 1.0); add(sfx, ts + .1, plouf(), .6); k = tt(.08); add(sfx, ts + .1, band(.08, 700, 3500) * np.exp(-k * 70), .8)
for d in (.4, 1.2, 1.9, 2.5): add(sfx, A('N4') + d, plouf(.35, 200, 1200), .22, -.4)
st = A('A1') + .25; x = st - .34
while x > A('N5') - .1: add(sfx, x, band(.13, 500, 3800) * np.exp(-tt(.13) * 28), .24); x -= .36
for i in range(4): add(sfx, F('N6') + .02 + i * .36, band(.13, 500, 3800) * np.exp(-tt(.13) * 28), .2)
with wave.open(f'{B}/voice.wav') as f: v = np.frombuffer(f.readframes(f.getnframes()), np.int16) / 32767.
v = np.concatenate([v, np.zeros(N)])[:N]; V = np.stack([v, v], 1)
def effet(c, wet):
    i0, i1 = int(A(c) * SR), int((F(c) + .05) * SR); s = v[i0:i1].copy(); V[i0:i1] = 0; y = rev(s, 2.6, wet); n = min(len(y), N - i0); V[i0:i0 + n, 0] += y[:n]; r = np.concatenate([np.zeros(700), y])[:n]; V[i0:i0 + n, 1] += r
effet('A1', .5); effet('G1', .16)
e = np.convolve(np.abs(v), np.ones(2205) / 2205, 'same'); pa = np.convolve(np.clip(e / .04, 0, 1), np.ones(9000) / 9000, 'same').clip(0, 1); mix = V + mus * (.62 * (1 - .55 * pa))[:, None] + sfx * (.6 * (1 - .35 * pa))[:, None]
mix[-13000:] *= np.linspace(1, 0, 13000)[:, None]; mix = np.tanh(mix / np.abs(V).max() * .95) * .93
with wave.open(f'{B}/mix.wav', 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix * 32767).astype(np.int16).tobytes())
print('mix ok', DUR, 'voix rms', round(float(np.sqrt((V ** 2).mean())), 3), 'fond rms', round(float(np.sqrt(((mus * .62) ** 2).mean())), 3))
