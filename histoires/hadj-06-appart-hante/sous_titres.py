# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('n1', (0, 1.28, '*Le Hadj* vient de louer/l’appart…'), (1.30, 2.49, 'le plus *hanté* d’Alger !'))
V('h1', (0, .98, '*Deux mille* dinars ?'), (1.00, 1.55, 'Ji *prends*.'))
V('n2', (0, 1.16, '*Douze locataires*/avant lui.'), (1.18, 2.25, 'Aucun n’a tenu/*une nuit* !'))
V('n2b', (0, 1.74, 'Même *les cafards*/ont déménagé !'))
V('j1', (0, 1.16, 'Sors de *chez moi* !'))
V('h2', (0, .62, 'Hé oh !'), (.64, 2.26, 'Ji payé la *caution*, moi !'))
V('n3', (0, 1.36, 'Ce jnoun a/*trois cents ans* !'), (1.38, 2.32, 'Il traverse *les murs*,'), (2.34, 3.10, 'il ne dort *jamais*,'), (3.12, 4.08, 'il a fait fuir/*tout l’immeuble*,'), (4.10, 5.80, 'et même le *propriétaire*,/il paraît que…'))
V('h3', (0, .62, 'Le *narrateur*…'), (.64, 1.42, '*Ferme ta gueule.*'), (1.44, 2.20, 'Tu me *soûles* !'))
V('n4', (0, 1.34, '*Pardon*, le Hadj.'))
V('j2', (0, 1.60, 'Je vais te *dévorer*,'), (1.62, 2.35, 'vieillard !'))
V('h4', (0, 1.28, 'Baisse d’un ton, *bâtard* !'), (1.30, 2.05, 'Y’a *les voisins* !'))
V('n5', (0, .84, 'Il *esquive* tout,'), (.86, 2.40, 'sans renverser/une goutte de *thé* !'))
V('j3', (0, 1.88, 'Cette nuit,/tu *meurs ici* !'))
V('n6', (0, 1.20, 'Attends, il/*pose son thé* ?'), (1.22, 2.57, 'Il ne pose *jamais*/son thé !'))
V('h5', (0, 1.98, '{\\fs112}*KAAA…*'), (2.0, 4.60, '{\\fs112}*MÉÉÉ…*'))
V('h6', (0, .80, '{\\fs112}*HADJ…*'), (.82, 3.74, '{\\fs130}*MÉHAAA !*'))
V('n7', (0, .62, '*Putain !*'), (.64, 2.05, 'Il a traversé/*tout l’immeuble* !'))
V('j4', (0, 1.37, '*Pardon*, monsieur/le Hadj…'))
V('n8', (0, 1.70, 'Depuis, l’appartement/est toujours *hanté*.'), (1.72, 3.17, 'Mais c’est le jnoun/qui *paie le loyer* !'))
V('h7', (0, .40, 'Hé !'), (.42, 1.85, 'T’as oublié/*sous le canapé* !'))
V('n9', (0, 1.24, 'Et toi, tu aurais/*tenu une nuit* ?'), (1.26, 2.11, 'Dis-le *en commentaire* !'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
