"""python3 outils/assembler.py histoires/X Nom-De-La-Video : colle les morceaux rendus, ajoute son et sous-titres, puis contrôle le résultat.
→ histoires/X/build/Nom-De-La-Video.mp4 (1080×1920) et build/controle.png (une image par seconde)"""
import subprocess, sys, os, glob, numpy as np
H = os.path.abspath(sys.argv[1]) + '/'; B = H + 'build/'; sys.path.insert(0, H); import montage; FIN = montage.FIN; AV = getattr(montage, 'AVANT', [])      # AVANT : morceaux (dans build/) posés avant le premier plan, voir accroche.py de l'épisode hadj-05
N = round(FIN * 30); L = sorted((tuple(map(int, os.path.basename(f)[:-4].split('_'))) for f in glob.glob(B + 'u/*_*.mp4') if 'tmp' not in f)); x = 0
for a, b in L:
    if a != x: sys.exit(f'trou ou doublon dans les morceaux : attendu {x}, trouvé {a}')
    x = b
if x != N: sys.exit(f'il manque la fin : {x} images sur {N}')
open(B + 'liste.txt', 'w').write(''.join(f"file '{B}{f}'\n" for f in AV) + ''.join(f"file '{B}u/{a}_{b}.mp4'\n" for a, b in L)); O = B + sys.argv[2] + '.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-r', '30', '-f', 'concat', '-safe', '0', '-i', B + 'liste.txt', '-i', B + 'son.m4a', '-vf', f'setpts=N/30/TB,ass={B}st.ass:fontsdir={H}police', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'copy', '-movflags', '+faststart', O], check=True)
print(O, subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=width,height,nb_read_packets:format=duration,size', '-of', 'csv=p=0', O], capture_output=True, text=True).stdout.split())
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', O, '-vf', 'scale=54:96,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout; X = np.frombuffer(r, np.uint8).reshape(-1, 96, 54).astype(float); d = lambda a, b: np.abs(X[a] - X[b]).mean()
for i in range(2, len(X) - 2):
    a, b, c = d(i - 1, i), d(i, i + 1), d(i - 1, i + 1)
    if min(a, b) > 9 and c < .55 * min(a, b): print('image isolée à regarder : %.2f s' % (i / 30))
    if a < .02: print('image figée : %.2f s' % (i / 30))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', O, '-vf', f'fps=1,scale=216:-1,tile=10x{-(-int(FIN) // 10)}', '-frames:v', '1', B + 'controle.png'], check=True); print(B + 'controle.png')
