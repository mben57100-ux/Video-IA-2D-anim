# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
BAS, BASB = 1400, 1540
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = [('n', .50, 2.05, BAS, "Si tu l’entends/*siffler* au loin…"), ('n', 2.25, 3.95, BAS, "c’est qu’il est déjà/*derrière toi*."),
 ('n', 4.05, 4.92, BASB, "Au *Venezuela*,"), ('n', 4.96, 7.25, BASB, "les grands-mères n’apprennent/qu’*une seule règle* aux enfants."),
 ('p', 7.35, 9.35, BASB, "S’il siffle tout *près*,/respire."), ('p', 9.50, 10.90, BASB, "S’il siffle au *loin*…"), ('p', 10.95, 11.38, BASB, "*cours*."),
 ('n', 11.45, 12.40, BAS, "*El Silbón*."), ('n', 12.45, 14.55, BAS, "Il a *tué*/son propre père."), ('n', 14.78, 17.42, BAS, "Et depuis, il porte ses *os*/dans un sac."),
 ('n', 17.55, 19.95, BAS, "La nuit, il s’assoit/devant une *porte*…"), ('n', 20.0, 20.92, BAS, "et il les *compte*."), ('n', 21.05, 22.38, BAS, "S’il arrive au *dernier*,"), ('n', 22.45, 23.58, BAS, "quelqu’un *meurt*/dans la maison."),
 ('n', 23.65, 24.95, BAS, "Sauf que cette nuit-là…"), ('n', 25.05, 27.0, BAS, "il s’est assis devant/la *mauvaise porte*."),
 ('p', 27.08, 28.35, BAS, "Deux cent *quatre*…"), ('p', 28.42, 29.60, BAS, "deux cent *cinq*…"), ('p', 29.68, 30.42, BAS, "deux cent…"),
 ('p', 30.85, 32.05, BAS, "C’est *ça*/que tu cherches ?"), ('p', 32.30, 34.10, BAS, "Vas-y, compte *moins fort*,/frérot."), ('p', 34.20, 34.98, BAS, "J’essaie de *dormir*."),
 ('n', 35.20, 35.65, BAS, "Et là…"), ('n', 35.70, 38.10, BAS, "il a fait la *seule chose*/à ne pas faire."), ('p', 39.45, 40.75, BAS, "C’était mon *papi*, ça."),
 ('n', 41.20, 42.15, BAS, "Il crie *pas*."), ('n', 42.20, 43.35, BAS, "Il s’énerve *pas*."), ('n', 43.42, 44.72, BAS, "Son corps bouge/*tout seul*…"), ('n', 44.76, 46.42, BAS, "avant même/qu’il y pense."),
 ('p', 46.72, 47.22, BAS, "{\\fs100}*Ultra…*"), ('p', 47.26, 48.50, BAS, "{\\fs100}*Ultra… Instinct.*"), ('p', 53.0, 53.92, BAS, "Trop *lent*."),
 ('n', 54.0, 54.92, BAS, "*Cent* coups."), ('n', 54.98, 55.98, BAS, "*Zéro* touche."), ('n', 56.08, 58.05, BAS, "Et il a même pas sorti/les *mains* de ses poches."), ('p', 58.20, 59.38, BAS, "Allez… à *moi*."),
 ('p', 62.05, 62.72, BAS, "Tiens."), ('p', 62.82, 64.20, BAS, "Fallait juste l’*enterrer*,/ton père."), ('n', 64.36, 66.15, BASB, "*Deux cents ans*/qu’il comptait."), ('n', 66.30, 67.78, BASB, "Et personne lui avait/jamais dit…"), ('n', 67.82, 68.95, BASB, "qu’il pouvait *s’arrêter*."), ('p', 68.98, 69.35, BASB, "*Merci…*"),
 ('p', 69.45, 70.10, BASB, "Et mon *cadre* ?"), ('p', 70.42, 71.35, BASB, "Qui me le *rembourse* ?"),
 ('n', 71.55, 73.45, BASB, "Alors si tu entends/*siffler* au loin…"), ('n', 73.72, 75.40, BASB, "dis-moi la légende/de *ton pays*."), ('n', 75.60, 76.40, BASB, "Il *arrive*.")]
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(*q)]
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
