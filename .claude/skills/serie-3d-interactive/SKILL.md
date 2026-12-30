---
name: serie-3d-interactive
description: Série TikTok 3D low-poly interactive « à toi de choisir » (épisodes de 100–140 s, 9:16) — thriller/horreur réaliste à la 2e personne, rue de nuit sous la pluie, HUD de jeu (chrono, BPM qui monte, appel 112, distance « IL EST À 20 m », cartes « RÈGLE N°X », position envoyée), résumé + résultats des votes au début, deux choix A/B à la fin que le public vote en commentaire. Rendu 3D Three.js (moteur engine3d/) + voix ElevenLabs de l'utilisateur. À utiliser pour toute demande de série 3D, vidéo à choix, « vote en commentaire », style « NE COURS PAS ».
---

# SÉRIE 3D INTERACTIVE — « c'est toi qui choisis »

Référence analysée : série « NE COURS PAS » (@apokalyps.cine), parties 4 et 5 → `references/scripts-ne-cours-pas.md`, images `references/frames/`.
**Ne pas copier** leur titre, leur méchant ni leur intrigue : on reprend le **format** et le **style visuel**, avec nos propres séries (voir §8).
Moteur : `engine3d/` (`kit.js` scène 3D, `hud.js` interface, `page3d.html`, `render3d.js`). Démo : `histoires/_demo-3d/scene3d.js` (copie `scripts/demo-scene3d.js`).

## 1. Specs

| Paramètre | Valeur |
|---|---|
| Format | 1080×1920, 30 fps, -14 LUFS |
| Épisode | 100–140 s ; ~260–340 mots de voix |
| Rendu | ~0,7–1 s / image (SwiftShader) → 3 workers ≈ 15–25 min pour un épisode |
| Série | épisodes numérotés « PARTIE N », chaque fin = vote A/B en commentaire, la partie suivante suit la majorité |

## 2. Structure d'un épisode

| # | Bloc | Temps | Contenu |
|---|---|---|---|
| 1 | **RÉSUMÉ ÉCLAIR** | 0–8 s | 3–4 phrases qui rappellent tout (« Un inconnu t'a piqué. Une fausse ambulance te suit. ») sur des plans rapides |
| 2 | **RÉSULTAT DU VOTE** | 6–10 s | « …comme presque neuf sur dix d'entre vous. » + panneau `hudPoll` (pourcentages) ; titre `hudTitle` (« PARTIE N ») |
| 3 | **MÉCANIQUE DE TENSION** | tout l'épisode | Une jauge qui monte : BPM / produit / batterie / temps. Règle du jeu énoncée (« à chaque battement, le produit monte ») |
| 4 | **ESCALADE en paliers** | ~60–90 s | Chaque palier : un danger concret + une **RÈGLE N°X** de survie (vraie règle de sécurité, numérotée) + une distance qui diminue |
| 5 | **AIDE / ALLIÉ IMPARFAIT** | | Appel au 112 (opératrice), passant, vendeur… qui aide mais avec une faille (mauvaise adresse, lumière qui s'éteint) |
| 6 | **RÈGLE DU MÉCHANT** | | Un comportement inquiétant et constant (« Il ne se presse pas. Il n'entre jamais. Il attend qu'on ouvre. ») + rappel d'un indice d'avant (« Tac… tac. Comme sur le banc. ») |
| 7 | **DILEMME** | 15 s | « Tu as deux choix. » A et B, **les deux risqués**, chacun avec un argument et un doute (« Les vrais ? Ou les leurs ? ») |
| 8 | **ÉCRAN DE VOTE** | 5–8 s | `hudVote` : deux boutons + 2 indices courts qui font débattre en commentaire |

## 3. Écriture

- 2e personne, présent, phrases de 2–8 mots ; fragments (« Vingt mètres. »).
- Réalisme : numéros d'urgence, adresses, gestes vrais ; les **règles** sont de vrais conseils de sécurité (crédibles, utiles).
- Le méchant parle peu ou pas ; sa présence se mesure en mètres.
- Chaque épisode plante 1 indice qui reviendra (gant bleu, bruit, cicatrice).
- Le dilemme final est équilibré : un commentaire doit pouvoir défendre A comme B.

## 4. Visuel 3D (`engine3d/kit.js`)

- `makeWorld({canvas, exposure, hemi, bloom, fog, sky})` : rendu ACES, ombres douces, brouillard, bloom.
- Décor : `street()` (chaussée mouillée réfléchissante, trottoirs, bordures, flaques, marquage), `buildings(world, côté, z0, z1)` (façades + fenêtres allumées), `streetLamp()` (+ `flicker`), `wallLamp()`, `shopFront()` (épicerie, **rideau métallique** `setShutter(p)`), `hotelFront()` (enseigne **néon**, vitre, accueil `setLobby`), `busStop()` (affiche « DISPARUS »), `rain()` (pluie + impacts au sol).
- Véhicules : `van({type:'ambulance'|'van', flashers})` (`setLights`, `setFlashers(t)`, `roll(dist)`, `openDoor(p)`), `car({color})`.
- **Distribution prête (personnages ORIGINAUX, pas ceux de la série de référence)** : `hero(world, kind, extra)` avec `ado` (cheveux bouclés, veste jaune ouverte, sac à dos rouge — héros par défaut), `lyceenne` (queue de cheval, doudoune violette, écharpe), `livreur` (casquette, veste bleue), `enfant` (petit frère/sœur), `voisin` (barbe, veste), `mamie` (chignon, lunettes) ; `creature(world, kind, extra)` avec `sansVisage` (très grand, chapeau, long manteau, visage lisse), `cheveux` (robe blanche, cheveux noirs sur le visage), `lapin` (costume + masque de lapin), `pale` (maigre, membres trop longs, tête allongée, yeux blancs, sourire noir plein de dents), `casque` (casque intégral visière noire), `ombre` (silhouette noire, yeux rouges). Poses de créature : `pose(t,'creep',{tilt})` (marche raide saccadée, tête penchée qui tressaute), `'still'` (immobile, `twitch`), `'reach'` (bras tendus). Démo casting : `histoires/_demo-3d-persos/`.
- Personnages sur mesure `person(world, {hair:'curly'|'spiky'|'ponytail'|'long'|'bun'|'short'|'grey', cap, hoodUp, backpack, jacket, scarf, beard, glasses, mustache, apron, faceless, glowEyes, grin, headScale, fedora, coat, dress, hairCurtain, mask:'rabbit', helmet, stretch, top, pants, shoes, scale, onSidewalk})` → `place(x,z,rotY)`, `pose(t, 'idle'|'walk'|'run'|'phone'|'point'|'knock'|'armsOut'|'kneel'|'fall', {talk, lookY})`. Grosse tête ronde, petit corps, comme la référence.
- Caméra : `camPath(camera, [{t,pos,look,fov}], t, shake)` ; un plan = une liste de clés ; cadrages jeu vidéo (épaule, dos, plongée, POV, reflet dans la vitre).
- `sign(text,…)` / `textTexture` pour enseignes, plaques, affiches.

## 5. HUD (`engine3d/hud.js`, SVG par-dessus la 3D)

`hudTitle(lt,{part,title:['NE …','…']})`, `hudPoll(lt,{part,items:[{k,label,pct}]})`, `hudClock('00:04')`, `hudBpm(t,bpm)` (cœur qui bat au tempo), `hudStress(t,k,bpm)` (vignette rouge pulsée), `hudCall(t,talking)` (112 + onde), `hudDistance(lt,'IL EST À','20 m')`, `hudRule(lt,n,'sous-titre')`, `hudMap(lt,{from,to})`, `hudChoice(lt,'A','Je tape sur la vitre')`, `hudVote(t,lt,{question,A,B,hints})`.
Sous-titres : karaoké MAJUSCULES `subtitles` de `engine/lib.js` (Montserrat/Roboto, mot-clé `[mot]R` rouge), y ≈ 1400, 1–3 mots.

## 6. Audio

- Voix (ElevenLabs, l'utilisateur) : un bloc de code par clip — `🎙️ NARRATEUR` (calme, tendu, proche), `📞 OPÉRATRICE 112` (passe-bas téléphone), `🧓 VENDEUR`… Balises `[tense, slower]`, `[whispers]`, `[breathless]`, `[short pause]`.
- Mix (`engine/sfx.py`) : **battement de cœur synchronisé au BPM du HUD**, pluie continue, moteur au pas, sirène/gyrophare, rideau métallique, coups sur le métal, bip d'appel ; silence avant chaque révélation ; jingle grave sur l'écran de vote.

## 7. Workflow

1. Choisir la série et l'épisode (ou celui de l'utilisateur) → `histoires/<serie>-pNN/script.md` (bloc / texte / plan 3D / HUD) + clips voix.
2. MP3 → `audio/voix/`, `clips.py` + `build_audio.py` (modèle Ghoula) → `build/timeline.json`.
3. `scene3d.js` (à partir de la démo) : décors, personnages, plans `camPath`, HUD calé sur `wordT()`.
4. `node engine3d/render3d.js histoires/<slug> preview 2,10,30` → planche → corriger → `node engine3d/render3d.js histoires/<slug> video 3` → `build_mix.py` → mux (cf. `engine/make_video.sh`, dernière étape).
5. Garder un fichier `histoires/<serie>/canon.md` : règles déjà données, indices plantés, résultats des votes, état des personnages.

## 8. Idées de séries (format identique, histoires originales)

- **« N'OUVRE PAS »** — tu gardes ta petite sœur ; quelqu'un se présente comme policier à l'interphone. Règles de sécurité à la porte.
- **« RESTE DANS LA VOITURE »** — panne sur une départementale la nuit ; une dépanneuse qui n'est pas la tienne s'arrête.
- **« DERNIER MÉTRO »** — tu t'endors, terminus, couloirs vides ; quelqu'un te suit de rame en rame.
- **« LA LOCATION »** — Airbnb, détecteur de fumée qui clignote (caméra ?), le propriétaire a encore les clés.
- **« NE RÉPONDS PAS »** — appels d'un numéro masqué qui décrit ce que tu fais en direct.

## 9. Limites honnêtes

Le rendu est généré en code (primitives low-poly, animations procédurales) : très proche de la référence pour les décors et personnages simples, mais pas d'animation capturée ni de modèles sculptés. Pour aller plus loin : Blender + assets libres (Kenney, Quaternius, Poly Pizza) + Mixamo pour les animations — on peut importer des `.glb` dans `kit.js` (GLTFLoader) si l'utilisateur en fournit.

## Personnages TOON (par défaut, demandé par l'utilisateur : « pareil que les vidéos »)
`engine3d/toon.js` : `toon(world, o)` / `toonCast(world, 'heros'|'herosPoncho'|'lyceenne'|'tekeTeke'|'masque'|'siffleur')` — ombrage en aplats (MeshToonMaterial 3 tons) + **contour noir** (coque inversée), **visage peint façon anime** (`faceTexture` : yeux blasés/neutres/surpris/en colère avec gros trait de paupière, iris + reflets, sourcils épais ; monstres : orbites noires, pupille rouge, sourire géant plein de dents, masque), **cheveux en mèches** (frange pointue, mèches latérales, épis ; `wild` pour Teke Teke), uniforme gakuran (col, boutons dorés), écouteurs filaires, boucle d'oreille, cure-dent, mains gantées/griffes. Mêmes poses que `kit.person` (+ `pockets`, `punch`, `scream`). Cadrer les gros plans sur la tête (y ≈ 1,9 m pour un ado). Démo : `histoires/_demo-toon/`.
Pour un rendu **identique** aux vidéos (modèles sculptés) : créer les personnages dans **VRoid Studio** (gratuit, style anime) ou Blender, exporter en `.vrm`/`.glb`, les envoyer → import via GLTFLoader / @pixiv/three-vrm et poses par os.
