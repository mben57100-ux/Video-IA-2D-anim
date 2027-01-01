"""Scene test originale : vue par le judas, une femme sourit dans le couloir."""
import bpy, math, random, sys, time
from mathutils import Vector
out, W, H, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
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
white = mat('white', (.85, .82, .78), .08); iris = mat('iris', (.10, .28, .30), .1); black = mat('black', (.002, .002, .002), .05)
for s in (-1, 1):
    e = C + Vector((s * .040, -.083, .010))
    ball(e, (.0215,) * 3, white)
    d = Vector((-s * .03, -1, -.02)).normalized()
    d = Vector((-s * .06, -1, -.03)).normalized(); rot = d.to_track_quat('Z', 'Y').to_euler()
    ball(e + d * .0165, (.0102, .0102, .0062), iris, 32, rot)
    ball(e + d * .0210, (.0046, .0046, .0024), black, 24, rot)
    for up, (a0, a1, r) in {1: (.15, .85, .0045), 0: (1.12, 1.88, .0032)}.items():   # paupieres
        pts = [e + Vector((math.cos(math.pi * (a0 + (a1 - a0) * i / 24)) * .0225, -.0125,
               math.sin(math.pi * (a0 + (a1 - a0) * i / 24)) * .0165)) for i in range(25)]
        strands([pts], r, skin, False)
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
mz = lambda x: -.52 + .42 * x * x
xs = [-.5 + i / 40 for i in range(41)]
op = lambda x: .075 * math.sqrt(max(0, 1 - (x / .5) ** 2))
vs, fs = [], []
for x in xs: vs += [surf(x, mz(x) + op(x), .002), surf(x, mz(x) - op(x), .002)]
for i in range(40): fs.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
me = bpy.data.meshes.new('m'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('m', me); sc.collection.objects.link(o); finish(o, gum)
strands([[surf(x, mz(x) + op(x), .002) for x in xs], [surf(x, mz(x) - op(x), .002) for x in xs]], .0038, lip, False)
for i in range(-5, 6):
    x = i * .078
    for s in (-1, 1):
        h = op(x) * .0725
        if h > .001: ball(surf(x, mz(x) + s * op(x) * .46, .0005), (.0037, .0028, h * .95), tooth, 20)

# cheveux longs, mouilles
hl = []
for i in range(5200):
    a = random.uniform(-math.pi, math.pi); L = random.uniform(.36, .46); front = math.cos(a) # a=0 -> avant
    side = 1 if a > 0 else -1
    pts = []
    for k in range(15):
        t = k / 14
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

# corps : manteau
ball((0, .01, 1.45), (.047, .047, .12), skin)
coat = mat('coat', (.16, .012, .016), .75, bump=.5, scale=90)
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64); b = bpy.context.object
for v in b.data.vertices:
    x, y, z = v.co; w = .215 if z > .2 else .215 - .02 * (.2 - z)
    k = (1 - abs(z) ** 5) ** .5
    r = max(1e-4, math.hypot(x, y)); v.co = (x / r * w * k, y / r * .12 * k + .008 * math.sin(9 * math.atan2(y, x)) * (z < .3), z * .62)
b.location = (0, .03, .80); finish(b, coat)
for s in (-1, 1):
    strands([[Vector((s * (.17 + .07 * t), .03 - .02 * t, 1.33 - .62 * t)) for t in [i / 10 for i in range(11)]]], .052, coat, False)
strands([[Vector((math.sin(a) * .075, .01 - math.cos(a) * .075, 1.405 - .035 * math.cos(a))) for a in [i * math.pi / 16 for i in range(33)]]], .022, coat, False)

for s in (-1, 1): ball((s * .158, .03, 1.30), (.062, .060, .055), coat)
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
for y, e in ((2.6, 16), (6.2, 34)):
    ball((0, y, 2.46), (.13, .13, .05), lampm)
    l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = (1, .66, .34); l.shadow_soft_size = .12
    o = bpy.data.objects.new('l', l); o.location = (0, y, 2.3); sc.collection.objects.link(o)
def area(loc, tgt, e, col, size):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.color = col; l.size = size
    o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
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
r.filepath = out; t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER_SEC', round(time.time() - t, 1))
