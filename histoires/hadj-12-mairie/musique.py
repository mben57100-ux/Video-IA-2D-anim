# Hadj 12 (Le certificat de vie) : musique d'attente, menace, chant triste, rock anime. Musique originale ; instruments et mixage : musique.py de l'épisode précédent.
# python3 musique.py sons.wav bus.npy sortie.wav
_t = open('../hadj-11-silbon/musique.py').read(); exec(_t[:_t.index('# trois heures du matin')])
# les bastons : musique sombre synthétisée (outils/baston.py) à la place du rock ; chœur et violoncelles graves par-dessus
sys.path.insert(0, '../../outils'); from baston import baston; ZB = []
def rock(T0, n0, n1, v=1., lead=1):
    d = (n1 - n0) * br_; ZB.append((T0, T0 + d, v))
    for k in range(max(1, round(d / 1.62))): a = T0 + k * 1.62; e = min(1.6, T0 + d - a); m = (38, 39, 38, 37)[k % 4]; N('choeur', a, e, (m + 12, m + 19), 104 * v); N('celli', a, e, (m - 12, m), 96 * v)
# musique de salle d'attente : bossa molle au piano électrique
AT = [(0, 78), (1.5, 81), (2, 79), (3, 78), (4, 76), (5.5, 74), (6, 73), (7, 74), (8, 76), (9.5, 79), (10, 78), (11, 76), (12, 74), (13.5, 71), (14, 73)]
def attente(a, b, v=1., e=.24):
    k = 0
    while a + k * e < b - .05:
        x = a + k * e; c = ((50, 54, 57, 61), (47, 54, 57, 62), (52, 55, 59, 62), (45, 55, 59, 61))[k // 8 % 4]
        if k % 8 in (0, 3): N('rhodes', x, e * 2.4, [m + 12 for m in c[1:]], 82 * v)
        if k % 8 in (0, 3, 4, 7): N('basse', x, e * .9, c[0] - 12, 92 * v)
        if k % 8 in (0, 3, 6): B(x, RIM, 72 * v)
        B(x, 70, (62 if k % 2 else 44) * v); k += 1
    for r in range(int((b - a) / e / 16) + 1):
        for p, m in AT:
            x = a + (r * 16 + p) * e
            if x < b - .2: N('vibra', x, e * 1.3, m, 90 * v); N('flute', x, e * 1.2, m, 60 * v)
# le tampon
coup(.02, 124); N('choeur', .05, .95, (50, 51, 57, 62), 116); N('cor', .05, .95, (26, 38, 45), 112); [B(.1 + k * .06, T3, 60 + 3 * k, 'orch') for k in range(16)]; coup(1.06, 127, .5); frise(2.6, BLA, .27, 'pizz', 100)
attente(4.55, 16.55); N('pizz', 16.75, .2, 50, 110); N('pizz', 17.1, .2, 49, 108); N('pizz', 17.45, .25, 38, 112)
# décédé
coup(17.92, 122, .3); N('trem', 17.95, 2.4, (62, 63, 68), 108); N('celli', 17.95, 2.4, (26, 38), 108); coup(18.85, 125, .4)
N('choeur', 20.5, 2.6, (50, 51, 57, 62), 116); N('cor', 20.5, 2.6, (26, 38, 39), 114); [N('taiko', 20.5 + .23 * k, .2, 38, 104) for k in range(11)]; coup(23.21, 127, .5)
N('choeur', 23.3, 1.3, (51, 58, 63), 116); N('cordes', 24.65, 2.2, (62, 66, 69, 74), 116); N('cor', 24.65, 1.9, (38, 45, 50), 116); [N('taiko', 24.65 + .173 * k, .15, 38, 108) for k in range(13)]; [B(26.6 + k * .05, SN, 60 + 3 * k, 'orch') for k in range(16)]; coup(27.47, 127, .5)
# le chant triste
for a, d, c, m in ((29.2, 1.35, (50, 57, 65), 77), (30.55, 1.35, (46, 53, 62), 74), (31.9, 1.3, (43, 50, 58), 70), (33.2, 1.2, (45, 52, 61), 69)): N('piano', a, d, c, 62); N('celli', a, d, c[0], 78); N('piano', a + .05, d * .6, m, 84); N('piano', a + d * .55, d * .45, m - (1 if m == 74 else 2), 70); N('cordes', a, d, m, 76)
# mon tour
N('sub', 36.25, 3.4, 26, 100); N('cor', 36.95, 2.6, (26, 38, 45), 104); N('trem', 37.6, 2.05, (62, 66, 69), 104); [B(38.5 + k * .075, SN, 36 + 5 * k, 'orch') for k in range(16)]
coup(39.72, 127, .5); N('cuivre', 39.75, .7, (50, 57, 62, 66), 118); rock(39.75, 0, 7, 1.15)
# le combat
coup(45.45, 118, .25); coup(45.73, 120, .25); coup(46.23, 127, .45); coup(46.92, 127, .4); coup(48.57, 127, .5); coup(49.64, 122, .3); coup(50.72, 127, .5); coup(51.24, 127, .5); rock(42.45, 7, 7 + int(9.9 / br_), 1.12)
for a in (52.45, 53.36, 54.21): coup(a, 127, .35); N('choeur', a, .75, (50, 57, 62, 66), 118); [N('taiko', a + .15 * k, .12, 38, 112 - 6 * k) for k in range(5)]
N('trem', 55.20, 2.0, (62, 66, 69, 74), 108); N('cor', 55.20, 1.9, (38, 45, 50), 108); [B(56.20 + k * .08, SN, 44 + 5 * k, 'orch') for k in range(13)]
coup(57.55, 127, .4); rock(57.60, 16, 21, 1.2); coup(58.69, 127, .4); N('cor', 59.15, 1.3, (39, 46, 51), 118); N('trem', 59.70, .8, (63, 67, 70, 75), 116)
coup(60.69, 127, .6); N('choeur', 60.72, .5, (50, 57, 62, 66), 118); coup(61.24, 127, .4); rock(61.30, 24, 29, .95)
frise(63.10, (62, 63, 62, 61, 62, 57, 54, 50), .23, 'pizz', 104)
# la pierre
N('choeur', 65.15, 2.75, (62, 66, 69, 74), 118); N('trem', 65.15, 2.75, (62, 66, 69, 74), 112); N('cor', 65.15, 2.7, (38, 45, 50), 114); [B(65.20 + k * .0865, SN, 34 + 3 * k, 'orch') for k in range(31)]; [N('taiko', 65.15 + .23 * k, .2, 38, 104) for k in range(12)]
coup(68.10, 127, .9); N('choeur', 68.12, 1.9, (50, 57, 62, 66), 122); N('cor', 68.12, 1.9, (26, 38, 50), 120); N('cuivre', 68.72, 1.3, (62, 66, 69, 74), 120); coup(69.32, 127, .7); coup(70.50, 126, .4)
# copie conforme
attente(71.25, 76.70, 1.05, .20); frise(76.85, (62, 57, 58, 54, 57, 50), .30, 'pizz', 98)
N('trem', 78.95, 1.45, (62, 63, 68), 108); N('cor', 79.50, .9, (26, 38, 50), 118); coup(79.52, 125, .3); coup(80.42, 127, .15)
_f = _t[_t.index('d = tempfile.mkdtemp()'):]
import re
_f = _f.replace('t = np.arange(n) / R\n', "t = np.arange(n) / R; X = X * .8 + baston(n, R, ZB, json.load(open('coupe.json'))['garde'])\n", 1); assert 'baston(n' in _f
_f = re.sub(r"for a, b in \(\(7\.62.*?\)\):", "for a, b in ((1.79, 1.87), (4.40, 4.52), (17.75, 17.90), (27.36, 27.46), (28.10, 29.10), (34.42, 36.22), (39.60, 39.71), (57.44, 57.54), (60.58, 60.68), (64.95, 65.10), (67.95, 68.09), (76.72, 76.80)):", _f, count=1)
_f = re.sub(r"NIV = \[.*?\]\n", "NIV = [(0, .17), (2.4, .12), (2.6, .08), (4.5, .10), (8.1, .075), (16.6, .08), (17.9, .13), (20.5, .15), (24.6, .16), (27.4, .18), (28.1, .05), (29.3, .07), (34.4, .07), (36.2, .11), (37, .10), (39, .15), (39.7, .20), (42.35, .18), (47, .16), (49.4, .19), (52.4, .18), (55.3, .13), (57.5, .20), (59.2, .17), (60.7, .20), (62.6, .12), (63.1, .08), (65.2, .16), (68.1, .21), (70.8, .15), (71.3, .11), (72.6, .08), (76.8, .08), (79.5, .16), (80.6, .16)]\n", _f, count=1)
assert '27.36' in _f and '.21), (70.8' in _f; exec(_f)
