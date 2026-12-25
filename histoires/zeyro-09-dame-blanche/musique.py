# Épisode 9. Musique originale façon anime, calée sur le montage (temps en secondes de la vidéo finale).
# python3 musique.py sons.wav bus.npy sortie.wav   (sons.wav, bus.npy : sorties de son.py)
# Il faut : fluidsynth + fluid-soundfont-gm (FluidR3, licence MIT), pip install mido
import sys, json, subprocess, tempfile, wave, numpy as np, mido
R = 44100; FIN = 85.9; SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; rng = np.random.default_rng(4)
INS = dict(bois=(115, 72), vibra=(11, 56), harpe=(46, 50), cuatro=(24, 80), piano=(0, 60), koto=(107, 40), shami=(106, 88), flute=(77, 64), trem=(44, 50), cordes=(48, 76), celli=(42, 40), pizz=(45, 80), choeur=(52, 64), cor=(60, 50), cuivre=(61, 74), gtrG=(30, 14), gtrD=(30, 114), lead=(29, 64), basse=(34, 64), hit=(55, 64), taiko=(116, 64), rhodes=(4, 58), sub=(38, 64))   # programme, panoramique
G = dict(bois=.8, vibra=.95, harpe=1., cuatro=1.05, piano=1.05, koto=1., shami=1.05, flute=1., trem=.8, cordes=.8, celli=1., pizz=.9, choeur=.75, cor=.9, cuivre=.95, gtrG=.62, gtrD=.62, lead=.72, basse=.95, hit=.75, taiko=1.1, rhodes=.9, sub=.8, bat=1.0, orch=.9)
E = {k: [] for k in [*INS, 'bat', 'orch']}
vers = lambda a: a; BRUT = 1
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
# 1. ACCROCHE
N('celli', 0, 2.55, (26, 38), 80); N('trem', .1, 2.4, (50, 51), 60); N('hit', 1.34, .4, (38, 50), 96); N('hit', 2.62, .5, (38, 50), 112); N('trem', 2.65, 2.2, (62, 63), 78); N('celli', 2.65, 2.2, (26, 38), 92); [N('taiko', 3.2 + k * .29, .2, 38, 62 + 8 * k) for k in range(6)]; N('hit', 4.95, .6, (38, 50), 122); N('cuivre', 4.95, .5, (50, 51, 57), 112); B(4.95, CR, 112, 'orch')
# 2. petit air d'anime (koto, flûte, pizzicati), le même partout, de plus en plus habillé
q0 = 7.05; bt = .5625
AIR = [(0, 74, 1), (1, 77, .5), (1.5, 76, .5), (2, 74, 1), (3, 69, 1), (4, 70, 1), (5, 74, .5), (5.5, 72, .5), (6, 70, 1), (7, 65, 1), (8, 67, 1), (9, 72, .5), (9.5, 70, .5), (10, 69, 1), (11, 67, 1), (12, 69, 1), (13, 72, .5), (13.5, 76, .5), (14, 74, 1.8)]
ACC = [(38, (57, 62, 65)), (46, (58, 62, 65)), (48, (55, 60, 64)), (45, (57, 60, 64))]
def air(a, b, inst, v, oct=0, perc=0, basse=0, acc=None, piz=0):
    k0 = int(round((a - q0) / bt)); k = k0
    while q0 + k * bt < b - .08:
        x = q0 + k * bt; q = k % 16; bas, ac = ACC[q // 4]; w = k % 4
        for m0, m, d in AIR:
            if int(m0) == q and x + (m0 - q) * bt < b - .08:
                for i, vi in inst: N(i, x + (m0 - q) * bt, d * bt * .95, m + oct, v * vi)
        if acc and w in (1, 3): N(acc, x, bt * .8, ac, v * .62)
        if piz: [N('pizz', x + h * bt, bt * .3, (bas + 12, bas + 19, bas + 24, bas + 19)[(w * 2 + int(h * 2)) % 4], v * .72) for h in (0, .5)]
        if basse and w in (0, 2): N('basse', x, bt * 1.6, bas if w == 0 else bas + 7, v * basse)
        if perc >= 1: B(x + .5 * bt, HH, 40 * perc ** .5); (w % 2 == 0) and N('bois', x, .1, 76 if w == 0 else 72, 50)
        if perc >= 2: (w == 0) and N('taiko', x, .4, 38, 84); (w == 2) and N('taiko', x + .5 * bt, .3, 45, 66)
        if perc >= 3: (w == 0 or w == 2) and B(x, KICK, 96); (w % 2 == 1) and B(x, (SN, 39), 74); B(x, HH, 58); (w == 2) and B(x + .75 * bt, KICK, 70)
        k += 1
N('koto', 7.75, .14, 69, 84); N('koto', 7.89, .4, 62, 90); q0 = 8.2; air(8.2, 11.65, [('koto', 1.), ('vibra', .75)], 90, perc=3, basse=1.0, acc='rhodes')
q0 = 11.7; air(11.7, 18.45, [('koto', 1.)], 84, perc=0); N('harpe', 11.7, 1.4, (50, 57, 62, 65), 74); N('harpe', 15.1, 1.4, (48, 55, 60), 66); N('celli', 11.7, 6.7, (38, 45), 44); N('taiko', 18.2, .4, 38, 104)
q0 = 18.55; air(18.55, 24.6, [('koto', 1.), ('flute', .72)], 88, perc=1, piz=1, basse=.9); N('choeur', 18.6, 5.9, (50, 57, 62), 54)
q0 = 24.6; air(24.6, 29.2, [('koto', 1.), ('shami', .8), ('flute', .75)], 94, perc=2, piz=1, basse=1.); N('choeur', 24.65, 4.5, (53, 58, 62), 64)
N('hit', 29.95, .6, (38, 50), 114); N('trem', 29.3, 2.8, (62, 63, 68), 76); N('celli', 29.3, 2.8, (26, 38), 86); N('hit', 32.2, .5, (38, 50), 112); N('trem', 32.35, 1.55, (74, 75), 60)
q0 = 34.0; air(34.0, 37.7, [('pizz', 1.), ('vibra', .7)], 92, perc=2, basse=.9, acc='koto'); N('trem', 37.75, 2.2, (62, 63), 62); N('celli', 37.75, 2.2, (26, 38), 70)
q0 = 40.1; air(40.1, 42.3, [('koto', 1.), ('vibra', .75)], 94, perc=3, basse=1.05, acc='rhodes')
# 3. LE VIRAGE
N('trem', 42.35, 2.3, (50, 56, 62, 68), 90); N('celli', 42.35, 2.3, (26, 38), 100); [N('taiko', 43.5 + k * .15, .2, 38, 78 + 6 * k) for k in range(8)]; N('hit', 44.70, .9, (38, 50), 126); B(44.70, (KICK, CR), 118)
for k, (m, d) in enumerate(((74, .5), (72, .5), (69, .5), (65, .5), (62, 1.2))): N('piano', 45.2 + k * .55, d, m, 66)
N('cordes', 45.2, 3.5, (50, 57, 62), 46)
# 4. L'EXTENSION : chœur, tambours, silence sur les doigts, puis tout éclate
for a, b, m, v in ((48.85, 50.0, 50, 74), (50.0, 50.9, 51, 86), (50.9, 51.75, 53, 98)):
    d = b - a; N('choeur', a, d, (m, m + 7, m + 12), v); N('cor', a, d, (m, m + 7), v); N('trem', a, d, (m + 12, m + 19), v); N('basse', a, d, m - 12, v); N('taiko', a, .5, 38, v + 8)
    for k in range(int(d / .11)): N('cordes', a + k * .11, .10, m + 12 + (0, 7, 12, 15)[k % 4], v - 6)
N('choeur', 51.8, 2.1, (62, 69, 74), 80); N('vibra', 51.8, 1.4, (86, 93), 70); [B(53.1 + k * .085, SN, 40 + 6 * k, 'orch') for k in range(10)]
N('hit', 54.02, .6, (38, 50), 124); [N('taiko', 54.10 + k * .26, .3, 38, 116) for k in range(4)]; N('choeur', 54.05, 2.1, (62, 69, 74, 81), 112); N('cuivre', 54.05, 2.1, (50, 57, 62), 104); N('trem', 54.05, 2.1, (74, 81), 104)
bt = .345; TH = [(0, 74, 1.5), (1.5, 72, .5), (2, 74, 1), (3, 77, 1), (4, 79, 1.5), (5.5, 77, .5), (6, 76, 1), (7, 72, 1), (8, 81, 1.5), (9.5, 79, .5), (10, 77, 1), (11, 76, 1), (12, 77, 1), (13, 79, 1), (14, 81, 2)]
def rock(T0, n0, n1, v=1.):
    for q, m, d in TH:
        if n0 <= q < n1: a = T0 + (q - n0) * bt; d = min(d, n1 - q); N('lead', a, d * bt, m, 112 * v); N('cordes', a, d * bt, (m, m + 12), 108 * v); N('cuivre', a, d * bt, m - 12, 106 * v)
    for q in range(n0, n1):
        c = (BB, C_, AM, DM)[q // 4 % 4]; a = T0 + (q - n0) * bt
        if q % 4 == 0: N('choeur', a, min(4, n1 - q) * bt, [m + 12 for m in c[1:]], 104 * v); B(a, CR, 116)
        for h in (0, .5): [N(g, a + h * bt, bt * .47, (c[0] - 12, c[0] - 5, c[0]), 110 * v) for g in ('gtrG', 'gtrD')]; N('basse', a + h * bt, bt * .45, c[0] - 12, 112); B(a + h * bt, RI, 84)
        B(a, KICK, 114); (q % 2) and B(a, SN, 122); (q % 4 == 2) and B(a + .75 * bt, KICK, 100)
T0 = 56.28; rock(T0, 0, 16, 1.); rock(T0 + 16 * bt, 8, 11, .9); N('hit', 62.85, .5, (38, 50), 112)
# il marche : rythme lourd et calme, basse et claquements
for k in range(12): a = 63.2 + k * .40; (k % 2 == 0) and B(a, KICK, 100); (k % 4 == 2) and B(a, (SN, 39), 84); B(a + .2, HH, 44); N('basse', a, .34, (38, 38, 41, 36)[k // 3 % 4], 98)
N('choeur', 63.2, 4.9, (50, 57, 62), 56); [N('koto', 63.3 + k * .8, .7, m, 78) for k, m in enumerate((74, 72, 69, 70, 67, 62))]
x0 = 69.24; N('hit', x0, 1.0, (38, 50), 122); B(x0, (KICK, CR), 122); [N(g, x0, 1.4, (38, 45, 50), 108) for g in ('gtrG', 'gtrD')]; N('choeur', x0, 1.5, (62, 69, 74), 100); N('cordes', x0, 1.5, (62, 69, 74, 86), 100)
# 5. SA MAISON : piano et cordes
L8 = (77.0 - 71.05) / 4; r8 = L8 / 1.86
for i, c in enumerate(((46, 53, 58, 62), (48, 55, 60, 64), (45, 52, 57, 60), (50, 57, 62, 65))):
    a = 71.05 + i * L8; [N('piano', a + k * .232 * r8, .9, c[(0, 1, 2, 3, 2, 3, 1, 2)[k]] + (12 if k > 3 else 0), 66 + 3 * i) for k in range(8)]; N('cordes', a, L8, [m + 12 for m in c[1:]], 48 + 9 * i); N('celli', a, L8, c[0] - 12, 56 + 6 * i)
for q, m, d in ((0, 77, 1.4), (1.6, 76, .3), (1.86, 79, 1.4), (3.4, 77, .3), (3.72, 76, 1.0), (4.75, 72, .8), (5.58, 74, 1.6)): N('flute', 71.05 + q * r8, d * r8, m, 82)
# 6. CHUTE
bt = .5625; q0 = 77.08; air(77.08, 83.6, [('koto', 1.), ('vibra', .75)], 92, perc=3, basse=1.05, acc='rhodes'); N('trem', 83.65, 2.0, (62, 63), 66); N('celli', 83.65, 2.0, (26, 38), 78); N('hit', 84.45, .6, (38, 50), 122); N('trem', 84.5, 1.2, (74, 75, 80), 88)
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
for a, b in ((4.84, 4.94), (51.70, 51.77), (53.90, 54.01), (68.22, 69.18)): X *= np.where((t > a) & (t < b), .06, 1)[:, None]      # silences nets
# niveau : régulier d'une scène à l'autre, puis baissé sous les voix
niv = np.interp(t, [0, 4.9, 7, 11.6, 11.8, 18.4, 24.6, 29.2, 32.2, 34, 37.7, 40, 42.4, 44.7, 45.3, 48.8, 51.6, 53, 54.1, 56.2, 56.4, 62.8, 63.2, 68.2, 69.2, 70.9, 71.1, 76.9, 77.1, 83.6, 85.9], [.09, .10, .085, .088, .085, .09, .10, .105, .085, .10, .09, .09, .11, .13, .075, .09, .12, .09, .13, .14, .125, .125, .09, .10, .14, .10, .085, .09, .09, .09, .10])
def rms(x, s): m = int(s * R); c = np.cumsum(np.r_[0, (x ** 2).mean(1)]); i = np.arange(n); a, b = np.maximum(0, i - m // 2), np.minimum(n, i + m // 2); return np.sqrt((c[b] - c[a]) / (b - a) + 1e-10)
X *= (niv / np.maximum(rms(X, 2.4), .012))[:, None]; X = np.tanh(X * 1.6) / 1.6
Q = np.load(sys.argv[2]); K = np.repeat(Q[2], 4)[:n]; K = np.pad(K, (0, n - len(K)), constant_values=99); par = K < 90; cib = .17 * 10 ** (-np.where(K < 10, 9, 13.5) / 20); g = np.where(par, np.minimum(1, cib / np.maximum(rms(X, .25), 1e-4)), 1.); q = 441; g = g[::q]; w = 10; pd = np.r_[np.ones(w), g, np.ones(w)]; g = np.array([pd[i:i + 2 * w + 1].min() for i in range(len(g))]); y = 1.; o = []
for v in g: y += (v - y) * (.4 if v < y else .06); o.append(y)
X *= np.interp(np.arange(n), np.arange(len(o)) * q, o)[:, None]
w = wave.open(sys.argv[1]); s = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; s = np.pad(s, (0, max(0, n - len(s))))[:n]; Y = s[:, None] * .97 + X; Y[-4000:] *= np.linspace(1, 0, 4000)[:, None]
def ecrit(f, y): w = wave.open(f, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(y / max(1, np.abs(y).max()), -1, 1) * 32767).astype(np.int16).tobytes())
ecrit(sys.argv[3], Y)
if len(sys.argv) > 4: ecrit(sys.argv[4], X)
v = np.repeat(Q[1], 4)[:n]; v = np.pad(v, (0, n - len(v))); r0, r1 = rms(np.stack([v, v], 1), .3), rms(X, .3)
for a in range(0, 86, 5): z = (t >= a) & (t < a + 5); p = z & par & (r0 > .05); print(a, 'musique %.3f' % np.sqrt(np.mean(X[z] ** 2)), 'écart voix/musique %.1f dB' % np.median(20 * np.log10(r0[p] / r1[p])) if p.any() else '')
