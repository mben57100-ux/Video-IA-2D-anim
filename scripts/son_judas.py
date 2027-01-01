"""Mixage du plan du judas. Usage : python son_judas.py porte.wav tel.wav mix.wav bouche.json duree"""
import json, sys, wave
import numpy as np
porte, tel, mix, env_out, DUR = *sys.argv[1:5], float(sys.argv[5])
SR, FPS = 44100, 12; n = int(DUR * SR); rng = np.random.default_rng(2)
def load(p, pitch=1.0):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    m = int(len(a) * SR / w.getframerate() / pitch); return np.interp(np.linspace(0, len(a) - 1, m), np.arange(len(a)), a)
def band(a, lo, hi):
    F = np.fft.rfft(a); f = np.fft.rfftfreq(len(a), 1 / SR)
    return np.fft.irfft(F / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6), len(a))
def put(dst, a, t, g=1): i = int(t * SR); a = a[:max(0, len(dst) - i)]; dst[i:i + len(a)] += a * g
norm = lambda a: a / np.abs(a).max()
room = np.zeros(n); dry = np.zeros(n); tt = np.arange(n) / SR
for k in (.12, .42, .72):                                                            # toc toc toc
    u = np.arange(int(.25 * SR)) / SR
    put(room, np.sin(2 * np.pi * (95 * u + 3 * (1 - np.exp(-u * 40)))) * np.exp(-u * 26) + .35 * band(rng.normal(0, 1, len(u)), 200, 1800) * np.exp(-u * 70), k, .8)
v = norm(load(porte, .93)); voice = np.zeros(n); put(voice, v, 1.25); room += .62 * band(voice, 90, 2600) + .16 * band(voice, 90, 900)
ir = rng.normal(0, 1, int(.9 * SR)) * np.exp(-np.arange(int(.9 * SR)) / SR * 6); N = n + len(ir)
wet = np.fft.irfft(np.fft.rfft(room, N) * np.fft.rfft(ir, N), N)[:n]; room += .22 * wet / max(1e-9, np.abs(wet).max())
ph = np.zeros(n); put(ph, norm(load(tel)), 4.15); dry += .6 * np.tanh(2.2 * band(ph, 380, 3300)) * .8
for k in range(9): put(dry, band(rng.normal(0, 1, 900), 700, 5000) * np.exp(-np.arange(900) / 130), 4.75 + k * .15 + rng.uniform(-.03, .03), .16)   # nuque
drone = .07 * np.sin(2 * np.pi * 46 * tt) + .05 * np.sin(2 * np.pi * 49.1 * tt) + .03 * band(rng.normal(0, 1, n), 60, 260)
rise = np.clip((tt - 4.3) / 2.2, 0, 1) ** 2 * (tt < 6.55); dry += drone * (1 + 1.5 * rise) * ((tt < 6.55) | (tt > 6.9))
dry += .10 * rise * np.sin(2 * np.pi * np.cumsum(220 + 420 * rise) / SR) * (1 + .5 * np.sin(2 * np.pi * 13 * tt))
u = np.arange(int(1.6 * SR)) / SR                                                     # choc
put(dry, np.exp(-u * 2.8) * (np.sin(2 * np.pi * 42 * u) + .5 * sum(np.sin(2 * np.pi * f * u) for f in (611, 652, 923, 987)) / 2 + .25 * rng.normal(0, 1, len(u)) * np.exp(-u * 8)), 6.9, .8)
for k in np.arange(7.9, DUR, .8):
    u = np.arange(int(.3 * SR)) / SR
    for d, gk in ((0, .5), (.17, .32)): put(dry, np.sin(2 * np.pi * 52 * u) * np.exp(-u * 16), k + d, gk)   # coeur
m = np.tanh(1.15 * (room + dry)); m *= .89 / np.abs(m).max(); m[-2000:] *= np.linspace(1, 0, 2000)
w = wave.open(mix, 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype(np.int16).tobytes()); w.close()
hop = SR // FPS; e = np.array([np.sqrt(np.mean(voice[i * hop:(i + 1) * hop] ** 2)) for i in range(int(DUR * FPS))])
json.dump([round(float(x), 3) for x in np.clip(e / np.percentile(e[e > .01], 90), 0, 1)], open(env_out, 'w'))
