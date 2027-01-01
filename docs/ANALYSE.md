# Analyse du format : série d'horreur 3D interactive

Base : 4 épisodes de la même série (77 s, 79 s, 74 s, 71 s), 576x1024, 30 i/s, environ -14 LUFS.
Les dialogues viennent d'une transcription automatique : le sens est fiable, pas le mot à mot.

## L'histoire
| Ép. | Situation | Choix final |
|---|---|---|
| 1 | Paralysé dans son cercueil, il entend ses proches. Une lettre qu'il n'a pas écrite. Quelqu'un l'a mis là. | 1 Décrocher / 2 Appeler le 911 |
| 2 | 1 % de batterie, un live maquillage se lance par erreur. La police vient, et repart. | 1 Crier / 2 Casser le couvercle |
| 3 | Un policier creuse à côté du coupable encapuchonné, puis se fait assommer. | 1 La radio / 2 L'arme |
| 4 | Sous la capuche : son frère, jaloux. Duel au bord d'une falaise. | 1 Le tuer / 2 L'épargner |

## Pourquoi ça accroche
1. Aucune intro : danger visible et cri dès la première seconde.
2. L'épisode suivant rouvre sur le choix précédent, puis « YOU CHOSE » : le public se sent auteur.
3. Vue subjective : on voit ses propres mains, on est la victime.
4. L'ironie dramatique : on sait ce que le policier ignore.
5. Une question ouverte par épisode, et une seule révélée.
6. Le choix reste affiché environ 6 à 8 s à la fin : le temps de commenter.
7. Plus de 60 s à chaque fois, la durée minimale pour la monétisation.

## Recette visuelle
- 3D stylisée : grands yeux, tête large, peau rougie, cheveux en mèches.
- Nuit, pluie, un contre-jour rouge ou bleu (gyrophare), désaturation, vignettage.
- Peu de décors, réutilisés d'un épisode à l'autre ; gros plans, coupe verticale du sol.
- Sous-titres mot à mot, une couleur par personnage.

## Faiblesses à dépasser
- Visages raides, bouches peu synchronisées, mains grossières.
- Scènes parfois trop sombres sur téléphone.
- Changement de police et de visages entre les épisodes.

## Notre version
On reprend le **format**, pas les personnages, l'histoire ni les images.

**Concept proposé : « N'OUVRE PAS »**
Il est 2 h 47. Maman toque à la porte. Mais maman est au téléphone, à 300 km.
- Ép. 1 : le judas, le sourire. Choix : ouvrir / éteindre la lumière.
- Ép. 2 : elle connaît un secret que seule maman connaît. Choix : répondre / se cacher.
- Ép. 3 : le voisin sort l'aider, et elle prend sa voix. Choix : le prévenir / se taire.
- Ép. 4 : et si c'était celle du téléphone, la fausse ?

## Outils
`scripts/scene_judas.py` : scène Blender (paquet `bpy` 5.3.1, Python 3.13).
Mode d'emploi en tête du fichier. `scripts/son_judas.py` fait le mixage, `scripts/montage_judas.py` le montage.
`scripts/habillage_choix.py` : vignettage, titre et cartes de choix.
Arguments : image source, image de sortie, fichier de police.

## Temps de rendu mesuré
Première image test 1080x1920 (Cycles, 32 échantillons, 4 cœurs, sans carte graphique) : 160 s.
Un épisode de 70 s à 30 i/s fait 2 100 images, soit environ 93 h sur cette machine : il faut une carte graphique.
