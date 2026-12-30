# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('n0', (0, .54, 'Le *Hadj*…'), (.56, 1.74, 'contre *Aïcha Kandicha* !'))
V('n1', (0, 1.42, 'Si *une femme* t’appelle/la nuit, au bord de l’eau…'), (1.44, 2.86, 'regarde jamais/*ses pieds* !'))
V('h1', (0, .48, '*Chut.*'), (.50, 1.64, 'Ti fais fuir/li *poissons*.'))
V('n2', (0, 1.10, '*Aïcha Kandicha* !'), (1.12, 3.08, 'La djinnia la plus/*flippante* du Maghreb !'))
V('n3', (0, 1.02, 'Elle est *magnifique*…'), (1.04, 2.62, 'et tous ceux qui l’ont suivie/ont *disparu*.'))
V('k2', (0, 1.1, '*Regarde-moi…*'))
V('n4', (0, .84, '*Putain*, elle est où ?!'), (.86, 1.90, '*Le Hadj*… elle est où ?!'))
V('h2', (0, 1.0, '*Derrière moi.*'))
V('h3', (0, 1.66, 'Mais ma fille…/ti as di *sabots* !'), (1.68, 2.64, 'Ti travailles/à la *ferme* ?'))
V('n5', (0, .72, 'Oh, *sa bouche* !'), (.74, 3.30, 'Le Hadj, sa bouche/elle s’ouvre *jusqu’au ventre* !'))
V('k3', (0, 1.50, 'Je vais te *noyer*,/vieillard !'))
V('n6', (0, 1.55, 'De là-dessous, *personne*/remonte jamais.'))
V('h4', (0, 1.0, 'Elle est *bonne*, hein.'))
V('h8', (0, .42, 'Allez.'), (.44, 1.36, '{\\fs104}*Invocation !*'))
V('p1', (0, 1.88, 'Qui ose déranger/le *Prince du tonnerre* ?!'))
V('h9', (0, 1.52, 'Toi. Touche *ma canne*,/on *fusionne*.'))
V('p2', (0, 1.66, 'Moi ? Fusionner avec/un vieux en *claquettes* ?'), (1.68, 2.38, '*Jamais !*'))
V('p3', (0, 1.25, 'Bon… une *seule* fois.'))
V('r1', (0, 1.66, 'Ni *le Hadj*,/ni *le Prince*…'), (1.68, 2.86, '{\\fs112}Moi, ci *RAADJ !*'))
V('n10', (0, .95, 'Oh *la folie* !'), (.95, 1.60, 'Le *Sharingan*…'), (1.62, 2.52, 'et le *Rinnegan* !'))
V('n11', (0, .82, 'Il *esquive* tout,'), (.84, 1.75, 'avec son *thé* à la main !'))
V('r2', (0, 1.18, '{\\fs100}L’œil *rouge !*'))
V('r3', (0, 1.14, '{\\fs100}L’œil *violet !*'))
V('r5', (0, 1.29, '{\\fs100}*Les mille oiseaux !*'))
V('r4', (0, .62, '{\\fs112}Finale…'), (.64, 1.34, '{\\fs124}*CLAQUETTE !*'))
V('n8', (0, 1.40, 'Grillée comme/une *merguez* !'))
V('k4', (0, .62, '*Pardon…*'), (.64, 2.30, 'J’appelle plus personne,/c’est *promis*.'))
V('h7', (0, 1.0, 'Tiens, mets ti *claquettes*.'), (1.02, 1.88, 'Ti vas attraper *froid*.'))
V('p4', (0, 1.95, 'Cette fusion… on n’en parle/à *personne*.'))
V('n9', (0, 1.10, 'Et toi, si elle/*t’appelle* ce soir…'), (1.12, 1.90, 'tu *réponds* ?'))
V('k5', (0, .55, '*Viens…*'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
