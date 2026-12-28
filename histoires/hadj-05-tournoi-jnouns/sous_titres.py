# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('n1', (0, 1.20, '*Le Hadj* s’est inscrit'), (1.22, 2.34, 'au tournoi le plus/*mortel du monde*…'), (2.36, 3.08, '*par erreur* !'))
V('b1', (0, .56, 'Ici…'), (.58, 1.90, 'tout le monde *meurt* !'))
V('h1', (0, .38, 'Bon.'), (.40, 1.62, 'Ils sont où,/les *dominos* ?'))
V('n2', (0, 1.50, 'Une heure avant,/il voit une *affiche* :'), (1.52, 2.24, 'grand *tournoi* !'), (2.26, 3.20, 'À gagner : un *mouton* !'))
V('h2', (0, .84, 'Li *dominos* ?'), (.86, 2.35, 'Ji souis *champion* !'))
V('n3', (0, 1.74, 'Sauf que c’est le/tournoi des *jnouns* !'))
V('n4', (0, .96, '*Premier combat* :'), (.98, 2.36, 'un monstre de/*trois cents kilos* !'))
V('m1', (0, 1.86, 'Je vais *t’écraser*,/le vieux !'))
V('n5', (0, .42, 'Attends…'), (.44, 1.50, 'il enlève ses/*claquettes* ?'))
V('n6', (0, .46, '*Putain !*'), (.48, 1.54, 'Elles pèsent *combien* ?!'))
V('h3', (0, .64, '*Cent kilos*.'), (.66, 1.42, '*Chacune*.'))
V('h8', (0, .66, '{\\fs112}*RAZEN…*'), (.68, 1.32, '{\\fs140}*HADJ !*'))
V('n7', (0, .68, 'Il l’a fait *tourner*'), (.70, 1.47, 'comme une *toupie* !'))
V('n8', (0, .96, '*Deuxième combat* :'), (.98, 2.34, 'le plus *rapide*/des jnouns !'))
V('v1', (0, 1.63, 'Personne ne m’a/*jamais touché* !'))
V('n9', (0, .76, 'Il *esquive* tout !'), (.78, 1.68, 'Les *yeux fermés* !'))
V('n10', (0, .44, 'Attends…'), (.46, 1.40, 'mais *il dort* ?!'))
V('n14', (0, .40, 'Attends…'), (.42, 1.34, 'le *Sharingan* ?!'))
V('h9', (0, .92, 'Ji *ti vois*,'), (.94, 1.57, 'mon *petit*.'))
V('h4', (0, .22, 'Hein ?'), (.24, .95, 'C’est *fini* ?'))
V('n11', (0, 1.18, '*Finale* : le champion.'), (1.20, 2.40, '*Mille ans*/sans perdre !'))
V('b2', (0, 2.05, 'Et ce n’est même pas/ma *forme finale* !'))
V('h5', (0, 1.90, 'Ci *long*, ton truc.'))
V('b3', (0, 1.33, '*Meurs*, vieillard !'))
V('n15', (0, .84, 'Et le *Rinnegan*,'), (.86, 1.45, 'en plus ?!'))
V('h10', (0, .80, '{\\fs130}*Dégage !*'))
V('h11', (0, 1.04, '*Les abonnés*…'), (1.06, 2.44, 'donnez-moi/votre *ki* !'))
V('n16', (0, 1.60, 'Tout le monde lui envoie/son *énergie* !'))
V('b5', (0, 1.44, 'Mais *c’est quoi*, ce truc ?!'))
V('h12', (0, .96, '{\\fs112}*GENKI…*'), (.98, 1.54, '{\\fs140}*HADJ !*'))
V('n12', (0, 1.30, '*Merci les abonnés* !'), (1.32, 2.34, 'Il en reste *plus rien* !'))
V('b4', (0, 1.19, '*Tu triches*, le Hadj !'))
V('h7', (0, 1.07, 'Joue, et *tais-toi*.'))
V('n13', (0, 1.40, 'Et toi, t’as donné/*ton ki* au Hadj ?'), (1.42, 2.66, 'Écris *« KI »*/en commentaire !'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
