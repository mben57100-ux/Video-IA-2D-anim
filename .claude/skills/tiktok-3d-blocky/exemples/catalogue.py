"""Planche de contrôle : toutes les poses, visages, coiffures, plus nuit et intérieur."""
from blocky import *
from atchoum import village, NINA, MAIRE
FPS = 24; Y_SOUS_TITRES = 1800
POSES = ["idle", "marche", "court", "saute", "acclame", "salue", "montre", "parle", "bras_croises", "mains_tete", "danse", "squat_danse", "six_sept", "assis", "tremble", "inspire", "eternue", "tombe"]
MINES = ["neutre", "sourire", "parle", "clin", "rire", "fache", "triste", "choc", "dort", "malin", "effort", "retient"]
CHEV = ["court", "long", "chignon", "couettes", "afro", "piquant", "chauve"]; CHAP = [None, None, "casquette", "bonnet", "chapeau", "couronne", "casque", "toque"]
def s_poses(p, m):
    ambiance("jour"); sol(); L = []
    for i, n in enumerate(POSES):
        x, y = (i % 4 - 1.5) * 2.5, (i // 4) * 4.5
        L.append(Perso(peau=PEAUX[i % 5], haut=HAUTS[i % 9], cheveux=CHEV[i % 7], col_cheveux=["#2b1a10", "#d9a53a", "#a33d1c"][i % 3], chapeau=CHAP[i % 8],
                       robe=i % 7 == 5, lunettes=[None, "rondes", "noires"][i % 3], cravate="#c4242c" if i % 4 == 1 else None).place(x, y, 0 if n not in ("marche", "court", "assis", "squat_danse") else 35).joue(n).mine(MINES[i % 12]))
    return Plan(L, Camera([(0, (0, -17, 17), (0, 7, 0), 42)]))
def s_nuit(p, m):
    village("nuit"); lampadaire(-2.4, 2, True); lampe((-2.4, 1.6, 3.6), 260); maison(3, 7, -8, allume=True, enseigne="CHEZ TONTON")
    return Plan(Perso(**NINA).place(.8, 0, -10).joue("marche"), Camera([(0, (0, -7, 2.4), (0, 0, 2.2), 36)]))
def s_interieur(p, m):
    ambiance("interieur"); piece(); canape(.6, 2.4); table(1.8, -.6, 2, 1.1); lampe((0, 0, 5), 260)
    return Plan(Perso(**MAIRE).place(.1, 1.5, 0, .1).joue("assis").mine("triste"), Perso(cheveux="afro", peau=PEAUX[3], haut="#18a058").place(-1.7, .3, 25).joue("bras_croises").mine("malin"),
                Camera([(0, (-.3, -7.5, 2.9), (-.2, 1, 1.9), 36)]))
PLANS = [dict(nom=n, scene=f, min=1) for n, f in (("poses", s_poses), ("nuit", s_nuit), ("interieur", s_interieur))]
