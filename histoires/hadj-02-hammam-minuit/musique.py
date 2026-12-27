# Hadj 02. Musique originale façon anime, calée sur le montage (temps en secondes de la vidéo finale).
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
AIR = [(0, 74, .75), (.75, 78, .25), (1, 79, .5), (1.5, 78, .5), (2, 75, .5), (2.5, 74, .5), (3, 70, 1), (4, 69, .5), (4.5, 70, .5), (5, 74, .5), (5.5, 75, .5), (6, 78, 1), (7, 75, 1), (8, 79, .75), (8.75, 81, .25), (9, 82, .5), (9.5, 81, .5), (10, 79, .5), (10.5, 78, .5), (11, 75, 1), (12, 78, .5), (12.5, 75, .5), (13, 74, .5), (13.5, 73, .5), (14, 74, 1.8)]
MARCHE = [('pizz', 1.), ('cuatro', .9)]
fete(0, 5.15, [('qanun', 1.), ('pizz', .8)], 92, 0, 1, .9)
N('celli', 5.2, 4.0, (38, 45), 60); [N('flute', 5.3 + q * .46, .8, m, 74) for q, m in ((0, 74), (1.5, 75), (2.5, 78), (4, 75), (5.5, 74))]; [N('harpe', 7.42 + k * .11, 1.2, m, 72) for k, m in enumerate((50, 57, 62, 66, 69, 74, 78, 81))]
fete(9.32, 13.2, MARCHE, 92, -12, .9, .7)
N('hit', 13.27, .3, (38, 50), 90); N('trem', 13.27, 1.85, (62, 63, 68), 84); N('celli', 13.27, 1.85, (26, 27), 84); [N('piano', 13.5 + k * .36, .6, m, 62) for k, m in enumerate((87, 86, 81, 80))]; N('hit', 14.12, .5, (26, 38, 50), 116)
[N('pizz', 15.18 + k * .30, .2, m, 98) for k, m in enumerate((62, 57, 58, 54, 57, 50, 57))]; fete(17.32, 19.4, MARCHE, 88, -12, .8, .5)
N('trem', 19.5, 1.2, (62, 63, 69), 92); N('hit', 20.75, 1.0, (26, 38, 50), 127); N('trem', 20.75, 1.0, (74, 75, 80, 81), 112); N('cuivre', 20.75, .9, (50, 51, 56), 112); B(20.75, (KICK, CR), 122); [N('pizz', 21.95 + k * .32, .2, m, 98) for k, m in enumerate((62, 57, 58, 54, 57, 50, 57))]
N('choeur', 24.15, 3.7, (50, 51, 57), 92); N('celli', 24.15, 3.7, (26, 33), 96); N('trem', 24.15, 3.7, (62, 63), 84); [N('taiko', 24.2 + .46 * k, .4, 38, 84 + 4 * k) for k in range(8)]
# le combat
DH, EB, GM, CMI = (50, 57, 62, 66), (51, 58, 63, 67), (43, 55, 58, 62), (48, 55, 60, 63); br_ = .345
TH = [(0, 81, 1), (1, 79, .5), (1.5, 78, .5), (2, 75, 1), (3, 78, .5), (3.5, 79, .5), (4, 82, 1.5), (5.5, 81, .5), (6, 79, .5), (6.5, 78, .5), (7, 75, 1), (8, 79, .5), (8.5, 81, .5), (9, 82, 1), (10, 86, 1), (11, 84, .5), (11.5, 82, .5), (12, 81, 1), (13, 78, .5), (13.5, 75, .5), (14, 74, 1.8)]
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
N('hit', 28.0, .6, (38, 50), 118); N('koto', 28.05, .8, (62, 69, 74), 108); N('flute', 28.3, 1.0, 86, 84); [N('taiko', 28.55 + .115 * k, .2, 38, 66 + 7 * k) for k in range(8)]; N('trem', 28.6, .85, (62, 69, 74), 100)
rock(29.5, 0, 20, 1.)
N('hit', 36.55, .6, (26, 38, 50), 122); N('choeur', 36.6, 1.3, (50, 57, 62, 63), 104); N('trem', 36.9, 1.0, (62, 63, 69), 100); [B(37.2 + k * .08, SN, 54 + 7 * k, 'orch') for k in range(9)]
N('hit', 37.95, 1., (26, 38, 50), 127); B(37.95, (KICK, CR), 124); N('choeur', 37.97, 1.75, (62, 66, 69, 74), 108); N('cor', 37.97, 1.75, (38, 45, 50), 108); N('cuivre', 38.5, 1.1, (50, 57, 62, 66), 104); [N('harpe', 38.0 + k * .07, 1.0, m, 80) for k, m in enumerate((62, 66, 69, 74, 78, 81, 86, 90))]
rock(39.75, 0, 7, 1.); N('trem', 42.17, .5, (62, 63, 69), 104)
for a, b, m, v in ((42.70, 43.3, 38, 104), (43.3, 43.8, 39, 108), (43.8, 44.48, 42, 116)): N('cor', a, b - a, (m, m + 7, m + 12), v); N('choeur', a, b - a, (m + 12, m + 19), v); N('basse', a, b - a, m - 12, v); N('taiko', a, .5, 38, v); N('hit', a, .4, (38, 50), v)
[N('pizz', 44.6 + k * .32, .2, m, 98) for k, m in enumerate((62, 57, 58, 54, 57, 50, 57))]
N('trem', 46.75, .95, (62, 63, 69), 104); N('celli', 46.75, .95, (26, 27), 104); N('hit', 47.66, 1., (26, 38, 50), 124); B(47.66, (KICK, CR), 118); N('choeur', 47.7, 1.4, (50, 51, 57), 96)
fete(49.22, 52.3, [('cuatro', 1.), ('flute', .75)], 92, -12, .9, .8)
N('piano', 52.42, 1.6, 38, 84); [N('piano', 52.9 + k * .38, .8, m, 64) for k, m in enumerate((81, 80, 75, 74))]; N('trem', 53.2, 1.3, (62, 63), 78)
for i, (a, b, m) in enumerate(((54.5, 55.6, 50), (55.6, 56.7, 51), (56.7, 57.9, 54), (57.9, 59.1, 57))):
    d = b - a; N('choeur', a, d, (m, m + 7, m + 12), 92 + 7 * i); N('cor', a, d, (m, m + 7), 96); (i > 0) and N('cuivre', a, d, (m, m + 7, m + 12), 88 + 6 * i); N('trem', a, d, (m + 12, m + 19), 96); N('basse', a, d, m - 12, 104); N('taiko', a, .5, 38, 116); B(a, (KICK, CR) if i else KICK, 110)
    for k in range(int(d / .11)): (i > 0) and N('cordes', a + k * .11, .10, m + 12 + (0, 4, 7, 12)[k % 4], 94)
N('hit', 59.12, .7, (26, 38, 50), 118); N('choeur', 59.15, 1.4, (62, 69, 74), 98); [B(59.8 + k * .08, SN, 54 + 6 * k, 'orch') for k in range(10)]; N('trem', 59.3, 1.25, (62, 69, 74), 100)
rock(60.6, 0, 7, 1.); N('choeur', 62.6, .5, (74, 81, 86), 116); N('hit', 63.22, .25, (26, 38, 50), 127)
N('hit', 64.0, 1.0, (26, 38, 50), 126); B(64.0, (KICK, CR), 122); rock(64.0, 0, 7, 1.); N('choeur', 66.4, .45, (50, 57, 62, 66), 92)
fete(66.92, 72.8, [('cuatro', 1.), ('pizz', .8), ('flute', .6)], 90, -12, .9, .7); [N('pizz', 72.92 + k * .24, .2, m, 100) for k, m in enumerate((74, 70, 69, 66, 63, 62))]; N('hit', 74.86, .13, (26, 38, 50), 124)
# ---- rendu piste par piste
d = tempfile.mkdtemp(); n = int(FIN * R)
# le corps à corps (temps vidéo directs)
BRUT = 1
N('hit', 56.72, .6, (26, 38, 50), 124); rock(56.95, 0, 4, 1., 0); N('trem', 57.1, .85, (74, 75, 80), 104); N('hit', 58.35, .8, (26, 38, 50), 127); B(58.35, (KICK, CR), 124); N('celli', 58.4, 1.0, (26, 27), 92)
[N('pizz', 59.44 + k * .30, .2, m, 98) for k, m in enumerate((62, 57, 58, 54))]; N('trem', 60.6, .84, (62, 69, 74), 100); [N('taiko', 60.65 + .115 * k, .2, 38, 64 + 8 * k) for k in range(7)]; N('choeur', 60.7, .74, (50, 57, 62), 98)
rock(61.45, 0, 15, 1.06); [N('cuivre', a, .30, (50, 57, 62, 66), 112) for a in (62.35, 63.15)]; N('hit', 63.15, .5, (26, 38, 50), 126)
N('hit', 66.65, .9, (26, 38, 50), 127); N('trem', 66.7, .45, (62, 63, 69), 100); N('hit', 67.18, .9, (26, 38, 50), 127); B(67.18, (KICK, CR), 126); N('choeur', 67.36, .86, (62, 66, 69, 74), 112); N('cor', 67.36, .86, (38, 45, 50), 112); N('zorna', 67.4, .78, 86, 100)
BRUT = 0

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
for a, b in ((13.18, 13.25), (20.66, 20.74), (24.08, 24.14), (37.86, 37.94), (62.95, 63.20), (63.46, 64.70), (55.06, 55.15)): a, b = (66.55, 66.64) if a == 55.06 else (vers(a), vers(a) + b - a); X *= np.where((t > a) & (t < b), .06, 1)[:, None]      # silences nets
# niveau : régulier d'une scène à l'autre, puis baissé sous les voix
NIV = [(0, .11), (5.1, .11), (5.3, .08), (9.2, .08), (9.4, .10), (13.1, .10), (13.3, .085), (15, .085), (15.2, .08), (19.4, .085), (20.7, .15), (21.8, .11), (22, .08), (24, .09), (24.3, .11), (28, .12), (29.5, .14), (36.4, .14), (36.6, .12), (38, .14), (42.3, .14), (44.4, .13), (44.6, .08), (46.7, .10), (47.7, .13), (49.2, .10), (52.3, .10), (52.5, .07), (54.4, .09), (55.6, .13), (59, .14), (63.3, .14), (64, .14), (66.7, .12), (67, .09), (75, .095)]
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
