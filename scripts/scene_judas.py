"""N'OUVRE PAS, plan du judas (anime, 12 i/s).
Usage : python scene_judas.py dossier largeur hauteur echantillons threads bouche.json image [image...]
Les images deja rendues sont sautees : on peut relancer apres une coupure."""
import bpy, json, math, os, random, sys, time
from mathutils import Vector
out = sys.argv[1]; W, H, SPP, THREADS = map(int, sys.argv[2:6])
mouth_env = json.load(open(sys.argv[6])); frames = [int(f) for f in sys.argv[7:]]
FPS = 12
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, col, rough=.5, sss=0, bump=0, scale=40, metal=0, emit=0, spots=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (1, .3, .15)
        b.inputs['Subsurface Scale'].default_value = .03
    if emit:
        b.inputs['Emission Color'].default_value = (*col, 1)
        b.inputs['Emission Strength'].default_value = emit
    if bump or spots:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = 8
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        if bump:
            bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
            bp.inputs['Distance'].default_value = .01
            nt.links.new(n.outputs[0], bp.inputs['Height'])
            nt.links.new(bp.outputs[0], b.inputs['Normal'])
        if spots:
            r = nt.nodes.new('ShaderNodeValToRGB')
            r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65
            r.color_ramp.elements[0].color = (*spots, 1); r.color_ramp.elements[1].color = (*col, 1)
            nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    return m

def finish(o, m, sub=0):
    o.data.materials.append(m)
    if o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
    if sub: o.modifiers.new('s', 'SUBSURF').render_levels = sub
    return o

def ball(loc, sc3, m, seg=48, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = sc3; return finish(o, m)

def box(loc, dim, m, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.scale = dim
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    return o

def strands(lines, radius, m, taper=True):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = radius; c.bevel_resolution = 1
    c.resolution_u = 4
    for pts in lines:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            s.points[i].co = (*p, 1); s.points[i].radius = (1 - .8 * (i / (len(pts) - 1)) ** 3) if taper else 1
    o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); c.materials.append(m); return o

g = lambda x, s: math.exp(-(x / s) ** 2)
# ---- visage (face vers -Y), sculpte par deformation d'une sphere
skin = mat('skin', (.72, .42, .31), .42, sss=.35, bump=.12, scale=160)
C = Vector((0, -.02, 1.575))
def face(x, y, z):
    """point unitaire -> point de tete"""
    X, Y, Z = x * .098, y * .115, z * .145
    if z < 0: X *= 1 - .36 * (-z) ** 1.5; Y *= 1 - .12 * (-z)
    if y < 0:
        f = -y
        low = .055 if z < -.2 else .12                                               # dessous du nez net
        ridge = 1 / (1 + math.exp(-(z + .24) / .025)) / (1 + math.exp((z - .12) / .07))
        Y -= (.012 + .016 * max(0, min(1, (.15 - z) / .35))) * g(x, .10) * ridge      # arete
        Y -= .020 * g(x, .145) * g(z + .2, low)                                      # bout
        Y -= .017 * (g(x - .185, .07) + g(x + .185, .07)) * g(z + .225, .06)         # ailes
        for s in (-1, 1):
            Y += .020 * g(x - s * .42, .2) * g(z - .07, .14)                         # orbites
            Y -= .012 * g(x - s * .52, .22) * g(z + .2, .18)                         # pommettes
        Y -= .007 * g(z - .33, .1) * g(x, .7)                                        # arcade
        Y -= .012 * g(x, .25) * g(z + .88, .16)                                      # menton
    return Vector((X, Y, Z))
bpy.ops.mesh.primitive_uv_sphere_add(segments=256, ring_count=160)
head = bpy.context.object
for v in head.data.vertices: v.co = face(*v.co)
head.location = C; finish(head, skin)
def surf(x, z, off=0):
    y = -math.sqrt(max(0, 1 - x * x - z * z)); p = face(x, y, z); return C + p + Vector((0, -off, 0))

# yeux trop grands ouverts
lids = []
white = mat('white', (.85, .82, .78), .08); iris = mat('iris', (.10, .28, .30), .1); black = mat('black', (.002, .002, .002), .05)
for s in (-1, 1):
    e = C + Vector((s * .040, -.083, .010))
    ball(e, (.0215,) * 3, white)
    d = Vector((-s * .03, -1, -.02)).normalized()
    d = Vector((-s * .06, -1, -.03)).normalized(); rot = d.to_track_quat('Z', 'Y').to_euler()
    ball(e + d * .0165, (.0102, .0102, .0062), iris, 32, rot)
    ball(e + d * .0210, (.0046, .0046, .0024), black, 24, rot)
    for upper in (1, 0):                                                             # paupieres
        vs, fs, edge = [], [], []; n, m = 32, 10
        t0, t1 = (36, 125) if upper else (-27, -120)
        pt = lambda R, ph, th: (R * math.cos(ph), -R * math.sin(ph) * math.cos(th), R * math.sin(ph) * math.sin(th))
        for i in range(n + 1):
            ph = math.pi * (.02 + .96 * i / n)
            for k in range(m + 1): vs.append(pt(.0243, ph, math.radians(t0 + (t1 - t0) * k / m)))
            edge.append(Vector(pt(.0245, ph, math.radians(t0))))
        for i in range(n):
            for k in range(m): q = i * (m + 1) + k; fs.append((q, q + 1, q + m + 2, q + m + 1))
        me = bpy.data.meshes.new('lid'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('lid', me)
        sc.collection.objects.link(o); finish(o, skin); o.location = e
        rim = strands([edge], .0011, skin, False); rim.location = e; lids.append((o, upper)); lids.append((rim, upper))
        if upper:
            cils = []
            for i in range(3, 30):
                q = edge[i]; u = (i - 16) / 16
                cils.append([q, q + Vector((u * .002, -.003, .001)), q + Vector((u * .005, -.005, .0045))])
            o = strands(cils, .0004, black); o.location = e; lids.append((o, 1))
brow = mat('hair', (.035, .016, .009), .35)
bl = []
for s in (-1, 1):
    for i in range(130):
        t = random.random(); x = s * (.16 + .42 * t); z = .40 + .07 * math.sin(t * 2.6) + random.uniform(-.018, .018)
        bl.append([surf(x, z, .0005), surf(x + s * .035, z + .02, .003), surf(x + s * .075, z + .01, .001)])
strands(bl, .0006, brow)

# narines
for s in (-1, 1): ball(surf(s * .095, -.262, -.0012), (.0050, .0045, .0026), mat('narine', (.02, .004, .003), .7), 24, (0, s * .35, 0))

# sourire beaucoup trop large
lip = mat('lip', (.42, .08, .075), .3, sss=.2); gum = mat('mouth', (.03, .004, .004), .4); tooth = mat('tooth', (.8, .74, .6), .15)
XS = [-1 + i / 24 for i in range(49)]
def mouth_shape(smile, talk):
    w = .36 + .24 * smile; c = .30 + .30 * smile
    up, lo = .018 + .05 * smile + .012 * talk, .018 + .045 * smile + .085 * talk
    arc = lambda x: math.sqrt(max(0, 1 - (x / w) ** 2))
    mid = lambda x: -.53 + c * x * x
    return w, (lambda x: mid(x) + up * arc(x)), (lambda x: mid(x) - lo * arc(x))
me = bpy.data.meshes.new('m'); me.from_pydata([(0, 0, 0)] * 98, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(48)])
cavity = bpy.data.objects.new('m', me); sc.collection.objects.link(cavity); finish(cavity, gum)
lips = strands([[(0, 0, 0)] * 49, [(0, 0, 0)] * 49], .0036, lip, False)
teeth = []
bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16); proto = bpy.context.object
for v in proto.data.vertices: v.co = [math.copysign(abs(q) ** .55, q) for q in v.co]
finish(proto, tooth)
for i in range(-7, 8):
    for upper in (1, 0):
        o = bpy.data.objects.new('t', proto.data); sc.collection.objects.link(o); teeth.append((o, i * .071 + (0 if upper else .03), upper))
bpy.data.objects.remove(proto)
def set_mouth(smile, talk):
    w, top, bot = mouth_shape(smile, talk)
    for i, u in enumerate(XS):
        x = u * w; a, b = surf(x, top(x), .0016), surf(x, bot(x), .0016)
        cavity.data.vertices[2 * i].co = a; cavity.data.vertices[2 * i + 1].co = b
        for sp, q in zip(lips.data.splines, (a, b)):
            sp.points[i].co = (*q, 1); sp.points[i].radius = .45 + .75 * math.sqrt(max(0, 1 - u * u))
    cavity.data.update()
    for o, x, upper in teeth:
        gap = (top(x) - bot(x)) * .145 if abs(x) < w else 0
        h = min(.0100, .60 * gap) if upper else min(.0075, .40 * gap)
        if h < .0012: o.scale = (1e-5,) * 3; continue
        z = top(x) - h / 2 / .145 if upper else bot(x) + h / 2 / .145
        o.location = surf(x, z, .0008); o.scale = (.0034, .0026, h / 2); o.rotation_euler = (0, 0, x * .9)

# cheveux longs, mouilles
hl = []; TS = [.435 * i / 14 for i in range(15)] + [.435 + .565 * i / 7 for i in range(1, 8)]
for i in range(5200):
    a = random.uniform(-math.pi, math.pi); L = random.uniform(.36, .46); front = math.cos(a) # a=0 -> avant
    side = 1 if a > 0 else -1
    pts = []
    for t in TS:
        ph = min(t * 2.3, 1) * math.pi / 2
        aa = a if abs(a) > 1.0 else side * (abs(a) * .1 + 1.0 + .25 * abs(a)) * min(1, .25 + t * 3)
        rr = 1.05 + .05 * random.random()
        x = math.sin(aa) * math.sin(ph) * .104 * rr; y = -math.cos(aa) * math.sin(ph) * .122 * rr
        z = math.cos(ph) * .152 * rr + .012
        drop = max(0, t - .435) / .565
        z -= drop * L; x *= 1 + .12 * drop; y *= 1 - .1 * drop
        pts.append(C + Vector((x + .003 * math.sin(i + t * 9), y, z)))
    hl.append(pts)
strands(hl, .00085, brow)

head_parts = [o for o in sc.objects]
# corps : manteau d'une seule piece, epaules tombantes
ball((0, .01, 1.45), (.047, .047, .12), skin)
coat = mat('coat', (.16, .012, .016), .75, bump=.35, scale=90)
prof = [(1.43, .055, .055), (1.40, .078, .070), (1.37, .115, .082), (1.335, .158, .092), (1.295, .190, .100), (1.24, .208, .108),
        (1.15, .212, .112), (1.0, .208, .112), (.8, .212, .118), (.5, .235, .135), (.1, .27, .16)]
vs, fs = [], []; N = 96
for z, rx, ry in prof:
    for i in range(N):
        a = 2 * math.pi * i / N; fold = .006 * math.sin(11 * a) * max(0, 1.1 - z)
        vs.append((math.sin(a) * (rx + fold), .025 - math.cos(a) * (ry + fold), z))
for k in range(len(prof) - 1):
    for i in range(N): j = (i + 1) % N; fs.append((k * N + i, k * N + j, k * N + N + j, k * N + N + i))
me = bpy.data.meshes.new('coat'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('coat', me); sc.collection.objects.link(o); finish(o, coat, 1)
for s in (-1, 1):
    strands([[Vector((s * (.155 + .085 * math.sin(t * 1.6)), .025 - .03 * t, 1.275 - .62 * t)) for t in [i / 14 for i in range(15)]]], .052, coat, False)
strands([[Vector((-math.sin(a) * .066, .01 + math.cos(a) * .066, 1.415 + .030 * math.cos(a))) for a in [i * math.pi / 24 for i in range(49)]]], .020, coat, False)
for s in (-1, 1): ball((s * .155, .025, 1.275), (.052,) * 3, coat)
for z in (1.27, 1.17, 1.07): ball((0, -.083, z), (.0095, .004, .0095), black, 24)
body_parts = [o for o in sc.objects if o not in head_parts]

# ---- couloir d'immeuble
wall = mat('wall', (.20, .23, .17), .7, bump=.35, scale=6, spots=(.09, .085, .05))
wood = mat('wood', (.10, .045, .02), .35, bump=.15, scale=12); floor = mat('floor', (.10, .09, .08), .18, bump=.1, scale=8, spots=(.03, .025, .02))
brass = mat('brass', (.7, .45, .15), .25, metal=1); ceil = mat('ceil', (.3, .3, .27), .9)
box((0, 4, -.05), (2.2, 12, .1), floor); box((0, 4, 2.55), (2.2, 12, .1), ceil)
for s in (-1, 1):
    box((s * 1.1, 4, 1.25), (.1, 12, 2.6), wall); box((s * 1.04, 4, .5), (.04, 12, 1.0), wood); box((s * 1.03, 4, 1.02), (.07, 12, .05), wood, .01)
    for y in (1.6, 4.2, 6.8):
        box((s * 1.03, y, 1.05), (.06, 1.0, 2.1), wood, .01); box((s * .99, y, 1.5), (.04, .66, .8), wood, .02); box((s * .99, y, .55), (.04, .66, .7), wood, .02)
        ball((s * .96, y - .4, 1.0), (.03,) * 3, brass, 24)
box((0, 9.5, 1.3), (2.2, .1, 2.6), wall)
lampm = mat('lamp', (1, .72, .38), emit=14)
lamps = []
for y, e in ((2.6, 16), (6.2, 34)):
    ball((0, y, 2.46), (.13, .13, .05), lampm)
    l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = (1, .66, .34); l.shadow_soft_size = .12
    lamps.append((l, e)); o = bpy.data.objects.new('l', l); o.location = (0, y, 2.3); sc.collection.objects.link(o)
def area(loc, tgt, e, col, size):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.color = col; l.size = size
    lamps.append((l, e)); o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
area((-.50, -.42, 1.92), (0, -.1, 1.55), 5.5, (1, .88, .74), .10)
area((.7, .60, 1.8), (0, 0, 1.55), 14, (.15, .35, 1), .25)
area((-.7, .60, 1.8), (0, 0, 1.55), 9, (1, .12, .06), .25)

w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
cam.lens = 21; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36
co.location = (.02, -.50, 1.545); co.rotation_euler = (Vector((0, 0, 1.50)) - co.location).to_track_quat('-Z', 'Y').to_euler()
cam.dof.use_dof = True; cam.dof.focus_distance = .40; cam.dof.aperture_fstop = 5.6
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
sc.view_settings.view_transform = 'AgX'; sc.view_settings.exposure = .3
r.use_persistent_data = True; r.threads_mode = 'FIXED'; r.threads = THREADS; sc.cycles.max_bounces = 3

# ---- hierarchie et jeu
root = bpy.data.objects.new('root', None); neck = bpy.data.objects.new('neck', None)
for o in (root, neck): sc.collection.objects.link(o)
neck.location = (0, .01, 1.46); neck.parent = root
bpy.context.view_layer.update()
for o in head_parts: o.parent = neck; o.matrix_parent_inverse = neck.matrix_world.inverted()
for o in body_parts: o.parent = root
ease = lambda t, a, b: (lambda u: u * u * (3 - 2 * u))(max(0, min(1, (t - a) / (b - a))))
def pose(f):
    t = f / FPS
    smile = .35 + .65 * ease(t, 4.5, 6.2); talk = mouth_env[f] if f < len(mouth_env) else 0
    close = t >= 6.9                                                                  # collee au judas apres le noir
    set_mouth(smile, 0 if close else talk)
    blink = max(0, 1 - abs(t - 1.0) / .13, 1 - abs(t - 3.05) / .13)
    wide = ease(t, 4.3, 5.0)
    for o, upper in lids: o.rotation_euler = (math.radians((44 * blink - 9 * wide) if upper else (-8 * blink + 4 * wide)), 0, 0)
    tilt = 15 * ease(t, 4.6, 6.1) + 1.2 * math.sin(t * 1.7)
    neck.rotation_euler = (math.radians(1.5 * math.sin(t * 2.3) + 4 * talk), math.radians(6 if close else tilt), math.radians(2 * math.sin(t * 1.1)))
    root.location = (.004 * math.sin(t * 1.3), -.19 if close else -.02 * ease(t, 4.4, 6.4), (.006 if close else 0) + .0015 * math.sin(t * 2.1))
    co.location = (.02 + .0025 * math.sin(t * 2.9), -.50, 1.545 + .002 * math.sin(t * 3.7))
    cam.dof.focus_distance = .21 if close else .40
    k = 1 if t < 6.3 else (.12 if int(f) % 2 else .8) if t < 6.6 else 0 if t < 6.9 else .9 + .12 * math.sin(f * 2.4)
    for l, e in lamps: l.energy = e * k
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True)
    for f in frames:
        r.filepath = f'{out}/{f:04d}.png'
        if os.path.exists(r.filepath): continue
        t0 = time.time(); pose(f); bpy.ops.render.render(write_still=True); print('IMAGE', f, round(time.time() - t0, 1), flush=True)
