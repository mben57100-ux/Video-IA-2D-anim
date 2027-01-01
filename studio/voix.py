"""Voix de l'épisode (ElevenLabs). La clé vient de ELEVENLABS_API_KEY ou du proxy, jamais du code.
usage: voix.py dossier_brut [id ...]   (sans id : toutes les répliques manquantes)"""
import sys, os, json, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
ML2, V3 = 'eleven_multilingual_v2', 'eleven_v3'
# rôle -> (voix, moteur, stabilité). L'Hadj, le petit-fils et le narrateur sont ceux de la série.
VOIX = dict(hadj=('tBRg3CVXzLEo4QScAJVD', ML2, .38), petit=('8RucHLL5UZQAiBKEHwqJ', ML2, .38), narrateur=('MBIQRZjHPU6xEjGuB3b8', ML2, .5),
            bete=('aQROLel5sQbj1vuIVi6B', V3, .0), cri=('aQROLel5sQbj1vuIVi6B', V3, .0), demon=('vfaqCOvlrKi4Zp7C2IAm', V3, .5), mere=('tBRg3CVXzLEo4QScAJVD', ML2, .3))
M = '[raspy creepy monster voice] '
REPLIQUES = [
 ('01', 'demon', 0.1, "[screams loudly] BOUUUUUUUUUUUUH !!!"), ('02', 'hadj', 2.8, "Ti as mangé, toi ?"), ('03', 'bete', 4.8, M + "[hesitant] Euh... non."),
 ('04', 'hadj', 6.8, "Allez, assieds-toi."), ('05a', 'bete', 8.5, M + "[confused] Mais..."), ('05b', 'cri', 9.3, M + "[shouting] JE VAIS VOUS DÉVORER !"),
 ('06', 'petit', 11.8, "Pas avant la soupe, frère."), ('07', 'hadj', 13.7, "Ici, on crie pas li ventre vide. Un cri... une louche."),
 ('08', 'bete', 18.1, M + "[mocking] J'ai pas peur d'une sou..."), ('09', 'bete', 21.3, M + "[whimpering] C'est... c'est chaud !"), ('10', 'petit', 23.9, "Il faut souffler, frère !"),
 ('12', 'hadj', 29.0, "Une louche."), ('13', 'bete', 30.7, M + "[outraged] Mais j'ai RIEN DIT !"), ('14', 'petit', 32.8, "Là, t'as crié, frère."), ('15', 'hadj', 34.7, "Deux louches !"),
 ('17', 'bete', 40.4, M + "[begging, crying] Pitié... j'ai plus faim."), ('18', 'narrateur', 43.6, "Grosse erreur."), ('19', 'petit', 45.7, "Oh non... fallait pas dire ça."), ('20', 'hadj', 48.3, "Ça, ci l'entrée."),
 ('21', 'cri', 50.6, M + "[screams in terror] AAAAAAAAAAAAAAAAAH !!!"), ('22', 'bete', 53.3, M + "[panicked] Je passe plus ! Je passe plus !"), ('23', 'hadj', 55.8, "Tiens. Pour la route."),
 ('24', 'bete', 58.3, M + "[moved, sniffling] Merci, Hadj."), ('25', 'mere', 61.0, "TI AS MANGÉ ?!"), ('26', 'bete', 63.3, M + "[gulps] C'est ma mère."), ('27', 'hadj', 65.2, "Alors, fais-la rentrer !")]

def dire(job):
    nom, (voix, moteur, stab), texte, d = job; fp = f'{d}/{nom}.mp3'
    if os.path.exists(fp): return nom, 'déjà là'
    h = {'Content-Type': 'application/json'}; k = os.environ.get('ELEVENLABS_API_KEY')
    if k: h['xi-api-key'] = k
    b = dict(text=texte, model_id=moteur, voice_settings=dict(stability=stab, similarity_boost=.8))
    if moteur == V3: b['language_code'] = 'fr'
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voix}?output_format=mp3_44100_128', json.dumps(b).encode(), h)
    try: data = urllib.request.urlopen(rq, timeout=50).read(); open(fp, 'wb').write(data); return nom, 'ok'
    except urllib.error.HTTPError as e: return nom, f'{e.code} {e.read()[:200]}'
    except Exception as e: return nom, repr(e)

if __name__ == '__main__':
    d = os.path.abspath(sys.argv[1]); os.makedirs(d, exist_ok=True); ids = set(sys.argv[2:])
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(dire, [(i, VOIX[r], t, d) for i, r, _, t in REPLIQUES if not ids or i in ids]): print(*r)
