import json, os
INS, PLUS = 45.85, 9.4   # sept plans de combat ajoutés après 45,85 s : tout ce qui suit est décalé
FIN = 72.0
VX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temps.json')))   # début de chaque réplique (temps d'avant l'ajout, sauf NEUF : temps de la vidéo), partagé avec la scène
NEUF = ('n14', 'n13', 's5')
def vers(t): return t + PLUS if t >= INS - 1e-6 else t
