# Sous-titres (ASS) : python3 sous_titres.py sortie.ass
# Style : Montserrat 800, minuscules, blanc à fin contour noir, un mot clé en rouge, narrateur en italique, personnages en droit, phrase fixe sans animation.
import sys, re
from montage import vers
BAS = 1560
# (n = narrateur, p = personnage ; début ; fin ; hauteur ; texte, *mot* = rouge, / = retour à la ligne)
T = [('n', .12, 2.0, BAS, 'Ce papi a tapé *l’incruste*/à un mariage de *jnouns*'), ('n', 2.02, 3.6, BAS, 'et il a demandé/*du rab* !'),
 ('p', 3.74, 5.65, BAS, 'Il manque di *sil*/dans ton couscous !'),
 ('n', 6.82, 7.55, BAS, '*Une heure* avant'), ('n', 7.57, 9.5, BAS, 'sa mobylette le lâche/*en plein Sahara*.'),
 ('p', 9.55, 10.95, BAS, 'Allô Kamel ?/*Oui oui oui* !'), ('p', 10.97, 12.1, BAS, 'Ça capte pas/*citte merde* !'),
 ('n', 12.2, 13.85, BAS, 'Et là il entend/des *youyous*.'),
 ('p', 13.93, 15.58, BAS, 'Oh ça sent/li *couscous* !'), ('p', 15.6, 16.33, BAS, 'Ji vais *voir*.'),
 ('n', 17.7, 19.1, BAS, 'Tout le monde/le regarde *chelou*'), ('n', 19.12, 20.65, BAS, 'et ils connaissent déjà/*son blase*.'),
 ('p', 20.8, 22.15, BAS, '*Marhba ya hadj !*'),
 ('p', 22.27, 23.2, BAS, 'Salam la *famille* !'), ('p', 23.22, 24.5, BAS, 'Ji mange et/*ji m’en vais* !'),
 ('p', 26.15, 27.1, BAS, '*Bismillah*.'),
 ('n', 29.62, 31.05, BAS, 'Fallait *pas* le dire/devant eux.'),
 ('p', 33.2, 34.66, 1660, 'C’est *TON* mariage.'),
 ('p', 35.98, 37.5, BAS, 'Ji souis dija *marié*/ma fille !'), ('p', 37.52, 38.55, BAS, 'Va ti *coucher* !'),
 ('n', 38.65, 39.7, BAS, 'Ils sont *cent* sur lui !'), ('n', 39.72, 41.5, BAS, 'Et papi il lâche même pas/*son assiette* !'),
 ('p', 41.68, 43.05, BAS, 'J’ai appelé/li *cousins* !'),
 ('n', 43.2, 44.7, BAS, 'Attends mais il fait/*des clones* là !'),
 ('p', 46.25, 47.9, 1660, 'Baisse li *yeux*/quand ji ti parle !'),
 ('n', 47.98, 49.1, BAS, 'Il les a juste *regardés*'), ('n', 49.12, 50.2, BAS, 'ils sont *tous tombés* !'),
 ('n', 50.38, 51.35, BAS, 'À *soixante-dix-huit* ans'), ('n', 51.37, 52.85, BAS, 'il court plus vite/que *ta fibre* !'),
 ('n', 55.25, 56.2, BAS, 'Oh le *bâtard*…'), ('n', 56.22, 57.45, BAS, 'il a éclaté/*le couscous* !'),
 ('p', 57.62, 58.48, 1660, 'Mon *couscous* !'), ('p', 58.5, 59.65, 1660, 'Là ti m’as *inirvé* !'),
 ('n', 60.36, 62.08, BAS, 'Il arrête son poing/d’*une seule main* !'),
 ('p', 62.15, 63.15, 1660, '*Doucement* !'), ('p', 63.17, 64.38, 1660, 'J’ai oune *sciatique* moi !'),
 ('n', 65.94, 66.9, BAS, 'Même sa *barbe*'), ('n', 66.92, 68.3, BAS, 'elle passe en/*Super Saiyan* !'),
 ('p', 68.38, 69.72, BAS, 'Technique di *papi*…'), ('p', 69.88, 72.25, BAS, '{\\fs112}*MÉGA COUP*/{\\fs112}*DI CAAAANNE !!!*'),
 ('n', 73.6, 74.45, BAS, 'Il l’a envoyé'), ('n', 74.47, 75.95, BAS, 'jusqu’à *Tamanrasset*/le mec !'),
 ('p', 77.95, 78.95, 1660, 'Couscous *éclaté* !'), ('p', 78.97, 80.38, 1660, 'Mais li gâteaux/ji prends *la boîte*.'),
 ('n', 80.45, 81.95, BAS, 'Et *ton papi* à toi/il aurait fait quoi ?'), ('n', 81.97, 83.0, BAS, 'Dis-le *en commentaire* !'),
 ('p', 84.2, 85.38, 1660, 'À ce soir *mon mari*.'), ('p', 85.45, 86.92, 1660, 'Oh non… *oh non* !'), ('p', 86.94, 88.4, 1660, 'Ma *femme*/elle va mi touer !')]
h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
FS, PAS = 84, 68   # taille, écart entre les deux lignes (serré)
def ev(p, a, b, y, x):
    L = x.split('/'); r = lambda v: re.sub(r'\*(.+?)\*', r'{\\c&H4B2DFF&}\1{\\c&HFFFFFF&}', v).replace(' !', '\\h!').replace(' ?', '\\h?')
    return [f'Dialogue: 0,{h(a)},{h(b)},{"N" if p == "n" else "P"},,0,0,0,,{{\\pos(540,{y + (i - (len(L) - 1) / 2) * PAS:.0f})}}' + r(v) for i, v in enumerate(L)]
out = [e for q in sorted(T, key=lambda q: q[1]) for e in ev(q[0], vers(q[1]), vers(q[1]) + q[2] - q[1], *q[3:])]
st = lambda n, f: f'Style: {n},{f},{FS},&H00FFFFFF,&H00FFFFFF,&H000A0508,&H000A0508,0,0,0,0,100,100,-1,0,1,5,3,5,40,60,0,1'
open(sys.argv[1], 'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + st('N', 'SousTitreItal') + '\n' + st('P', 'SousTitre') + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(out) + '\n')
