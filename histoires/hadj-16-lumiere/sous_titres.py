# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import VX
BAS = 1640
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('h1', (0, 1.03, 'Qui a *allumé* ?!'))
V('n1', (0, 2.32, 'Cette nuit-là, un *fantôme*/a allumé toute la maison…'), (2.34, 3.64, 'chez le *MAUVAIS*/*Hadj*.'))
V('i1', (0, 1.72, 'Hadj ! Y a un *FANTÔME*/dans le couloir !'))
V('h2', (0, 1.40, 'Ji m’en *fiche*/di fantôme.'), (1.42, 2.62, 'Qui a allumé/la *LUMIÈRE* ?!'))
V('f1', (0, .90, '*Tremble*…'), (.92, 1.90, 'vieil homme !'))
V('h3', (0, 2.26, 'Ji suis pas li directeur/d’*EDF*, moi !'))
V('f2', (0, 1.38, 'Mais… tu n’as pas/*PEUR* de moi ?!'))
V('h4', (0, 2.18, 'Ti sais *combien* ci coûte,/li *kilowatt* ?!'))
V('f3', (0, 1.19, 'Je hante cette maison'), (1.21, 2.36, 'depuis *CENT ans* !'))
V('h5', (0, .59, '*Cent ans* ?!'), (.61, 2.76, 'Et ti as jamais payé/l’*électricité* ?!'))
V('h6', (0, .90, '*Ferme* le frigo !'), (.92, 2.54, 'Ti refroidis/toute *la cuisine* !'))
V('i2', (0, 2.05, 'Hadj ! Il a laissé/le *chargeur* branché…'), (2.07, 3.24, '*SANS* le téléphone !'))
V('h7', (0, .57, 'Là…'), (.59, 2.24, 'ti as dépassé/la *limite* !'))
V('f4', (0, 1.48, 'Je vais te *DÉVORER* !'))
V('h8', (0, .81, 'Tiens, *tiens*.'), (.83, 1.95, '*Ampoule* gratuite.'))
V('f5', (0, .87, '*Rallumez*…'), (.89, 2.00, 'j’ai peur du *NOIR* !'))
V('h9', (0, 1.40, 'Ti avais qu’à *payer* !'))
V('i3', (0, 1.54, 'Hadj… on voit *RIEN*.'))
V('h10', (0, .99, 'Ci normal,'), (1.01, 2.02, 'ci la *NUIT* !'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(*q)] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
