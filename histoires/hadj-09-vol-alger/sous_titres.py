# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('n1', (0, 1.50, 'Sur le *vol de nuit*/pour Alger…'), (1.52, 3.34, 'ne prends *JAMAIS*/le *siège 13* !'))
V('j1', (0, .86, '*Ouvre-moi*…'))
V('h1', (0, 1.89, 'Hé ! Ci *complet*, ici !'))
V('n2', (0, 1.20, 'Il lui a fermé/*le store*…'), (1.22, 2.12, '*dans la gueule !*'))
V('n3', (0, 1.14, 'Tout commence/à *l’aéroport*.'), (1.16, 3.07, 'Sa valise fait/*cinquante-huit kilos* !'))
V('h2', (0, .94, '*Cinquante-huit* ?'), (.96, 2.29, 'Ci li poids/di *l’amour* !'))
V('n4', (0, .68, 'Dans l’avion,'), (.70, 2.41, '*une main* se pose/sur son accoudoir…'))
V('h3', (0, 1.75, 'Hé ! L’accoudoir,/ci *à moi* !'))
V('n5', (0, .92, 'La lumière *s’éteint*.'), (.94, 2.85, 'Et là… tout l’avion,/c’est des *JNOUNS* !'))
V('h4', (0, .56, '*Assis* !'), (.58, 2.19, 'L’avion, *il vole encore* !'))
V('p1', (0, 1.16, 'Ici votre *commandant*…'), (1.18, 2.70, 'on n’atterrira/*JAMAIS !*'))
V('n6', (0, 1.36, '*Putain* !/L’avion *tombe* !'), (1.38, 2.30, 'Tout le monde *flotte* !'))
V('h5', (0, .62, '*Mon thé !*'), (.64, 2.62, 'Toi, ti vas mi/*rembourser li billet* !'))
V('p2', (0, 1.50, 'Ha ! C’est tout,/*vieillard* ?!'))
V('h9', (0, .96, 'Ti l’as *cherché*…'), (.98, 2.05, 'Mode…/*HADJMITE !*'))
V('n11', (0, .60, '*Putain* !'), (.62, 1.75, 'Il a *NEUF QUEUES* !'))
V('h10', (0, 1.50, '{\\fs112}*HADJ… SENGANE !*'))
V('n12', (0, 1.12, 'Allez, au revoir/*commandant* !'))
V('n7', (0, .80, 'Le Hadj !'), (.82, 2.53, 'On va s’écraser/sur *ALGER* !'))
V('h6', (0, .44, 'Bon !'), (.46, 1.25, 'Ji *m’en occupe*.'))
V('n8', (0, 1.24, 'Attends… il/*porte l’avion* ?!'), (1.26, 2.10, '*À UNE MAIN ?!*'))
V('h7', (0, .78, 'Atterrissage…'), (.80, 1.70, '{\\fs112}*À LA MAIN !*'))
V('n9', (0, .94, 'Et là, les *jnouns*…'), (.96, 2.30, 'ils *applaudissent* !'))
V('h8', (0, 1.76, '*Restez assis*,/bande d’ânes…'), (1.78, 2.65, '*RESTEZ ASSIS !*'))
V('n10', (0, 2.00, 'Et toi, si on te donne/le *siège 13*…'), (2.02, 2.80, '*ferme le store*.'))
V('j2', (0, 1.0, '*Ouvre-moi*…'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
