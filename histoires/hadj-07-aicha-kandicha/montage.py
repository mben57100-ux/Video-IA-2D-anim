import json, os
FIN = 74.84
VX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temps.json')))   # début de chaque réplique (secondes, avant coupe), partagé avec la scène
# seconde du plan → seconde de la vidéo : 1,8 s d'avant-goût du combat au début (temps négatifs), saut de 3,0 à 5,4 s dans l'accroche, grand rayon étiré autour de 62,2 s
PTS = ((-1.8, 0), (3.0, 4.8), (5.4, 4.8), (61.9, 61.3), (62.23, 61.86), (62.6, 63.3), (74.15, 74.85))
def vers(t):
    for (a, x), (b, y) in zip(PTS, PTS[1:]):
        if t < b: return max(0, x + (t - a) * (y - x) / (b - a))
    return t + .7
