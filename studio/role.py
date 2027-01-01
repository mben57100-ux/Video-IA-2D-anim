"""Fait dire tout un rôle d'une seule traite (bien plus naturel que phrase par phrase), puis découpe.
usage: role.py dossier prises [rôle ...]"""
import sys, os, json, base64, subprocess, urllib.request; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voix import ROLES, REPLIQUES
from concurrent.futures import ThreadPoolExecutor
def prise(j):
    d, r, n = j; v, m, _, jeu, vit = ROLES[r]; txt = jeu; pos = {}
    for i, rr, _, t in REPLIQUES:
        if rr == r: pos[i] = (len(txt), len(txt) + len(t)); txt += t + '\n\n'
    txt = txt.rstrip(); h = {'Content-Type': 'application/json'}; k = os.environ.get('ELEVENLABS_API_KEY')
    if k: h['xi-api-key'] = k
    try: x = json.load(urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_192', json.dumps(dict(text=txt, model_id=m, voice_settings=dict(speed=vit))).encode(), h), timeout=100))
    except Exception as e: return r, n, repr(e), getattr(e, 'read', lambda: b'')()[:200]
    f = f'{d}/{r}_{n}.mp3'; open(f, 'wb').write(base64.b64decode(x['audio_base64'])); a = x['alignment']; c = a['characters']; T0, T1 = a['character_start_times_seconds'], a['character_end_times_seconds']
    if ''.join(c) != txt: return r, n, 'alignement différent', ''.join(c)[:80]
    fin = T1[-1]; L = list(pos.items())
    for q, (i, (p0, p1)) in enumerate(L):
        av = T1[L[q - 1][1][1] - 1] if q else 0; ap = T0[L[q + 1][1][0]] if q + 1 < len(L) else fin + .5
        s, e = max(T0[p0] - .12, (av + T0[p0]) / 2 if q else 0), min(T1[p1 - 1] + .25, (T1[p1 - 1] + ap) / 2)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse', f'{d}/{i}_{r}_{n}.wav'])
    return r, n, 'ok', round(fin, 1)
if __name__ == '__main__':
    d = os.path.abspath(sys.argv[1]); os.makedirs(d, exist_ok=True)
    with ThreadPoolExecutor(4) as ex:
        for x in ex.map(prise, [(d, r, n) for r in (sys.argv[3:] or ['hadj', 'ilyes', 'bete']) for n in range(1, int(sys.argv[2]) + 1)]): print(*x)
