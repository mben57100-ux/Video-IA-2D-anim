# Hadj 07 (Aïcha Kandicha + rock anime en hijaz). Musique originale, calée sur le montage (secondes de la vidéo).
# python3 musique.py sons.wav bus.npy sortie.wav   (sons.wav, bus.npy : sorties de son.py)
# Il faut : fluidsynth + fluid-soundfont-gm (FluidR3, licence MIT), pip install mido
from montage import vers as VERS, FIN
import sys, json, subprocess, tempfile, wave, numpy as np, mido
R = 44100; SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; rng = np.random.default_rng(4)
INS = dict(bois=(115, 72), vibra=(11, 56), harpe=(46, 50), cuatro=(24, 80), piano=(0, 60), koto=(107, 40), shami=(106, 88), flute=(77, 64), trem=(44, 50), cordes=(48, 76), celli=(42, 40), pizz=(45, 80), choeur=(52, 64), cor=(60, 50), cuivre=(61, 74), gtrG=(30, 14), gtrD=(30, 114), lead=(29, 64), gtrN=(24, 40), basse=(34, 64), hit=(55, 64), taiko=(116, 64), rhodes=(4, 58), sub=(38, 64), zorna=(111, 70), qanun=(15, 52))   # programme, panoramique
G = dict(bois=.8, vibra=.95, harpe=1., cuatro=1.05, piano=1.05, koto=1., shami=1.05, flute=1., trem=.8, cordes=.8, celli=1., pizz=.9, choeur=.75, cor=.9, cuivre=.95, gtrG=.62, gtrD=.62, lead=.72, gtrN=.8, basse=.95, hit=.75, taiko=1.1, rhodes=.9, sub=.8, zorna=.8, qanun=1.1, bat=1.0, orch=.9)
E = {k: [] for k in [*INS, 'bat', 'orch']}
vers = VERS; BRUT = 0
def N(i, at, d, notes, v=90):
    if not BRUT: d = min(max(d, vers(at + d) - vers(at)), d * 1.8); at = vers(at)
    for m in (notes if hasattr(notes, '__iter__') else [notes]): E[i].append((max(0, at + (0 if d < .03 else rng.uniform(-.004, .004))), d, int(m), int(np.clip(v + rng.integers(-5, 6), 1, 127))))
def B(at, notes, v=100, k='bat'): N(k, at, .12, notes, v)
KICK, SN, HH, HO, CR, RI, T1, T2, T3, RIM = 36, 38, 42, 46, 49, 51, 48, 45, 41, 37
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
bt = .23      # la samba bat à .23 s la croche (130 à la noire)
SA = [(0, 62), (.75, 66), (1.5, 69), (2.5, 67), (3, 66), (4, 63), (4.75, 66), (5.5, 67), (6.5, 66), (7, 63), (8, 62), (8.75, 69), (9.5, 72), (10.5, 70), (11, 69), (12, 67), (12.75, 66), (13.5, 63), (14.5, 62)]
def samba(a, b, v=1., mel=1, inst=(('cuatro', 1.), ('flute', .7))):      # batucada : surdos, caisse claire, agogo, tamborim ; mélodie en hijaz
    q = .46; k = 0
    while a + k * q / 4 < b - .03:
        x = a + k * q / 4; s16 = k % 16
        B(x, 70, (70 if k % 4 in (0, 3) else 46) * v); B(x, SN if s16 in (0, 3, 6, 10, 13) else RIM, (74 if s16 in (0, 3, 6, 10, 13) else 40) * v)
        if s16 % 8 == 4: B(x, T3, 120 * v); B(x, KICK, 108 * v)
        if s16 % 8 == 0: B(x, T1, 78 * v)
        if s16 in (0, 6, 12): B(x, 67, 76 * v)
        if s16 in (3, 8, 14): B(x, 68, 76 * v)
        if s16 in (0, 2, 4, 7, 9, 11, 14): B(x, 75, 60 * v)
        if s16 % 8 == 0: N('basse', x, .20, (38, 39)[k // 32 % 2], 104 * v)
        if s16 % 8 == 6: N('basse', x, .20, (45, 46)[k // 32 % 2], 92 * v)
        if s16 in (0, 3, 6, 9, 12, 14): N('gtrN', x, .10, ((50, 57, 62, 66), (51, 58, 63, 67))[k // 32 % 2], 74 * v)
        k += 1
    if mel:
        c = 0
        while a + c * 16 * .23 < b:
            for p, m in SA:
                x = a + (c * 16 + p) * .23
                if x < b - .1: [N(i, x, .20, m + 12, 98 * g * v) for i, g in inst]
            c += 1
def frise(a, ms, e=.30, i='pizz', v=98): [N(i, a + k * e, .2, m, v) for k, m in enumerate(ms)]
def coup(a, v=126, d=.9): N('hit', a, d, (26, 38, 50), v); B(a, (KICK, CR), v - 2)
BLA = (62, 57, 58, 54, 57, 50, 57)
# valse de cirque : boîte à musique, orgue de barbarie, contretemps (noire e)
CI = [(0, 74, 2), (2, 75, 1), (3, 78, 2), (5, 75, 1), (6, 74, 1), (7, 70, 1), (8, 69, 1), (9, 66, 3), (12, 69, 2), (14, 70, 1), (15, 74, 2), (17, 70, 1), (18, 69, 1), (19, 67, 1), (20, 66, 1), (21, 62, 3)]
def cirque(a, b, e=.20, v=1., grave=1, inst=(('vibra', 1.), ('harpe', .8), ('flute', .55))):
    n = int((b - a) / e)
    for k in range(n):
        c = ((38, 62, 66, 69), (39, 63, 67, 70), (43, 62, 67, 70), (38, 62, 66, 69))[k // 3 % 4]
        if k % 3 == 0: grave and N('celli', a + k * e, e * .9, c[0], 96 * v); B(a + k * e, KICK, 84 * v)
        else: N('pizz', a + k * e, .12, c[1:], 84 * v); B(a + k * e, RIM, 60 * v)
    for c in range(n // 24 + 1):
        for p, m, d in CI:
            if c * 24 + p < n: [N(i, a + (c * 24 + p) * e, d * e, m + 12, 96 * g * v) for i, g in inst]
def suspense(a, b, v=1.): N('trem', a, b - a, (62, 63, 68), 88 * v); N('celli', a, b - a, (26, 38), 88 * v)
# oued : nappe basse, qanun et trémolos en hijaz
coup(-1.78, 127, .5); rock(-1.77, 0, 5, 1.0); N('sub', 0, 3, 26, 90); coup(.03, 124, .4); suspense(.2, 2.9); frise(.9, BLA[:5], .30, 'qanun', 84); N('hit', 1.05, .3, (26, 38, 50), 116); N('trem', 1.5, 1.45, (62, 63, 74, 75), 112); coup(5.37, 127, .4)
frise(6.5, (62, 57, 54, 50), .26, 'pizz', 90); coup(8.02, 122, .6); [N('qanun', 8.1 + .30 * k, .5, m, 104) for k, m in enumerate((62, 63, 66, 67, 69, 67, 66, 63, 62))]; N('cordes', 8.1, 2.9, (50, 57, 62, 66), 92); N('choeur', 11.1, 2.6, (50, 57, 62, 63), 88); N('trem', 14.7, .75, (62, 63, 74, 75), 116); N('sub', 13.8, 1.6, 26, 100)
suspense(15.6, 18.8); coup(19.60, 127, .4); cirque(20.4, 22.9, .22, .8)
N('hit', 23.04, .4, (26, 38, 50), 112); suspense(23.1, 25.6); [N('taiko', 23.2 + .24 * k, .2, 38, 90 + 2 * k) for k in range(24)]
for k, (a, m) in enumerate(((25.72, 38), (26.35, 39), (27.0, 42), (27.6, 43))): N('cor', a, .6, (m, m + 7, m + 12), 104 + 6 * k); N('choeur', a, .6, (m + 12, m + 19), 104 + 6 * k); N('basse', a, .6, m - 12, 108)
# la gifle : tout monte, trou d'air, coup
N('trem', 110.02, .98, (62, 63, 68, 74), 112); N('celli', 110.02, .98, (26, 38), 104); [B(110.35 + k * .06, SN, 46 + 6 * k, 'orch') for k in range(11)]; coup(111.075, 127, .7); N('cor', 111.45, .55, (38, 44, 50), 112); N('choeur', 111.45, .55, (62, 63, 68), 110); [N('taiko', 111.45 + .09 * k, .1, 38, 92 + 5 * k) for k in range(6)]; coup(112.01, 124, .5)
N('piano', 29.3, 1.2, (26, 38), 90); N('choeur', 29.3, 2.4, (50, 51, 57), 66); N('trem', 31.9, .75, (62, 69, 74, 78), 112); coup(32.69, 127, .4)
# le Prince
rock(33.22, 0, 6, 1.0); frise(35.4, (62, 57, 54, 50), .28, 'pizz', 92); cirque(36.95, 39.25, .22, .7); coup(39.42, 124, .5); suspense(39.5, 41.2)
# la fusion : tout monte
coup(42.14, 127, .4); [N('choeur', 42.2 + .72 * k, .74, [m + k for m in (50, 57, 62, 66)], 104 + 5 * k) for k in range(4)]; [N('taiko', 42.6 + .12 * k, .12, 38, 70 + 2.6 * k) for k in range(20)]; [B(43.4 + k * .085, SN, 50 + 4 * k, 'orch') for k in range(19)]; N('trem', 42.2, 2.85, (62, 69, 74, 78, 81), 116); N('cor', 43.0, 2.1, (38, 45, 50, 57), 112)
# la révélation : bourdon et arpège qui monte, chœur scandé sur les tambours, puis tout s'ouvre (7 s, thème original en hijaz de ré)
RV = 100; q = .35
coup(RV + .02, 127, 1.6); N('sub', RV + .02, .9, 26, 112); N('celli', RV, 2.0, (38, 45), 70); N('trem', RV + .1, 2.0, (62, 69), 84)
for k in range(72):      # arpège en doubles croches : il grimpe d'un cran à chaque plan
    x = RV + .35 + k * q / 4; L_ = (50, 57, 62, 63, 66, 63, 62, 57) if x < RV + 2.1 else (51, 58, 63, 67, 70, 67, 63, 58) if x < RV + 3.3 else (55, 62, 67, 70, 74, 70, 67, 62) if x < RV + 4.5 else (57, 61, 64, 67, 69, 67, 64, 61)
    if x < RV + 6.6: N('qanun', x, .16, L_[k % 8] + 12, 84 + k * .5); N('vibra', x, .16, L_[k % 8] + 12, 66 + k * .6)
for k, p in enumerate((.0, .75, 1.5, 3., 3.75, 4.5)): N('taiko', RV + .02 + p * q, .3, 38, 118); B(RV + .02 + p * q, T3, 104)
def scande(a, c, m, n):      # une mesure de 1,2 s : deux coups longs, trois brefs
    e = 1.2 / 8
    for p, d in ((0, 2.6), (3, 1.7), (5, .8), (6, .8), (7, .8)):
        N('choeur', a + p * e, d * e, [x + 12 for x in c], 116 + n); N('cor', a + p * e, d * e, (c[0] - 12, c[0], c[1]), 112 + n); N('cuivre', a + p * e, d * e, c, 96 + 5 * n); N('taiko', a + p * e, .2, 38, 122); B(a + p * e, KICK, 116); N('basse', a + p * e, d * e, c[0] - 12, 112)
        [N(g, a + p * e, d * e, (c[0] - 12, c[0] - 5, c[0]), 88 + 8 * n) for g in ('gtrG', 'gtrD')]
    B(a + 4 * e, SN, 118); B(a, CR, 116); N('cordes', a, 1.18, m, 104 + 4 * n)
scande(RV + 2.1, (51, 58, 63, 67), (75, 79), 0); scande(RV + 3.3, (55, 62, 67, 70), (79, 82), 4); scande(RV + 4.5, (57, 61, 64, 69), (81, 85), 8)
N('hit', RV + 5.74, .4, (26, 38, 50), 127); N('choeur', RV + 5.74, .5, (62, 66, 69, 74), 124); N('hit', RV + 6.24, .4, (27, 39, 51), 127); N('choeur', RV + 6.24, .62, (63, 67, 70, 75), 126); [B(RV + 5.7 + k * .0583, SN, 54 + 4 * k, 'orch') for k in range(20)]; N('cor', RV + 5.7, 1.15, (45, 52, 57, 61), 122); N('trem', RV + 5.7, 1.15, (69, 73, 76, 81), 122)
# Raadj
coup(45.16, 127, .6); rock(45.17, 0, 9, 1.10); N('cuivre', 45.17, 1.5, (50, 57, 62, 66), 118); N('hit', 48.36, .4, (26, 38, 50), 122); N('hit', 49.87, .4, (27, 39, 51), 122); rock(48.62, 10, 16, .95, 0); rock(50.69, 0, 6, 1.05); N('trem', 52.75, 1.0, (62, 66, 69, 74), 112); coup(53.76, 124, .3); rock(54.03, 8, 11, 1.1); coup(55.07, 126, .5); N('choeur', 55.1, 1.2, (50, 56, 62, 68), 118); rock(56.25, 13, 16, 1.08)
# mille moineaux : la musique se retient, puis explose
N('trem', 57.4, 2.1, (74, 75, 81, 86), 100); [B(57.5 + k * .1, SN, 40 + 4 * k, 'orch') for k in range(20)]; coup(59.60, 127, .5); N('cor', 60.3, 1.9, (38, 45, 50, 57), 116); N('choeur', 60.3, 1.9, (62, 66, 69, 74), 118); [N('taiko', 60.3 + .12 * k, .12, 38, 80 + 3 * k) for k in range(15)]; coup(62.23, 127, .4); N('choeur', 62.24, .8, (62, 66, 69, 74), 124); N('cuivre', 62.24, .8, (50, 57, 62, 66), 120); N('trem', 62.24, .8, (74, 78, 81, 86), 116); rock(62.62, 0, 5, 1.12); N('hit', 64.4, .3, (26, 38, 50), 118)
# petit matin
cirque(64.65, 70.6, .21, .8, 1, (('cuatro', 1.), ('flute', .7))); N('hit', 70.72, .3, (26, 38, 50), 112); N('sub', 71.1, 2.4, 26, 100); N('trem', 72.2, 1.35, (62, 63, 69), 88); N('hit', 73.6, .4, (26, 27, 38, 39), 127)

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
for a, b in ((8.70, 8.79), (18.40, 18.47), (111.025, 111.07), (112.62, 112.69), (31.62, 31.69), (37.32, 37.39), (44.88, 45.02), (106.86, 106.96), (48.06, 48.13)): X *= np.where((t > vers(a)) & (t < vers(b)), .06, 1)[:, None]      # silences nets
# niveau : régulier d'une scène à l'autre, puis baissé sous les voix
NIV = [(-1.8, .15), (0, .12), (2.5, .09), (4.4, .10), (8.4, .12), (10.1, .10), (12.5, .14), (18.3, .14), (18.6, .035), (22.6, .05), (23.2, .13), (25.7, .08), (27.8, .14), (110.1, .13), (110.95, .15), (112.0, .13), (32.0, .15), (35.0, .08), (36.2, .10), (37.4, .13), (42.7, .15), (45.0, .17), (100, .15), (100.8, .11), (101.9, .12), (102.2, .20), (104.5, .22), (106.8, .23), (45.3, .19), (49.9, .15), (50.4, .09), (51.5, .10), (56.7, .08), (58.9, .10), (62.0, .11)]
niv = np.interp(t, [vers(a) for a, _ in NIV], [b for _, b in NIV])
def rms(x, s): m = int(s * R); c = np.cumsum(np.r_[0, (x ** 2).mean(1)]); i = np.arange(n); a, b = np.maximum(0, i - m // 2), np.minimum(n, i + m // 2); return np.sqrt((c[b] - c[a]) / (b - a) + 1e-10)
X *= (niv / np.maximum(rms(X, 2.4), .012))[:, None]; X = np.tanh(X * 1.6) / 1.6
Q = np.load(sys.argv[2]); K = np.repeat(Q[2], 4)[:n]; K = np.pad(K, (0, n - len(K)), constant_values=99); par = K < 90; cib = .17 * 10 ** (-np.where(K < 10, 12, np.where(K > 19, 20, 14.5)) / 20); g = np.where(par, np.minimum(1, cib / np.maximum(rms(X, .25), 1e-4)), 1.); q = 441; g = g[::q]; w = 10; pd = np.r_[np.ones(w), g, np.ones(w)]; g = np.array([pd[i:i + 2 * w + 1].min() for i in range(len(g))]); y = 1.; o = []
for v in g: y += (v - y) * (.4 if v < y else .06); o.append(y)
X *= np.interp(np.arange(n), np.arange(len(o)) * q, o)[:, None]
w = wave.open(sys.argv[1]); s = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; s = np.pad(s, (0, max(0, n - len(s))))[:n]; Y = s[:, None] * .97 + X; Y[-4000:] *= np.linspace(1, 0, 4000)[:, None]
def ecrit(f, y): w = wave.open(f, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(y / max(1, np.abs(y).max()), -1, 1) * 32767).astype(np.int16).tobytes())
ecrit(sys.argv[3], Y)
if len(sys.argv) > 4: ecrit(sys.argv[4], X)
v = np.repeat(Q[1], 4)[:n]; v = np.pad(v, (0, n - len(v))); r0, r1 = rms(np.stack([v, v], 1), .3), rms(X, .3)
for a in range(0, int(FIN), 5): z = (t >= a) & (t < a + 5); p = z & par & (r0 > .05); print(a, 'musique %.3f' % np.sqrt(np.mean(X[z] ** 2)), 'écart voix/musique %.1f dB' % np.median(20 * np.log10(r0[p] / r1[p])) if p.any() else '')
