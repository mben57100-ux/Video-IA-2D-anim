# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = [('n', 0.35, 2.42, BAS, "Si une *femme en blanc*/monte dans ta voiture…"),
 ('n', 2.74, 4.85, BAS, "ne la regarde *surtout pas*/dans le rétro."),
 ('p', 7.10, 7.95, BAS, "Ta *ceinture*."),
 ('p', 8.80, 9.95, BAS, "Et crie *moins fort*…"),
 ('p', 10.10, 11.55, BAS, "j’entends plus le *GPS*."),
 ('n', 11.75, 15.10, 310, "En *France*, les grands-mères/n’apprennent qu’*une seule règle*/aux conducteurs."),
 ('p', 15.40, 16.30, BAS, "Si elle *monte*…"),
 ('p', 16.48, 18.40, BAS, "dépose-la toujours/avant le *virage*."),
 ('n', 18.60, 19.95, BAS, "La *Dame Blanche*."),
 ('n', 20.10, 22.40, BAS, "Une nuit, elle est *morte*/dans ce virage."),
 ('n', 22.50, 24.30, BAS, "Et depuis…/elle fait du *stop*."),
 ('n', 24.65, 27.05, BAS, "En *1981*, près de Palavas,"),
 ('n', 27.22, 29.15, BAS, "quatre jeunes racontent/qu’ils l’ont *prise*."),
 ('n', 29.25, 31.38, BAS, "Elle a crié :/« *Attention au virage !* »"),
 ('n', 31.42, 32.38, BAS, "Ils se sont retournés…"),
 ('n', 32.44, 33.85, BAS, "et le siège était *vide*."),
 ('n', 34.00, 35.45, BAS, "Sauf que cette nuit-là…"),
 ('n', 35.55, 37.70, BAS, "elle est montée dans/la *mauvaise voiture*."),
 ('p', 37.90, 40.00, BAS, "Attention… au *virage*…"),
 ('p', 40.10, 40.75, BAS, "*Tranquille*."),
 ('p', 40.88, 42.25, BAS, "J’ai le permis/depuis *hier*."),
 ('n', 42.40, 44.62, BAS, "Et là… elle a attrapé/le *volant*."),
 ('p', 47.12, 47.55, BAS, "Frérot…"),
 ('p', 47.60, 48.80, BAS, "elle est même pas *assurée*."),
 ('n', 48.90, 49.75, BAS, "Il freine *pas*."),
 ('n', 49.83, 50.70, BAS, "Il crie *pas*."),
 ('n', 50.78, 52.90, BAS, "Il croise juste…/*deux doigts* !"),
 ('p', 53.10, 53.95, BAS, "{\\fs100}*Ryōiki…*"),
 ('p', 54.00, 56.15, BAS, "{\\fs112}*TENKAI !!!*"),
 ('n', 56.30, 58.12, BAS, "L’*extension du territoire* !"),
 ('n', 58.26, 59.95, BAS, "Ici, la pluie *s’arrête*."),
 ('n', 60.05, 61.14, BAS, "Le temps *s’arrête*."),
 ('n', 61.20, 63.10, BAS, "Et elle… elle peut/*plus bouger*."),
 ('p', 63.50, 65.45, BAS, "Ici… c’est *moi* qui conduis."),
 ('p', 66.20, 68.10, BAS, "*Descends*… de ma caisse."),
 ('n', 71.10, 72.95, BAS, "*Quarante ans*/qu’elle faisait du stop."),
 ('n', 73.05, 75.72, BAS, "Et personne lui avait jamais/demandé *où elle habitait*."),
 ('p', 75.90, 76.80, BAS, "*Merci…*"),
 ('p', 77.10, 78.35, BAS, "Ça fait *douze balles*."),
 ('p', 78.42, 79.60, BAS, "Et claque pas la *portière*."),
 ('n', 79.75, 81.75, BAS, "Alors dis-moi la légende/de *ton pays*."),
 ('n', 82.05, 83.55, BAS, "Et ce soir, en voiture…"),
 ('n', 83.80, 85.60, BAS, "regarde ton *rétro*.")]
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(*q)]
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
