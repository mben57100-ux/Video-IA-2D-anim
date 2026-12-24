---
name: legendes-vs-heros-3d
description: Série TikTok 3D horreur-COMÉDIE (60–85 s, 9:16) — une légende urbaine célèbre (Teke Teke, El Silbón, Kuchisake-onna, l'auto-stoppeuse fantôme…) tente de terroriser un héros récurrent ultra-blasé (yeux mi-clos, cure-dent, boucle d'oreille) qui retourne la situation : il la fait buguer, la provoque, la bat en un coup ou la terrorise à son tour. Narrateur à la 3e personne + répliques cash, sous-titres phrase blanc/rouge en haut ou en bas, HUD de jeu de combat (barres de vie, « 9999 », « 1 SEUL COUP »), onomatopées manga ゴゴゴ, chute finale absurde. Rendu 3D Three.js (engine3d/). À utiliser pour toute demande de légende qui « tombe sur le mauvais gars », horreur drôle, héros blasé vs monstre.
---

# LÉGENDES vs HÉROS BLASÉ — horreur-comédie 3D

Référence : 4 épisodes @horrorchoice5 (Teke Teke, El Silbón, Kuchisake-onna, auto-stoppeuse) → `references/episodes-reference.md`, images `references/frames/`.
**Ne pas copier** leur héros (nom « Elijah », look) : on crée **notre héros récurrent** (nom à choisir avec l'utilisateur), même énergie.
Moteur : `engine3d/` (kit 3D + HUD) — voir aussi le skill `serie-3d-interactive`. Démo : `histoires/_demo-3d-comedie/scene3d.js` (copie `scripts/demo-comedie-scene3d.js`).

## 1. Specs
| Paramètre | Valeur |
|---|---|
| Format | 1080×1920, 30 fps, -14 LUFS |
| Durée | 60–85 s, ~160–220 mots (narration + dialogues) |
| Rythme | 1 plan / 1,5–2,5 s ; beaucoup de gros plans réaction (le héros blasé, le monstre qui craque) |
| Ton | Horreur au début (3–8 s sérieuses), puis comédie ; vulgarité légère assumée (« putain », « bâtard ») — demander à l'utilisateur s'il la veut |

## 2. Structure d'un épisode
| # | Bloc | Contenu |
|---|---|---|
| 1 | **HOOK HORREUR** (0–6 s) | La règle de la légende, ton sérieux, monstre en gros plan : « Réponds mal… et elle te prend les tiennes. Au Japon, on l'appelle Teke Teke. » |
| 2 | **« ET CE SOIR, ELLE A CHOISI [HÉROS]. »** | Le héros apparaît, nonchalant. « Petit problème… » (écouteurs, il rentre de la salle, il conduit…) |
| 3 | **ATTAQUE CLASSIQUE** | Le monstre fait exactement ce que dit la légende (question, sifflement, « Je suis jolie ? », prophétie de mort) |
| 4 | **LE HÉROS RETOURNE LA RÈGLE** | Réponse littérale / absurde / logique implacable (« Vous la connaissez, la réponse ? Pourquoi vous demandez ? »), il la prend au mot, il la provoque en duel, il comprend la menace comme une indication |
| 5 | **LE MONSTRE BUGUE / S'ÉNERVE** | « Et là… elle a bugué. » « Elle l'a très mal pris. » Réplique d'ultimatum (« Je te laisse une dernière chance ! ») |
| 6 | **ESCALADE** | Le monstre insiste ; le héros encore plus détaché ; un détail révélé (« Petit détail : il est ceinture noire. ») |
| 7 | **PAYOFF** | Action visuelle : un coup (HUD de combat, « 9999 », « 1 SEUL COUP »), un duel (il tire au « un »), un drift qui terrifie le fantôme |
| 8 | **ÉCHANGE FINAL** | Deux répliques sèches (« T'étais pas obligé d'en arriver là… » — « Vous non plus. ») |
| 9 | **CHUTE** | Conséquence absurde sur la légende : « Depuis, elle a changé de question. » / « Elle a commencé à prendre le bus. » / « Tout le village le croit encore en vie… vu que l'autre con est reparti en sifflant. » + plan final gag |

Règles d'écriture : narrateur 3e personne, présent ou passé simple de conte (« se mit à le suivre »), phrases courtes ; le héros parle peu, phrases plates ; le monstre parle en MAJUSCULES quand il crie ; un running gag par épisode (la musique coupée 3 fois, le chapeau). Variante **sans texte** (épisode Kuchisake-onna) : tout passe par l'image, les mimiques, les onomatopées et le timing.

### UNE SEULE RÈGLE (demandé par l'utilisateur après l'ép. 5, resté à 300 vues) — prioritaire sur le tableau

- Juste après la règle : expliquer aux internautes QUI est la légende en 2–3 phrases (nom, ce qu'on voit, le détail qui tue, ce qu'elle fait aux gens). La règle revient inversée en chute, redite par la grand-mère.
- **Jamais** de liste « Règle numéro 1, 2, 3 », de cartons de règles ni d'explication de la légende. Une phrase du narrateur suffit :
  **« Les grands-mères apprennent qu'une seule règle aux enfants : [la règle en moins de 8 mots]. »** (garder sa tournure orale, sans « n' »).
- Le narrateur dit « Les grands-mères apprennent qu'une seule règle aux enfants », puis **la règle elle-même est dite par une vraie voix de grand-mère** (demandé par l'utilisateur), jamais par le narrateur. Essais : `histoires/zeyro-06-aicha-kandicha/essai_voix/`.
- Plan suivant : Zeyro enfreint cette règle, blasé. Toute la comédie part de là, et la chute y revient.
- Face-à-face Zeyro / monstre avant 10 s. Durée visée ≈ 1 min 05, toujours plus d'une minute.
- La phrase est la signature de la série ; l'image et l'action d'ouverture changent à chaque épisode.

## 3. Visuel 3D (`engine3d/kit.js`)
- **Héros** : `hero(world,'blase')` (uniforme noir) / `'blaseCasual'` (veste kaki) — cheveux en pics, **yeux mi-clos** (`eyes:'bored'`), `toothpick`, `earring`. Poses : `'chill'` (mains le long du corps, tête penchée), `walk`, `run`, `phone`, `point`, `knock`.
- **Légendes** : `creature(world,'tekeTeke')` (buste sans jambes, rampe : pose `'crawl'`), `'siffleur'` (3 m, chapeau, sac d'os), `'masque'` (manteau rouge, masque, ciseaux), `'autoStoppeuse'` (robe blanche, sourire) + toutes celles de `serie-3d-interactive` (`pale`, `lapin`, `cheveux`, `sansVisage`, `ombre`, `casque`). Poses `creep`, `still`, `reach`.
- **Décors** : `platform()` (quai de gare : carrelage, bande jaune, voie, piliers, néons, panneau départs, distributeurs), `street()` + `buildings()` + `streetLamp()`, `shopFront()`, `hotelFront()`, `van()`, `car()`, `rain()`.
- Caméra : alterner plan large → gros plan réaction du héros (fov 28–32) → gros plan du monstre en contre-plongée ; secousse sur les cris.

## 4. HUD & typo (`engine3d/hud.js`)
- **Sous-titres** : `buildChunksComedy(words)` + `subtitlesComedy(t, chunks, 'top'|'bottom')` — casse normale, Montserrat Black, blanc contour noir épais, mot-clé `[mot]R` **rouge italique** ; placer **en haut** quand un visage occupe le bas, **en bas** sinon.
- **Combat** : `hudFight(lt,{left,right,hpL,hpR,timer})`, `hudImpact(lt,'9999')`, `hudImpact(lt,'1 SEUL COUP',{size:90,color:'#fff'})`, `hudImpact(lt,'K.O.')`.
- **Manga** : `mangaSfx(t,lt,'ゴゴゴ')` (violet qui tremble), `speedLines(t,k)` (drift / charge), `hudSpeed(kmh)`.

## 5. Audio
- Voix ElevenLabs (utilisateur) : `🎙️ NARRATEUR` (conteur sérieux qui devient pince-sans-rire), `😐 HÉROS` (voix plate, détachée), `👹 LÉGENDE` (aigu/crié ou grave), personnages de chute. Balises `[deadpan]`, `[ominous]`, `[screaming]`, `[annoyed]`, `[short pause]`.
- Mix (`engine/sfx.py`) : nappe horreur au début → coupure nette au premier gag ; sons comiques (stinger « bug », scratch de disque) ; impacts de combat (`hit`), sifflements, moteur, crissement de pneus, musique d'écouteurs étouffée.

## 6. Workflow
1. Choisir la légende (ou celle de l'utilisateur) + le **nom de notre héros** → `histoires/vs-NN-<legende>/script.md` (bloc / texte / plan 3D / HUD / position des sous-titres) + clips voix.
2. MP3 → `audio/voix/`, `clips.py` + `build_audio.py` (balises `[mot]R`) → timeline.
3. `scene3d.js` à partir de la démo ; `subtitlesComedy` avec la position par plan.
4. `node engine3d/render3d.js histoires/<slug> preview …` → planche → `video 3` → mix → mux.

## Personnages TOON (par défaut, demandé par l'utilisateur : « pareil que les vidéos »)
`engine3d/toon.js` : `toon(world, o)` / `toonCast(world, 'heros'|'herosPoncho'|'lyceenne'|'tekeTeke'|'masque'|'siffleur')` — ombrage en aplats (MeshToonMaterial 3 tons) + **contour noir** (coque inversée), **visage peint façon anime** (`faceTexture` : yeux blasés/neutres/surpris/en colère avec gros trait de paupière, iris + reflets, sourcils épais ; monstres : orbites noires, pupille rouge, sourire géant plein de dents, masque), **cheveux en mèches** (frange pointue, mèches latérales, épis ; `wild` pour Teke Teke), uniforme gakuran (col, boutons dorés), écouteurs filaires, boucle d'oreille, cure-dent, mains gantées/griffes. Mêmes poses que `kit.person` (+ `pockets`, `punch`, `scream`). Cadrer les gros plans sur la tête (y ≈ 1,9 m pour un ado). Démo : `histoires/_demo-toon/`.
Pour un rendu **identique** aux vidéos (modèles sculptés) : créer les personnages dans **VRoid Studio** (gratuit, style anime) ou Blender, exporter en `.vrm`/`.glb`, les envoyer → import via GLTFLoader / @pixiv/three-vrm et poses par os.

## IDENTITÉ DE NOTRE SÉRIE (obligatoire, pour ne pas copier la référence)
Titre « LÉGENDES vs YANIS » (nom du héros modifiable). Voir `histoires/IDENTITE-SERIE.md` :
Yanis en **survêt + bob + sacoche + chewing-gum** (bulle qui éclate) ; **générique-éclair** « LÉGENDES vs YANIS · LÉGENDE N°XX » juste après l'ouverture ; **jauge SUPER « SACOCHE »** dans le HUD de combat (il sort de sa sacoche l'objet qui bat la légende) ; phrase culte finale « **Suivante.** » ; carte finale **VERDICT DE YANIS** (peur /10 + commentaire + « COMMENTE LA PROCHAINE LÉGENDE »).
Structure d'ouverture demandée : réplique du monstre d'abord → narrateur (« …et elle prend les tiennes » / légende en 2 phrases) → générique → histoire directe, narrateur pendant l'histoire, combats façon Street Fighter (ROUND, FIGHT, MISS, COMBO, CRITIQUE, K.O., WINS). Voix livrées en **un bloc par personnage** (NARRATEUR, MONSTRE, YANIS, ANNONCEUR) séparés par `[long pause]` ; durée > 1 min (monétisation).
