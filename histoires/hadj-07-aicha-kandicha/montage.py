import json, os
FIN = 71.75
VX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temps.json')))   # début de chaque réplique (secondes, avant coupe), partagé avec la scène
COUPE = (3.0, 2.4)      # l'accroche est un seul plan : on saute de 3,0 à 5,4 s
def vers(t): return t if t < COUPE[0] else max(COUPE[0], t - COUPE[1])
