"""Dans cette ville, dès que « 6 7 j'aime le Tasty Crousty » se lance, tout le monde danse."""
import math, random
from blocky import *
FPS = 24
VITESSE = dict(narrateur=1.22, autres=1.1)                    # accélération des voix
MUSIQUE = dict(fichier="musique.wav", debut=2.34, boucle=6.845, temps0=.08, bpm=140.25)
CHANT = [0, .37, .95, 1.2, 1.42, 1.98]                       # « Six seven j'aime le Tasty Crousty »

# ---------------------------------------------------------------- distribution
SAMI = dict(haut="#f2b81c", bas="#2356c9", cheveux="court", col_cheveux="#1d120c", peau=PEAUX[1], echelle=.8, ph=.3)
MAIRE = dict(peau=PEAUX[0], haut="#20294d", bas="#20294d", chaussures="#111114", col_cheveux="#9a9aa2", echarpe=True, lunettes="rondes", ph=.9)
VOLEUR = dict(peau=PEAUX[0], haut="#26262c", bas="#17171b", chaussures="#555560", cheveux="court", col_cheveux="#15100d", chapeau="bonnet", col_chapeau="#101013", ph=.5)
MOMO = dict(peau=PEAUX[2], haut="#fafafa", bas="#7a4a28", chapeau="toque", col_cheveux="#1d120c", ph=.1)
DOC = dict(peau=PEAUX[3], haut="#2fa88f", bas="#2fa88f", chapeau="calot", col_chapeau="#24897a", lunettes="rondes", ph=.7)
CURE = dict(peau=PEAUX[0], haut="#17171b", bas="#17171b", chaussures="#111111", cheveux="chauve", col_cheveux="#b0b0b5", robe=True, ph=.4)

# ---------------------------------------------------------------- décors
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
VIGILE = dict(haut="#2b4f9e", bas="#1a2238", chapeau="casquette", col_chapeau="#1a2f66", cravate="#111111")
def rang(xs, y, g, act="six_sept", mine="rire", **k):
    F = foule([(x, y + .25 * (i % 2), -x * 4) for i, x in enumerate(xs)], graine=g, **k)
    for f in F: f.joue(act).mine(mine)
    return F
PLACE = [(-3.6, 1.2, 14), (-1.8, .4, 6), (0, 0, 0), (1.8, .4, -6), (3.6, 1.2, -14), (-4.6, 3, 16), (-2.7, 2.6, 8), (-.9, 2.3, 3), (.9, 2.3, -3), (2.7, 2.6, -8), (4.6, 3, -16), (-3.4, 4.8, 8), (-1.3, 4.6, 3), (1.3, 4.6, -3), (3.4, 4.8, -8)]
def danseurs(g=5, act="six_sept", mine="rire"):
    F = foule(PLACE, graine=g)
    for f in F: f.joue(act).mine(mine)
    return F
def bandeau(p):  # masque de voleur
    boite((.69, .05, .2), "#0d0d10", (0, -.3, .36), parent=p.tete, r=.02); p.face.location.y = -.335
def bouchons(p):
    return [boite((.13, .15, .15), "#ff7a1a", (s * .41, -.03, .36), parent=p.tete, r=.05) for s in (-1, 1)]
def stetho(p):
    cone(.13, .13, .05, "#c9ced6", (0, -.27, .35), (math.pi / 2, 0, 0), p.buste)
    for s in (-1, 1): boite((.05, .04, .55), "#22222a", (s * .13, -.265, .66), (0, s * .32, 0), p.buste, .015)
def tablier(p, c="#d8342c"): boite((.62, .04, .72), c, (0, -.255, .36), parent=p.buste, r=.02)
def baguettes(p):
    for i in (0, 1): dans_main(p, i, lambda q: boite((.2, 1.25, .18), "#d9974a", (0, -.15, 0), (0, 0, 0), q, .08))
def cam(p, a, b, f=38, g=None, **k): return Camera([(0, *a, f), (p["duree"], *b, g or f)], **k)

# ---------------------------------------------------------------- scènes
def s_place(p, m):
    ville(); F = danseurs(act="idle", mine="sourire")
    return Plan(F, cam(p, ((0, -30, 46), (0, 5, 0)), ((0, -9.5, 4.6), (0, 2, 1.7)), 24, 36))   # plongée depuis le ciel
def s_67(p, m):
    ville(); F = danseurs()
    return Plan(F, cam(p, ((0, -9.5, 4.6), (0, 2, 1.7)), ((.3, -5.4, 2.3), (0, 1, 1.9)), 36))  # enchaîne sans coupe visible
def s_danser(p, m):
    ville(); F = danseurs()
    return Plan(F, cam(p, ((3.8, -7, 6), (0, 2.4, 1.2)), ((-3.6, -7.6, 6.6), (0, 2.4, 1.2)), 34, lineaire=True))
def s_momo(p, m):
    ville(); o = maison(0, 5.2, 0, l=7, h=5.6, mur="#ffc83a", toit="#d2452e", porte="#8a3a1c", enseigne="CHEZ MOMO", col_enseigne="#b5342a", store="#d8342c")
    boite((3.6, 1, 1.05), "#8a4526", (0, 1.95, .52)); boite((3.8, 1.2, .12), "#fff3d8", (0, 1.95, 1.1))
    for i in range(4): boite((.7, .06, .7), "#a85a30", (-1.3 + i * .87, 1.44, .52))
    for i in range(7): boite((.36, .8, .3), "#e0a04c" if i % 2 else "#d08a38", (-1.5 + i * .5, 1.85, 1.3), r=.12)
    for x in (-2.7, 2.7): jardiniere(x, 1.9, 1.2, graine=int(x))
    fige()
    M = Perso(**MOMO).place(0, .6).joue("six_sept").mine("rire"); tablier(M); baguettes(M)
    return Plan(M, cam(p, ((.4, -4.6, 2.2), (0, .6, 1.75)), ((0, -3.9, 2.2), (0, .6, 1.8))))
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
def s_doc(p, m):
    hopital()
    boite((3.4, 1.35, .9), "#f7fafb", (0, .1, .45)); boite((3.2, 1.2, .16), "#7fc6d8", (0, .1, .95))
    pa = Perso(peau=PEAUX[0], haut="#f4f4f4", bas="#9fd8e6", cheveux="piquant", col_cheveux="#a33d1c").place(1.35, .1, 90, 1.27).joue("couche").mine("choc")
    M = Perso(**DOC).place(-.1, 1.7).joue("six_sept").mine("rire")
    dans_main(M, 1, lambda q: (boite((.07, .5, .07), "#c9ced6", (0, -.2, .03), parent=q, r=.02), boite((.05, .3, .14), "#eef2f6", (0, -.55, .03), parent=q, r=.02)))
    I = Perso(peau=PEAUX[1], haut="#e84a93", bas="#e84a93", cheveux="chignon", col_cheveux="#3a2214").place(2.2, 2.1, -14).joue("six_sept").mine("rire")
    return Plan(pa, M, I, cam(p, ((-1.2, -4.6, 3.6), (.1, .8, 1.65)), ((-.4, -3.9, 3.3), (.1, .9, 1.75)), 36))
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
DEUIL = dict(haut="#1b1b20", bas="#141418")
def s_cure(p, m):
    cimetiere(); cercueil(.4); boite((3.2, 1.25, .16), "#7d4522", (0, .4, 1.33))
    C = Perso(**CURE).place(0, 1.75, 0, .4).joue("six_sept").mine("rire"); boite((.2, .05, .12), "#ffffff", (0, -.26, .87), parent=C.buste, r=.02)
    boite((.05, .03, .3), "#f2b81c", (0, -.265, .5), parent=C.buste, r=.01); boite((.18, .03, .05), "#f2b81c", (0, -.265, .55), parent=C.buste, r=.01)
    F = foule([(-2.3, 1.9, 14), (2.3, 1.9, -14), (-3.4, 3, 14), (3.4, 3, -14)], graine=9, **DEUIL)
    for f in F: f.joue("six_sept").mine("triste")
    return Plan(C, F, cam(p, ((1.5, -13, 13), (0, 4, 1.5)), ((.3, -4.8, 2.8), (0, 1.3, 1.8)), 30, 36))
def s_mort(p, m):
    cimetiere(); cercueil(.4); t = p["mots"][3]["a"] - .1 if len(p["mots"]) > 3 else .8
    G = Perso(peau="#b9c6b4", haut="#3a4a6a", bas="#3a4a6a", cheveux="chauve", col_cheveux="#d8d8dc", cravate="#c4242c", ph=0).joue([(0, "idle"), (t + .1, "six_sept")]).mine("dort")
    cou = boite((3.2, 1.25, .16), "#7d4522", (0, .4, 1.33))
    F = foule([(-1.5, 2.3, 8), (1.5, 2.3, -8), (0, 2.9, 0), (-2.9, 2.9, 14), (2.9, 2.9, -14)], graine=9, **DEUIL)
    for f in F: f.joue("idle").mine([(0, "triste"), (t, "choc")])
    def libre(tt):
        k = _k((tt - t) / .22); G.place(0, .4, 0, -1.95 + 2.3 * k); cou.location = (0, .4 + 1.0 * k, 1.33 - .35 * k); cou.rotation_euler = (math.radians(62) * k, 0, 0)
    return Plan(F, _Avant(libre), G, cam(p, ((0, -4.4, 2.6), (0, .6, 1.55)), ((0, -3.7, 2.5), (0, .6, 1.95)), 36))
def _k(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
class _Avant:
    def __init__(s, f): s.anim = f
def s_sami(p, m):
    ville(); S_ = Perso(**SAMI).place(0, -.6).joue("bras_croises").mine([(0, "neutre"), (m("jamais"), "fache"), (m("Sami"), "neutre")])
    F = danseurs(7); F[2].place(0, 6.4)
    return Plan(S_, F, cam(p, ((0, -7.6, 2.7), (0, 0, 1.6)), ((0, -4, 1.75), (0, -.6, 1.45)), 38))
def s_exam(p, m):
    hopital()
    boite((2.4, 1.2, .8), "#f7fafb", (0, .75, .4)); S_ = Perso(**SAMI).place(0, .35, 0, .42).joue("assis").mine("neutre")
    D = Perso(**DOC).place(-1.5, .5, 50).joue("montre").mine("choc"); stetho(D)
    E = Perso(peau=PEAUX[0], haut="#fafafa", bas="#5a6b8a", cheveux="long", col_cheveux="#d9a53a", lunettes="rondes").place(1.5, .6, -38).joue("mains_tete").mine("choc"); stetho(E)
    return Plan(S_, D, E, cam(p, ((0, -7.6, 2.8), (0, .4, 1.6)), ((0, -6.6, 2.6), (0, .4, 1.65)), 36))
def s_enquete(p, m):
    ambiance("interieur"); piece(9.5, 7, 5.8, mur="#3f8f7a", fenetre=False); lampe((0, -.5, 5), 260); boite((9.3, .16, 1.3), "#7a4524", (0, 3.33, .68), r=.01); boite((9.3, .24, .12), "#f2b81c", (0, 3.31, 1.35), r=.02)
    etagere(-3.6, 3.1, 2, 4, 1); etagere(3.6, 3.1, 2, 4, 2); plante(2.2, 2.7, .9); boite((5.5, 4, .04), "#b5342a", (0, .8, .02), r=.01); boite((5.9, 4.4, .03), "#f2b81c", (0, .8, .01), r=.01)
    boite((4.4, .16, 2.9), "#8a5a34", (0, 3.35, 2.9)); boite((4.1, .18, 2.6), "#c99a5e", (0, 3.33, 2.9))
    boite((2.7, .05, .55), "#fffdf2", (0, 3.2, 3.85), r=.01); texte("AFFAIRE SAMI", .4, "#d8202c", (0, 3.16, 3.85), largeur=2.5)
    for x, s in ((-1.35, "6 ?"), (0, "???"), (1.35, "7 ?")): boite((.95, .05, 1.15), "#fffdf2", (x, 3.2, 2.7), (0, x * .05, 0), r=.01); texte(s, .5, "#1c1c22", (x, 3.16, 2.7))
    for a, b in ((-1.35, 0), (0, 1.35)): boite((1.3, .03, .035), "#d8202c", ((a + b) / 2, 3.12, 3.32), (0, .12, 0), r=.005)
    M = Perso(**MAIRE).place(-.45, 1.7, 24).joue("montre").mine("fache")
    return Plan(M, cam(p, ((.9, -4.6, 2.5), (0, 2.6, 2.3)), ((.4, -3.9, 2.5), (0, 2.6, 2.35)), 34))
def s_maire(p, m):
    ville(); M = Perso(**MAIRE).place(.75, .9, -18).joue([(0, "parle"), (m("toi"), "montre")]).mine("fache").parle(*[q[1:] for q in p["parle"]])
    S_ = Perso(**SAMI).place(-.95, -.5, 135)
    return Plan(M, S_, cam(p, ((.1, -5.6, 2.1), (.1, .5, 1.75)), ((.2, -4.5, 2.1), (.2, .5, 1.85)), 38))
def s_avoue(p, m):
    ville(); t = m("Tasty"); S_ = Perso(**SAMI).place(0, 0).joue("idle").mine([(0, "triste")]).parle(*[q[1:] for q in p["parle"]])
    F = foule([(-1.7, 2.6, 8), (1.7, 2.6, -8), (-3.2, 3.4, 14), (3.2, 3.4, -14), (0, 3.6, 0)], graine=6)
    for f in F: f.mine([(0, "neutre"), (t, "choc")])
    return Plan(S_, F, cam(p, ((.4, -4.4, 1.6), (0, 0, 1.45)), ((0, -2.7, 1.65), (0, 0, 1.6)), 38))
def s_silence(p, m):
    ville("couchant"); M = Perso(**MAIRE).place(0, 3.4).mine("choc"); Mo = Perso(**MOMO).place(-1.5, 3.9, 8).mine("choc"); D = Perso(**DOC).place(1.5, 3.9, -8).mine("choc"); tablier(Mo); stetho(D)
    F = foule([(-3, 4.4, 14), (3, 4.4, -14), (-.9, 5.2, 0), (.9, 5.2, 0)], graine=8)
    for f in F: f.mine("choc")
    return Plan(M, Mo, D, F, cam(p, ((0, -4.4, 2.6), (0, 3.6, 1.9)), ((0, -3, 2.4), (0, 3.6, 1.95)), 38))
def voleur(**k): V = Perso(**{**VOLEUR, **k}); bandeau(V); return V
def s_voleur(p, m):
    ville("nuit"); d = p["duree"]; V = voleur().joue("marche").mine("malin").bouge([(0, -1.6, 3.4, 12), (d, 0, -.4, 12)])
    lampadaire(1.9, 1.2, True); lampe((1.2, -.6, 3.8), 330); bouchons(V)
    return Plan(V, cam(p, ((3, -18, 22), (0, 4, 1)), ((.9, -5.6, 1.5), (0, .2, 1.85)), 26, 36))
def s_materiel(p, m):
    ville("nuit"); V = voleur().place(-.5, 0, 8).joue("idle").mine("malin"); enceinte(.85, -.1, 0, .85, -8); lampe((.6, -2.6, 3.4), 300)
    t = m("bouchons"); B = bouchons(V)
    def l(tt):
        k = _k((tt - t) / .2)
        for o, s in zip(B, (-1, 1)): o.location.x = s * (.41 + .7 * (1 - k)); o.hide_render = tt < t - .02
    return Plan(V, _Avant(l), cam(p, ((.7, -5.6, 1.9), (.3, 0, 1.4)), ((-.2, -4, 2.2), (-.3, 0, 1.85)), 36))
def s_lance(p, m):
    banque(); V = voleur().place(-.75, .3, -28).joue([(0, "idle"), (.35, "montre")]).mine("malin"); bouchons(V); E = enceinte(.55, .1, 0, 1, 0)
    def l(tt): E.scale = [1 + .06 * max(0, math.sin(tt * 26)) * (tt > .8)] * 3
    return Plan(V, _Avant(l), cam(p, ((1.4, -4.6, 2), (0, .2, 1.5)), ((1, -3.6, 1.8), (0, .2, 1.45)), 36))
def clients(): 
    return [Perso(**VIGILE, peau=PEAUX[3], ph=0).place(-2.7, .8, 14), Perso(**VIGILE, peau=PEAUX[0], ph=0).place(2.7, .8, -14)] + rang((-1.5, 0, 1.5), 1.6, 12) + rang((-3.6, 3.6), 2, 14)
def s_banque67(p, m):
    banque(signe=False); C = clients()
    for c in C: c.joue("six_sept").mine("rire")
    enceinte(0, -.2, 0, .75)
    return Plan(C, cam(p, ((0, -6.6, 2.6), (0, 1, 1.8)), ((0, -5.4, 2.4), (0, 1, 1.85)), 34))
def s_vide(p, m):
    banque(); C = clients(); d = p["duree"]
    for c in C: c.joue("six_sept").mine("rire")
    V = voleur().joue("court").mine("rire").bouge([(0, -3.6, -.7, 78), (d, 2.7, -.9, 78)]); bouchons(V); sac_argent(V.buste, (0, .52, .25), 1.15)
    G = [Particules((-1.5 + i * 1.5, -.5, 1.8), d * (.25 + .22 * i), 10, ["#6fc36a", "#8ad884"], (.3, .02, .16), 3, graine=i) for i in range(3)]
    return Plan(C, V, G, cam(p, ((-1.2, -5.8, 2.1), (-.8, .5, 1.6)), ((.9, -5.6, 2.1), (.8, .5, 1.6)), 34, lineaire=True))
def s_mains(p, m):
    banque(); A = Perso(**VIGILE, peau=PEAUX[3], ph=0).place(-.8, 0, 6).joue("six_sept").mine([(0, "effort"), (m("mains"), "triste")]); B = Perso(**VIGILE, peau=PEAUX[0], ph=0).place(.85, .1, -6).joue("six_sept").mine("choc")
    V = voleur().joue("salue").place(0, 2.2, 0).mine("rire"); bouchons(V)
    return Plan(A, B, V, rang((-2.6, 2.6), 2.2, 12), cam(p, ((.4, -6.4, 2), (0, .1, 1.7)), ((.1, -5.4, 2), (0, .1, 1.75)), 36))
def s_sauf(p, m):
    banque(); C = clients()
    for c in C: c.joue("six_sept").mine("rire")
    C[3].place(-.95, 2.7); S_ = Perso(**SAMI).place(0, -.7).joue("bras_croises").mine([(0, "neutre"), (m("Sami"), "fache")])
    return Plan(C, S_, cam(p, ((0, -6, 2.4), (0, .4, 1.6)), ((0, -3.4, 1.5), (0, -.7, 1.5)), 36))
def s_bouchon(p, m):
    banque(); V = voleur().place(.35, 0, -12).joue("idle").mine([(0, "malin"), (m("bouchon") + .25, "choc")]); B = bouchons(V); sac_argent(None, (1.5, .1, 0), 1.2)
    t = m("retire"); S_ = Perso(**SAMI).joue([(0, "marche"), (t - .25, "montre")]).mine([(0, "neutre"), (m("Un"), "malin")]).bouge([(0, -2.5, -.5, 80), (t - .2, -1.12, -.25, 62)])
    boite((.9, .8, .55), "#b9803f", (-1.15, -.1, .02))                    # petite marche pour Sami
    def l(tt):
        k = _k((tt - m("bouchon")) / .3); B[0].location = (-.41 - .5 * k, -.03 - .25 * k, .36 + .25 * math.sin(math.pi * k) - .15 * k)
    return Plan(V, S_, _Avant(l), cam(p, ((-.5, -5.4, 2), (-.35, 0, 1.75)), ((-.45, -4.3, 2.2), (-.4, 0, 1.9)), 36))
def s_non(p, m):
    banque(); V = voleur().place(0, 0).joue([(0, "tremble"), (m("ça"), "mains_tete")]).mine("choc").parle(*[q[1:] for q in p["parle"]]); B = bouchons(V); B[0].hide_render = True
    return Plan(V, rang((-2.4, 2.4), 2.3, 12), cam(p, ((.4, -4, 2), (0, 0, 1.95)), ((0, -2.7, 2.2), (0, 0, 2.15)), 38, secousse=[(m("ça"), .06, .5)]))
def s_voleur67(p, m):
    banque(signe=False); V = voleur().place(0, 0).joue("six_sept").mine([(0, "choc"), (.9, "parle")]); B = bouchons(V); B[0].hide_render = True; sac_argent(None, (1.35, .2, 0), 1.2)
    S_ = Perso(**SAMI).place(-1.6, .4, 20).joue("bras_croises").mine("malin")
    G = [Particules((1.2, 0, 1.4), .1, 45, ["#6fc36a", "#8ad884", "#4fa84f"], (.34, .02, .18), 6, cone_=.8), Particules((-.4, .8, 3), .9, 30, ["#6fc36a", "#8ad884"], (.34, .02, .18), 4, cone_=1, graine=9)]
    return Plan(V, S_, rang((-2.9, -.3, 2.6), 2.4, 12), G, cam(p, ((.8, -5.2, 1.7), (0, .2, 1.75)), ((-.4, -4.3, 1.9), (0, .2, 1.85)), 36))
def s_sauve(p, m):
    ville(); S_ = Perso(**SAMI).place(0, 0, 0, .7).joue("idle").mine("sourire"); estrade(0, .2, 3.2, 2)
    F = foule([(-2.4, .6, 20), (2.4, .6, -20), (-3.3, 2.2, 14), (3.3, 2.2, -14), (-1.4, 2.9, 5), (1.4, 2.9, -5), (0, 3.6, 0)], graine=11)
    for f in F: f.joue("acclame").mine("rire")
    return Plan(S_, F, Particules((0, 1.4, 3.2), 0, 80, v=5, cone_=1.2, g=3), cam(p, ((0, -15, 16), (0, 3, 1.5)), ((0, -5.2, 2), (0, .3, 2.05)), 28, 36))
def s_cadeau(p, m):
    ville(); estrade(0, .2, 5, 2.4); M = Perso(**MAIRE).place(-.95, .2, 52, .7).joue("tient").mine("sourire"); S_ = Perso(**SAMI).place(1.0, .1, -48, .7).mine([(0, "sourire"), (m("cadeau"), "rire")])
    q = vide(M.buste, (0, -.8, .42)); boite((.8, .7, .6), "#d8202c", (0, 0, 0), parent=q); boite((.84, .16, .62), "#ffd21a", (0, 0, 0), parent=q, r=.02); boite((.16, .74, .62), "#ffd21a", (0, 0, 0), parent=q, r=.02); boite((.4, .16, .16), "#ffd21a", (0, 0, .36), parent=q)
    F = foule([(-2.8, 2.6, 10), (-1, 3, 0), (1, 3, 0), (2.8, 2.6, -10)], graine=11)
    for f in F: f.mine("sourire")
    return Plan(M, S_, F, cam(p, ((.6, -7.2, 2.8), (0, .2, 2.1)), ((0, -6, 2.9), (0, .2, 2.2)), 36))
def s_premier(p, m):
    ville(); M = Perso(**MAIRE).place(0, .3).joue("tient").mine("rire").parle(*[q[1:] for q in p["parle"]]); tasty(M.buste, (0, -.82, .3), .95)
    F = foule([(-1.9, 2.8, 8), (1.9, 2.8, -8)], graine=11)
    return Plan(M, F, cam(p, ((.3, -4, 2.7), (0, 0, 1.85)), ((0, -2.8, 2.8), (0, 0, 1.95)), 36))
def s_croque(p, m):
    ville(); S_ = Perso(**SAMI).place(0, 0).joue("mange").mine("rire"); table(0, -1.05, 1.7, .8, .95); tasty(None, (0, -1.05, 1.02), .8); t = m("croque")
    N = boite((.34, .26, .24), "#e08a2a", (0, -.5, .16), (.3, .2, .4), S_.tete, .07)
    def l(tt): N.scale = [1 if tt < t else .68 if tt < t + .35 else .4] * 3
    return Plan(S_, _Avant(l), rang((-1.7, 1.7), 2.6, 11, "idle", "sourire"), Particules((0, -.55, 1.45), t, 14, ["#e08a2a", "#d2741c"], (.06, .06, .05), 2.2), cam(p, ((.3, -4.6, 2.2), (0, 0, 1.4)), ((0, -3.7, 2.2), (0, 0, 1.45)), 38))
def s_ohnon(p, m):
    ville(); S_ = Perso(**SAMI).place(0, 0).joue("tremble").mine("choc")
    return Plan(S_, rang((-1.7, 1.7), 2.6, 11, "idle", "choc"), cam(p, ((0, -2.9, 1.7), (0, 0, 1.6)), ((0, -1.95, 1.75), (0, 0, 1.75)), 38))
def s_fin(p, m):
    ville(); S_ = Perso(**SAMI).place(0, -1.3).joue("six_sept").mine([(0, "choc"), (1.3, "rire")])
    F = danseurs(5); F[2].place(0, 1.0)
    M = Perso(**MAIRE).place(-1.5, -.9, 8).joue("six_sept").mine("rire"); Mo = Perso(**MOMO).place(1.5, -.9, -8).joue("six_sept").mine("rire"); tablier(Mo)
    return Plan(S_, F, M, Mo, Camera([(0, (0, -4.9, 1.7), (0, -1.2, 1.5), 36), (1.6, (0, -4.5, 1.7), (0, -1.2, 1.5), 36), (p["duree"], (0, -24, 34), (0, 5, 0), 26)]))

# ---------------------------------------------------------------- déroulé
R = lambda i, t, **k: dict(id=i, texte=t, **k)
C67 = lambda d=2.62: dict(texte="Six seven j'aime le Tasty Crousty", duree=d, temps=CHANT)
C67c = lambda d: dict(texte="Six seven !", duree=d, temps=[0, .37])
nom = lambda s, j, a=.12, **k: dict(type="nom", texte=s, sous=j, a=a, **k)
t67 = lambda a=0, y=455, b=99: dict(type="titre", texte="6 7 !", a=a, taille=200, y=y, b=b)
def _t(p, s): return next((q["a"] for q in p["mots"] if s.lower() in q["m"].lower()), 0)
pop = lambda p: [(.12, "pop")]
PLANS = [
    dict(nom="01_place", scene=s_place, repliques=[R("l01a", "Dans cette ville, dès que", pause=.02)], avant=.2, apres=0, sons=lambda p: [(0, "plongee")]),
    dict(nom="02_chanson", scene=s_67, avant=0, apres=.05, repliques=[C67()], musique=.2, incrustations=lambda p: [t67(y=505)]),
    dict(nom="03_danser", scene=s_danser, repliques=[R("l01b", "se lance, tout le monde se met à danser.")], musique=.25),
    dict(nom="04_momo", scene=s_momo, repliques=[R("l02", "Le boulanger.")], min=1.35, musique=.25, incrustations=lambda p: [nom("MOMO", "boulanger")], sons=pop),
    dict(nom="05_doc", scene=s_doc, repliques=[R("l03", "Le chirurgien, en pleine opération.")], musique=.25, incrustations=lambda p: [nom("DR SOFIANE", "chirurgien")], sons=pop),
    dict(nom="06_cure", scene=s_cure, repliques=[R("l04", "Le curé, en plein enterrement.")], musique=.25, incrustations=lambda p: [nom("PÈRE MICHEL", "curé")], sons=pop),
    dict(nom="07_mort", scene=s_mort, repliques=[R("l05", "Même le mort.", pause=.05), C67c(1.6)], musique=.25, depuis=True, attend=True, incrustations=lambda p: [nom("TONTON GÉRARD", "le mort", a=p["mots"][3]["a"])], sons=lambda p: [(p["mots"][3]["a"] - .1, "boum")]),
    dict(nom="08_sami", scene=s_sami, repliques=[R("l06", "Mais il y a un garçon qui ne danse jamais : Sami, douze ans.")], musique=.2, incrustations=lambda p: [nom("SAMI", "12 ans", a=_t(p, "Sami"))], sons=lambda p: [(_t(p, "Sami"), "pop")]),
    dict(nom="09_exam", scene=s_exam, repliques=[R("l07a", "Les médecins l'ont examiné.")], incrustations=lambda p: [nom("DR SOFIANE & DR LUCIE", "médecins")], sons=pop),
    dict(nom="10_enquete", scene=s_enquete, repliques=[R("l07b", "Le maire a ouvert une enquête.")], incrustations=lambda p: [nom("M. FERRAND", "le maire")], sons=pop),
    dict(nom="11_maire", scene=s_maire, repliques=[R("l08", "Mais pourquoi tu danses pas, toi ?", qui="maire")]),
    dict(nom="12_avoue", scene=s_avoue, repliques=[R("l09", "J'ai jamais goûté le Tasty Crousty.", qui="sami")]),
    dict(nom="13_silence", scene=s_silence, avant=.35, apres=.55, repliques=[R("l10", "Silence total.")], sons=lambda p: [(0, "criquets")]),
    dict(nom="14_voleur", scene=s_voleur, repliques=[R("l11a", "Puis un jour, un voleur arrive en ville.")], incrustations=lambda p: [nom("LÉON", "voleur", a=_t(p, "voleur"))], sons=lambda p: [(0, "whoosh"), (_t(p, "voleur"), "pop")]),
    dict(nom="15_materiel", scene=s_materiel, repliques=[R("l11b", "Avec une enceinte, et des bouchons d'oreilles.")], sons=lambda p: [(_t(p, "bouchons") + .1, "pop")]),
    dict(nom="16_lance", scene=s_lance, repliques=[R("l12", "Il lance la musique.")]),
    dict(nom="17_banque", scene=s_banque67, avant=0, apres=.05, repliques=[C67(2.6)], musique=.22, incrustations=lambda p: [t67()]),
    dict(nom="18_vide", scene=s_vide, repliques=[R("l13a", "Il vide la banque.")], musique=.22, min=1.6),
    dict(nom="19_mains", scene=s_mains, repliques=[R("l13b", "Personne ne peut l'arrêter : ils ont tous les mains occupées.")], musique=.22, incrustations=lambda p: [nom("BOUBA & KÉVIN", "vigiles")], sons=pop),
    dict(nom="20_sauf", scene=s_sauf, repliques=[R("l14", "Tous, sauf Sami.")], musique=.22),
    dict(nom="21_bouchon", scene=s_bouchon, repliques=[R("l15", "Il s'approche, et il lui retire un bouchon. Un seul.")], musique=.15, sons=lambda p: [(_t(p, "bouchon"), "pop")]),
    dict(nom="22_non", scene=s_non, repliques=[R("l16", "Non, non, non… pas ça !", qui="voleur")]),
    dict(nom="23_voleur67", scene=s_voleur67, avant=0, apres=.05, repliques=[C67(2.6)], musique=.2, incrustations=lambda p: [dict(type="flash", a=0), t67()]),
    dict(nom="24_sauve", scene=s_sauve, repliques=[R("l17a", "Sami a sauvé la ville.")], sons=lambda p: [(0, "ding")]),
    dict(nom="25_cadeau", scene=s_cadeau, repliques=[R("l17b", "Alors, pour le remercier, le maire lui offre un cadeau.")]),
    dict(nom="26_premier", scene=s_premier, y_st=330, repliques=[R("l18", "Ton premier Tasty Crousty !", qui="maire")], sons=lambda p: [(.05, "ding")]),
    dict(nom="27_croque", scene=s_croque, repliques=[R("l19", "Sami croque dedans.")], apres=.25),
    dict(nom="28_ohnon", scene=s_ohnon, repliques=[R("l20", "Oh non…", qui="sami")], avant=.25, apres=.25),
    dict(nom="29_fin", scene=s_fin, avant=0, apres=.1, repliques=[C67(5.3)], musique=.2, incrustations=lambda p: [t67(y=440, b=1.9)]),
]

FOND = [("01_place", "01_place", "malice"), ("09_exam", "12_avoue", "malice"), ("14_voleur", "16_lance", "mystere"), ("22_non", "22_non", "mystere"), ("24_sauve", "27_croque", "triomphe")]
