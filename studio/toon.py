"""Petit kit cartoon 3D : matériaux toon, contours encrés, briques de personnages (Blender bpy + Cycles)."""
import bpy, math, random
from mathutils import Vector, Matrix
import addon_utils

MATS = {}
STYLE = 1     # 2 : rendu peint et sombre (volumes dégradés vers les bords, ombre franche, salissures douces)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable('cycles')
    MATS.clear()

def rgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

def ink():
    """Coque noire visible seulement par la caméra, face interne : c'est le contour."""
    if 'ink' in MATS: return MATS['ink']
    m = bpy.data.materials.new('ink'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    out, mix = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeMixShader')
    tr, em = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeEmission')
    em.inputs[0].default_value = rgb('#0b0708')
    geo, lp, ma = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeLightPath'), n.new('ShaderNodeMath')
    ma.operation = 'SUBTRACT'; ma.use_clamp = True
    l.new(lp.outputs['Is Camera Ray'], ma.inputs[0]); l.new(geo.outputs['Backfacing'], ma.inputs[1])
    l.new(ma.outputs[0], mix.inputs[0]); l.new(tr.outputs[0], mix.inputs[1]); l.new(em.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], out.inputs[0]); MATS['ink'] = m
    return m

def toon(color, tex=None, color2='#000000', scale=1.0, grime=.25, glow=0.0, gloss=0.0, fill=.10, img=None):
    if STYLE == 2: fill = fill * .7 if fill < .2 else fill * .8; gloss *= .6
    key = (color, tex, color2, scale, grime, glow, gloss, fill, img)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('toon'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    def new(t, **k):
        x = n.new(t)
        for a, v in k.items(): setattr(x, a, v)
        return x
    def mixc(fac, a, b, mode='MIX'):
        x = new('ShaderNodeMix', data_type='RGBA', blend_type=mode)
        for s, v in ((x.inputs[0], fac), (x.inputs[6], a), (x.inputs[7], b)):
            if hasattr(v, 'links'): l.new(v, s)
            else: s.default_value = v
        return x.outputs[2]
    co = new('ShaderNodeTexCoord').outputs['Object']
    def mapped(sc):
        x = new('ShaderNodeMapping'); x.inputs['Scale'].default_value = sc; l.new(co, x.inputs[0]); return x.outputs[0]
    def step(v, lo, hi):
        x = new('ShaderNodeMapRange'); l.new(v, x.inputs[0]); x.inputs[1].default_value = lo; x.inputs[2].default_value = hi; return x.outputs[0]
    def noise(vec, sc, det=3):
        x = new('ShaderNodeTexNoise'); l.new(vec, x.inputs['Vector']); x.inputs['Scale'].default_value = sc; x.inputs['Detail'].default_value = det; return x.outputs[0]
    c = rgb(color); c2 = rgb(color2)
    if tex == 'stripes':
        w = new('ShaderNodeTexWave', bands_direction='Z'); l.new(co, w.inputs[0]); w.inputs['Scale'].default_value = scale
        c = mixc(step(w.outputs[1], .48, .52), c, c2)
    elif tex == 'quilt':
        a = []
        for s in (1, -1):
            r = new('ShaderNodeMapping'); r.inputs['Rotation'].default_value = (0, s * math.pi / 4, 0); l.new(co, r.inputs[0])
            w = new('ShaderNodeTexWave', bands_direction='X'); l.new(r.outputs[0], w.inputs[0]); w.inputs['Scale'].default_value = scale
            a.append(step(w.outputs[1], .03, .0))
        c = mixc(a[0], c, c2); c = mixc(a[1], c, c2)
    elif tex == 'dots':
        v = new('ShaderNodeTexVoronoi'); l.new(mapped((scale,) * 3), v.inputs[0]); v.inputs['Randomness'].default_value = .35
        c = mixc(step(v.outputs[0], .30, .27), c, c2)
    elif tex == 'tiles':
        b = new('ShaderNodeTexBrick', offset=0.0); r = new('ShaderNodeMapping'); r.inputs['Rotation'].default_value = (math.pi / 2, 0, 0)
        l.new(co, r.inputs[0]); l.new(r.outputs[0], b.inputs[0])
        for k, v in (('Scale', scale), ('Mortar Size', .012), ('Brick Width', .5), ('Row Height', .5), ('Bias', -.2)): b.inputs[k].default_value = v
        b.inputs['Color1'].default_value = c; b.inputs['Color2'].default_value = c2; b.inputs['Mortar'].default_value = rgb('#15120f'); c = b.outputs[0]
    elif tex == 'losanges':                                            # tressage de la calotte, autour de l'axe Z
        sp = new('ShaderNodeSeparateXYZ'); l.new(co, sp.inputs[0])
        def ma(op, a, b=None):
            x = new('ShaderNodeMath', operation=op)
            for i_, v_ in enumerate((a, b)):
                if v_ is None: continue
                if hasattr(v_, 'links'): l.new(v_, x.inputs[i_])
                else: x.inputs[i_].default_value = v_
            return x.outputs[0]
        a_ = ma('MULTIPLY', ma('ARCTAN2', sp.outputs[0], sp.outputs[1]), scale / (2 * math.pi)); z_ = ma('MULTIPLY', sp.outputs[2], scale * .30)
        f = [ma('LESS_THAN', ma('ABSOLUTE', ma('SUBTRACT', ma('FRACT', ma(o_, a_, z_)), .5)), .27) for o_ in ('ADD', 'SUBTRACT')]
        c = mixc(ma('MULTIPLY', f[0], f[1]), c, c2)
    elif tex == 'checker':
        k = new('ShaderNodeTexChecker'); l.new(co, k.inputs[0]); k.inputs['Scale'].default_value = scale
        k.inputs[1].default_value = c; k.inputs[2].default_value = c2; c = k.outputs[0]
    elif tex == 'wood':
        f = noise(mapped((14 * scale, 14 * scale, .7 * scale)), 1, 2)
        c = mixc(step(f, .56, .60), c, c2)
    if grime and STYLE == 2:
        c = mixc(min(1, grime * 1.1), c, mixc(step(noise(co, 1.7, 5), .30, .70), (.50, .40, .36, 1), (1.08, 1.04, 1.0, 1)), 'MULTIPLY')
        if grime >= .2: c = mixc(step(noise(mapped((30, 30, 2.6)), 1, 2), .715, .735), c, mixc(.45, c, (.02, .01, .01, 1)))
    elif grime:
        c = mixc(grime, c, mixc(step(noise(co, 2.2, 6), .38, .62), (.35, .28, .26, 1), (1, 1, 1, 1)), 'MULTIPLY')
        fine = noise(mapped((26, 26, 2.2)), 1, 2)                     # petites hachures à l'encre
        c = mixc(step(fine, .695, .72), c, mixc(.65, c, (.02, .01, .01, 1)))
    if img:                                                            # image répétée, projetée à plat : img = (fichier, axes, taille)
        sp = new('ShaderNodeSeparateXYZ'); l.new(co, sp.inputs[0]); cb = new('ShaderNodeCombineXYZ')
        for i_, ax in enumerate(img[1]):
            d_ = new('ShaderNodeMath', operation='DIVIDE'); l.new(sp.outputs[ax], d_.inputs[0]); d_.inputs[1].default_value = img[2][i_]; l.new(d_.outputs[0], cb.inputs[i_])
        im = new('ShaderNodeTexImage'); im.image = bpy.data.images.load(img[0], check_existing=True); l.new(cb.outputs[0], im.inputs[0]); c = mixc(grime, im.outputs[0], mixc(step(noise(co, 1.1, 5), .3, .7), (.5, .42, .38, 1), (1, 1, 1, 1)), 'MULTIPLY')
    if STYLE == 2 and not glow:
        lw = new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; c = mixc(step(lw.outputs[1], .38, 1.05), c, (.34, .20, .22, 1), 'MULTIPLY')
    t = new('ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .78 if STYLE == 1 else .70; t.inputs['Smooth'].default_value = .10 if STYLE == 1 else .22
    e = new('ShaderNodeEmission'); e.inputs[1].default_value = fill + glow
    for s in (t.inputs[0], e.inputs[0]):
        if hasattr(c, 'links'): l.new(c, s)
        else: s.default_value = c
    add = new('ShaderNodeAddShader'); l.new(t.outputs[0], add.inputs[0]); l.new(e.outputs[0], add.inputs[1]); o = add.outputs[0]
    if gloss:
        g = new('ShaderNodeBsdfToon', component='GLOSSY'); g.inputs['Size'].default_value = .18; g.inputs['Smooth'].default_value = .05
        g.inputs[0].default_value = (gloss,) * 3 + (1,)
        a2 = new('ShaderNodeAddShader'); l.new(o, a2.inputs[0]); l.new(g.outputs[0], a2.inputs[1]); o = a2.outputs[0]
    l.new(o, new('ShaderNodeOutputMaterial').inputs[0]); MATS[key] = m
    return m

def finish(ob, mat, line=.018, parent=None, smooth=True):
    ob.data.materials.clear(); ob.data.materials.append(mat)
    if line:
        ob.data.materials.append(ink())
        s = ob.modifiers.new('contour', 'SOLIDIFY'); s.thickness = line; s.offset = 1
        s.use_flip_normals = True; s.material_offset = 1; s.use_rim = False
    if smooth:
        for p in ob.data.polygons: p.use_smooth = True
    if parent: ob.parent = parent
    return ob

def empty(loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new('pivot', None); bpy.context.collection.objects.link(e); e.location = loc; e.parent = parent
    return e

def bake(ob):
    """Applique l'échelle pour que le contour garde la même épaisseur partout."""
    s = Matrix.Diagonal((*ob.scale, 1)); ob.data.transform(s); ob.scale = (1, 1, 1)

def ball(loc, size, mat, line=.018, parent=None, rot=None, seg=40):
    size = (size,) * 3 if isinstance(size, (int, float)) else size
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc); o = bpy.context.object
    o.scale = size; bake(o)
    if rot is not None: o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = rot
    return finish(o, mat, line, parent)

def box(loc, size, mat, line=.018, parent=None, bevel=.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object
    o.scale = size; bake(o)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    return finish(o, mat, line, parent, smooth=False)

def tube(pts, r, mat, line=.018, parent=None, taper=None, res=8):
    """Tube lissé passant par des points : bras, sourcils, bouches, cornes."""
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.resolution_u = res; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1); sp.use_endpoint_u = True; sp.order_u = min(4, len(pts))
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1); sp.points[i].radius = taper[i] if taper else 1
    tmp = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(tmp)
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp); o = bpy.data.objects.new('tube', me); bpy.context.collection.objects.link(o)
    return finish(o, mat, line, parent)

def lathe(profile, mat, line=.018, parent=None, loc=(0, 0, 0), squash=1.0, seg=48):
    """Solide de révolution (r, z) : robes, marmites, pieds de lampe."""
    vs, fs = [], []
    for r, z in profile:
        for k in range(seg):
            a = 2 * math.pi * k / seg; vs.append((r * math.cos(a), r * math.sin(a) * squash, z))
    for i in range(len(profile) - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg; fs.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new('lathe', me); bpy.context.collection.objects.link(o); o.location = loc
    return finish(o, mat, line, parent)

def spikes(items, mat, line=.01, parent=None, seg=7):
    """Beaucoup de cônes en un seul objet : poils, dents. items = (base, direction, longueur, rayon)"""
    vs, fs = [], []
    for b, d, L, r in items:
        b, d = Vector(b), Vector(d).normalized(); q = d.to_track_quat('Z', 'Y'); i0 = len(vs)
        for t, rr in ((0, 1), (.55, .72)):
            vs += [tuple(b + q @ Vector((r * rr * math.cos(2 * math.pi * k / seg), r * rr * math.sin(2 * math.pi * k / seg), L * t))) for k in range(seg)]
        vs.append(tuple(b + d * L))
        for k in range(seg):
            k2 = (k + 1) % seg
            fs += [(i0 + k, i0 + k2, i0 + seg + k2, i0 + seg + k), (i0 + seg + k, i0 + seg + k2, i0 + 2 * seg)]
    me = bpy.data.meshes.new('s'); me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new('spikes', me); bpy.context.collection.objects.link(o)
    return finish(o, mat, line, parent)

def surf(size, u, v, lift=0.0):
    """Point et orientation sur l'avant d'une tête ellipsoïdale (u, v entre -1 et 1)."""
    p = Vector((u, -math.sqrt(max(0, 1 - u * u - v * v)), v))
    pos = Vector([p[i] * size[i] for i in range(3)]); nrm = Vector([p[i] / size[i] for i in range(3)]).normalized()
    return pos + nrm * lift, nrm.to_track_quat('-Y', 'Z')

def eye(head, size, u, v, r, iris, look=(0, 0), lid=None, lid_drop=0.0, squash=.28, pupil=.5, line=.014):
    """Œil posé sur la tête ; lid_drop va de 0 (grand ouvert) à 1 (fermé)."""
    pos, q = surf(size, u, v); g = empty(pos, head); g.rotation_mode = 'QUATERNION'; g.rotation_quaternion = q
    ball((0, 0, 0), (r, r * squash, r * 1.08), toon('#fbf5e6', grime=0, fill=.25), line, g)
    gaze = empty((look[0] * r, 0, look[1] * r), g); d = r * squash
    ball((0, -d * .80, 0), (r * .56, d * .32, r * .56), toon(iris, grime=0, fill=.3), .008, gaze)
    pup = empty((0, -d * 1.02, 0), gaze); ball((0, 0, 0), (r * .56 * pupil * 1.25, d * .24, r * .56 * pupil * 1.25), toon('#050304', grime=0, fill=0), 0, pup)
    white = toon('#ffffff', grime=0, glow=1.2)
    ball((-r * .2, -d * 1.22, r * .22), (r * .13, d * .12, r * .13), white, 0, gaze); ball((r * .17, -d * 1.2, -r * .18), (r * .06, d * .1, r * .06), white, 0, gaze)
    lidg = empty((0, 0, 0), g)
    if lid:
        h = bpy.data.meshes.new('lid'); N, M = 32, 12; R = r * 1.07; vs, fs = [], []
        for i in range(M + 1):
            for k in range(N + 1):
                th, ph = math.pi * k / N, (math.pi) * i / M       # quart supérieur, devant + derrière
                vs.append((R * math.cos(th), -R * 1.55 * squash * math.sin(th) * math.cos(ph) , R * 1.06 * math.sin(th) * math.sin(ph)))
        for i in range(M):
            for k in range(N): a = i * (N + 1) + k; fs.append((a, a + N + 1, a + N + 2, a + 1))
        # découpe : on garde la portion au-dessus de la ligne de paupière
        cut = R * (1 - 2 * lid_drop)
        vs = []; fs = []
        for i in range(M + 1):
            z = cut + (R * 1.05 - cut) * i / M; w = math.sqrt(max(0, (R * 1.06) ** 2 - z * z))
            for k in range(N + 1):
                th = math.pi * k / N; vs.append((w * math.cos(th), -w * 1.5 * squash * math.sin(th), z))
        for i in range(M):
            for k in range(N): a = i * (N + 1) + k; fs.append((a + 1, a, a + N + 1, a + N + 2))
        h.from_pydata(vs, [], fs); h.update(); o = bpy.data.objects.new('lid', h); bpy.context.collection.objects.link(o)
        finish(o, lid, .012, lidg)
        zc = cut; w = math.sqrt(max(0, (R * 1.06) ** 2 - zc * zc))
        tube([(w * math.cos(math.pi * k / 10), -w * 1.53 * squash * math.sin(math.pi * k / 10), zc) for k in range(11)], r * .045, toon('#0b0708', grime=0, fill=0), 0, lidg)
    shut = empty((0, 0, 0), g); skin = lid or toon('#888888')             # paupière fermée, affichée pour cligner
    ball((0, -d * .12, 0), (r * 1.06, r * squash * 1.35, r * 1.12), skin, .012, shut)
    tube([(r * 1.0 * math.cos(math.pi * k / 10), -r * squash * 1.5 * math.sin(math.pi * k / 10), -r * .25 * math.sin(math.pi * k / 10)) for k in range(11)], r * .05, toon('#0b0708', grime=0, fill=0), 0, shut)
    e = dict(root=g, pup=pup, gaze=gaze, lid=lidg, shut=shut, r=r); blink(e, False)
    return e

def blink(e, closed):
    for o in e['shut'].children_recursive: o.hide_render = not closed
    for k in ('gaze', 'lid'):
        for o in e[k].children_recursive: o.hide_render = closed

def arc(size, pts, lift, r, mat, parent, line=0, taper=None):
    """Trait qui suit la surface du visage."""
    return tube([tuple(surf(size, u, v, lift)[0]) for u, v in pts], r, mat, line, parent, taper)

def mitten(loc, r, mat, parent, side=1, line=.014, fingers=4):
    g = empty(loc, parent); ball((0, 0, 0), (r, r * .8, r), mat, line, g, seg=24)
    for k in range(fingers):
        a = -.75 + 1.5 * k / (fingers - 1)
        ball((math.sin(a) * r * .95, -r * .35, -math.cos(a) * r * .95), (r * .36, r * .38, r * .55), mat, line, g, seg=16)
    ball((side * r * .95, -r * .3, r * .15), (r * .5, r * .36, r * .34), mat, line, g, seg=16)
    return g

def light(kind, loc, energy, color, size=.5, target=(0, 0, 1.5), spot=1.2):
    d = bpy.data.lights.new('l', kind); d.energy = energy; d.color = rgb(color)[:3]
    if kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    if kind == 'SPOT': d.spot_size = spot; d.spot_blend = .6
    o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def setup(w, h, samples, threads=0):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.samples = samples; c.use_denoising = True; c.use_adaptive_sampling = False; c.use_light_tree = False
    c.max_bounces = c.diffuse_bounces = c.glossy_bounces = 0; c.transparent_max_bounces = 16   # le toon n'a pas besoin d'indirect : 2x plus rapide
    c.caustics_reflective = c.caustics_refractive = False; c.denoising_prefilter = 'FAST'; c.denoising_quality = 'BALANCED'
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.use_persistent_data = True
    if threads: s.render.threads_mode = 'FIXED'; s.render.threads = threads
    s.view_settings.view_transform = 'Standard'; s.render.fps = 24
    wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True
    wd.node_tree.nodes['Background'].inputs[0].default_value = rgb('#1b2030'); wd.node_tree.nodes['Background'].inputs[1].default_value = .25
    return s
