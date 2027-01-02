# Hadj 16 (Éteins la lumière !) : maison du bled bien chaude (qanun, vibraphone, basse ronde) contre violoncelles et chœurs quand le fantôme se montre ; rien pendant le silence du chargeur ni au moment du coup.
# Musique originale.   python3 musique.py sons.wav bus.npy sortie.wav
import re
_t = open('../hadj-11-silbon/musique.py').read(); exec(_t[:_t.index('# trois heures du matin')])
from montage import PL as D
def machine(a, b, e=.125, v=1., haut=0):      # ostinato grave et sec, une note toutes les demi-secondes tombe avec le tic-tac
    L = (38, 38, 50, 38, 39, 38, 45, 38, 38, 38, 50, 38, 41, 39, 38, 37); k = 0
    while a + k * e < b - .04:
        x = a + k * e; N('celli', x, e * .8, L[k % 16], (104 if k % 4 == 0 else 78) * v); N('pizz', x, .10, L[k % 16] + 12, (84 if k % 4 == 0 else 60) * v)
        if k % 8 == 0: N('taiko', x, .2, 38, 104 * v); B(x, KICK, 92 * v)
        if k % 8 == 4: B(x, RIM, 74 * v)
        if haut and k % 2: B(x, HH, 50 * v)
        k += 1
def tendu(a, b, v=1., n=(62, 63, 68)): N('trem', a, b - a, n, 100 * v); N('celli', a, b - a, (26, 38), 102 * v); N('sub', a, b - a, 26, 90 * v)
def bled(a, b, e=.17, v=1.):      # le Hadj s'en fiche : basse ronde, contretemps, vibraphone en hijaz
    ME = [(0, 74), (1, 75), (2, 78), (4, 75), (6, 74), (8, 70), (9, 69), (10, 66), (12, 69), (14, 62)]; k = 0
    while a + k * e < b - .05:
        x = a + k * e; r = (38, 38, 43, 39)[k // 8 % 4]
        if k % 8 in (0, 3, 6): N('basse', x, e * 1.7, r, 104 * v)
        if k % 4 == 2: N('pizz', x, .12, (r + 24, r + 28, r + 31), 96 * v)
        B(x, 70, (62 if k % 2 else 44) * v); k += 1
    for p, m in ME:
        x = a + p * e
        if x < b - .10: N('vibra', x, e * 1.5, m, 100 * v); N('qanun', x, e, m, 78 * v)
def roul(a, b, e=.075): n = int((b - a) / e); [B(a + e * k, SN, 36 + 64 * k / n, 'orch') for k in range(n)]
coup(.35, 124, .5); tendu(.38, D['A2'] - .05, 1.0); coup(D['A2'], 118, .4); N('choeur', D['A2'], 1.8, (50, 57, 62), 100); machine(D['A2'] + .05, D['A3'] - .04, haut=1); bled(D['A3'] + .05, D['B1'] - .05, .155)
machine(D['B1'], D['B2'] - .05, .11, 1.0, 1); bled(D['B2'] + .05, D['C1'] - .06, .16, 1.05)
a = D['C1']; coup(a, 124, .5); N('choeur', a, D['C3'] - a, (50, 51, 57, 62), 114); N('cor', a, D['C2'] - a, (26, 38), 108); tendu(a, D['C2'], 1.05); machine(D['C2'], D['C3'], .11, 1.05, 1); roul(D['C3'] + .1, D['C4'] - .06, .07); N('trem', D['C3'], 1.2, (62, 63, 68, 74), 108); bled(D['C4'] + .05, D['D1'] - .05, .16, 1.05)
# le duel à l'interrupteur : ostinato qui accélère, un accord par clic
machine(D['D1'] + .66, D['D3'] + .30, .12, .95); machine(D['D3'] + .40, D['D5'], .11, 1.0, 1); machine(D['D5'], D['D5'] + 1.40, .10, 1.05, 1); machine(D['D5'] + 1.40, D['D6'] - .30, .085, 1.1, 1)
for x in (D['D1'] + .62, D['D3'] + .34, D['D5'] + .98, D['D5'] + 1.80): N('pizz', x, .15, (50, 57, 62), 116)
for x in (D['D2'] + .48, D['D5'] + .55, D['D5'] + 1.40, D['D5'] + 2.18): N('hit', x, .3, (38, 50, 51), 96)
suspense(D['D6'], D['D7'] - .05, .9); bled(D['D7'] + .05, D['E1'] - .06, .155, 1.05)
a = D['E1']; coup(a, 122, .5); N('choeur', a, D['E2'] - a - .05, (50, 57, 62, 65), 116); N('cor', a, D['E2'] - a - .05, (26, 38), 110); tendu(a, D['E2'] - .05, 1.0); bled(D['E2'] + .85, D['E3'] - .03, .15, 1.1); frise(D['E3'] + .2, (69, 68), .35, 'pizz', 90)
# la tournée des dégâts
machine(D['F1'], D['F2'] - .03, .12, .95, 1); bled(D['F2'] + .05, D['F3'] + .18, .155, 1.05); machine(D['G1'], D['G2'], .115, .95, 1); a = D['G2']; coup(a, 118, .3); tendu(a, D['G3'] - .06, 1.1, (62, 63, 68, 69))
a = D['G4']; coup(a, 127, .6); N('cor', a, D['H1'] - a, (26, 38, 39), 114); N('celli', a, D['H1'] - a, (26, 38), 112); [N('taiko', a + .42 * k, .2, 38, 112) for k in range(5)]
a = D['H1']; b = D['H2'] + .16; coup(a, 124, .4); N('choeur', a, b - a, (50, 51, 57, 62), 118); N('trem', a, b - a, (62, 63, 68, 74), 116); N('cor', a, b - a, (26, 38, 39), 118); machine(a, b, .10, 1.1, 1); roul(a + .7, b, .06); coup(D['H2'] + .26, 127, .6)
for i, x in enumerate((.10, .48, .86)): N('pizz', D['H3'] + x, .2, (57 + i, 62 + i), 110); N('vibra', D['H3'] + x, .3, 69 + i, 96)
coup(D['H5'] + .16, 110, .3); bled(D['H4'] + .05, D['I1'] - .05, .155, 1.1); N('celeste' if 0 else 'vibra', D['I1'], 1.9, (62, 65, 69), 80); N('trem', D['I1'], 1.9, (74, 77), 72); bled(D['I2'] + .05, D['I2'] + 1.34, .155, 1.05)
N('piano', D['J1'] + .05, 1.4, (50, 57), 74); bled(D['J2'] + .05, D['J3'] - .1, .17, .95); frise(D['J3'] + .42, (74, 78), .10, 'vibra', 86); suspense(D['J3'] + .5, D['J3'] + 1.38, .7); coup(D['J3'] + 1.42, 122, .4)
_f = _t[_t.index('d = tempfile.mkdtemp()'):]
SIL = [(.28, .34), (D['D1'] - .03, D['D1'] + .60), (D['F3'] + .19, D['F3'] + .235), (D['F3'] + .45, D['G1'] - .02), (D['G3'] - .04, D['G4'] - .01), (D['H2'] + .17, D['H2'] + .25), (D['H2'] + .62, D['H3'] + .08), (D['H3'] + 1.16, D['H5'] + .15), (D['H5'] + .55, D['H4'] + .03), (D['I2'] + 1.36, D['J1'] + .04), (D['J3'] + 1.385, D['J3'] + 1.415)]
_n = [('A1', .14), ('A3', .11), ('B1', .11), ('B2', .10), ('C1', .14), ('C2', .15), ('C3', .16), ('C4', .10), ('D1', .15), ('D5', .18), ('D6', .11), ('D7', .10), ('E1', .14), ('E2', .10), ('E3', .12), ('F1', .14), ('F2', .10), ('F3', .15), ('G1', .11), ('G2', .15), ('G4', .13), ('H1', .17), ('H2', .20), ('H3', .15), ('H4', .11), ('I1', .10), ('J1', .09), ('J2', .10), ('J3', .13)]
NV = [(D[k] + .05, v) for k, v in _n] + [(D['FIN'], .15)]
_f, n1 = re.subn(r"for a, b in \(\(7\.62.*?\)\):", "for a, b in SIL:", _f, count=1); _f, n2 = re.subn(r"NIV = \[.*?\]\n", "NIV = NV\n", _f, count=1); assert n1 == n2 == 1; exec(_f)
