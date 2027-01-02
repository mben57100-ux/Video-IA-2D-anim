"""Bande-voix calée. Voix BRUTES : on enlève les blancs et on égalise le volume, rien d'autre (les effets font robot).
usage: mixvoix.py voix/ sortie.mp3 [repliques.json]"""
import sys, os, re, glob, json, subprocess as sp; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voix import REPLIQUES
from concurrent.futures import ThreadPoolExecutor
COUPE = "aresample=44100,aformat=channel_layouts=mono,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse"
CRIS = ('cri', 'demon', 'mere')
def mesure(f):
    e = sp.run(['ffmpeg', '-hide_banner', '-i', f, '-af', COUPE + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    d = len(sp.run(['ffmpeg', '-v', 'error', '-i', f, '-af', COUPE, '-f', 's16le', '-'], capture_output=True).stdout) / 88200
    return float(re.search(r'mean_volume: (\S+)', e)[1]), float(re.search(r'max_volume: (\S+)', e)[1]), d
if __name__ == '__main__':
    a, out = sys.argv[1:3]
    if len(sys.argv) > 3: REPLIQUES = [(x['id'], x['role'], x['debut'], x['texte']) for x in json.load(open(sys.argv[3]))]
    F = {i: glob.glob(f'{a}/{i}.*')[0] for i, *_ in REPLIQUES}
    with ThreadPoolExecutor(4) as ex: Z = dict(zip(F, ex.map(mesure, F.values())))
    fin, cale, cmd, fl = 0, {}, [], ''
    for n, (i, r, t, _) in enumerate(REPLIQUES):
        moy, mx, d = Z[i]; g = min((-17 if r in CRIS else -21) - moy, -2 - mx); t0 = max(t, fin + .12); fin = t0 + d
        cale[i] = dict(role=r, fichier=F[i], debut=round(t0, 2), fin=round(fin, 2)); cmd += ['-i', F[i]]; fl += f'[{n}]{COUPE},volume={g:.1f}dB,adelay={int(t0 * 1000)}:all=1[v{n}];'
        print(i, r, 'visé', t, '->', round(t0, 2), 'à', round(fin, 2), f'{g:+.1f} dB', '<< DÉCALÉ' if t0 - t > .15 else '')
    fl += ''.join(f'[v{n}]' for n in range(len(REPLIQUES))) + f'amix={len(REPLIQUES)}:normalize=0,apad,atrim=0:67.5,asetpts=N/SR/TB[o]'
    sp.run(['ffmpeg', '-v', 'error', '-y', *cmd, '-filter_complex', fl, '-map', '[o]', '-b:a', '256k', out], check=True)
    json.dump(cale, open(os.path.splitext(out)[0] + '.json', 'w'), indent=1)
