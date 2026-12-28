"""python3 accroche.py : accroche de 76 images posée avant le montage (« Les abonnés… donnez-moi votre ki ! »).
Après mixer.sh : fabrique le son de l'accroche, le colle devant build/fin.wav → build/son.m4a, et décale les sous-titres (build/st.ass)."""
import subprocess, sys, re, wave, numpy as np
D = 76 / 30; B = 'build/'
s = open('son.py').read(); t = s[:s.index('for c in (1.65')]; v = s[s.index('def vrombe'):s.index('vrombe(25.22')]; e = s[s.index('def etincelle'):s.index('[etincelle')]; f = s[s.index('M = np.tanh'):].replace("X[-2500:] *=", "n9 = int(D9_ * R); X, B, V, K = X[:n9], B[:n9], V[:n9], K[:n9]; X[-1200:] *=").replace('1, 0, 2500', '1, 0, 1200')
open(B + '_acc_son.py', 'w').write(t + f"\nVX = {{**VX, 'hk': .05}}; D9_ = {D}\n" + v + e + '''
cogne(.0, 32, 2.0); choc(.02, 1.2, 28); clameur(.05, 1.6, .22); vrombe(0., 2.5, .15, 70, 210); foule(0, 2.6, .08); P_('hk', 1.95, 20, .06); eclairs(.2, 2.4, 8, .08); [etincelle(.4 + .075 * i, (1175, 1397, 1760, 2093, 2349, 2794)[(i * 5) % 6], .055) for i in range(27)]; montee(2.0, .52, .5, 200, 2200)
''' + f)
m = open('musique.py').read(); a = m.index('coup(.02, 126)'); b = m.index('d = tempfile.mkdtemp()'); q = m[b:]; q = re.sub(r'for a, b in \(\(14\.82.*', '', q); q = re.sub(r'NIV = .*', 'NIV = [(0, .15), (3, .15)]', q)
open(B + '_acc_mus.py', 'w').write(m[:a] + f'FIN = {D}\n' + "coup(.02, 127, .5); N('choeur', .03, 2.45, (50, 57, 62, 66), 118); N('cordes', .03, 2.45, (62, 66, 69, 74), 108); N('cor', .03, 2.45, (38, 45, 50), 112); [N('koto', .10 + .15 * k, .25, m, 104) for k, m in enumerate((62, 66, 69, 74, 69, 74, 78, 81, 78, 81, 86, 90, 86, 90, 93))]; [N('taiko', .30 + .28 * k, .1, 38, 88 + 4 * k) for k in range(8)]\n" + q)
r = lambda *c: subprocess.run(c, check=True); env = 'PYTHONPATH=.'
r('env', env, 'python3', B + '_acc_son.py', B + 'av.wav', B + 'ab.npy'); r('env', env, 'python3', B + '_acc_mus.py', B + 'av.wav', B + 'ab.npy', B + 'am.wav')
r('ffmpeg', '-v', 'error', '-y', '-i', B + 'am.wav', '-af', 'volume=1.3dB,lowpass=f=15000,aresample=176400,alimiter=limit=0.68:attack=2:release=60:level=false,aresample=44100', B + 'af.wav')
lit = lambda f: (lambda w: np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()))(wave.open(f)); n = round(D * 44100); A = lit(B + 'af.wav')[:n]; A = np.pad(A, ((0, n - len(A)), (0, 0))); X = np.concatenate([A, lit(B + 'fin.wav')])
w = wave.open(B + 'tout.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100); w.writeframes(X.astype(np.int16).tobytes()); w.close()
r('ffmpeg', '-v', 'error', '-y', '-i', B + 'tout.wav', '-c:a', 'aac', '-b:a', '256k', '-aac_tns', '0', '-aac_pns', '0', '-aac_is', '0', B + 'son.m4a')
r('python3', 'sous_titres.py', B + 'st.ass'); L = open(B + 'st.ass').read().split('\n'); h = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'; sec = lambda x: (lambda q: int(q[0]) * 3600 + int(q[1]) * 60 + float(q[2]))(x.split(':'))
for i, l in enumerate(L):
    if l.startswith('Dialogue'): p = l.split(',', 3); L[i] = ','.join([p[0], h(sec(p[1]) + D), h(sec(p[2]) + D), p[3]])
k = next(i for i, l in enumerate(L) if l.startswith('Dialogue')); ro = '{\\c&H4B2DFF&}'; bl = '{\\c&HFFFFFF&}'
L[k:k] = [f'Dialogue: 0,{h(a)},{h(b)},P,,0,0,0,,{{\\pos(540,{y})}}{x}' for a, b, y, x in ((.05, 1.10, 1560, f'{ro}Les abonnés{bl}…'), (1.12, 2.50, 1526, 'donnez-moi'), (1.12, 2.50, 1594, f'votre {ro}ki{bl}\\h!'))]
open(B + 'st.ass', 'w').write('\n'.join(L)); print('accroche posée', len(X) / 44100)
