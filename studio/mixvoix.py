"""Effets de personnage + bande-voix calée. usage: mixvoix.py brut/ traite/ sortie.mp3 [id=variante ...]"""
import sys, os, subprocess as sp, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voix import REPLIQUES
from concurrent.futures import ThreadPoolExecutor
COUPE = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
PROPRE = "[0]{c},acompressor=threshold=-20dB:ratio=3[o]"
FX = dict(hadj=PROPRE, petit=PROPRE, narrateur=PROPRE,                                       # voix de la série : aucun effet
 bete="[0]{c},asplit=2[a][b];[a]rubberband=pitch=0.88[a1];[b]rubberband=pitch=0.62,volume=0.45[b1];[a1][b1]amix=2:normalize=0,volume=4dB,asoftclip=type=tanh,bass=g=3[o]",
 cri="[0]{c},asplit=3[a][b][d];[a]rubberband=pitch=0.82[a1];[b]rubberband=pitch=0.50,volume=1.1[b1];[d]rubberband=pitch=1.05,volume=0.4[d1];[a1][b1][d1]amix=3:normalize=0,bass=g=6,volume=9dB,asoftclip=type=atan,aecho=0.8:0.7:45|90:0.35|0.2[o]",
 demon="[0]{c},asplit=2[a][b];[a]rubberband=pitch=0.90[a1];[b]rubberband=pitch=0.55,volume=1.2[b1];[a1][b1]amix=2:normalize=0,bass=g=6,volume=7dB,asoftclip=type=atan,aecho=0.8:0.7:60|130:0.35|0.2[o]",
 mere="[0]{c},asplit=2[a][b];[a]rubberband=pitch=0.62[a1];[b]rubberband=pitch=0.42,volume=1.3[b1];[a1][b1]amix=2:normalize=0,bass=g=8,volume=8dB,asoftclip=type=atan,aecho=0.8:0.8:80|170:0.45|0.3[o]")
CIBLE = dict(hadj=-15, petit=-16, narrateur=-16, bete=-16, cri=-12, demon=-11, mere=-11)
dur = lambda f: float(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
def traite(j):
    nom, role, a, b = j; out = f'{b}/{nom}.wav'
    sp.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{a}/{nom}.mp3', '-filter_complex', FX[role].format(c=COUPE) + f';[o]loudnorm=I={CIBLE[role]}:TP=-1.5:LRA=11,aresample=44100[z]', '-map', '[z]', out], check=True); return nom, dur(out)
if __name__ == '__main__':
    a, b, out = sys.argv[1:4]; alt = dict(x.split('=') for x in sys.argv[4:]); os.makedirs(b, exist_ok=True);
    with ThreadPoolExecutor(4) as ex: D = dict(ex.map(traite, [(i, r, a, b) for i, r, _, _ in REPLIQUES]))
    fin, cale, cmd, fl = 0, {}, [], ''
    for n, (i, r, t, _) in enumerate(REPLIQUES):
        f = alt.get(i, i); t0 = max(t, fin + .12); fin = t0 + D[f]; cale[i] = dict(role=r, fichier=f, debut=round(t0, 2), fin=round(fin, 2)); cmd += ['-i', f'{b}/{f}.wav']; fl += f'[{n}]adelay={int(t0 * 1000)}:all=1[v{n}];'
    fl += ''.join(f'[v{n}]' for n in range(len(REPLIQUES))) + f'amix={len(REPLIQUES)}:normalize=0,alimiter=limit=0.9,apad=whole_dur=67.5[o]'
    sp.run(['ffmpeg', '-v', 'error', '-y', *cmd, '-filter_complex', fl, '-map', '[o]', '-b:a', '192k', out], check=True)
    json.dump(cale, open(os.path.splitext(out)[0] + '.json', 'w'), indent=1)
    for (i, r, t, _) in REPLIQUES: c = cale[i]; print(i, r, 'visé', t, '->', c['debut'], 'à', c['fin'], '<< DÉCALÉ' if c['debut'] - t > .15 else '')
