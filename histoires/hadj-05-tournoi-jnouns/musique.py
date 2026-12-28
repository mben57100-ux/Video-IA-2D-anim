# Hadj 05 (thème de tournoi : taikos, cuivres, rock anime en hijaz). Musique originale, calée sur le montage (secondes de la vidéo).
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
def marche(a, b, e=.345, v=1.):      # marche de tournoi : taikos, cors et cordes en quintes, ostinato de cordes frottées
    n = int((b - a) / e); LI = (62, 62, 63, 62, 66, 63, 62, 57)
    for k in range(n):
        c = (38, 39, 43, 38)[k // 4 % 4]; x = a + k * e; N('taiko', x, .3, 38 if k % 4 == 0 else 45, (112 if k % 4 == 0 else 82) * v); (k % 4 == 3) and [N('taiko', x + h * e, .1, 45, 78 * v) for h in (.5, .75)]
        if k % 4 == 0: N('cor', x, min(4, n - k) * e * .95, (c, c + 7, c + 12), 100 * v); N('choeur', x, min(4, n - k) * e * .95, (c + 12, c + 19), 84 * v); B(x, CR if k % 8 == 0 else KICK, 88 * v)
        N('celli', x, e * .45, c, 96 * v); N('celli', x + e / 2, e * .45, c, 84 * v); N('shami', x, e * .8, LI[k % 8] + (12 if k % 16 > 7 else 0), 96 * v)
coup(.02, 126); marche(.05, 5.1, .30); coup(3.2, 118, .4); frise(5.3, BLA[:5], .27)
samba(6.95, 12.62, .72, 1, (('cuatro', .9), ('flute', .6))); coup(12.95, 122, .5); marche(13.55, 14.4, .28, 1.05)
coup(14.90, 126, .5); marche(14.95, 18.85, .30, .95); frise(18.95, BLA[:5], .27, 'pizz', 96); coup(20.50, 127, .9); suspense(21.0, 22.4, .6); frise(22.6, BLA[:5], .26, 'koto', 100)
[N('taiko', 24.0 + .10 * k, .1, 38, 74 + 4 * k) for k in range(12)]; N('trem', 24.0, 1.2, (62, 63, 69, 75), 110); [N('koto', 25.25 + .10 * k, .15, m, 100) for k, m in enumerate((62, 63, 66, 69, 70, 74, 75, 78, 81, 82, 86))]; coup(26.45, 126, .3); coup(26.95, 127, .5); rock(27.05, 0, 6, 1.05)
samba(29.25, 31.55, .9, 0); [N('koto', 29.25 + .115 * k, .2, m, 104) for k, m in enumerate((74, 75, 78, 81, 82, 81, 78, 75, 74, 70, 69, 66, 63, 62, 63, 66, 69, 70, 74))]; coup(30.59, 112, .3); marche(31.65, 33.25, .30, .85)
rock(33.3, 0, 8, .95); frise(36.2, (74, 70, 69, 66, 69), .27, 'vibra', 92); coup(37.98, 126, .7); N('choeur', 38.0, 1.0, (50, 57, 62, 66), 112); suspense(39.1, 40.7, .9); [N('koto', 39.1 + .22 * k, .3, m, 92) for k, m in enumerate((62, 63, 69, 74, 75, 81, 82))]; N('trem', 40.85, .5, (62, 63, 69, 75), 108); coup(41.37, 127, .4); frise(42.05, BLA[:4], .22)
marche(43.05, 47.5, .47, 1.05); [B(47.55 + k * .075, SN, 40 + 6 * k, 'orch') for k in range(12)]; N('trem', 47.55, .85, (62, 66, 69, 75), 114); coup(48.47, 127, .9); N('choeur', 48.48, 1.0, (50, 57, 62, 66), 118); N('cor', 48.48, 1.0, (26, 38, 45), 116); frise(49.55, BLA, .26, 'pizz', 98)
N('trem', 51.45, 1.25, (62, 63, 69, 75), 108); [N('taiko', 51.5 + .15 * k, .1, 38, 78 + 5 * k) for k in range(8)]; rock(52.75, 0, 5, 1.1)
coup(54.30, 126, .9); N('choeur', 54.32, 1.1, (50, 56, 62, 65), 118); N('cor', 54.32, 1.1, (26, 38, 44), 114); coup(55.80, 127, .5); rock(55.9, 0, 2, 1.08)
N('choeur', 57.1, 2.5, (50, 57, 62, 66), 108); N('cordes', 57.1, 2.5, (62, 66, 69), 100); [N('koto', 57.2 + .20 * k, .3, m, 98 + k) for k, m in enumerate((62, 66, 69, 74, 69, 74, 78, 81, 78, 81, 86, 90))]; [N('taiko', 57.2 + .40 * k, .1, 38, 84 + 4 * k) for k in range(6)]
N('choeur', 59.7, 1.75, (55, 62, 67, 71), 116); N('cordes', 59.7, 1.75, (67, 71, 74, 79), 108); N('cor', 59.7, 1.75, (43, 50, 55), 112); [N('koto', 59.7 + .12 * k, .2, m, 106) for k, m in enumerate((67, 71, 74, 79, 83, 79, 83, 86, 83, 86, 91, 86, 91, 95))]; [N('taiko', 59.7 + .22 * k, .1, 38, 92 + 3 * k) for k in range(8)]; coup(61.52, 126, .6); suspense(61.6, 63.0, 1.)
N('choeur', 63.1, 1.1, (50, 57, 62, 66), 120); N('cor', 63.1, 1.1, (38, 45, 50), 116); [B(63.15 + k * .088, SN, 46 + 6 * k, 'orch') for k in range(12)]; coup(64.22, 127, .4); N('trem', 64.3, .6, (62, 63, 69, 75), 116); coup(65.09, 127, .7); N('trem', 65.6, .75, (62, 66, 69, 75), 118); [N('taiko', 65.6 + .10 * k, .1, 38, 84 + 5 * k) for k in range(8)]; coup(66.40, 127, .7); rock(66.6, 0, 6, 1.08)
samba(68.85, 70.8, .7, 0); N('hit', 70.92, .3, (26, 38, 50), 120); samba(71.38, 74.8, .8, 1, (('cuatro', 1.), ('flute', .7))); N('hit', 74.85, .2, (26, 38, 50), 122)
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
for a, b in ((14.82, 14.89), (20.36, 20.48), (26.37, 26.44), (41.29, 41.36), (48.39, 48.46), (55.70, 55.79), (64.98, 65.08), (66.32, 66.39)): X *= np.where((t > a) & (t < b), .06, 1)[:, None]      # silences nets
# niveau : régulier d'une scène à l'autre, puis baissé sous les voix
NIV = [(0, .13), (3.1, .12), (5.1, .08), (6.9, .09), (12.6, .09), (12.95, .13), (14.6, .12), (17.0, .11), (19.0, .08), (20.5, .13), (21.0, .09), (24.0, .12), (25.4, .11), (26.9, .15), (29.1, .13), (31.65, .11), (33.3, .13), (36.1, .08), (37.95, .13), (39.1, .09), (41.3, .13), (41.95, .08), (43.05, .13), (47.55, .14), (49.25, .13), (49.55, .08), (51.45, .12), (52.75, .15), (54.3, .14), (55.6, .13), (57.1, .10), (59.7, .15), (61.5, .12), (63.1, .13), (65.09, .16), (66.42, .14), (68.8, .09), (70.2, .07), (71.4, .10), (73.9, .12), (75.2, .12)]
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
