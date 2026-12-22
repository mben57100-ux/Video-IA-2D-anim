"""Dans cette ville, dès que quelqu'un te parle, tu dois répondre : « Allô ? Ouais, c'est Greg »."""
import math, random
from blocky import *
from decors import *
from acteur import *
from acteur import _cle
FPS = 24; RESOLUTION = (720, 1280); ECHANTILLONS = 4; FIN = True
VITESSE = dict(narrateur=1.17, greg=1., autres=1.08)
VOL_FOND = .03; SATURATION = 1.13

# ---------------------------------------------------------------- distribution
T = "#18181d"
SAMI = dict(tenue="pull", haut="#ffb81c", bas="#2f62c9", cheveux="boucles", col_cheveux="#3a2114", peau=PEAUX[1], echelle=.82, sac="#d8342c", ph=.3)
COMMISSAIRE = dict(tenue="uniforme", haut="#2b4f9e", bas="#1d2a4d", chapeau="kepi", col_chapeau="#223f86", chaussures="#17171c", moustache=True, cheveux="raie", col_cheveux="#6a3a1c", corpulence=1.18, ph=.2)
AGENT = dict(tenue="uniforme", haut="#4a78c8", bas="#1d2a4d", chapeau="casquette", col_chapeau="#223f86", chaussures="#17171c", cheveux="raie", col_cheveux="#1d120c", peau=PEAUX[3], ph=1.1)
MOMO = dict(tenue="tablier", haut="#ffffff", col2="#d8342c", bas="#7a5236", chapeau="toque", moustache=True, col_cheveux="#1d120c", peau=PEAUX[2], telephone=T, corpulence=1.12, manches="courtes", ph=.6)
JUGE = dict(tenue="juge", haut="#1b1b22", bas="#1b1b22", chapeau="perruque", col_cheveux="#cfc8ba", robe=True, lunettes="rondes", ph=.9)
LEON = dict(tenue="rayures", haut="#f2efe8", col2="#1d1d24", bas="#1d1d24", chapeau="bonnet", col_chapeau="#17171c", lunettes="masque", col_cheveux="#15100d", telephone=T, barbe=False, ph=.5)
GREG = dict(tenue="hawai", haut="#12a5a5", bas="#efe6d2", chapeau="bob", col_chapeau="#ffd93b", lunettes="soleil", moustache=True, cheveux="raie", col_cheveux="#b5431c", telephone="#ff4f86", manches="courtes", corpulence=1.18, ph=.1)
FACTEUR = dict(tenue="chemise", haut="#ffcf26", bas="#24407c", chapeau="facteur", col_chapeau="#24407c", cheveux="raie", col_cheveux="#8a4a22", sac="#7a4a28", ph=.7)
PRISON = dict(SAMI, tenue="rayures_prison", haut="#f4f1ea", col2="#22222a", bas="#f4f1ea", sac=None)

# ---------------------------------------------------------------- outils
def cam(p, a, b, f=38, g=None, flou=.7, **k): return Camera([(0, *a, f), (p["duree"], *b, g or f)], flou=flou, **k)
class Avant:                                   # animation libre : Avant(lambda t: ...)
    def __init__(s, f): s.anim = f
def K(t, a, d=.25): return max(0, min(1, (t - a) / d)) ** 2 * (3 - 2 * max(0, min(1, (t - a) / d)))
def nain(x, y, rot=0, e=1., c="#d8202c", corps="#2f6fd0"):
    o = vide(loc=(x, y, 0), rot=(0, 0, math.radians(rot))); o.scale = [e] * 3
    for sx in (-1, 1): boite((.26, .36, .16), "#5a341c", (sx * .16, -.05, .08), parent=o, r=.06)
    cone(.36, .25, .6, corps, (0, 0, .12), parent=o); cone(.345, .33, .09, "#3a2114", (0, 0, .3), parent=o); boite((.12, .05, .1), "#f2c23c", (0, -.34, .345), parent=o, r=.02)
    for sx in (-1, 1): oeuf(.12, corps, (sx * .34, -.08, .52), (.8, .8, 1.5), o, (0, sx * -.4, 0)); oeuf(.075, "#f2c08d", (sx * .3, -.26, .4), (1, 1, 1), o)
    oeuf(.25, "#f2c08d", (0, 0, .86), (1, .92, .95), o); oeuf(.23, "#ffffff", (0, -.13, .68), (1, .6, 1.15), o); oeuf(.07, "#e58a62", (0, -.27, .86), (1.1, 1, 1), o)
    for sx in (-1, 1): oeuf(.035, "#17120f", (sx * .09, -.22, .95), (1, .6, 1.2), o); oeuf(.06, "#ffffff", (sx * .1, -.215, 1.02), (1.3, .6, .5), o)
    cone(.3, .02, .75, c, (0, .02, .98), (-.08, 0, 0), o); anneau(.27, .05, teinte(c, .75), (0, .01, 1.0), parent=o); return o
COULEURS = [("#d8202c", "#2f6fd0"), ("#2f9a34", "#d8342c"), ("#f07a1c", "#2f9a5a"), ("#8a3fc4", "#f2b81c"), ("#1f6fd6", "#e84a93")]
def cachette():
    """Le repaire de Greg : un jardin rempli de nains volés, au coucher du soleil."""
    ambiance("couchant"); contre_jour(2.4, "#ffc48a"); sol("#4fa628"); montagnes(c=("#4d6a4a", "#5a7a52", "#44603f"), nuages=False); R = random.Random(5)
    maison(0, 13, 0, l=7, h=4.6, mur="#ff9d5c", toit="#7a3fb0", volets="#ffffff", porte="#2f6fd0")
    for i in range(23): x = -11 + i; boite((.42, .1, 1.7), "#fffaf0", (x, 10, .85), r=.04)
    boite((23, .08, .14), "#fffaf0", (0, 9.93, 1.2), r=.02)
    boite((2.4, 40, .05), paves("#e8cda8", "#d9b88e", "#b08a60", 1.1), (0, -4, 0), r=0)
    for y in range(9):
        for i in range(12):
            x = -7.6 + i * 1.38 + .5 * (y % 2) + R.uniform(-.15, .15); Y = -2.6 + y * 1.3 + R.uniform(-.2, .2)
            if abs(x) < 1.25 and Y < 1.6 or abs(x) < .8: continue
            c, d = COULEURS[(i * 3 + y) % 5]; nain(x, Y, -x * 4 + R.uniform(-25, 25), R.uniform(.75, 1.1), c, d)
    for x in (-8, 8): arbre(x, 8.6, 1.2, "#5a9a2a")
    fanions((-8, 6, 5), (8, 6, 5), 18, .9); fige()
def herbes(n=90, zone=(-20, 20, 11, 22), graine=1):
    R = random.Random(graine)
    for i in range(n): x, y = R.uniform(*zone[:2]), R.uniform(*zone[2:]); [boite((.05, .05, .35), "#3f9a1c", (x + .07 * j, y, .15), (0, .3 * j, 0), r=.015) for j in (-1, 0, 1)]
def rue(mood="jour"): ville(mood); contre_jour(1.7 if mood == "jour" else .9, "#d6e6ff")

# ---------------------------------------------------------------- scènes
def s_hook(p, m):                              # accroche : très gros plan de Greg, sans dire qui c'est
    cachette(); G = Acteur(**GREG).place(0, -3).joue("telephone").mine("malin").levres(p, "greg")
    return Plan(G, Camera([(0, (.7, -8.6, 2.5), (.16, -3, 1.8), 38), (.35, (.45, -7.0, 2.35), (.16, -3, 1.92), 40), (p["duree"], (.4, -6.7, 2.3), (.16, -3, 1.95), 41)], flou=.45))
PLACE = [(-3.5, 1.2, 14), (-1.8, .3, 6), (0, 0, 0), (1.8, .3, -6), (3.5, 1.2, -14), (-4.6, 3, 16), (-2.7, 2.6, 8), (-.9, 2.3, 3), (.9, 2.3, -3), (2.7, 2.6, -8), (4.6, 3, -16), (-3.4, 4.8, 8), (-1.3, 4.6, 3), (1.3, 4.6, -3), (3.4, 4.8, -8)]
def s_ville(p, m):
    rue(); F = passants([(-3.4, 1.2, 60), (-1.9, 1.6, -70), (1.6, .2, 70), (3.1, .5, -65), (-.7, 3.9, 75), (.8, 4.1, -70), (-4.6, 4.6, 50), (4.4, 4.4, -50), (0, -1.6, 0)], 11)
    for i, f in enumerate(F): f.joue("parle" if i % 2 else "salue")
    F[8].bouge([(0, -.4, 3.2, 0), (p["duree"], 0, -2.6, 0)]).joue("marche")
    return Plan(F, cam(p, ((0, -30, 46), (0, 5, 0)), ((0, -9, 3.6), (0, 1, 1.7)), 24, 36, flou=None))
def s_tous(p, m):
    rue(); F = passants(PLACE, 11, telephone=T)
    for i, f in enumerate(F): f.joue([(0, "idle"), (.04 + .012 * i, "telephone")]).mine(("sourire", "neutre", "suspect")[i % 3]).levres(p, "greg")
    return Plan(F, cam(p, ((0, -7.6, 2.9), (0, 0, 1.7)), ((0, -6, 2.5), (0, 0, 1.75)), 36))
def boulangerie():
    ambiance("interieur"); piece(9, 7, 5.6, mur="#ffd98a", sol_mat=mat_damier("#fff6e2", "#e0a05a", .9), fenetre=False); contre_jour(.8, "#ffe2b0"); F = 3.36; R = random.Random(2)
    boite((9, .1, 1.4), "#b5342a", (0, F, .7), r=.01); boite((9, .16, .12), "#fff3d8", (0, F - .02, 1.45), r=.02)
    boite((4.6, .16, .85), "#ffd21a", (0, F - .06, 4.75)); boite((4.4, .2, .7), "#b5342a", (0, F - .07, 4.75)); texte("CHEZ MOMO", .58, "#ffffff", (0, F - .2, 4.75))
    for z in (2.05, 2.9, 3.75):
        boite((7.4, .55, .1), "#8a4f28", (0, 3.1, z), r=.02)
        for i in range(15):
            x = -3.4 + i * .49
            if z < 2.5: boite((.4, .4, .26), R.choice(("#e0a04c", "#d08a38", "#eab560")), (x, 3.05, z + .18), (0, 0, R.uniform(-.2, .2)), r=.11)
            elif z < 3.5: boite((.17, .2, .82), "#d9974a", (x, 3.1, z + .4), (0, R.uniform(-.1, .1), 0), r=.07)
            else: anneau(.14, .075, R.choice(("#ff7fb0", "#7a4524", "#fff3d8")), (x, 2.95, z + .23), (math.pi / 2 - .3, 0, 0))
    boite((5.4, 1, 1.05), "#8a4526", (0, .9, .52)); boite((5.6, 1.15, .12), "#fff3d8", (0, .9, 1.1)); boite((5, .1, .62), mat("#ffe9a8", .2, .5), (0, .39, .6), r=.02)
    for i in range(9): boite((.42, .1, .3), ("#ff7fb0", "#f2c23c", "#7a4524")[i % 3], (-2.1 + i * .52, .33, .5), r=.08)
    boite((.75, .5, .4), "#3f8f7a", (1.7, .95, 1.36)); boite((.6, .06, .2), mat("#c9ffd9", .3, .6), (1.7, .72, 1.62), (-.4, 0, 0), r=.02); fige(); lampe((0, -1, 4.9), 300, "#fff0dc")
def s_boul(p, m):
    boulangerie(); M = Acteur(**dict(MOMO, telephone=None)).place(0, 1.95, 0).joue("hanches").mine("sourire"); q = p["parle"][1][1] if len(p["parle"]) > 1 else 1
    C = Acteur(tenue="chemise", haut="#ff7a3c", cheveux="carre", cils=True, joues=True, col_cheveux="#8a4a22", bas="#3f73c4", ph=.4).place(-1.05, -.75, 158).joue([(0, "idle"), (q - .1, "leve")]).levres(p, "client")
    return Plan(M, C, Camera([(0, (2.2, -9, 5), (0, 1.4, 1.7), 34), (.55, (1.1, -5.6, 2.7), (0, 1.4, 1.85), 36), (p["duree"], (.9, -4.9, 2.6), (0, 1.5, 1.9), 37)], flou=.8))
def s_momo(p, m):
    boulangerie(); M = Acteur(**MOMO).place(0, 1.95).joue([(0, "hanches"), (.03, "telephone")]).mine("suspect").levres(p, "greg")
    return Plan(M, cam(p, ((.25, -2.6, 2.45), (0, 1.9, 2.05)), ((.1, -1.7, 2.4), (0, 1.9, 2.1)), 40, flou=.5))
def tribunal():
    ambiance("interieur"); piece(10, 9, 6.4, mur="#d9c2a0", sol_mat=parquet(), fenetre=False); contre_jour(.8, "#ffe2b0"); F = 4.36
    for i in range(9): boite((1., .12, 3.2), "#8a5230" if i % 2 else "#7a4524", (-4.4 + i * 1.1, F, 1.6), r=.03)
    boite((10, .2, .16), "#e0b23a", (0, F - .03, 3.25), r=.02)
    for x in (-4, 4): cone(.36, .32, 5, "#fffaf0", (x, 3.9, .4), n=20); boite((.95, .95, .4), "#e0b23a", (x, 3.9, .2)); boite((.95, .95, .3), "#e0b23a", (x, 3.9, 5.5))
    boite((.12, .12, 1.7), "#f2c23c", (0, F - .1, 4.5), r=.03); boite((2.1, .1, .12), "#f2c23c", (0, F - .1, 5.2), r=.03)
    for sx in (-1, 1): cone(.02, .36, .2, "#f2c23c", (sx * .95, F - .15, 4.35), parent=None); [boite((.025, .025, .75), "#f2c23c", (sx * .95 + k * .16, F - .15, 4.85), (0, k * -.42, 0), r=.005) for k in (-1, 1)]
    boite((4.6, 1.2, 2.0), "#6b3a1c", (0, 2.2, 1.0)); boite((4.9, 1.45, .16), "#9a5f36", (0, 2.2, 2.06)); boite((3.6, .08, 1.3), "#8a5230", (0, 1.58, .95)); boite((1.2, .1, 1.), "#e0b23a", (0, 1.54, .98), r=.05); texte("LOI", .5, "#6b3a1c", (0, 1.46, .98))
    cone(.2, .2, .08, "#4a2812", (1.1, 1.95, 2.14)); [boite((.7, .5, .1), c, (-1.4, 2.1, 2.19 + i * .1), (0, 0, i * .2), r=.02) for i, c in enumerate(("#d8342c", "#1f6fd6", "#18a058"))]
    boite((2.6, 7, .05), "#a8182a", (0, -2, .02), r=.01); fige(); lampe((0, -1.5, 5.6), 420, "#fff0dc")
def s_tribunal(p, m):
    tribunal(); a = p["parle"][1][1] if len(p["parle"]) > 1 else .7; J = Acteur(**JUGE).place(0, 3.15, 0, .85).joue([(0, "bras_croises"), (a - .12, "montre")]).mine([(0, "suspect"), (a - .1, "fache")]).levres(p, "police")
    return Plan(J, Camera([(0, (0, -8, 5.2), (0, 2, 2), 30), (a, (.2, -3.6, 2.6), (0, 2.6, 2.75), 36), (p["duree"], (.1, -2.2, 2.7), (0, 2.8, 2.9), 38)], secousse=[(a + .05, .06, .3)], flou=.8))
def s_leon(p, m):
    tribunal(); L = Acteur(**LEON).place(0, -2).joue([(0, "idle"), (.03, "telephone")]).mine("neutre").levres(p, "greg")
    A = Acteur(**AGENT).place(-1.55, -1.2, 25).mine([(0, "neutre"), (.5, "choc")]).regarde([(0, .5, 0)]); B2 = Acteur(**dict(AGENT, moustache=True, peau=PEAUX[0], ph=.2)).place(1.6, -1.2, -25).mine([(0, "neutre"), (.6, "choc")])
    boite((3.4, .16, .14), "#9a5f36", (0, -2.75, 1.22)); [boite((.12, .12, 1.2), "#7a4524", (-1.6 + i * .4, -2.75, .6), r=.04) for i in range(9)]
    return Plan(L, A, B2, cam(p, ((-.2, -7.1, 2.3), (0, -2, 1.75)), ((0, -6.1, 2.25), (0, -2, 1.9)), 38, flou=.5))
def s_bebe(p, m):
    hopital(); contre_jour(.8)
    boite((1.7, 1.1, .16), "#ffffff", (0, .2, .95)); boite((1.5, .95, .24), "#bfe3ff", (0, .2, 1.1), r=.1)
    for x in (-.75, .75):
        for y in (-.25, .65): boite((.09, .09, 1.75), "#ffffff", (x, y, .87), r=.03)
    for z in (.5, 1.72): [boite((1.6, .07, .07), "#ffffff", (0, y, z), r=.02) for y in ((.65,) if z > 1 else (-.25, .65))]
    B_ = Acteur(tenue="pull", haut="#9fd4ff", bas="#9fd4ff", chaussures="#ffffff", cheveux="chauve", joues=True, echelle=.62, telephone=T, ph=0).place(0, .25, 0, 1.1).joue([(0, "assis"), (.05, "telephone")]).mine("neutre").levres(p, "greg"); boule(.07, "#6a4a2a", (0, 0, .82), B_.tete); boite((.34, .4, .1), "#ffffff", (0, -.0, -.02), parent=B_.hanche)
    N = Acteur(tenue="chemise", haut="#ff8fb8", bas="#ffffff", cheveux="chignon", cils=True, col_cheveux="#8a4a22", ph=.5).place(-1.5, .9, 40).joue([(0, "idle"), (.5, "mains_tete")]).mine([(0, "sourire"), (.45, "choc")])
    P_ = Acteur(tenue="tshirt", haut="#18a058", barbe=True, cheveux="raie", col_cheveux="#3a2114", ph=.8).place(1.5, .9, -40).joue([(0, "idle"), (.55, "tremble")]).mine([(0, "rire"), (.5, "choc")])
    return Plan(B_, N, P_, cam(p, ((.2, -5.4, 2.6), (0, .4, 1.8)), ((0, -4.4, 2.4), (0, .3, 1.85)), 36, flou=.6))
def s_mariage(p, m):
    rue(); [boite((.2, .2, 3.6), "#ffffff", (sx * 1.9, .9, 1.8)) for sx in (-1, 1)]; R = random.Random(3)
    for i in range(34): a = math.pi * i / 33; x, z = 1.95 * math.cos(a), 3.3 + 1.1 * math.sin(a); oeuf(R.uniform(.17, .26), ("#ffffff", "#ff9fc4", "#ff6f9d", "#3f9a34")[i % 4], (x, .85, z), (1, 1, 1))
    boite((2.6, 9, .05), "#ffffff", (0, -2, .06), r=.01)
    H_ = Acteur(tenue="costume", haut="#22273f", bas="#22273f", col2="#d8202c", chaussures="#17171c", cheveux="raie", col_cheveux="#3a2114", telephone=T, ph=.2).place(-.72, -.4, 14).joue([(0, "idle"), (.05, "telephone")]).mine("neutre").levres(p, "greg")
    F_ = Acteur(tenue="tshirt", haut="#f3e9ee", bas="#f3e9ee", robe=True, cheveux="long", cils=True, joues=True, col_cheveux="#e2ab3e", ph=.7).place(.75, -.4, -16).tourne([(0, -30), (.5, -48)]).mine([(0, "rire"), (.5, "fache")]).joue([(0, "idle"), (.55, "hanches")])
    boite((.95, .12, 1.3), mat("#ffffff", .7, .1), (0, .42, .3), parent=F_.tete, r=.05); [oeuf(.08, ("#ff6f9d", "#ffffff")[i % 2], (-.36 + i * .12, -.2, .93), (1, 1, 1), F_.tete) for i in range(7)]
    G = passants([(-3, 1.8, 20), (3, 1.8, -20), (-3.6, 3.4, 15), (3.6, 3.4, -15), (0, 1.7, 0)], 21); G[4].mine("choc")
    return Plan(H_, F_, G, cam(p, ((0, -6.6, 2.5), (0, 0, 1.75)), ((-.15, -5.2, 2.35), (-.1, 0, 1.85)), 37, flou=.6))
class Chien:
    def __init__(s, x, y, qui):
        s.o = vide(loc=(x, y, 0)); s.amp = qui; c, c2 = "#c98a4e", "#fff3dc"; o = s.o; boite((.8, 1.2, .72), c, (0, .5, .78), parent=o, r=.2); boite((.6, .2, .5), c2, (0, -.08, .72), parent=o, r=.09)
        for x in (-.26, .26): boite((.24, .26, .55), c, (x, .05, .27), parent=o, r=.09); boite((.26, .36, .14), c2, (x, -.02, .07), parent=o, r=.05); boite((.24, .3, .5), c, (x, .92, .26), parent=o, r=.09)
        s.q = vide(o, (0, 1.05, 1.0)); boite((.17, .17, .6), c, (0, .1, .24), (-.5, 0, 0), s.q, .07); boite((.84, .3, .13), "#d8202c", (0, -.02, 1.12), parent=o, r=.05); cone(.09, .09, .04, "#f2c23c", (0, -.19, 1.05), (math.pi / 2, 0, 0), o)
        H = s.t = vide(o, (0, -.12, 1.2)); boite((.95, .75, .8), c, (0, 0, .4), parent=H, r=.2); boite((.56, .4, .3), c2, (0, -.46, .3), parent=H, r=.12); oeuf(.1, "#17120f", (0, -.67, .42), (1.2, .8, .85), H)
        s.m = vide(H, (0, -.3, .16)); boite((.46, .36, .13), c2, (0, -.14, 0), parent=s.m, r=.05); boite((.24, .34, .05), "#f0707a", (0, -.17, .06), parent=s.m, r=.02)
        for sx in (-1, 1): boite((.2, .3, .6), "#7a4a28", (sx * .52, .02, .42), (0, sx * -.18, 0), H, .09); oeuf(.12, "#2a1712", (sx * .2, -.36, .56), (1, .4, 1.15), H); oeuf(.108, mat("#ffffff", .25, .12), (sx * .2, -.375, .56), (1, .42, 1.15), H); oeuf(.07, "#120c0b", (sx * .2, -.405, .56), (1, .5, 1.1), H); oeuf(.022, mat("#ffffff", .2, 1.5), (sx * .2 - .02, -.44, .59), (1, .6, 1), H); boite((.2, .06, .06), "#7a4a28", (sx * .2, -.38, .75), (0, sx * -.15, 0), H, .025)
        tb = vide(H, (.68, -.1, .3), (-.5, 0, 0)); boite((.11, .2, .62), T, parent=tb, r=.045); boite((.24, .28, .7), c, (.02, .1, -.5), parent=tb, r=.1); boite((.28, .3, .2), c2, (.0, -.02, -.12), parent=tb, r=.08)
    def anim(s, t): j = int(t * 24 + .5); v = s.amp[j] if j < len(s.amp) else 0; s.m.location.z = .16 - .13 * v; s.m.rotation_euler.x = .35 * v; s.t.rotation_euler = (-.1 * v, .12 * math.sin(t * 3), .06 * math.sin(t * 5)); s.q.rotation_euler.z = .7 * math.sin(t * 22)
def s_chien(p, m):
    rue(); C = Chien(0, -1.6, (p["amp"] or {}).get("greg", [])); D = Acteur(tenue="rayures", haut="#8a3fc4", cheveux="mamie", col_cheveux="#d9d6dc", lunettes="rondes", bas="#3a3a44", ph=.3).place(-1.35, -.3, 35).joue([(0, "idle"), (.5, "mains_tete")]).mine([(0, "sourire"), (.45, "choc")]).regarde([(0, .5, -.6)])
    return Plan(C, D, cam(p, ((.6, -6.2, 1.7), (-.1, -1.2, 1.35)), ((.3, -4.9, 1.6), (-.1, -1.2, 1.45)), 36, flou=.5))
def s_espace(p, m):
    ambiance("nuit"); contre_jour(3.2, "#9fc6ff", 140, 30); R = random.Random(8)
    for i in range(130): a = R.uniform(.15, math.pi - .15); boule(R.uniform(.12, .3), mat("#ffffff", .5, 6), (90 * math.cos(a), 90 * math.sin(a), R.uniform(-30, 75)))
    oeuf(9, "#2f7fe0", (9, 40, 16), (1, 1, 1)); [oeuf(2.6, "#4fb83a", (9 + 8 * math.cos(a) * math.cos(b), 40 - 8 * math.cos(b) * abs(math.sin(a)), 16 + 8 * math.sin(b)), (1.2, .5, .9)) for a, b in ((1.2, .3), (2.2, -.2), (1.7, .8), (2.4, .6), (1.4, -.6))]
    boite((200, 60, .1), mat("#c9cbd6", .9), (0, 20, -.05), r=0)
    for i in range(26): x, y = R.uniform(-14, 14), R.uniform(1.5, 26); r = R.uniform(.4, 1.6); anneau(r, r * .22, "#b4b7c6", (x, y, 0)); cone(r, r, .02, "#8f93a6", (x, y, .01))
    boite((2.4, 2.4, 1.6), "#e0b23a", (-3.6, 6, 1.7)); cone(1.2, .7, 1.1, "#e8eaf0", (-3.6, 6, 2.5), n=8); [boite((.12, .12, 1.4), "#c9ccd6", (-3.6 + a, 6 + b, .5), (0, a * .3, 0)) for a in (-1.2, 1.2) for b in (-1.2, 1.2)]
    boite((.07, .07, 3), "#d9dbe2", (2.2, 3, 1.5)); [boite((.36, .04, .7), c, (2.42 + i * .36, 3, 2.6), r=.01) for i, c in enumerate(("#1f3fae", "#ffffff", "#d8202c"))]
    A = Acteur(tenue="uniforme", haut="#f0f2f6", bas="#e2e5ec", chaussures="#8f95a6", cheveux="brosse", col_cheveux="#8a4a22", telephone=T, corpulence=1.2, sac="#c9ccd6", ph=.2).place(0, 0).joue([(0, "idle"), (.05, "telephone")]).mine("neutre").levres(p, "greg")
    anneau(.52, .09, "#ffffff", (0, .02, .02), parent=A.tete); anneau(.68, .06, "#ffffff", (0, -.3, .42), (math.pi / 2, 0, 0), A.tete); oeuf(.74, "#ffffff", (0, .16, .46), (1, .62, 1), A.tete)
    lampe((-3, -6, 6), 700, "#fff3e0"); return Plan(A, Avant(lambda t: setattr(A, "base", (0, 0, .25 + .18 * math.sin(t * 2.2), 5 * math.sin(t * 1.5)))), cam(p, ((-.4, -6.4, 2.2), (0, 0, 1.95)), ((0, -4.9, 2.2), (0, 0, 2.1)), 37, flou=.7))
DEUIL = dict(haut="#22222a", bas="#1b1b22", col2="#3a3a46", tenue="costume")
def tombe_ouverte():
    cimetiere(); contre_jour(1.3); boite((3.2, 1.35, .3), "#4a2812", (0, 0, .15)); boite((3.0, 1.15, .75), "#7a4524", (0, 0, .68)); [boite((.34, .06, .1), "#f2c23c", (x, -.6, .75), r=.02) for x in (-1, 0, 1)]
    return boite((3.2, 1.35, .18), "#8a5230", (0, 0, 1.14))
def s_cim(p, m):
    tombe_ouverte(); V_ = Acteur(**dict(DEUIL, cheveux="chignon", col_cheveux="#c9c9cf", cils=True, robe=True, ph=.4)).place(-.5, .95, 0).mine("triste").joue([(0, "idle"), (.45, "montre")]).regarde([(0, .1, -.8)]); a = .75
    F = passants([(1.2, 1.5, -16), (-2.2, 1.7, 14), (2.7, 2.1, -20)], 9, **DEUIL)
    for f in F: f.mine("triste").regarde([(0, -.2, -.7)])
    return Plan(V_, F, Camera([(0, (2.2, -13, 11), (0, 3, 1.5), 28), (.6, (.6, -6, 3), (0, .5, 1.5), 34), (p["duree"], (.4, -5.2, 2.8), (0, .5, 1.6), 36)], flou=.9))
def s_mort(p, m):
    cou = tombe_ouverte(); G = Acteur(peau="#a9c4b4", tenue="costume", haut="#3a4a6a", bas="#3a4a6a", col2="#c4242c", cheveux="couronne", col_cheveux="#d8d8dc", telephone=T, ph=0).joue("telephone").mine("dort").levres(p, "greg")
    F = passants([(-1.55, 1.7, 14), (1.55, 1.7, -14), (0, 2.3, 0), (-2.9, 2.3, 18), (2.9, 2.3, -18)], 9, **DEUIL)
    for f in F: f.joue([(0, "idle"), (.15, "mains_tete")]).mine([(0, "triste"), (.1, "choc")])
    def libre(t): k = K(t, 0, .2); G.place(0, 0, 0, -1.7 + 2.0 * k); cou.location = (0, .75 * k, 1.14 + .35 * k); cou.rotation_euler = (math.radians(78) * k, 0, 0)
    return Plan(Avant(libre), G, F, cam(p, ((.2, -4.6, 2.5), (0, .3, 1.85)), ((.1, -3.7, 2.5), (0, .3, 2.15)), 37, flou=.6))
def s_resultat(p, m):
    rue(); F = passants(PLACE, 14, badge="GREG", telephone=T)
    for i, f in enumerate(F): f.joue("salue" if i % 3 == 0 else "hanches" if i % 3 == 1 else "idle").mine("sourire" if i % 2 else "fier")
    return Plan(F, cam(p, ((-2.2, -5.6, 2.5), (-1.0, .4, 1.7)), ((1.8, -6.4, 2.7), (.7, .6, 1.7)), 36, flou=.7))
def lettre(x, y, z, r, e=1.):
    o = vide(loc=(x, y, z), rot=r); o.scale = [e] * 3; boite((.6, .4, .03), "#fffdf4", parent=o, r=.01); boite((.1, .1, .035), "#d8202c", (.2, .1, .005), parent=o, r=.01); boite((.3, .04, .035), "#8a8a96", (-.05, -.04, .005), parent=o, r=.005); return o
def s_facteur(p, m):
    rue(); R = random.Random(4)
    for i in range(300): a, q = R.random() * 6.28, R.random() ** .6; x, y = 3.1 * q * math.cos(a), .9 + 2.1 * q * math.sin(a); lettre(x, y, max(.04, 1.75 * (1 - q) * R.uniform(.6, 1)), (R.uniform(-.6, .6), R.uniform(-.5, .5), R.random() * 6))
    [texte("GREG", .16, "#17171c", (x, y, z), r) for x, y, z, r in ((-1.3, -1.35, .12, (.5, 0, .2)), (1.2, -1.3, .12, (.5, 0, -.2)))]; fige()
    A = Acteur(**FACTEUR).place(0, -1.7).joue([(0, "mains_tete"), (.75, "tombe")] if False else [(0, "mains_tete"), (.62, "acclame")]).mine([(0, "peur"), (.6, "fache")]); P_ = Particules((0, -1.7, 2.7), .66, n=36, cols=["#fffdf4", "#ffffff", "#ffe9a8"], dim=(.42, .02, .28), v=5.5, graine=3)
    return Plan(A, P_, cam(p, ((0, -7.2, 2.8), (0, -1.2, 1.65)), ((0, -5.9, 2.5), (0, -1.4, 1.8)), 36, flou=.8))
def classe():
    ambiance("interieur"); lampe((-1.5, -2.5, 5), 380, "#fff4e4"); lampe((2, 1, 5), 160, "#fff4e4"); piece(10, 9, 5.8, mur="#bfe6c8", fenetre=False); contre_jour(.8, "#ffe9c0"); F = 4.36
    boite((10, .1, 1.2), "#4f9a72", (0, F, .6), r=.01); boite((5.6, .16, 2.5), "#9a5f36", (0, F, 3.2)); boite((5.3, .2, 2.2), "#1f5a44", (0, F - .01, 3.2), r=.02); boite((5.2, .3, .1), "#c98a4e", (0, F - .1, 1.92))
    texte("APPEL", .5, "#ffffff", (0, F - .14, 3.98)); [texte("GREG", .42, ("#ffe14a", "#ffffff", "#ff9fc4")[(i + j) % 3], (-1.75 + i * 1.75, F - .14, 3.35 - j * .55)) for i in range(3) for j in range(3)]
    for sx in (-1, 1):
        [boite((.7, .06, .55), c, (sx * 3.9, F - .02, 2.3 + i * .72), (0, .05 * (-1) ** i, 0), r=.01) for i, c in enumerate(("#ffd21a", "#ff7fb0", "#58b4f0"))]; [texte("GREG", .2, "#17171c", (sx * 3.9, F - .07, 2.3 + i * .72)) for i in range(3)]
def s_ecole(p, m, tel_=False):
    classe(); E = []
    for j, y in enumerate((.6, 2.2) if not tel_ else (-1.2, .5)):
        for i in range(3):
            x = (i - 1) * 1.75; boite((1.35, .62, .1), "#e0a86a", (x, y - .75, .98)); [boite((.09, .09, .95), "#8f95a6", (x + a, y - .75 + b, .48), r=.02) for a in (-.58, .58) for b in (-.22, .22)]; boite((.4, .28, .06), HAUTS[(i + j * 3) % 8], (x - .3, y - .8, 1.06), (0, 0, .2), r=.015); boite((.7, .6, .08), "#c98a4e", (x, y + .1, .5))
            E.append((x, y, 0))
    fige(); L = passants(E, 31, echelle=.8, telephone=T if tel_ else None, badge="GREG"); [f.place(x, y, 0, .42) for f, (x, y, _) in zip(L, E)]
    if tel_:
        for i, f in enumerate(L): f.joue([(0, "assis"), (.04 + .02 * i, "telephone")]).mine("neutre").levres(p, "greg")
        return Plan(L, cam(p, ((0, -7.6, 3.6), (0, -.6, 1.55)), ((0, -6.4, 3.2), (0, -.6, 1.6)), 34, flou=.8))
    [f.joue("assis") for f in L]; Mm = Acteur(tenue="chemise", haut="#d8342c", bas="#3a3a44", cheveux="carre", cils=True, col_cheveux="#5a3420", lunettes="rondes", ph=.6).place(1.75, 3.2, -22).joue([(0, "idle"), (.5, "montre")]).mine([(0, "suspect"), (.9, "gene")])
    return Plan(L, Mm, Camera([(0, (0, -9.5, 7), (0, 2.4, 1.7), 30), (.7, (.2, -6.0, 4.3), (.2, 1.6, 1.75), 32), (p["duree"], (.3, -5.0, 4.0), (.3, 1.8, 1.8), 33)], flou=1.))
def s_eleves(p, m): return s_ecole(p, m, True)
class Voiture:
    def __init__(s, x, y, rot):
        s.o = o = vide(loc=(x, y, 0), rot=(0, 0, math.radians(rot))); boite((2.2, 4.3, .8), "#ffffff", (0, 0, .82), parent=o, r=.22); boite((2.24, 4.32, .26), "#1f4fb8", (0, 0, .82), parent=o, r=.1); boite((1.9, 2.2, .85), "#1f4fb8", (0, .25, 1.55), parent=o, r=.24)
        boite((1.6, .1, .55), mat("#a9e0ff", .1), (0, -.83, 1.58), parent=o, r=.06); [boite((.1, 1.7, .5), mat("#a9e0ff", .1), (sx * .93, .25, 1.6), parent=o, r=.06) for sx in (-1, 1)]
        [(cone(.46, .46, .34, "#17171c", (sx * 1.0 - .17, y, .46), (0, math.pi / 2, 0), o), cone(.24, .24, .38, "#d9dbe2", (sx * 1.0 - .19, y, .46), (0, math.pi / 2, 0), o)) for sx in (-1, 1) for y in (-1.35, 1.35)]
        [oeuf(.2, mat("#fff3c0", .2, 1.6), (sx * .72, -2.1, .95), (1, .5, .9), o) for sx in (-1, 1)]; boite((1.2, .1, .22), "#22222a", (0, -2.13, .72), parent=o, r=.05); boite((1.5, .1, .26), "#ffffff", (0, -2.16, 1.0), parent=o, r=.04) if False else None; texte("POLICE", .36, "#ffffff", (0, -1.55, 1.235), (0, 0, 0), o)
        s.g = [boite((.55, .34, .24), mat(c, .2, 4), (sx * .32, .2, 2.08), parent=o, r=.08) for sx, c in ((-1, "#ff2a2a"), (1, "#2a6cff"))]
        s.e = [boite((.55, .34, .24), c, (sx * .32, .2, 2.08), parent=o, r=.08) for sx, c in ((-1, "#7a1a1a"), (1, "#1a2f7a"))]; s.traj = None
    def anim(s, t):
        k = int(t * 7) % 2
        for i in (0, 1): s.g[i].hide_render = i == k; s.e[i].hide_render = i != k
        if s.traj: s.o.location.x, s.o.location.y = _cle(s.traj[0], t, s.traj[1])
def s_police(p, m):
    rue(); V_ = Voiture(-1.7, 2, 18); V_.traj = ([(0, -4.4, 9.4), (.05, -1.5, .6)], .85); C = Acteur(**COMMISSAIRE).place(1.0, -.7).joue([(0, "marche"), (1.05, "hanches")]).mine("fache").bouge([(0, 1.5, 3.4, 0), (1.05, .95, -.9, 0)])
    A = Acteur(**AGENT).joue([(0, "marche"), (1.1, "idle")]).mine("suspect").bouge([(0, 3.1, 4.2, 0), (1.1, 2.5, .3, -10)])
    return Plan(V_, C, A, Camera([(0, (2, -17, 20), (0, 4, 1), 27), (.95, (.3, -7, 2.3), (.2, 0, 1.75), 34), (p["duree"], (.4, -5.8, 2.1), (.4, 0, 1.85), 36)], flou=.9))
def s_cherche(p, m):
    rue(); Voiture(-3.1, 3, 24).anim(0); C = Acteur(**COMMISSAIRE).place(0, -.8).joue("tient").mine("fache").levres(p, "police"); A = Acteur(**AGENT).place(1.9, .5, -14).mine("suspect")
    a = vide(C.buste, (0, -.66, .28), (-.12, 0, 0)); boite((1.0, .05, 1.0), "#fff3d0", parent=a, r=.015); texte("RECHERCHÉ", .17, "#d8202c", (0, -.04, .38), parent=a); texte("GREG", .3, "#17171c", (0, -.04, -.36), parent=a); oeuf(.23, "#2a2a33", (0, -.02, .04), (1, .15, 1.1), a); texte("?", .36, "#ffffff", (0, -.07, .04), parent=a)
    return Plan(C, A, cam(p, ((-.5, -5.4, 2.2), (0, -.8, 1.7)), ((-.2, -4.6, 2.15), (0, -.8, 1.75)), 38, flou=.55))
def s_nains(p, m):                             # les nains disparaissent un par un du jardin
    ambiance("jour"); contre_jour(1.7); sol("#4fb81f"); montagnes(); maison(-3.2, 11, 6, l=5.4, h=5, mur="#ff9db8", toit="#c2185b", volets="#ffffff"); maison(3.4, 11.4, -6, l=5.4, h=5.4, mur="#ffd34d", toit="#e0632a", volets="#2f9a5a")
    [boite((.42, .1, 1.3), "#fffaf0", (-7 + i, 6.8, .65), r=.04) for i in range(15)]; boite((15, .08, .12), "#fffaf0", (0, 6.74, .95), r=.02); arbre(-5.4, 7.8, 1, "#3fae2a"); arbre(5.6, 7.8, 1, "#ff86b3"); [jardiniere(x, 5.6, 2, graine=i) for i, x in enumerate((-4, 0, 4))]; herbes(120, (-6, 6, -1.5, 5.5)); fige()
    P5 = [(-1.5, .2), (1.45, .1), (0, -.7), (-.85, 1.7), (.95, 1.7)]; N = []
    for i, (x, y) in enumerate(P5): o = nain(x, y, -x * 8, 1.35, *COULEURS[i]); soude(o); N.append((o, x, y, .3 + i * (p["duree"] - .75) / 5))
    def libre(t):
        for o, x, y, a in N: k = K(t, a, .16); o.scale = (1.35 * (1 - .6 * k), 1.35 * (1 - .6 * k), 1.35 * (1 + .6 * k)); o.location.z = 9 * max(0, min(1, (t - a) / .3)) ** 2; o.hide_render = t > a + .4
    return Plan(Avant(libre), cam(p, ((0, -6.2, 2.7), (0, .4, 1.05)), ((0, -5.2, 2.4), (0, .4, 1.1)), 36, flou=.9))
def s_silence(p, m):
    rue(); F = passants(PLACE, 14, badge="GREG"); [f.joue("idle").mine([(0, "neutre"), (.15 + .03 * i, "peur" if i % 2 else "choc")]) for i, f in enumerate(F)]; [f.regarde([(0, 0, 0), (.9, -1, 0), (1.25, 1, 0)]) for f in F]
    return Plan(F, cam(p, ((0, -6, 2.2), (0, .3, 1.75)), ((0, -5, 2.15), (0, .3, 1.8)), 38, flou=.7))
def s_badges(p, m):
    rue(); F = passants(PLACE, 14); C = []; R = random.Random(6)
    for i, f in enumerate(F):
        a = .25 + .09 * i; f.joue([(0, "idle"), (a - .15, "menton"), (a + .2, "salue" if i % 4 == 0 else "bras_croises" if i % 4 == 1 else "idle")]).mine([(0, "peur"), (a + .15, "gene" if i % 2 else "sourire")]).regarde([(0, 0, 0), (a + .2, (-1) ** i, .5)])
        o = vide(f.buste, (-.12, -.3, .68), (0, .06, 0)); boite((.44, .05, .24), "#ffffff", parent=o, r=.03); boite((.44, .055, .08), "#d8202c", (0, 0, .08), parent=o, r=.02); texte("GREG", .13, "#17171c", (0, -.03, -.03), parent=o, largeur=.38); C.append((o, a, R.uniform(-2.5, 2.5), R.uniform(4, 6)))
    def libre(t):
        for o, a, vx, w in C:
            u = max(0, t - a); o.location = (-.12 + vx * u, -.3 - 2.6 * u, .68 + 3.6 * u - 6 * u * u); o.rotation_euler = (w * u, .06 + w * u * .7, w * u); o.scale = [0 if u > 1.2 else 1] * 3
    return Plan(F, Avant(libre), cam(p, ((1.2, -7.6, 3.0), (.3, .6, 1.6)), ((-1.0, -6.4, 2.7), (-.2, .6, 1.7)), 36, flou=.7))
def s_approche(p, m):
    rue(); D = p["duree"]; C = Acteur(**COMMISSAIRE).joue([(0, "marche"), (D - .55, "hanches")]).mine("suspect").bouge([(0, 1.9, 4.4, -20), (D - .55, .95, .5, -28)]); S_ = Acteur(**SAMI).place(-.75, -.9, 20).joue([(0, "idle"), (.8, "tremble")]).mine([(0, "neutre"), (.8, "peur")]).regarde([(0, 0, 0), (.6, .9, .5)])
    F = passants([(-3.6, 2.6, 25), (3.7, 2.4, -30), (-2.4, 4.4, 12), (4.6, 4.4, -24)], 14); [f.mine("gene").regarde([(0, 0, 0), (.5, -.8 if f.base[0] > 0 else .8, 0)]) for f in F]
    return Plan(C, S_, F, cam(p, ((-.6, -7.6, 2.4), (.1, .3, 1.6)), ((-.4, -5.2, 2.0), (0, -.2, 1.65)), 36, flou=.7))
def s_toi(p, m):                               # contre-plongée, vu par Sami
    rue(); q = m("tu"); C = Acteur(**COMMISSAIRE).place(0, 0).joue([(0, "idle"), (.1, "menton"), (q - .1, "montre")]).mine([(0, "suspect"), (q, "fache")]).levres(p, "police").regarde([(0, 0, -.5)])
    return Plan(C, cam(p, ((.25, -4.2, 1.15), (0, 0, 1.75)), ((.05, -3.1, 1.2), (0, 0, 1.98)), 36, flou=.6))
def s_transpire(p, m):
    rue(); a, b = m("serre"), m("tenir"); S_ = Acteur(**SAMI).place(0, 0).joue("tremble").mine([(0, "retient"), (a, "effort"), (b - .2, "retient")]).regarde([(0, .8, .4), (.6, -.8, .4), (1.0, 0, 0)])
    R = random.Random(3); G = [(oeuf(.03, mat("#c4efff", .1, .25), (0, 0, 0), (1, .7, 1.4), S_.tete), R.uniform(-.38, .38), R.random()) for _ in range(9)]
    def libre(t):
        for o, x, ph in G: u = (t * 1.1 + ph) % 1; o.location = (x, -.4, .72 - .75 * u * u); o.scale = [min(1, u * 5)] * 2 + [1.4 * min(1, u * 5)]
    return Plan(S_, Avant(libre), Camera([(0, (.3, -3.6, 1.9), (0, 0, 1.75), 38), (p["duree"], (0, -2.15, 1.8), (0, 0, 1.78), 44)], secousse=[(a, .02, 9)], lineaire=True, flou=.5))
def s_je(p, m):
    rue(); S_ = Acteur(**SAMI).place(0, 0).joue("tremble").mine("retient").levres(p, "sami").regarde([(0, 0, 0), (.5, .7, .3), (1, 0, 0)])
    return Plan(S_, cam(p, ((0, -2.4, 1.85), (0, 0, 1.8)), ((0, -2.0, 1.85), (0, 0, 1.82)), 44, flou=.5))
def s_samigreg(p, m):
    rue(); S_ = Acteur(**dict(SAMI, telephone=T)).place(0, 0).joue([(0, "tremble"), (.03, "telephone")]).mine("neutre").levres(p, "greg"); C = Acteur(**COMMISSAIRE).place(1.35, 1.1, -28).joue([(0, "idle"), (.6, "montre")]).mine([(0, "suspect"), (.55, "fache")]); F = passants([(-1.6, 1.8, 20), (-2.9, 2.6, 22), (3.0, 2.8, -25)], 14)
    [f.mine([(0, "peur"), (.5, "choc")]).joue([(0, "idle"), (.5, "mains_tete")]) for f in F]
    return Plan(S_, C, F, Camera([(0, (0, -2.6, 1.8), (0, 0, 1.7), 40), (p["duree"], (0, -4.9, 2.2), (.1, .3, 1.7), 37)], flou=.6))
def cellule(nuit=False):
    ambiance("nuit" if nuit else "gris"); piece(6.4, 6, 5.2, mur=mat_damier("#8f97a8", "#828a9c", 1.0, True, "#5d6474"), sol_mat=mat_damier("#7c8494", "#747b8b", 1.2, True, "#565d6b"), fenetre=False) if False else None
    M = "#9aa3b5"; F = 2.9; boite((6.4, 12, .1), "#767e8f", (0, -3, -.05), r=0); boite((6.4, .2, 5.4), "#6a7284", (0, 3, 2.7), r=0); R = random.Random(2)
    for j in range(9):
        for i in range(7):
            x = -3.1 + i * 1.02 + .5 * (j % 2)
            if x < 3.3 and not (abs(x - 1.35) < .9 and 3.2 < j * .6 + .3 < 4.6): boite((.97, .12, .55), teinte(M, R.uniform(.82, 1.08)), (x, F, .3 + j * .6), r=.05)
    for sx in (-1, 1):
        boite((.2, 9, 5.4), "#6a7284", (sx * 3.3, -1.5, 2.7), r=0)
        for j in range(9):
            for i in range(5): boite((.12, .97, .55), teinte(M, R.uniform(.8, 1.05)), (sx * 3.18, 2.4 - i * 1.02 - .5 * (j % 2), .3 + j * .6), r=.05)
    boite((1.5, .1, 1.3), mat("#26357c" if nuit else "#bfe3ff", .5, .8 if nuit else 1.), (1.35, F + .02, 3.9), r=.02); [boite((.09, .12, 1.3), "#3a3f4c", (.8 + i * .28, F - .05, 3.9), r=.03) for i in range(5)]
    if nuit: oeuf(.24, mat("#fff3c0", .5, 3), (1.6, F - .02, 4.1), (1, .1, 1))
    boite((2.7, 1.2, .2), "#4a5160", (-1.7, 2.1, .75)); boite((2.6, 1.1, .22), "#d9dbe2", (-1.7, 2.1, .92), r=.09); boite((.6, .9, .2), "#ffffff", (-2.6, 2.1, 1.1), r=.09); [boite((.1, .1, .7), "#3a3f4c", (x, 1.6, .35), r=.02) for x in (-2.9, -.5)]
    for i in range(3): [boite((.035, .03, .3), "#4a5160", (-2.4 + i * .5 + k * .09, F - .08, 2.4), r=.01) for k in range(4)]; boite((.44, .03, .04), "#4a5160", (-2.27 + i * .5, F - .09, 2.4), (0, .5, 0), r=.01)
    fige()
def barreaux(y):
    for i in range(9): cone(.065, .065, 5.2, "#4a5160", (-2.8 + i * .7, y, 0), n=14)
    for z in (.5, 3.6): boite((6, .12, .14), "#4a5160", (0, y, z), r=.03)
def s_prison(p, m):
    cellule(); contre_jour(1.2); G = vide(); barreaux(-1.0); L = [o for o in bpy.context.scene.objects if o.parent is None and abs(o.location.y + 1.0) < .01 and o.type == "MESH"]
    S_ = Acteur(**PRISON).place(0, -.55, 0, .0).joue("barreaux").mine([(0, "triste")]).regarde([(0, 0, 0), (.7, .3, .5)]); lampe((0, -3.5, 4.4), 260, "#fff0d8")
    X = [(o, o.location.x) for o in L]
    def libre(t):
        k = 1 - K(t, 0, .22)
        for o, x in X: o.location.x = x + 7 * k
    return Plan(Avant(libre), S_, cam(p, ((.2, -5.2, 2.1), (0, -.6, 1.55)), ((0, -4.3, 1.9), (0, -.6, 1.55)), 37, secousse=[(.2, .1, .3)], flou=1.1))
class TelMural:
    def __init__(s, x, y, z):
        s.o = o = vide(loc=(x, y, z)); boite((.7, .2, 1.0), "#d8202c", parent=o, r=.09); cone(.22, .22, .08, "#ffffff", (0, -.1, -.14), (math.pi / 2, 0, 0), o); [oeuf(.03, "#d8202c", (.14 * math.cos(a), -.19, -.14 + .14 * math.sin(a)), (1, .5, 1), o) for a in (i * .7 for i in range(9))]
        s.c = c = vide(o, (0, -.2, .36)); boite((.86, .15, .15), "#a8141f", parent=c, r=.06); [boite((.22, .22, .24), "#a8141f", (sx * .36, -.02, -.08), parent=c, r=.08) for sx in (-1, 1)]; s.pris = 1e9
    def anim(s, t):
        k = 1 if (t % 1.25) < 1.0 and t < s.pris else 0; s.c.location = (0, -.2, .36 + k * .05 * abs(math.sin(t * 60))); s.c.rotation_euler.y = k * .12 * math.sin(t * 75); s.o.rotation_euler.y = k * .03 * math.sin(t * 70); s.c.scale = [0 if t >= s.pris else 1] * 3
def s_tel(p, m):
    cellule(True); contre_jour(1.4, "#8fa8ff"); lampe((-1.5, -2.2, 4.4), 230, "#ffd9a0"); Q = TelMural(.95, 2.72, 2.1); S_ = Acteur(**PRISON).place(-.95, 1.75, 0, .52).joue([(0, "assis")]).mine([(0, "triste"), (.9, "choc")]).tourne([(0, 0), (.95, 42)]).regarde([(0, 0, -.7), (.9, .8, .2)])
    return Plan(Q, S_, Camera([(0, (0, -7.5, 4), (-.3, 2, 1.7), 34), (p["duree"], (.1, -3.8, 2.3), (0, 2.2, 1.65), 36)], flou=.9))
def s_allo(p, m):
    cellule(True); contre_jour(1.4, "#8fa8ff"); lampe((-1.5, -2.2, 4.4), 230, "#ffd9a0"); Q = TelMural(1.05, 2.72, 2.0); Q.pris = 0
    S_ = Acteur(**dict(PRISON, telephone="#a8141f")).place(0, 1.6).joue("telephone").mine("gene").levres(p, "sami")
    return Plan(Q, S_, cam(p, ((.2, -2.6, 2.0), (0, 1.6, 1.65)), ((.05, -1.7, 1.9), (0, 1.6, 1.72)), 40, flou=.5))
def s_vrai(p, m):                              # même cadre que l'accroche, puis on découvre le jardin
    cachette(); a = p["parle"][0][2] + .25; G = Acteur(**GREG).place(0, -3).joue([(0, "telephone"), (a + .5, "salue")] if False else "telephone").mine([(0, "malin"), (a, "rire")]).levres(p, "greg")
    return Plan(G, Camera([(0, (.45, -7.0, 2.35), (.16, -3, 1.92), 40), (a, (.4, -6.7, 2.3), (.16, -3, 1.95), 41), (p["duree"], (0, -12.5, 7.2), (0, .5, 1.2), 34)], flou=.8))

# ---------------------------------------------------------------- déroulé
R_ = lambda i, t, **k: dict(id=i, texte=t, **k)
GR = lambda f="greg", **k: dict(id=f, texte="Allô ? Ouais, c'est Greg !", qui="greg", **k)
nom = lambda s, j, a=.1, **k: dict(type="nom", texte=s, sous=j, a=a, **k)
lieu = lambda s: (lambda p: [dict(type="etiquette", texte=s, a=0, pos=(540, 300))])
def _t(p, s): return next((q["a"] for q in p["mots"] if s.lower() in q["m"].lower()), 0)
v = lambda *a: (lambda p: [(0, "vibreur")])
pop = lambda p: [(.1, "pop")]
PLANS = [
    dict(nom="01_hook", scene=s_hook, avant=.0, apres=.12, repliques=[GR()]),
    dict(nom="02_ville", scene=s_ville, avant=.12, apres=.03, repliques=[R_("n1", "Dans cette ville, dès que quelqu'un te parle, tu dois répondre :")], sons=lambda p: [(0, "plongee")]),
    dict(nom="03_tous", scene=s_tous, avant=.06, apres=.12, repliques=[GR("greg_tous")], sons=v(), incrustations=lambda p: [dict(type="flash", a=0)]),
    dict(nom="04_boul", scene=s_boul, avant=.12, apres=.06, repliques=[R_("n2", "À la boulangerie.", pause=.12), R_("c1", "Bonjour, une baguette !", qui="client")], sons=lambda p: [(0, "whoosh")]),
    dict(nom="05_momo", scene=s_momo, avant=.05, apres=.1, repliques=[GR()], sons=v(), incrustations=lambda p: [nom("MOMO", "boulanger")]),
    dict(nom="06_tribunal", scene=s_tribunal, avant=.1, apres=.06, repliques=[R_("n3", "Au tribunal.", pause=.2), R_("p1", "Accusé, levez-vous !", qui="police")], sons=lambda p: [(0, "whoosh"), (_t(p, "Accusé") - .22, "marteau")]),
    dict(nom="07_leon", scene=s_leon, avant=.05, apres=.1, repliques=[GR()], sons=v(), incrustations=lambda p: [nom("LÉON", "voleur")]),
    dict(nom="08_bebe", scene=s_bebe, avant=.3, apres=.3, repliques=[GR("greg_bebe")], sons=lambda p: [(0, "whoosh"), (.22, "vibreur")], incrustations=lieu("À LA MATERNITÉ")),
    dict(nom="09_mariage", scene=s_mariage, avant=.3, apres=.3, repliques=[GR()], sons=lambda p: [(0, "ding"), (.22, "vibreur")], incrustations=lieu("À UN MARIAGE")),
    dict(nom="10_chien", scene=s_chien, avant=.3, apres=.3, repliques=[GR("greg_chien")], sons=lambda p: [(0, "whoosh"), (.22, "vibreur")], incrustations=lieu("MÊME LE CHIEN")),
    dict(nom="11_espace", scene=s_espace, avant=.3, apres=.25, repliques=[GR("greg_espace")], sons=lambda p: [(0, "whoosh"), (.22, "vibreur")], incrustations=lieu("MÊME DANS L'ESPACE")),
    dict(nom="12_cim", scene=s_cim, avant=.12, apres=.62, repliques=[R_("n4", "Même au cimetière.")], sons=lambda p: [(p["duree"] - .56, "toc")]),
    dict(nom="13_mort", scene=s_mort, avant=.12, apres=.12, repliques=[GR("greg_mort")], sons=lambda p: [(0, "boum")], incrustations=lambda p: [nom("TONTON GÉRARD", "le mort")]),
    dict(nom="14_resultat", scene=s_resultat, repliques=[R_("n5", "Résultat : tout le monde s'appelle Greg.")], sons=pop),
    dict(nom="15_facteur", scene=s_facteur, repliques=[R_("n6a", "Le facteur a démissionné.")], apres=.15, sons=lambda p: [(.6, "whoosh")]),
    dict(nom="16_ecole", scene=s_ecole, repliques=[R_("n6b", "Et à l'école, l'appel dure deux secondes.")], apres=.05),
    dict(nom="17_eleves", scene=s_eleves, avant=.05, apres=.15, repliques=[GR("greg_eleves")], sons=v()),
    dict(nom="18_police", scene=s_police, repliques=[R_("n7", "Mais un jour, la police arrive en ville.")], apres=.15, sons=lambda p: [(0, "sirene"), (.75, "boum")]),
    dict(nom="19_cherche", scene=s_cherche, y_st=300, repliques=[R_("p2a", "On cherche un certain Greg.", qui="police")], incrustations=lambda p: [nom("M. BOULON", "commissaire")], sons=pop),
    dict(nom="20_nains", scene=s_nains, repliques=[R_("p2b", "Il a volé tous les nains de jardin du pays.", qui="police")], apres=.2, sons=lambda p: [(.3 + i * (p["duree"] - .75) / 5, "pop") for i in range(5)]),
    dict(nom="21_silence", scene=s_silence, avant=.4, apres=.65, repliques=[R_("n8", "Silence total.")], sons=lambda p: [(0, "criquets")]),
    dict(nom="22_badges", scene=s_badges, repliques=[R_("n9", "Pour la première fois, plus personne ne s'appelle Greg.")], sons=lambda p: [(.25 + .27 * i, "pop") for i in range(5)]),
    dict(nom="23_approche", scene=s_approche, repliques=[R_("n10", "Alors le policier s'approche de Sami, douze ans.")], incrustations=lambda p: [nom("SAMI", "12 ans", a=_t(p, "Sami"))]),
    dict(nom="24_toi", scene=s_toi, repliques=[R_("p3", "Et toi, petit… tu t'appelles comment ?", qui="police")], apres=.12),
    dict(nom="25_transpire", scene=s_transpire, repliques=[R_("n11", "Sami transpire. Il serre les dents. Il va tenir.")], apres=.35, sons=lambda p: [(0, "coeur")]),
    dict(nom="26_je", scene=s_je, repliques=[R_("s1", "Je… je m'appelle…", qui="sami")], apres=.3),
    dict(nom="27_samigreg", scene=s_samigreg, avant=.05, apres=.45, repliques=[GR("greg_sami")], sons=lambda p: [(0, "boum")], incrustations=lambda p: [dict(type="flash", a=0)]),
    dict(nom="28_prison", scene=s_prison, avant=.22, apres=.2, repliques=[R_("n12", "Sami a pris trente ans de prison.")], sons=lambda p: [(.14, "grille"), (_t(p, "trente"), "tampon")], incrustations=lambda p: [dict(type="tampon", texte="30 ANS", a=_t(p, "trente"), pos=(540, 330))]),
    dict(nom="29_tel", scene=s_tel, repliques=[R_("n13", "Et le soir, dans sa cellule, le téléphone sonne.")], apres=.95, sons=lambda p: [(.35, "sonnerie"), (p["duree"] - 1.12, "sonnerie")]),
    dict(nom="30_allo", scene=s_allo, repliques=[R_("s2", "Allô ? C'est qui ?", qui="sami")], apres=.3),
    dict(nom="31_vrai", scene=s_vrai, avant=.05, apres=2.5, repliques=[GR()], sons=lambda p: [(p["parle"][0][2] + .25, "ding")], incrustations=lambda p: [nom("GREG", "le vrai", a=p["parle"][0][2] + .1)]),
]
STYLE_SOUS_TITRES = "simple"        # un mot blanc à la fois
SANS_SOUS_TITRE = ("allô",)        # dit à l'oral, jamais écrit
FOND = [("02_ville", "02_ville", "malice"), ("04_boul", "11_espace", "malice"), ("14_resultat", "17_eleves", "malice"), ("18_police", "20_nains", "mystere"), ("22_badges", "24_toi", "mystere"), ("29_tel", "30_allo", "mystere"), ("31_vrai", "31_vrai", "triomphe")]
