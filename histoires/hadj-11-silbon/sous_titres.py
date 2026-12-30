# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers, VX
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
V = lambda k, *l, y=BAS: L('n' if k[0] == 'n' else 'p', VX[k], *l, y=y)
V('n1', (0, 1.75, 'Il siffle *sous la fenêtre*/du Hadj…'), (1.77, 2.93, 'à *trois heures* du matin.'), (2.95, 3.94, 'Mais il est *FOU*, lui ?!'))
V('h1', (0, 0.42, 'Hé !'), (0.44, 2.42, 'On siffle *pas la nuit*, ici !'))
V('s1', (0, 0.93, 'Je suis…'), (0.95, 1.73, '{\\fs104}*EL SILBÓN*.'))
V('h2', (0, 1.68, 'El *quoi*, ti dis ?'))
V('n2', (0, 0.68, 'La légende…'), (0.7, 1.79, 'si tu l’entends *loin*,'), (1.81, 2.56, 'c’est qu’il est déjà…'), (2.58, 3.29, '*DERRIÈRE TOI !*'))
V('h3', (0, 1.48, 'La nuit, ti *siffles*,'), (1.5, 2.83, 'ça ramène/*lis jnouns* !'))
V('s2', (0, 1.26, 'Le monstre, ici…'), (1.28, 1.96, 'c’est *MOI* !'))
V('n3', (0, 0.56, '*Trop tard*.'), (0.58, 1.93, 'Il a ramené/*TOUT LE QUARTIER* !'))
V('s3', (0, 1.58, 'C’est… c’est *qui*, eux ?!'))
V('h4', (0, 0.73, '*Voilà* !'), (0.75, 1.94, 'Ji t’avais *prévenu* !'))
V('n4', (0, 0.75, 'Et dans son sac…'), (0.77, 2.1, 'c’est les os/de *son PÈRE* !'))
V('h5', (0, 1.02, 'Ti as mis *ton père*…'), (1.04, 2.0, 'dans *un SAC* ?!'))
V('s4', (0, 1.54, 'Il *criait*… tout le temps !'))
V('h6', (0, 2.16, 'Mais ci *son travail*,/di crier !'))
V('n5', (0, 0.36, '*Putain* !'), (0.38, 1.82, 'Il a cassé/*toutes les vitres*…'), (1.84, 2.69, 'en *SIFFLANT* !'))
V('h7', (0, 0.42, 'Ci *tout* ?'), (0.44, 2.45, 'Allez, *pousse-toi*,/amateur !'))
V('n6', (0, 1.8, 'Attends… il met ses doigts/*dans la bouche* ?!'))
V('h8', (0, 0.88, '{\\fs112}*SIFFLET…*'), (0.9, 1.93, '{\\fs112}*DU BERGER !*'))
V('n7', (0, 1.38, 'Mais… c’est quoi,/*ce bruit* ?'), (1.4, 2.03, 'Oh non. *OH NON !*'), (2.05, 2.82, '*LES MOUTONS !*'))
V('s5', (0, 1.25, 'Non ! Pas *les MOUTONS* !'))
V('n8', (0, 1.33, 'Il s’est fait/*marcher dessus*…'), (1.35, 2.52, 'par *trois cents*/moutons !'))
V('h9', (0, 1.61, 'Allez ! Ti ramènes/*ton père* à la maison !'))
V('n9', (0, 1.96, 'Depuis… *son père*/boit le thé avec le Hadj.'), (1.98, 2.87, 'Et lui…'), (2.89, 3.88, 'il fait *la vaisselle* !'))
V('h10', (0, 1.41, 'Frotte bien *derrière*, hein !'))
V('n10', (0, 2.12, 'Envoie ça à celui qui/*siffle la nuit* chez toi.'))
V('h11', (0, 0.43, 'Hé !'), (0.45, 2.3, 'Ci *toi* qui as sifflé, là ?!'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
