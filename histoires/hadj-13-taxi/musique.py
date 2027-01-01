# Hadj 13 (Le taxi de minuit, version courte) : petit raï de taxi (orgue, basse, derbouka) quand ça discute, violoncelles et taikos quand ça menace ; silence total autour du coup.
# Musique originale ; instruments et mixage : musique.py de l'épisode 11.   python3 musique.py sons.wav bus.npy sortie.wav
import re
_t = open('../hadj-11-silbon/musique.py').read(); exec(_t[:_t.index('# trois heures du matin')])
from montage import PL as D
# groove de taxi du bled : basse ronde, contretemps, mélodie en hijaz (ré mi♭ fa# sol la si♭ do)
ME = [(0, 74), (1, 75), (2, 78), (3.5, 79), (4, 78), (5, 75), (6, 74), (8, 81), (9, 82), (10, 81), (11.5, 79), (12, 78), (13, 75), (14, 74)]
def rai(a, b, v=1., e=.155, mel=1):
    k = 0
    while a + k * e < b - .05:
        x = a + k * e; r = (38, 38, 43, 39)[k // 16 % 4]
        if k % 8 in (0, 3, 6): N('basse', x, e * 1.8, r, 104 * v)
        if k % 4 == 2: N('rhodes', x, e * .9, [m + r - 38 for m in (62, 66, 69)], 84 * v)
        if k % 8 in (0, 5): B(x, KICK, 88 * v)
        if k % 8 in (3, 6): B(x, RIM, 90 * v)
        B(x, 70, (66 if k % 2 else 46) * v); k += 1
    if mel:
        for r in range(int((b - a) / e / 16) + 1):
            for p, m in ME:
                x = a + (r * 16 + p) * e
                if x < b - .15: N('flute', x, e * 1.1, m, 88 * v); N('vibra', x, e * 1.1, m, 62 * v)
def pas(a, n, e, m=38, v=104): [N('taiko', a + e * k, .15, m, v) for k in range(n)]
def machine(a, b, e=.125, v=1., haut=0):      # ostinato grave et sec, une note toutes les demi-secondes tombe avec le tic-tac
    L = (38, 38, 50, 38, 39, 38, 45, 38, 38, 38, 50, 38, 41, 39, 38, 37); k = 0
    while a + k * e < b - .04:
        x = a + k * e; N('celli', x, e * .8, L[k % 16], (104 if k % 4 == 0 else 78) * v); N('pizz', x, .10, L[k % 16] + 12, (84 if k % 4 == 0 else 60) * v)
        if k % 8 == 0: N('taiko', x, .2, 38, 104 * v); B(x, KICK, 92 * v)
        if k % 8 == 4: B(x, RIM, 74 * v)
        if haut and k % 2: B(x, HH, 50 * v)
        k += 1
def tendu(a, b, v=1., n=(62, 63, 68)): N('trem', a, b - a, n, 100 * v); N('celli', a, b - a, (26, 38), 102 * v); N('sub', a, b - a, 26, 90 * v)
def roul(a, b, e=.075): n = int((b - a) / e); [B(a + e * k, SN, 36 + 64 * k / n, 'orch') for k in range(n)]
R_ = lambda a, b, v=.95, **k: rai(D[a] + .05, D[b] - .06, v, **k)
coup(.02, 122, .4); R_('A1', 'A3'); coup(D['A3'] + .04, 118, .3); tendu(D['A3'] + .05, D['A4'] - .05); R_('A4', 'B1', .8, mel=0)
a = D['B1']; N('choeur', a, 2.4, (50, 51, 57, 62), 114); N('cor', a, 2.4, (26, 38, 45), 114); pas(a, 10, .24); R_('B2', 'C1')
coup(D['C1'] + .05, 120, .3); tendu(D['C1'] + .05, D['C2'] - .05); R_('C2', 'C4'); coup(D['C4'] + .02, 126, .4); tendu(D['C4'] + .03, D['C5'] - .05, 1.1, (62, 63, 69)); R_('C5', 'R2')
coup(D['R2'] + .02, 120, .3); tendu(D['R2'] + .03, D['R3'] - .05, 1.05); R_('R3', 'D1', mel=0); coup(D['D1'], 118, .3); tendu(D['D1'], D['D2'] - .05, 1.05); R_('D2', 'D3', mel=0); coup(D['D3'], 114, .2); tendu(D['D4'], D['D5'] - .05, 1., (62, 63))
# on ne touche pas au thé
a = D['D5'] + .74; coup(a, 127, .6); N('cor', a + .02, D['E1'] - a, (26, 38, 39), 116); N('sub', a, D['E1'] - a, 26, 100); roul(D['D6'] + .1, D['E1'] + .18)
# le toit : ostinato grave et sec, sans rock
a = D['E1'] + .26; coup(a, 127, .7); machine(a, D['E5'], .115, 1.1, 1); N('choeur', a, D['E5'] - a - .05, (50, 57, 62, 63), 112); N('trem', D['E5'], 1.02, (62, 63, 68, 74), 114); roul(D['E5'] + .2, D['E5'] + 1.0); coup(D['E5'] + 1.08, 127, .7)
frise(D['E6'] + .35, (62, 57, 58, 54, 57, 50), .30, 'pizz', 104); a = D['E6b']; coup(a, 120, .3); N('trem', a, 1.55, (62, 63, 68), 114); N('cor', a, 1.55, (26, 38, 39), 114); roul(a + .3, D['E6c'] + .56); coup(D['E6c'] + .60, 127, .5)
R_('E7', 'E8b', 1.); a = D['E8b']; N('trem', a + .05, 1.7, (62, 63, 68), 100); N('celli', a + .05, 1.7, (26, 38), 100); N('piano', D['E8c'] + .03, .8, (50, 57, 62), 84); a = D['E8c'] + .86; N('cor', a, D['E9'] + .36 - a, (26, 38, 39), 120); N('trem', a, D['E9'] + .36 - a, (62, 63, 68, 74), 116); roul(a, D['E9'] + .36, .06)
coup(D['E9'] + .50, 127, .8)
frise(D['E9c'] + .34, (74, 69, 62), .15, 'vibra', 96); R_('G1', 'G5'); a = D['G5'] + .88; coup(a, 122, .3); tendu(a, D['FIN'] - .02, 1.1)
_f = _t[_t.index('d = tempfile.mkdtemp()'):]
SIL = [(D[k] - .05, D[k] + .02) for k in ('A3', 'B1', 'C1', 'C4', 'R2', 'D1', 'E5', 'E6b')] + [(D['D5'] - .05, D['D5'] + .72), (D['E1'] + .19, D['E1'] + .255), (D['E9'] + .37, D['E9'] + .495), (D['E9'] + .80, D['E9c'] + .28), (D['F1b'] - .05, D['G1']), (D['G5'] - .03, D['G5'] + .86)]
_n = [('A1', .13), ('A2', .11), ('A3', .13), ('A4', .11), ('B1', .15), ('B2', .11), ('C1', .13), ('C2', .11), ('C4', .15), ('C5', .11), ('R2', .13), ('R3', .11), ('D1', .13), ('D2', .11), ('D4', .11), ('D5', .15), ('E1', .19), ('E3', .16), ('E5', .18), ('E6', .11), ('E6b', .18), ('E7', .13), ('E8', .12), ('E8b', .12), ('E8c', .13), ('E9', .20), ('E9b', .12), ('E9c', .10), ('G1', .11), ('G5', .13), ('G6', .13)]
NV = [(D[k] + .05, v) for k, v in _n] + [(D['FIN'], .13)]
_f, n1 = re.subn(r"for a, b in \(\(7\.62.*?\)\):", "for a, b in SIL:", _f, count=1); _f, n2 = re.subn(r"NIV = \[.*?\]\n", "NIV = NV\n", _f, count=1); assert n1 == n2 == 1; exec(_f)
