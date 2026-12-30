#!/bin/bash
# outils/apercu.sh histoires/X t1,t2 [t3,t4 …] : images fixes aux temps donnés (un groupe = un processus, 3 au maximum) → histoires/X/build/planche.png
cd "$(dirname "$0")/.."; H=${1%/}; shift; [ $# -gt 3 ] && { echo "3 groupes au maximum"; exit 1; }
T=$(mktemp -d); for f in engine3d/zk3d_*.js $H/scene3d.js; do cp $f $T/x.mjs; node --check $T/x.mjs 2>$T/e || { echo "ERREUR dans $f"; grep -E "Error|mjs:" $T/e; exit 1; }; done
mkdir -p $H/build/preview; rm -f $H/build/preview/*.png; i=0; for L in "$@"; do i=$((i+1)); node engine3d/render3d.js $H preview $L > $T/$i.log 2>&1 & done; wait; grep -hE "pageerror|DBG|Error" $T/*.log | sort -u | head
n=$(ls $H/build/preview/*.png | wc -l); c=$(( n < 5 ? n : 5 )); ffmpeg -v error -y -pattern_type glob -i "$H/build/preview/*.png" -vf "scale=400:-1,tile=${c}x$(( (n + c - 1) / c ))" -frames:v 1 $H/build/planche.png && echo "$H/build/planche.png ($n images)"
