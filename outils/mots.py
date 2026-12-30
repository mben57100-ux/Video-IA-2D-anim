"""python3 outils/mots.py a.wav b.wav … : ce qu'on entend vraiment, avec le temps de chaque mot (vérifie la prononciation, cale les sous-titres)."""
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small', compute_type='int8', cpu_threads=2)
for f in sys.argv[1:]:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype('float32') / 32768
    print(f, '%.2f s' % (len(x) / 16000), ' '.join(f'{w.word.strip()}@{w.start:.2f}' for s in m.transcribe(x, language='fr', word_timestamps=True, beam_size=2)[0] for w in s.words), flush=True)
