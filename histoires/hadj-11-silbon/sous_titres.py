# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX, NEUF
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k] if k in NEUF else vers(VX[k]), *l, y=y)
V('n1', (0, 1.0, 'Il siffle *la nuit*…'), (1.02, 2.3, 'dans *l’oreille*/du Hadj !'))
V('h1', (0, 1.35, 'Ci qui, ça,/qui *siffle*…'), (1.37, 2.94, 'à *trois heures*/di matin ?!'))
V('n2', (0, .72, '*EL SILBÓN !*'), (.74, 1.75, 'Si tu l’entends *loin*…'), (1.77, 2.97, 'c’est qu’il est/*DERRIÈRE TOI !*'))
V('s1', (0, 1.0, 'Ton dernier *souffle*…'), (1.02, 1.88, 'est à *MOI* !'))
V('h2', (0, .43, 'Hé !'), (.45, 1.27, 'Regarde *tis pieds* !'), (1.29, 2.32, 'Ji viens di *laver* !'))
V('s2', (0, .37, 'Ah…'), (.39, .95, 'pardon.'))
V('n3', (0, .38, 'Attends…'), (.4, 1.41, 'il s’est *EXCUSÉ* ?!'))
V('s4', (0, 1.97, 'Mais… je suis un *MONSTRE*,/moi !'))
V('h3', (0, .78, '*Ma télé !*'), (.8, 2.19, 'Y’a *li match*, demain !'))
V('n4', (0, .7, 'Oh non.'), (.72, 2.14, 'Fallait pas toucher/à la *TÉLÉ* !'))
V('n5', (0, .93, 'Il l’a passé…'), (.95, 1.99, 'à travers le *MUR* !'))
V('n6', (0, .36, 'Attends…'), (.38, 1.6, 'il prend/les *ESCALIERS* ?!'))
V('h7', (0, 1.55, 'Oui, oui… *j’arrive* !'), (1.57, 2.48, '*Mis genoux !*'))
V('s3', (0, 1.25, 'Je vais te *briser*…'), (1.27, 2.22, 'les *OS* !'))
V('h9', (0, .86, 'Ti l’as *cherché*…'), (.88, 2.05, '{\\fs108}Mode… *HADJMITE !*'))
V('n11', (0, .26, '*Putain !*'), (.28, 1.7, 'Il a *NEUF QUEUES* !'))
V('n14', (0, 1.89, 'Et il a même pas/renversé son *CAFÉ* !'))
V('s5', (0, .62, '*Pitié* !'), (.64, 1.97, 'Je siffle *PLUS* !'))
V('n13', (0, .62, 'Oh non…'), (.64, 1.87, 'la voiture/du *VOISIN* !'))
V('h10', (0, 1.45, '{\\fs116}*HADJ… SENGANE !*'))
V('n7', (0, 1.42, 'Tout ça…/pour une *TÉLÉ* !'))
V('n8', (0, 1.47, 'Depuis, il siffle/*toujours*…'), (1.49, 3.0, 'mais c’est sa/*COCOTTE-MINUTE* !'))
V('h5', (0, 1.55, 'Hé ! *Baisse li feu* !'), (1.57, 2.54, 'Ça va *coller* !'))
V('n9', (0, 2.15, 'Envoie ça à celui qui/*siffle la nuit* chez toi.'))
V('h6', (0, 1.1, 'Hé…'), (1.12, 2.34, 'ci *qui*, ça ?!'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(*q)] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
