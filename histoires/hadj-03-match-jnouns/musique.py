# Hadj 03 (batucada + derbouka + rock anime). Musique originale façon anime, calée sur le montage (temps en secondes de la vidéo finale).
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
# accroche : batucada directe, plein pot
coup(.02, 118); samba(.05, 3.38, 1.); frise(3.46, BLA)
# en bas de chez lui
N('celli', 5.5, 3.7, (38, 45), 62); [N('flute', 5.6 + q * .46, .7, m, 74) for q, m in ((0, 74), (1.5, 75), (2.5, 78), (4, 75), (5.5, 74))]; [B(5.84 + .68 * k, T3, 70) for k in range(3)]; samba(7.6, 9.2, .55, 0); frise(9.3, BLA)
# les onze jnouns
[N('hit', 11.56 + .22 * k, .3, (26 + k, 38 + k, 50 + k), 100 + 6 * k) for k in range(4)]; N('choeur', 12.4, 1.4, (50, 51, 57), 98); N('trem', 12.3, 1.5, (62, 63, 68), 92); [N('taiko', 12.4 + .23 * k, .2, 38, 74 + 6 * k) for k in range(6)]
BRUT = 1; [B(14.62 + k * .115, SN, 44 + 6 * k, 'orch') for k in range(12)]; N('trem', 14.62, 1.35, (62, 63, 69), 100); N('celli', 14.62, 1.35, (26, 38), 100); coup(16.02, 127, 1.2); N('choeur', 16.02, 1.9, (50, 57, 62, 66, 74), 116); N('cuivre', 16.02, 1.6, (50, 57, 62, 66), 118); N('cor', 16.02, 1.8, (38, 45, 50), 112); samba(16.02, 17.8, 1.05, 0); BRUT = 0
samba(17.02, 18.8, .9, 1, (('zorna', .85), ('cuatro', 1.))); N('trem', 18.85, .5, (62, 63, 69, 75), 112); N('hit', 18.9, .5, (26, 27, 38), 124); frise(19.5, BLA[:5])
# dribbles : la batucada
coup(21.17, 116); samba(21.2, 27.1, 1.12, 1, (('cuatro', 1.), ('flute', .9), ('pizz', .8))); samba(27.17, 32.05, 1.05, 1, (('zorna', .8), ('cuatro', 1.))); frise(32.15, BLA[:4])
# le thé
[N('taiko', 33.3 + .115 * k, .2, 38, 70 + 5 * k) for k in range(9)]; N('trem', 33.3, 1.1, (62, 63, 69), 104); N('piano', 34.75, 2.2, 38, 84); [N('piano', 35.1 + k * .36, .7, m, 64) for k, m in enumerate((81, 80, 75, 74))]; N('trem', 36.9, .55, (62, 69, 74), 98)
coup(37.42, 124); N('choeur', 37.45, 1.9, (50, 57, 62, 66), 106); N('cor', 37.45, 1.9, (38, 45, 50), 104); [B(38.6 + k * .08, SN, 50 + 7 * k, 'orch') for k in range(11)]; N('trem', 38.3, 1.15, (62, 69, 74), 102)
# la foudre
rock(39.5, 0, 10, 1.04); [N('cuivre', a, .30, (50, 57, 62, 66), 112) for a in (40.9, 41.26, 41.66)]; frise(43.15, BLA[:5]); samba(44.75, 48.4, 1.05, 1, (('zorna', .9), ('cuatro', 1.), ('lead', .7))); N('cuivre', 45.35, .8, (50, 57, 62, 66), 110); N('pizz', 48.5, .3, (38, 50), 110)
# le gardien
for k, (a, m) in enumerate(((48.95, 38), (49.45, 39), (49.95, 42), (50.45, 43))): d_ = .5 if k < 3 else 1.6; N('cor', a, d_, (m, m + 7, m + 12), 100 + 7 * k); N('choeur', a, d_, (m + 12, m + 19), 98 + 7 * k); N('basse', a, d_, m - 12, 104); N('taiko', a, .5, 38, 116); N('hit', a, .4, (38, 50), 104)
N('trem', 50.5, 1.5, (62, 63, 69), 104); coup(52.62, 127); rock(53.72, 0, 7, 1.08); [N('taiko', 56.1 + x, .3, 38, 118) for x in (.02, .24, .46)]; N('trem', 56.5, .65, (62, 63, 69), 106)
# stade du 5 juillet
N('hit', 57.22, .6, (26, 38, 50), 120); N('choeur', 57.25, 1.35, (50, 57, 62, 63), 104); [B(57.8 + k * .08, SN, 54 + 6 * k, 'orch') for k in range(11)]
coup(58.75, 127, 1.); samba(58.78, 61.3, 1.05, 1, (('zorna', 1.), ('qanun', 1.), ('cuivre', .7))); N('choeur', 58.78, 2.4, (62, 66, 69, 74), 104)
N('choeur', 61.45, 2.2, (62, 69, 74, 78), 108); N('cor', 61.45, 2.2, (38, 45, 50), 104); [N('cordes', 61.5 + k * .115, .11, 62 + (0, 4, 7, 12)[k % 4] + k // 4, 92 + k) for k in range(18)]; coup(63.75, 127, .25)
coup(64.82, 122, .3); N('trem', 65.1, 1.55, (62, 63, 69, 75), 108); coup(65.4, 127, .4); [N('taiko', 65.5 + .115 * k, .2, 38, 76 + 4 * k) for k in range(10)]
coup(66.72, 127, 1.2); rock(66.74, 0, 10, 1.1); samba(66.74, 70.1, .8, 0); N('cuivre', 66.74, 1.2, (50, 57, 62, 66), 116); N('choeur', 66.74, 3.2, (62, 66, 69, 74), 106)
# la pelouse
samba(70.35, 72.4, .7); frise(72.5, BLA[:6]); samba(74.3, 76.9, .75); frise(77.05, (74, 70, 69, 66, 63, 62), .27); N('hit', 78.76, .13, (26, 38, 50), 124)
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
for a, b in ((14.54, 14.60), (15.94, 16.0), (33.98, 34.10), (39.40, 39.47), (52.50, 52.60), (58.66, 58.73), (63.50, 63.72), (64.05, 64.78), (66.62, 66.70)): X *= np.where((t > a) & (t < b), .06, 1)[:, None]      # silences nets
# niveau : régulier d'une scène à l'autre, puis baissé sous les voix
NIV = [(0, .13), (3.3, .13), (3.5, .08), (5.4, .08), (9.2, .085), (11.4, .08), (11.6, .12), (14.6, .14), (16.9, .13), (17.1, .10), (19.4, .10), (19.6, .08), (21.1, .09), (21.3, .14), (32, .13), (32.2, .08), (33.3, .12), (34.4, .13), (34.7, .06), (36.8, .07), (37.4, .14), (42.9, .14), (43.2, .08), (44.7, .11), (45.3, .13), (48.4, .12), (49, .13), (52, .14), (56.8, .14), (58.6, .13), (58.8, .15), (66, .14), (66.8, .155), (70.1, .14), (70.4, .085), (78.9, .095)]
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
