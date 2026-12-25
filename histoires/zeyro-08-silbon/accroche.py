# Monte l'accroche avec Zeyro (9 s à la place des 5 premières) : python3 accroche.py mix_avec_cri.wav mix_sans_cri.wav sortie.wav
import sys, wave, numpy as np
R = 44100; rng = np.random.default_rng(6); T0, T1 = 5.0, 9.0      # fin de l'ancienne accroche, fin de la nouvelle
def lis(f): w = wave.open(f); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; return x.reshape(-1, w.getnchannels())
A, B = lis(sys.argv[1]).copy(), lis(sys.argv[2]).copy(); n = int((T1 - 4.97) * R); I = np.zeros(n); u = np.arange(n) / R
act = lambda x: np.sqrt((x[np.abs(x) > .02] ** 2).mean()); niv = act(B.mean(1)[int(35.3 * R):int(37.0 * R)])
def met(x, a, g=1.): i = int((a - 4.97) * R); I[i:i + len(x)] += g * x[:n - i]
# le cri s'arrête net : grillons, un filet de vent, et sa voix
for f, v, p in ((4300, 17, 0), (4750, 21, .4)): I += .020 * np.sin(2 * np.pi * f * u) * np.clip(np.sin(2 * np.pi * v * u), 0, 1) ** 2 * (np.sin(2 * np.pi * (.8 * u + p)) > -.2)
for f, a, g in (('h_fini', 5.42, 1.05), ('h_gueule', 6.55, 1.05)): x = lis(f'voix/{f}.wav')[:, 0]; met(x * niv / act(x), a, g)
for a, g in ((6.98, .30), (8.40, .10)): x = np.arange(int(.30 * R)) / R; met(np.sin(2 * np.pi * np.cumsum(700 + 900 * (x / .30) ** 2) / R) * np.sin(np.pi * x / .30) ** 2, a, g * .5)      # goutte de sueur
q = 700; r = np.linspace(0, 1, q); I[:q] *= r; I[-q:] *= r[::-1]; a = A[:int(4.97 * R)]; a[-q:] *= r[::-1, None]; b = B[int(T0 * R):]; b[:q] *= r[:, None]
X = np.concatenate([a, np.stack([I, I], 1), b]); w = wave.open(sys.argv[3], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(X, -1, 1) * 32767).astype(np.int16).tobytes()); print('durée %.3f' % (len(X) / R), 'niveau voix %.3f' % niv)
