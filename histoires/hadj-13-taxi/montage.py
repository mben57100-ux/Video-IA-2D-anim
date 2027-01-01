import json, os
_d = os.path.dirname(os.path.abspath(__file__))
PL = dict(json.load(open(os.path.join(_d, 'plans.json'))))   # début de chaque plan (secondes), partagé avec la scène
VX = json.load(open(os.path.join(_d, 'temps.json')))   # début de chaque réplique
FIN = PL['FIN']
def vers(t): return t
