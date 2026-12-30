#!/bin/bash
# outils/rendre.sh histoires/X : rendu final 1080×1920 par morceaux de 50 images, 3 à la fois. Reprend où il s'était arrêté. À lancer en arrière-plan (environ 1 h 15 pour 75 s sur 4 processeurs).
# Après une modification de la scène, effacer les morceaux touchés dans histoires/X/build/u.
cd "$(dirname "$0")/.."; export H=${1%/}; mkdir -p $H/build/u; N=$(python3 -c "import sys; sys.path.insert(0, '$H'); from montage import FIN; print(round(FIN * 30))")
un() { a=$1; b=$2; O=u/${a}_$b; [ -f $H/build/$O.mp4 ] && exit 0; L=$H/build/u/$a.log; DSF=1 Q="ss=2&ms=4" HQ=1 OUT=$O.tmp.mp4 node engine3d/render3d.js $H clip $(python3 -c "print($a / 30, $b / 30, sep=',')") > $L 2>&1
  n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $H/build/$O.tmp.mp4); if [ "$n" = $((b - a)) ] && ! grep -q pageerror $L; then mv $H/build/$O.tmp.mp4 $H/build/$O.mp4; rm $L; echo "$a-$b ok $(date +%T)"; else echo "$a-$b ECHEC ($n images) voir $L"; fi; }
export -f un; for ((a = 0; a < N; a += 50)); do echo $a $((a + 50 < N ? a + 50 : N)); done | xargs -P 3 -L 1 bash -c 'un $0 $1'; echo "FINI $(ls $H/build/u/*_*.mp4 | grep -vc tmp) morceaux sur $(( (N + 49) / 50 ))"
