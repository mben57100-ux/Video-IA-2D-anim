# Musique et bruitages synthétisés, calés sur les pas (0,55 s) : python3 son.py voix.mp3 baille.mp3 sortie.wav
import sys, subprocess, numpy as np, wave
R = 44100; D = 16.1; n = int(R * D); t = np.arange(n) / R; rng = np.random.default_rng(5); M = np.zeros(n); B = .55; STOP = 12.65
def bp(x, a, b): f = np.fft.rfftfreq(len(x) * 2, 1 / R) + 1e-3; return np.fft.irfft(np.fft.rfft(x, len(x) * 2) / np.sqrt((1 + (a / f) ** 4) * (1 + (f / b) ** 4)))[:len(x)]
def pose(s, at, g=1):
    i = int(at * R); m = min(len(s), n - i)
    if m > 0: M[i:i + m] += s[:m] * g
def u(d): return np.arange(int(d * R)) / R
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def corde(m, d=.9, br=.5, am=.996):      # corde pincée (Karplus-Strong)
    N = max(2, int(R / hz(m))); b = rng.uniform(-1, 1, N); b = b * br + np.roll(b, 1) * (1 - br); k = int(d * R); o = np.zeros(k)
    for i in range(0, k, N): e = min(N, k - i); o[i:i + e] = b[:e]; b = am * .5 * (b + np.roll(b, 1))
    return o * np.minimum(1, (d - np.arange(k) / R) / .05)
def gong(m, d=1.0): x = u(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * q) for r, a, q in ((1, .6, 3.5), (2.01, .28, 6), (2.9, .22, 9), (4.2, .12, 14)))
def peau(f, d=.25, cl=.3): x = u(d); return np.sin(2 * np.pi * (f * x + f * .05 * (1 - np.exp(-x * 40)))) * np.exp(-x * 16) + cl * bp(rng.standard_normal(len(x)), 1500, 6000) * np.exp(-x * 90)
def grain(d, a, b, q): x = u(d); return bp(rng.standard_normal(len(x)), a, b) * np.exp(-x * q)
def pas(): return peau(85, .12, .0) * .5 + grain(.09, 300, 2200, 45) * .5 + np.pad(grain(.05, 1500, 5000, 80) * .22, (int(.05 * R), 0))[:int(.09 * R)].sum() * 0
# pays : 6 temps chacun
for k, m in enumerate((62, 67, 69, 74, 69, 67, 62, 69, 72, 74, 69, 67)): pose(gong(m + 0, .9), k * B / 2, .20)
for k in range(6): pose(gong(43 if k % 2 == 0 else 50, 1.0), k * B, .20); pose(peau(110 if k % 2 else 75), k * B, .30)
s = 3.3
for k, m in enumerate((62, 63, 66, 67, 66, 63, 62, 66, 69, 67, 66, 63)): pose(corde(m - 0, .55, .7), s + k * B / 2, .34)
for k, (f, c, g) in enumerate(((90, .2, .6), (420, .7, .25), (420, .7, .22), (90, .2, .5), (420, .7, .2), (420, .7, .3)) * 2): pose(peau(f, .2, c), s + k * B / 2, g)
s = 6.6
for a, m in ((0, 74), (1, 75), (2, 81), (3, 79), (5, 74), (6, 70), (7, 74), (9, 81), (10, 86)): pose(corde(m, 1.2, .9, .998), s + a * B / 2, .30)
for a, g in ((0, .9), (3, .5), (3.5, .6), (5, .4)): pose(peau(62, .5, .15), s + a * B, g)
s = 9.9
for k in range(5):
    A = ((55, 62, 67, 71, 74), (55, 62, 67, 71, 74), (50, 57, 62, 66, 69))[(k // 2) % 3]; pose(corde(A[0] - 12, .5, .5), s + k * B, .42)
    for j, m in enumerate(A): pose(corde(m, .45, .8), s + k * B + B / 2 + j * .009, .15)
for k in range(20): pose(grain(.05, 4500, 9500, 60), s + k * B / 4, .16 if k % 4 else .26)
M *= np.where(t < STOP, 1, np.exp(-(t - STOP) * 7))
# pas, transitions, ambiance
for k in range(int(STOP / B) + 1): pose(peau(85, .12, .0) * .5 + grain(.12, 300, 2200, 45) * .6, k * B, .55); pose(grain(.26, 700, 3800, 9) * np.minimum(1, u(.26) / .10), k * B - .17 if k else 0, .20)   # tongs qui traînent
pose(peau(80, .14, 0) + grain(.14, 300, 2200, 35), STOP + .12, .5)
for a in (3.3, 6.6, 9.9): x = u(.34); w = bp(rng.standard_normal(len(x)), 500, 4500) * np.sin(np.pi * (x / .34)) ** 2; pose(w, a - .22, .55); pose(peau(55, .4, 0), a, .5)
for f, v, p in ((4300, 17, 0), (4750, 21, .4)): M += .014 * np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * v * t), 0, 1) ** 2 * (np.sin(2 * np.pi * (.8 * t + p)) > -.2) * np.where((t < 3.3) | (t > STOP), 1, 0)
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768; v = np.tanh(v / np.abs(v).max() * 1.2)
for a, b, at in ((0, .45, 13.5), (.86, 2.1, 13.95)): q = v[int(a * R):int(b * R)].copy(); m = 300; q[:m] *= np.linspace(0, 1, m); q[-m:] *= np.linspace(1, 0, m); pose(q, at, 1.0)
b = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-af', 'silenceremove=start_periods=1:start_threshold=-38dB', '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768; b = b[:int(1.1 * R)] / np.abs(b).max(); b[-9000:] *= np.linspace(1, 0, min(9000, len(b)))[-len(b[-9000:]):]; pose(b, 4.68, .6)
x = u(.45); pose(bp(rng.standard_normal(len(x)), 500, 2600) * np.sin(np.pi * x / .45) ** 1.5, 12.74, .16)
for j, m in enumerate((55, 62, 67, 71, 74, 79)): pose(corde(m, .8, .8), 15.28 + j * .016, .24)
M = np.tanh(M * 1.05); M[-2200:] *= np.linspace(1, 0, 2200); w = wave.open(sys.argv[3], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((M / np.abs(M).max() * .89 * 32767).astype(np.int16).tobytes()); print([round(float(np.sqrt((M[int(a * R):int((a + 1) * R)] ** 2).mean())), 3) for a in range(12)])
