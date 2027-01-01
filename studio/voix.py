"""Voix de l'épisode 1 (ElevenLabs). La clé vient de ELEVENLABS_API_KEY ou du proxy, jamais du code.
usage: voix.py dossier_brut"""
import sys, os, json, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
CLO, VALY, ADINA, OIRA = 'EMuO6fFLrXKOryHzij6K', 'JgQlYGzpXIS8wtMbmdFv', 'FvmvwvObRqIHojkEGh5N', 'Mw7z4OZeUftXQhplQJxC'
OLIVIER, MALYX = 'GFj5Qf6cNQ3Lgp8VKBwc', 'vfaqCOvlrKi4Zp7C2IAm'
# (identifiant, rôle, début visé en s, texte avec indications de jeu)
REPLIQUES = [
 ('01', 'demon', 0.1, "[screams loudly] BOUUUUUUUUUUUUH !!!"), ('02', 'mamie', 2.7, "[deadpan] T'as mangé, toi ?"), ('03', 'bete', 4.8, "[hesitant] Euh... non."),
 ('04', 'mamie', 6.8, "[flatly] Assieds-toi."), ('05a', 'bete', 8.5, "[confused] Mais..."), ('05b', 'cri', 9.3, "[shouting] JE VAIS VOUS DÉVORER !"),
 ('06', 'nino', 11.8, "[flatly] Pas avant la soupe."), ('07', 'mamie', 13.7, "[sternly] Ici, on crie pas le ventre vide. Un cri... une louche."),
 ('08', 'bete', 18.1, "[mocking] J'ai pas peur d'une sou..."), ('09', 'bete', 21.3, "[whimpering] C'est... c'est chaud !"), ('10', 'nino', 23.8, "[serious] Il faut souffler."),
 ('12', 'mamie', 29.0, "[deadpan] Une louche."), ('13', 'bete', 30.7, "[outraged] Mais j'ai RIEN DIT !"), ('14', 'nino', 32.8, "[sorry] Là, t'as crié."), ('15', 'mamie', 34.7, "[deadpan] Deux louches !"),
 ('17', 'bete', 40.4, "[begging] Pitié... j'ai plus faim."), ('19', 'nino', 45.7, "[whispers] Fallait pas dire ça."), ('20', 'mamie', 48.3, "[calmly] C'était l'entrée."),
 ('21', 'cri', 50.6, "[screams in terror] AAAAAAAAAAAAAAAAAH !!!"), ('22', 'bete', 53.3, "[panicked] Je passe plus ! Je passe plus !"), ('23', 'mamie', 55.8, "[kindly] Tiens. Pour la route."),
 ('24', 'bete', 58.3, "[moved, sniffling] Merci, Mamie."), ('25', 'mere', 61.0, "[shouting] T'AS MANGÉ ?!"), ('26', 'bete', 63.3, "[gulps] C'est ma mère."), ('27', 'mamie', 65.2, "[satisfied] Eh ben... fais-la entrer.")]
VOIX = dict(mamie=VALY, nino=ADINA, bete=OLIVIER, cri=OLIVIER, demon=MALYX, mere=VALY)
ESSAIS = [('02_clo', CLO, '02'), ('07_clo', CLO, '07'), ('06_oira', OIRA, '06'), ('14_oira', OIRA, '14'), ('01_malyx', MALYX, '01'), ('05b_malyx', MALYX, '05b'), ('25_malyx', MALYX, '25')]

def dire(job):
    nom, voix, texte, d = job; fp = f'{d}/{nom}.mp3'
    if os.path.exists(fp): return nom, 'déjà là'
    h = {'Content-Type': 'application/json'}; k = os.environ.get('ELEVENLABS_API_KEY')
    if k: h['xi-api-key'] = k
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voix}?output_format=mp3_44100_128', json.dumps(dict(text=texte, model_id='eleven_v3', language_code='fr', voice_settings=dict(stability=.5, similarity_boost=.75))).encode(), h)
    try: open(fp, 'wb').write(urllib.request.urlopen(rq, timeout=50).read()); return nom, 'ok'
    except urllib.error.HTTPError as e: return nom, f'{e.code} {e.read()[:200]}'
    except Exception as e: return nom, repr(e)

if __name__ == '__main__':
    d = os.path.abspath(sys.argv[1]); os.makedirs(d, exist_ok=True); T = {r[0]: r[3] for r in REPLIQUES}
    jobs = [(i, VOIX[r], t, d) for i, r, _, t in REPLIQUES] + [(n, v, T[i], d) for n, v, i in ESSAIS]
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(dire, jobs): print(*r)
