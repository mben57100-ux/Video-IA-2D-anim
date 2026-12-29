# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('n1', (0, .94, 'La nuit du *31*,'), (.96, 2.32, 'si une voix te souhaite/*bonne année*…'), (2.34, 3.42, 'ne réponds *JAMAIS* !'))
V('j1', (0, 1.14, '*Bonne année*…'))
V('h1', (0, 1.02, '*Ferme ta gueule* !'), (1.04, 2.06, 'Ji *dors*, moi !'))
V('n2', (0, .70, 'Il a *répondu* !'), (.72, 2.25, '*Putain*, le Hadj/a *RÉPONDU* !'))
V('n3', (0, 1.12, 'Chaque *réveillon*,/les jnouns'), (1.14, 2.50, 'choisissent une maison/pour *faire la fête*.'), (2.52, 3.82, 'Et cette année,/c’est *la sienne* !'))
V('j2', (0, 1.15, '{\\fs112}*SURPRISE !*'))
V('h2', (0, .84, 'Ci *pas ici* !'), (.86, 1.88, 'Ci au *troisième* !'))
V('n4', (0, 1.17, 'Ils passent/par *les murs* !'))
V('n5', (0, .92, 'La musique *à fond*,'), (.94, 1.90, 'les confettis partout,'), (1.92, 3.22, 'ils ont même/vidé *le frigo* !'))
V('h3', (0, .76, 'Hé ! *Hé !*'), (.78, 2.19, 'Enlève tis *sabots*/di *mon tapis* !'))
V('n6', (0, 1.72, 'Et là… y en a un/qui a *bu son thé*.'))
V('h4', (0, .68, '*Qui*…'), (.70, 1.02, '*Qui* a bu…'), (1.04, 2.32, '*MON THÉ* ?!'))
V('j3', (0, 1.06, 'Pardon, *tonton*…'))
V('n4b', (0, 1.79, '*Putain* !/Il est *ÉNORME* !'))
V('j4', (0, 1.26, 'À *minuit*, vieillard…'), (1.28, 2.40, 'je prends/*ton ÂME* !'))
V('n7', (0, 1.53, 'Le Hadj !/*Fais quelque chose* !'))
V('j5', (0, .50, '{\\fs130}*CINQ !*'), (.52, .88, '{\\fs130}*QUATRE !*'), (.90, 1.34, '{\\fs130}*TROIS !*'), (1.36, 1.78, '{\\fs130}*DEUX !*'))
V('h5', (0, .60, '*Minuit*,'), (.62, 2.02, 'ci *MOI* qui décide !'))
V('n8', (0, 1.42, 'Attends… il a/*arrêté le TEMPS* ?!'))
V('n8b', (0, .84, 'Personne ne bouge…'), (.86, 1.45, '*sauf lui !*'))
V('h8', (0, .66, 'Et ça,'), (.68, 1.84, 'ci *à moi* !'))
V('h6', (0, .70, 'Allez !'), (.72, 1.67, '{\\fs112}*BONNE ANNÉE !*'))
V('n9', (0, .68, 'Les *jnouns*…'), (.70, 2.45, 'c’est devenu/*le feu d’artifice* !'))
V('n10', (0, 1.60, 'Et tout *Alger*/applaudit !'))
V('h7', (0, .72, '*Voilà* !'), (.74, 1.92, 'Ji peux *dormir*, là ?'))
V('n11', (0, .46, 'Et toi,'), (.48, 2.12, 'si quelqu’un t’écrit/*bonne année* en commentaire…'), (2.14, 3.24, 'surtout,/*ne réponds pas*.'))
V('j6', (0, 1.2, '*Bonne année*…'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
