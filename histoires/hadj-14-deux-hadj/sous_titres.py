# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import VX
BAS = 1640
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('i1', (0, .62, 'Frère…'), (.64, 1.80, 'y’a *DEUX* Hadj !'))
V('n1', (0, 1.30, 'L’un des deux/est un *JNOUN* !'), (1.32, 2.42, 'Trouve-le/*avant le petit* !'))
V('i2', (0, .34, 'Hadj !'), (.36, 1.80, 'Combien de *sucres*/dans ton thé ?'))
V('h1', (0, .88, '{\\fs108}*DOUZE !*'))
V('n2', (0, .92, 'Oh le *bâtard*…'), (.94, 1.66, 'il est *fort* !'))
V('h2', (0, .90, 'Ci *LUI*…'), (.92, 1.68, 'li *faux* !'))
V('i3', (0, .30, 'Hadj…'), (.32, 1.42, 'tu me donnes/*cinquante euros* ?'))
V('h3', (0, 1.50, 'Bien sûr,/*mon petit* !'))
V('n3', (0, .92, 'Le Hadj…'), (.94, 2.10, 'il donne *JAMAIS*/d’argent !'))
V('n8', (0, .62, 'Putain…'), (.64, 1.68, 'il fait *TROIS* mètres !'))
V('f1', (0, 1.64, 'Je connais *TOUTES*/tes techniques !'))
V('n4', (0, .98, 'Il copie *TOUT* !'), (1.0, 1.73, 'Même la *CANNE* !'))
V('n9', (0, 1.50, 'Même son *THÉ*,/il le copie !'))
V('h8', (0, 1.02, 'Tiens, tiens…'), (1.04, 2.46, 'il copie vriment *TOUT*, lui ?'))
V('h4', (0, .78, 'Ti copies *tout* ?'), (.80, 1.93, 'Alors…/copie *ÇA* !'))
V('n5', (0, .58, 'Attends…'), (.60, 1.46, 'il fait la *SIESTE* ?!'))
V('n6', (0, .96, 'Oh *putain* !'), (.98, 2.42, 'L’autre est *OBLIGÉ*/de copier !'))
V('h5', (0, .98, 'Ci fini…'), (1.0, 1.90, 'la *sieste* !'))
V('h6', (0, .82, '{\\fs116}*HADJ…*'), (.84, 1.62, '{\\fs116}*SIESTE…*'), (1.64, 2.55, '{\\fs116}*ÉTERNELLE !*'))
V('i4', (0, .40, 'Hadj…'), (.42, 1.34, 'et mes *cinquante euros* ?'))
V('h7', (0, 1.36, '*Quels* cinquante euros ?'))
V('n7', (0, .52, 'Ouais…'), (.54, 1.50, 'c’est bien le *VRAI* !'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(*q)] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
