# Hadj 15 (SAW VS le Hadj) : horloge mécanique qui se resserre, violoncelles, piano désaccordé, orgue du bled quand le Hadj parle ; silence total autour du coup.
# Musique originale (aucune reprise du film) ; instruments et mixage : musique.py de l'épisode 11.   python3 musique.py sons.wav bus.npy sortie.wav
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
coup(.02, 124, .5); tendu(.05, D['A2'] - .05, 1.05); frise(.35, (74, 73, 74, 68, 69, 63), .30, 'piano', 88); bled(D['A2'] + .05, D['A3'] - .05)
machine(D['A3'], D['B1'] - .03, haut=1); coup(D['A3'], 116, .3); N('choeur', D['A3'], 1.9, (50, 51, 57), 100); tendu(D['B1'], D['B2'] - .05, .95); bled(D['B2'] + .05, D['C1'] - .05)
a = D['C1']; coup(a, 122, .4); tendu(a + .05, D['C2'] - .05, 1.1); frise(a + .8, (74, 68, 75, 69), .30, 'piano', 92); bled(D['C2'] + .05, D['C3'] - .05)
a = D['C3']; coup(a, 118, .3); tendu(a, D['C5'] - .05, 1.05, (62, 63, 69)); bled(D['C5'] + .05, D['D1'] - .05)
machine(D['D1'], D['D3'] - .03, v=1.05, haut=1); coup(D['D1'], 118, .3); a = D['D3']; coup(a, 118, .3); tendu(a, D['D4'] - .05, 1.08, (62, 63, 68, 74)); bled(D['D4'] + .05, D['E1'] - .08, .155, 1.05)
# elle grandit
a = D['E1']; coup(a, 127, .7); N('choeur', a, D['E3'] - a - .05, (50, 51, 57, 62), 120); N('cor', a, D['E3'] - a - .05, (26, 38, 39), 118); tendu(a, D['E3'] - .05, 1.1); [N('taiko', a + .30 * k, .2, 38, 108) for k in range(15)]; roul(D['E2'] + .4, D['E2'] + 1.22); coup(D['E2'] + 1.25, 127, .5)
a = D['E3']; machine(a, D['E5'] - .12, .10, 1.1, 1); N('choeur', a, D['E5'] - a - .12, (50, 57, 62, 63), 116); N('trem', D['E4'], 1.2, (74, 75, 80), 110); roul(D['E4'] + .2, D['E5'] - .14)
coup(D['E5'] + .70, 127, .6); N('cor', D['E5'] + .72, D['F1'] - D['E5'] - .80, (26, 38), 108)
# le coup : la charge monte, puis plus rien jusqu'à la gorgée de thé
a = D['F1']; b = D['F4'] + .14; N('trem', a, b - a, (62, 63, 68, 74), 116); N('cor', a, b - a, (26, 38, 39), 120); [N('taiko', a + .27 * k, .2, 38, 118) for k in range(8)]; roul(a, D['F2'], .06)
coup(D['F4'] + .24, 127, .5); coup(D['F5'] + .30, 126, .4); frise(D['F6'] + .55, (74, 69, 62), .15, 'vibra', 96)
a = D['G1']; machine(a, D['G2'] - .05, .10, 1.05, 1); N('trem', a, D['G2'] - a - .05, (62, 63, 68), 100); bled(D['G2'] + .05, D['G3'] - .05, .17); bled(D['G4'] + .05, D['G5'] - .08, .17, 1.05)
# à toi de jouer
a = D['G5']; b = STOP_ = D['G8'] + .80; machine(a, D['G7'], .125, 1.05, 1); machine(D['G7'], b, .10, 1.15, 1); N('choeur', a, b - a, (50, 51, 57, 62), 112); N('trem', a, b - a, (62, 63, 68, 74), 108); roul(D['G7'], b, .07); coup(D['G8'] + .85, 124, .3)
N('piano', D['H1'] + .08, .8, (50, 57, 62), 84); coup(D['H1'] + 1.05, 122, .4); bled(D['H1'] + 1.08, D['H2'] - .05, .15, 1.1); coup(D['H2'], 127, .3); tendu(D['H2'], D['FIN'] - .02, 1.1)
_f = _t[_t.index('d = tempfile.mkdtemp()'):]
SIL = [(D['A2'] - .06, D['A2'] + .02), (D['C2'] - .06, D['C2'] + .02), (D['E1'] - .08, D['E1'] - .01), (D['E5'] - .06, D['E5'] + .62), (D['F4'] + .15, D['F4'] + .23), (D['F4'] + .55, D['F5'] + .28), (D['F5'] + .62, D['F6'] + .50), (D['G2'] - .04, D['G2'] + .04), (D['G3'] - .02, D['G4'] + .04), (D['G8'] + .80, D['G8'] + .845), (D['G8'] + 1.0, D['H1'] + .06)]
_n = [('A1', .13), ('A2', .10), ('A3', .13), ('B1', .11), ('B2', .10), ('C1', .13), ('C2', .10), ('C3', .12), ('C5', .10), ('D1', .13), ('D3', .12), ('D4', .11), ('E1', .16), ('E3', .16), ('E5', .13), ('F0', .11), ('F1', .19), ('F4', .20), ('F6', .10), ('G1', .13), ('G2', .11), ('G4', .11), ('G5', .14), ('G7', .16), ('H1', .11), ('H2', .15)]
NV = [(D[k] + .05, v) for k, v in _n] + [(D['FIN'], .15)]
_f, n1 = re.subn(r"for a, b in \(\(7\.62.*?\)\):", "for a, b in SIL:", _f, count=1); _f, n2 = re.subn(r"NIV = \[.*?\]\n", "NIV = NV\n", _f, count=1); assert n1 == n2 == 1; exec(_f)
