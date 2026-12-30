# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('n1', (0, 1.90, 'Le *prof des jnouns*/a convoqué *le Hadj*…'), (1.92, 2.66, '*à minuit*.'), (2.68, 3.52, '*Mauvaise* idée !'))
V('p1', (0, .98, 'Monsieur *le Hadj*…'), (1.0, 2.68, 'votre petit/est *NUL !*'))
V('h1', (0, .50, '*Nul* ?'), (.52, 1.64, 'Ti as vu *ta tête*, toi ?!'))
V('n2', (0, .94, 'Une heure *avant*…'), (.96, 2.48, 'le petit jnoun/cache *son bulletin*.'), (2.50, 3.2, '*Sous le tapis* !'))
V('h2', (0, 1.43, 'Hé ! *Ci quoi*, ça ?'))
V('e1', (0, 1.25, 'C’est… c’est/*de la pub* !'))
V('h3', (0, .72, '*Deux sur vingt* ?!'), (.74, 1.71, 'En *FAIRE PEUR* ?!'))
V('n3', (0, .78, 'Et le *bâtard*…'), (.80, 2.26, 'il a imité/*sa signature* !'))
V('h4', (0, 1.90, 'Ji signe pas/avec *un cœur*, moi !'))
V('h5', (0, .60, '*Toi…*'), (.62, 2.0, 'Attends qu’on rentre/*à la maison* !'))
V('e2', (0, 1.45, 'Mais… on *EST*/à la maison !'))
V('h6', (0, 1.12, 'Bon. Alors, *on sort*.'))
V('n4', (0, .92, 'Le *lycée des jnouns*…'), (.94, 2.55, 'personne n’en ressort/*vivant* !'))
V('h7', (0, 2.62, 'À ton âge, ji marchais/*40 kilomètres* pour l’école !'), (2.64, 3.12, '*Pieds nus* !'), (3.14, 3.90, 'Dans *la neige* !'))
V('n5', (0, 1.22, 'Euh… *le Hadj* ?'), (1.24, 2.24, 'T’habitais *en face*.'))
V('h8', (0, 1.35, 'Ti veux *une claquette*,/toi ?!'))
V('p2', (0, 1.89, 'Ce petit ne fait peur/à *PERSONNE !*'))
V('h9', (0, .46, 'Et *toi* ?'), (.48, 1.48, 'Ti fais *peur à qui* ?'))
V('p3', (0, 1.48, '*À TOI, vieillard !*'))
V('n6', (0, .68, '*Putain* !'), (.70, 1.80, 'Il touche *le plafond* !'))
V('n7', (0, 1.55, 'Attends… il enlève/*sa CLAQUETTE* ?!'))
V('e3', (0, .86, 'Oh non…'), (.88, 1.85, '*PAS LA CLAQUETTE !*'))
V('n8', (0, .94, '*Tout le monde*/se barre !'), (.96, 1.73, 'Même *le prof* !'))
V('h10', (0, .76, '{\\fs112}*CLAQUETTE…*'), (.78, 2.10, '{\\fs100}*À TÊTE CHERCHEUSE !*'))
V('n9', (0, 1.05, 'Elle prend/*les VIRAGES* ?!'))
V('p4', (0, .44, 'Non !'), (.46, .94, 'Non !'), (.96, 1.58, '{\\fs112}*NON !*'))
V('n10', (0, .74, 'Depuis…'), (.76, 2.18, 'le proviseur,/c’est *le Hadj*.'), (2.20, 3.9, 'Et le prof…/il est *en colle* !'))
V('h11', (0, 1.24, 'Ti mi copies ça/*cent fois*,'), (1.26, 2.20, 'et *sans fautes* !'))
V('e4', (0, .60, '{\\fs112}*BOUH !*'))
V('h12', (0, 1.04, '*Mouais*.'), (1.06, 2.39, '*Trois sur vingt*,/pas plus.'))
V('n11', (0, 1.97, 'Envoie ça à celui qui/*cachait son bulletin*.'))
V('h13', (0, .56, 'Et *toi*…'), (.58, 2.0, 'il est où,/*ton bulletin* ?'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
