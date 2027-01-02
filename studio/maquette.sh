#!/bin/bash
# usage: maquette.sh dossier_images images_par_seconde son.wav sous-titres.ass largeur sortie.mp4
cd "$(dirname "$0")/.."; d=$(python3 -c "import json;print(json.load(open('episodes/01-minutage.json'))['duree'])")
ffmpeg -v error -y -framerate "$2" -pattern_type glob -i "$1/f?????.png" -i "$3" -vf "eq=contrast=1.08:brightness=0.03:saturation=1.1:gamma=1.15,vignette=PI/5,scale=$5:-2:flags=lanczos,ass=$4:fontsdir=assets,fps=24,fade=t=out:st=$(python3 -c "print($d-.35)"):d=0.35:color=white,format=yuv420p" -t "$d" -c:v libx264 -crf 19 -preset medium -c:a aac -b:a 192k -movflags +faststart "$6"
