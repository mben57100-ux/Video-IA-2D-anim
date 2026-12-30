# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = [('n', .15, 1.78, BAS, 'Frérot si t’entends/un *mariage*'), ('n', 1.80, 2.86, BAS, 'en plein désert à/*trois heures du mat’*'), ('n', 2.88, 4.0, BAS, '*fais demi-tour*.'),
 ('p', 4.45, 5.95, BAS, 'Trop tard frérot/j’ai déjà *graillé*.'),
 ('n', 7.30, 8.05, BAS, '*Une heure* avant.'), ('n', 8.07, 9.72, BAS, 'Zeyro tombe *en panne*/en plein Sahara.'), ('n', 9.76, 10.45, BAS, 'Zéro *réseau*.'), ('n', 10.47, 11.10, BAS, 'Zéro *route*.'), ('n', 11.12, 11.90, BAS, 'La vraie *galère*.'), ('n', 11.93, 13.35, BAS, 'Et là il entend/des *youyous*.'),
 ('p', 13.45, 14.62, BAS, 'Oh ça sent/le *couscous*'), ('p', 14.64, 15.45, BAS, 'vas-y j’y vais.'),
 ('n', 17.10, 18.50, BAS, 'Tout le monde/le regarde *chelou*'), ('n', 18.52, 20.05, BAS, 'et ils connaissent déjà/*son blase*.'),
 ('p', 20.30, 21.65, BAS, '*Marhba Zeyro !*'),
 ('p', 21.85, 23.25, BAS, 'Wesh la *famille*/bien ou quoi ?'),
 ('p', 25.35, 26.1, BAS, '*Bismillah*.'),
 ('n', 28.50, 29.95, BAS, 'Fallait *pas* le dire/devant eux.'),
 ('p', 32.55, 33.98, 1660, 'C’est *TON* mariage.'),
 ('p', 35.55, 36.18, BAS, 'Hein ?'), ('p', 36.20, 37.25, BAS, 'Vas-y t’es *pas mon délire* toi.'),
 ('n', 37.50, 38.72, BAS, 'Ils sont *cent* sur lui !'), ('n', 38.74, 40.42, BAS, 'Et le mec il a même pas/lâché *son assiette* !'), ('n', 40.44, 41.75, BAS, 'Vas-y Zeyro/*régale-toi* !'),
 ('n', 46.90, 47.95, BAS, 'Oh le *bâtard*…'), ('n', 47.97, 49.30, BAS, 'il a éclaté/*le couscous* !'),
 ('p', 49.50, 50.70, BAS, 'Putain mon *couscous* !'), ('p', 50.72, 51.75, BAS, 'Là j’vais *t’éclater*.'),
 ('n', 52.00, 53.12, BAS, 'Là il est *vénère* !'), ('n', 53.14, 54.28, BAS, 'Il réveille *tout le désert* !'), ('n', 54.30, 55.6, BAS, 'Allez mon Zeyro/*éteins-le* !'),
 ('p', 57.40, 58.35, BAS, '{\\fs124}*SUNA…*'), ('p', 58.50, 60.45, BAS, '{\\fs124}*ARASHIIII !!!*'),
 ('n', 62.00, 62.86, BAS, 'Il l’a envoyé'), ('n', 62.88, 64.4, BAS, 'jusqu’à *Tamanrasset*/le mec !'),
 ('p', 66.80, 68.16, BAS, 'Soirée *éclatée*'), ('p', 68.18, 69.42, BAS, 'mais les gâteaux/*une dinguerie*.'),
 ('n', 69.50, 71.44, BAS, 'Et toi la mif t’as quoi/comme histoire de *jnouns* ?'), ('n', 71.46, 72.5, BAS, 'Balance *en commentaire* !'),
 ('p', 73.75, 75.1, 1660, 'À ce soir *mon mari*.')]
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])]
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
