# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('n1', (0, 1.12, '*Le Hadj* contre *ÇA*,'), (1.14, 2.86, 'le clown le plus *flippant*/du monde !'))
V('c1', (0, 1.08, 'Moi, je suis…'), (1.10, 1.92, '{\\fs150}*ÇA !*'))
V('h1', (0, .36, 'Ça ?'), (.38, 1.08, 'Ça *quoi* ?'))
V('n2', (0, .62, '*Trois heures* du matin.'), (.64, 1.12, 'Il pleut.'), (1.14, 2.86, 'Et la *claquette* du Hadj/tombe dans les *égouts* !'))
V('n3', (0, .48, 'Et là…'), (.50, 1.98, 'y’a *deux yeux jaunes*/qui le regardent !'))
V('c2', (.34, 1.34, 'Bonsoir, *le Hadj* !'), (1.36, 2.40, 'Tu veux un *ballon* ?'))
V('h2', (0, 1.06, 'Ji veux *pas* di ballon !'), (1.08, 2.10, 'Ji veux *ma claquette* !'))
V('n4', (0, .96, 'Oh *le bâtard* !'), (.98, 2.20, 'Il l’a attrapé/par *le pied* !'))
V('h3', (0, 1.02, 'Ça sent *li pied*,'), (1.04, 1.74, '*chez toi*.'))
V('c3', (0, 1.76, 'De quoi *tu as peur*,/le Hadj ?'))
V('n5', (0, 1.90, '*ÇA* se transforme/en ta *pire peur* !'))
V('h4', (0, .44, '*Lui* ?'), (.46, 1.55, 'Ji l’ai *déjà tapé*.'))
V('n6', (0, .38, 'Attends…'), (.40, 1.64, 'en *facture*/*d’électricité* ?!'))
V('h5', (0, 1.50, '*Quatre-vingt mille*/dinars ?!'))
V('n7', (0, .56, 'Oh non.'), (.58, 1.72, 'Il a *énervé* le Hadj.'))
V('n8', (0, 1.50, 'Il a mordu…/une *théière* ?!'))
V('c5', (0, .32, '*Hein ?!*'), (.34, .88, 'Il est *où* ?!'))
V('n9', (0, .78, '*Téléportation* !'), (.80, 1.50, 'Il est *derrière* !'))
V('h6', (0, 1.24, 'Ji souis *là*.'))
V('h7', (0, .98, '*Souffle di thé* !'), (1.00, 1.88, '*Première forme* !'))
V('n10', (0, 1.52, 'Putain,/il devient *géant* !'))
V('c6', (0, 1.50, '{\\fs104}Je vais te *DÉVORER !*'))
V('h8', (0, .72, '{\\fs130}*Stop.*'))
V('n11', (0, .80, 'Il a *arrêté le temps* !'), (.82, 2.50, 'Et il finit *son thé*,/tranquille !'))
V('h9', (0, 1.60, 'Gifle di/{\\fs112}*GRAND-PÈRE !*'))
V('c7', (0, 2.10, '*NON ! NON ! NON !*'))
V('n12', (0, 1.44, 'Il l’a envoyé/sur *la lune* !'))
V('c8', (0, .92, 'Un *ballon*, monsieur ?'), (.94, 1.62, 'S’il vous plaît !'))
V('h10', (0, .72, 'Et *ma facture* ?'), (.74, 1.62, 'Ci *toi* qui paye !'))
V('n13', (0, 1.62, 'Et toi, *ÇA* se transforme/*en quoi* devant toi ?'), (1.64, 2.60, 'Dis-le *en commentaire* !'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
