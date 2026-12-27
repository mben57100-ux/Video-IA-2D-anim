# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = []
def L(p, at, *l, y=BAS): T.extend((p, round(at + a, 2), round(at + b, 2), y, x) for a, b, x in l)
L('n', .08, (0, 1.60, '*Le Hadj* contre/*JNOUNINHO*,'), (1.62, 3.32, 'le *numéro dix*/des jnouns !'))
L('p', 3.45, (0, .70, 'Dis-moi…'), (.72, 2.0, 'ci qui,/*ton coiffeur* ?'))
L('n', 5.55, (0, .96, '*Trois heures* du matin,'), (.98, 2.16, 'ça joue au foot/en bas de *chez lui*.'), (2.18, 3.70, '*Le Hadj* descend régler ça/en *claquettes* !'))
L('p', 9.30, (0, .84, 'Ji *dors* moi !'), (.86, 2.20, 'Donne li *ballon* !'))
L('n', 11.60, (0, .64, '*Onze* jnouns !'), (.66, 2.06, 'Un stade rempli/de *monstres* !'), (2.08, 2.98, 'Et là… *il arrive*.'))
L('n', 14.62, (0, 1.38, 'Le *numéro dix*/des jnouns…'), (1.40, 3.32, '{\\fs112}*JNOUNINHOOOO !*'))
L('p', 17.03, (0, .80, 'Eh, *le vieux* !'), (.82, 2.48, 'Si tu perds, je prends/*ton âme* !'))
L('p', 19.55, (0, .64, '*Ti perds*,'), (.66, 1.58, 'ti tonds/*la pelouse* !'))
L('n', 21.20, (0, .90, '*Passement* de jambes !'), (.92, 1.58, '*Virgule* !'), (1.60, 2.14, '*Roulette* !'), (2.16, 3.36, 'Mais il *danse*,/le *bâtard* !'))
L('p', 24.60, (1.0, 2.24, 'Regarde comme/*je danse* !'))
L('n', 27.30, (0, .66, '*Petit pont* !'), (.68, 2.14, 'Il a mis un petit pont/*au Hadj* !'))
L('p', 29.90, (.72, 1.80, 'C’est trop *facile* !'))
L('p', 32.15, (0, 1.10, 'Ti as fini/*li cirque* ?'))
L('n', 33.75, (0, .66, 'Oh non…'), (.68, 2.08, 'il a cassé/*le thé du Hadj* !'))
L('p', 36.15, (0, .64, '*Mon thé*…'), (.66, 1.50, 'il itait *chaud* !'))
L('p', 38.25, (0, 1.15, 'Vitesse di/*la foudre* !'))
L('n', 39.50, (0, 1.24, '*Le Hadj* accélère !'), (1.26, 1.58, '{\\fs112}*Un !*'), (1.60, 1.94, '{\\fs112}*Deux !*'), (1.96, 2.30, '{\\fs112}*Trois !*'), (2.32, 3.50, 'Ils *existent plus* !'))
L('p', 43.13, (0, 1.58, 'Ji l’âge di/*ton grand-père*, moi !'))
L('n', 44.75, (0, 1.48, '*Petit pont*/sur Jnouninho !'), (1.50, 2.48, '*Rentre* chez toi !'))
L('p', 47.33, (0, .32, '*Hein ?!*'), (.34, 1.42, 'Mais il est où,/*le ballon* ?!'))
L('n', 48.95, (0, .44, 'Attends…'), (.46, 1.54, 'il a *grandi*,/le gardien ?!'))
L('p', 50.70, (0, 1.24, '{\\fs104}*RIEN NE PASSE !*'))
L('n', 54.90, (0, .90, 'Vas-y *Hadj* !'), (.92, 1.84, 'Casse-lui *les gants* !'))
L('p', 57.25, (0, 1.40, 'Extension di *territoire* !'), (1.42, 2.70, 'Li stade di/*cinq juillet* !'))
L('p', 61.60, (0, 1.75, '{\\fs104}Tir di/{\\fs112}*LA CLAQUETTE !!!*'))
L('p', 65.12, (0, 1.44, '*NON NON NON !*'))
L('n', 66.70, (0, 1.62, '*But ! But !*/But *du Hadj* !'), (1.64, 2.54, 'Y’a plus de *filet* !'), (2.56, 3.44, 'Y’a plus de *mur* !'))
L('p', 70.45, (0, .84, 'Monsieur *le Hadj*…'), (.86, 1.95, 'vous pouvez signer/*mon maillot* ?'))
L('p', 72.52, (0, .72, 'D’abord,'), (.74, 1.76, 'ti tonds *la pelouse* !'))
L('n', 74.30, (0, 1.80, 'Et toi, *tu prends qui*/dans l’équipe du Hadj ?'), (1.82, 2.66, 'Dis-le *en commentaire* !'))
L('p', 77.10, (0, 1.25, 'Ti as oublié/*un coin* !'))
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])] 
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
