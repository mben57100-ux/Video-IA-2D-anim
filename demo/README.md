# Idris, épisode 1 : « Le moins sept »
Personnages, décors et histoire originaux. Rendu 3D toon (three.js) dans Chromium, assemblé par ffmpeg.

1. `npm install`
2. `python3 voix.py <dossier_modeles_piper>` : voix provisoires (ou déposer `voix/00.wav` à `12.wav`, puis `python3 voix.py . --env`)
3. `node timing.mjs` : cale les plans sur les voix
4. `node render.mjs qc` : planche de contrôle ; `node render.mjs full 720 24` : `out/video.mp4`
5. `python3 son.py` : `out/mix.wav`, puis mux avec ffmpeg

Dialogues : `lines.json`. Héros : `idris.js`. Créature : `creature.js`. Décors et plans : `main.js`.
Voix provisoires : Piper `tom` (AGPLv3) et `upmc` (CC BY-SA 4.0, à créditer) ; à remplacer avant publication.
