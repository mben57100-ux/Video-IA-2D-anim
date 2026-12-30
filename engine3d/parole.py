"""PAROLE : fabrique une réplique ElevenLabs ET les mouvements de bouche exacts qui vont avec.
La voix est demandée avec le temps de chaque lettre ; les lettres deviennent des sons français, les sons des formes de bouche.
  python3 parole.py CLE_FICHIER DOSSIER < lignes      (ligne : nom|id de voix|texte|vitesse)
→ DOSSIER/nom.wav et DOSSIER/nom.json = [[t, forme, force], …]   (lu par zk3d_parole.js)"""
import sys, json, re, base64, subprocess, urllib.request, unicodedata
import numpy as np
R = 44100
# mots qui ne se lisent pas comme ils s'écrivent (sons séparés par des espaces)
MOTS = {'c': 's', 'es': 'è', 'hein': 'in', 'oh': 'o', 'mec': 'm è c', 'mif': 'm i f', 'blase': 'b l a z', 'cent': 's an', 'mat': 'm a t', 'wesh': 'ou è ch', 'est': 'è', 'et': 'é', 'les': 'l é', 'des': 'd é', 'mes': 'm é', 'tes': 't é', 'ses': 's é', 'ces': 's é', 'eu': 'u', 'monsieur': 'm e s i eu', 'bismillah': 'b i s m i l a', 'marhba': 'm a r b a',
        'zeyro': 'z é r o', 'fils': 'f i s', 'femme': 'f a m', 'dot': 'd o t', 'couscous': 'c ou s c ou s', 'jnoun': 'j n ou n', 'jnouns': 'j n ou n', 'sud': 's u d', 'tous': 't ou s', 'plus': 'p l u', 'a': 'a', 'y': 'i', 'trois': 't r ou a', 'suna': 's ou n a', 'arashi': 'a r a ch i', 'mariage': 'm a r i a j', 'demande': 'd e m an d', 'quelqu': 'c è l c'}
REGLES = [('eau', 'ô'), ('oin', 'ou in'), ('ien(?![n])', 'i in'), ('aill', 'a i'), ('eill|eil', 'è i'), ('ouill', 'ou i'), ('ill', 'i i'), ('tion', 's i on'), ('oi', 'ou a'), ('ou|oû|où', 'ou'), ('au|ô', 'ô'), ('ain|ein|aim', 'in'), ('ai|ei|ê|è|ë', 'è'),
          ('(an|am|en|em)(?![aeiouyéèêhnm])', 'an'), ('(on|om)(?![aeiouyéèêhnm])', 'on'), ('(in|im|un|um|yn)(?![aeiouyéèêhnm])', 'in'), ('œu|eu', 'eu'), ('ch|sh', 'ch'), ('gn', 'n'), ('ph', 'f'), ('qu|q', 'c'), ('gu(?=[eiyéè])', 'c'), ('g(?=[eiyéè])', 'j'), ('c(?=[eiyéè])|ç', 's'), ('(?<=[aeiouyéè])s(?=[aeiouyéè])', 'z'),
          ('(er|ez)$', 'é'), ('(?<=[a-zéèà]{2})es$', ''), ('(?<=[a-zéèà]{2})e$', ''), ('(?<=[a-zéèàù])[tdsxpz]+$', ''), ('e(?=([bcdfglmnprst])\\1|[lrcstx][bcdfglmnpqrstv]|[lrcf]$)', 'è'), ('à|â', 'a'), ('é', 'é'), ('i|î|y', 'i'), ('u|û|ù', 'u'), ('o', 'o'), ('e', 'e'), ('a', 'a'), ('h', ''), ('x', 'c s'), ('w', 'ou'), ('k', 'c'), ('([bcdfglmnprstv])\\1', None), ('[bcdfgjlmnprstvz]', None)]
FORME = {'a': 'a', 'è': 'E', 'é': 'e', 'i': 'i', 'o': 'O', 'ô': 'o', 'ou': 'w', 'u': 'u', 'e': '@', 'eu': '@', 'an': 'A', 'on': 'o', 'in': 'E', 'm': 'm', 'b': 'm', 'p': 'm', 'f': 'f', 'v': 'f', 's': 's', 'z': 's', 'ch': 'j', 'j': 'j', 't': 't', 'd': 't', 'n': 't', 'l': 'l', 'c': 'k', 'g': 'k', 'r': 'r'}
def sons(mot, T):      # mot + [(début, fin)] par lettre → [(son, début, fin)]
    if mot in MOTS: S = MOTS[mot].split(); a, b = T[0][0], T[-1][1]; p = [1. if s in 'mbptdlcrgj' else 1.5 for s in S]; q = np.concatenate([[0], np.cumsum(p)]) / sum(p); return [(s, a + (b - a) * q[i], a + (b - a) * q[i + 1]) for i, s in enumerate(S)]
    i, out = 0, []
    while i < len(mot):
        for r, s in REGLES:
            m = re.compile(r).match(mot, i)
            if m and m.end() > i:
                L = [m[0][0]] if s is None else s.split(); a, b = T[i][0], T[m.end() - 1][1]
                for k, x in enumerate(L): out.append((x, a + (b - a) * k / len(L), a + (b - a) * (k + 1) / len(L)))
                if not L and out: out[-1] = (*out[-1][:2], b)
                i = m.end(); break
        else: i += 1
    return out
def lit(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype('float32') / 32768
def rms(x, t, d=.030): i = int(t * R); s = x[max(0, i - int(d * R)):i + int(d * R)]; return float(np.sqrt((s ** 2).mean())) if len(s) else 0.
def coupe(x, seuil=.018, garde=.05, blanc=.07):  # retire le silence des bords et raccourcit les blancs internes ; rend aussi t → t'
    h = int(.005 * R); e = np.array([np.sqrt((x[i:i + 2 * h] ** 2).mean()) for i in range(0, len(x), h)]); on = np.where(e > seuil)[0]; G = []; a = on[0]; p = a
    for i in on[1:]:
        if (i - p) * h / R > blanc: G.append((a, p)); a = i
        p = i
    G.append((a, p)); out, X, Y, c = [], [], [], 0
    for n, (a, b) in enumerate(G):
        i0 = max(0, a * h - int(garde / 2 * R)) if n else max(0, a * h - int(.015 * R)); i1 = min(len(x), (b + 1) * h + int((garde / 2 if n < len(G) - 1 else .08) * R)); s = x[i0:i1].copy(); f = min(200, len(s) // 4); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); X += [i0 / R, i1 / R]; Y += [c / R, (c + len(s)) / R]; c += len(s); out.append(s)
    return np.concatenate(out), lambda t: float(np.interp(t, X, Y))
EQ = 'highpass=f=60,equalizer=f=300:t=q:w=1:g=-3,equalizer=f=2700:t=q:w=1:g=4.5,highshelf=f=8000:g=3,deesser=i=.35,acompressor=threshold=-20dB:ratio=3.2:attack=4:release=90:makeup=4dB,alimiter=limit=.9'
def fait(cle, dos, nom, voix, texte, vit=1., langue='fr'):
    q = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voix}/with-timestamps?output_format=mp3_44100_192', data=json.dumps({'text': texte, 'model_id': 'eleven_v4', **({'language_code': langue} if langue != 'libre' else {'voice_settings': {'stability': .3}})}).encode(), headers={'xi-api-key': cle, 'Content-Type': 'application/json'})
    d = json.load(urllib.request.urlopen(q, timeout=90)); open(f'{dos}/{nom}.mp3', 'wb').write(base64.b64decode(d['audio_base64'])); json.dump({'texte': texte, **d['alignment']}, open(f'{dos}/{nom}.lettres.json', 'w')); return bouche(dos, nom, vit)
def bouche(dos, nom, vit=1.):
    A = json.load(open(f'{dos}/{nom}.lettres.json')); C, D, F = A['characters'], A['character_start_times_seconds'], A['character_end_times_seconds']; x, vers = coupe(lit(f'{dos}/{nom}.mp3')); mots, cur, dedans = [], [], 0
    for c, a, b in zip(C, D, F):
        if c == '[': dedans = 1
        l = unicodedata.normalize('NFC', c.lower().replace('’', "'"))
        if not dedans and (l.isalpha() or (l == '-' and 0)): cur.append((l, a, b))
        elif cur: mots.append(cur); cur = []
        if c == ']': dedans = 0
    if cur: mots.append(cur)
    ref = np.percentile([rms(x, t) for t in np.arange(0, len(x) / R, .02)], 92); K = []
    for m in mots:
        for s, a, b in sons(''.join(q[0] for q in m), [(vers(q[1]), vers(q[2])) for q in m]):
            f = FORME.get(s)
            if not f: continue
            if K and a - K[-1][3] > .11: K.append(['-', K[-1][3] + .03, 1, a - .05])
            g = max(rms(x, a + (b - a) * z) for z in (.25, .5, .75)); K.append([f, a, round(min(1.15, .55 + .55 * min(1.1, g / ref)), 2), b])
    out = [[round(a / vit, 3), f, g, round(b / vit, 3)] for f, a, g, b in K]
    if out: out.append([round(out[-1][3] + .04, 3), '-', 1, round(out[-1][3] + .2, 3)])
    json.dump(out, open(f'{dos}/{nom}.json', 'w')); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', f'rubberband=tempo={vit}:formant=preserved:pitchq=quality,' + EQ, f'{dos}/{nom}.wav'], input=x.tobytes()); return nom, round(len(x) / R / vit, 2), ' '.join(k[1] for k in out)
if __name__ == '__main__':
    from concurrent.futures import ThreadPoolExecutor
    cle = open(sys.argv[1]).read().strip(); L = [l.rstrip('\n').split('|') for l in sys.stdin if l.strip()]
    for r in ThreadPoolExecutor(4).map(lambda l: fait(cle, sys.argv[2], l[0], l[1], l[2], float(l[3]) if len(l) > 3 else 1., *l[4:5]), L): print(*r)
