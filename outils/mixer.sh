#!/bin/bash
# outils/mixer.sh histoires/X [gain dB, 1.6 par défaut] : bruitages + voix + musique + sous-titres → histoires/X/build/son.m4a et st.ass (viser environ -10 LUFS, crête sous -1.5)
cd "$(dirname "$0")/../${1%/}" || exit 1; mkdir -p build; B=$PWD/build; set -e
python3 son.py $B/voix.wav $B/bus.npy; python3 sous_titres.py $B/st.ass; python3 musique.py $B/voix.wav $B/bus.npy $B/mix.wav $B/musique.wav
ffmpeg -v error -y -i $B/mix.wav -af "volume=${2:-1.6}dB,lowpass=f=15000,aresample=176400,alimiter=limit=0.68:attack=2:release=60:level=false,aresample=44100" $B/fin.wav; ffmpeg -v error -y -i $B/fin.wav -c:a aac -b:a 256k -aac_tns 0 -aac_pns 0 -aac_is 0 $B/son.m4a
ffmpeg -hide_banner -i $B/son.m4a -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|Peak:"
