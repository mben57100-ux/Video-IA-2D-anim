# Montage de la version 4 : (début, fin) de chaque morceau en temps « scène » ; la vidéo finale les met bout à bout.
# Les plans du combat sont écrits à partir de 100 s dans scene3d.js, puis insérés ici.
I, A1, A2, P0 = 1517 / 30, 3161 / 30, 3659 / 30, 1373 / 30   # coupes tombant pile sur une image
EDL = [(0, 39.0), (160, 161.4), (40.4, P0), (180, 185.6), (P0, I), (100, 104.0), (170, 171.0), (104.0, A1), (171.0, 173.1), (A1, 111.4), (165, 167.7), (I, 67.4),
       (120, A2), (174, 176.8), (A2, 133.4), (69.4, 72.0), (140, 145.1), (150, 152.0), (74.6, 87.2)]
DEB = []; _x = 0.
for a, b in EDL: DEB.append(_x); _x = round(_x + b - a, 4)
FIN = _x
def vers(t):      # temps scène → temps vidéo ; juste avant un morceau : on recule depuis son début
    for (a, b), r in zip(EDL, DEB):
        if a - 1e-6 <= t < b - 1e-6: return r + t - a
    if 39.0 <= t < 40.4: return t
    s = [(a - t, r) for (a, b), r in zip(EDL, DEB) if a > t]
    return max(0, min(s)[1] - min(s)[0]) if s and min(s)[0] < 3 else FIN
if __name__ == '__main__': print(FIN, list(zip(EDL, DEB)))
