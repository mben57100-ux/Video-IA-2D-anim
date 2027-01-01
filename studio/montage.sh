#!/bin/bash
# usage: montage.sh dossier_images sous-titres.ass sortie.mp4
cd "$(dirname "$0")/.."
ffmpeg -v error -y -framerate 24 -i "$1/f%04d.png" -vf "eq=contrast=1.08:brightness=0.03:saturation=1.1:gamma=1.15,vignette=PI/5,scale=1080:1920:flags=lanczos,ass=$2:fontsdir=assets,format=yuv420p" -c:v libx264 -crf 17 -preset medium -movflags +faststart "$3"
