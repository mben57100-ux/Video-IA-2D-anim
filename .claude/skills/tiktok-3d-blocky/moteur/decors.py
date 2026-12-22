"""Décors complets de Croustyville, partagés par les histoires."""
import math, random
from blocky import *

MURS = [("#f58bb0", "#c2185b", "#ffffff", "#d8202c"), ("#ffab2e", "#d8432a", "#fff3d8", "#7b2fb0"), ("#b57be6", "#6a2aa8", "#ffe9a8", "#c2185b"), ("#2fb7ae", "#17607f", "#ffd21a", "#1f4fb8"),
        ("#ff7d5c", "#a8281f", "#fff3d8", "#1f7a4d"), ("#58b4f0", "#1f4fb8", "#ffffff", "#e0632a"), ("#ffd34d", "#e0632a", "#2f9a5a", "#a8281f")]

def ville(mood="jour"):
    ambiance(mood); sol("#4fb81f"); montagnes(nuages=mood == "jour"); boite((44, 46, .06), paves(), (0, 2, 0), r=0); al = mood != "jour"
    boite((44.6, 46.6, .04), "#d9c7b0", (0, 2, 0), r=0)
    mairie(0, 16.5).scale = (.82, .82, .9); fontaine(0, 10.6)
    maison(-6.7, 13.4, 24, l=5.8, h=5.4, mur="#ffc83a", toit="#d2452e", porte="#8a3a1c", enseigne="CHEZ MOMO", col_enseigne="#b5342a", store="#d8342c")
    t = maison(6.7, 13.4, -24, l=5.8, h=5.4, mur="#fff0dc", toit="#d8202c", porte="#d8202c", volets=None, enseigne="TASTY CROUSTY", col_enseigne="#d8202c", store="#f07a1c"); tasty(t, (0, -2.2, 6.1), 1.7)
    for i, y in enumerate((7.6, 2.2, -3.2, -8.6)):
        for sx in (-1, 1):
            m, r, v, d = MURS[(i * 2 + (sx > 0)) % 7]; maison(sx * 10.9, y, -sx * 90, l=5.1, h=5 + (i + (sx > 0)) % 2 * .7, mur=m, toit=r, volets=v, porte=d)
    for x, y, c in ((-5.6, 19.5, "#3fae2a"), (5.8, 19.5, "#3fae2a"), (-10.8, 13, "#ff86b3"), (10.8, 13, "#ff86b3")): arbre(x, y, 1, c)
    for x in (-7, 7):
        for y in (5.6, -1, -7): lampadaire(x, y, al)
        for y, g in ((2.4, 1), (-4, 3)): jardiniere(x, y, 2.2, 90, g)
    arche("CROUSTYVILLE", 7.6)
    fanions((-8.4, 10.3, 6), (8.4, 10.3, 6), 20, .9)
    fanions((-8.4, 5.6, 4.6), (-4.6, 7.4, 5.9), 6, .4); fanions((4.6, 7.4, 5.9), (8.4, 5.6, 4.6), 6, .4); fige()

def banque(mood="interieur", signe=True):
    ambiance(mood); piece(12, 9, 6.4, mur="#e9d3a4", sol_mat=mat_damier("#fff6e2", "#c98a4e", 1.1), fenetre=False); bl = "#fffaf0"; F = 4.3
    boite((12, .14, 1.5), "#7a3f22", (0, F, .75), r=.01); boite((12, .2, .14), "#f2b81c", (0, F - .03, 1.55), r=.02); boite((12, .5, .35), bl, (0, F, 6.05)); boite((12, .56, .1), "#f2b81c", (0, F, 5.82), r=.02)
    if signe: boite((6.6, .2, 1.05), "#f2b81c", (0, 4.28, 5.05)); boite((6.4, .26, .88), "#1f3fae", (0, 4.26, 5.05)); texte("BANQUE", .75, "#ffd21a", (0, 4.1, 5.05))
    for x in (-5.2, -2.15, 2.15, 5.2):
        cone(.32, .28, 5.2, bl, (x, 3.95, .4), n=20); boite((.85, .85, .4), "#f2b81c", (x, 3.95, .2)); boite((.85, .85, .3), "#f2b81c", (x, 3.95, 5.65))
    cone(1.5, 1.5, .25, "#6f7c8c", (0, 4.4, 2.5), (math.pi / 2, 0, 0)); cone(1.25, 1.25, .34, "#b9c4d0", (0, 4.4, 2.5), (math.pi / 2, 0, 0)); cone(.8, .8, .4, "#8f9cab", (0, 4.4, 2.5), (math.pi / 2, 0, 0)); cone(.22, .22, .62, "#f2b81c", (0, 4.4, 2.5), (math.pi / 2, 0, 0))
    for i in range(4): boite((1.5, .09, .09), "#f2b81c", (0, 3.85, 2.5), (0, i * math.pi / 4, 0), r=.03)
    for i in range(12): a = i * math.pi / 6; boule(.09, "#f2b81c", (1.36 * math.cos(a), 4.1, 2.5 + 1.36 * math.sin(a)))
    for x in (-3.7, 3.7):
        boite((2.5, .9, 1.35), "#8a4526", (x, 2.9, .67)); boite((2.7, 1.1, .12), "#f2b81c", (x, 2.9, 1.4)); boite((1.9, .06, .8), "#6b3218", (x, 2.44, .68))
        for i in range(3):
            for j in range(3 - i): boite((.5, .26, .16), "#ffcf33", (x - .55 + j * .55 + i * .27, 2.9, 1.55 + i * .17), r=.03)
        fenetre(vide(), x * 1.0, 4.28, 3.5, 1.1, 1.7, volets=None, fleurs=False)
    for x in (-5.2, 5.2): plante(x, 2.4, 1.15)
    for x in (-3.1, 3.1): cone(.22, .2, .08, "#f2b81c", (x, 1.9, 0)); cone(.05, .05, 1.1, "#f2b81c", (x, 1.9, 0)); boule(.1, "#f2b81c", (x, 1.9, 1.15))
    boite((3.2, 7, .05), "#c4182c", (0, .4, .02), r=.01)
    for x in (-1.5, 1.5): boite((.12, 7, .06), "#f2b81c", (x, .4, .02), r=.01)
    cone(.05, .05, .9, "#f2b81c", (0, 1.2, 5.5)); fige(); lampe((0, -1, 5.4), 240)

def hopital():
    ambiance("interieur"); piece(9, 8, 5.8, mur="#a9e4e6", sol_mat=mat_damier("#ffffff", "#9fd9e0", 1.1)); F = 3.86
    boite((9, .1, 1.5), "#3fb3b8", (0, F, .75), r=.01); boite((9, .16, .12), "#ffffff", (0, F - .02, 1.55), r=.02)
    boite((1.5, .14, 1.5), "#ffffff", (.35, F - .05, 4.2)); boite((.95, .18, .3), "#e0262e", (.35, F - .07, 4.2), r=.02); boite((.3, .2, .95), "#e0262e", (.35, F - .08, 4.2), r=.02)
    boite((1.9, .6, 3.3), "#f7fbfc", (3.2, 3.5, 1.65))
    for j in range(3):
        boite((1.7, .5, .07), "#cfe3e8", (3.2, 3.3, .75 + j * .95), r=.01)
        for k in range(5): cone(.12, .1, .38, HAUTS[(j * 2 + k) % 9], (2.55 + k * .33, 3.1, .8 + j * .95), n=12)
    boite((.12, .12, 2.6), "#9aa8b4", (-3.2, 2.2, 1.3)); boite((1.5, .3, 1.1), "#20303c", (-3.2, 2.1, 2.9)); boite((1.3, .32, .9), mat("#0c2a22", .3, .2), (-3.2, 2.08, 2.9), r=.02)
    for i, (dz, a) in enumerate(((0, 0), (.1, -.9), (0, .9), (.02, -.4), (0, 0))): boite((.3, .02, .05), mat("#4dff9a", .3, 3), (-3.7 + i * .25, 1.9, 2.9 + dz), (0, a, 0), r=.005)
    plante(-3.9, 3.2, .95); cone(.06, .06, .6, "#c9d2d8", (0, 1, 5.2)); cone(.95, .5, .35, "#eef4f6", (0, 1, 4.9)); cone(.8, .8, .04, mat("#fffbe6", .3, 4), (0, 1, 4.87)); fige(); lampe((0, 0, 4.6), 200)

def cimetiere():
    ambiance("gris"); sol("#4a9336"); montagnes(c=("#5d8a5a", "#6b9766", "#517b50"), nuages=False); R = random.Random(2); boite((3.4, 30, .05), paves("#c9c2b8", "#b5ada2", "#8f877c", 1.2), (0, 2, 0), r=0)
    o = vide(loc=(0, 15, 0)); boite((5, 6, 5), "#ece2cf", (0, 0, 2.5), parent=o); _k2 = "#5a6b8a"
    from blocky import _toit; _toit(o, 5, 6, 5, 2.2, _k2); boite((2.2, 2.2, 8.5), "#f4ebd9", (0, -3, 4.25), parent=o); cone(1.75, 0, 3.4, _k2, (0, -3, 8.5), (0, 0, math.pi / 4), o, 4)
    boite((.12, .12, 1.1), "#f2b81c", (0, -3, 12.2), parent=o, r=.02); boite((.6, .12, .12), "#f2b81c", (0, -3, 12.4), parent=o, r=.02); boite((1.1, .2, 2.2), "#6b3a1c", (0, -4.1, 1.1), parent=o)
    cone(.5, .5, .12, mat("#ffdc6e", .3, 1.2), (0, -4.05, 6), (math.pi / 2, 0, 0), o)
    for j, y in enumerate((6.2, 9)):
        for i in range(6):
            x = (-7.2, -4.9, -2.7, 2.7, 4.9, 7.2)[i] + .3 * j; g = "#%02x%02x%02x" % ((R.randint(150, 185),) * 3); boite((1.5, 1, .25), "#8d9299", (x, y - .1, .12)); h = R.uniform(1.1, 1.6)
            if (i + j) % 3 == 0: boite((.24, .22, h + .5), g, (x, y, h / 2 + .4), r=.04); boite((.9, .22, .24), g, (x, y, h + .15), r=.04)
            else: boite((.95, .28, h), g, (x, y, h / 2 + .2), r=.14); boite((.5, .3, .06), "#6f747b", (x, y - .02, h * .75), r=.01); boite((.6, .3, .06), "#6f747b", (x, y - .02, h * .6), r=.01)
            for k in range(3): boite((.16, .16, .16), FLEURS[(i + k) % 5], (x - .25 + k * .25, y - .5, .35), (0, 0, k), r=.05)
    for i in range(23): x = -11 + i; boite((.09, .09, 1.5), "#1b1b20", (x, 11, .75), r=.01); cone(.1, 0, .22, "#1b1b20", (x, 11, 1.5), n=4)
    for z in (.4, 1.2): boite((22, .07, .08), "#1b1b20", (0, 11, z), r=.01)
    for x in (-8, 8): arbre(x, 8, 1.15, "#2f6b2f")
    fige()

def cercueil(y=1.):
    boite((3.1, 1.15, .8), "#6b3a1c", (0, y, .85)); boite((3.3, 1.35, .5), "#4a2812", (0, y, .22))
    for x in (-1, 0, 1): boite((.34, .05, .1), "#f2b81c", (x, y - .59, .85), r=.02)
