# Hadj 01. Musique originale façon anime, calée sur le montage (temps en secondes de la vidéo finale).
# python3 musique.py sons.wav bus.npy sortie.wav   (sons.wav, bus.npy : sorties de son.py)
# Il faut : fluidsynth + fluid-soundfont-gm (FluidR3, licence MIT), pip install mido
from montage import vers as VERS, FIN
import sys, json, subprocess, tempfile, wave, numpy as np, mido
R = 44100; SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; rng = np.random.default_rng(4)
INS = dict(bois=(115, 72), vibra=(11, 56), harpe=(46, 50), cuatro=(24, 80), piano=(0, 60), koto=(107, 40), shami=(106, 88), flute=(77, 64), trem=(44, 50), cordes=(48, 76), celli=(42, 40), pizz=(45, 80), choeur=(52, 64), cor=(60, 50), cuivre=(61, 74), gtrG=(30, 14), gtrD=(30, 114), lead=(29, 64), basse=(34, 64), hit=(55, 64), taiko=(116, 64), rhodes=(4, 58), sub=(38, 64), zorna=(111, 70), qanun=(15, 52))   # programme, panoramique
G = dict(bois=.8, vibra=.95, harpe=1., cuatro=1.05, piano=1.05, koto=1., shami=1.05, flute=1., trem=.8, cordes=.8, celli=1., pizz=.9, choeur=.75, cor=.9, cuivre=.95, gtrG=.62, gtrD=.62, lead=.72, basse=.95, hit=.75, taiko=1.1, rhodes=.9, sub=.8, zorna=.8, qanun=1.1, bat=1.0, orch=.9)
E = {k: [] for k in [*INS, 'bat', 'orch']}
vers = VERS; BRUT = 0
def N(i, at, d, notes, v=90):
    if not BRUT: d = min(max(d, vers(at + d) - vers(at)), d * 1.8); at = vers(at)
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
# mode hijaz (ré mi♭ fa# sol la si♭ do) ; la danse bat à .46 s
bt = .46
AIR = [(0, 74, .5), (.5, 75, .5), (1, 78, 1), (2, 79, .5), (2.5, 78, .5), (3, 75, 1), (4, 78, .5), (4.5, 79, .5), (5, 81, 1), (6, 82, .5), (6.5, 81, .5), (7, 79, 1), (8, 81, .5), (8.5, 82, .5), (9, 84, .5), (9.5, 82, .5), (10, 81, .5), (10.5, 79, .5), (11, 78, 1), (12, 79, .5), (12.5, 78, .5), (13, 75, .5), (13.5, 78, .5), (14, 74, 1.8)]
def fete(a, b, inst, v=92, oct=0, basse=1, perc=1, z=0):
    k = z; a0 = a - z * bt
    while a0 + k * bt < b - .05:
        x = a0 + k * bt; q = k % 16; f = (38, 38, 43, 38)[q // 4]
        for m0, m, d in AIR:
            if int(m0) == q and x + (m0 - q) * bt < b - .08:
                for i, g in inst: N(i, x + (m0 - q) * bt, d * bt * .92, m + oct, v * g)
        if basse: N('basse', x, bt * .8, f if k % 2 == 0 else f + 7, 92 * basse); N('cuatro', x + bt / 2, .14, (f + 24, f + 28, f + 31), 54)
        if perc: B(x, KICK, 92 * perc) if k % 2 == 0 else B(x, 39, 70 * perc); B(x + bt / 2, 54, 52 * perc)
        k += 1
INSf = [('qanun', 1.), ('zorna', .62)]
fete(0, 6.02, INSf)
N('trem', 6.04, .65, (62, 63, 68), 92); N('hit', 6.04, .6, (38, 50), 120); N('celli', 6.04, .65, (26, 38), 90)
N('celli', 6.7, 5.4, (38, 45), 56)
for i, (q, m) in enumerate(((0, 62), (.5, 63), (1, 66), (1.75, 67), (2.5, 66), (3, 63), (3.5, 62), (4.5, 57), (5.5, 58), (6, 62), (6.5, 63), (7, 62), (8, 66), (8.5, 67), (9, 69), (10, 67))): N('cuatro', 6.8 + q * .52, .9, m, 88)
N('flute', 12.3, 1.2, 74, 66); fete(13.9, 17.6, [('cuatro', .9)], 74, -12, .8, .5)
fete(17.62, 27.14, INSf, 96, 0, 1, 1, 0)
N('piano', 27.6, 1.5, 38, 70); [N('piano', 28.0 + k * .36, .8, m, 56) for k, m in enumerate((87, 86, 81, 80))]; N('trem', 28.4, 1.0, (62, 63), 60); N('hit', 29.47, .9, (26, 38, 50), 126); B(29.47, (KICK, CR), 116); N('choeur', 29.5, 1.7, (50, 51, 57), 84); N('celli', 29.5, 1.7, (26, 33), 88)
N('trem', 31.2, 3.45, (62, 63, 69), 70); N('celli', 31.2, 3.45, (26, 27), 76); [N('hit', a, .3, (38, 50), 104) for a in (31.75, 32.25, 32.7)]; [N('zorna', 33.3 + k * .33, .3, m, 40) for k, m in enumerate((74, 75, 78, 75))]; N('hit', 34.7, 1.0, (26, 38, 50), 127); N('trem', 34.7, 1.1, (74, 75, 80, 81), 112); N('cuivre', 34.7, .9, (50, 51, 56), 112); B(34.7, (KICK, CR), 122)
[(N('pizz', a, .2, m, 98)) for a, m in ((36.05, 62), (36.4, 57), (36.75, 58), (37.1, 54), (37.45, 57), (37.8, 50), (38.15, 57))]
# le combat : guitares, zorna et percussions, thème en ré hijaz
DH, EB, GM, CMI = (50, 57, 62, 66), (51, 58, 63, 67), (43, 55, 58, 62), (48, 55, 60, 63); br_ = .345
TH = [(0, 74, 1), (1, 75, .5), (1.5, 78, .5), (2, 79, 1), (3, 78, .5), (3.5, 75, .5), (4, 79, 1), (5, 81, .5), (5.5, 82, .5), (6, 81, 1), (7, 79, 1), (8, 82, 1), (9, 81, .5), (9.5, 79, .5), (10, 78, 1), (11, 79, .5), (11.5, 81, .5), (12, 78, 1), (13, 75, 1), (14, 74, 1.8)]
def rock(T0, n0, n1, v=1., lead=1):
    for q, m, d in TH:
        for c in range(n0 // 16, n1 // 16 + 1):
            p = q + 16 * c
            if n0 <= p < n1 and lead: a = T0 + (p - n0) * br_; d2 = min(d, n1 - p); N('zorna', a, d2 * br_, m, 100 * v); N('lead', a, d2 * br_, m, 100 * v); N('cordes', a, d2 * br_, (m, m + 12), 98 * v)
    for q in range(n0, n1):
        c = (DH, EB, GM, DH)[q // 4 % 4]; a = T0 + (q - n0) * br_
        if q % 4 == 0: N('choeur', a, min(4, n1 - q) * br_, [m + 12 for m in c[1:]], 92 * v); B(a, CR, 108)
        for h in (0, .5): [N(g, a + h * br_, br_ * .47, (c[0] - 12, c[0] - 5, c[0]), 106 * v) for g in ('gtrG', 'gtrD')]; N('basse', a + h * br_, br_ * .45, c[0] - 12, 110); B(a + h * br_, 54, 74)
        B(a, KICK, 112); (q % 2) and B(a, SN, 116); (q % 4 == 2) and B(a + .75 * br_, KICK, 100); (q % 4 == 3) and [B(a + h * br_, T1, 80) for h in (.5, .75)]
N('trem', 38.6, 1.5, (62, 63, 69), 96); [(N('celli', 38.62 + k * .172, .15, (38, 38, 39, 38, 42, 38, 43, 42)[k % 8], 104), B(38.62 + k * .172, KICK if k % 2 == 0 else 39, 92)) for k in range(9)]
N('choeur', 40.15, 1.4, (50, 57, 62), 84); N('vibra', 40.2, 1.2, (86, 87), 60)
N('shami', 41.65, .2, 62, 100); N('koto', 41.95, .8, (62, 69, 74), 104); N('flute', 42.1, .9, 81, 84); N('taiko', 41.95, .6, 38, 118); [N('taiko', 42.5 + .12 * k, .2, 38, 70 + 9 * k) for k in range(5)]; rock(43.12, 0, 9, 1.)
N('trem', 46.2, 1.7, (62, 63), 86); N('celli', 46.2, 1.8, (26, 27), 96); [N('taiko', a, .5, 38, 96) for a in (46.5, 47.1, 47.6)]
N('hit', 48.12, 1.2, (26, 38, 50), 127); B(48.12, (KICK, CR), 124); N('choeur', 48.15, 1.95, (50, 57, 62, 63), 108); N('cor', 48.15, 1.95, (38, 45), 104); N('sub', 48.15, 1.9, 26, 110)
rock(50.2, 0, 8, 1.)
for a, b, m, v in ((52.92, 53.5, 38, 92), (53.5, 54.05, 39, 102), (54.05, 54.7, 42, 114)): N('cor', a, b - a, (m, m + 7, m + 12), v); N('choeur', a, b - a, (m + 12, m + 19), v); N('basse', a, b - a, m - 12, v); N('taiko', a, .5, 38, v + 8); N('hit', a, .4, (38, 50), v)
N('trem', 54.7, .6, (62, 63, 69), 104); N('hit', 55.32, 1., (26, 38, 50), 127); B(55.32, (KICK, CR), 122); [N('piano', 55.9 + k * .36, .7, m, 62) for k, m in enumerate((81, 79, 78, 75, 74))]; N('celli', 57.6, 1.4, (26, 38), 78); [N('taiko', 58.65 + k * .1, .2, 38, 60 + 8 * k) for k in range(5)]; N('trem', 58.4, 1.5, (62, 69, 74), 96); N('hit', 59.1, .6, (38, 50), 120)
rock(59.93, 0, 6, 1.); N('hit', 60.40, .4, (26, 38, 50), 122)
[(N('pizz', 62.15 + k * .33, .2, m, 96)) for k, m in enumerate((62, 57, 58, 54, 57, 50, 57))]
rock(64.42, 8, 12, 1.); N('hit', 65.14, .4, (26, 38, 50), 122)
for i, (a, b, m) in enumerate(((65.9, 66.5, 50), (66.5, 67.1, 51), (67.1, 67.7, 54), (67.7, 68.3, 57))):
    d = b - a; N('choeur', a, d, (m, m + 7, m + 12), 102 + 5 * i); N('cor', a, d, (m, m + 7), 102); N('cuivre', a, d, (m, m + 7, m + 12), 96 + 5 * i); N('trem', a, d, (m + 12, m + 19), 104); N('basse', a, d, m - 12, 108); N('taiko', a, .5, 38, 118); B(a, (KICK, CR), 112)
    for k in range(int(d / .10)): N('cordes', a + k * .10, .09, m + 12 + (0, 4, 7, 12)[k % 4], 100); (i > 1) and B(a + k * .10, SN, 60 + 4 * k, 'orch')
N('hit', 68.32, .7, (26, 38, 50), 110); N('choeur', 68.35, 1.3, (62, 69, 74), 92); N('flute', 68.4, 1.2, 86, 70); [B(69.0 + k * .08, SN, 56 + 6 * k, 'orch') for k in range(9)]
rock(69.82, 0, 7, 1.); N('choeur', 72.2, .5, (74, 81, 86), 116); N('trem', 72.2, .5, (74, 75, 81), 110)
N('hit', 73.46, 1.0, (26, 38, 50), 126); B(73.46, (KICK, CR), 122); rock(73.46, 0, 4, 1.); N('choeur', 74.8, 1.1, (50, 57, 62, 66), 92); N('cor', 74.8, 1.1, (50, 57), 86); N('vibra', 75.45, 1.2, (86, 93), 70)
N('celli', 76.0, 7.4, (38, 45), 50); fete(76.05, 83.1, [('cuatro', 1.), ('flute', .72)], 84, -12, .8, .5)
N('trem', 83.1, 2.4, (62, 63), 62); N('celli', 83.9, 4.4, (26, 27), 70); [N('piano', 84.0 + k * .4, .7, m, 60) for k, m in enumerate((86, 87, 81, 80))]; [N('pizz', 85.5 + k * .42, .2, m, 84) for k, m in enumerate((62, 57, 58, 54, 57, 50))]; N('hit', 88.36, .14, (26, 38, 50), 122)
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
for a, b in ((27.14, 27.58), (34.62, 34.69), (48.06, 48.11), (55.26, 55.31), (72.68, 72.74), (72.96, 73.44), (88.47, 88.5)): a, b = vers(a), vers(a) + b - a; X *= np.where((t > a) & (t < b), .06, 1)[:, None]      # silences nets
# niveau : régulier d'une scène à l'autre, puis baissé sous les voix
NIV = [(0, .11), (5.9, .11), (6.1, .10), (6.8, .075), (13.5, .08), (17.6, .11), (27.1, .11), (27.6, .06), (29.4, .08), (29.6, .11), (33, .09), (34.6, .10), (34.7, .15), (35.8, .10), (36, .08), (38.5, .09), (38.8, .125), (41.6, .12), (43.1, .14), (46.1, .14), (46.4, .09), (48, .12), (48.2, .14), (52.9, .14), (55.3, .14), (55.9, .08), (57.7, .09), (59.9, .14), (62, .12), (62.2, .08), (64.3, .09), (64.5, .14), (68.2, .14), (68.5, .11), (70, .13), (72.6, .14), (73.5, .14), (75.1, .11), (76.1, .085), (83, .09), (84, .07), (88.5, .09)]
niv = np.interp(t, [vers(a) for a, _ in NIV], [b for _, b in NIV])
def rms(x, s): m = int(s * R); c = np.cumsum(np.r_[0, (x ** 2).mean(1)]); i = np.arange(n); a, b = np.maximum(0, i - m // 2), np.minimum(n, i + m // 2); return np.sqrt((c[b] - c[a]) / (b - a) + 1e-10)
X *= (niv / np.maximum(rms(X, 2.4), .012))[:, None]; X = np.tanh(X * 1.6) / 1.6
Q = np.load(sys.argv[2]); K = np.repeat(Q[2], 4)[:n]; K = np.pad(K, (0, n - len(K)), constant_values=99); par = K < 90; cib = .17 * 10 ** (-np.where(K < 10, 12, 17) / 20); g = np.where(par, np.minimum(1, cib / np.maximum(rms(X, .25), 1e-4)), 1.); q = 441; g = g[::q]; w = 10; pd = np.r_[np.ones(w), g, np.ones(w)]; g = np.array([pd[i:i + 2 * w + 1].min() for i in range(len(g))]); y = 1.; o = []
for v in g: y += (v - y) * (.4 if v < y else .06); o.append(y)
X *= np.interp(np.arange(n), np.arange(len(o)) * q, o)[:, None]
w = wave.open(sys.argv[1]); s = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; s = np.pad(s, (0, max(0, n - len(s))))[:n]; Y = s[:, None] * .97 + X; Y[-4000:] *= np.linspace(1, 0, 4000)[:, None]
def ecrit(f, y): w = wave.open(f, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(y / max(1, np.abs(y).max()), -1, 1) * 32767).astype(np.int16).tobytes())
ecrit(sys.argv[3], Y)
if len(sys.argv) > 4: ecrit(sys.argv[4], X)
v = np.repeat(Q[1], 4)[:n]; v = np.pad(v, (0, n - len(v))); r0, r1 = rms(np.stack([v, v], 1), .3), rms(X, .3)
for a in range(0, int(FIN), 5): z = (t >= a) & (t < a + 5); p = z & par & (r0 > .05); print(a, 'musique %.3f' % np.sqrt(np.mean(X[z] ** 2)), 'écart voix/musique %.1f dB' % np.median(20 * np.log10(r0[p] / r1[p])) if p.any() else '')
