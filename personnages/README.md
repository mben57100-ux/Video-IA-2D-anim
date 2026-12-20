# Bibliothèque de personnages d'horreur (SVG pur)

Chaque personnage est une **fonction pure** qui renvoie une chaîne SVG :

```js
const { ghoula } = require('./personnages/ghoula');
const svg = ghoula(x, y, echelle, t, options);   // string
```

- **x, y**: the anchor point.
  - In `'buste'` view, it is the **bottom of the bust**.
  - In `'pied'`, `'dos'`, `'profil'` and `'quatrePattes'`, it is the **middle of the feet** (the ground).
  - In `'fps'` view, it is the bottom-centre of the screen.
- **echelle** : 1 → une tête = 170 px de large (toutes les cotes sont en « unités de tête »).
- **t** : temps en secondes (toutes les animations en dépendent, rien n'est aléatoire d'une image à l'autre).
- **options.id** : **obligatoire dès que 2 instances sont à l'écran** — tous les id SVG (dégradés, filtres, clips, masques) sont préfixés par le nom + l'id.

Canevas : 1080×1920, 30 i/s. Rendu : `demo/rendu.js` (Playwright + Chromium → PNG → ffmpeg libx264 crf 17 yuv420p).

## Options communes aux monstres (ghoula, enfantsYeuxNoirs, femmeFleuve)

| option | valeurs | effet |
|---|---|---|
| `vue` | `'buste'` (défaut), `'pied'` | buste serré ou corps entier (le bas se fond dans le noir) |
| `open` | 0 → 1 | la mâchoire descend jusqu'à 0,5 u, la bouche s'allonge, bave/sang s'étirent |
| `respire` | `true` (défaut) / `false` | gonflement poitrine + tête, période 3 s |
| `tremble` | 0 → 1 (+) | secousses **saccadées** de la tête, par rafales irrégulières |
| `penche` | degrés (≤ 35) | tête inclinée à un angle anormal, rotation lente |
| `avance` | 0 → 1 | approche vers la caméra (×1 → ×2,5) |
| `screamer` | instant de départ (s) | saut vers la caméra en 0,18 s (easeIn), bouche grande ouverte, tremblement fort |
| `regard` | `[x, y]` dans −1..1 | direction des pupilles (yeux type B), **clampée** |
| `lumiere` | `'gauche'` (défaut), `'droite'`, `'haut'` | côté de la lumière de bord (rim light) |

Effets caméra du screamer (aberration chromatique 24 px qui décroît en 0,5 s, flash blanc de 2 images, secousse) :

```js
const C = require('./personnages/communs');
const fx = C.effetsScreamer(t, t0);                 // { chroma, flash, secousse }
const image = C.cadre(decor + monstre, t, { id: 0, ...fx });   // + surzoom 5 %, vignettage 70 %, grain animé 5 %
```

## Personnages

### Zeyro — `heros(x, y, echelle, t, o)` (`heros.js`)
- `vue` : `'buste'` | `'pied'` | `'dos'` (cycle de course de **8 poses**, `pose` 0..7 ou calculé depuis `t`) | `'profil'` | `'fps'` (1re personne : mains + lampe + faisceau, le reste noir).
- `expr` : `'neutre'` | `'inquiet'` | `'terrifie'` (yeux écarquillés, pupilles minuscules, sueur, bouche ouverte, teint pâle) | `'determine'` | `'soulage'`.
- `regard` : `[x, y]` — **clamp mathématique** : le centre de l'iris reste dans l'ellipse (demi-axes de l'œil − rayon de l'iris) + clip de sécurité ⇒ la pupille ne sort jamais du blanc.
- `lampe` (défaut `true`), `faisceau` (défaut `true`), `marche` (profil).
- `faisceauFps(echelle, t)` → `{ d, lx, ly }` : le cône de lumière, à utiliser comme masque pour n'éclairer que ce qui est dans le faisceau.

### La Ghoula — `ghoula(x, y, echelle, t, o)` (`ghoula.js`)
Ogresse algérienne : yeux type B jaunes à pupille fendue, dents de requin, sang, cheveux gris en paquets sales, robe kabyle déchirée (rayures jaune/rouge/vert désaturées).
- `vue : 'quatrePattes'` : elle rampe vers la caméra.
- `mains : true` : griffes recourbées levées près du visage (vue buste).

### Les enfants aux yeux noirs — `enfantsYeuxNoirs(x, y, echelle, t, o)` (`enfantsYeuxNoirs.js`)
- `genre : 'garcon'` (sweat à capuche sombre) | `'fille'` (ciré bordeaux, longs cheveux mouillés).
- Yeux type A (noirs, reflets, paupière rouge, veines, larme noire qui s'allonge), peau grise, gouttes d'eau animées.
- `sourire` : 0 → 1 (petit sourire → beaucoup trop large). Par défaut il **s'élargit tout seul** avec `t`.
- `mouille : false` pour couper les gouttes.

### La femme du fleuve — `femmeFleuve(x, y, echelle, t, o)` (`femmeFleuve.js`)
Noyée : peau gris-bleu, iris blancs lumineux, longs cheveux noirs mouillés jusqu'au sol, robe blanche trempée.
- `tourne` : 0 (de dos) → 1 (de face) — la tête pivote, les cheveux recouvrent puis dévoilent le visage.
- `sansVisage : true` : tête retournée sans visage, une bouche béante d'où coule de l'eau noire **en continu**.

## Briques communes (`communs.js`)
`oeilA`, `oeilB`, `bouche` (24–32 dents, gencives, bave/sang animés, dents clippées dans la bouche), `meches` (mèches Bézier effilées animées), `main` (doigts ×1,6, 3 phalanges, ongles noirs), `teteMonstre` (cotes de la bible), `peau` (dégradé radial + pommettes creusées + rim light), `fondu` (le corps se fond dans le noir), `etat` (respire / tremble / penche / avance / screamer), `cadre` (post-traitement), `lisse`, `effile`, `rng` (graine fixe).

## Générer
```bash
node demo/planche.js tous      # sortie/planche-*.png (planches de contrôle)
node demo/anim.js              # sortie/demo.mp4 (20 s)
node demo/anim.js 11.5         # une image de la démo → sortie/demo_t11.5.png
```

## Journal des passes de correction
Voir `CORRECTIONS.md`.

## Décors 3D (2,5D en vraie perspective) — `decors/decors3d.js`

Une caméra se déplace dans un monde en mètres (X droite, Y haut, Z profondeur). Chaque élément est projeté en perspective, ce qui donne une vraie parallaxe, une brume qui augmente avec la distance, un flou de profondeur, des rayons de lune et des particules en 3D.

```js
const D = require('../decors/decors3d');
const cam = D.epaule({ x: 0, y: 1.5, z: 3, f: 1150, cy: 900, focus: 6, ouverture: 1.2 }, t, 1); // caméra à l'épaule
const svg = D.scene('foret', t, cam, { id: 1, acteurs: [
  { X: 0, Z: 8, hauteur: 1.72, refPx: D.REF.zeyroDos, rendu: (x, y, e) => heros(x, y, e, t, { vue: 'dos' }) },
]});
C.cadre(svg, t);   // post-traitement habituel (vignette, grain, aberration)
```

- Scènes : `foret` (chemin sinueux, arbres morts/sapins, lucioles), `fleuve` (reflet de lune, rides, roseaux, rive), `desert` (dunes en couches, sable qui vole, voie lactée), `couloir` (modélisé en 3D, néons qui éclairent par zones, un néon qui grésille, portes, reflets au sol).
- Caméra : `x y z` (m), `f` focale (px), `cy` ligne d'horizon (plus haut = plongée), `roll` (deg), `focus` (m) et `ouverture` (flou de profondeur). `D.epaule(cam, t, force)` ajoute le tremblement d'une caméra à l'épaule.
- Acteurs : position au sol `X, Z` (+ `Y`) et `hauteur` réelle (m). `refPx` est la hauteur du perso en px à l'échelle 1 (`D.REF`). L'échelle, la brume et le flou sont calculés automatiquement.
  - `net:true` : jamais flou.
  - `immersion:true` (avec Y<0) : le perso est coupé à la surface de l'eau, avec des ronds dans l'eau.
- Éclairage des persos (automatique selon la scène) :
  - étalonnage (teinte lune / néon) et exposition à la position du perso (dans le couloir, il s'assombrit loin des néons) ;
  - liseré de lumière du côté de la source ;
  - ombre de contact au sol (`ombre:false` pour l'enlever, `largeur` pour la régler) ;
  - réglages par perso : `expo` pour changer l'exposition, `eclairage:false` pour couper tout le ré-éclairage ;
  - `lumiere:{teinte, rim, rimOp, dir}` dans les options de scène pour changer la lumière de toute la scène.
- `souffle:[dx, sens]` : buée de respiration devant la bouche (nuit froide).
- Météo : `pluie` (0..1+) en 3D avec impacts au sol, `vent`, `eclair` (0..1). `D.eclairs(t, [t1, t2…])` donne l'intensité d'un double flash. Pendant un éclair, le ciel s'illumine et les persos sont sculptés en blanc.
- `cam.flouMvt` (px) : flou de bougé horizontal pour un panoramique fouetté.
- Scène `cimetiere` :
  - tombes en pierre éclairées par la lune, avec mousse et ombres portées ;
  - allée, chapelle au fond avec une fenêtre qui vacille ;
  - grille en fer forgé au premier plan quand la caméra est à Z < 1,6.
- Désert : le versant des dunes tourné vers la lune est éclairé.
- Zeyro en pied (refait) : jean effilé avec plis, sweat avec poche kangourou, ombres et bord-côte, mains détaillées, transfert du poids d'une jambe à l'autre.
- `D.hauteurDune(i, X)` : hauteur de la crête n° i, pour poser un perso dessus. `D.monde('foret').chemin(Z)` : X du chemin à la profondeur Z.
- Démo : `node demo/demo3d.js` → `sortie/demo3d.mp4` (26 s : forêt sous la pluie, cimetière dans l'orage, couloir, grue sur le fleuve, désert, panoramique fouetté et screamer). `node demo/demo3d.js 3 10` génère des PNG de contrôle.
