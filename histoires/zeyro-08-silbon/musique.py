# Épisode 8. Musique originale façon anime, calée sur le montage (temps en secondes de la vidéo finale).
# python3 musique.py sons.wav bus.npy sortie.wav   (sons.wav, bus.npy : sorties de son.py)
# Il faut : fluidsynth + fluid-soundfont-gm (FluidR3, licence MIT), pip install mido
import sys, subprocess, tempfile, wave, numpy as np, mido
R = 44100; FIN = 76.4; SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; rng = np.random.default_rng(4)
INS = dict(harpe=(46, 50), cuatro=(24, 80), piano=(0, 60), koto=(107, 40), shami=(106, 88), flute=(77, 64), trem=(44, 50), cordes=(48, 76), celli=(42, 40), pizz=(45, 80), choeur=(52, 64), cor=(60, 50), cuivre=(61, 74), gtrG=(30, 14), gtrD=(30, 114), lead=(29, 64), basse=(34, 64), hit=(55, 64), taiko=(116, 64), rhodes=(4, 58), sub=(38, 64))   # programme, panoramique
G = dict(harpe=1., cuatro=1.05, piano=1.05, koto=1., shami=1.05, flute=1., trem=.8, cordes=.8, celli=1., pizz=.9, choeur=.75, cor=.9, cuivre=.95, gtrG=.62, gtrD=.62, lead=.72, basse=.95, hit=.75, taiko=1.1, rhodes=.9, sub=.8, bat=1.0, orch=.9)
E = {k: [] for k in [*INS, 'bat', 'orch']}
def N(i, at, d, notes, v=90):
    for m in (notes if hasattr(notes, '__iter__') else [notes]): E[i].append((max(0, at + (0 if d < .03 else rng.uniform(-.004, .004))), d, int(m), int(np.clip(v + rng.integers(-5, 6), 1, 127))))
def B(at, notes, v=100, k='bat'): N(k, at, .12, notes, v)
KICK, SN, HH, HO, CR, RI, T1, T2, T3, RIM = 36, 38, 42, 46, 49, 51, 48, 45, 41, 37
BB, C_, AM, DM = (46, 53, 58, 62), (48, 55, 60, 64), (45, 52, 57, 60), (50, 57, 62, 65)      # la « royal road » : Si♭, Do, La m, Ré m
MEL = [(0, 69), (.75, 67), (1.5, 65), (2, 67), (2.75, 69), (3.5, 72), (4, 74), (5, 72), (5.5, 69), (6.5, 67), (7, 65), (8, 64), (8.75, 65), (9.5, 67), (10, 69), (11, 72), (12, 69), (13, 65), (13.5, 64), (14, 62)]
def pose_(a, b, bt, v=1., mel=1):
    acc = [((46, 50), (57, 62, 65), 34), ((48, 52), (55, 62, 64), 36), ((45, 52), (55, 60, 64), 33), ((50, 53), (57, 60, 65), 38)]; k = 0
    while a + k * bt < b - .05:
        x = a + k * bt; q = k % 4; bas, ac, su = acc[k // 4 % 4]
        if q in (0, 2): B(x, KICK, 104 * v)
        if q == 2: B(x + bt * .75, KICK, 78 * v)
        if q in (1, 3): B(x, (SN, 39), 88 * v)
        for h in (0, .56): B(x + h * bt, HH, (62 if h == 0 else 44) * v)
        if q in (0, 1, 3): [N('cuatro', x + bt * h, .12, m2, 58 * v) for h, m2 in ((.5, ac[0]), (.66, ac[1]), (.83, ac[2]))]
        if q == 0: N('rhodes', x, bt * 3.6, ac, 74 * v); N('basse', x, bt * 1.4, su, 100 * v)
        if q == 2: N('basse', x + bt * .56, bt * .5, su + 12, 84 * v); N('basse', x + bt, bt * .8, su + 7, 90 * v)
        k += 1
    if mel:
        for q, m in MEL:
            if a + q * bt < b - .1: N('cuatro', a + q * bt, bt * .9, m, 100 * v)
# 1. ACCROCHE
N('celli', 0, 2.25, (26, 38), 86); N('trem', .1, 2.1, (50, 51), 66); N('hit', 2.32, .5, (38, 50), 114); N('trem', 2.35, .95, (62, 63), 74); N('celli', 2.35, .95, (26, 38), 92); N('hit', 3.31, .6, (38, 50), 122); N('cuivre', 3.31, .5, (50, 51, 57), 112); B(3.31, CR, 112, 'orch')
# 2. MAMIE : harpe des llanos, mystérieuse
for k, m in enumerate((50, 57, 62, 65, 69, 65, 48, 55, 60, 64, 67, 64, 46, 53, 58, 62, 65, 62, 45, 52, 57, 61, 64)): N('harpe', 4.02 + k * .30, 1.0, m, 86 if k % 6 == 0 else 66)
N('celli', 4.0, 7.2, (38, 45), 54); N('flute', 7.1, .9, 69, 56); N('trem', 9.4, 1.6, (57, 62), 54); N('taiko', 10.97, .5, 38, 108)
def osti(a, b, pas, L, g0, g1):
    n = int((b - a) / pas)
    for k in range(n): v = g0 + (g1 - g0) * k / n; m = L[k // 16 % len(L)][k % 8]; N('pizz', a + k * pas, pas * .9, m, v); N('celli', a + k * pas, pas * .85, m - 12, v * .9)
RE = (50, 50, 57, 50, 62, 50, 57, 53); SI = (46, 46, 53, 46, 58, 46, 53, 50); DO = (48, 48, 55, 48, 60, 48, 55, 52)
# 3. LA LÉGENDE : il marche, il compte ; ça monte, puis tout se tend
osti(11.4, 17.4, .2, (RE, SI), 66, 90); N('choeur', 11.4, 3.2, (50, 57), 60); N('choeur', 14.7, 2.7, (46, 53, 58), 70); N('flute', 14.6, 1.2, 62, 62)
for k in range(8): N('taiko', 11.4 + k * .8, .4, 38, 78 + 3 * k)
osti(17.5, 22.3, .17, (SI, DO), 76, 112); N('choeur', 17.5, 2.6, (46, 53, 62), 74); N('choeur', 20.2, 2.1, (48, 55, 63), 86); N('trem', 20.9, 1.4, (68, 69), 78)
for k in range(12): N('taiko', 17.5 + k * .4, .3, 38 if k % 2 == 0 else 45, 76 + 3 * k)
N('hit', 22.42, .6, (38, 50), 118); N('trem', 22.45, 1.0, (62, 63, 68), 78)
# 4. LA MAUVAISE PORTE : pizzicati qui se moquent, suspense, puis la boucle posée
for k, m in enumerate((50, 0, 53, 57, 0, 56, 53, 0, 50, 0, 53, 57, 60, 62)):
    if m: N('pizz', 23.7 + k * .235, .2, (m, m + 12), 92)
N('celli', 27.05, 3.2, (26, 27, 38), 70); N('trem', 27.1, 3.1, (62, 63), 60); [N('taiko', 27.4 + k * .5, .3, 38, 60 + 5 * k) for k in range(6)]
pose_(30.45, 34.9, .52)
# 5. IL CASSE LE CADRE
N('trem', 35.0, 2.05, (50, 56, 62, 68), 92); N('celli', 35.0, 2.05, (26, 38), 104); N('hit', 35.76, .5, (38, 50), 118); [N('taiko', 35.8 + k * .16, .2, 38, 80 + 5 * k) for k in range(8)]; N('hit', 37.13, .9, (38, 50), 126); B(37.13, (KICK, CR), 118)
for k, (m, d) in enumerate(((74, .5), (72, .5), (69, .5), (65, 1.1))): N('piano', 38.5 + k * .5, d, m, 70)
N('cordes', 39.0, 1.9, (50, 57, 62), 46)
# 6. LA TRANSFORMATION : chœur, tambours, tout s'arrête sur l'œil
for a, b, m, v in ((40.98, 42.3, 50, 78), (42.3, 43.2, 51, 88), (43.2, 44.3, 53, 100), (44.3, 45.85, 55, 114)):
    d = b - a; N('choeur', a, d, (m, m + 7, m + 12), v); N('cor', a, d, (m, m + 7), v); N('trem', a, d, (m + 12, m + 19), v); N('basse', a, d, m - 12, v); N('taiko', a, .5, 38, v + 8)
    for k in range(int(d / .11)): N('cordes', a + k * .11, .10, m + 12 + (0, 7, 12, 15)[k % 4], v - 6)
for k in range(30): B(43.3 + k * .085, SN, 40 + 2.4 * k, 'orch')
N('hit', 45.92, .7, (38, 50), 118); N('choeur', 45.95, 1.2, (74, 81), 84)
N('hit', 47.24, .5, (38, 50), 116); N('trem', 47.26, 1.25, (62, 69, 74), 92); N('choeur', 47.26, 1.25, (62, 69, 74), 100); [B(47.9 + k * .08, (SN, SN, T1, T1, T2, T2, T3, T3)[k], 92 + 4 * k) for k in range(8)]
# 7. THÈME DU COMBAT (48.55 → 58.1), respiration pendant qu'il bâille
bt = .345; TH = [(0, 74, 1.5), (1.5, 72, .5), (2, 74, 1), (3, 77, 1), (4, 79, 1.5), (5.5, 77, .5), (6, 76, 1), (7, 72, 1), (8, 81, 1.5), (9.5, 79, .5), (10, 77, 1), (11, 76, 1), (12, 77, 1), (13, 79, 1), (14, 81, 2)]
def rock(T0, n0, n1, v=1.):
    for q, m, d in TH:
        if n0 <= q < n1: a = T0 + (q - n0) * bt; d = min(d, n1 - q); N('lead', a, d * bt, m, 112 * v); N('cordes', a, d * bt, (m, m + 12), 108 * v); N('cuivre', a, d * bt, m - 12, 106 * v)
    for q in range(n0, n1):
        c = (BB, C_, AM, DM)[q // 4 % 4]; a = T0 + (q - n0) * bt
        if q % 4 == 0: N('choeur', a, min(4, n1 - q) * bt, [m + 12 for m in c[1:]], 104 * v); B(a, CR, 116)
        for h in (0, .5): [N(g, a + h * bt, bt * .47, (c[0] - 12, c[0] - 5, c[0]), 110 * v) for g in ('gtrG', 'gtrD')]; N('basse', a + h * bt, bt * .45, c[0] - 12, 112); B(a + h * bt, RI, 84)
        B(a, KICK, 114); (q % 2) and B(a, SN, 122); (q % 4 == 2) and B(a + .75 * bt, KICK, 100)
rock(48.55, 0, 11); N('hit', 52.35, .4, (38, 50), 118); N('cuatro', 52.7, .2, (57, 62, 65), 88); N('cuatro', 53.1, .2, (57, 62, 65), 80); N('basse', 52.7, .3, 38, 96); [B(53.35 + k * .075, (SN, SN, T1, T1, T2, T2, T3, T3)[k], 90 + 4 * k) for k in range(8)]
rock(53.95, 4, 11); N('hit', 56.37, .5, (38, 50), 120); N('trem', 56.4, 1.7, (62, 63, 68), 84); N('celli', 56.4, 1.7, (26, 38), 90)
for k in range(12): N('cordes', 58.45 + k * .078, .07, 69 + k, 88 + 3 * k); B(58.45 + k * .078, SN, 50 + 5 * k, 'orch')
N('hit', 60.05, 1.3, (38, 50), 122); B(60.05, (KICK, CR), 122); [N(g, 60.05, 1.5, (38, 45, 50), 112) for g in ('gtrG', 'gtrD')]; N('choeur', 60.05, 1.5, (62, 69, 74), 104); N('cordes', 60.05, 1.5, (62, 69, 74, 86), 104); N('cuivre', 60.05, 1.3, (50, 57, 62), 108)
# 8. LE PÈRE : piano et cordes
for i, c in enumerate(((46, 53, 58, 62), (48, 55, 60, 64), (45, 52, 57, 60), (50, 57, 62, 65))):
    a = 61.8 + i * 1.86; [N('piano', a + k * .232, .9, c[(0, 1, 2, 3, 2, 3, 1, 2)[k]] + (12 if k > 3 else 0), 66 + 3 * i) for k in range(8)]; N('cordes', a, 1.86, [m + 12 for m in c[1:]], 48 + 9 * i); N('celli', a, 1.86, c[0] - 12, 56 + 6 * i)
for q, m, d in ((0, 77, 1.4), (1.6, 76, .3), (1.86, 79, 1.4), (3.4, 77, .3), (3.72, 76, 1.0), (4.75, 72, .8), (5.58, 74, 1.8)): N('flute', 61.8 + q, d, m, 82)
# 9. CHUTE : la boucle posée revient
pose_(69.30, 74.7, .52); [N('cuatro', 74.75 + k * .11, .3 if k < 2 else 1.2, m, 104) for k, m in enumerate((69, 72, 74))]; N('basse', 74.97, .7, 38, 100); N('celli', 75.2, 1.15, (26, 38), 74); N('trem', 75.2, 1.15, (62, 63), 66)
# ---- rendu piste par piste
d = tempfile.mkdtemp(); n = int(FIN * R)
def rend(k):
    if not E[k]: return np.zeros((n, 2))
    ch = 9 if k in ('bat', 'orch') else 0; pr, pan = INS.get(k, (16 if k == 'bat' else 48, 64)); ev = []
    for a, du, m, v in E[k]: ev += [(a, 1, m, v), (a + du, 0, m, 0)]
    mf = mido.MidiFile(ticks_per_beat=1000); tr = mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=1000000)); tr.append(mido.Message('program_change', channel=ch, program=pr)); tr.append(mido.Message('control_change', channel=ch, control=10, value=pan)); T = 0
    for a, on, m, v in sorted(ev, key=lambda e: (e[0], e[1])): x = round(a * 1000); tr.append(mido.Message('note_on', channel=ch, note=m, velocity=v, time=x - T)); T = x
    mf.save(f'{d}/{k}.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.5', '-o', 'synth.reverb.room-size=.55', '-o', 'synth.reverb.level=.35', '-r', str(R), '-F', f'{d}/{k}.wav', SF, f'{d}/{k}.mid'], check=True, capture_output=True)
    w = wave.open(f'{d}/{k}.wav'); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2) / 32768; o = np.zeros((n, 2)); m = min(n, len(x)); o[:m] = x[:m]; return o
from concurrent.futures import ThreadPoolExecutor
P = dict(zip(E, ThreadPoolExecutor(4).map(rend, E))); X = np.zeros((n, 2))
for k, x in P.items(): a = np.abs(x).max(1); X += x * (G[k] * .16 / (np.sqrt(np.mean(x[a > .02] ** 2)) + 1e-9) * .35 if (a > .02).any() else 0)
t = np.arange(n) / R
for a, b in ((45.87, 45.92), (46.75, 47.22), (59.40, 60.04)): X *= np.where((t > a) & (t < b), .06, 1)[:, None]      # silences nets
# niveau : régulier d'une scène à l'autre, puis baissé sous les voix
niv = np.interp(t, [0, 3.9, 4.1, 11.3, 11.5, 20, 23.5, 23.7, 34.9, 35.1, 37.2, 38.2, 40.9, 45.8, 47.2, 48.5, 48.6, 52.3, 52.5, 53.9, 54, 56.3, 56.5, 59.4, 60, 61.6, 61.8, 69.2, 69.4, 76.4], [.09, .09, .062, .062, .075, .095, .095, .075, .078, .09, .09, .05, .07, .13, .10, .11, .15, .15, .10, .11, .14, .14, .09, .12, .15, .12, .075, .085, .078, .075])
def rms(x, s): m = int(s * R); c = np.cumsum(np.r_[0, (x ** 2).mean(1)]); i = np.arange(n); a, b = np.maximum(0, i - m // 2), np.minimum(n, i + m // 2); return np.sqrt((c[b] - c[a]) / (b - a) + 1e-10)
X *= (niv / np.maximum(rms(X, 2.4), .012))[:, None]; X = np.tanh(X * 1.6) / 1.6
Q = np.load(sys.argv[2]); K = np.repeat(Q[2], 4)[:n]; K = np.pad(K, (0, n - len(K)), constant_values=99); par = K < 90; cib = .17 * 10 ** (-np.where(K < 10, 9, 15.5) / 20); g = np.where(par, np.minimum(1, cib / np.maximum(rms(X, .25), 1e-4)), 1.); q = 441; g = g[::q]; w = 10; pd = np.r_[np.ones(w), g, np.ones(w)]; g = np.array([pd[i:i + 2 * w + 1].min() for i in range(len(g))]); y = 1.; o = []
for v in g: y += (v - y) * (.4 if v < y else .06); o.append(y)
X *= np.interp(np.arange(n), np.arange(len(o)) * q, o)[:, None]
w = wave.open(sys.argv[1]); s = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; s = np.pad(s, (0, max(0, n - len(s))))[:n]; Y = s[:, None] * .97 + X; Y[-4000:] *= np.linspace(1, 0, 4000)[:, None]
def ecrit(f, y): w = wave.open(f, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(y / max(1, np.abs(y).max()), -1, 1) * 32767).astype(np.int16).tobytes())
ecrit(sys.argv[3], Y)
if len(sys.argv) > 4: ecrit(sys.argv[4], X)
v = np.repeat(Q[1], 4)[:n]; v = np.pad(v, (0, n - len(v))); r0, r1 = rms(np.stack([v, v], 1), .3), rms(X, .3)
for a in range(0, 76, 5): z = (t >= a) & (t < a + 5); p = z & par & (r0 > .05); print(a, 'musique %.3f' % np.sqrt(np.mean(X[z] ** 2)), 'écart voix/musique %.1f dB' % np.median(20 * np.log10(r0[p] / r1[p])) if p.any() else '')
