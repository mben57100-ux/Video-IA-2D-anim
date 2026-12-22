"""Moteur 3D « personnages cubes » (Blender/bpy + Cycles CPU).

Tout est procédural : à chaque image on appelle plan.anim(t), puis on rend.
Unités ~ mètres. Un personnage mesure ~2.6, regarde vers -Y (vers la caméra).
"""
import bpy, bmesh, math, os, random, tempfile
from mathutils import Vector
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
POLICE = os.path.join(ICI, "..", "polices", "LilitaOne-Regular.ttf")
TMP = tempfile.mkdtemp(prefix="blocky_")
_mat, _mesh, _face = {}, {}, {}

# ------------------------------------------------------------------ base
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mat.clear(); _mesh.clear(); _face.clear()

def rgb(h):
    """'#rrggbb' -> linéaire"""
    h = h.lstrip("#")
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def mat(col, rough=.5, emit=0, alpha=1):
    k = (col, rough, emit, alpha)
    if k in _mat: return _mat[k]
    m = bpy.data.materials.new(col); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = rgb(col)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Alpha"].default_value = alpha
    if emit:
        b.inputs["Emission Color"].default_value = rgb(col)
        b.inputs["Emission Strength"].default_value = emit
    _mat[k] = m
    return m

def mat_damier(c1, c2, taille=1., brique=False, joint=None):
    """Sol : damier, ou pavés/parquet (brique=True) avec joint."""
    m = bpy.data.materials.new("sol"); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = .65
    co = nt.nodes.new("ShaderNodeTexCoord")
    if brique:
        tx = nt.nodes.new("ShaderNodeTexBrick")
        tx.inputs["Mortar"].default_value = rgb(joint or c2)
        tx.inputs["Mortar Size"].default_value = .018
        tx.inputs["Scale"].default_value = 1 / taille
        tx.inputs["Brick Width"].default_value = 1.0; tx.inputs["Row Height"].default_value = .55
    else:
        tx = nt.nodes.new("ShaderNodeTexChecker"); tx.inputs["Scale"].default_value = 1 / taille
    tx.inputs["Color1"].default_value = rgb(c1); tx.inputs["Color2"].default_value = rgb(c2)
    nt.links.new(co.outputs["Object"], tx.inputs["Vector"])
    nt.links.new(tx.outputs["Color"], b.inputs["Base Color"])
    return m

def _link(o, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.context.collection.objects.link(o)
    if parent: o.parent = parent
    o.location = loc; o.rotation_euler = rot
    return o

def vide(parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    return _link(bpy.data.objects.new("pivot", None), parent, loc, rot)

def _obj(me, m, parent, loc, rot):
    o = bpy.data.objects.new("o", me); _link(o, parent, loc, rot)
    m = mat(m) if isinstance(m, str) else m
    if not me.materials: me.materials.append(None)
    o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m
    return o

def boite(dim, m, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, r=.06):
    """Boîte arrondie, l'élément de base du style."""
    k = ("b", tuple(round(d, 3) for d in dim), r)
    if k not in _mesh:
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=dim, verts=bm.verts)
        rr = min(r, min(dim) * .45)
        if rr > .002:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=rr, segments=1 if rr <= .03 else 3, profile=.5, affect="EDGES")
        for f in bm.faces: f.smooth = True
        me = bpy.data.meshes.new("b"); bm.to_mesh(me); bm.free()
        me.set_sharp_from_angle(angle=math.radians(40)); _mesh[k] = me
    return _obj(_mesh[k], m, parent, loc, rot)

def cone(r1, r2, h, m, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, n=32):
    """Cylindre (r1=r2), cône, ou pyramide (n=4). Base en z=0."""
    k = ("c", r1, r2, h, n)
    if k not in _mesh:
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r1, radius2=max(r2, 1e-4), depth=h)
        bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
        for f in bm.faces: f.smooth = n > 8
        me = bpy.data.meshes.new("c"); bm.to_mesh(me); bm.free()
        me.set_sharp_from_angle(angle=math.radians(40)); _mesh[k] = me
    return _obj(_mesh[k], m, parent, loc, rot)

def boule(r, m, loc=(0, 0, 0), parent=None, facettes=False):
    k = ("s", r, facettes)
    if k not in _mesh:
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1 if facettes else 4, radius=r)
        for f in bm.faces: f.smooth = not facettes
        me = bpy.data.meshes.new("s"); bm.to_mesh(me); bm.free(); _mesh[k] = me
    return _obj(_mesh[k], m, parent, loc, (0, 0, 0))

def texte(s, taille, col, loc, rot=(math.pi / 2, 0, 0), parent=None, prof=.02, police=POLICE, largeur=None):
    cu = bpy.data.curves.new("t", "FONT"); cu.body = s; cu.size = taille
    cu.font = bpy.data.fonts.load(os.path.abspath(police), check_existing=True)
    cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.extrude = prof
    cu.materials.append(mat(col, .5, .25))
    o = _link(bpy.data.objects.new("t", cu), parent, loc, rot)
    if largeur:                       # ne jamais déborder du panneau
        bpy.context.view_layer.update()
        if o.dimensions.x > largeur: cu.size *= largeur / o.dimensions.x
    return o

# ------------------------------------------------------------------ visages
def _visage(nom, sourcil="#2a1a12", lunettes=None, joues=False):
    k = (nom, sourcil, lunettes, joues)
    if k in _face: return _face[k]
    S = 512; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    N = (28, 20, 18, 255); W = (255, 255, 255, 255); R = (190, 45, 50, 255); L = (240, 120, 130, 255)
    ex, ey = (158, 354), 215
    def oeil(r=36, p=17, dx=0, dy=0):
        for x in ex:
            d.ellipse((x-r, ey-r*1.15, x+r, ey+r*1.15), fill=W, outline=N, width=7)
            d.ellipse((x-p+dx, ey-p+dy, x+p+dx, ey+p+dy), fill=N)
            d.ellipse((x+dx-2, ey+dy-12, x+dx+9, ey+dy-1), fill=W)
    def arc(sens, r=36, y=ey):
        for x in ex: d.arc((x-r, y-r, x+r, y+r), *((200, 340) if sens else (20, 160)), fill=N, width=13)
    def sour(a, y=145):                # a>0 : fâché, a<0 : triste
        for x, s in zip(ex, (1, -1)):
            d.line((x-42, y-a*s, x+42, y+a*s), fill=sourcil, width=17)
    def bouche_ouverte(w, h, y=340, dents=True, langue=True):
        b = Image.new("L", (S, S), 0); db = ImageDraw.Draw(b)
        db.pieslice((256-w, y-h, 256+w, y+h), 0, 180, fill=255)
        c = Image.new("RGBA", (S, S), (95, 20, 28, 255)); dc = ImageDraw.Draw(c)
        if langue: dc.ellipse((256-w*.6, y+h*.45, 256+w*.6, y+h*1.5), fill=L)
        if dents: dc.rectangle((0, y, S, y+h*.25), fill=W)
        im.paste(c, (0, 0), b)
    sweat = False
    if nom == "neutre":    oeil(); sour(0); d.line((215, 355, 297, 355), fill=N, width=12)
    elif nom == "sourire": oeil(); sour(-5); d.arc((196, 290, 316, 385), 20, 160, fill=N, width=13)
    elif nom == "parle":   oeil(); sour(-5); bouche_ouverte(44, 48)
    elif nom == "clin":    arc(False, 34, ey-10); sour(0); d.arc((206, 300, 306, 375), 20, 160, fill=N, width=12)
    elif nom == "rire":    arc(True, 40, ey+15); sour(-8, 135); bouche_ouverte(80, 85, 320); joues = True
    elif nom == "fache":   oeil(32, 17, 0, 6); sour(26, 165); d.arc((206, 340, 306, 420), 200, 340, fill=N, width=13)
    elif nom == "triste":  oeil(36, 19, 0, 9); sour(-22); d.arc((206, 340, 306, 420), 200, 340, fill=N, width=13)
    elif nom == "choc":
        oeil(48, 11); sour(-14, 120); d.ellipse((216, 318, 296, 425), fill=(95, 20, 28, 255), outline=N, width=7)
    elif nom == "dort":
        arc(False, 36, ey-8); d.ellipse((238, 340, 274, 372), fill=N)
    elif nom == "malin":
        oeil(34, 17, 8, 2)
        for x in ex: d.rectangle((x-44, ey-46, x+44, ey-14), fill=(0, 0, 0, 0)); d.line((x-42, ey-13, x+42, ey-13), fill=N, width=10)
        sour(16, 160); d.arc((206, 285, 326, 375), 15, 130, fill=N, width=13)
    elif nom == "effort":              # yeux serrés > <, dents
        for x, s in zip(ex, (1, -1)):
            d.line([(x-30*s, ey-30), (x+26*s, ey), (x-30*s, ey+30)], fill=N, width=14, joint="curve")
        sour(18, 150); d.rounded_rectangle((192, 325, 320, 388), 14, fill=W, outline=N, width=9)
        d.line((192, 356, 320, 356), fill=N, width=6)
        for x in (224, 256, 288): d.line((x, 325, x, 388), fill=N, width=6)
        sweat = True
    elif nom == "retient":             # va éternuer : un oeil mi-clos, bouche tordue
        arc(True, 34, ey+12); sour(-24, 135)
        d.line([(196, 362), (226, 344), (256, 362), (286, 344), (316, 362)], fill=N, width=12, joint="curve"); sweat = True
    else: raise ValueError("visage inconnu : " + nom)
    if joues:
        for x in (88, 424): d.ellipse((x-36, 275, x+36, 325), fill=(235, 95, 95, 120))
    if sweat:
        d.polygon([(440, 60), (415, 115), (465, 115)], fill=(120, 205, 250, 255)); d.ellipse((413, 92, 467, 146), fill=(120, 205, 250, 255))
    if lunettes == "rondes":
        for x in ex: d.ellipse((x-62, ey-60, x+62, ey+64), outline=(40, 30, 30, 255), width=11)
        d.line((220, ey, 292, ey), fill=(40, 30, 30, 255), width=11)
    f = os.path.join(TMP, "f%d.png" % len(_face)); im.save(f)
    m = bpy.data.materials.new("visage_" + nom); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = .6
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f)
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"]); nt.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
    _face[k] = m
    return m

# ------------------------------------------------------------------ personnages
PEAUX = ["#f2c08d", "#e0a36c", "#b97a4a", "#8a5430", "#5f3820"]
BPM = 144.; TEMPS0 = 0.     # tempo et instant d'un temps fort dans le plan (réglés par faire.py)
def _sm(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)

# pose : angles en degrés. bras/jambe (x: avant+, y: écart), coude, genou, buste, tête, saut
def pose(nom, t, ph=0.):
    w = 2 * math.pi; s = math.sin; b = t + ph
    P = dict(bg=(4, 7), bd=(4, 7), cg=12, cd=12, jg=(0, 3), jd=(0, 3), gg=0, gd=0,
             bu=(0, 0, 0), te=(0, 0, 0), z=0, x=0)
    resp = s(w * b * .45)
    P["te"] = (resp * 2, 0, s(w * b * .23) * 5); P["bg"] = (4 + resp * 2, 7); P["bd"] = (4 - resp * 2, 7)
    if nom == "idle": pass
    elif nom in ("marche", "court"):
        f, a = (1.7, 34) if nom == "marche" else (2.6, 52); k = s(w * b * f)
        P.update(jg=(a*k, 2), jd=(-a*k, 2), gg=max(0, -k)*a*1.1+4, gd=max(0, k)*a*1.1+4,
                 bg=(-a*k, 6), bd=(a*k, 6), cg=20 if a < 40 else 75, cd=20 if a < 40 else 75,
                 z=abs(s(w*b*f))*.05, bu=(4 if a < 40 else 14, 0, k*5))
    elif nom == "saute":
        k = abs(s(w * b * 1.2)); P.update(z=k*.45, bg=(165, 14), bd=(165, 14), cg=12, cd=12, gg=(1-k)*28, gd=(1-k)*28, jg=((1-k)*14, 4), jd=((1-k)*14, 4))
    elif nom == "acclame":
        k = s(w * b * 2); P.update(bg=(160+k*14, 14), bd=(160-k*14, 14), cg=14, cd=14, z=abs(s(w*b*2))*.08)
    elif nom == "salue":
        P.update(bd=(150, 22), cd=25 + 25 * s(w * b * 2))
    elif nom == "montre":  P.update(bd=(92, 3), cd=0)
    elif nom == "parle":
        P.update(bg=(28+10*s(w*b*1.1), 12), bd=(38+14*s(w*b*.9+1), 12), cg=55, cd=62+14*s(w*b*1.3), te=(3*s(w*b*1.8), 0, 5*s(w*b*.6)))
    elif nom == "bras_croises": P.update(bg=(54, -20), bd=(68, -20), cg=0, cd=0, te=(4, 0, 0), croise=1)
    elif nom == "mains_tete": P.update(bg=(150, 4), bd=(150, 4), cg=95, cd=95, te=(-6+3*s(w*b*2), 0, 6*s(w*b*1.5)))
    elif nom == "danse":
        k = s(w * b * 1.9); P.update(x=k*.10, bu=(0, k*9, k*12), te=(0, -k*10, 0), jg=(14, 9), jd=(14, 9), gg=24+14*k, gd=24-14*k,
                 bg=(70+45*k, 25), bd=(70-45*k, 25), cg=70, cd=70)
    elif nom == "squat_danse":
        k = s(w * b * 2.4); P.update(jg=(58+10*k, 20), jd=(58+10*k, 20), gg=88+16*k, gd=88+16*k, bu=(34-14*k, 0, 0), te=(-28+10*k, 0, 0),
                 bg=(48, 10), bd=(48, 10), cg=30, cd=30)
    elif nom == "six_sept":            # geste « 6 7 » : mains qui se soupèsent ; foule synchro (sans ph)
        k = max(-1, min(1, 1.5 * math.cos(w * (t - TEMPS0) * BPM / 120))); P.update(bg=(24+16*k, 8), bd=(24-16*k, 8), cg=68+26*k, cd=68-26*k,
                 bu=(0, k*4, 0), te=(0, -k*7, 0), z=abs(s(w*(t-TEMPS0)*BPM/120))*.05, gg=8, gd=8, jg=(4, 5), jd=(4, 5))
    elif nom == "telephone":           # main droite à l'oreille
        k = s(w * b * .7); P.update(bd=(122 + 2*k, -9), cd=112, bg=(20 + 5*k, 10), cg=48 + 8*k, te=(2 + 2*k, -7, 4*k), bu=(0, 2*k, 0))
    elif nom == "front":               # main gauche sur le front, téléphone à droite
        k = s(w * b * .5); P.update(bd=(122, -9), cd=112, bg=(112 + 2*k, -30), cg=88, te=(9 + 2*k, -5, 0))
    elif nom == "leve": P.update(bd=(172, 6), cd=6 + 6*s(w*b*2), bg=(4, 7))
    elif nom == "menton": P.update(bd=(48, -26), cd=112, bg=(40, -22), cg=70, te=(6, 5, 0))
    elif nom == "hanches": P.update(bg=(-14, 40), bd=(-14, 40), cg=62, cd=62, bu=(-3, 0, 0))
    elif nom == "barreaux": P.update(bg=(76, -4), bd=(76, -4), cg=34, cd=34)
    elif nom == "tient": P.update(bg=(38+resp*2, -4), bd=(38+resp*2, -4), cg=52, cd=52)      # porte un objet devant lui
    elif nom == "mange": P.update(bg=(62, -14), bd=(62, -14), cg=88+6*s(w*b*2.5), cd=88+6*s(w*b*2.5), te=(6+4*s(w*b*2.5), 0, 0))
    elif nom == "couche": P.update(bg=(3, 5), bd=(3, 5), chute=-90)
    elif nom == "assis": P.update(jg=(88, 5), jd=(88, 5), gg=88, gd=88, bg=(28, 4), bd=(28, 4), cg=35, cd=35)
    elif nom == "tremble":
        k = s(w * b * 9); P.update(x=k*.018, bg=(10, 2), bd=(10, 2), cg=20, cd=20, te=(0, k*2.5, 0), bu=(3, k, 0))
    elif nom == "inspire": P.update(bu=(-16, 0, 0), te=(-24, 0, 0), bg=(-15, 14), bd=(-15, 14), cg=50, cd=50)
    elif nom == "eternue": P.update(bu=(34, 0, 0), te=(-20, 0, 0), bg=(-45, 16), bd=(-45, 16), cg=15, cd=15, gg=26, gd=26, jg=(20, 6), jd=(20, 6))
    elif nom == "tombe": P.update(bu=(-20, 0, 0), bg=(120, 40), bd=(120, 40), jg=(40, 8), jd=(25, 8), te=(-15, 0, 0), chute=-78, z=-.1)
    else: raise ValueError("pose inconnue : " + nom)
    return P

def _mix(a, b, k):
    if k >= 1: return b
    out = {}
    for c in set(a) | set(b):
        x, y = a.get(c, 0), b.get(c, 0)
        out[c] = tuple(u + (v - u) * k for u, v in zip(x, y)) if isinstance(y, tuple) else x + (y - x) * k
    return out

class Perso:
    """p = Perso(haut='#e33', cheveux='court'); p.place(x,y,rot°); p.joue([(0,'idle'),(1,'acclame')]); p.mine([(0,'sourire')])"""
    def __init__(s, peau=PEAUX[0], haut="#d8342c", bas="#26304f", chaussures="#f4f4f4", cheveux="court", col_cheveux="#3a2214",
                 chapeau=None, col_chapeau="#2356c9", robe=False, lunettes=None, joues=False, echarpe=False, cravate=None,
                 logo=None, echelle=1., ph=None):
        s.ph = random.random() * 3 if ph is None else ph
        s.root = vide(); s.root.scale = [echelle] * 3
        s.hanche = vide(s.root); s.buste = vide(s.hanche)
        s.opts = dict(sourcil=col_cheveux, lunettes=lunettes if lunettes == "rondes" else None, joues=joues)
        P = s.buste
        boite((.92, .5, .92), haut, (0, 0, .48), parent=P, r=.09)
        if echarpe:
            for i, c in enumerate(("#1f3fae", "#f4f4f4", "#d8202c")):
                boite((.085, .54, 1.02), c, (-.085 + i * .085, 0, .49), (0, math.radians(38), 0), P, .015)
        if cravate:
            boite((.13, .05, .1), cravate, (0, -.255, .86), parent=P, r=.02); boite((.15, .04, .5), cravate, (0, -.258, .58), parent=P, r=.02)
        if logo: cone(.17, .17, .03, logo, (0, -.24, .55), (math.pi / 2, 0, 0), P)
        # tête
        s.tete = vide(P, (0, 0, .94)); H = s.tete
        boite((.66, .6, .62), peau, (0, 0, .33), parent=H, r=.1)
        me = bpy.data.meshes.new("plan"); h = .3
        me.from_pydata([(-h, 0, -h), (h, 0, -h), (h, 0, h), (-h, 0, h)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new()
        for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = c
        s.face = _obj(me, _visage("neutre", **s.opts), H, (0, -.304, .31), (0, 0, 0)); s.face.visible_shadow = False
        s._cheveux(cheveux, col_cheveux, H, chapeau is not None)
        s._chapeau(chapeau, col_chapeau, H)
        if lunettes == "noires":
            for x in (-.16, .16): boite((.27, .06, .15), "#0c0c0e", (x, -.33, .39), parent=H, r=.03)
            boite((.66, .05, .05), "#0c0c0e", (0, -.32, .44), parent=H, r=.015)
        # bras
        s.bras = []
        for sg in (-1, 1):
            e = vide(P, (sg * .62, 0, .84))
            boite((.33, .37, .52), haut, (0, 0, -.18), parent=e, r=.08)
            c = vide(e, (0, 0, -.42))
            boite((.32, .35, .36), haut, (0, 0, -.12), parent=c, r=.07); main = boite((.3, .33, .2), peau, (0, 0, -.38), parent=c, r=.07)
            s.bras.append((e, c, sg))
        # jambes
        s.jambes = []
        for sg in (-1, 1):
            e = vide(s.hanche, (sg * .235, 0, 0))
            boite((.43, .46, .5), bas, (0, 0, -.2), parent=e, r=.07); g = vide(e, (0, 0, -.42))
            boite((.42, .44, .42), bas, (0, 0, -.16), parent=g, r=.06); boite((.44, .58, .16), chaussures, (0, -.05, -.38), parent=g, r=.05)
            s.jambes.append((e, g, sg))
        if robe:
            cone(.72, .46, .72, haut, (0, 0, -.62), parent=s.hanche, n=4, rot=(0, 0, math.pi / 4))
        s.actions = [(0, "idle")]; s.mines = [(0, "sourire")]; s.traj = None; s.parle_quand = []
        s.place(0, 0)

    def _cheveux(s, st, c, H, chap):
        if st == "chauve": return
        z = .66
        if not chap: boite((.74, .68, .2), c, (0, .02, z), parent=H, r=.08)
        boite((.74, .22, .48), c, (0, .25, .43), parent=H, r=.08)
        for x in (-.345, .345): boite((.09, .42, .26), c, (x, .1, .5), parent=H, r=.035)
        if chap: return
        if st == "court": boite((.6, .16, .13), c, (.05, -.29, .61), (0, math.radians(5), 0), H, .05)
        elif st == "long":
            boite((.8, .24, .95), c, (0, .3, .17), parent=H, r=.1)
            for x in (-.37, .37): boite((.12, .34, .75), c, (x, .06, .25), parent=H, r=.05)
            boite((.36, .14, .15), c, (-.17, -.29, .6), (0, math.radians(-12), 0), H, .05)
        elif st == "chignon": boule(.23, c, (0, .06, .9), H); boite((.62, .12, .1), c, (0, -.29, .62), parent=H, r=.04)
        elif st == "couettes":
            for x in (-.47, .47): boite((.22, .24, .5), c, (x, .08, .38), (0, math.radians(14 if x < 0 else -14), 0), H, .09)
            boite((.6, .13, .13), c, (0, -.29, .61), parent=H, r=.05)
        elif st == "afro":
            for x in (-.25, 0, .25):
                for y in (-.18, .08, .3): boite((.32, .32, .32), c, (x, y, .76 + .05 * (x == 0)), (.3 * x, .2, y), H, .12)
        elif st == "piquant":
            for x, y, a in ((-.25, -.18, -.5), (0, -.22, 0), (.25, -.18, .5), (-.2, .12, -.4), (.2, .12, .4)):
                boite((.26, .3, .36), c, (x, y, .82), (.25, a, 0), H, .1)

    def _chapeau(s, st, c, H):
        if not st: return
        if st == "casquette": boite((.74, .7, .26), c, (0, .02, .7), parent=H, r=.1); boite((.6, .34, .07), c, (0, -.46, .62), parent=H, r=.03)
        elif st == "bonnet": boite((.76, .7, .3), c, (0, .02, .74), parent=H, r=.12); boite((.8, .74, .14), "#f4f4f4", (0, .02, .6), parent=H, r=.05); boule(.13, "#f4f4f4", (0, .02, .97), H)
        elif st == "calot": boite((.78, .72, .34), c, (0, .02, .72), parent=H, r=.13); boite((.8, .74, .1), c, (0, .02, .58), parent=H, r=.03)
        elif st == "chapeau": cone(.52, .52, .06, c, (0, .02, .62), parent=H); cone(.35, .32, .32, c, (0, .02, .65), parent=H); cone(.36, .36, .07, "#111111", (0, .02, .69), parent=H)
        elif st == "couronne":
            cone(.36, .39, .18, "#f2b81c", (0, .02, .62), parent=H)
            for i in range(8): a = i * math.pi / 4; cone(.08, 0, .2, "#f2b81c", (.34 * math.cos(a), .02 + .34 * math.sin(a), .78), parent=H, n=4)
        elif st == "casque": cone(.4, .22, .28, c, (0, .02, .6), parent=H); boite((.86, .92, .05), c, (0, -.04, .61), parent=H, r=.02)
        elif st == "toque": cone(.33, .33, .25, "#fafafa", (0, .02, .6), parent=H); boule(.42, "#fafafa", (0, .02, .98), H)
        else: raise ValueError("chapeau inconnu : " + st)

    def place(s, x, y, rot=0, z=0): s.base = (x, y, z, rot); return s
    def joue(s, actions): s.actions = actions if isinstance(actions, list) else [(0, actions)]; return s
    def mine(s, mines): s.mines = mines if isinstance(mines, list) else [(0, mines)]; return s
    def bouge(s, traj): s.traj = traj; return s          # [(t,x,y,rot°), ...] interpolé
    def parle(s, *plages): s.parle_quand = plages; return s   # (début, fin) en secondes

    def anim(s, t):
        i = max([k for k, a in enumerate(s.actions) if a[0] <= t] or [0])
        P = pose(s.actions[i][1], t, s.ph)
        if i: P = _mix(pose(s.actions[i-1][1], t, s.ph), P, _sm((t - s.actions[i][0]) / .16))
        x, y, z, r = s.base
        if s.traj:
            T = s.traj; x, y, r = T[-1][1:] if t >= T[-1][0] else T[0][1:]
            for a, b in zip(T, T[1:]):
                if a[0] <= t < b[0]:
                    k = (t - a[0]) / (b[0] - a[0]); x, y, r = (u + (v - u) * k for u, v in zip(a[1:], b[1:]))
        R = math.radians; e = s.root.scale[0]
        h = max(.42 * math.cos(R(j[0])) + .46 * math.cos(R(j[0] - g)) for j, g in ((P["jg"], P["gg"]), (P["jd"], P["gd"])))
        c, sn = math.cos(R(r)), math.sin(R(r))
        s.root.location = (x + P["x"] * c, y + P["x"] * sn, z + P["z"] * e)
        s.root.rotation_euler = (R(P.get("chute", 0)), 0, R(r))
        s.hanche.location = (0, 0, max(h, .3))
        s.buste.rotation_euler = [R(v) for v in P["bu"]]; s.tete.rotation_euler = [R(v) for v in P["te"]]
        cr = P.get("croise", 0)
        for (ep, co, sg), b, k in zip(s.bras, (P["bg"], P["bd"]), (P["cg"], P["cd"])):
            ep.rotation_euler = (-R(b[0]), -sg * R(b[1]), 0); co.rotation_euler = (-R(k), sg * R(84) * cr, 0)
        for (ha, ge, sg), j, k in zip(s.jambes, (P["jg"], P["jd"]), (P["gg"], P["gd"])):
            ha.rotation_euler = (-R(j[0]), -sg * R(j[1]), 0); ge.rotation_euler = (R(k), 0, 0)
        s._mimique(t)

    def _mimique(s, t):
        m = [v for a, v in s.mines if a <= t][-1]
        if any(a <= t < b for a, b in s.parle_quand) and int(t * 8 + s.ph) % 2: m = {"rire": "sourire", "choc": "neutre"}.get(m, "parle")
        elif m in ("neutre", "sourire") and (t + s.ph) % 2.7 < .12: m = "clin"
        s.face.material_slots[0].material = _visage(m, **s.opts)

HAUTS = ["#d8342c", "#1f6fd6", "#f2b81c", "#18a058", "#8a3fc4", "#f07a1c", "#e84a93", "#12a5a5", "#f4f4f4"]
def foule(positions, palette=HAUTS, graine=1, **kw):
    """Foule variée ; positions = [(x,y,rot°)]"""
    R = random.Random(graine); out = []
    for x, y, r in positions:
        q = dict(peau=R.choice(PEAUX), haut=R.choice(palette), bas=R.choice(["#26304f", "#1c1c22", "#5a3a26", "#eae4d6", "#2f5aa8"]),
                 cheveux=R.choice(["court", "long", "chignon", "afro", "piquant", "couettes", "court"]),
                 col_cheveux=R.choice(["#2b1a10", "#111111", "#7a4320", "#d9a53a", "#a33d1c", "#c9c9cf"]),
                 echelle=R.uniform(.92, 1.06), ph=R.random() * 3); q.update(kw)
        out.append(Perso(**q).place(x, y, r))
    return out

# ------------------------------------------------------------------ décors
def sol(c="#5cc21f", taille=220): return boite((taille, taille, .1), mat(c, .8) if isinstance(c, str) else c, (0, 0, -.05), r=0)
def place_ronde(r, m, loc=(0, 0, 0)): return cone(r, r, .04, m, loc, n=96)
def paves(c1="#eec3a2", c2="#e0ab8c", joint="#b98268", taille=1.7): return mat_damier(c1, c2, taille, True, joint)

def parquet(): return mat_damier("#c98a4e", "#b87a40", 1.6, True, "#8c5527")

def montagnes(n=11, dist=78, c=("#3f9a35", "#52ad42", "#318a35"), graine=3, neige=False, nuages=True):
    R = random.Random(graine)
    for i in range(n):
        a = math.pi * (.08 + .84 * i / (n - 1)); h = R.uniform(14, 27); x, y = dist * math.cos(a), dist * math.sin(a) + R.uniform(-6, 6); rz = R.random() * 2
        cone(h * .8, 0, h, mat(R.choice(c), .9), (x, y, -.5), (0, 0, rz), n=5)
        if neige or h > 22: cone(h * .8 * .29, 0, h * .29, mat("#ffffff", .8), (x, y, h * .742 - .5), (0, 0, rz), n=5)
    if nuages:
        for i in range(7):
            x, y, z = -52 + i * 17 + R.uniform(-4, 4), 88, R.uniform(27, 44)
            for dx, r in ((-3.6, 2.), (-1.2, 3.), (1.8, 2.6), (4.2, 1.7)): boule(r, mat("#ffffff", .9, .35), (x + dx, y, z + r * .35)).scale = (1.25, .6, .8)

def arbre(x, y, h=1., c="#3fae2a"):
    p = vide(loc=(x, y, 0)); p.scale = [h] * 3; k = rgb(c); f = lambda q: "#%02x%02x%02x" % tuple(int(255 * min(1, (v * q)) ** (1 / 2.2)) for v in k[:3])
    cone(.3, .2, 2.4, "#7d4c2a", (0, 0, 0), parent=p, n=10)
    for dx, dy, dz, r, q in ((0, 0, 3.3, 1.25, 1), (-.85, -.1, 2.75, .85, .8), (.85, .1, 2.8, .9, .85), (.1, -.75, 2.65, .8, .9), (.1, .1, 4.2, .85, 1.2)): boite((r * 1.9, r * 1.8, r * 1.5), f(q), (dx, dy, dz), (0, 0, dx), p, .3 * r)

FLEURS = ["#ff4f7b", "#ffd21a", "#ffffff", "#ff7a2a", "#b45cff"]
def fenetre(o, x, f, z, l=.95, h=1.2, volets="#1f6fd6", allume=True, fleurs=True, graine=0):
    """Fenêtre à croisillons, volets à lamelles et jardinière, sur une façade en y=f."""
    boite((l + .2, .12, h + .2), "#fffaf0", (x, f, z), parent=o, r=.03)
    boite((l, .14, h), mat("#ffdc6e", .35, 1.1) if allume else mat("#9fdcf7", .12), (x, f - .01, z), parent=o, r=.02)
    boite((.06, .17, h), "#fffaf0", (x, f - .01, z), parent=o, r=.01); boite((l, .17, .06), "#fffaf0", (x, f - .01, z + h * .12), parent=o, r=.01)
    if volets:
        for sx in (-1, 1):
            X = x + sx * (l / 2 + .33); boite((.42, .1, h + .16), volets, (X, f - .04, z), parent=o, r=.02)
            for i in range(5): boite((.31, .06, .1), volets, (X, f - .1, z - h * .4 + i * h * .2), (-.5, 0, 0), o, .01)
    if fleurs:
        R = random.Random(graine); boite((l + .5, .34, .24), "#8a4f28", (x, f - .2, z - h / 2 - .2), parent=o, r=.03); boite((l + .4, .26, .1), "#2f9a34", (x, f - .2, z - h / 2 - .06), parent=o, r=.04)
        for i in range(5): boite((.17, .17, .17), R.choice(FLEURS), (x - l / 2 + l * i / 4, f - .22 - .05 * (i % 2), z - h / 2 + .05 + .05 * (i % 2)), (.3, .2, i), o, .05)

def _toit(o, l, p, h, H, c, deb=.4):
    """Toit à deux pans, pignon en façade, rangs de tuiles."""
    L = l / 2 + deb; pente = math.atan2(H, l / 2); lon = L / math.cos(pente); k = rgb(c); c2 = "#%02x%02x%02x" % tuple(int(255 * (v * .72) ** (1 / 2.2)) for v in k[:3])
    for sx in (-1, 1):
        n = 6
        for i in range(n):
            d = lon * (i + .5) / n
            boite((lon / n + .1, p + 2 * deb, .15), c if i % 2 else c2, (sx * d * math.cos(pente), 0, h + H - d * math.sin(pente) + .1), (0, sx * (pente + .06), 0), o, .035)
    boite((.34, p + 2 * deb + .1, .2), c2, (0, 0, h + H + .16), parent=o)

def maison(x, y, rot=0, l=5., h=5., p=5., mur="#f2c14e", toit="#c4392b", volets="#1f6fd6", porte="#7a3f1d", enseigne=None,
           col_enseigne="#1f3fae", allume=True, store=None, etages=2):
    """Maison à pignon, façade vers -Y avant rotation."""
    o = vide(loc=(x, y, 0), rot=(0, 0, math.radians(rot))); f = -p / 2; g = int(abs(x * 7 + y * 3)); H = l * .42; bl = "#fffaf0"
    boite((l, p, h), mur, (0, 0, h / 2), parent=o, r=.03); boite((l + .14, p + .14, .4), "#b9aa98", (0, 0, .2), parent=o, r=.04)
    k = ("pignon", l, p)
    if k not in _mesh:
        me = bpy.data.meshes.new("pignon"); a, b = l / 2, p / 2
        me.from_pydata([(-a, -b, 0), (a, -b, 0), (0, -b, H), (-a, b, 0), (a, b, 0), (0, b, H)], [], [(0, 1, 2), (4, 3, 5), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)]); _mesh[k] = me
    _obj(_mesh[k], mur, o, (0, 0, h), (0, 0, 0)); _toit(o, l, p, h, H, toit)
    boite((l + .1, .1, .16), bl, (0, f - .02, h), parent=o, r=.02)
    for sx in (-1, 1): boite((.2, .1, h), bl, (sx * (l / 2 - .07), f - .02, h / 2), parent=o, r=.02)
    cone(.42, .42, .1, bl, (0, f + .02, h + H * .38), (math.pi / 2, 0, 0), o); cone(.31, .31, .14, mat("#ffdc6e", .35, 1.1), (0, f + .02, h + H * .38), (math.pi / 2, 0, 0), o)
    boite((.6, .6, 1.5), "#a5533a", (l * .27, p * .2, h + H * .75), parent=o); boite((.74, .74, .18), "#7a3b28", (l * .27, p * .2, h + H * .75 + .75), parent=o)
    # porte
    boite((1.45, .14, 2.35), bl, (0, f, 1.17), parent=o, r=.03); boite((1.15, .18, 2.15), porte, (0, f - .01, 1.12), parent=o, r=.03)
    for zz in (.65, 1.55): boite((.78, .2, .62), porte, (0, f - .025, zz), parent=o, r=.05)
    boule(.07, "#f2c94c", (.42, f - .15, 1.1), o); boite((1.7, .7, .18), "#cfc3b2", (0, f - .35, .09), parent=o, r=.03)
    if not store: boite((1.9, .75, .12), toit, (0, f - .35, 2.55), (.3, 0, 0), o, .03)
    zh = h - 1.15; n = 2 if l < 6.5 else 3
    for i in range(n):
        wx = -l / 2 + l * (i + .5) / n
        if not enseigne or h > 5.6: fenetre(o, wx, f, zh, volets=volets, allume=allume or (g + i) % 3 > 0, graine=g + i)
        elif True: fenetre(o, wx, f, h - .78, .8, .8, volets=None, allume=True, fleurs=False)
        if store and abs(wx) > .8:
            boite((l / n - .75, .14, 1.45), bl, (wx * 1.12, f, 1.25), parent=o, r=.03); boite((l / n - .93, .17, 1.27), mat("#ffe9a8", .15, .9), (wx * 1.12, f - .01, 1.25), parent=o, r=.02)
        elif abs(wx) > .8 and l >= 4.6: fenetre(o, wx * 1.1, f, 1.6, .75, 1., volets=None, allume=True, graine=g + i + 5)
    for sx in (-1, 1):                       # côtés visibles depuis la rue
        s2 = vide(o, rot=(0, 0, sx * math.pi / 2))
        for yy in (-p * .22, p * .24): fenetre(s2, yy, -l / 2, zh, .85, 1.1, volets=volets, allume=True, graine=g)
    if store:
        N = int(l / .5)
        for i in range(N):
            c = store if i % 2 else "#fffaf0"; X = -l / 2 + l * (i + .5) / N
            boite((l / N, 1.25, .08), c, (X, f - .52, 2.6), (math.radians(26), 0, 0), o, .01); cone(l / N / 2, l / N / 2, .07, c, (X, f - 1.07, 2.3), (math.pi / 2, 0, 0), o, 12)
    if enseigne:
        zz = 3.35 if store else 3.1
        boite((l * .9, .2, .86), "#ffd21a", (0, f - .1, zz), parent=o, r=.06); boite((l * .9 - .14, .24, .72), col_enseigne, (0, f - .11, zz), parent=o, r=.05); texte(enseigne, .56, "#ffffff", (0, f - .25, zz), parent=o, largeur=l * .78)
    return o

def mairie(x, y):
    o = vide(loc=(x, y, 0)); mur = "#fff0d2"; bl = "#fffaf0"; f = -2.6
    boite((9.6, 5.2, 6), mur, (0, 0, 3), parent=o, r=.04); boite((10.2, 5.8, .5), "#c9bca8", (0, 0, .25), parent=o)
    for i in range(3): boite((4.6 - i * .5, .6, .2), "#ded2bd", (0, f - 1.6 + i * .5, .1 + i * .18), parent=o, r=.02)
    for sx in (-1.9, -.95, .95, 1.9): cone(.24, .2, 3.6, bl, (sx, f - .7, .5), parent=o, n=20); boite((.6, .6, .2), bl, (sx, f - .7, 4.05), parent=o); boite((.6, .6, .2), bl, (sx, f - .7, .55), parent=o)
    boite((4.9, 1.5, .3), bl, (0, f - .5, 4.3), parent=o)
    for i in range(11): boite((.09, .09, .6), "#f2b81c", (-2.25 + i * .45, f - 1.15, 4.75), parent=o, r=.01)
    boite((4.7, .12, .1), "#f2b81c", (0, f - 1.15, 5.08), parent=o)
    boite((1.5, .16, 2.5), bl, (0, f, 1.75), parent=o); boite((1.2, .2, 2.3), "#1f3fae", (0, f - .01, 1.65), parent=o); boite((.05, .24, 2.3), "#16307f", (0, f - .01, 1.65), parent=o, r=.01)
    for i, wx in enumerate((-3.7, -2.7, 2.7, 3.7)):
        if i in (0, 3): fenetre(o, wx, f, 1.9, .9, 1.3, "#1f4fb8", graine=i)
        fenetre(o, (-3.6, -1.6, 1.6, 3.6)[i], f, 5., .85, 1.1, "#1f4fb8" if i in (0, 3) else None, graine=i)
    _toit(o, 9.6, 5.2, 6, 2.6, "#1f4fb8"); k = ("pignonM",)
    if k not in _mesh:
        me = bpy.data.meshes.new("pm"); me.from_pydata([(-4.8, -2.6, 0), (4.8, -2.6, 0), (0, -2.6, 2.6), (-4.8, 2.6, 0), (4.8, 2.6, 0), (0, 2.6, 2.6)], [], [(0, 1, 2), (4, 3, 5), (0, 2, 5, 3), (1, 4, 5, 2)]); _mesh[k] = me
    _obj(_mesh[k], mur, o, (0, 0, 6), (0, 0, 0)); boite((9.7, .2, .24), bl, (0, f - .03, 6), parent=o)
    cone(.72, .72, .14, "#1f3fae", (0, f + .02, 7.1), (math.pi / 2, 0, 0), o); cone(.6, .6, .18, "#ffffff", (0, f + .02, 7.1), (math.pi / 2, 0, 0), o)
    boite((.07, .06, .42), "#17171c", (0, f - .19, 7.26), parent=o, r=.01); boite((.32, .06, .07), "#17171c", (.13, f - .19, 7.1), parent=o, r=.01)
    boite((2.9, .2, .72), "#1f3fae", (0, f - 1.25, 4.3), parent=o); texte("MAIRIE", .56, "#ffffff", (0, f - 1.37, 4.3), parent=o)
    for sx in (-2.9, 2.9):
        cone(.05, .05, 2.2, "#d8d8dc", (sx, f - .3, 3.2), (.5, 0, 0), o)
        for i, c in enumerate(("#1f3fae", "#ffffff", "#d8202c")): boite((.36, .05, .8), c, (sx - .36 + i * .36, f - 1.35, 4.75), parent=o, r=.01)
    return o

def arche(txt, y, l=9., z=5.4, c="#d8202c"):
    for sx in (-1, 1): boite((.42, .42, z + 1), c, (sx * l / 2, y, (z + 1) / 2)); boite((.8, .8, .5), "#fffaf0", (sx * l / 2, y, .25)); boule(.32, "#ffd21a", (sx * l / 2, y, z + 1.25))
    boite((l + .4, .3, 1.35), "#ffd21a", (0, y, z + .3)); boite((l + .1, .36, 1.1), c, (0, y, z + .3)); texte(txt, .85, "#fff3c9", (0, y - .21, z + .3), largeur=l * .86)
    for sx in (-1, 1):
        for i, k in enumerate(("#ff4f7b", "#25b7f0", "#ffd21a")): b = boule(.36, k, (sx * (l / 2 + .15) + (i - 1) * .42, y - .35, z - .55 - .3 * (i % 2))); b.scale = (1, 1, 1.2)

def jardiniere(x, y, l=2., rot=0, graine=0):
    o = vide(loc=(x, y, 0), rot=(0, 0, math.radians(rot))); R = random.Random(graine); boite((l, .75, .5), "#8a4f28", (0, 0, .25), parent=o); boite((l - .15, .6, .12), "#4a2a16", (0, 0, .5), parent=o, r=.02)
    for i in range(int(l * 3.5)):
        X = -l / 2 + .2 + (l - .4) * i / (l * 3.5 - 1); Y = .17 * (-1) ** i; h = R.uniform(.3, .5); boite((.06, .06, h), "#2f9a34", (X, Y, .5 + h / 2), parent=o, r=.01); boite((.22, .22, .2), FLEURS[(i + graine) % 5], (X, Y, .55 + h), (0, 0, i), o, .07)

def etagere(x, y, l=3., h=3.6, graine=0, rot=0):
    """Bibliothèque pleine de livres colorés."""
    o = vide(loc=(x, y, 0), rot=(0, 0, math.radians(rot))); R = random.Random(graine); boite((l, .5, h), "#7a4524", (0, .1, h / 2), parent=o); n = int(h / .9)
    for j in range(n):
        z = .12 + j * (h - .1) / n; boite((l, .62, .1), "#8f5530", (0, 0, z), parent=o, r=.02); X = -l / 2 + .12
        while X < l / 2 - .3:
            w, k = R.uniform(.13, .24), R.uniform(.48, .68); boite((w, .3, k), R.choice(HAUTS), (X + w / 2, -.16, z + .05 + k / 2), parent=o, r=.015); X += w + .015

def plante(x, y, e=1.):
    o = vide(loc=(x, y, 0)); o.scale = [e] * 3; cone(.3, .42, .65, "#d8693a", (0, 0, 0), parent=o)
    for i in range(9): a = i * 2.4; boite((.24, .08, 1.15), "#2f9a34" if i % 2 else "#45b548", (.25 * math.cos(a), .25 * math.sin(a), 1.15), (.45 * math.sin(a), .45 * math.cos(a), a), o, .04)

def fige():
    """Réunit tout le décor déjà posé en un seul maillage : à appeler avant de créer les personnages."""
    import numpy as np
    sc = bpy.context.scene; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    L = [o for o in sc.objects if o.type in ("MESH", "FONT") and o.visible_shadow and len(o.material_slots) == 1 and not o.material_slots[0].material.name.startswith("sol")]
    return _fusion(L, dg)

def soude(pivot):
    """Réunit en un maillage tout ce qui est accroché à un pivot (hors autres pivots) : moins d'objets à animer."""
    bpy.context.view_layer.update(); L = [o for o in pivot.children if o.type in ("MESH", "FONT") and o.visible_shadow]
    if len(L) > 1: _fusion(L, bpy.context.evaluated_depsgraph_get(), pivot)

def _fusion(L, dg, pivot=None):
    import numpy as np
    inv = np.array(pivot.matrix_world.inverted(), np.float32) if pivot else np.eye(4, dtype=np.float32)
    def lit(me):
        V, F, C = len(me.vertices), len(me.polygons), len(me.loops)
        g = lambda col, att, n, t: (lambda a: (col.foreach_get(att, a), a)[1])(np.empty(n, t))
        sh = me.attributes.get("sharp_edge"); e = g(me.edges, "vertices", 2 * len(me.edges), np.int32); q = g(me.edges, "use_edge_sharp", len(me.edges), bool)
        return (g(me.vertices, "co", 3 * V, np.float32).reshape(-1, 3), g(me.loops, "vertex_index", C, np.int32), g(me.polygons, "loop_total", F, np.int32),
                g(me.polygons, "use_smooth", F, bool), e.reshape(-1, 2)[q])
    cache, mats, P = {}, {}, []; nv = 0
    for o in L:
        if o.type == "MESH": d = cache.get(o.data.name) or cache.setdefault(o.data.name, lit(o.data))
        else: e = o.evaluated_get(dg); d = lit(e.to_mesh()); e.to_mesh_clear()
        M = inv @ np.array(o.matrix_world, np.float32); m = o.material_slots[0].material; k = mats.setdefault(m, len(mats))
        P.append((d[0] @ M[:3, :3].T + M[:3, 3], d[1] + nv, d[2], d[3], d[4] + nv, np.full(len(d[2]), k, np.int32))); nv += len(d[0])
    co, li, lt, sm, sh, mi = (np.concatenate(x) for x in zip(*P))
    me = bpy.data.meshes.new("decor"); me.vertices.add(len(co)); me.vertices.foreach_set("co", co.ravel()); me.loops.add(len(li)); me.loops.foreach_set("vertex_index", li)
    me.polygons.add(len(lt)); me.polygons.foreach_set("loop_start", np.concatenate([[0], np.cumsum(lt)[:-1]]).astype(np.int32))
    me.polygons.foreach_set("material_index", mi); me.polygons.foreach_set("use_smooth", sm); me.update(calc_edges=True)
    n = len(co); E = np.empty(2 * len(me.edges), np.int32); me.edges.foreach_get("vertices", E); E = np.sort(E.reshape(-1, 2), 1).astype(np.int64); sh = np.sort(sh, 1).astype(np.int64)
    me.edges.foreach_set("use_edge_sharp", np.isin(E[:, 0] * n + E[:, 1], sh[:, 0] * n + sh[:, 1]))
    for m in mats: me.materials.append(m)
    _link(bpy.data.objects.new("decor", me), pivot)
    bpy.data.batch_remove(L)
    return len(L), len(lt)

def panneau(x, y, lignes, l=4., h=2.6, z=1.2, rot=0, fond="#fff6e0", bord="#c4242c", pieds="#7a4a28"):
    """lignes = [(texte, taille, couleur)]"""
    o = vide(loc=(x, y, 0), rot=(0, 0, math.radians(rot)))
    for sx in (-l * .36, l * .36): boite((.18, .18, z + h / 2), pieds, (sx, .1, (z + h / 2) / 2), parent=o)
    boite((l + .3, .14, h + .3), bord, (0, 0, z + h / 2), parent=o); boite((l, .16, h), fond, (0, -.03, z + h / 2), parent=o, r=.03)
    tot = sum(s for _, s, _ in lignes) * 1.25; yy = z + h / 2 + tot / 2
    for s, ta, c in lignes: yy -= ta * .625; texte(s, ta, c, (0, -.13, yy), parent=o, largeur=l * .9); yy -= ta * .625
    return o

def lampadaire(x, y, allume=False):
    cone(.26, .2, .4, "#1b1b20", (x, y, 0)); cone(.09, .07, 3.9, "#1b1b20", (x, y, 0)); boite((.62, .62, .1), "#1b1b20", (x, y, 3.9)); boite((.46, .46, .62), mat("#ffdf8a", .3, 9 if allume else 1.6), (x, y, 4.25), r=.05)
    cone(.46, .1, .32, "#1b1b20", (x, y, 4.56), (0, 0, math.pi / 4), n=4)
    for sx in (-1, 1): boule(.24, "#ff6f9d" if sx < 0 else "#ffd21a", (x + sx * .3, y - .05, 2.9)); boule(.2, "#2f9a34", (x + sx * .14, y, 2.8))

def fanions(a, b, n=12, creux=.8):
    A, B = Vector(a), Vector(b); ang = math.atan2(B.y - A.y, B.x - A.x)
    for i in range(n):
        k = (i + .5) / n; p = A.lerp(B, k); p.z -= creux * 4 * k * (1 - k)
        cone(.2, 0, .42, HAUTS[i % 6], p, (math.pi, 0, ang + math.pi / 4), n=4).scale = (1, .25, 1)

def fontaine(x=0, y=0):
    cone(2.1, 2.1, .5, "#e8dcc0", (x, y, 0)); cone(1.85, 1.85, .06, mat("#25c3e6", .1), (x, y, .47))
    cone(1.15, 1.15, .95, "#e8dcc0", (x, y, 0)); cone(.95, .95, .06, mat("#25c3e6", .1), (x, y, .92)); cone(.35, .3, 1.6, "#e8dcc0", (x, y, 0))

def estrade(x, y, l=5, p=3, h=.7, c="#efe6d2"): boite((l, p, h), c, (x, y, h / 2)); boite((l * .4, .6, h / 2), c, (x, y - p / 2 - .3, h / 4))
def pupitre(x, y, z=0, c="#8a4f28"): boite((1.1, .6, 1.25), c, (x, y, z + .62)); boite((1.3, .8, .1), c, (x, y, z + 1.28))
def banc(x, y, rot=0, c="#7a4a28"):
    o = vide(loc=(x, y, 0), rot=(0, 0, math.radians(rot))); boite((2.6, .8, .16), c, (0, 0, .8), parent=o); boite((2.6, .14, .8), c, (0, .4, 1.35), parent=o)
    for sx in (-1, 1): boite((.16, .7, .75), "#2a2a30", (sx, 0, .38), parent=o)
def canape(x, y, rot=0, c="#e2502c"):
    o = vide(loc=(x, y, 0), rot=(0, 0, math.radians(rot))); boite((4, 1.5, .85), c, (0, 0, .43), parent=o, r=.15); boite((4, .5, 1.9), c, (0, .7, .95), parent=o, r=.18)
    for sx in (-2, 2): boite((.5, 1.6, 1.3), c, (sx, 0, .65), parent=o, r=.18)
    for sx in (-.9, .9): boite((1.7, 1.2, .25), "#fbeedd", (sx, -.1, .92), parent=o, r=.1)
def table(x, y, l=2.6, p=1.3, h=1.35, c="#fbf7ee"):
    boite((l, p, .14), c, (x, y, h))
    for sx in (-1, 1):
        for sy in (-1, 1): boite((.14, .14, h), c, (x + sx * (l/2 - .15), y + sy * (p/2 - .15), h / 2), r=.03)
def piece(l=9, p=8, h=5.5, mur="#f7dcae", sol_mat=None, fenetre=True, nuit=False):
    """Intérieur ouvert vers -Y ; mur du fond en y=p/2."""
    boite((l, p * 2, .1), sol_mat or parquet(), (0, -p / 2, -.05), r=0); boite((l, .2, h), mat(mur, .8), (0, p / 2, h / 2), r=0)
    for sx in (-1, 1): boite((.2, p, h), mat(mur, .8), (sx * l / 2, 0, h / 2), r=0)
    boite((l, .1, .3), "#fbf7ee", (0, p / 2 - .13, .15), r=.02)
    boite((l, p * 2, .1), mat("#fff6e6", .8), (0, -p / 2, h), r=0).visible_shadow = False   # plafond : laisse passer le soleil
    if fenetre:
        boite((2.1, .12, 2.1), "#fbfbf6", (-l * .25, p / 2 - .12, 3.2)); boite((1.8, .14, 1.8), mat("#16245c" if nuit else "#bfe8ff", .3, .15 if nuit else 1.6), (-l * .25, p / 2 - .13, 3.2), r=.02)
        boite((.08, .16, 1.8), "#fbfbf6", (-l * .25, p / 2 - .14, 3.2), r=.01); boite((1.8, .16, .08), "#fbfbf6", (-l * .25, p / 2 - .14, 3.2), r=.01)

# ------------------------------------------------------------------ accessoires
def dans_main(p, i, fabrique):
    """fabrique(parent) construit l'objet dans la main i (0 gauche écran, 1 droite)."""
    fabrique(vide(p.bras[i][1], (0, 0, -.52)))
def enceinte(x=0, y=0, z=0, e=1., rot=0, parent=None):
    o = vide(parent, (x, y, z), (0, 0, math.radians(rot))); o.scale = [e] * 3
    boite((1.1, .8, 1.7), "#17171c", (0, 0, .85), parent=o)
    for zz, r in ((.58, .4), (1.3, .24)):
        cone(r, r, .06, "#4a4a55", (0, -.38, zz), (math.pi / 2, 0, 0), o); cone(r * .72, r * .5, .08, "#e8463c", (0, -.4, zz), (math.pi / 2, 0, 0), o)
    return o
def tasty(parent=None, loc=(0, 0, 0), e=1.):
    """Barquette : riz blanc, poulet croustillant, sauce."""
    o = vide(parent, loc); o.scale = [e] * 3; R = random.Random(4)
    boite((1.1, .8, .28), "#1c1c20", (0, 0, .14), parent=o); boite((.98, .68, .16), "#fdf8ea", (0, 0, .27), parent=o)
    for i in range(12): boite((.24, .2, .17), R.choice(["#e08a2a", "#d2741c", "#eda03c"]), (R.uniform(-.36, .36), R.uniform(-.22, .22), .4 + R.random() * .08), (R.random(), R.random(), R.random() * 3), o, .05)
    for i in range(4): boite((.05, .55, .04), "#fff3c9", (-.3 + i * .2, 0, .52), (0, 0, .5), o, .02)
    return o
def sac_argent(parent=None, loc=(0, 0, 0), e=1.):
    o = vide(parent, loc); o.scale = [e] * 3; boule(.45, "#c79a5b", (0, 0, .4), o); cone(.16, .26, .28, "#c79a5b", (0, 0, .76), parent=o); cone(.19, .19, .07, "#7a4a28", (0, 0, .78), parent=o)
    texte("€", .5, "#2c7a34", (0, -.46, .4), parent=o); return o

# ------------------------------------------------------------------ particules (procédurales)
class Particules:
    """Gerbe de petits objets : confettis, billets, gouttes. Explose à t0 depuis org."""
    def __init__(s, org, t0, n=40, cols=HAUTS, dim=(.13, .02, .1), v=6., dirn=(0, 0, 1), cone_=.9, g=6., graine=5):
        R = random.Random(graine); s.t0, s.g, s.o = t0, g, Vector(org); s.p = []
        for i in range(n):
            d = Vector(dirn) + Vector([R.uniform(-cone_, cone_) for _ in range(3)]); d.normalize()
            s.p.append((boite(dim, cols[i % len(cols)], r=.01), d * v * R.uniform(.4, 1.1), R.uniform(3, 11), R.random() * 6))
    def anim(s, t):
        u = t - s.t0
        for o, v, w, f in s.p:
            o.hide_render = u < 0
            if u >= 0:
                q = s.o + v * ((1 - math.exp(-1.4 * u)) / 1.4) + Vector((0, 0, -s.g * u * u * .22)); q.z = max(q.z, .03)
                o.location = q; o.rotation_euler = (0, 0, f) if q.z <= .03 else (w * u + f, w * u * .7, f)

# ------------------------------------------------------------------ lumière / caméra / rendu
AMBIANCES = {  # soleil (couleur, force, élévation, azimut), ciel haut, ciel bas, ambiance
    "jour":      ("#ffe9c0", 4.5, 46, -40, "#0560e6", "#5db4fa", "#a9ccff", .42),
    "couchant":  ("#ffb878", 3.7, 34, -30, "#4a3aa0", "#ffa35c", "#c79ad0", .62),
    "nuit":      ("#7f9cff", 1.0, 50, 35, "#070b30", "#24307c", "#4358b8", .32),
    "gris":      ("#dfe6ee", 2.4, 60, -20, "#77828e", "#b9c0c6", "#c3ccd6", .85),
    "interieur": ("#ffe6bd", 1.6, 52, -28, "#bfe8ff", "#bfe8ff", "#ffe3c0", .75),
}
def ambiance(nom):
    c, f, el, az, haut, bas, amb, fa = AMBIANCES[nom]
    L = bpy.data.lights.new("soleil", "SUN"); L.color = rgb(c)[:3]; L.energy = f; L.angle = math.radians(2.2)
    _link(bpy.data.objects.new("soleil", L), rot=(math.radians(90 - el), 0, math.radians(az)))
    w = bpy.data.worlds.new("ciel"); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    N = nt.nodes.new; lk = nt.links.new
    co, sep, ra, lp, mx, b1, b2, out = (N("ShaderNode" + n) for n in ("TexCoord", "SeparateXYZ", "ValToRGB", "LightPath", "MixShader", "Background", "Background", "OutputWorld"))
    ra.color_ramp.elements[0].color = rgb(bas); ra.color_ramp.elements[1].color = rgb(haut); ra.color_ramp.elements[1].position = .42
    lk(co.outputs["Generated"], sep.inputs[0]); lk(sep.outputs["Z"], ra.inputs[0]); lk(ra.outputs[0], b2.inputs[0])
    b1.inputs[0].default_value = rgb(amb); b1.inputs[1].default_value = fa
    lk(lp.outputs["Is Camera Ray"], mx.inputs[0]); lk(b1.outputs[0], mx.inputs[1]); lk(b2.outputs[0], mx.inputs[2]); lk(mx.outputs[0], out.inputs[0])

def contre_jour(force=1.6, c="#cfe4ff", az=155, el=28):
    """Lumière arrière : liseré clair qui détache les personnages du décor."""
    L = bpy.data.lights.new("contre", "SUN"); L.color = rgb(c)[:3]; L.energy = force; L.angle = math.radians(6)
    _link(bpy.data.objects.new("contre", L), rot=(math.radians(90 - el), 0, math.radians(az)))

def lampe(loc, force=120, c="#ffd9a0", r=.6):
    L = bpy.data.lights.new("l", "POINT"); L.color = rgb(c)[:3]; L.energy = force; L.shadow_soft_size = r
    return _link(bpy.data.objects.new("l", L), loc=loc)

class Camera:
    """cam = Camera([(t, (pos), (cible), focale), ...], secousse=[(t0, force, durée)])"""
    def __init__(s, cles, secousse=(), lineaire=False, flou=None):
        s.k, s.sec, s.lin, s.flou = cles, secousse, lineaire, flou     # flou = ouverture (petit nombre : fond plus flou)
        d = bpy.data.cameras.new("cam"); d.clip_end = 400; d.sensor_fit = "VERTICAL"; d.sensor_height = 36
        s.o = _link(bpy.data.objects.new("cam", d)); bpy.context.scene.camera = s.o
    def anim(s, t):
        K = s.k; p, c, f = K[-1][1:] if t >= K[-1][0] else K[0][1:]
        for a, b in zip(K, K[1:]):
            if a[0] <= t < b[0]:
                k = (t - a[0]) / (b[0] - a[0]); k = k if s.lin else 1 - (1 - k) ** 2.2   # départ vif, arrivée douce
                p = Vector(a[1]).lerp(Vector(b[1]), k); c = Vector(a[2]).lerp(Vector(b[2]), k); f = a[3] + (b[3] - a[3]) * k
        p, c = Vector(p), Vector(c)
        for t0, fo, du in s.sec:
            if t0 <= t < t0 + du:
                q = fo * (1 - (t - t0) / du); d = Vector((math.sin(t * 71), 0, math.sin(t * 93 + 1))) * q; p += d; c += d * .6
        s.o.location = p; s.o.rotation_euler = (c - p).to_track_quat("-Z", "Y").to_euler(); s.o.data.lens = f
        if s.flou: q = s.o.data.dof; q.use_dof = True; q.focus_distance = (c - p).length; q.aperture_fstop = s.flou

class Plan:
    """Un plan = une scène + une durée. Tout objet ayant .anim(t) est animé."""
    def __init__(s, *objs, libre=None): s.objs, s.libre = objs, libre
    def anim(s, t):
        for o in s.objs:
            for q in (o if isinstance(o, (list, tuple)) else [o]): q.anim(t)
        if s.libre: s.libre(t)

def reglages(w=720, h=1280, ech=5, fin=False):
    sc = bpy.context.scene; r = sc.render; r.engine = "CYCLES"; c = sc.cycles
    c.device = "CPU"; c.samples = ech; c.use_adaptive_sampling = True; c.adaptive_threshold = .05
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_prefilter = "FAST"
    c.denoising_quality = "FAST"; c.max_bounces = 2; c.diffuse_bounces = 1; c.glossy_bounces = 1; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False
    if fin: c.denoising_quality = "HIGH"; c.pixel_filter_type = "BLACKMAN_HARRIS"; c.filter_width = 1.15; c.use_light_tree = False      # plus net, et 30 % plus rapide avec peu de lampes
    c.sample_clamp_indirect = 3; r.use_persistent_data = True
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"
    r.image_settings.file_format = "PNG"; r.image_settings.compression = 15
