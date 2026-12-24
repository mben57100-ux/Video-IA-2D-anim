# Bruitages synthétisés de la scène test : python3 son.py voix.mp3 voix2.mp3 soupir.mp3 sortie.wav
import sys, subprocess, numpy as np, wave
R = 44100; D = 11.6; n = int(R * D); t = np.arange(n) / R; rng = np.random.default_rng(3)
def bp(x, a, b):      # passe-bande doux par FFT
    f = np.fft.rfftfreq(len(x) * 2, 1 / R) + 1e-3; return np.fft.irfft(np.fft.rfft(x, len(x) * 2) / np.sqrt((1 + (a / f) ** 4) * (1 + (f / b) ** 4)))[:len(x)]
def env(a, b, m=.02): return np.clip((t - a) / m, 0, 1) * np.clip((b - t) / m, 0, 1)
def pose(o, s, at, g=1):
    i = int(at * R); m = min(len(s), n - i); o[i:i + m] += s[:m] * g
nz = lambda k: rng.standard_normal(k); M = np.zeros(n)
# nuit : grillons + eau ; tout se tait quand le monstre arrive, un seul grillon revient à la fin
calme = 1 - .85 * np.clip((t - .25) / .25, 0, 1)
for f, v, p in ((4300, 17, .0), (4750, 21, .4), (3900, 14, .9)): M += .016 * np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * v * t), 0, 1) ** 2 * (np.sin(2 * np.pi * (.8 * t + p)) > -.2) * calme
eau = bp(nz(n), 250, 900); M += .035 * eau * (.5 + .5 * np.sin(2 * np.pi * .45 * t) ** 2)
for a in (6.72, 11.04, 11.30):
    q = env(a, a + .16, .02); M += .05 * np.sin(2 * np.pi * 4300 * t) * np.clip(np.sin(2 * np.pi * 24 * t), 0, 1) * q
# craquements du toit à chaque à-coup
def craq(d, f0, f1):
    k = int(d * R); u = np.arange(k) / k; ph = np.cumsum(f0 + (f1 - f0) * u + 9 * np.sin(u * 40)) / R; x = ((ph % 1) < .08).astype(float); return (bp(x, 350, 1500) * 2.2 + bp(x, 1800, 3600)) * np.sin(np.pi * u) ** .6 + .25 * bp(nz(k), 900, 5000) * np.exp(-u * 9)
def aile(d, g):       # battement d'aile : souffle grave qui enfle puis claque
    k = int(d * R); u = np.arange(k) / k; return g * (bp(nz(k), 90, 520) * 1.5 + .5 * bp(nz(k), 500, 1800)) * np.sin(np.pi * u ** .6) ** 2
for a, d, g in ((.26, .45, .9), (.75, .3, .35), (1.26, .4, .8), (1.55, .55, 1.0)): pose(M, aile(d, g), a)
pose(M, craq(.5, 26, 58), 2.0, .35)
def choc(f, d, g):
    k = int(d * R); u = np.arange(k) / R; return g * np.sin(2 * np.pi * (f * u + 18 * (1 - np.exp(-u * 24)) / 6)) * np.exp(-u * 9)
pose(M, choc(48, .9, .55), 1.45); pose(M, choc(40, .8, .4), 2.5)
# mastication
def crunch(g):
    k = int(.07 * R); u = np.arange(k) / k; x = np.zeros(k); idx = rng.integers(0, k, 26); x[idx] = rng.standard_normal(26) * 6; return g * bp(x + .25 * nz(k), 900, 6500) * (1 - u) ** 1.5
pose(M, crunch(.6), .72); pose(M, crunch(.6), 3.10)
for a, b in ((.85, 2.3), (3.15, 4.45)):
    for x in np.arange(a, b, 2 * np.pi / 21): pose(M, crunch(rng.uniform(.18, .34)), x)
# râle : gorge qui claque, de plus en plus fort ; coupé net quand la frite arrive
f = 24 + 26 * np.clip((t - 3) / 2.2, 0, 1) + 5 * np.sin(t * 13); ph = np.cumsum(f * (1 + .15 * rng.standard_normal(n).cumsum() / 900)) / R; pu = (np.diff(np.floor(ph), prepend=0) != 0).astype(float) * rng.uniform(.6, 1.2, n)
o = np.clip((t - 3.1) / 1.8, 0, 1); rale = bp(pu, 260, 620) * 5 + bp(pu, 900, 1500) * 3.4 + bp(pu, 2300, 3300) * 1.6 + .10 * bp(nz(n), 700, 3500) * (.6 + .4 * np.sin(t * 5)); M += rale * .52 * o ** 1.3 * np.where(t < 5.5, 1, np.exp(-(t - 5.5) * 26))
su = np.clip((t - 3.0) / 2.45, 0, 1); M += (.10 * np.sin(2 * np.pi * np.cumsum(55 + 70 * su ** 2) / R) + .05 * np.sin(2 * np.pi * np.cumsum(311 + 180 * su ** 2 + 6 * np.sin(t * 31)) / R)) * su ** 2 * (t < 5.45)
for a, s_ in ((3.35, .5), (3.8, .6), (4.4, .8)): pose(M, craq(.12, 90, 160), a, s_)
# mâchoire qui se referme, clignements
pose(M, crunch(.9), 6.40); pose(M, choc(150, .12, .3), 6.40)
for a in (6.63, 6.91, 9.06, 9.33, 10.96): pose(M, choc(900, .05, .12), a)
# il gobe la frite : souffle, claquement, puis mastication qui s'arrête quand Zeyro le fixe
pose(M, aile(.28, .7), 7.02); pose(M, crunch(1.3), GOB := 7.22); pose(M, choc(110, .25, .6), GOB)
for x in np.arange(7.62, 8.8, 2 * np.pi / 17): pose(M, crunch(rng.uniform(.22, .36)), x)
def voix(f, at, g=.85, a=0, b=99):      # morceau [a, b] de la voix f, posé à l'instant at
    v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    v = v[int(a * R):int(b * R)].copy(); m = int(.01 * R); v[:m] *= np.linspace(0, 1, m); v[-m:] *= np.linspace(1, 0, m); pose(M, np.tanh(v / max(1e-6, np.abs(v).max()) * 1.2), at, g)
voix(sys.argv[1], 5.60); voix(sys.argv[2], 8.42, .9, 0, 1.25); voix(sys.argv[3], 9.74, .30); voix(sys.argv[2], 10.05, .95, 1.30)
M = np.tanh(M * 1.15); M[-int(.05 * R):] *= np.linspace(1, 0, int(.05 * R)); w = wave.open(sys.argv[4], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((M / np.abs(M).max() * .89 * 32767).astype(np.int16).tobytes()); print('pic', np.abs(M).max(), [round(float(np.sqrt((M[int(a*R):int((a+1)*R)]**2).mean())),3) for a in range(11)])
