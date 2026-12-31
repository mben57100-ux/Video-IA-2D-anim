# Hadj 14 (Il y a deux Hadj) : enquête en pizzicato, menace, rock anime en hijaz, berceuse à boîte à musique, chœur du polochon. Musique originale ; instruments et mixage : musique.py de l'épisode 11.
# python3 musique.py sons.wav bus.npy sortie.wav
import re
_t = open('../hadj-11-silbon/musique.py').read(); exec(_t[:_t.index('# trois heures du matin')])
from montage import PL as D
def enquete(a, b, e=.16, v=1.):      # détective : pizz à contretemps, basse feutrée, vibraphone en hijaz
    ME = [(0, 74), (3, 75), (4, 78), (6, 75), (8, 74), (10, 70), (11, 69), (12, 66), (14, 69)]; k = 0
    while a + k * e < b - .05:
        x = a + k * e; r = (38, 38, 43, 39)[k // 16 % 4]
        if k % 4 == 0: N('basse', x, e * 1.6, r, 100 * v); B(x, KICK, 78 * v)
        if k % 4 == 2: N('pizz', x, .12, (r + 24, r + 28, r + 31), 92 * v); B(x, RIM, 74 * v)
        B(x, HH, (58 if k % 2 else 40) * v); k += 1
    for r in range(int((b - a) / e / 16) + 1):
        for p, m in ME:
            x = a + (r * 16 + p) * e
            if x < b - .12: N('vibra', x, e * 1.6, m, 92 * v); N('pizz', x, .14, m, 84 * v)
def dodo(a, b, e=.20, v=1.):      # berceuse
    L = [(0, 81), (2, 78), (3, 81), (5, 78), (6, 79), (8, 75), (9, 74), (12, 78), (14, 75), (15, 74), (17, 70), (18, 69)]
    for k in range(int((b - a) / e)):
        if k % 3 == 0: N('harpe', a + k * e, e * 2.6, ((50, 62), (55, 62), (51, 63), (50, 57))[k // 3 % 4], 82 * v)
        else: N('harpe', a + k * e, e, (66, 69) if k // 3 % 4 != 2 else (67, 70), 60 * v)
    for p, m in L:
        if a + p * e < b - .1: N('vibra', a + p * e, e * 2.2, m + 12, 96 * v)
def pas(a, n, e, m=38, v=104): [N('taiko', a + e * k, .15, m, v) for k in range(n)]
def roul(a, b, e=.08): n = int((b - a) / e); [B(a + e * k, SN, 36 + 64 * k / n, 'orch') for k in range(n)]
coup(.02, 122, .4); enquete(.05, D['A2'], v=1.05); suspense(D['A2'], D['B1'] - .05, 1.1); enquete(D['B1'], D['C1'] - .08)
coup(D['C1'] + .42, 118, .3); frise(D['C1'] + .72, (74, 75, 78, 74, 70), .18, 'pizz', 104); rock(D['C2'], 0, 5, .95); enquete(D['D1'], D['D3'] - .06, v=1.0)
a = D['D3']; N('trem', a + .05, 1.2, (62, 63, 68), 84); a = D['D4']; N('trem', a, 2.05, (62, 63, 68), 106); N('celli', a, 2.05, (26, 38), 106); roul(a + 1.1, a + 2.1)
# la gifle, la transformation
coup(D['E1'] + .40, 127, .6); a = D['E2']; N('choeur', a, 2.0, (50, 51, 57, 62), 118); N('cor', a, 2.0, (26, 38, 39), 116); pas(a, 9, .23); coup(a + 1.35, 127, .5)
a = D['E3']; N('choeur', a, 1.6, (51, 57, 63), 114); N('trem', a, 1.6, (62, 63, 68), 110); pas(a, 7, .23); a = D['E4']; N('cor', a + .4, .85, (38, 45, 50), 118); roul(a + .3, a + 1.28, .07)
# la baston
rock(D['F1'], 0, 27, 1.15); [coup(x, 126, .3) for x in (D['F1'] + .42, D['F3'] + .48, D['F4'] + .52, D['F7'] + 1.20)]
frise(D['T1'] + .05, (62, 57, 58, 54, 57, 50, 57), .22, 'pizz', 104); enquete(D['T2'], D['F6'] - .05, v=.95); a = D['F6']; N('trem', a, 1.9, (62, 66, 69), 98); N('celli', a, 1.9, (26, 38), 98); coup(a + 1.2, 118, .3)
# la sieste
dodo(D['G1'] + .05, D['G2']); a = D['G2']; N('trem', a, 1.8, (62, 63, 68), 104); N('celli', a, 1.8, (26, 38), 104); pas(a, 8, .22); coup(a + 1.86, 127, .5); dodo(D['G3'], D['G4'] + .05, v=1.05)
a = D['G4']; N('trem', a + .2, 1.75, (62, 66, 69, 74), 104); N('cor', a + .9, 1.05, (38, 45, 50), 112); roul(a + 1.0, a + 1.98)
# le polochon céleste
a = D['H1']; b = D['K1']; coup(a, 127, .5); N('choeur', a, b - a - .1, (62, 66, 69, 74), 122); N('trem', a, b - a - .1, (62, 66, 69, 74), 112); N('cor', a, b - a - .1, (38, 45, 50), 118); roul(a + .8, b - .08, .075); pas(a, 13, .23)
coup(b + .02, 127, 1.); N('choeur', b + .02, 1.5, (50, 57, 62, 66), 124); N('cor', b + .02, 1.5, (26, 38, 50), 122); coup(b + .56, 126, .6); a = D['H4']; coup(a + .02, 127, .5); N('cuivre', a + .1, 1.1, (62, 66, 69, 74), 120); N('choeur', a + .1, 1.4, (50, 57, 62, 66), 112); frise(a + 1.2, (86, 81, 78, 74), .16, 'harpe', 96)
# la fin
enquete(D['I1'], D['I2'] - .05); a = D['I2']; N('piano', a + .05, .8, (50, 57, 62), 80); frise(a + .9, (62, 66, 69, 74), .15, 'pizz', 100); dodo(D['I3'], D['FIN'] - .5, .15, 1.05); coup(D['FIN'] - .38, 122, .3)
_f = _t[_t.index('d = tempfile.mkdtemp()'):]
SIL = [(D['C1'] - .08, D['C1'] - .01), (D['C1'] + .32, D['C1'] + .39), (D['D3'], D['D3'] + .10), (D['E1'] + .28, D['E1'] + .37), (D['F1'] + .34, D['F1'] + .40), (D['F3'] + .38, D['F3'] + .46), (D['T1'] - .02, D['T1'] + .05), (D['G2'] + 1.76, D['G2'] + 1.84), (D['H1'] - .08, D['H1'] - .01), (D['K1'] - .10, D['K1'] - .01), (D['I2'] - .05, D['I2'] + .03)]
_n = [('A1', .12), ('A2', .11), ('B1', .11), ('B3', .11), ('C1', .12), ('C2', .16), ('D1', .10), ('D3', .06), ('D4', .13), ('E1', .15), ('E2', .17), ('E3', .16), ('E4', .17), ('F1', .20), ('F7', .20), ('T1', .10), ('T2', .10), ('F6', .13), ('G1', .10), ('G2', .15), ('G3', .10), ('G4', .14), ('H1', .20), ('K1', .22), ('H4', .19), ('I1', .11), ('I2', .10), ('I3', .11)]
NV = [(D[k] + .05, v) for k, v in _n] + [(D['FIN'], .11)]
_f, n1 = re.subn(r"for a, b in \(\(7\.62.*?\)\):", "for a, b in SIL:", _f, count=1); _f, n2 = re.subn(r"NIV = \[.*?\]\n", "NIV = NV\n", _f, count=1); assert n1 == n2 == 1; exec(_f)
