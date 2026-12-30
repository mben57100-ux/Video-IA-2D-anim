# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
BAS, BASB = 1400, 1540
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = [('n', 0.45, 2.03, BAS, "Si tu l’entends/*siffler* au loin…"),
 ('n', 2.17, 3.95, 1590, "c’est qu’il est déjà/*derrière toi*."),
 ('n', 5.15, 6.00, 340, "Au *Venezuela*,"),
 ('n', 6.15, 8.65, 340, "les grands-mères n’apprennent/qu’*une seule règle* aux enfants."),
 ('p', 8.85, 10.99, BASB, "S’il siffle tout *près*,/respire."),
 ('p', 11.07, 12.30, BASB, "S’il siffle au *loin*…"),
 ('p', 12.39, 13.00, BASB, "*cours*."),
 ('n', 13.15, 14.13, BAS, "*El Silbón*."),
 ('n', 14.20, 16.05, BAS, "Il a *tué*/son propre père."),
 ('n', 16.15, 19.45, BAS, "Et depuis, il porte ses *os*/dans un sac."),
 ('n', 19.70, 21.80, BAS, "La nuit, il s’assoit/devant une *porte*…"),
 ('n', 21.90, 23.15, BAS, "et il les *compte*."),
 ('n', 23.32, 24.50, BAS, "S’il arrive au *dernier*,"),
 ('n', 24.65, 26.10, BAS, "quelqu’un *meurt*/dans la maison."),
 ('n', 26.30, 27.72, BAS, "Sauf que cette nuit-là…"),
 ('n', 27.85, 30.02, BAS, "il s’est assis devant/la *mauvaise porte*."),
 ('p', 30.25, 31.25, BAS, "Deux cent *quatre*…"),
 ('p', 31.40, 32.37, BAS, "deux cent *cinq*…"),
 ('p', 32.47, 33.30, BAS, "deux cent…"),
 ('p', 33.85, 35.03, BAS, "C’est *ça*/que tu cherches ?"),
 ('p', 35.25, 37.13, BAS, "Vas-y, compte *moins fort*,/frérot."),
 ('p', 37.21, 38.09, BAS, "J’essaie de *dormir*."),
 ('n', 38.45, 38.97, BAS, "Et là…"),
 ('n', 39.07, 41.30, BAS, "il a fait la *seule chose*/à ne pas faire."),
 ('p', 43.80, 45.10, BAS, "C’était mon *papi*, ça."),
 ('n', 45.55, 46.45, BAS, "Il crie *pas*."),
 ('n', 46.67, 47.75, BAS, "Il s’énerve *pas*."),
 ('n', 47.91, 49.33, BAS, "Son corps bouge/*tout seul*…"),
 ('n', 49.43, 50.97, BAS, "avant même/qu’il y pense."),
 ('p', 51.33, 52.41, BAS, "{\\fs100}*Ultra…*"),
 ('p', 52.45, 55.28, BAS, "{\\fs112}*INSTINCT !!!*"),
 ('p', 57.81, 59.13, BAS, "Trop *lent*."),
 ('n', 59.21, 59.99, BAS, "*Cent* coups."),
 ('n', 60.07, 61.13, BAS, "*Zéro* touche."),
 ('n', 61.19, 63.31, BAS, "Et il a même pas sorti/les *mains* de ses poches."),
 ('p', 63.52, 64.92, BAS, "Allez… à *moi*."),
 ('p', 67.84, 69.26, BAS, "Va *dormir*…"),
 ('p', 69.34, 70.72, BAS, "trou de *balle*."),
 ('p', 71.05, 71.61, BAS, "Tiens."),
 ('p', 71.71, 73.15, BAS, "Fallait juste l’*enterrer*,/ton père."),
 ('n', 73.35, 74.97, BASB, "*Deux cents ans*/qu’il comptait."),
 ('n', 75.09, 76.77, BASB, "Et personne lui avait/jamais dit…"),
 ('n', 76.87, 77.87, BASB, "qu’il pouvait *s’arrêter*."),
 ('p', 78.00, 78.95, BASB, "*Merci…*"),
 ('p', 79.20, 80.08, BASB, "Et mon *cadre* ?"),
 ('p', 80.30, 81.25, BASB, "Qui me le *rembourse* ?"),
 ('n', 81.60, 83.60, BASB, "Alors si tu entends/*siffler* au loin…"),
 ('n', 83.92, 85.55, BASB, "dis-moi la légende/de *ton pays*."),
 ('n', 85.72, 86.80, BASB, "Il *arrive*.")]
# accroche avec Zeyro : 4 s de plus après le cri, tout le reste est décalé d'autant
T = [q if q[2] < 5 else (q[0], q[1] + 4, q[2] + 4, *q[3:]) for q in T] + [('p', 5.40, 6.15, 1560, "T’as *fini* ?"), ('p', 6.53, 8.50, 1590, "Frérot…/tu *pues* de la gueule.")]
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(*q)]
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
