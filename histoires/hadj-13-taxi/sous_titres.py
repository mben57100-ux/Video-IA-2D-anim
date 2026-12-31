# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('i1', (0, .50, 'Hadj…'), (.52, 1.85, 'J’ai commandé/le *MAUVAIS* taxi.'))
V('h1', (0, 1.36, 'Ci *combien*,/la course ?'))
V('c1', (0, .62, 'Votre…'), (.64, 1.50, '{\\fs116}*ÂME !*'))
V('h2', (0, 1.25, 'Ti fais pas/di *réduction* ?'))
V('n1', (0, 1.25, 'Personne n’est/*JAMAIS* descendu'), (1.27, 2.39, 'de ce taxi.'))
V('n2', (0, .85, 'Et le Hadj…'), (.87, 1.9, 'il *NÉGOCIE* !'))
V('c2', (0, 1.8, 'Personne ne négocie/avec *MOI* !'))
V('h3', (0, 1.22, 'Alors ji ti donne/la *moitié*.'), (1.24, 2.31, 'Et ti mets/la *CLIM* !'))
V('i2', (0, 1.18, 'Et y a même pas/de *chargeur*,'), (1.20, 1.91, 'le *bâtard* !'))
V('c3', (0, 1.5, 'Mais je suis/la *MORT !*'))
V('i3', (0, .55, 'Frère…'), (.57, 1.33, 't’as *UNE* étoile !'))
V('h4', (0, 1.54, 'Ah… ci pour ça.'))
V('c4', (0, .70, 'Alors…'), (.72, 1.99, 'je prends le *PETIT* !'))
V('h5', (0, .66, '*Prends-li !*'), (.68, 1.49, 'Il mange *trop* !'))
V('i4', (0, .59, '{\\fs124}*HADJ !*'))
V('c5', (0, .98, 'Et je garde…'), (1.0, 1.79, 'votre *THÉ*.'))
V('h6', (0, .72, 'Mon thé ?'), (.74, 1.84, 'Ti touches à/mon *THÉ* ?!'))
V('n3', (0, .66, 'Oh non…'), (.68, 1.9, 'Il a touché/au *THÉ* du Hadj.'))
V('n6', (0, .58, 'Le petit…'), (.60, 1.32, 'il *CONDUIT* ?!'))
V('n5', (0, .56, 'Attention…'), (.58, 1.19, 'le *PANNEAU* !'))
V('c8', (0, .95, 'Aïe…'), (.97, 2.18, 'ma *CASQUETTE* !'))
V('n7', (0, .46, 'Oh là…'), (.48, 1.5, 'il *REVIENT* !'))
V('i9', (0, .50, 'Hadj !'), (.52, 1.85, 'C’est laquelle,/la pédale du *FREIN* ?!'))
V('h10', (0, .82, 'Ji sais pas !'), (.84, 1.88, 'Ji prends/li *BUS* !'))
V('c6', (0, 1.56, 'Vous n’arriverez/*JAMAIS !*'))
V('i5', (0, 1.16, 'Hadj ! Attrape/ma *CLAQUETTE* !'))
V('n4', (0, .50, 'Non…'), (.52, 1.52, 'Il va pas faire *ÇA* ?!'))
V('h7', (0, .80, '{\\fs116}*CLAQUETTE…*'), (.82, 1.7, '{\\fs128}*CÉLESTE !*'))
V('c7', (0, .62, 'Attendez !'), (.64, 1.76, 'La course/est *GRATUITE* !'))
V('h8', (0, .84, 'Ah non !'), (.86, 1.9, '*TROP TARD !*'))
V('i6', (0, .70, '*Une* étoile.'), (.72, 1.78, 'Chauffeur *agressif*.'))
V('h9', (0, .38, 'Toi,'), (.40, 1.40, 'ti rentres/*à PIED* !'))
V('h11', (0, .82, 'Bon…'), (.84, 1.98, 'ji a *FAIM*, moi.'))
V('i7', (0, .62, 'T’inquiète !'), (.64, 1.78, 'J’ai commandé/à *manger* !'))
V('i8', (0, .50, 'Hadj…'), (.52, 1.96, 'J’ai commandé/le *MAUVAIS* resto.'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
