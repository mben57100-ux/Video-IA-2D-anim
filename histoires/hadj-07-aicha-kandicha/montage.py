import json, os
FIN = 83.34
VX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temps.json')))   # début de chaque réplique (secondes, avant coupe), partagé avec la scène
GIF = 27.45, 2.7       # la gifle d'Aïcha : remplace les secondes 28,05 à 29,25, écrites 110 à 112,7
REV = 46.05, 7.0      # la révélation de Raadj : 7 s insérées juste après la fusion, écrites en secondes 100 à 107
# seconde du plan → seconde de la vidéo : 1,8 s d'avant-goût du combat au début (temps négatifs), saut de 3,0 à 5,4 s dans l'accroche, grand rayon étiré autour de 62,2 s
PTS = ((-1.8, 0), (3.0, 4.8), (5.4, 4.8), (28.05, 27.45), (29.25, 30.15), (45.1499, 46.05), (45.15, 53.05), (61.9, 69.8), (62.23, 70.36), (62.6, 71.8), (74.15, 83.35))
def vers(t):
    if t >= 110: return GIF[0] + t - 110
    if t >= 100: return REV[0] + t - 100
    for (a, x), (b, y) in zip(PTS, PTS[1:]):
        if t < b: return max(0, x + (t - a) * (y - x) / (b - a))
    return t + 9.2
