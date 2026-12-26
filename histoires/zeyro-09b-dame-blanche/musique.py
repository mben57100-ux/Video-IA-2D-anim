# Épisode 9, version 4. Musique originale façon anime, calée sur le montage (temps en secondes de la vidéo finale).
# python3 musique.py sons.wav bus.npy sortie.wav   (sons.wav, bus.npy : sorties de son.py)
# Il faut : fluidsynth + fluid-soundfont-gm (FluidR3, licence MIT), pip install mido
from montage import vers as VERS, FIN
import sys, json, subprocess, tempfile, wave, numpy as np, mido
R = 44100; SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; rng = np.random.default_rng(4)
INS = dict(bois=(115, 72), vibra=(11, 56), harpe=(46, 50), cuatro=(24, 80), piano=(0, 60), koto=(107, 40), shami=(106, 88), flute=(77, 64), trem=(44, 50), cordes=(48, 76), celli=(42, 40), pizz=(45, 80), choeur=(52, 64), cor=(60, 50), cuivre=(61, 74), gtrG=(30, 14), gtrD=(30, 114), lead=(29, 64), basse=(34, 64), hit=(55, 64), taiko=(116, 64), rhodes=(4, 58), sub=(38, 64))   # programme, panoramique
G = dict(bois=.8, vibra=.95, harpe=1., cuatro=1.05, piano=1.05, koto=1., shami=1.05, flute=1., trem=.8, cordes=.8, celli=1., pizz=.9, choeur=.75, cor=.9, cuivre=.95, gtrG=.62, gtrD=.62, lead=.72, basse=.95, hit=.75, taiko=1.1, rhodes=.9, sub=.8, bat=1.0, orch=.9)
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
# 1. ACCROCHE
N('celli', 0, 4.1, (26, 38), 84); N('trem', .1, 4.0, (62, 63), 62); [N('piano', .3 + k * .62, .6, m, 60) for k, m in enumerate((86, 85, 86, 81, 80))]; N('hit', 2.98, .5, (38, 50), 110); N('trem', 3.0, 1.2, (74, 75, 80), 84); [N('taiko', 3.3 + k * .15, .2, 38, 66 + 8 * k) for k in range(6)]; N('hit', 4.25, .6, (38, 50), 124); N('cuivre', 4.25, .6, (50, 51, 57), 114); B(4.25, CR, 114, 'orch')
# 2. petit air d'anime, de plus en plus habillé
bt = .5625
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
q0 = 5.75; air(5.75, 7.95, [('koto', 1.), ('vibra', .75)], 88, perc=2, basse=.9, acc='rhodes')
# 1981 : boîte à musique et cordes graves
for k, m in enumerate((74, 77, 81, 80, 74, 77, 82, 81, 74, 77, 81, 80)): N('vibra', 10.15 + k * .44, .8, m + 12, 66); (k % 4 == 0) and N('harpe', 10.15 + k * .44, 1.6, (38, 50, 57), 66)
N('celli', 10.05, 5.2, (38, 45), 66); N('trem', 12.7, 2.6, (62, 63), 58); [N('taiko', 14.3 + k * .13, .2, 38, 60 + 7 * k) for k in range(8)]; N('hit', 15.33, .8, (38, 50), 124); B(15.33, CR, 112, 'orch')
N('choeur', 15.7, 2.6, (50, 51, 57), 62); N('celli', 15.6, 2.7, (26, 33), 78); [N('hit', a, .2, (38, 50), 72) for a in (15.75, 16.1, 16.5, 16.85)]; N('hit', 17.25, .7, (38, 50), 116); N('trem', 17.25, 1.1, (74, 75, 80), 84)
# elle te suit : ostinato pressé
for k in range(17): N('celli', 18.45 + k * .27, .2, (38, 38, 41, 38, 44, 38, 41, 39)[k % 8], 92); (k % 2 == 0) and N('taiko', 18.45 + k * .27, .2, 38, 76)
N('trem', 18.45, 4.6, (62, 65, 68), 66); N('hit', 21.64, .5, (38, 50), 112)
bt = .5625; q0 = 23.15; air(23.15, 30.5, [('koto', 1.), ('flute', .72)], 90, perc=2, piz=1, basse=1., acc='cuatro')
N('trem', 30.55, 2.4, (62, 63, 68), 84); N('celli', 30.55, 2.4, (26, 38), 92); [N('taiko', 31.2 + k * .145, .2, 38, 74 + 4 * k) for k in range(12)]; N('hit', 32.95, .9, (38, 50), 126); B(32.95, (KICK, CR), 116)
for k, m in enumerate((86, 85, 81, 80, 77)): N('piano', 34.4 + k * .56, .8, m, 58)
N('choeur', 34.3, 3.0, (50, 56, 57), 60); N('celli', 34.3, 3.0, (26, 33), 66)
q0 = 37.35; air(37.35, 40.3, [('pizz', 1.), ('vibra', .7)], 90, perc=2, basse=.9, acc='koto')
N('trem', 40.4, 3.9, (62, 63), 64); N('celli', 40.4, 3.9, (26, 38), 76); N('hit', 41.30, .4, (38, 50), 104); [N('piano', a, .5, m, 70) for a, m in ((42.0, 86), (42.45, 85), (42.9, 81), (43.35, 80))]; N('hit', 45.05, .4, (38, 50), 108); N('hit', 46.17, .8, (38, 50), 124); B(46.17, (KICK, CR), 116)
N('trem', 180.0, .6, (62, 63, 69), 92); N('hit', 180.62, .8, (26, 38, 50), 126); B(180.62, (KICK, CR), 122); N('choeur', 180.62, 1.3, (50, 57, 62), 84); q0 = 181.95; air(181.95, 183.9, [('pizz', 1.), ('vibra', .7)], 92, perc=2, basse=.9, acc='koto'); N('hit', 184.14, .8, (38, 50, 62), 124); B(184.14, (KICK, CR), 120); [N('cordes', 184.16 + k * .10, .12, 62 + (0, 3, 7, 12, 15, 19, 24, 27, 31, 36)[k], 100) for k in range(10)]; N('cor', 184.14, 1.4, (50, 57, 62), 96)
for k in range(9): a = 46.75 + k * .42; (k % 2 == 0) and B(a, KICK, 100); (k % 4 == 2) and B(a, (SN, 39), 84); B(a + .21, HH, 44); N('basse', a, .34, (38, 38, 41, 36)[k // 2 % 4], 98)
N('choeur', 46.6, 3.9, (50, 57, 62), 58)
# 3. L'AURA NOIRE : chœur et tambours montent
for a, b, m, v in ((50.72, 51.95, 50, 88), (51.95, 53.1, 51, 98), (53.1, 54.3, 53, 108)):
    d = b - a; N('choeur', a, d, (m, m + 7, m + 12), v); N('cor', a, d, (m, m + 7), v); N('trem', a, d, (m + 12, m + 19), v); N('basse', a, d, m - 12, v); N('taiko', a, .5, 38, v + 8); N('hit', a, .4, (38, 50), v)
    for k in range(int(d / .11)): N('cordes', a + k * .11, .10, m + 12 + (0, 7, 12, 15)[k % 4], v - 6)
N('choeur', 54.35, 1.55, (62, 69, 74), 80); N('vibra', 54.35, 1.4, (86, 93), 70); [B(55.05 + k * .085, SN, 40 + 6 * k, 'orch') for k in range(10)]
N('hit', 55.95, .6, (38, 50), 124); N('hit', 56.37, .9, (26, 38, 50), 127); B(56.37, (KICK, CR), 122); [N('taiko', 56.42 + k * .24, .3, 38, 116) for k in range(4)]; N('choeur', 55.97, 2.5, (62, 69, 74, 81), 114); N('cuivre', 55.97, 2.5, (50, 57, 62), 106); N('trem', 55.97, 2.5, (74, 81), 104)
bt = .345; TH = [(0, 74, 1.5), (1.5, 72, .5), (2, 74, 1), (3, 77, 1), (4, 79, 1.5), (5.5, 77, .5), (6, 76, 1), (7, 72, 1), (8, 81, 1.5), (9.5, 79, .5), (10, 77, 1), (11, 76, 1), (12, 77, 1), (13, 79, 1), (14, 81, 2)]
def rock(T0, n0, n1, v=1.):
    for q, m, d in TH:
        if n0 <= q < n1: a = T0 + (q - n0) * bt; d = min(d, n1 - q); N('lead', a, d * bt, m, 112 * v); N('cordes', a, d * bt, (m, m + 12), 108 * v); N('cuivre', a, d * bt, m - 12, 106 * v)
    for q in range(n0, n1):
        c = (BB, C_, AM, DM)[q // 4 % 4]; a = T0 + (q - n0) * bt
        if q % 4 == 0: N('choeur', a, min(4, n1 - q) * bt, [m + 12 for m in c[1:]], 104 * v); B(a, CR, 116)
        for h in (0, .5): [N(g, a + h * bt, bt * .47, (c[0] - 12, c[0] - 5, c[0]), 110 * v) for g in ('gtrG', 'gtrD')]; N('basse', a + h * bt, bt * .45, c[0] - 12, 112); B(a + h * bt, RI, 84)
        B(a, KICK, 114); (q % 2) and B(a, SN, 122); (q % 4 == 2) and B(a + .75 * bt, KICK, 100)
T0 = 58.55; rock(T0, 0, 16, 1.); rock(T0 + 16 * bt, 8, 11, .9)
for k, a in enumerate((64.90, 65.18, 65.46, 65.74, 66.02)): N('hit', a, .2, (38 + k, 50 + k), 104); N('cordes', a, .24, (62 + k, 69 + k, 74 + k), 104); B(a, (KICK, SN), 104)
N('choeur', 66.3, 1.1, (50, 57, 62), 70); N('celli', 66.3, 1.1, (26, 38), 82)
x0 = 69.40; N('hit', x0, 1.0, (38, 50), 124); B(x0, (KICK, CR), 122); rock(x0, 8, 15, 1.); N('hit', 71.6, .8, (38, 50), 122); [N(g, 71.82, 1.2, (38, 45, 50), 108) for g in ('gtrG', 'gtrD')]
# 3 bis. LE COMBAT : shamisen et tambours sur la route, puis le thème à fond dans le trou noir
for k in range(20):
    a = 100.05 + k * .27; N('shami', a, .2, (50, 50, 53, 50, 56, 50, 57, 51)[k % 8], 104); N('celli', a, .2, (38, 38, 41, 38, 44, 38, 45, 39)[k % 8], 96); B(a, KICK, 108) if k % 2 == 0 else B(a, (SN, 39), 82); B(a + .135, HH, 56); (k % 4 == 0) and N('taiko', a, .4, 38, 104)
N('trem', 100.05, 5.2, (62, 68, 69), 74); N('hit', 102.90, .4, (38, 50), 112); N('hit', 104.08, .4, (38, 50), 108); N('hit', 105.51, .9, (26, 38, 50), 127); B(105.51, (KICK, CR), 122)
N('choeur', 107.2, 1.05, (50, 56, 57), 88); N('celli', 107.2, 1.05, (26, 38), 92); N('trem', 107.2, 1.0, (74, 75, 80), 78); [N('piano', a, .6, m, 66) for a, m in ((108.45, 81), (109.0, 80), (109.55, 77), (110.1, 74))]; N('celli', 108.35, 2.2, (26, 38), 70); [N('taiko', 110.55 + k * .10, .2, 38, 60 + 7 * k) for k in range(8)]; N('trem', 110.5, .85, (62, 69, 74), 96)
rock(120.0, 0, 11, 1.); [N('hit', a, .3, (38, 50), 114) for a in (120.20, 120.92, 121.97, 122.19, 122.41, 122.61, 122.81, 123.33)]; N('hit', 124.33, .8, (26, 38, 50), 124); B(124.33, (KICK, CR), 122); N('cordes', 124.35, .55, (74, 81, 86), 108); [B(123.97 + k * .06, SN, 60 + 8 * k, 'orch') for k in range(6)]
for z0, z1 in ((170.0, 171.0), (171.0, 173.1)):
    for k in range(int((z1 - z0) / .135)): a = z0 + k * .135; N('shami', a, .11, (62, 62, 65, 62, 68, 62, 69, 63)[k % 8], 104); N('celli', a, .12, (38, 38, 41, 38, 44, 38, 45, 39)[k % 8], 98); B(a, KICK if k % 2 == 0 else HH, 104 if k % 2 == 0 else 58); (k % 4 == 2) and B(a, (SN, 39), 86)
N('trem', 171.0, 1.15, (62, 69, 74), 92); N('hit', 172.2, .5, (26, 38, 50), 120); N('trem', 172.65, .45, (68, 69, 74), 100)
[(N('piano', a, .5, m, 72), N('basse', a, .45, 26, 96), B(a, RIM, 70)) for a, m in ((165.18, 74), (165.71, 77), (166.24, 76), (166.77, 81), (167.30, 80))]; N('celli', 165.0, 2.6, (26, 38), 78); [N('taiko', 167.0 + k * .11, .2, 38, 64 + 9 * k) for k in range(6)]
rock(174.0, 3, 11, 1.); N('hit', 174.985, .5, (26, 38, 50), 126); B(174.985, CR, 120); N('hit', 176.285, .5, (26, 38, 50), 126); B(176.285, CR, 120); N('cordes', 175.3, .8, (74, 81, 86), 96)
[N('vibra', 131.93 + k * .045, .9, 98 - 2 * k, 82 - 3 * k) for k in range(16)]; N('choeur', 131.95, 1.4, (50, 57, 62, 65), 92)
for i, (a, b, m) in enumerate(((124.95, 126.1, 50), (126.1, 127.35, 53), (127.35, 128.35, 55), (128.35, 129.2, 57), (129.2, 129.94, 58))):
    d = b - a; N('choeur', a, d, (m, m + 7, m + 12), 100 + 4 * i); N('cor', a, d, (m, m + 7), 102); N('cuivre', a, d, (m, m + 7, m + 12), 96 + 5 * i); N('trem', a, d, (m + 12, m + 19), 104); N('basse', a, d, m - 12, 108); N('taiko', a, .5, 38, 118); N('hit', a, .4, (38, 50), 108); B(a, (KICK, CR), 114)
    for k in range(int(d / .10)): N('cordes', a + k * .10, .09, m + 12 + (0, 7, 12, 15)[k % 4], 100); (i > 1) and B(a + k * .10, SN, 60 + 4 * k, 'orch')
N('choeur', 129.95, .45, (74, 81, 86), 116); rock(140.0, 4, 8, 1.); N('hit', 142.42, 1.0, (26, 38, 50), 126); B(142.42, (KICK, CR), 122); N('choeur', 142.42, 2.6, (50, 57, 62, 65), 96); N('cor', 142.42, 2.6, (46, 53), 88); N('vibra', 143.2, 1.6, (86, 93), 60)
[(N('pizz', a, .2, m, 100), N('bois', a, .1, 76, 60)) for a, m in ((150.05, 62), (150.33, 57), (150.61, 58), (150.89, 53), (151.17, 57), (151.45, 50))]; N('hit', 151.75, .2, (50, 62), 90)
# 4. CHUTE
bt = .5625; q0 = 74.7; air(74.7, 83.8, [('koto', 1.), ('vibra', .75)], 92, perc=3, basse=1.05, acc='rhodes'); N('trem', 83.85, 2.5, (62, 63), 68); N('celli', 83.85, 2.5, (26, 38), 80); N('hit', 84.95, .6, (38, 50), 122); N('trem', 85.0, 1.4, (74, 75, 80), 90); N('hit', 86.42, .5, (26, 38, 50), 126)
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
for a, b in ((4.16, 4.24), (8.02, 9.98), (55.86, 55.94), (105.44, 105.50), (130.40, 131.28), (131.86, 131.93), (86.98, 87.2)): a, b = vers(a), vers(a) + b - a; X *= np.where((t > a) & (t < b), .06, 1)[:, None]      # silences nets
# niveau : régulier d'une scène à l'autre, puis baissé sous les voix
NIV = [(0, 0.1), (4.2, 0.11), (5.7, 0.085), (7.9, 0.09), (10, 0.085), (15.3, 0.11), (18.4, 0.1), (23, 0.11), (23.2, 0.095), (30.4, 0.1), (32.9, 0.13), (34.2, 0.08), (37.3, 0.09), (40.4, 0.085), (44.4, 0.09), (45.7, 0.09), (180.0, 0.10), (180.6, 0.13), (182.0, 0.085), (183.7, 0.09), (184.1, 0.13), (185.5, 0.11), (46.2, 0.1), (50.5, 0.095), (100, 0.13), (105.4, 0.14), (105.6, 0.13), (107.1, 0.1), (108.2, 0.11), (108.4, 0.075), (110.4, 0.085), (111.35, 0.12), (165, 0.10), (167.6, 0.12), (170, 0.13), (173, 0.14), (174, 0.145), (176.7, 0.145), (131.9, 0.11), (133.3, 0.12), (50.8, 0.12), (54.2, 0.13), (55.9, 0.1), (58.5, 0.14), (64.8, 0.135), (66.3, 0.1), (67.35, 0.12), (120, 0.145), (123.9, 0.145), (125, 0.13), (128.4, 0.14), (130.3, 0.14), (131.29, 0.12), (69.4, 0.14), (71.95, 0.14), (140, 0.145), (142.3, 0.12), (142.5, 0.13), (145, 0.09), (150, 0.08), (151.9, 0.09), (74.8, 0.095), (83.8, 0.095), (86.4, 0.11), (87.19, 0.11)]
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
