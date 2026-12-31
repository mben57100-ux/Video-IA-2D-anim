"""python3 outils/recouper.py histoires/X Nom : version resserrée d'un épisode déjà rendu, sans rien recalculer en 3D.
Lit histoires/X/coupe.json = {"garde": [[début, fin], ...] en secondes de l'original, "bas": hauteur des sous-titres}
→ histoires/X/build/Nom.mp4 : images gardées, son recollé en fondu court, sous-titres recalés."""
import sys, os, json, re, subprocess, wave, numpy as np
H = os.path.abspath(sys.argv[1]) + '/'; B = H + 'build/'; J = json.load(open(H + 'coupe.json')); G = [(round(a * 30), round(b * 30)) for a, b in J['garde']]
pos, x = [], 0
for a, b in G: pos.append(x); x += b - a
N = x
# son
w = wave.open(B + 'fin.wav'); R, C = w.getframerate(), w.getnchannels(); S = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, C).astype(float); L = int(.024 * R); O = np.zeros((N * R // 30 + L, C)); k = np.sqrt(np.linspace(0, 1, L))[:, None]
for (a, b), p in zip(G, pos):
    i, j, q = a * R // 30, b * R // 30, p * R // 30; s = S[i:min(len(S), j + L)].copy(); n = min(L, len(s))
    if q: s[:n] *= k[:n]
    if len(s) > j - i: s[j - i:] *= k[::-1][:len(s) - (j - i)]
    O[q:q + len(s)] += s[:len(O) - q]
O = O[:N * R // 30]; f = int(J.get('fondu', .12) * R); O[-f:] *= np.linspace(1, 0, f)[:, None]
o = wave.open(B + 'coupe.wav', 'wb'); o.setnchannels(C); o.setsampwidth(2); o.setframerate(R); o.writeframes(np.clip(O, -30000, 30000).astype(np.int16).tobytes())
# sous-titres
t = lambda s: sum(float(v) * m for v, m in zip(s.split(':'), (3600, 60, 1))); h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'; out = []
bas = int(re.search(r'^BAS = (\d+)', open(H + 'sous_titres.py').read(), re.M)[1]); d = J.get('bas', bas) - bas
for l in open(B + 'st.ass').read().split('\n'):
    if not l.startswith('Dialogue'): out.append(l); continue
    c = l.split(',', 9); a0, b0 = t(c[1]), t(c[2]); c[9] = re.sub(r'\\pos\(540,(\d+)\)', lambda m: f'\\pos(540,{int(m[1]) + d})', c[9]); P = []
    for (a, b), p in zip(G, pos):
        u, v = max(a0, a / 30), min(b0, b / 30)
        if v - u > .12: P.append([p / 30 + u - a / 30, p / 30 + v - a / 30])
    M = []
    for q in P:
        if M and q[0] - M[-1][1] < .05: M[-1][1] = q[1]
        else: M.append(q)
    for u, v in M: c[1], c[2] = h(u), h(v); out.append(','.join(c))
open(B + 'coupe.ass', 'w').write('\n'.join(out))
sel = '+'.join(f'between(n\\,{a}\\,{b - 1})' for a, b in G); V = B + sys.argv[2] + '.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-r', '30', '-f', 'concat', '-safe', '0', '-i', B + 'liste.txt', '-i', B + 'coupe.wav', '-filter_complex', f"[0:v]setpts=N/30/TB,select='{sel}',setpts=N/30/TB,ass={B}coupe.ass:fontsdir={H}police[v]", '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '30', '-af', 'aresample=176400,alimiter=limit=0.70:attack=2:release=60:level=false,aresample=44100', '-c:a', 'aac', '-b:a', '256k', '-aac_tns', '0', '-aac_pns', '0', '-aac_is', '0', '-movflags', '+faststart', V], check=True)
print(V, subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=width,height,nb_read_packets,duration', '-of', 'csv=p=0', V], capture_output=True, text=True).stdout.split(), [round(p / 30, 2) for p in pos])
