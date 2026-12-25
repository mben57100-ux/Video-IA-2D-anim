# Musique originale façon anime, calée sur le montage (temps en secondes de la vidéo finale).
# python3 musique.py sons.wav bus.npy sortie.wav   (sons.wav, bus.npy : sorties de son.py)
# Il faut : fluidsynth + fluid-soundfont-gm (FluidR3, licence MIT), pip install mido
import sys, subprocess, tempfile, wave, numpy as np, mido
R = 44100; FIN = 70.0; SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; rng = np.random.default_rng(4)
INS = dict(koto=(107, 40), shami=(106, 88), flute=(77, 64), trem=(44, 50), cordes=(48, 76), celli=(42, 40), pizz=(45, 80), choeur=(52, 64), cor=(60, 50), cuivre=(61, 74), gtrG=(30, 14), gtrD=(30, 114), lead=(29, 64), basse=(34, 64), hit=(55, 64), taiko=(116, 64), rhodes=(4, 58), sub=(38, 64))   # programme, panoramique
G = dict(koto=1., shami=1.05, flute=1., trem=.8, cordes=.8, celli=1., pizz=.9, choeur=.75, cor=.9, cuivre=.95, gtrG=.62, gtrD=.62, lead=.72, basse=.95, hit=.75, taiko=1.1, rhodes=.9, sub=.8, bat=1.0, orch=.9)
E = {k: [] for k in [*INS, 'bat', 'orch']}
def N(i, at, d, notes, v=90):
    for m in (notes if hasattr(notes, '__iter__') else [notes]): E[i].append((max(0, at + (0 if d < .03 else rng.uniform(-.004, .004))), d, int(m), int(np.clip(v + rng.integers(-5, 6), 1, 127))))
def B(at, notes, v=100, k='bat'): N(k, at, .12, notes, v)
KICK, SN, HH, HO, CR, RI, T1, T2, T3, RIM = 36, 38, 42, 46, 49, 51, 48, 45, 41, 37
BB, C_, AM, DM = (46, 53, 58, 62), (48, 55, 60, 64), (45, 52, 57, 60), (50, 57, 62, 65)      # la « royal road » : Si♭, Do, La m, Ré m
# 1. ACCROCHE : rien sous « T'ES MORT ! », puis impact, cordes qui grincent, tambours
N('hit', .92, .5, (38, 50), 118); N('trem', .92, 2.05, (50, 51, 57, 63), 78); N('celli', .92, 2.05, (26, 38), 100)
for k, a in enumerate((.95, 1.32, 1.69, 2.06, 2.43, 2.62, 2.80)): N('taiko', a, .3, 38 if k % 2 == 0 else 45, 92 + 5 * k)
for k, m in enumerate((57, 58, 62, 63, 65, 68, 69, 74, 75, 77, 80, 81)): N('cordes', 1.0 + k * .165, .16, m, 60 + 5 * k)
N('cuivre', 3.0, .55, (50, 57, 62), 115); N('hit', 3.0, .5, 50, 110); B(3.0, (KICK, CR), 115)
# 2. MAMIE 3.7 → 9.8 : koto mystérieux
for k, m in enumerate((50, 57, 62, 63, 67, 69, 70, 74, 70, 69, 63, 62, 57, 62, 63, 69, 67)): N('koto', 3.72 + k * .36, .9, m, 84 if k % 4 == 0 else 66)
N('celli', 3.7, 5.9, (38, 45), 56); N('flute', 6.05, .5, 69, 60); N('flute', 8.72, .9, (74,), 84); N('taiko', 8.72, .4, 38, 100); N('trem', 7.6, 2.1, (57, 62), 52)
# 3. LA LÉGENDE 9.8 → 18.5 : ostinato qui monte
def osti(a, b, pas, L, g0, g1):
    n = int((b - a) / pas)
    for k in range(n): v = g0 + (g1 - g0) * k / n; m = L[k // 16 % len(L)][k % 8]; N('pizz', a + k * pas, pas * .9, m, v); N('celli', a + k * pas, pas * .85, m - 12, v * .9)
RE = (50, 50, 57, 50, 62, 50, 57, 53); SI = (46, 46, 53, 46, 58, 46, 53, 50); DO = (48, 48, 55, 48, 60, 48, 55, 52)
osti(9.8, 15.2, .17, (RE, SI), 72, 108); N('choeur', 9.8, 2.7, (50, 57), 58); N('choeur', 12.52, 2.7, (46, 53, 62), 74); N('trem', 12.25, 1.8, (62, 68, 69), 72)
for k in range(8): N('taiko', 9.8 + k * .68, .4, 38, 82 + 4 * k); N('taiko', 9.8 + k * .68 + .51, .3, 45, 70 + 3 * k)
N('hit', 15.34, .4, 50, 112); B(15.34, CR, 100, 'orch'); osti(16.25, 18.35, .15, (DO, RE), 92, 118)
N('cordes', 16.25, 1.1, (60, 64, 67), 92); N('cordes', 17.35, 1.05, (62, 65, 69, 74), 104); N('choeur', 16.25, 2.15, (55, 62, 67), 90); N('cor', 16.25, 1.1, 60, 96); N('cor', 17.35, 1.05, 62, 104)
# 4. ZEYRO ARRIVE : boucle posée, shamisen + basse, on s'en fout
MEL = [(0, 69), (.75, 67), (1.5, 65), (2, 67), (2.75, 69), (3.5, 72), (4, 74), (5, 72), (5.5, 69), (6.5, 67), (7, 65), (8, 64), (8.75, 65), (9.5, 67), (10, 69), (11, 72), (12, 69), (13, 65), (13.5, 64), (14, 62)]
def pose_(a, b, bt, v=1., mel=1):
    acc = [((46, 50), (57, 62, 65), 34), ((48, 52), (55, 62, 64), 36), ((45, 52), (55, 60, 64), 33), ((50, 53), (57, 60, 65), 38)]; k = 0
    while a + k * bt < b - .05:
        x = a + k * bt; q = k % 4; bas, ac, su = acc[k // 4 % 4]
        if q in (0, 2): B(x, KICK, 104 * v)
        if q == 2: B(x + bt * .75, KICK, 78 * v)
        if q in (1, 3): B(x, (SN, 39), 88 * v)
        for h in (0, .56): B(x + h * bt, HH, (62 if h == 0 else 44) * v)
        if q == 0: N('rhodes', x, bt * 3.6, ac, 74 * v); N('basse', x, bt * 1.4, su, 100 * v)
        if q == 2: N('basse', x + bt * .56, bt * .5, su + 12, 84 * v); N('basse', x + bt, bt * .8, su + 7, 90 * v)
        k += 1
    if mel:
        for q, m in MEL:
            if a + q * bt < b - .1: N('shami', a + q * bt, bt * .9, m, 100 * v)
pose_(18.5, 25.6, .55)
# 5. ELLE DESCEND 25.7 → 31 : tout s'arrête, ça grince
N('celli', 25.7, 5.2, (26, 27, 38), 74); N('trem', 25.9, 5.0, (62, 63), 58); N('trem', 27.9, 3.0, (68, 74), 66); N('choeur', 26.2, 4.6, (50, 51), 60)
for k, a in enumerate((26.0, 26.9, 27.8, 28.6, 29.3, 29.9, 30.35, 30.65, 30.85)): N('taiko', a, .4, 38, 60 + 6 * k)
# 6. BASTON 31 → 35.68 : rock à fond, coupé net quand il lui attrape le poignet
STOP = 35.66; N('hit', 31.0, .4, (38, 50), 120); B(31.0, (KICK, CR), 120); N('gtrG', 31.0, .95, (38, 45, 50), 112); N('gtrD', 31.0, .95, (38, 45, 50), 112); [B(31.44 + k * .07, (T1, T1, T2, T2, T3, T3, T3, SN)[k], 90 + 4 * k) for k in range(8)]
RIF = (38, 38, 41, 38, 43, 38, 44, 43, 38, 38, 41, 38, 48, 46, 43, 41); k = 0
while 32.0 + k * .14 < STOP - .05:
    a = 32.0 + k * .14; m = RIF[k % 16]; d = min(.13, STOP - a); [N(g, a, d, (m, m + 7), 112 if m != 38 else 98) for g in ('gtrG', 'gtrD')]; N('basse', a, d, m - 12, 108); B(a, KICK, 96); q = k % 4
    if q == 2: B(a, SN, 118)
    if q % 2 == 0: B(a, RI, 88)
    if k % 16 == 0: B(a, CR, 116)
    k += 1
for q, m, d in ((0, 74, 3), (3, 77, 1), (4, 81, 3), (7, 79, 1), (8, 77, 2), (10, 76, 2), (12, 77, 2), (14, 79, 2), (16, 81, 3), (19, 84, 1), (20, 86, 4)): a = 32.0 + q * .14; N('cordes', a, min(d * .14, STOP - a), (m, m - 12), 112); N('cuivre', a, min(d * .13, STOP - a), m - 12, 100)
# la baffe, puis elle se relève
N('hit', 37.80, .5, (38, 50), 124); N('cuivre', 37.80, .4, (50, 57, 62, 65), 118); B(37.8, (KICK, CR), 120); N('celli', 38.7, 2.0, (26, 38), 78); N('trem', 39.2, 1.5, (62, 63, 68), 80)
# 7. LE GRAND-PÈRE : flûte de vieux maître
for a, d, m in ((40.75, .55, 69), (41.3, .28, 72), (41.6, .9, 74), (42.55, .25, 72), (42.8, .3, 69), (43.1, .85, 67)): N('flute', a, d, m, 98)
for k, m in enumerate((50, 57, 62, 65, 69, 74, 69, 65, 48, 55, 60, 64, 67, 72)): N('koto', 40.75 + k * .2, .8, m, 78)
N('cordes', 40.75, 1.7, (50, 57, 62, 65), 56); N('cordes', 42.4, 1.7, (48, 55, 60, 64), 62); N('taiko', 43.5, .5, 38, 110); N('taiko', 44.18, .5, 38, 116); N('cor', 44.18, 1.4, (50, 57), 92); N('trem', 44.18, 1.4, (57, 62), 76)
# 8. LA CHARGE : Ré, Fa, Sol, La, de plus en plus haut et serré
for a, b, m, v in ((45.66, 46.52, 50, 84), (46.52, 47.40, 53, 94), (47.40, 48.72, 55, 104), (48.72, 50.62, 57, 114)):
    d = b - a; N('choeur', a, d, (m, m + 7, m + 12), v); N('cor', a, d, (m, m + 7), v); N('trem', a, d, (m + 12, m + 19, m + 24), v); N('basse', a, d, m - 12, v); N('taiko', a, .5, 38, v + 10); n = int(d / .11)
    for k in range(n): N('cordes', a + k * .11, .10, m + 12 + (0, 7, 12, 7)[k % 4], v - 4)
for k in range(38): B(47.4 + k * .0847, SN, 40 + 2 * k, 'orch')
for k in range(11): N('cordes', 49.6 + k * .092, .09, 69 + k, 100 + 2 * k)
N('cuivre', 50.62, .34, (57, 64, 69), 120); N('gtrG', 50.62, .34, (45, 52, 57), 116); N('gtrD', 50.62, .34, (45, 52, 57), 116); B(50.62, CR, 118)
# 9. HAAAA 51.13 → 56.97 : le thème en entier
T0, bt = 51.13, .365; TH = [(0, 74, 1.5), (1.5, 77, .5), (2, 81, 1), (3, 79, .5), (3.5, 77, .5), (4, 79, 1.5), (5.5, 76, .5), (6, 72, 1), (7, 76, .5), (7.5, 79, .5), (8, 81, 2), (10, 76, .5), (10.5, 79, .5), (11, 81, 1), (12, 86, 1.5), (13.5, 84, .5), (14, 81, 1), (15, 84, .5), (15.5, 86, .5)]
for q, m, d in TH: a = T0 + q * bt; N('lead', a, d * bt, m, 112); N('cordes', a, d * bt, (m, m + 12), 110); N('cuivre', a, d * bt, m - 12, 112)
for i, c in enumerate((BB, C_, AM, DM)):
    a = T0 + i * 4 * bt; N('choeur', a, 4 * bt, [m + 12 for m in c[1:]], 108); [N(g, a + k * bt / 2, bt * .47, (c[0] - 12, c[0] - 5, c[0]), 112) for g in ('gtrG', 'gtrD') for k in range(8)]; B(a, CR, 118)
    for k in range(8): N('basse', a + k * bt / 2, bt * .45, c[0] - 12, 112); B(a + k * bt / 2, RI, 84)
    for q in (0, .75, 1.5, 2, 2.75, 3.5): B(a + q * bt, KICK, 114)
    for q in (1, 3): B(a + q * bt, SN, 122)
for k in range(8): B(T0 + (14 + k * .25) * bt, (SN, SN, T1, T1, T2, T2, T3, T3)[k], 104 + 2 * k)
N('hit', 56.97, .9, (38, 50), 124); B(56.97, (KICK, CR), 122); [N(g, 56.97, 1.2, (38, 45, 50), 112) for g in ('gtrG', 'gtrD')]; N('choeur', 56.97, 1.3, (62, 69, 74), 96); N('cordes', 56.97, 1.2, (62, 69, 74, 86), 100)
# 10. IL REPART + CHUTE : la boucle posée revient, dernier coup de shamisen
pose_(58.25, 62.15, .55); pose_(62.25, 68.75, .55, .95); [N('shami', 69.05 + k * .13, .3 if k < 2 else .9, m, 108) for k, m in enumerate((69, 72, 74))]; N('basse', 69.31, .6, 38, 104); N('rhodes', 69.31, .65, (57, 60, 65), 78); B(69.31, KICK, 100)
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
t = np.arange(n) / R; X *= np.where((t > STOP) & (t < 37.78), np.exp(-np.maximum(0, t - STOP) * 45), 1)[:, None]; X *= np.where((t > 50.98) & (t < 51.12), .03, 1)[:, None]      # silences nets
# niveau : régulier d'une scène à l'autre, puis baissé sous les voix
niv = np.interp(t, [0, 3.6, 3.9, 9.7, 9.9, 18.4, 18.6, 25.6, 25.9, 30.9, 31, 37.7, 38.6, 45.5, 50.9, 51.1, 57.5, 58.3, 70], [.10, .10, .062, .062, .085, .10, .078, .078, .07, .085, .125, .125, .075, .085, .13, .15, .15, .078, .078])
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
for a in range(0, 70, 5): z = (t >= a) & (t < a + 5); p = z & par & (r0 > .05); print(a, 'musique %.3f' % np.sqrt(np.mean(X[z] ** 2)), 'écart voix/musique %.1f dB' % np.median(20 * np.log10(r0[p] / r1[p])) if p.any() else '')
