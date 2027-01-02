# L'HADJ : La bête du frigo

Épisode de la série « L'Hadj, même les jnouns ont peur de lui ». L'Hadj remplace Mamie Josette, le reste du script est inchangé.

**Durée visée :** 67 s · **27 plans** · **Règle absurde :** « Un cri, une louche. »
Les mots en **gras** sont les mots clés rouges des sous-titres.

| # | Temps | Image | Réplique |
|---|---|---|---|
| 1 | 0:00 | Cuisine, nuit. La bête jaillit du frigo, gueule grande ouverte. L'Hadj et Ilyès ne bougent pas. | BÊTE : **BOUUUH !** |
| 2 | 0:02,5 | Gros plan de l'Hadj, blasé. | L'HADJ : Ti as **mangé**, toi ? |
| 3 | 0:04,5 | Gros plan bête, décontenancée. | BÊTE : Euh... **non.** |
| 4 | 0:06,5 | L'Hadj tire une chaise minuscule avec sa canne. | L'HADJ : Allez, **assieds-toi.** |
| 5 | 0:08,5 | La bête se redresse, griffes dehors, contre-plongée. | BÊTE : Mais... JE VAIS VOUS **DÉVORER !** |
| 6 | 0:11,5 | Ilyès, sans lever les yeux de son bol. | ILYÈS : Pas avant la **soupe**, frère. |
| 7 | 0:13,5 | L'Hadj lève la louche, lumière dramatique dessus. | L'HADJ : Ici, on crie pas li ventre vide. Un cri, **une louche.** |
| 8 | 0:18 | La bête, assise, genoux au menton, ricane. La louche lui rentre dans la gueule. | BÊTE : J'ai pas peur d'une **sou...** *GLOUP* |
| 9 | 0:21 | Très gros plan : le grand œil s'écarquille, une larme. | BÊTE : C'est... **chaud.** |
| 10 | 0:23,5 | Ilyès, docte. | ILYÈS : Il faut **souffler**, frère ! |
| 11 | 0:25,5 | La bête souffle : tempête. Les casseroles volent. La calotte de l'Hadj aussi. | *(souffle énorme)* |
| 12 | 0:28,5 | L'Hadj, crâne nu, n'a pas cligné des yeux. Silence. La calotte lui retombe sur la tête. | L'HADJ : **Une louche.** |
| 13 | 0:30,5 | La bête, outrée. | BÊTE : MAIS J'AI **RIEN DIT !** |
| 14 | 0:32,5 | Ilyès, désolé pour elle. | ILYÈS : Là, t'as **crié**, frère. |
| 15 | 0:34,5 | L'Hadj, tac au tac. | L'HADJ : **Deux** louches. |
| 16 | 0:36 | Trois coupes rapides : louche, louche, louche. Le ventre gonfle à chaque fois. | *GLOUP. GLOUP. GLOUP.* |
| 17 | 0:40 | La bête, ronde comme un ballon, mains jointes. | BÊTE : Pitié... j'ai **plus faim.** |
| 18 | 0:43 | Silence total. Ilyès lâche sa cuillère. L'Hadj tourne la tête très lentement. | *(la cuillère tinte)* NARRATEUR : **Grosse erreur.** |
| 19 | 0:45,5 | Ilyès chuchote à la bête. | ILYÈS : Oh non... fallait **pas** dire ça. |
| 20 | 0:47,5 | Une marmite géante s'écrase sur la table. Tout tremble. | L'HADJ : Ça, ci **l'entrée.** |
| 21 | 0:50,5 | La bête s'enfuit vers le frigo, bras en l'air. | BÊTE : **AAAAAH !** |
| 22 | 0:53 | Son derrière est coincé dans le frigo, les pattes battent l'air. | BÊTE : Je passe **plus !** |
| 23 | 0:55,5 | L'Hadj lui tend un Tupperware. | L'HADJ : Tiens. Pour la **route.** |
| 24 | 0:58 | La bête se retourne, émue, l'œil humide. | BÊTE : Merci, **Hadj.** |
| 25 | 1:00,5 | Le frigo tremble. Deux yeux énormes s'allument au fond. | VOIX DU FRIGO : TI AS **MANGÉ ?!** |
| 26 | 1:03 | La bête, décomposée. | BÊTE : C'est **ma mère.** |
| 27 | 1:05 | L'Hadj boit une gorgée de thé et reprend sa louche. Le frigo s'ouvre, lumière blanche. | L'HADJ : Alors, fais-la **rentrer** ! |

**Boucle :** la lumière blanche du frigo enchaîne sur le « BOUUUH ! » du plan 1.

## La bête : deux états
- **Cauchemar** (plans 1, 5, 21, et les yeux du plan 25) : pupille en tête d'épingle, gueule béante, bave, lampe qui meurt, lumière verdâtre par-dessous. On la joue comme un vrai film d'horreur, sans clin d'œil.
- **Chien battu** (tous les autres plans) : pupille énorme, sourcils qui tombent, petite bouche, lumière chaude de la cuisine.
- Le passage de l'un à l'autre est instantané, sur la réplique de l'Hadj : c'est le moteur du gag.
- Modèle : `studio/monstre.py`.

## Voix validées
Aucun effet sur le son, seulement le volume. Prises retenues dans `assets/voix-finales-ep1/`.

| Rôle | Voix | Moteur | Réglage |
|---|---|---|---|
| L'Hadj | `tBRg3CVXzLEo4QScAJVD` | **Eleven v4** (`eleven_v4`) | Stabilité 30 %, vitesse 1,08, langue auto, consigne `[old man, raspy high-pitched trembling voice, strong Algerian accent, calm]` devant chaque phrase. Le dernier mot donne le ton : calm, annoyed, sarcastic, angry, tired |
| Ilyès | `uYwU1hsbnP5viqq9qhob` | Eleven v3 | Stabilité 0,5, avec sa consigne habituelle |
| La bête | **Gronk**, `Pu9MMuPx0BqjFaVxHf8W` | **Eleven v4** | Stabilité 20 %, vitesse 1,05, consigne `[huge cartoon monster, native French speaker, very hoarse gravelly growling throat voice, TON]`. Ton : roaring / whiny, voice cracking very high / ashamed… Les phrases courtes sortent en double : garder la meilleure |
| La mère | Grumble, `GDuNkpe7ZaGP7qw6qZf6` | **Eleven v4** | Mêmes réglages, consigne « monster mother… female voice » (à valider) |
| Narrateur | Paul K | Multilingual v2 | |

**Écrire comme il parle** : je → ji, tu → ti, c'est → ci, le → li, de → di, plus → pli. Grand-père calme et blasé, jamais peur de rien, voix aiguë qui tremble un peu. Ne plus utiliser Multilingual v2 ni v3 pour lui : voix trop grave et plate.

## Fabriquer l'épisode
1. `chrono.py` : minutage et ouverture des bouches, d'après les voix.
2. `sons.py` et `soustitres.py` : musique, bruitages et sous-titres.
3. `ep1.py` : images des 27 plans. 4. `maquette.sh` : montage.

## À fabriquer
Table et petite chaise, louche, marmite, Tupperware, ventre qui gonfle, calotte détachable, yeux au fond du frigo, bête vue de dos.
