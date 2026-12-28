import json, os
FIN = 74.15
VX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temps.json')))   # début de chaque réplique (secondes), partagé avec la scène
def vers(t): return t
