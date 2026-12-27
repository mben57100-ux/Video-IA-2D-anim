# Journal des passes de correction (checklist section 8)

## La Ghoula
**Passe 1**
- Vu : personnage trop petit dans la vignette (illisible à 200 px). Corrigé : échelle de buste 1,45 → 2,4.
- Vu : la vignette « screamer » tombait sur le flash blanc. Corrigé : capture 0,32 s après le départ (après le flash).
- Vu : les cheveux faisaient « spaghettis » réguliers et le crâne était chauve. Corrigé : 24 mèches de longueurs et de courbures irrégulières (graine fixe), une masse sombre derrière, une calotte avec une ligne de cheveux basse.
- Vu : mains « coucou » (paumes ouvertes, doigts droits), pas effrayantes. Corrigé : griffes recourbées (pli 0,75), tournées vers le visage, plus basses.
- Vu : visage éclairé à plat. Corrigé : ombre latérale en dégradé sur le côté opposé à la lumière.

**Passe 2**
- Vu : au screamer, le zoom partait des pieds → le visage sortait du cadre. Corrigé : le screamer zoome autour du visage (`C.transfo`, pivot = centre du visage).
- Vu : les articulations des doigts (cercles cerclés de noir) faisaient « robot ». Corrigé : jointures en ellipses de la couleur de la peau + un simple pli.
- Vu : les bras formaient des bosses carrées sur les épaules. Corrigé : bras fins qui partent des épaules, coude bas, poignet près du menton.
- Vu : à quatre pattes, les bras montaient au-dessus de la tête comme des poignées. Corrigé (passe 2 et 3) : épaules au niveau du milieu de la tête, coudes écartés, mains au sol, dos voûté sombre derrière.

**Passe 3**
- Vu : vue en pied trop petite et trop sombre (silhouette illisible). Corrigé : échelle 0,95, le fondu laisse 30 % d'opacité en bas.
- Contrôle : yeux symétriques (œil gauche = miroir exact de l'œil droit), dents clippées dans la bouche, 2 instances OK (id préfixés).

## Les enfants aux yeux noirs
**Passe 1**
- Vu : les yeux noirs étaient trop petits (pas assez dérangeants). Corrigé : taille 0,27.
- Vu : le cou était un rectangle gris plat. Corrigé : dégradé + tendons.
- Vu : les cheveux de la fille faisaient « barreaux de cage ». Corrigé : ondulation, largeurs et longueurs aléatoires par mèche.

**Passe 2 (démo)**
- Vu : derrière la vitre, les enfants étaient trop bas et trop petits. Corrigé : échelle 1,45, remontés.

**Passe 3**
- Contrôle : larme noire qui s'allonge lentement (pas de saut), sourire qui s'élargit en continu, dents uniquement dans la bouche, garçon et fille à l'écran en même temps sans conflit d'id.

## La femme du fleuve
**Passe 1**
- Vu : la robe était trop blanche et carrée (on aurait dit un t-shirt). Corrigé : épaules tombantes, gris mouillé sale, plis, taches d'eau, fondu plus haut.
- Vu : de dos, la calotte de cheveux faisait un « casque » à bord plat. Corrigé : forme arrondie au bord irrégulier, et les longues mèches passent devant en vue de dos.
- Vu : l'eau noire ressemblait à un marquage de route (tirets clairs). Corrigé : flux sombre, tirets bleu-noir à faible opacité, traînée plus large.
- Vu : l'iris blanc ressortait mal sur un blanc d'œil jaunâtre. Corrigé : blanc d'œil gris-bleu sombre, l'iris blanc brille.

**Passe 2 (démo)**
- Vu : la femme était presque entièrement sous l'eau. Corrigé : ancrage remonté, ligne d'eau à 1720 px.

**Passe 3**
- Contrôle : de dos → de face sans saut (`tourne` interpolé avec easeInOut), mèche collée sur l'œil droit.

## Zeyro
**Passe 1**
- Vu : une ombre verticale à bord dur coupait le visage en deux (effet masque). Corrigé : ombre en dégradé.
- Vu : en 1re personne, la main gauche était un « blob ». Corrigé : paume + 4 doigts + pouce + manche ; scène plus grande.
- Vu : le buste était trop petit sur la planche. Corrigé : échelle 2,3.

**Passe 2**
- Contrôle du clamp du regard : `regard: [3, -3]` (au-delà des limites) → les pupilles restent dans le blanc (planche « terrifié »).

**Passe 3**
- Contrôle : les 8 poses de course sont distinctes (semelle visible quand le talon remonte), même palette sur les 5 vues.

## Démo / post-traitement
- Vu : pendant le screamer, la secousse de 30 px dépassait la marge du surzoom de 5 % (27 px), d'où un risque de bande noire sur les bords. Corrigé : surzoom de 5 % + 6 % × intensité de la secousse.
- Vu : le flash blanc durait 2 images comme demandé. Contrôle fait sur l'image t = 19,15 s (blanche) et sur t = 19,3 s (aberration en décroissance).
