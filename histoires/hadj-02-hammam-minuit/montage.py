# Temps scène -> temps vidéo : le corps à corps (11.5 s) s'insère à 56.7, la page de BD ajoute .8 s à 63.5.
FIN = 87.3
vers = lambda t: t + (11.5 if t >= 56.7 else 0) + (.8 if t > 63.5 else 0)
