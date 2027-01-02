"""Calcule le minutage de l'épisode à partir des vraies durées des voix.
usage: chrono.py voix/ sortie.json sortie.wav   -> plans, répliques, ouverture de bouche à 24 i/s, et la piste voix."""
import sys, os, glob, json, subprocess, wave, numpy as np
SR = 44100; FPS = 24
# plan, attente avant la voix, [(réplique, silence après)], respiration finale, durée minimale
PLANS = [
 ('1', .45, [('01', 0)], .05, 2.6), ('2', .35, [('02', 0)], .35, 1.9), ('3', .30, [('03', 0)], .25, 1.8), ('4', .75, [('04', 0)], .30, 2.2),
 ('5', .15, [('05a', .05), ('05b', 0)], .15, 2.8), ('6', .20, [('06', 0)], .25, 1.6), ('7', .25, [('07', 0)], .25, 3), ('8', .20, [('08', 0)], .75, 2),
 ('9', .25, [('09', 0)], .15, 2), ('10', .10, [('10', 0)], .15, 1.6), ('11', 0, [], 0, 2.3), ('12', 1.15, [('12', 0)], .25, 2.2), ('13', .05, [('13', 0)], .15, 1.8),
 ('14', .15, [('14', 0)], .15, 1.6), ('15', .10, [('15', 0)], .15, 1.1), ('16', 0, [], 0, 2.1), ('17', .30, [('17', 0)], .25, 2.5), ('18', .55, [('18', 0)], .45, 1.8),
 ('19', .15, [('19', 0)], .15, 1.8), ('20', 1.0, [('20', 0)], .30, 2.4), ('21', .10, [('21', 0)], .55, 2.1), ('22', .25, [('22', 0)], .15, 2.2), ('23', .25, [('23', 0)], .20, 1.7),
 ('24', .30, [('24', 0)], .25, 2), ('25', .90, [('25', 0)], .15, 2.4), ('26', .20, [('26', 0)], .25, 1.8), ('27', 1.0, [('27', 0)], .9, 2.6)]
ROLE = {**{k: 'hadj' for k in '02 04 07 12 15 20 23 27'.split()}, **{k: 'ilyes' for k in '06 10 14 19'.split()}, '18': 'narrateur', '25': 'mere', 'h1': 'ilyes', 'h2': 'hadj', 'i0': 'ilyes', 'i1': 'ilyes', 's1': 'hadj', 's2': 'hadj', 's3': 'hadj'}
COUPE = "aresample=44100,aformat=channel_layouts=mono,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,silenceremove=stop_periods=-1:stop_duration=0.45:stop_threshold=-45dB:stop_silence=0.3"
def voix(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', COUPE, '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
def calcule(PLANS, d, js, wv):
    t = 0; P, R, piste = [], [], []
    for p, av, L, ap, mini in PLANS:
        t0 = t; t += av
        for i, sil in L:
            x = voix(glob.glob(f'{d}/{i}.*')[0]); act = np.abs(x) > .05 * np.abs(x).max(); rms = np.sqrt((x[act] ** 2).mean()); cri = i in ('01', '05b', '21', '25')
            x = x * min(10 ** ((-14 if cri else -17) / 20) / rms, .84 / np.abs(x).max())                 # volume seulement
            n = SR // FPS; e = np.array([np.sqrt((x[k:k + n] ** 2).mean()) for k in range(0, len(x), n)]); e = np.clip(e / np.percentile(e, 92), 0, 1)
            R.append(dict(id=i, role=ROLE.get(i, 'bete'), plan=p, debut=round(t, 3), fin=round(t + len(x) / SR, 3), bouche=[round(float(v), 2) for v in e])); piste.append((t, x)); t += len(x) / SR + sil
        t = max(t + ap, t0 + mini); t = round(t * FPS) / FPS; P.append(dict(plan=p, debut=round(t0, 4), fin=round(t, 4)))
    y = np.zeros(int(t * SR) + 1, np.float32)
    for a, x in piste: k = int(a * SR); y[k:k + len(x)] += x[:len(y) - k]
    w = wave.open(wv, 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); json.dump(dict(duree=t, plans=P, repliques=R), open(js, 'w'), ensure_ascii=False)
    print('durée', round(t, 2)); [print(x['plan'], x['debut'], round(x['fin'] - x['debut'], 2)) for x in P]
if __name__ == '__main__': calcule(PLANS, *sys.argv[1:4])
