"""Personnages v2 : tête ronde, yeux en relief qui bougent, nez, oreilles, mains, coiffures en mèches, vêtements détaillés.

a = Acteur(tenue="pull", cheveux="meches", ...).place(x, y, rot).joue(...).mine(...)      # mêmes méthodes que Perso
a.regarde([(t, dx, dy), ...])   regard, de -1 à 1        a.tourne([(t, degrés), ...])   tête
a.levres(p, "qui")              bouche calée sur la voix de « qui » dans le plan p (voir voix.py, clé amp)
"""
import math, random, os
import bpy
from PIL import Image, ImageDraw, ImageFilter
import blocky as B
from blocky import Perso, soude, vide, boite, cone, boule, mat, rgb, _obj, _sm, PEAUX, HAUTS

def teinte(c, q): return "#%02x%02x%02x" % tuple(int(255 * min(1, max(0, v * q)) ** (1 / 2.2)) for v in rgb(c)[:3])
def anneau(R, e, m, loc, rot=(0, 0, 0), parent=None, n=28, k=8):
    key = ("a", R, e)
    if key not in B._mesh:
        V = [((R + e * math.cos(b)) * math.cos(a), (R + e * math.cos(b)) * math.sin(a), e * math.sin(b)) for a in (2 * math.pi * i / n for i in range(n)) for b in (2 * math.pi * j / k for j in range(k))]
        me = bpy.data.meshes.new("a"); me.from_pydata(V, [], [(i * k + j, (i + 1) % n * k + j, (i + 1) % n * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)])
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); B._mesh[key] = me
    return _obj(B._mesh[key], m, parent, loc, rot)
def oeuf(r, m, loc, ech, parent=None, rot=(0, 0, 0)):
    k = ("o", r)
    if k not in B._mesh:
        import bmesh
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r)
        for f in bm.faces: f.smooth = True
        me = bpy.data.meshes.new("o"); bm.to_mesh(me); bm.free(); B._mesh[k] = me
    o = _obj(B._mesh[k], m, parent, loc, rot); o.scale = ech; return o

# ------------------------------------------------------------------ bouche et joues (image transparente posée sur le visage)
def _bas(bouche, yeux=None, joues=False, sueur=False):
    k = ("v2", bouche, yeux, joues, sueur)
    if k in B._face: return B._face[k]
    Z = 2; S = 512 * Z; im = Image.new("RGBA", (S, S), (60, 25, 20, 0)); d = ImageDraw.Draw(im); q = lambda *v: tuple(x * Z for x in v)
    N, F, W, L = (52, 26, 22, 255), (110, 24, 34, 255), (255, 255, 255, 255), (240, 112, 122, 255); cx, y = 256, 372
    if joues:
        g = Image.new("L", (S, S), 0); e = ImageDraw.Draw(g)
        for x in (84, 428): e.ellipse(q(x - 44, 296, x + 44, 356), fill=150)
        im.paste((236, 84, 84, 255), (0, 0), g.filter(ImageFilter.GaussianBlur(9 * Z)))
    def ouverte(w, h, dents=.26, langue=.55, haut=0.):
        g = Image.new("L", (S, S), 0); e = ImageDraw.Draw(g)
        if haut: e.chord(q(cx - w, y - h, cx + w, y + h), 0, 180, fill=255)       # bouche en D : sourire ouvert
        else: e.rounded_rectangle(q(cx - w, y - h * .5, cx + w, y + h * .5), min(w, h * .5) * Z, fill=255)
        c = Image.new("RGBA", (S, S), F); e = ImageDraw.Draw(c); a = y if haut else y - h * .5
        if langue: e.ellipse(q(cx - w * .62, a + h * (1 - langue) - 4, cx + w * .62, a + h * 1.5), fill=L)
        if dents: e.rectangle(q(0, a - 4, 512, a + h * dents), fill=W)
        im.paste(N, (0, 0), g.filter(ImageFilter.MaxFilter(7 * Z + 1 if Z % 2 == 0 else 15))); im.paste(c, (0, 0), g)
    ar = lambda x0, y0, x1, y1, a, b, w=12: (d.arc(q(x0, y0, x1, y1), a, b, fill=N, width=w * Z))
    if bouche == "sourire": ar(196, 300, 316, 396, 22, 158)
    elif bouche == "plat": d.rounded_rectangle(q(214, 366, 298, 378), 6 * Z, fill=N)
    elif bouche == "coin": ar(206, 300, 340, 392, 20, 125)
    elif bouche == "triste": ar(204, 362, 308, 440, 202, 338)
    elif bouche == "petit": ouverte(34, 24, .4, 0)
    elif bouche == "moyen": ouverte(46, 48)
    elif bouche == "grand": ouverte(54, 82)
    elif bouche == "o": ouverte(27, 52, 0, .4)
    elif bouche == "rire": y -= 22; ouverte(86, 92, .3, .5, 1.)
    elif bouche == "cri": y -= 6; ouverte(48, 104, .18, .4)
    elif bouche == "dents":
        d.rounded_rectangle(q(184, 346, 328, 404), 18 * Z, fill=W, outline=N, width=9 * Z); d.line(q(188, 375, 324, 375), fill=N, width=5 * Z)
        for x in (220, 256, 292): d.line(q(x, 350, x, 400), fill=N, width=5 * Z)
    elif bouche == "vague": d.line([q(x, 372 + (-1) ** i * 9) for i, x in enumerate(range(196, 326, 20))], fill=N, width=11 * Z, joint="curve")
    if yeux:
        for x, sg in ((146, 1), (366, -1)):
            if yeux == "content": ar(x - 48, 184, x + 48, 280, 200, 340, 15)
            elif yeux == "dort": ar(x - 48, 160, x + 48, 250, 20, 160, 14)
            elif yeux == "serre": d.line([q(x - 40 * sg, 180), q(x + 32 * sg, 218), q(x - 40 * sg, 256)], fill=N, width=16 * Z, joint="curve")
    if sueur:
        for x, yy, r in ((452, 120, 26), (52, 190, 20)): d.polygon([q(x, yy - r * 1.9), q(x - r * .93, yy - r * .35), q(x + r * .93, yy - r * .35)], fill=(130, 212, 255, 255)); d.ellipse(q(x - r, yy - r, x + r, yy + r), fill=(130, 212, 255, 255)); d.ellipse(q(x - r * .5, yy - r * .3, x - r * .1, yy + r * .2), fill=W)
    f = os.path.join(B.TMP, "v2_%d.png" % len(B._face)); im.save(f)
    m = bpy.data.materials.new("visage_v2"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = .55
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f); nt.links.new(t.outputs["Color"], b.inputs["Base Color"]); nt.links.new(t.outputs["Alpha"], b.inputs["Alpha"]); B._face[k] = m; return m

# bouche, ouverture des yeux (0 = dessinés), taille de pupille, sourcils (hauteur, angle : + fâché / - inquiet), yeux dessinés, joues, sueur
MINES = {
    "neutre": ("plat", 1, 1, 0, 0), "sourire": ("sourire", 1, 1.05, .01, -4), "rire": ("rire", 0, 1, .05, -8, "content", True), "clin": ("sourire", 1, 1, 0, 0),
    "fache": ("triste", .78, .9, -.055, 24), "triste": ("triste", .92, 1.1, .015, -22), "choc": ("cri", 1.28, .62, .1, -12), "dort": ("plat", 0, 1, .02, 0, "dort"),
    "malin": ("coin", .6, 1, -.03, 12), "effort": ("dents", 0, 1, -.04, 20, "serre", True, True), "retient": ("vague", 1.12, .7, .05, -20, None, True, True),
    "peur": ("dents", 1.2, .6, .08, -18, None, False, True), "suspect": ("plat", .5, .85, -.045, 6), "gene": ("vague", 1, .95, .05, -16, None, True), "fier": ("sourire", .72, 1, .05, 0, None, True)}

class Acteur(Perso):
    def __init__(s, peau=PEAUX[0], haut="#e23b34", bas="#2b3f73", chaussures="#f6f3ee", cheveux="meches", col_cheveux="#4a2a18", tenue="tshirt", col2="#ffffff",
                 manches="longues", chapeau=None, col_chapeau="#2356c9", lunettes=None, moustache=False, barbe=False, yeux="#5b3a22", joues=False, robe=False, cils=False,
                 badge=None, sac=None, telephone=None, echelle=1., corpulence=1., ph=None):
        s.ph = random.random() * 3 if ph is None else ph; s.cj = joues; L = corpulence
        s.root = vide(); s.ech = echelle; s.root.scale = [echelle] * 3; s.hanche = vide(s.root); s.buste = vide(s.hanche); P = s.buste; f = -.25 * L; lw = .82 * L
        fonce = teinte(haut, .62); boite((lw, .5 * L, .9), haut, (0, 0, .47), parent=P, r=.14)
        boite((lw * .97, .49 * L, .14), bas, (0, 0, .05), parent=P, r=.05)
        # ---- tenue
        B2 = lambda *a, **k: boite(*a, parent=P, **k)
        if tenue in ("tshirt", "rayures", "hawai"):
            anneau(.2, .045, fonce, (0, -.01, .91), parent=P); B2((lw * 1.01, .51 * L, .06), fonce, (0, 0, .14), r=.025)
            if tenue == "rayures":
                for z in (.27, .45, .63, .8): B2((lw * 1.008, .505 * L, .085), col2, (0, 0, z), r=.03 if z < .7 else .04)
            if tenue == "hawai":
                R = random.Random(4)
                for i in range(9):
                    x, z = -.3 * L + .15 * L * (i % 5), .3 + .24 * (i // 5) + R.uniform(-.05, .1); c = ("#ffffff", "#ffd21a", "#ff6fa0")[i % 3]
                    for a in range(5): oeuf(.034, c, (x + .036 * math.cos(a * 1.257), f - .003, z + .036 * math.sin(a * 1.257)), (1, .4, 1), P)
                    oeuf(.02, "#f07a1c", (x, f - .012, z), (1, .6, 1), P)
        elif tenue == "pull":
            B2((.74 * L, .2, .26), haut, (0, .2, .93), (.35, 0, 0), r=.09); anneau(.24, .075, haut, (0, .0, .92), (.18, 0, 0), P)
            B2((.46, .07, .25), fonce, (0, f + .005, .3), r=.03); B2((.42, .08, .21), haut, (0, f - .005, .31), r=.03)
            for x in (-.09, .09): B2((.03, .03, .22), "#ffffff", (x, f - .02, .73), r=.012); oeuf(.024, "#ffffff", (x, f - .02, .61), (1, 1, 1.2), P)
            B2((lw * 1.015, .515 * L, .09), fonce, (0, 0, .14), r=.035)
        elif tenue == "costume":
            B2((.26, .06, .52), "#ffffff", (0, f + .008, .68), r=.02)
            for sx in (-1, 1): B2((.13, .07, .56), fonce, (sx * .15, f - .008, .68), (0, sx * .26, 0), r=.025); B2((.13, .06, .11), "#ffffff", (sx * .08, f - .012, .9), (0, sx * .6, 0), r=.02)
            B2((.1, .06, .09), col2, (0, f - .03, .855), r=.025); B2((.12, .05, .4), col2, (0, f - .025, .62), r=.02)
            for z in (.36, .24): oeuf(.026, "#d9b24a", (.05, f - .012, z), (1, .6, 1), P)
            B2((.13, .04, .05), "#ffffff", (.26 * L, f - .012, .68), r=.012)
        elif tenue == "uniforme":
            for sx in (-1, 1): B2((.16, .06, .12), fonce, (sx * .11, f - .012, .88), (0, sx * .5, 0), r=.02); B2((.2, .05, .18), fonce, (sx * .22 * L, f - .006, .64), r=.025); B2((.24, .3, .06), "#e0b23a", (sx * .3 * L, 0, .92), r=.02)
            B2((.1, .06, .09), "#15151b", (0, f - .025, .86), r=.02); B2((.11, .05, .42), "#15151b", (0, f - .02, .63), r=.02)
            B2((lw * 1.03, .53 * L, .1), "#15151b", (0, 0, .13), r=.03); B2((.15, .06, .12), "#e0b23a", (0, f - .02, .13), r=.025)
            cone(.075, .075, .03, "#f0c23c", (.22 * L, f - .03, .68), (math.pi / 2, 0, 0), P, 6)
        elif tenue == "tablier":
            B2((.6 * L, .06, .74), col2, (0, f - .008, .38), r=.03); B2((.36, .07, .2), teinte(col2, .75), (0, f - .02, .3), r=.03)
            for sx in (-1, 1): B2((.07, .06, .3), col2, (sx * .2, f - .004, .84), (0, -sx * .12, 0), r=.02)
        elif tenue == "chemise":
            B2((.09, .05, .78), teinte(haut, .85), (0, f - .004, .5), r=.02)
            for sx in (-1, 1): B2((.18, .07, .11), haut, (sx * .1, f - .015, .9), (0, sx * .5, 0), r=.03)
            for z in (.28, .43, .58, .73): oeuf(.024, col2, (0, f - .03, z), (1, .6, 1), P)
            B2((.18, .05, .17), teinte(haut, .85), (.2 * L, f - .003, .64), r=.02)
        elif tenue == "salopette":
            B2((.56 * L, .06, .5), bas, (0, f - .008, .36), r=.03); B2((.26, .05, .16), teinte(bas, .7), (0, f - .025, .44), r=.02)
            for sx in (-1, 1): B2((.1, .06, .42), bas, (sx * .2, f - .006, .76), r=.02); oeuf(.04, "#f0c23c", (sx * .2, f - .04, .58), (1, .5, 1), P)
        elif tenue == "juge":
            B2((lw * .3, .07, .94), "#c4182c", (0, f - .004, .48), r=.03)
            for sx in (-1, 1): B2((.11, .07, .34), "#ffffff", (sx * .065, f - .03, .76), (0, -sx * .08, 0), r=.02)
        elif tenue == "rayures_prison":
            for z in (.2, .4, .6, .8): B2((lw * 1.01, .51 * L, .1), col2, (0, 0, z), r=.04)
            B2((.3, .05, .15), "#ffffff", (.12, f - .01, .62), r=.015); B.texte("6767", .13, "#17171c", (.12, f - .045, .62), parent=P)
        elif tenue == "echarpe":
            for i, c in enumerate(("#1f3fae", "#ffffff", "#d8202c")): B2((.085, .55 * L, 1.0), c, (-.085 + i * .085, 0, .49), (0, math.radians(36), 0), r=.015)
        if badge: B2((.44, .05, .24), "#ffffff", (-.12 * L, f - .035, .68), (0, .06, 0), r=.03); B2((.44, .055, .08), "#d8202c", (-.12 * L, f - .036, .76), (0, .06, 0), r=.02); B.texte(badge, .13, "#17171c", (-.12 * L, f - .067, .655), (math.pi / 2, .06, 0), P, largeur=.38)
        if sac:
            B2((.62, .3, .66), sac, (0, .38 * L, .5), r=.12); B2((.44, .1, .28), teinte(sac, .7), (0, .56 * L, .36), r=.05)
            for sx in (-1, 1): B2((.1, .54 * L, .6), teinte(sac, .8), (sx * .27, 0, .66), r=.04)
        # ---- tête
        cone(.17, .16, .16, teinte(peau, .8), (0, 0, .86), parent=P, n=20); s.tete = vide(P, (0, 0, .95)); H = s.tete; B3 = lambda *a, **k: boite(*a, parent=H, **k)
        B3((.88, .76, .78), peau, (0, 0, .39), r=.19); oeuf(.075, teinte(peau, .86), (0, -.4, .335), (1.05, .8, .85), H)
        for sx in (-1, 1): oeuf(.12, peau, (sx * .445, .0, .38), (.5, .85, 1.1), H); oeuf(.07, teinte(peau, .72), (sx * .485, -.03, .38), (.4, .8, 1.1), H)
        me = bpy.data.meshes.new("plan"); h = .33; me.from_pydata([(-h, 0, -h), (h, 0, -h), (h, 0, h), (-h, 0, h)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
        for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = c
        s.face = _obj(me, _bas("sourire"), H, (0, -.386, .39), (0, 0, 0)); s.face.visible_shadow = False
        s.yeux, s.iris, s.sourcils = [], [], []
        for sx in (-1, 1):
            e = vide(H, (sx * .148, -.372, .455)); n = oeuf(.127, "#2a1712", (0, .012, 0), (1, .36, 1.16), e); oeuf(.115, mat("#ffffff", .25, .12), (0, 0, 0), (1, .42, 1.16), e)
            if cils:
                for a in (-1, 0, 1): boite((.022, .03, .075), "#2a1712", (sx * .07 + a * .035, -.02, .135 - abs(a - sx * .3) * .012), (0, sx * .3 + a * .3, 0), e, .008)
            soude(e); i = vide(e); oeuf(.068, yeux, (0, -.026, 0), (1, .45, 1.05), i); oeuf(.043, "#120c0b", (0, -.041, 0), (1, .5, 1.05), i); oeuf(.02, mat("#ffffff", .2, 1.5), (-.022, -.06, .03), (1, .5, 1), i); soude(i)
            b = boite((.215, .06, .062), teinte(col_cheveux, .8) if cheveux != "chauve" or moustache else "#6a5a50", parent=vide(H, (sx * .152, -.395, .655)), r=.026).parent; s.yeux.append(e); s.iris.append(i); s.sourcils.append((b, sx))
        s.y_bouche = -.386
        if barbe:
            B3((.9, .5, .3), col_cheveux, (0, -.13, .1), r=.13); B3((.3, .1, .16), col_cheveux, (0, -.4, .0), r=.06)
            for sx in (-1, 1): B3((.1, .3, .4), col_cheveux, (sx * .415, -.03, .3), r=.04)
            s.y_bouche = -.394; s.face.location.y = s.y_bouche
        if moustache:
            for sx in (-1, 1): B3((.2, .1, .1), col_cheveux, (sx * .095, -.425, .245), (0, sx * .28, 0), r=.045); oeuf(.045, col_cheveux, (sx * .2, -.42, .225), (1.1, .8, .8), H)
        s._coiffure(cheveux, col_cheveux, H, chapeau); s._couvre(chapeau, col_chapeau, H)
        if lunettes == "rondes":
            for sx in (-1, 1): anneau(.155, .017, "#2a1c18", (sx * .16, -.45, .45), (math.pi / 2, 0, 0), H); B3((.02, .42, .03), "#2a1c18", (sx * .425, -.25, .47), r=.008)
            B3((.07, .03, .03), "#2a1c18", (0, -.455, .47), r=.01)
        elif lunettes in ("soleil", "noires"):
            for sx in (-1, 1): B3((.33, .07, .2), mat("#101014", .12), (sx * .175, -.455, .45), r=.06); B3((.03, .42, .04), "#101014", (sx * .43, -.25, .49), r=.01)
            B3((.1, .05, .05), "#101014", (0, -.455, .5), r=.02)
        elif lunettes == "masque": B3((.9, .1, .26), "#121216", (0, -.36, .46), r=.05)
        # ---- bras
        s.bras = []; court = manches == "courtes"
        for i, sg in enumerate((-1, 1)):
            e = vide(P, (sg * (lw / 2 + .15), 0, .8)); boite((.29, .33, .5), haut, (0, 0, -.16), parent=e, r=.12)
            if tenue == "rayures": boite((.297, .337, .08), col2, (0, 0, -.2), parent=e, r=.03)
            if court: boite((.31, .35, .07), fonce, (0, 0, -.37), parent=e, r=.03)
            c = vide(e, (0, 0, -.42)); a = peau if court else haut; boite((.27, .31, .36), a, (0, 0, -.11), parent=c, r=.11)
            if tenue == "rayures_prison": boite((.297, .337, .09), col2, (0, 0, -.2), parent=e, r=.03); boite((.277, .317, .08), col2, (0, 0, -.08), parent=c, r=.03)
            if not court: boite((.295, .335, .075), "#ffffff" if tenue == "costume" else fonce, (0, 0, -.27), parent=c, r=.03)
            boite((.26, .28, .22), peau, (0, -.01, -.4), parent=c, r=.09); boite((.1, .12, .17), peau, (-sg * .13, -.09, -.37), (0, sg * .35, 0), c, .045)
            for y in (-.045, .045): boite((.268, .012, .1), teinte(peau, .72), (0, y, -.465), parent=c, r=.004)
            if telephone and i == 1: tel(c, telephone)
            soude(e); soude(c); s.bras.append((e, c, sg))
        # ---- jambes
        s.jambes = []; semelle = "#ffffff" if chaussures != "#f6f3ee" else "#d9d2c6"
        for sg in (-1, 1):
            e = vide(s.hanche, (sg * .205 * L, 0, 0)); boite((.37 * L, .42, .52), bas, (0, 0, -.2), parent=e, r=.11); g = vide(e, (0, 0, -.42))
            boite((.35 * L, .39, .4), bas, (0, 0, -.13), parent=g, r=.1); boite((.375 * L, .41, .08), teinte(bas, .7), (0, 0, -.27), parent=g, r=.03)
            if tenue == "rayures_prison": boite((.377 * L, .427, .1), col2, (0, 0, -.2), parent=e, r=.03); boite((.357 * L, .397, .09), col2, (0, 0, -.1), parent=g, r=.03)
            boite((.36, .54, .17), chaussures, (0, -.07, -.355), parent=g, r=.075); boite((.375, .56, .06), semelle, (0, -.07, -.43), parent=g, r=.025)
            for y in (-.13, -.2): boite((.2, .035, .025), semelle, (0, y, -.272), parent=g, r=.01)
            soude(e); soude(g); s.jambes.append((e, g, sg))
        if robe: cone(.62 * L, .4 * L, .78, haut, (0, 0, -.7), parent=s.hanche, n=28); anneau(.61 * L, .035, fonce, (0, 0, -.69), parent=s.hanche); soude(s.hanche)
        soude(P); soude(H); s.actions = [(0, "idle")]; s.mines = [(0, "sourire")]; s.traj = None; s.parle_quand = []; s.regards = []; s.tetes = []; s.amp = None; s.place(0, 0)

    def _coiffure(s, st, c, H, chap):
        if st == "chauve": return
        c2 = teinte(c, 1.55); R = random.Random(3); b = lambda d, l, r=(0, 0, 0), q=c, a=.08: boite(d, q, l, r, H, a)
        if st == "couronne":
            b((.92, .3, .3), (0, .27, .34)); [b((.12, .4, .26), (sx * .43, .1, .4), a=.05) for sx in (-1, 1)]; return
        b((.93, .3, .58), (0, .27, .5), a=.13)
        for sx in (-1, 1): b((.1, .5, .3), (sx * .425, .08, .6), a=.045)
        if chap: 
            if st in ("long", "carre"): [b((.16, .4, .75), (sx * .43, .12, .22), (0, sx * .06, 0), a=.07) for sx in (-1, 1)]; b((.92, .2, .85), (0, .36, .22), a=.09)
            return
        b((.95, .8, .28), (0, .02, .77), a=.13)
        if st == "meches":
            for i, (x, z, a) in enumerate(((-.34, .76, .5), (-.18, .74, .28), (0, .77, .1), (.17, .75, -.15), (.33, .78, -.42))): b((.23, .24, .25), (x, -.33, z), (.35, a, 0), c2 if i % 2 else c, .08)
            for x, y, a in ((-.22, -.05, .5), (.05, -.12, -.2), (.26, .0, -.5), (0, .2, .1)): b((.3, .34, .2), (x, y, .92), (-.3, a, a), c2 if x > .2 else c, .09)
        elif st == "raie":
            b((.62, .22, .2), (.13, -.34, .8), (.2, .2, 0), c2, .08); b((.3, .2, .2), (-.3, -.33, .77), (.2, -.35, 0), c, .08); b((.7, .6, .16), (.08, 0, .92), (0, .1, 0), c, .07)
        elif st == "boucles":
            for i in range(30):
                a = i * 2.4; q = math.sqrt((i + .5) / 30); x, y = .43 * q * math.cos(a), .37 * q * math.sin(a); oeuf(.15, c2 if i % 4 == 0 else c, (x, y, 1.0 - .22 * q * q), (1, 1, .95), H)
            for sx in (-1, 1):
                for z in (.5, .66): oeuf(.12, c, (sx * .45, .12, z), (.8, 1.2, 1), H)
        elif st == "afro":
            oeuf(.62, c, (0, .1, .8), (1, .88, .82), H)
            for i in range(26): a = i * 2.4; z = .1 + .85 * i / 26; q = math.sqrt(1 - z * z); oeuf(.13, c2 if i % 5 == 0 else c, (.56 * q * math.cos(a), .1 + .48 * q * math.sin(a), .8 + .46 * z), (1, 1, 1), H)
        elif st in ("long", "carre"):
            z = .75 if st == "long" else .46
            for sx in (-1, 1): b((.17, .46, z), (sx * .45, .08, .74 - z / 2), (0, -sx * .05, 0), c, .075); b((.13, .2, z * .85), (sx * .44, -.2, .72 - z * .42), (0, -sx * .1, 0), c2, .055)
            b((.95, .22, z + .2), (0, .37, .7 - z / 2), a=.1); b((.52, .2, .2), (-.2, -.35, .78), (.2, -.28, 0), c, .08); b((.42, .2, .19), (.24, -.35, .79), (.2, .32, 0), c2, .08)
        elif st == "chignon": oeuf(.25, c, (0, .1, 1.05), (1, 1, .9), H); anneau(.17, .04, "#ff5c8a", (0, .09, .93), parent=H); b((.6, .18, .16), (-.12, -.35, .8), (.2, -.2, 0), c2, .07); b((.36, .18, .16), (.27, -.35, .8), (.2, .3, 0), c, .07)
        elif st == "couettes":
            for sx in (-1, 1): anneau(.085, .04, "#ffd21a", (sx * .52, .08, .66), (0, math.pi / 2, 0), H); [oeuf(.17 - i * .02, c2 if i == 1 else c, (sx * (.63 + .05 * i), .08, .6 - i * .2), (1, 1, 1.1), H) for i in range(3)]
            for i, x in enumerate((-.28, 0, .28)): b((.3, .18, .2), (x, -.35, .77), (.2, x, 0), c2 if i == 1 else c, .08)
        elif st == "brosse":
            b((.88, .74, .3), (0, 0, .96), a=.1)
            for i in range(5): b((.17, .18, .3), (-.34 + i * .17, -.32, .95), (.12, 0, 0), c2 if i % 2 else c, .06)
        elif st == "mamie":
            for i in range(26): a = i * 2.4; q = math.sqrt((i + .5) / 26); oeuf(.14, c2 if i % 3 == 0 else c, (.42 * q * math.cos(a), .06 + .36 * q * math.sin(a), 1.0 - .2 * q * q), (1, 1, 1), H)
            oeuf(.24, c, (0, .2, 1.14), (1, 1, .85), H)
        else: raise ValueError("coiffure inconnue : " + st)

    def _couvre(s, st, c, H):
        if not st: return
        b = lambda d, l, q=c, r=(0, 0, 0), a=.06: boite(d, q, l, r, H, a); y = .02
        if st == "casquette": b((.94, .82, .3), (0, y, .8), a=.14); b((.7, .42, .07), (0, -.52, .69), teinte(c, .7), (.1, 0, 0), .03); oeuf(.05, teinte(c, .7), (0, y, .96), (1, 1, .6), H)
        elif st == "kepi": cone(.5, .54, .3, c, (0, y, .7), parent=H); cone(.56, .5, .07, teinte(c, .8), (0, y, .99), parent=H); anneau(.5, .03, "#e0b23a", (0, y, .74), parent=H); b((.68, .34, .05), (0, -.52, .69), "#101016", (.18, 0, 0), .02); cone(.1, .1, .04, "#f0c23c", (0, -.51, .87), (math.pi / 2, 0, 0), H, 6)
        elif st == "bonnet": b((.96, .86, .38), (0, y, .82), a=.18); b((1.0, .9, .16), (0, y, .68), teinte(c, 1.5), a=.06); oeuf(.15, "#f4f4f4", (0, y, 1.07), (1, 1, 1), H)
        elif st == "bob": cone(.66, .5, .16, c, (0, y, .66), parent=H); cone(.5, .43, .26, c, (0, y, .8), parent=H); anneau(.5, .028, teinte(c, .6), (0, y, .82), parent=H)
        elif st == "toque":
            cone(.45, .45, .26, "#ffffff", (0, y, .7), parent=H)
            for i in range(6): oeuf(.25, "#ffffff", (.27 * math.cos(i * 1.047), y + .25 * math.sin(i * 1.047), 1.08), (1, 1, .9), H)
            oeuf(.33, "#ffffff", (0, y, 1.16), (1, 1, .8), H)
        elif st == "perruque":
            b((.98, .84, .28), (0, y + .02, .8), "#f1ede4", a=.13)
            for sx in (-1, 1):
                for i in range(4): cone(.1, .1, .2, "#ffffff" if i % 2 else "#e6e0d3", (sx * .47 - .1 * sx - .1, -.02, .72 - i * .19), (0, math.pi / 2, 0), H, 16); cone(.1, .1, .2, "#e6e0d3" if i % 2 else "#ffffff", (sx * .47 - .1 * sx - .1, .22, .72 - i * .19), (0, math.pi / 2, 0), H, 16)
            for i in range(5): cone(.09, .09, .18, "#ffffff" if i % 2 else "#e6e0d3", (-.45 + i * .18, -.34, .83), (0, math.pi / 2, 0), H, 16)
        elif st == "facteur": b((.96, .84, .26), (0, y, .79), a=.12); b((.98, .86, .09), (0, y, .72), "#f2c21a", a=.03); b((.68, .36, .05), (0, -.52, .69), "#17171c", (.15, 0, 0), .02)
        else: raise ValueError("chapeau inconnu : " + st)

    def regarde(s, r): s.regards = r if isinstance(r, list) else [(0, *r)]; return s
    def tourne(s, r): s.tetes = r if isinstance(r, list) else [(0, r)]; return s
    def levres(s, p, qui): s.amp = (p.get("amp") or {}).get(qui); return s

    def anim(s, t):
        super().anim(t); e = s.ech; i = max([k for k, a in enumerate(s.actions) if a[0] <= t] or [0]); u = t - s.actions[i][0]
        q = .07 * math.exp(-8 * u) * math.sin(24 * u) if i and u >= 0 else 0; s.root.scale = (e * (1 - q * .6), e * (1 - q * .6), e * (1 + q))     # petit rebond élastique
        if s.tetes: s.tete.rotation_euler.z += math.radians(_cle(s.tetes, t, .22)[0])

    def _mimique(s, t):
        i = max([k for k, m in enumerate(s.mines) if m[0] <= t] or [0]); n = (tuple(MINES[s.mines[i][1]]) + (None, False, False))[:8]; k = 1.
        a = (tuple(MINES[s.mines[i - 1][1]]) + (None, False, False))[:8] if i else n
        if i: k = min(1, (t - s.mines[i][0]) / .14); k = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2                                  # léger dépassement
        bouche, _, _, _, _, yeux, joues, sueur = n; ou, pu, ha, an = (x + (y - x) * k for x, y in zip(a[1:5], n[1:5])); parle = False
        if s.amp:
            j = int(t * 24 + .5); v = s.amp[j] if j < len(s.amp) else 0
            if v > .1: parle = True; bouche = "petit" if v < .32 else ("o" if (j // 3) % 3 == 1 else "moyen") if v < .66 else "grand"
            elif any(x > .1 for x in s.amp[max(0, j - 3):j + 4]): bouche = "plat" if bouche in ("rire", "cri") else bouche
        elif any(x <= t < y for x, y in s.parle_quand): bouche = ("petit", "moyen", "o", "grand", "petit")[int(t * 11 + s.ph) % 5]
        if parle: ha += .025 * v
        c = (t + s.ph * 1.7) % 3.1; cl = max(.07, abs(c - .07) / .07) if c < .14 and yeux is None else 1
        R = random.Random(int((t + s.ph) / 1.3) + int(s.ph * 97)); gx, gy = (R.uniform(-.25, .25), R.uniform(-.12, .12))
        if s.regards: gx, gy = _cle(s.regards, t, .1)
        for e, o in zip(s.yeux, s.iris):
            z = 0. if yeux else max(.05, ou * min(1, cl)); e.scale = (0, 0, 0) if yeux else (max(1, .5 + ou * .5), 1, z); o.location = (gx * .05, 0, gy * .05); o.scale = (pu, 1, pu / max(.45, min(1, z)) if z > .4 else 1)
        for b, sx in s.sourcils: b.location.z = .66 + ha + (0 if yeux else .03 * (ou - 1)); b.rotation_euler.y = sx * math.radians(-an)
        s.face.material_slots[0].material = _bas(bouche, yeux, joues or s.cj, sueur)

def _cle(K, t, d):
    i = max([k for k, q in enumerate(K) if q[0] <= t] or [0]); b = K[i][1:]
    if not i: return b
    a = K[i - 1][1:]; k = _sm((t - K[i][0]) / d); return tuple(x + (y - x) * k for x, y in zip(a, b))

def tel(parent, c="#18181d"):
    """Téléphone tenu contre l'oreille (dépasse de la main des deux côtés)."""
    o = vide(parent, (-.1, .0, -.44)); boite((.1, .8, .27), c, parent=o, r=.045); boite((.108, .68, .2), mat("#8fdcff", .2, .7), (-.004, 0, 0), parent=o, r=.02)
    boite((.12, .2, .12), teinte(c, .5), (.012, .24, .03), parent=o, r=.03); soude(o); return o

NOMS_CHEVEUX = ["meches", "raie", "boucles", "afro", "long", "carre", "chignon", "couettes", "brosse"]
def passants(positions, graine=1, palette=HAUTS, **kw):
    """Foule variée d'acteurs ; positions = [(x, y, rot°)]"""
    R = random.Random(graine); out = []; ch = NOMS_CHEVEUX[:]; R.shuffle(ch)
    for i, (x, y, r) in enumerate(positions):
        c = ch[i % len(ch)]; fem = c in ("long", "carre", "chignon", "couettes"); h = R.choice(palette)
        q = dict(peau=R.choice(PEAUX), haut=h, bas=R.choice(["#2b3f73", "#3a3a44", "#7a5236", "#efe6d2", "#3f73c4"]), cheveux=c, cils=fem, joues=fem, col_cheveux=R.choice(["#2f1c12", "#17120f", "#8a4a22", "#e2ab3e", "#b5431c", "#5a3420"]),
                 tenue=R.choice(["tshirt", "pull", "rayures", "chemise", "salopette", "pull"]), manches=R.choice(["courtes", "longues"]), chaussures=R.choice(["#f6f3ee", "#d8342c", "#2b2b33", "#ffd21a"]), yeux=R.choice(["#5b3a22", "#3b7a4a", "#3a78b8", "#6a4a2a"]),
                 lunettes=R.choice([None, None, None, "rondes"]), moustache=(not fem and R.random() < .3), echelle=R.uniform(.92, 1.05), corpulence=R.choice([1, 1, 1.12]), ph=R.random() * 3); q.update(kw)
        out.append(Acteur(**q).place(x, y, r))
    return out
