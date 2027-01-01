# Analyse de la référence (@zacketlouise) et recette

Mesuré sur les 4 vidéos fournies. Durées hors carton de fin TikTok.

| | Ogre « gros mots » | Film d'horreur | Cache-cache | La Nort |
|---|---|---|---|---|
| Durée utile | ~67 s | ~82 s | ~65 s | ~68 s |
| Coupes franches détectées | ~26 | ~28 | ~26 | ~27 |
| Plan moyen | ~2,5 s | ~3 s | ~2,5 s | ~2,5 s |
| Mots prononcés (transcription auto) | ~100 | ~120 | ~130 | ~120 |

## Image
- Vraie 3D en rendu toon : 2 tons d'ombre nets, contour noir épais, hachures à l'encre dans les textures.
- Héros très simples (grosse tête ronde, bras tubes) contre monstres très détaillés. Ce contraste fait le style.
- Décor sombre et chaud (bois, papier peint), lampe orange, contre-jour froid, vignettage.
- Caméra à hauteur d'enfant, lentes poussées, gros plans sur les réactions, silhouettes en amorce.
- Sous-titres de 1 à 4 mots, blanc + un mot clé rouge, toujours à la même place.

## Écriture
1. 0-2 s : le monstre ou le conflit est déjà là. Aucune introduction.
2. Le monstre veut faire peur, les héros s'en fichent et lui appliquent une **règle absurde** (1 € le gros mot, une note sur 10, compter les os).
3. La règle revient 3 fois, en pire. Coup de chaussure à mi-vidéo.
4. Le monstre finit par supplier. Inversion totale du pouvoir.
5. La dernière réplique relance la règle : la fin renvoie au début, donc on revoit la vidéo.

## Ce qu'on reprend, ce qu'on change
On reprend le genre et le niveau de finition. On ne reprend ni Zack, ni Louise, ni leurs monstres, décors, gags ou répliques.

**Notre série (titre provisoire) : « Chez Mamie Josette »**
- **Mamie Josette** : bigoudis, robe de chambre matelassée, cuillère en bois. Rien ne l'impressionne. Sa règle : personne ne repart le ventre vide.
- **Nino** : pyjama dinosaure, bol de soupe, pose les questions gênantes.
- **Un monstre par épisode**, qui vient terroriser et repart avec un Tupperware.
- Décor : cuisine carrelée verte, sol à damier. Mots clés en jaune.

### Pistes d'épisodes
1. La bête du frigo : « T'as mangé, toi ? » Elle doit finir sa soupe avant d'avoir le droit de hurler.
2. Le vampire : Mamie met de l'ail dans tout. Il goûte par politesse.
3. Le fantôme : elle le prend pour un drap et le met à 60 degrés.
4. Le loup-garou : il perd ses poils sur le canapé. Aspirateur.
5. Le monstre sous le lit : elle lui fait passer le balai tant qu'il y est.

## Fabrication
- `studio/toon.py` : matériaux, contours, yeux, mains, poils.
- `studio/cuisine.py` : personnages et décor. `studio/gag.py` : animation et caméra. `studio/montage.sh` : étalonnage et sous-titres.
- Dépendances : `pip install bpy` (Python 3.13) et ffmpeg.
