# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = [('n', .06, 1.72, BAS, '*Le Hadj* s’est fait masser/par *un jnoun*'), ('n', 1.74, 3.10, BAS, 'et il lui a mis/*une étoile* !'),
 ('p', 3.16, 3.80, 1660, '*Plus fort* !'), ('p', 3.82, 5.15, 1660, 'Ti masses comme/oune *crevette* !'),
 ('n', 5.30, 6.18, BAS, 'Les anciens disent :'), ('n', 6.20, 7.50, BAS, 'jamais au hammam/*après minuit*.'), ('n', 7.52, 9.25, BAS, '*Le Hadj* il y va/parce que *c’est vide* !'),
 ('p', 9.36, 10.90, BAS, '*Pas di monde* !/Pas di gosses !'), ('p', 10.92, 11.77, BAS, 'La *belle vie* !'),
 ('n', 13.33, 14.90, BAS, 'Hadj…/regarde *ses pieds* !'),
 ('p', 15.20, 15.80, BAS, 'Ouh là !'), ('p', 15.82, 17.25, BAS, 'Faut couper/*li zongles* mon fils !'),
 ('p', 17.34, 19.33, BAS, 'Ton masseur il a/di *pieds di chèvre* !'),
 ('p', 19.62, 20.72, 1660, 'Comme *ceux-là* ?'),
 ('p', 21.98, 23.22, BAS, 'Ci oune *famille*/ou quoi ?'), ('p', 23.24, 24.12, BAS, '*Rimbourse-moi* !'),
 ('n', 24.25, 25.95, BAS, 'Toute la vapeur/se transforme en *jnouns* !'), ('n', 25.97, 27.95, BAS, 'Et *le Hadj* il a même pas/posé *sa serviette* !'),
 ('p', 28.02, 29.40, BAS, '*Souffle di l’eau* !'),
 ('n', 29.60, 31.75, BAS, '*Le Hadj* il a sorti/*un dragon* d’un seau d’eau !'),
 ('p', 31.85, 32.72, BAS, '*Viens là* toi !'), ('p', 32.74, 33.78, BAS, 'Ji vais ti *frotter* !'),
 ('n', 33.85, 35.08, BAS, 'Vas-y *Hadj*,/*frotte-le* !'), ('n', 35.10, 36.48, BAS, 'Regarde, il ressort/*tout propre* !'),
 ('p', 36.55, 37.93, 1660, 'Extension di *territoire* !'), ('p', 37.97, 39.40, BAS, '*Savon di Marseille* !'),
 ('n', 39.85, 40.75, BAS, 'Tout le monde *glisse* !'), ('n', 40.77, 42.36, BAS, 'Personne tient debout/*contre le Hadj* !'),
 ('p', 42.85, 44.45, BAS, 'Qui a éteint/*MON FEU* ?'),
 ('p', 44.58, 45.76, BAS, 'Tu peux monter/*li chauffage* ?'), ('p', 45.78, 46.72, BAS, 'Ji *froid* moi !'),
 ('n', 46.85, 48.08, BAS, 'Il lui vide *cent litres*'), ('n', 48.10, 49.18, BAS, 'd’eau *bouillante*/sur la tête !'),
 ('p', 49.25, 50.85, BAS, 'Ahhh !'), ('p', 50.87, 52.35, BAS, 'Enfin l’eau/elle est *chaude* !'),
 ('n', 52.45, 53.12, 1660, 'Oh le *bâtard*…'), ('n', 53.14, 54.50, 1660, 'il a mouillé/*la chachiya du Hadj* !'),
 ('p', 54.55, 55.55, 1660, 'Ma *chachiya* !'), ('p', 55.57, 56.66, 1660, 'Elle itait *propre* !'),
 ('n', 56.78, 58.00, BAS, 'Regarde *la claquette*/*du Hadj* !'), ('n', 58.02, 59.08, BAS, 'Elle est en train/de *fumer* !'),
 ('p', 59.15, 60.50, BAS, 'Technique di *Hadj* !'), ('p', 60.68, 62.80, BAS, '{\\fs112}*CLAQUETTE*/{\\fs112}*MOUILLÉÉÉÉE !!!*'),
 ('n', 64.08, 65.42, BAS, '*Le Hadj* l’a renvoyé *direct*'), ('n', 65.44, 66.60, BAS, 'dans *sa chaudière* !'),
 ('p', 66.96, 68.10, 1660, 'Massage *ci bien*.'), ('p', 68.12, 69.05, 1660, 'Mais li gant *i gratte*.'), ('p', 69.07, 69.78, 1660, '*Oune étoile* !'),
 ('n', 69.86, 71.86, BAS, 'Et toi, t’es avec *le Hadj*/ou avec *les jnouns* ?'), ('n', 71.88, 72.92, BAS, 'Dis-le *en commentaire* !'),
 ('p', 72.95, 74.60, 1660, 'Et frottez bien/*li coins* !')]
# corps à corps : temps vidéo directs
F = [('n', 56.60, 57.92, BAS, 'Fallait pas toucher/*au Hadj* !'), ('p', 59.42, 59.98, 1660, '*Ci tout* ?'), ('p', 60.00, 61.40, 1660, 'Ma pitite fille/i tape *plus fort* !'),
 ('n', 61.42, 62.24, BAS, 'Allez *Hadj* !'), ('n', 62.26, 62.92, BAS, '*Le genou* !'), ('n', 62.94, 63.80, BAS, '*La mâchoire* !'),
 ('n', 64.02, 65.08, BAS, 'Il le *démonte* !'), ('n', 65.10, 66.18, 1630, 'Il le *démonte* !'), ('n', 66.20, 67.22, BAS, 'C’est qui *le patron* ?'), ('p', 67.34, 68.14, 1660, '{\\fs104}*Li Hadj !*')]
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] + [e for q in F for e in ev(*q)]
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
