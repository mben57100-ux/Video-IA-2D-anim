#!/bin/bash
# usage: montage2.sh dossier_images images_par_seconde son.wav sous-titres.ass duree sortie.mp4
cd "$(dirname "$0")/.."
ffmpeg -v error -y -framerate "$2" -pattern_type glob -i "$1/f?????.png" -i "$3" -vf "eq=contrast=1.06:brightness=0.015:saturation=1.05:gamma=1.5,vignette=PI/8,scale=1080:-2:flags=lanczos,ass=$4:fontsdir=assets,fps=24,format=yuv420p" -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100" -t "$5" -c:v libx264 -crf 21 -preset fast -c:a aac -b:a 192k -movflags +faststart "$6"
