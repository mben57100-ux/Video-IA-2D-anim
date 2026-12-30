import json, os
COUPE, REPRISE, BASTON, D = 37.95, 40.8, 100., 350 / 30      # la grande baston, comptée à partir de 100 s, remplace 37,95 … 40,8 ; la suite est décalée de D
FIN = 63.2 + D
VX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temps.json')))   # début de chaque réplique (secondes), partagé avec la scène
def vers(t): return t - BASTON + COUPE if t >= BASTON - 1 else t if t < COUPE else max(t, REPRISE) + D
