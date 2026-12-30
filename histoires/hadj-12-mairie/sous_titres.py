# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('n1', (0, .98, 'Un seul coup/de *tampon*…'), (1.0, 2.35, 'et le Hadj est *MORT* !'))
V('n2', (0, 1.0, 'Il venait juste/prouver…'), (1.02, 2.05, 'qu’il est *VIVANT* !'))
V('n3', (0, .80, 'La *mairie*/des jnouns.'), (.82, 1.98, 'Ticket *666*.'), (2.0, 3.55, 'Il attend/depuis *MARDI* !'))
V('h1', (0, .60, '*Bonjour !*'), (.62, 2.78, 'Ji viens pour li/*certificat di vie* !'))
V('j1', (0, .66, 'Il manque…'), (.68, 1.66, 'une *photocopie*.'))
V('h2', (0, 1.22, 'Mais ji suis/divant toi !'), (1.24, 2.3, 'Ji *RESPIRE* !'))
V('j2', (0, .70, 'Vous avez/la *preuve* ?'), (.72, 1.68, 'En *DEUX*/exemplaires ?'))
V('n4', (0, 1.25, 'Oh… le *bâtard* !'))
V('j3', (0, 1.12, 'Pas de papier ?'), (1.14, 2.45, 'Alors… vous êtes/*MORT !*'))
V('n5', (0, .94, 'Attends…/son tampon,'), (.96, 2.2, 'il fait la taille/d’un *IMMEUBLE* !'))
V('n6', (0, .97, 'Non… *sa canne* !'), (.99, 2.2, 'Le Hadj,/*BOUGE DE LÀ !*'))
V('n7', (0, .72, 'Le Hadj… ?'), (.74, 1.50, 'Non. Non, non, non…'), (1.52, 2.35, '*pas lui.*'))
V('n8', (0, 1.36, '*LÈVE-TOI*, LE HADJ !'), (1.38, 2.5, '*LÈVE-TOI !*'))
V('j4', (0, .85, '*SUIVANT !*'))
V('h3', (0, 1.36, 'Hé ! Ci encore…'), (1.38, 2.6, '*MON* tour !'))
V('n9', (0, .86, 'IL EST *VIVANT* !'), (.88, 2.25, 'Le Hadj est *VIVANT* !'))
V('n13', (0, .72, 'Oh là là…'), (.74, 1.8, 'ça part en/*BASTON !*'))
V('h10', (0, .66, 'Ci *TOUT* ?!'))
V('n14a', (0, .98, 'Par la *CRAVATE* ?!'))
V('n14b', (0, .85, '{\\fs116}*COUP DE BOULE !*'))
V('h4a', (0, .84, '{\\fs124}*HADJ…*')); V('h4b', (0, .80, '{\\fs136}*FOU…*')); V('h4c', (0, .85, '{\\fs150}*MI !*'))
V('h5', (0, .95, 'Ji commence…'), (.97, 1.95, 'par la *FEUILLE* !'))
V('h6', (0, .95, '{\\fs116}*CISEAUX !*'))
V('n10', (0, .95, 'Il a coupé le tampon'), (.97, 1.75, '*EN DEUX !*'))
V('j5', (0, .98, 'Attendez… monsieur !'), (1.0, 1.95, 'On peut *s’arranger* !'))
V('n12', (0, .97, 'Attends…/il lui reste'), (.99, 1.75, 'la *PIERRE* !'))
V('h7', (0, 1.1, '{\\fs124}*PIERRE !*'))
V('h8', (0, .60, 'Tiens !'), (.62, 1.65, 'Ta *PHOTOCOPIE* !'))
V('n11', (0, .92, 'Envoie ça à celui'), (.94, 2.3, 'à qui il manque/*TOUJOURS* un papier !'))
V('j6', (0, .54, 'Monsieur…'), (.56, 1.98, 'il manque/la *signature*.'))
V('h9', (0, .40, 'Hé…'), (.42, 1.45, '{\\fs124}*PIERRE !*'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
