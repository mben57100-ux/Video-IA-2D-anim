# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = [('n', 0.12, 2.28, BAS, "Si une *femme en blanc*/monte dans ta voiture…"),
 ('n', 2.46, 4.22, BAS, "ne la regarde *surtout pas*/dans le rétro."),
 ('p', 5.85, 6.72, BAS, "Ferme la *bouche*…"),
 ('p', 6.76, 8.02, BAS, "ça sent le *cimetière*."),
 ('n', 8.15, 8.72, BAS, "Attends…"),
 ('n', 8.78, 9.85, BAS, "On revient *en arrière*."),
 ('n', 10.10, 11.72, BAS, "*1981*."),
 ('n', 11.78, 12.66, BAS, "Même *route*."),
 ('n', 12.74, 13.74, BAS, "Même *virage*."),
 ('n', 13.86, 15.40, BAS, "Elle l’a *jamais vu*/arriver."),
 ('n', 15.48, 16.36, BAS, "Et depuis…"),
 ('n', 16.43, 18.32, BAS, "la *Dame Blanche* veut pas/mourir *toute seule*."),
 ('n', 18.50, 19.44, BAS, "Elle te *suit*."),
 ('n', 19.52, 20.80, BAS, "Elle rampe/sur *ton toit*."),
 ('n', 20.86, 22.12, BAS, "Elle colle son *visage*…"),
 ('n', 22.20, 23.05, BAS, "à *ta vitre*."),
 ('n', 23.15, 25.60, BAS, "N’importe qui serait déjà/*mort de peur*."),
 ('n', 25.74, 27.08, BAS, "*Zeyro*, lui…"),
 ('n', 27.16, 28.42, BAS, "il met les *essuie-glaces*."),
 ('p', 28.50, 29.35, BAS, "*Bouge*."),
 ('p', 29.40, 30.48, BAS, "Je vois pas la *route*."),
 ('n', 30.55, 31.90, BAS, "Alors elle attrape/le *volant* !"),
 ('p', 34.35, 37.20, BAS, "Tu vas *mourir*…/avec *moi*…"),
 ('p', 37.35, 38.95, BAS, "Pas ce *soir*."),
 ('p', 39.05, 40.30, BAS, "J’ai *match*, demain."),
 ('n', 40.48, 41.95, BAS, "Elle se *retourne*…"),
 ('n', 42.03, 42.85, BAS, "et cette fois…"),
 ('n', 42.92, 44.40, BAS, "c’est *lui*/qui a *disparu*."),
 ('p', 44.50, 45.30, BAS, "*Bouh*."),
 ('n', 46.05, 47.45, BAS, "Mauvaise *voiture*."),
 ('n', 47.57, 48.50, BAS, "Mauvais *gars*."),
 ('p', 48.60, 50.50, BAS, "T’as rayé…/*ma caisse*."),
 ('p', 54.35, 55.90, BAS, "{\\fs100}*Ryoiki…*"),
 ('p', 55.95, 58.50, BAS, "{\\fs112}*TENKAI !!!*"),
 ('n', 58.65, 60.25, BAS, "L’*extension du territoire* !"),
 ('n', 60.33, 61.40, BAS, "Un *trou noir* !"),
 ('n', 61.50, 62.60, BAS, "Rien n’en *sort*."),
 ('n', 62.70, 63.75, BAS, "Ni la *lumière*…"),
 ('n', 63.83, 64.80, BAS, "ni *elle*."),
 ('p', 66.35, 67.35, BAS, "*Derrière* toi."),
 ('n', 100.08, 101.30, BAS, "Et là… elle *attaque* !"),
 ('p', 102.24, 103.05, BAS, "*Raté*."),
 ('p', 170.30, 171.25, BAS, "Encore *raté*."),
 ('p', 107.22, 108.55, BAS, "Tu vas *crever* ici !"),
 ('p', 166.12, 167.40, BAS, "T’aurais pas dû/faire *ça*."),
 ('p', 120.32, 121.25, BAS, "À mon *tour*."),
 ('p', 104.45, 105.33, BAS, "C’est *tout* ?"),
 ('n', 106.02, 107.15, BAS, "Elle l’a *touché* !"),
 ('p', 109.32, 110.02, BAS, "Bon…"),
 ('p', 110.06, 111.35, BAS, "là, tu m’as *saoulé*."),
 ('p', 128.42, 130.42, BAS, "{\\fs124}*RYÛKEEEEN !!!*"),
 ('n', 142.72, 143.86, BAS, "Elle a *atterri*…"),
 ('n', 143.90, 145.08, BAS, "dans le département/*d’à côté*."),
 ('n', 150.08, 151.75, BAS, "*Trois heures*/plus tard…"),
 ('p', 74.70, 76.00, BAS, "Allez, *monte*."),
 ('p', 76.10, 78.05, BAS, "Et mets ta *ceinture*,/cette fois."),
 ('p', 78.20, 79.42, BAS, "Ça fait *douze balles*."),
 ('p', 79.50, 80.70, BAS, "Et claque pas la *portière*."),
 ('n', 80.85, 82.85, BAS, "Dis-moi la légende/de *ton pays*."),
 ('n', 82.98, 84.75, BAS, "Et ce soir, en voiture…"),
 ('n', 84.90, 86.38, BAS, "regarde ton *rétro*.")]
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])]
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
