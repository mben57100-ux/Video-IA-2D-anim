# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import VX
BAS = 1640
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('m1', (0, .98, 'Tu as *60 SECONDES*'), (1.0, 2.35, 'pour *survivre*.'))
V('h1', (0, 1.72, 'Ji finis *mon thé*,/d’abord !'))
V('n1', (0, 1.24, 'Il vient d’enfermer/*le Hadj*…'), (1.26, 2.28, 'dans le film *SAW* !'), (2.30, 3.32, 'Grosse *erreur*.'))
V('i1', (.20, 1.30, 'Hadj !/On est dans *SAW* !'), (1.32, 2.62, 'Le film où *tout*/*le monde meurt* !'))
V('h2', (0, .80, '*Tout li monde* ?'), (.82, 2.32, 'Même ci lui/qui a *payé li billet* ?'))
V('m2', (0, .74, '*Silence* !'), (.76, 2.12, 'Je veux jouer/à *un jeu*.'))
V('h3', (0, .72, 'Moi…'), (.74, 2.20, 'ji joue/qu’aux *DOMINOS*.'))
V('m3', (0, 1.18, 'La *clé* de tes chaînes'), (1.20, 2.48, 'est au fond/des *TOILETTES* !'))
V('h4', (0, 1.16, 'Ti l’as jetée *là-d’dans* ?'), (1.18, 2.46, 'Ci *TOI*/qui va la chercher !'))
V('n2', (0, 1.46, 'Il lui reste/*40 secondes*…'), (1.48, 2.32, 'et il s’en *FOUT* !'))
V('m4', (0, 1.08, 'Alors, prends *la scie* !'), (1.10, 2.50, 'Tu sais ce qu’il te/reste à *couper*.'))
V('h5', (0, 1.30, 'Ji cherchais un truc'), (1.32, 2.34, 'pour couper/*mon PAIN*.'))
V('n3', (0, .72, 'Oh *putain*…'), (.74, 1.56, 'il coupe du *PAIN* !'))
V('m5', (0, .70, '{\\fs104}*PERSONNE*'), (.72, 2.36, 'ne *MANGE*/dans mon jeu !'))
V('i2', (.10, .60, 'Hadj…'), (.62, 1.75, 'il devient *GRAND*, là !'))
V('n4', (0, 1.28, 'Attaché, *coincé*…'), (1.30, 2.90, 'cette fois,/le Hadj va *MOURIR* !'))
V('n5', (0, .60, 'Le Hadj ?'), (.66, 1.0, '{\\fs120}*NON.*'))
V('h6', (0, 1.48, 'Ti as fait *tomber*/*mon pain*.'))
V('i3', (0, .98, 'Hadj !/*Tes chaînes* !'), (1.0, 2.15, 'Il reste/*15 secondes* !'))
V('h7', (0, .80, '*Quelles* chaînes ?'), (.82, 1.78, 'Ci *même pas* fermé.'))
V('i4', (0, 1.10, 'Tu le savais/depuis *QUAND* ?!'))
V('h8', (.22, 1.10, 'Dipuis *li début* !'), (1.12, 2.60, 'Mais mon thé,/il était *CHAUD*.'))
V('m6', (0, .58, '*Attends* !'), (.60, 1.32, 'On peut *discuter* !'))
V('h9', (0, 1.34, 'Ti as *60 SECONDES*.'), (1.36, 2.12, 'À *TOI* di jouer.'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(*q)] 
# --- le compte à rebours à l'écran (mêmes secondes que celui de la marionnette dans scene3d.js) : afficheur 7 segments dessiné, lueur rouge
from montage import PL, FIN
T0, STOP, RE = 2.2, PL['G8'] + .85, PL['H1'] + 1.05; CX, CY, LH, HH_, EP = 540, 262, 50, 92, 11      # centre, largeur, hauteur, épaisseur
SEG = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg'}
def seg(s, x):
    w, m, e, j = LH, HH_ / 2, EP / 2, 1.5; c = {'a': (0, 0, w, 0), 'g': (0, m, w, m), 'd': (0, 2 * m, w, 2 * m), 'f': (0, 0, 0, m), 'b': (w, 0, w, m), 'e': (0, m, 0, 2 * m), 'c': (w, m, w, 2 * m)}[s]
    x0, y0, x1, y1 = c; P = [(x0 + j, y0), (x0 + j + e, y0 - e), (x1 - j - e, y0 - e), (x1 - j, y0), (x1 - j - e, y0 + e), (x0 + j + e, y0 + e)] if y0 == y1 else [(x0, y0 + j), (x0 + e, y0 + j + e), (x0 + e, y1 - j - e), (x0, y1 - j), (x0 - e, y1 - j - e), (x0 - e, y0 + j + e)]
    return 'm ' + ' l '.join(f'{x + a - .10 * (b - m):.0f} {b:.0f}' for a, b in P)
def chiffres(n, tout=0):
    x, o = 0, []
    for c in f'00:{n:02d}':
        if c == ':': o += [f'm {x + d} {y} l {x + d + 12} {y} {x + d + 12} {y + 12} {x + d} {y + 12}' for y, d in ((24, 3), (56, -1))]; x += 34; continue
        o += [seg(s, x) for s in ('abcdefg' if tout else SEG[c])]; x += LH + 24
    return ' '.join(o)
LT = 4 * (LH + 24) + 34 - 24
def chrono(a, b, n, bat=0):
    p = f'\\an7\\pos({CX - LT / 2:.0f},{CY - HH_ / 2:.0f})\\org({CX},{CY})\\p1\\bord0\\shad0'; z = f'\\fscx100\\fscy100'
    W, HT = LT / 2 + 26, HH_ / 2 + 22; pl = f'm {-W + 14:.0f} {-HT:.0f} l {W - 14:.0f} {-HT:.0f} {W:.0f} {-HT + 14:.0f} {W:.0f} {HT - 14:.0f} {W - 14:.0f} {HT:.0f} {-W + 14:.0f} {HT:.0f} {-W:.0f} {HT - 14:.0f} {-W:.0f} {-HT + 14:.0f}'
    D = lambda c, g, d: f'Dialogue: {c},{h(a)},{h(b)},P,,0,0,0,,{{{p}{g}}}{d}'
    vif = '&H4A3CFF&' if not bat else '&H7A78FF&'
    return [f'Dialogue: 1,{h(a)},{h(b)},P,,0,0,0,,{{\\an7\\pos({CX},{CY})\\p1\\bord3\\3c&H2A1E8C&\\shad0\\c&H06040A&\\1a&H38&}}' + pl,
            D(2, '\\c&H140C46&\\1a&H50&', chiffres(n, 1)), D(3, f'\\c&H2818FF&\\blur{16 if bat else 11}\\1a&H30&' + (f'\\t(0,450,\\1a&H90&)' if bat else ''), chiffres(n)), D(4, f'\\c{vif}\\blur0.8' + ('\\t(0,450,\\c&H4A3CFF&)' if bat else ''), chiffres(n))]
out += chrono(0, T0, 60); t = T0; n = 60
while t < STOP - .01: out += chrono(t, min(t + 1, STOP), n, n <= 10); t += 1; n -= 1
fin = n + 1; assert fin == 3, fin
out += chrono(STOP, RE, fin, 1) + chrono(RE, RE + 1, 60, 1) + (chrono(RE + 1, FIN, 59, 1) if FIN > RE + 1 else [])
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
