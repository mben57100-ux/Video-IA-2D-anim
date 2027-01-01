"""Effets de personnage + bande-voix calée. usage: mixvoix.py brut/ traite/ sortie.mp3 [id=variante ...]"""
import sys, os, subprocess as sp, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voix import REPLIQUES, ROLES
from concurrent.futures import ThreadPoolExecutor
COUPE = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
# Pas de décalage de hauteur numérique (ça fait robot) : la bête est seulement ralentie, comme une bande.
LENT = "asetrate=44100*{},aresample=44100"
FX = {r: "[0]aresample=44100,{c}" + f",atempo={ROLES[r][4]}[o]" for r in ('hadj', 'ilyes', 'narrateur')}
FX['bete'] = "[0]aresample=44100,{c}," + LENT.format(.90) + "[o]"
for r, a, b in (('cri', .88, .66), ('demon', .92, .70)):
    FX[r] = "[0]aresample=44100,{c},asplit=2[a][b];[a]" + LENT.format(a) + "[a1];[b]" + LENT.format(b) + ",volume=0.7[b1];[a1][b1]amix=2:normalize=0:duration=first,bass=g=5[o]"
FX['mere'] = "[0]aresample=44100,{c}," + LENT.format(.66) + ",atempo=1.15,bass=g=7,aecho=0.8:0.7:90|180:0.3|0.2[o]"
CIBLE = dict(hadj=-15, ilyes=-15, narrateur=-16, bete=-16, cri=-12, demon=-11, mere=-11)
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
    fl += ''.join(f'[v{n}]' for n in range(len(REPLIQUES))) + f'amix={len(REPLIQUES)}:normalize=0,apad=whole_dur=67.5,asplit[d][w];[w][{len(REPLIQUES)}]afir=dry=10:wet=10[r];anoisesrc=color=brown:amplitude=0.012:duration=67.5,lowpass=f=220,aformat=channel_layouts=mono[h];[d][r][h]amix=3:duration=first:weights=1 0.2 1:normalize=0,alimiter=limit=0.9:level=0,volume=-1dB[o]'
    cmd += ['-i', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/cuisine-ir.wav')]
    sp.run(['ffmpeg', '-v', 'error', '-y', *cmd, '-filter_complex', fl, '-map', '[o]', '-b:a', '192k', out], check=True)
    json.dump(cale, open(os.path.splitext(out)[0] + '.json', 'w'), indent=1)
    for (i, r, t, _) in REPLIQUES: c = cale[i]; print(i, r, 'visé', t, '->', c['debut'], 'à', c['fin'], '<< DÉCALÉ' if c['debut'] - t > .15 else '')
