# L'Hadj, ép. 07 : AÏCHA KANDICHA
Pêche de nuit à l'oued. Le Hadj invoque le Prince Raad (djinn du tonnerre) : il touche la canne, ils fusionnent en RAADJ (personnages originaux). Un œil rouge (croissant et éclair), un œil violet (étoile à huit branches). Techniques : œil du croissant, œil de l'étoile, les mille moineaux, finale claquette. Une seule grande image de BD, puis l'écran éclate.

| Voix | Texte |
|---|---|
| n1 | Si une femme t’appelle la nuit, au bord de l’eau… regarde jamais ses pieds ! |
| k1 | Viens… viens avec moi… |
| h1 | Chut. Ti fais fuir li poissons. |
| n2 | Aïcha Kandicha ! La djinnia la plus flippante du Maghreb ! |
| n3 | Elle est magnifique… et tous ceux qui l’ont suivie ont disparu. |
| k2 | Regarde-moi… |
| n4 | Putain, elle est où ?! Le Hadj… elle est où ?! |
| h2 | Derrière toi. |
| h3 | Mais ma fille… ti as di sabots ! Ti travailles à la ferme ? |
| n5 | Oh, sa bouche ! Le Hadj, sa bouche elle s’ouvre jusqu’au ventre ! |
| k3 | Je vais te noyer, vieillard ! |
| n6 | De là-dessous, personne remonte jamais. |
| h4 | Elle est bonne, hein. |
| h8 | Allez. Invocation ! |
| p1 | Qui ose déranger le Prince du tonnerre ?! |
| h9 | Toi. Touche ma canne, on fusionne. |
| p2 | Moi ? Fusionner avec un vieux en claquettes ? Jamais ! |
| p3 | Bon… une seule fois. |
| r1 | Ni le Hadj, ni le Prince… Moi, ci RAADJ ! |
| n10 | Oh la folie ! Un œil rouge, un œil violet ! |
| n11 | Il esquive tout, avec son thé à la main ! |
| r2 | L’œil du croissant ! |
| r3 | L’œil de l’étoile ! |
| r5 | Les mille moineaux ! |
| r4 | Finale… CLAQUETTE ! |
| n8 | Grillée comme une merguez ! |
| k4 | Pardon… J’appelle plus personne, c’est promis. |
| h7 | Tiens, mets ti claquettes. Ti vas attraper froid. |
| p4 | Cette fusion… on n’en parle à personne. |
| n9 | Et toi, si elle t’appelle ce soir… tu réponds ? |
| k5 | Viens… |

k0 : cri d'Aïcha (screamers). Voix de Raadj : Hadj et Prince superposés.

## Version 2 (retours du créateur)
- Accroche en un seul plan : Aïcha collée au Hadj dès la première image, sourire noir, plongée sur les sabots, gueule ouverte à 3 s, « Chut ».
- Personnages qui se suivent d'un plan à l'autre (il se lève à l'image, elle recule d'un bond, le Prince apparaît à droite du Hadj, Raadj garde sa place pendant tout le combat).
- Prince Raad : guerrier hâlé, crinière d'argent dressée par la foudre. Yeux de l'ép. 05 (feuilles de menthe, anneaux).
- « Les mille oiseaux ! », « L'œil rouge ! », « L'œil violet ! ».
- Ouverture : 1,8 s de combat (Raadj, ses deux yeux, les mille oiseaux) avant l'accroche. Final : grand rayon doré tiré par la claquette géante. Esquive fluide.
- Voix du Hadj refaite avec le réglage de la série (vieux, aigu, tremblant, accent algérien, langue libre) : consigne obligatoire à chaque réplique, sinon la voix tombe dans le grave.

## Révélation de Raadj (7 s, juste après la fusion)
Montage : `REV` dans montage.py et scene3d.js, plans R1 à R5 (secondes internes 100 à 107). Raadj sort de l'eau en silhouette dans une aura géante, puis se découvre des pieds au torse, de dos avec le burnous, enfin l'œil rouge et l'œil violet s'allument dans le noir. Musique originale : arpège qui monte, chœur scandé sur les tambours.
Silhouette réutilisable : uniformes `uSi`, `uSiP`, `uSiQ`, `uSiC` des matières de zk3d_peint.js.

## La gifle (2,7 s, avant la noyade)
Plans S1 à S3 (secondes internes 110 à 112,7, `GIF` dans montage.py et scene3d.js). Aïcha glisse derrière le Hadj qui boit son thé, arme le bras, le frappe au flanc (ralenti au contact), il vole et s'écrase dans l'eau. Un seul mouvement `gifle(u, t)` filmé sous trois angles ; la main est placée au millimètre avec `KA.mains.L`.
