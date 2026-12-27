#!/bin/bash
# Installe ce qu'il faut pour le son et les vérifications (à lancer une fois par session). Chromium, Playwright et ffmpeg sont déjà là dans Claude Code sur le web.
set -e
command -v fluidsynth >/dev/null && [ -f /usr/share/sounds/sf2/FluidR3_GM.sf2 ] || { apt-get update -qq; apt-get install -y -qq fluidsynth fluid-soundfont-gm; }
python3 -c 'import numpy, mido' 2>/dev/null || pip install -q numpy mido
python3 -c 'import faster_whisper' 2>/dev/null || pip install -q faster-whisper
command -v ffmpeg >/dev/null || { echo "ffmpeg manque : apt-get install -y ffmpeg"; exit 1; }
node -e "require('playwright')" || { echo "Playwright manque"; exit 1; }
echo "tout est prêt"
