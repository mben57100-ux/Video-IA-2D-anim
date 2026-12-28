import json, os
FIN = 75.2
AVANT = ['acc_2700.mp4', 'acc_2738.mp4']      # accroche : images 2700 à 2776 (plan HK), son et sous-titres par accroche.py
VX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temps.json')))   # début de chaque réplique (secondes), partagé avec la scène
def vers(t): return t
