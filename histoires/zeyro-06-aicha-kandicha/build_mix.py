"""Ép.6 — ambiance d'oued (eau, grillons), oud, bendir, bruitages, mix avec la voix -> build/mix.wav"""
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
t = np.arange(N) / SR; TG = W('G2', 'elle') + .42; piece = (((t > A('G1') - .06) & (t < A('N2') - .12)) | ((t > A('G2') - .1) & (t < TG))).astype(float); piece = np.convolve(piece, np.ones(2000) / 2000, 'same'); deh = 1 - piece
eau = band(DUR, 350, 2400) * (.6 + .4 * np.sin(t * 1.3) * np.sin(t * .47 + 1)); sfx += np.stack([eau, np.roll(eau, 1100)], 1) * (deh * .10)[:, None]
gr = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > .1) * (np.sin(2 * np.pi * .9 * t) > -.2); sfx += np.stack([gr, np.roll(gr, 9000) * .6], 1) * (deh * .018)[:, None]
feu = (R.random(N) > .9997).astype(float); feu = np.convolve(feu, np.exp(-np.arange(500) / 60) * R.standard_normal(500), 'same'); sfx += np.stack([feu, feu], 1) * (piece * .35)[:, None]
# bourdon + coupure sèche quand Zeyro répond
lv = np.interp(t, [0, .2, A('G1'), A('N2') - .1, A('N3'), A('N4'), F('N4'), A('N5'), A('A1'), A('Z1') - .1, A('Z1') - .05, A('N7'), A('VENUE'), F('VENUE') - .1, F('VENUE'), A('A3'), A('N8'), A('A4'), A('Z5') - .3, A('Z5') - .25, A('N10'), A('G2'), TG, DUR], [0, .7, .5, .8, 1, .9, .9, .45, .8, .9, 0, 0, .9, 1, 0, 0, .4, 1.2, 0, 0, .4, .6, 0, 0]); bd = np.sin(2 * np.pi * 73.4 * t) * .5 + np.sin(2 * np.pi * 110 * t + np.sin(t * .4)) * .3 + np.sin(2 * np.pi * 146.8 * t) * .1 * np.sin(t * .7); mus += np.stack([bd, bd], 1) * (lv * .28)[:, None]
# oud : ré hijaz
H = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 261.63, 293.66]
def phrase(t0, L, g=.34, m=1):
    for dt, k in L: add(mus, t0 + dt, rev(oud(H[k] * m), 1.6, .3), g, -.2 + .1 * (k % 4))
phrase(.02, [(0, 4), (.18, 3), (.36, 2), (.54, 1), (.9, 0), (1.5, 2), (1.8, 1), (2.1, 0)]); phrase(A('N2') - .05, [(0, 7), (.2, 6), (.4, 5), (.6, 4), (1.2, 5), (1.4, 4), (1.6, 2), (1.8, 1), (2.4, 0)]); phrase(A('N4'), [(0, 0), (.5, 1), (1.0, 2), (1.5, 1), (2.4, 0)], .36, .5)
phrase(A('N5'), [(0, 4), (.25, 4), (.5, 5), (.75, 4), (1.0, 2), (1.25, 2), (1.5, 1), (1.75, 0)], .3); phrase(F('N6') + .02, [(0, 0), (.1, 2)], .4)
VE, FT, FE = A('VENUE'), A('FIGHT'), F('FIGHT'); IMP = [FT + 1.75, FT + 3.15, FT + 4.55]; PL = IMP[2] + 1.05 + .3 * .75 * 0
def pas(x0, x1, p, g=.5):                                                     # sabots sur l'eau : clac + éclaboussure
    x = x0
    while x < x1: add(sfx, x, tek()[:int(.1 * SR)], g, .3 * (-1) ** int(x / p)); add(sfx, x, plouf(.3, 300, 3000), g * .7); x += p
def whoosh(x, d=.25, g=.5): e_ = np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 2; add(sfx, x, band(d, 500, 4500) * e_, g)
def coup(x, g=1.): k_ = tt(.45); add(sfx, x, (np.sin(2 * np.pi * (55 * k_ + 9 * (1 - np.exp(-k_ * 30)))) * np.exp(-k_ * 11) + band(.45, 200, 3500) * np.exp(-k_ * 38) * .9), g); add(sfx, x, band(.06, 1500, 9000) * np.exp(-tt(.06) * 60), g * .7)
def cri(x, d=1.4, g=.5): k_ = tt(d); y = np.tanh(3 * (np.sin(2 * np.pi * (70 * k_ + 3 * np.sin(k_ * 40))) + .6 * band(d, 100, 900))) * np.minimum(1, k_ / .1) * np.exp(-k_ * 1.6); add(sfx, x, rev(y, 2., .4), g)
pas(A('N7'), VE, .55, .22); pas(VE, VE + .62, .155, .55); coup(VE + .66, .7); whoosh(VE - .1, .5, .5); whoosh(W('Z3', "c'est") + .08, .2, .3); coup(A('A3'), .7); add(sfx, A('N8') + .1, rev(band(1.5, 60, 240) * np.linspace(0, 1, int(1.5 * SR)) ** 2, 1.5, .4), .7); cri(A('A4') - .05, 2.0, .6); coup(A('A4'), 1.0)
for c in (-.2, .18): add(sfx, A('Z5') + c, band(.05, 900, 5000) * np.exp(-tt(.05) * 80), .55)                       # nuque
whoosh(FT + .75, .3, .7); [whoosh(i - .24, .24, .5) for i in IMP]; [coup(i, g) for i, g in zip(IMP, (1.1, 1.1, 1.5))]; whoosh(IMP[2] + .1, .9, .35)
big = tt(1.8); add(sfx, PL, rev(band(1.8, 120, 5200) * np.exp(-big * 3) * np.minimum(1, big / .015), 1.8, .35), 1.5); add(sfx, PL, dum(1.6), .9)
for i in range(16): add(sfx, PL + .55 + R.random() * 1.2, plouf(.25, 500, 3500), .12, R.random() - .5)
for d in (.4, 1.1, 1.8, 2.6, 3.3): add(sfx, A('Z6') + d, plouf(.22, 200, 900), .2, -.4)
x = FT + .02; bt_ = .36                                                      # percussions du combat : bendir + qraqeb + riff d'oud
n_ = 0
while x < IMP[2] - .1:
    add(mus, x, dum(1.2 if n_ % 4 in (0, 3) else .6), .75); add(mus, x + bt_ / 2, tek(), .3, .4); [add(mus, x + bt_ * q / 3, tek()[:3000], .16, -.5) for q in range(3)]; add(mus, x, rev(oud(H[[0, 0, 2, 1, 3, 2, 1, 0][n_ % 8]] * (1 if n_ % 16 < 8 else 1.0), .6), 1., .2), .34); x += bt_; n_ += 1
add(mus, FT, rev(dum(2), 2, .4), 1.); phrase(FE - 1.3, [(0, 4), (.15, 5), (.3, 4), (.6, 0)], .4); phrase(A('N10'), [(0, 4), (.3, 3), (.6, 2), (.9, 1), (1.4, 0)], .3)
pas(TG, A('N11') - .1, .15, .5); sl = W('N11', 'quatre'); coup(sl, .9)
x = TG
while x < DUR - .3: add(mus, x, dum(), .5); add(mus, x + .36, tek(), .22, .3); add(mus, x + .54, tek(), .16, -.3); add(mus, x + .72, dum(.7), .4); add(mus, x + 1.08, tek(), .22, .2); x += 1.44
phrase(A('N11'), [(0, 0), (.18, 2), (.36, 3), (.54, 4), (.9, 5), (1.08, 4), (1.44, 7), (1.8, 5), (2.16, 4), (2.52, 2), (2.88, 1), (3.24, 0)], .32)
for a, b in ((A('N2'), A('N3') + 1.5), (A('N5'), A('A1'))):                  # bendir
    x = a
    while x < b: add(mus, x, dum(), .5); add(mus, x + .36, tek(), .22, .3); add(mus, x + .54, tek(), .16, -.3); add(mus, x + .72, dum(.7), .4); add(mus, x + 1.08, tek(), .22, .2); x += 1.44
for c in ('G1', 'N2', 'N4', 'N5'): d = .32; add(sfx, A(c) - .3, band(d, 400, 5000) * np.linspace(0, 1, int(d * SR)) ** 3, .28)
tc = W('G1', 'cours'); add(sfx, tc + .52, rev(dum(1.0), 1.6, .4), .5); ts = W('N3', 'sabots') - .04; add(sfx, ts + .1, rev(dum(1.6), 2.2, .5), 1.0); add(sfx, ts + .1, plouf(), .6); k = tt(.08); add(sfx, ts + .1, band(.08, 700, 3500) * np.exp(-k * 70), .8)
for d in (.4, 1.2, 1.9, 2.5): add(sfx, A('N4') + d, plouf(.35, 200, 1200), .22, -.4)
st = A('A1') + .25; x = st - .34
while x > A('N5') - .1: add(sfx, x, band(.13, 500, 3800) * np.exp(-tt(.13) * 28), .24); x -= .36
for i in range(12): add(sfx, A('N11') - .3 + i * .356 - 0 * F('N6'), band(.13, 500, 3800) * np.exp(-tt(.13) * 28), .2)
with wave.open(f'{B}/voice.wav') as f: v = np.frombuffer(f.readframes(f.getnframes()), np.int16) / 32767.
v = np.concatenate([v, np.zeros(N)])[:N]; V = np.stack([v, v], 1)
def effet(c, wet):
    i0, i1 = int(A(c) * SR), int((F(c) + .05) * SR); s = v[i0:i1].copy(); V[i0:i1] = 0; y = rev(s, 2.6, wet); n = min(len(y), N - i0); V[i0:i0 + n, 0] += y[:n]; r = np.concatenate([np.zeros(700), y])[:n]; V[i0:i0 + n, 1] += r
effet('A1', .5); effet('G1', .06); effet('G2', .06); effet('A2', .15)
for c, g_ in (('A3', .45), ('A4', .9)):                                       # voix de monstre : doublée une octave plus bas + saturation
    i0, i1 = int(A(c) * SR), int((F(c) + .04) * SR); s = V[i0:i1, 0].copy(); n = len(s); bas = np.zeros(n); w_ = 2048; h_ = 512; win = np.hanning(w_)
    for p in range(0, n - w_, h_): sg = s[p:p + w_]; bas[p:p + w_] += np.interp(np.arange(w_) * .62, np.arange(w_), sg) * win * .5
    y = rev(np.tanh((s + bas * g_ * 1.6) * 1.8) * .75, 2., .25); m = min(len(y), N - i0); V[i0:i1] = 0; V[i0:i0 + m] += y[:m, None]
V *= .095 / np.sqrt((V[np.abs(V).max(1) > .01] ** 2).mean()) * 1.35; V = np.tanh(V * 1.15) / 1.15                 # voix au premier plan
e = np.convolve(np.abs(v), np.ones(2205) / 2205, 'same'); pa = np.convolve(np.clip(e / .04, 0, 1), np.ones(9000) / 9000, 'same').clip(0, 1); mix = V + mus * (.62 * (1 - .55 * pa))[:, None] + sfx * (.6 * (1 - .35 * pa))[:, None]
mix[-13000:] *= np.linspace(1, 0, 13000)[:, None]; mix = np.tanh(mix * 1.25) * .93
with wave.open(f'{B}/mix.wav', 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix * 32767).astype(np.int16).tobytes())
print('mix ok', DUR, 'voix rms', round(float(np.sqrt((V ** 2).mean())), 3), 'fond rms', round(float(np.sqrt(((mus * .62) ** 2).mean())), 3))
