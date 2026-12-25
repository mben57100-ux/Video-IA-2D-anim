# Sous-titres mot par mot (ASS) : python3 sous_titres.py sortie.ass — une couleur par personnage, mot prononcé en couleur, kaméhaméha géant
import sys
DEC, B, F = .7, 32.4 + .7, 63.6 + .7
# (perso, décalage, « mot@début-fin … » ; | = nouveau groupe à l'écran)
T = [('n', .04, "ce@0-.22 mec@.22-.42 a@.42-.58 salé@.58-.9 | les@.9-1.06 jambes@1.06-1.3 | d'un@1.3-1.44 monstre_!@1.44-2.08"), ('n', 2.14, "elle@0-.26 est@.26-.38 pas@.38-.62 | contente@.62-1.06 du@1.06-1.24 tout_!@1.24-1.52"),
 ('n', 3.08 + DEC, "aux@-.02-.14 Philippines,@.14-.8 | les@.84-1.04 grands-mères@1.04-1.46 | ont@1.46-1.54 qu'une@1.54-1.84 | seule@1.84-1.98 règle.@1.98-2.4"),
 ('g', 5.75 + DEC, "si@0-.34 tu@.34-.48 trouves@.48-.84 | des@.84-1 jambes@1-1.3 | toutes@1.3-1.4 seules…@1.4-2.1 | mets@2.26-2.6 du@2.6-2.76 sel_!@2.76-3.25"),
 ('n', 9.18 + DEC, "c'est@0-.22 la@.22-.32 | MANANANGGAL@.32-1.1 | le@1.2-1.42 haut@1.42-1.56 s'envole@1.56-1.9 | pour@1.9-2 te@2-2.14 bouffer…@2.14-2.48 | et@2.62-2.9 les@2.9-3.02 jambes@3.02-3.28 | restent@3.28-3.58 plantées@3.58-3.92 là.@3.92-4.15"),
 ('n', 13.38 + DEC, "un@0-.14 peu@.14-.24 de@.24-.32 sel@.32-.44 dessus…@.44-.9 | et@1-1.18 elle@1.18-1.28 peut@1.28-1.38 plus@1.38-1.6 | se@1.6-1.74 recoller.@1.74-2.1 | et@2.3-2.48 au@2.48-2.58 lever@2.58-2.74 | du@2.74-2.9 soleil…@2.9-3.4 | elle@3.54-3.76 crame.@3.76-4.25"),
 ('z', 19.82 + DEC, "c'est@0-.48 à@.48-.64 qui,@.64-.84 ça_?@.84-1.5"), ('z', 25.58 + DEC, "il@0-.24 manque@.24-.4 | la@.4-.58 sauce.@.58-1.1"),
 ('m', 28.15 + DEC, "rends-moi@0-.7 | mes@.75-1.0 jambes_!@1.0-1.86"), ('z', 30.06 + DEC, "fallait@0-.48 pas@.48-.58 les@.58-.7 | laisser@.7-.92 traîner.@.92-1.7"),
 ('z', 5.55 + B, "t'as@0-.26 fini_?@.26-1.0"), ('z', 9.90 + B, "mon@0-.26 grand-père,@.26-1.0 | c'est@1.18-1.58 | TORTUE@1.58-1.94 GÉNIALE.@1.94-2.55"), ('z', 12.50 + B, "tiens.@0-.5 | mange@.68-1.06 ton@1.06-1.24 | KAMÉHAMÉHA.@1.24-2.1"),
 ('K', 14.66 + B, "KA…@0-.80"), ('K', 15.52 + B, "MÉ…@0-.82"), ('K', 16.40 + B, "HA…@0-1.0"), ('K', 17.72 + B, "MÉ…@0-.86"), ('H', 19.62 + B, "HAAAAAA!!@0-2.9"),
 ('z', 28.40 + B, "allez…@0-.6"), ('z', 29.13 + B, "va@0-.32 te@.32-.44 coucher.@.44-1.2"),
 ('n', .18 + F, "depuis,@0-.54 | les@.88-1.12 jambes@1.12-1.48 | le@1.48-1.56 suivent@1.56-1.9 partout.@1.9-2.4"), ('z', 3.10 + F, "non.@0-.5 | allez,@.8-1.2 | rentrez@1.42-1.72 chez@1.72-1.86 vous.@1.86-2.3"),
 ('n', 5.62 + F, "la@0-.16 prochaine@.16-.34 légende,@.34-.95 | c'est@1.16-1.3 ton@1.3-1.4 pays_?@1.4-2.1")]
C = {'n': ('FFFFFF', '19D8FF'), 'g': ('FFFFFF', '3C9BFF'), 'z': ('FFFFFF', 'FFC23A'), 'm': ('4A3CFF', '2A1CE8'), 'K': ('FFFFFF', 'FFFFFF'), 'H': ('FFFFFF', 'FFFFFF')}   # BGR
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'; out = []; ev = lambda a, b, x: out.append(f'Dialogue: 0,{h(a)},{h(b)},S,,0,0,0,,{x}')
for p, d, s in T:
    gr = [[(w.rsplit('@', 1)[0].replace('_', ' '), w.rsplit('@', 1)[1]) for w in g.split()] for g in s.split('|')]
    def tm(x): i = x.index('-', 1); return d + float(x[:i]), d + float(x[i + 1:])
    for gi, g in enumerate(gr):
        W = [(w if p in 'KH' else w.upper(), *tm(x)) for w, x in g]; fin = W[-1][2] + .12
        if gi + 1 < len(gr): fin = min(fin + .15, tm(gr[gi + 1][0][1])[0])
        if p in 'KH':
            a = W[0][1]; dur = int((W[0][2] - a) * 1000); fs = {'K': 230, 'H': 168}[p]; k = 0
            while a + k * .0667 < W[0][2]:
                q = k * .0667; e = 1.0 + .45 * max(0, 1 - q / .16) + (.22 * q / (dur / 1000)); r = ((k * 7) % 5 - 2) * (1.0 if p == 'K' else 1.6); dx, dy = ((k * 5) % 7 - 3) * (3 if p == 'K' else 6), ((k * 3) % 7 - 3) * (3 if p == 'K' else 6)
                ev(a + q, min(a + q + .0667, W[0][2]), f'{{\\q2\\pos({540 + dx},{1430 + dy})\\fs{fs}\\fscx{100 * e:.0f}\\fscy{100 * e:.0f}\\frz{r}\\bord16\\3c&HE07A10&\\shad0\\blur2}}{W[0][0]}'); k += 1
            continue
        for i, (w, a, b) in enumerate(W):
            z = W[i + 1][1] if i + 1 < len(W) else fin; a = max(a, W[0][1]); tx = ' '.join((f'{{\\c&H{C[p][1]}&\\fscx108\\fscy108}}' if j == i else f'{{\\c&H{C[p][0]}&\\fscx100\\fscy100}}') + v[0] for j, v in enumerate(W)); pop = '\\t(0,70,\\fs126)\\t(70,130,\\fs112)' if i == 0 else ''
            ev(a, z, f'{{\\pos(540,1400)\\fs{90 if i == 0 else 112}{pop}' + (f'\\frz{(gi % 2) * 4 - 2}' if p == 'm' else '') + '}' + tx)
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: S,Luckiest Guy,112,&H00FFFFFF,&H00FFFFFF,&H00140A08,&H90000000,0,0,0,0,100,100,1,0,1,11,5,5,80,80,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
