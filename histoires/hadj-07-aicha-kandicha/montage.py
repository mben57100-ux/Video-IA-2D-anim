import json, os
FIN = 81.84
VX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temps.json')))   # début de chaque réplique (secondes, avant coupe), partagé avec la scène
REV = 44.55, 7.0      # la révélation de Raadj : 7 s insérées juste après la fusion, écrites en secondes 100 à 107
# seconde du plan → seconde de la vidéo : 1,8 s d'avant-goût du combat au début (temps négatifs), saut de 3,0 à 5,4 s dans l'accroche, grand rayon étiré autour de 62,2 s
PTS = ((-1.8, 0), (3.0, 4.8), (5.4, 4.8), (45.1499, 44.55), (45.15, 51.55), (61.9, 68.3), (62.23, 68.86), (62.6, 70.3), (74.15, 81.85))
def vers(t):
    if t >= 100: return REV[0] + t - 100
    for (a, x), (b, y) in zip(PTS, PTS[1:]):
        if t < b: return max(0, x + (t - a) * (y - x) / (b - a))
    return t + 7.7
