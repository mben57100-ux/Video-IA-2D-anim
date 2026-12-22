---
name: tiktok-3d-blocky
description: Créer une vidéo TikTok verticale en animation 3D « personnages cubes » (jouets en plastique façon Roblox/Lego, village coloré, narration absurde en français, sous-titres mot actif jaune), rendue avec Blender (bpy + Cycles CPU). À utiliser quand l'utilisateur envoie une histoire à animer en 3D dans le style des vidéos sanglopastis / mttrrs_1.
---

# TikTok 3D « personnages cubes »

Style tiré de l'analyse de 4 vidéos (77 à 130 s, plans et voix mesurés). Reprendre la **grammaire**, jamais les personnages, textes ou chansons des créateurs d'origine.

## 1. Recette narrative
- **Première phrase = la règle absurde du monde**, sans intro : « Dans cette ville, il y a deux clans et ils se détestent. » / « Dans cette ville, ton premier mot décide de toute ta vie. »
- **Trois exemples en rafale**, le troisième casse le rythme (« Même mamie. Même le chien. »), 2 à 3 s chacun.
- **Un mot ou un geste fétiche** répété 5 à 10 fois, dans des lieux de moins en moins appropriés (réveil, travail, enterrement).
- **« Mais un jour… »** entre 20 et 40 % : héros nommé, problème simple.
- **Montée par essais** (jour 1, jour 10, jour 29…), puis **« Silence total. »** juste après le climax.
- **Chute** dans les 5 dernières secondes : retournement, ou retour du mot fétiche.
- Phrases de 3 à 9 mots, présent, narrateur sérieux devant l'absurde. ~160 à 190 mots/min. Autres voix : répliques de 1 à 5 mots.

## 2. Grammaire visuelle
- **Coupe toutes les 2 à 3,5 s** (27 à 44 coupes mesurées). Un plan = une idée = une phrase. Coupes franches.
- **Caméra jamais fixe** : travelling avant lent ; plan aérien pour présenter le lieu ; caméra basse et proche pour le héros ; secousse sur l'impact.
- Alterner large → moyen → gros plan. Héros au centre, foule floue de couleurs derrière. Tiers bas laissé au sol (interface TikTok).
- Couleurs saturées, **une couleur par clan ou par personnage**. Ciel dégradé, montagnes pyramides, maisons à volets, fanions, enseignes lisibles.
- Lumière = émotion : `jour` normal, `couchant` tension, `nuit` secret, `gris` enterrement, `interieur`.
- Toujours du mouvement : respiration, clignements, foule déphasée, visage qui change **sur le mot**.
- Sous-titres : 1 à 3 mots, Lilita One, blanc contour noir, mot prononcé en jaune et plus gros, à ~64 % de la hauteur.
- Incrustations rares : `nom`, `jour`, `chrono`, `tampon`, `titre`, `etiquette`, `flash`.

## 3. Déroulé
1. Lire l'histoire ; proposer le découpage (n°, phrase, décor, action, visage, caméra) et faire valider le texte **avant** la voix.
2. Voix : un fichier par réplique, `PROJET/voix/<id>.mp3` (ElevenLabs, fourni par l'utilisateur). Voix provisoire possible : Piper via `PIPER_DIR`.
3. Écrire `histoires/<nom>.py` sur le modèle de `exemples/atchoum.py`.
4. `python moteur/faire.py HISTOIRE PROJET apercu` → regarder `apercu.png` : visages cachés, texte coupé, objets devant la caméra, pieds dans le sol. Corriger (`apercu nom_du_plan` pour un seul plan).
5. `… rendu` en tâche de fond (reprend où il s'est arrêté ; effacer `PROJET/images/<plan>` après modification d'un plan ou d'une voix).
6. `… montage` → `video.mp4` 1080x1920, environ -15 LUFS mesurés. 576x1024 et 4 échantillons par défaut (agrandi au montage) : ~3,5 s par image avec une foule sur 4 cœurs. Coût = calcul pur ; fusionner les objets ou simplifier les matériaux ne gagne que ~10 %. Vérifier quelques images extraites du MP4.
7. Livrer le MP4 + description TikTok avec une question + hashtags. Pas de musique sauf demande : l'utilisateur l'ajoute.

## 4. Installation
`pip install -r moteur/requirements.txt` (bpy exige la version de Python correspondante : bpy 5.3 → Python 3.13) et ffmpeg. Voix provisoire : `vits-piper-fr_FR-upmc-medium` dans les releases GitHub de k2-fsa/sherpa-onnx, étiquette `tts-models`.
Rester sur **Cycles CPU** : sans carte graphique, EEVEE a mis 54 s pour une image vide.

## 5. API (`moteur/blocky.py`)
- `Perso(peau, haut, bas, cheveux, chapeau, lunettes, robe, cravate, echarpe, …)` puis `.place(x,y,rot)`, `.joue([(t,pose)])`, `.mine([(t,visage)])`, `.bouge([(t,x,y,rot)])`, `.parle((a,b))`. Face à la caméra = rot 0.
- Poses : idle marche court saute acclame salue montre parle bras_croises mains_tete danse squat_danse six_sept assis tremble inspire eternue tombe. Nouvelle pose = une ligne dans `pose()`.
- Visages : neutre sourire parle clin rire fache triste choc dort malin effort retient.
- Cheveux : court long chignon couettes afro piquant chauve. Chapeaux : casquette bonnet chapeau couronne casque toque.
- Décors : maison arbre panneau lampadaire fanions fontaine estrade pupitre banc canape table piece montagnes ; `foule()`, `Particules()`, `Camera(clés, secousse)`, `Plan(...)`.
- Dans une scène, `m("mot")` donne l'instant où ce mot est prononcé : y caler gestes et visages.
- `exemples/catalogue.py` affiche toutes les poses et ambiances.

## 6. Musique et voix groupées
- Voix : l'utilisateur envoie un MP3 par personnage ; découper aux silences (`silencedetect`), vérifier par transcription.
- `MUSIQUE = dict(fichier, debut, boucle, temps0, bpm)` : boucle calée sur les temps. Plan : `musique=<volume de fond>`, `depuis=True` (reprend au début), `attend=True` (démarre à la réplique chantée). Réplique `dict(texte, duree, temps)` = passage chanté, sans voix.
- Pose `six_sept` calée sur ces temps. Exemple complet : `histoires/tasty_crousty/histoire.py`.
- Un personnage créé mais absent de `Plan(...)` reste planté à l'origine. Lunettes ou masque noirs : éviter les yeux fermés (rire, effort).

## 7. Décor riche et finitions
- Poser le décor, puis `fige()` **avant** les personnages (des milliers de pièces réunies en un maillage ; les matériaux `sol*` restent à part). Deux faces au même endroit donnent du noir : décaler d'au moins 0,02.
- `maison()` (pignon, volets à lamelles, jardinières, tuiles, store, enseigne), `mairie`, `arche`, `jardiniere`, `etagere`, `plante`, `fenetre`. Décors complets à réutiliser : `ville`, `banque`, `hopital`, `cimetiere` dans `histoires/tasty_crousty/histoire.py`.
- Rien entre la caméra et les personnages (fanions compris).
- `FOND = [(premier_plan, dernier_plan, style)]` : musique originale générée (malice, mystere, triomphe), coupée quand une chanson joue et au moment du « Silence total ».
- Le montage sature (+22 %) et contraste : juger les couleurs sur `apercu.png`.
- Ouverture type : plongée depuis le ciel, `cam(p, ((0, -30, 46), (0, 5, 0)), (fin proche), 24, 36)` avec le son `plongee` ; en remettre une aux changements de lieu.
- `VITESSE = dict(narrateur=1.22, autres=1.1)` accélère les voix sans changer le timbre. Changer la vitesse change le minutage : refaire tout le rendu.
- Contrôler les mouvements de caméra : `INSTANTS=0,.15,.35,.9 python3 faire.py … apercu PLAN`.

## 8. Personnages v2 et qualité haute (à utiliser par défaut)
- `from acteur import *` : `Acteur(tenue=…, cheveux=…, chapeau=…, moustache=…, telephone=…)` et `passants(positions, graine)`. Mêmes méthodes que `Perso`, plus `levres(p, "qui")` (bouche calée sur la voix), `regarde`, `tourne`. Listes : voir `acteur.py` (MINES, tenues, coiffures, chapeaux).
- `from decors import *` : `ville`, `banque`, `hopital`, `cimetiere`. Boulangerie, tribunal, classe, cellule, jardin de nains, espace : `histoires/greg/histoire.py`.
- En tête d'histoire : `RESOLUTION = (720, 1280); FIN = True; SATURATION = 1.13`. `Camera(…, flou=.7)` : fond flou ; `contre_jour()` : liseré lumineux.
- Coût : environ 7 à 8 s par image, soit à peu près 3 h pour 60 s de vidéo.
- Un son récurrent = un fichier par variante (bébé, mort, chien, foule) fait avec `asetrate`/`atempo`.
- Plans sans narration (lieu écrit en étiquette + son récurrent) : excellents pour le rythme et la durée.
- Boucle : dernier plan au même cadre que l'accroche, qui prend alors son sens.
- Sous-titres : préférence de l'utilisateur = `STYLE_SOUS_TITRES = "simple"` (un mot blanc à la fois, Poppins, sans contour ni ponctuation). `SANS_SOUS_TITRE = ("mot",)` : mots dits mais jamais écrits.
