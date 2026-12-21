"""Démo originale : le village où il est interdit d'éternuer."""
import math
from blocky import *
FPS = 24

def village(mood="jour"):
    ambiance(mood); sol(); montagnes(); place_ronde(11, paves(), (0, 3, 0))
    place_ronde(200, "#5cc21f", (0, 0, -.06))
    maison(-9.5, 12, 22, mur="#f2c14e", toit="#d2452e", volets="#1f6fd6", enseigne="BOULANGERIE", col_enseigne="#b5342a", store="#d8342c")
    maison(-3.6, 16, 5, mur="#f7a6b8", toit="#8a3fc4", volets="#ffffff", porte="#c4392b")
    maison(3.6, 16, -5, l=6, h=5, mur="#fbf1dc", toit="#1f4fb8", volets=None, enseigne="MAIRIE", porte="#1f3fae")
    maison(10, 12, -22, mur="#35b5ac", toit="#1d5f86", volets="#f2c14e", enseigne="PHARMACIE", col_enseigne="#138a4a")
    maison(-14, 5, 60, mur="#f07a1c", toit="#a8321f", volets="#fff3d8"); maison(14.5, 5, -60, mur="#b58ae0", toit="#5a2a94", volets="#fff3d8")
    for x, y, c in ((-7, 18, "#3fae2a"), (7.6, 18, "#e97aa6"), (-12, 0, "#e97aa6"), (12, -1, "#3fae2a")): arbre(x, y, 1, c)
    for x in (-6, 6): lampadaire(x, 8.5)
    fanions((-7, 9.5, 5), (0, 11, 5.2)); fanions((0, 11, 5.2), (7, 9.5, 5))

NINA = dict(haut="#f2b81c", bas="#2356c9", cheveux="couettes", col_cheveux="#6b3416", joues=True, ph=.2)
MAIRE = dict(peau=PEAUX[1], haut="#20294d", bas="#20294d", chaussures="#111114", cheveux="court", col_cheveux="#9a9aa2", echarpe=True, lunettes="rondes", ph=.9)
def s_village(p, m):
    village(); panneau(0, 5.4, [("INTERDIT", .95, "#d8202c"), ("D'ÉTERNUER", .8, "#1c1c22")], l=5, h=2.3, z=1.5)
    F = foule([(-3.6, 2, 15), (-5, 4, 35), (3.6, 2.2, -15), (5.2, 4.2, -35), (-2.2, .2, 160), (2.4, -.2, 200), (-6.6, 1, 60), (6.6, .6, -70)], graine=4)
    for i, f in enumerate(F): f.joue("marche" if i > 5 else "idle").mine("neutre")
    F[6].bouge([(0, -8, -.5, 100), (p["duree"], -3.6, -1.6, 100)]); F[7].bouge([(0, 8, 1, -95), (p["duree"], 4, .4, -95)])
    return Plan(F, Camera([(0, (0, -15, 13), (0, 5, 1.5), 34), (p["duree"], (0, -8.2, 3.6), (0, 5, 2.5), 34)]))

def s_maire(p, m):
    village(); estrade(0, 5); pupitre(0, 4.6, .7)
    M = Perso(**MAIRE).place(0, 5.6, 0, .7).joue([(0, "bras_croises"), (m("retient"), "tremble")]).mine([(0, "neutre"), (m("retient"), "effort")])
    F = foule([(-1.9, 1.2, 172), (0, .4, 180), (1.9, 1.2, 188)], graine=8)
    return Plan(M, F, Camera([(0, (1.6, -2.6, 3.6), (0, 5.4, 2.5), 40), (p["duree"], (.6, .6, 3.2), (0, 5.4, 2.75), 40)]))

def s_nina(p, m):
    village(); t = m("quelque"); d = p["duree"]
    N = Perso(**NINA).place(0, 0).joue([(0, "idle"), (t, "tremble"), (d - .45, "inspire")]).mine([(0, "sourire"), (t, "retient")])
    F = foule([(-2.6, 3.5, 10), (2.7, 3.8, -12), (-4.6, 5, 20), (4.8, 5.4, -20)], graine=2)
    for f in F: f.joue([(0, "idle")]).mine([(0, "sourire"), (t + .35, "choc")])
    return Plan(N, F, Camera([(0, (.7, -6.2, 2.2), (0, 0, 1.75), 42), (d, (-.2, -3.9, 2.1), (0, 0, 1.95), 42)]))

def s_atchoum(p, m):
    village(); t = m("tchoum") ; d = p["duree"]
    N = Perso(**NINA).place(0, 0).joue([(0, "inspire"), (t, "eternue")]).mine([(0, "retient"), (t, "effort")])
    F = foule([(-1.7, 2.6, 10), (1.8, 2.7, -12), (-3.3, 3.8, 20), (3.4, 4, -20), (0, 4.6, 0)], graine=2)
    for i, f in enumerate(F): f.joue([(0, "idle"), (t + .12, "tombe" if i in (0, 3) else "mains_tete")]).mine("choc")
    G = Particules((0, -.7, 2.1), t, 70, ["#a7f0ff", "#ffffff", "#7fe08a", "#ffe21a"], (.12, .12, .12), 9, (0, -.7, .25), .75)
    return Plan(N, F, G, Camera([(0, (1.4, -5.4, 1.5), (0, .6, 1.8), 34), (d, (1.9, -6.6, 1.7), (0, .8, 1.8), 34)], [(t, .28, .6)]))

def s_silence(p, m):
    village("couchant"); d = p["duree"]
    M = Perso(**MAIRE).place(0, 4.2, 0).joue("idle").mine([(0, "choc"), (m("liberté") or 1.6, "retient")])
    F = foule([(-1.5, 3.4, 8), (1.5, 3.4, -8), (-2.7, 4.6, 14), (2.7, 4.6, -14), (-.9, 5.6, 0), (.9, 5.6, 0)], graine=6)
    for f in F: f.joue("idle").mine("choc")
    return Plan(M, F, Camera([(0, (0, -3.4, 2.5), (0, 4, 1.9), 40), (d, (0, -.4, 2.3), (0, 4, 2.15), 40)]))

R = lambda i, t, **k: dict(id=i, texte=t, **k)
PLANS = [
    dict(nom="1_village", scene=s_village, repliques=[R("l1", "Dans ce village, il est interdit d'éternuer.")], sons=lambda p: [(0, "whoosh")]),
    dict(nom="2_maire", scene=s_maire, repliques=[R("l2", "Même le maire se retient, depuis douze ans.")],
         incrustations=lambda p: [dict(type="nom", texte="LE MAIRE", a=.25)], sons=lambda p: [(.25, "pop")]),
    dict(nom="3_nina", scene=s_nina, repliques=[R("l3", "Mais ce matin, Nina sent quelque chose.")], apres=.45,
         incrustations=lambda p: [dict(type="nom", texte="NINA", a=.9)], sons=lambda p: [(.9, "pop")]),
    dict(nom="4_atchoum", scene=s_atchoum, repliques=[R("l4", "Aaatchoum !", voix="femme", qui="nina")], avant=.15, min=1.7,
         incrustations=lambda p: [dict(type="flash", a=p["mots"][0]["a"]), dict(type="titre", texte="ATCHOUM !", a=p["mots"][0]["a"], taille=190, couleur="#ff7a1a", rot=5)],
         sons=lambda p: [(p["mots"][0]["a"], "boum")]),
    dict(nom="5_silence", scene=s_silence, repliques=[R("l5", "Silence total.")], avant=.35, apres=.7, sons=lambda p: [(0, "criquets")]),
]
