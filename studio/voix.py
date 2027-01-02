"""Voix de l'épisode (ElevenLabs). La clé vient de ELEVENLABS_API_KEY ou du proxy, jamais du code.
usage: voix.py dossier_brut [id ...]   (sans id : toutes les répliques manquantes)"""
import sys, os, json, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
V3, V4, ML2 = 'eleven_v3', 'eleven_v4', 'eleven_multilingual_v2'
# Recette de la série : voix, moteur, stabilité, consigne de jeu en tête de texte, vitesse (appliquée au montage).
ROLES = dict(
 hadj=('tBRg3CVXzLEo4QScAJVD', V4, .3, '[old man, raspy high-pitched trembling voice, strong Algerian accent, calm] ', 1.08),   # recette de l'auteur ; dernier mot = le ton (calm, annoyed, sarcastic, angry, tired)
 ilyes=('uYwU1hsbnP5viqq9qhob', V3, .5, '[8 year old little boy, cute high-pitched child voice, cheeky and insolent, teasing] ', 1.05),
 narrateur=('MBIQRZjHPU6xEjGuB3b8', ML2, .5, '', 1), bete=('Pu9MMuPx0BqjFaVxHf8W', V4, .2, '[huge cartoon monster, native French speaker, very hoarse gravelly growling throat voice] ', 1.05), cri=('Pu9MMuPx0BqjFaVxHf8W', V4, .2, '[huge cartoon monster, native French speaker, very hoarse gravelly growling throat voice] ', 1.05),   # Gronk, validé
 demon=('vfaqCOvlrKi4Zp7C2IAm', V3, .5, '', 1), mere=('GDuNkpe7ZaGP7qw6qZf6', V4, .2, '[huge cartoon monster mother, native French speaker, very hoarse gravelly growling female voice] ', 1.05))
REPLIQUES = [
 ('01', 'demon', 0.1, "[screams loudly] BOUUUUUUUUUUUUH !!!"), ('02', 'hadj', 2.8, "Ti as MANGÉ, toi ?!"), ('03', 'bete', 4.8, "[caught off guard, small raspy voice] Euh... [embarrassed] non."),
 ('04', 'hadj', 6.8, "Allez… assieds-toi !"), ('05a', 'bete', 8.4, "[confused, raspy voice] Mais..."), ('05b', 'cri', 9.3, "[raspy monster, shouting with rage] JE VAIS VOUS DÉVORER !"),
 ('06', 'ilyes', 11.8, "Pas avant la SOUPE, frère !"), ('07', 'hadj', 13.7, "Ici, on crie pas li ventre vide ! Un cri… UNE LOUCHE !"),
 ('08', 'bete', 18.1, "[mocking, raspy voice, chuckles] J'ai pas peur d'une sou..."), ('09', 'bete', 21.3, "[gulps] [burning his tongue, whimpering] Aaah... c'est... c'est chaud !"), ('10', 'ilyes', 23.9, "Il faut SOUFFLER, frère !"),
 ('12', 'hadj', 29.0, "UNE louche !"), ('13', 'bete', 30.7, "[outraged, raspy voice cracking] Mais... mais j'ai RIEN DIT !"), ('14', 'ilyes', 32.8, "Là… t'as CRIÉ, frère !"), ('15', 'hadj', 34.7, "DEUX louches !"),
 ('17', 'bete', 40.2, "[sobbing, exhausted, out of breath] Pitié... [sniffles] j'ai plus faim..."), ('18', 'narrateur', 43.9, "Grosse erreur."), ('19', 'ilyes', 45.7, "Oh non… fallait PAS dire ça !"), ('20', 'hadj', 48.3, "Ça… ci l'ENTRÉE !"),
 ('21', 'cri', 50.6, "[screams in terror] AAAAAAAAAAAAAAAAAH !!!"), ('22', 'bete', 53.1, "[panicked, straining, raspy voice] Je passe plus ! Je passe plus !"), ('23', 'hadj', 55.9, "Tiens ! Pour la route !"),
 ('24', 'bete', 58.3, "[deeply moved, sniffling, raspy voice] Oh... merci, Hadj."), ('25', 'mere', 61.0, "TI AS MANGÉ ?!"), ('26', 'bete', 63.1, "[gulps, terrified whisper] C'est ma mère."), ('27', 'hadj', 65.3, "Alors… fais-la RENTRER !")]

def dire(job):
    nom, (voix, moteur, stab, jeu, vit), texte, d = job; fp = f'{d}/{nom}.mp3'
    if os.path.exists(fp): return nom, 'déjà là'
    h = {'Content-Type': 'application/json'}; k = os.environ.get('ELEVENLABS_API_KEY')
    if k: h['xi-api-key'] = k
    b = dict(text=jeu + texte, model_id=moteur, voice_settings=dict(stability=stab, similarity_boost=.8))
    if moteur == V4: b['voice_settings'] = dict(stability=stab, speed=vit)          # v4 : la vitesse se règle à la source
    if moteur == V3 and 'Algerian' not in jeu: b['language_code'] = 'fr'   # accent libre pour l'Hadj
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voix}?output_format=mp3_44100_128', json.dumps(b).encode(), h)
    try: data = urllib.request.urlopen(rq, timeout=50).read(); open(fp, 'wb').write(data); return nom, 'ok'
    except urllib.error.HTTPError as e: return nom, f'{e.code} {e.read()[:200]}'
    except Exception as e: return nom, repr(e)

if __name__ == '__main__':
    d = os.path.abspath(sys.argv[1]); os.makedirs(d, exist_ok=True); ids = set(sys.argv[2:])
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(dire, [(i, ROLES[r], t, d) for i, r, _, t in REPLIQUES if not ids or i in ids]): print(*r)
