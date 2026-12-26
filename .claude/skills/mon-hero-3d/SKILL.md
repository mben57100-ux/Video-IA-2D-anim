---
name: mon-hero-3d
description: Fabrique un épisode TikTok 3D (70–90 s, 9:16) dans le style exact des épisodes de L'Hadj (« Le mariage des jnouns », « Le hammam de minuit ») avec le héros de l'utilisateur : même moteur, mêmes graphismes, mêmes pouvoirs façon anime, voix ElevenLabs synchronisées aux lèvres, sous-titres, musique, miniature. À utiliser dès que quelqu'un veut créer son personnage, son épisode, « la même vidéo que L'Hadj » ou « comme mon frère / cousin » avec un autre héros.
---

# Mon héros 3D : le style L'Hadj avec un autre personnage

La personne n'est pas développeuse et utilise souvent un téléphone. Parler français simple, ne jamais lui montrer de code, lui envoyer des images et des vidéos. Elle décide de l'histoire et du héros ; Claude fait tout le reste.

**Modèle à copier : `histoires/hadj-02-hammam-minuit/`** (le plus récent), puis `histoires/hadj-01-mariage-jnouns/`. Lire leurs fichiers avant d'écrire quoi que ce soit : c'est eux qui fixent la qualité à atteindre.

## Règle n°1 : le même rendu final que L'Hadj, seul le héros change
Images témoins : `reference/qualite-attendue.jpg` et `reference/episode-entier.jpg` (une image par seconde). **La première vidéo de chaque personne est une copie conforme d'un épisode existant** : copier `histoires/hadj-02-hammam-minuit/` en entier et garder tels quels moteur, décor, lumières, cadrages, effets, rythme, bruitages, musique, style des sous-titres et réglages de rendu (`Q="ss=2&ms=4"`, 1080×1920). Ne changer que :
1. l'import du héros en tête de `scene3d.js` (et son accessoire) ;
2. la voix et les répliques du héros, avec leurs temps ;
3. la miniature (nom, titre).
Garder la taille et les longueurs de bras et de jambes de L'Hadj : les poses et les caméras sont réglées dessus, sinon les mains traversent les objets. Avant le rendu, faire la même planche (mêmes temps) avec L'Hadj et avec le nouveau héros, les comparer côte à côte et corriger tout ce qui est moins beau. Ne jamais simplifier le moteur, baisser la qualité ou repartir de zéro pour aller plus vite.
Les histoires nouvelles (partie 2) viennent ensuite, avec le même niveau d'exigence.

## 0. Début de session
0. Si `engine3d/` manque, le projet est sur la branche `claude/tiktok-video-analysis-1kfp7o` : la récupérer (`git fetch origin` puis partir de cette branche).
1. `bash outils/installer.sh`
2. Voix : il faut la clé ElevenLabs **de la personne** (son propre compte). La demander avec le formulaire sécurisé (`request_credential`, hôte `api.elevenlabs.io`, en-tête `xi-api-key`), jamais dans la discussion ; l’enregistrer ouvre aussi l’accès au site. `parole.py` lit un fichier : y mettre une valeur factice, hors du projet, le proxy la remplace. Aucune clé dans le dépôt.
3. Travailler sur une branche à elle, enregistrer (commit + push) après chaque étape : la machine est effacée quand la session dort.

## 1. Le héros (une seule fois)
Demander : nom, âge, tenue, coiffe ou cheveux, accessoire qui servira d'arme (canne, claquette, sac, poêle…), caractère, façon de parler, 3 mots qu'il répète. Puis :
- Créer `engine3d/zk3d_<nom>.js` en partant de `zk3d_hadj.js` (qui habille le corps de `zk3d_zeyro5.js`). **Garder le corps, les mains, le visage animé (`zk3d_jeu6.js`), la bouche (`zk3d_parole.js`)** ; changer peau, cheveux, vêtements, accessoire, rides, proportions.
- Garder les fonctions utilisées par la scène : `pose, forme, main, marche, vM, placeCanne, root, tete, mains, assis`.
- Montrer une planche : face, profil, dos, marche, cinq expressions. Corriger jusqu'à validation **avant** l'épisode.
- Ne pas reprendre L'Hadj, Zeyro, ni un personnage existant (Elijah, héros d'anime) ; les pouvoirs évoquent les animes sans copier personnages ni logos.
- Pas d'imitation de la voix d'une vraie personne sans son accord.

## 2. L'histoire
Proposer 3 idées, une phrase chacune. Structure qui marche (75–90 s) :
| Temps | Contenu |
|---|---|
| 0–5 s | Accroche : le moment le plus absurde de l'histoire, en pleine action, + une réplique du héros |
| 5–12 s | Retour en arrière : où, pourquoi il y va quand même |
| 12–24 s | Le détail qui cloche (pieds de bouc…), le héros s'en plaint au lieu d'avoir peur, **un** sursaut |
| 24–42 s | Ils sont trop nombreux : 3 pouvoirs différents, dont une « extension du territoire » absurde |
| 42–59 s | Le boss. Il abîme l'objet auquel le héros tient : colère |
| 59–67 s | Coup final hurlé avec l'accessoire géant, image manga noir et blanc, boss renvoyé |
| 67–75 s | Chute : note, facture ou réplique sèche + question du narrateur « dis-le en commentaire » |

Règles : héros **jamais** effrayé, nonchalant ; narrateur excité qui le vante ; français TikTok, gros mots légers seulement si la personne en veut, jamais d'insulte aux mères ni de blague sur la religion ; aucune pause entre les répliques ; chaque phrase finie. Pouvoirs, décor et chute différents d'un épisode à l'autre. Faire valider le texte avant les voix.

## 3. Les voix
`python3 engine3d/parole.py FICHIER_CLE DOSSIER < lignes`, une ligne = `nom|id de voix|[ton en anglais] texte|vitesse|langue`.
- Narrateur : voix `MBIQRZjHPU6xEjGuB3b8`, vitesse 1.14, tons `[shouting, hyped, excited]`, `[ominous, whispering loud]`.
- L'Hadj : `tBRg3CVXzLEo4QScAJVD` (réservée à L'Hadj : choisir une autre voix pour un autre héros, faire écouter 3 ou 4 essais). Jnouns : `vfaqCOvlrKi4Zp7C2IAm`.
- Ces voix viennent de la bibliothèque ElevenLabs : chacun les ajoute à son compte (un abonnement payant peut être exigé).
- Deux essais par réplique, `python3 outils/mots.py *.wav`, garder le mieux prononcé ; remplacer un mot que la voix déforme.
- Copier les gagnants dans `voix/`, rassembler les `.json` du héros et des monstres dans `pistes.json` = {nom: piste}.

## 4. La scène
1. Copier le dossier modèle ; remplacer les chemins `hadj-02-hammam-minuit` ; `montage.py` : durée `FIN` ; `scene3d.js` : `PL` (plans et débuts), `RAC` (transitions), `SEQ` (humeurs), `VOIX` (débuts des répliques).
2. Décor : nouveau module sur le modèle de `zk3d_hammam.js` ou `zk3d_ksar.js` (mêmes fonctions `mode, maj, dir`).
3. Un plan toutes les 1,5 à 2,5 s, caméra toujours en mouvement, gros plan sur le visage à chaque réplique.
4. Contrôler avec `bash outils/apercu.sh histoires/X 0.5,2,4 6,8,10 12,14,16`, **regarder la planche**, corriger. Au moins trois images par plan d'action.

À vérifier : mains qui touchent sans traverser ; visage jamais caché ; personne collé à la caméra (`E.cull`) ; pas de surface blanche brûlée ; rien ne coupe le visage (chaîne de lampe, lettres) ; bouche et sous-titres séparés.

## 5. Son, sous-titres
`son.py` (bruitages + voix), `musique.py`, `sous_titres.py` : reprendre la structure, recaler sur les nouveaux temps. Voix plus fortes que tout, jamais deux cris superposés, un silence net juste avant le gros coup. Dans `son.py`, ne pas utiliser `n`, `R`, `M`, `V`, `K`, `t` comme variables de boucle.
`bash outils/mixer.sh histoires/X` → viser −9 à −11 LUFS, crête sous −1,5 ; réécouter avec `outils/mots.py`.

## 6. Rendu et envoi
1. Enregistrer, puis en arrière-plan : `bash outils/rendre.sh histoires/X` (reprend tout seul s'il est coupé). Ne pas modifier la scène pendant ce temps.
2. Dès que quelques morceaux sont prêts, regarder les mouvements.
3. `python3 outils/assembler.py histoires/X Nom-De-La-Video`, regarder `build/controle.png` et chaque instant signalé.
4. Miniature : plan `MI` de la scène + `miniature.js` (titre en deux lignes, ticket « NOM ★ ÉP. 02 »).
5. Envoyer la vidéo 1080p, la miniature, une description courte avec hashtags.
