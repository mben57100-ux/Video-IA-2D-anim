# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
DEC = .7; B, F = 32.4 + DEC, 63.6 + DEC; BAS, HAUT = 1400, 250
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = [('n', 0, .90, BAS, "{\\fs150}*T’ES MORT !*"), ('n', .98, 2.98, BAS, "Il n’y a qu’une *seule issue*/pour survivre."),
 ('n', 3.06, 3.86, 1540, "Aux *Philippines*,"), ('n', 3.90, 5.45, 1540, "seules les *grands-mères*/la connaissent."),
 ('p', 5.75, 7.92, BAS, "Si tu trouves des *jambes*/toutes seules…"), ('p', 8.01, 9.05, BAS, "mets du *sel* !"),
 ('n', 9.12, 10.32, BAS, "C’est la *Manananggal*."), ('n', 10.36, 12.12, BAS, "Elle s’arrache en deux/pour venir te *bouffer*…"), ('n', 12.16, 13.46, BAS, "et elle laisse ses *jambes*/derrière elle."),
 ('n', 13.50, 14.02, BAS, "*Crois-moi*,"), ('n', 14.06, 14.74, BAS, "un peu de *sel*…"), ('n', 14.78, 15.94, BAS, "et elle peut plus/se *recoller*."), ('n', 15.98, 16.82, BAS, "Et au lever du *soleil*…"), ('n', 16.85, 17.78, BAS, "c’est elle qui *crame*."),
 ('n', 18.05, 18.70, BAS, "Mais *Zeyro*…"), ('n', 18.74, 19.60, BAS, "il s’en *fout*."),
 ('p', 19.82, 21.18, BAS, "C’est à *qui*, ça ?"), ('p', 28.15, 30.02, BAS, "Rends-moi/*mes jambes* !"), ('p', 30.06, 31.80, BAS, "Fallait pas les/laisser *traîner*."),
 ('n', .15 + 63.6, 1.02 + 63.6, 1530, "Depuis,"), ('n', 1.06 + 63.6, 2.62 + 63.6, 1530, "ses jambes le suivent/*partout*."), ('p', 3.10 + 63.6, 3.75 + 63.6, 1530, "*Non*."), ('p', 3.90 + 63.6, 5.45 + 63.6, 1530, "Allez, rentrez/*chez vous*."), ('n', 5.62 + 63.6, 6.70 + 63.6, 1530, "La prochaine *légende*,"), ('n', 6.78 + 63.6, 7.75 + 63.6, 1530, "c’est ton *pays* ?")]
T = [(p, a + (DEC if a > 3 else 0), b + (DEC if b > 3.8 else 0), y, x) for p, a, b, y, x in T]
T += [('p', a + B, b + B, y, x) for a, b, y, x in ((5.55, 6.60, BAS, "T’as *fini* ?"), (9.90, 10.95, BAS, "Mon *grand-père*,"), (11.08, 12.44, HAUT, "c’est *Tortue Géniale*."), (12.50, 13.10, BAS, "Tiens."), (13.18, 14.60, BAS, "Mange ton/*Kaméhaméha*."),
 (14.66, 15.46, BAS, "{\\fs96}*Kaaa…*"), (15.52, 16.34, BAS, "{\\fs96}*mééé…*"), (16.40, 17.60, BAS, "{\\fs96}*haaa…*"), (17.72, 18.58, BAS, "{\\fs96}*mééé…*"), (19.64, 22.45, BAS, "{\\fs108}*HAAAAAA !!*"), (28.40, 29.05, BAS, "Allez…"), (29.13, 30.40, BAS, "va te *coucher*."))]
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
T = [(p, a - 2.1 * (a > 26), b - 2.1 * (a > 26), y, x) for p, a, b, y, x in T]   # plan 25.0 → 27.1 coupé
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(*q)]
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
