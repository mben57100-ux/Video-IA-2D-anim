"""Plan pilote : Mamie Josette, Nino et la bête du frigo. usage: cuisine.py sortie.png [largeur] [samples]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toon import *

K = dict(grime=0, fill=0)

def mamie(loc):
    root = empty(loc); skin = toon('#e2a27c', grime=.12, gloss=.03); robe = toon('#b04a78', 'quilt', '#6b2347', 1.6); hair = toon('#a9a3c4', 'wood', '#5f5980', .8)
    lathe([(.02, 1.62), (.2, 1.6), (.34, 1.45), (.42, 1.1), (.5, .7), (.62, .25), (.64, .12), (.02, .1)], robe, .02, root, squash=.8)
    lathe([(.22, 1.56), (.3, 1.6), (.31, 1.68), (.2, 1.7)], toon('#f2d7dd', grime=.15), .014, root)                         # col
    for k in range(5): ball((0.0, -.36 - .035 * k, 1.36 - .2 * k), .035, toon('#f6c544', gloss=.4), .01, root, seg=16)        # boutons
    for s in (-1, 1): ball((s * .24, -.3, .09), (.19, .32, .12), toon('#3aa6a0'), .016, root); ball((s * .24, -.56, .17), .09, toon('#f7f1e0'), .012, root, seg=16)
    tube([(-.02, 0, 1.55), (-.02, 0, 1.75)], .12, skin, .014, root)
    S = (.66, .58, .6); head = empty((0, 0, 2.22), root); ball((0, 0, 0), S, skin, .024, head)
    # cheveux : calotte, chignon, bigoudis
    ball((0, .09, .13), (.69, .6, .56), hair, .02, head)
    bigoudis = []
    for i in range(3):
        for j in range(-1, 2):
            x = j * .36; z = .55 - .1 * abs(j) + .02 * i; y = -.34 + .3 * i
            bg = empty((x, y, z), head); bigoudis.append(bg)                                       # chacun peut s'envoler
            tube([(-.15, 0, 0), (.15, 0, 0)], .115, toon('#ff8fb0', 'stripes', '#d95583', 12), .016, bg)
            tube([(-.17, 0, 0), (.17, 0, 0)], .06, hair, .01, bg)
    for s in (-1, 1):
        ball((s * .655, -.02, -.06), (.08, .12, .15), skin, .014, head); ball((s * .7, -.06, -.24), .055, toon('#f6c544', gloss=.5), .01, head, seg=16)
    eyes = [eye(head, S, s * .36, -.02, .165, '#4a7fb5', (-.28, .05), toon('#c9805f', grime=.1), .42) for s in (-1, 1)]
    for s in (-1, 1):                                                                            # lunettes
        pos, q = surf(S, s * .36, -.03, .07)
        tube([tuple(pos + q @ Vector((.215 * math.cos(a), 0, .2 * math.sin(a)))) for a in [2 * math.pi * k / 24 for k in range(25)]], .024, toon('#d8a33a', gloss=.6), .01, head)
        arc(S, [(s * .14, .36), (s * .36, .44), (s * .58, .33)], .03, .034, hair, head, .008, [.6, 1.2, .4])
        ball(surf(S, s * .56, -.36)[0], (.11, .03, .08), toon('#d9694f', grime=0), 0, head, surf(S, s * .56, -.36)[1])
        arc(S, [(s * .30, -.35), (s * .42, -.48), (s * .44, -.62)], .0, .009, toon('#5a2a20', **K), head)
        arc(S, [(s * .62, -.12), (s * .74, -.16), (s * .80, -.10)], .0, .008, toon('#5a2a20', **K), head)
    arc(S, [(-.12, .02), (0, .05), (.12, .02)], .09, .02, toon('#d8a33a', gloss=.6), head)
    ball(surf(S, 0, -.2, .03)[0], (.1, .11, .085), toon('#d98866', grime=.05, gloss=.05), .012, head)
    smile = arc(S, [(-.24, -.50), (-.1, -.555), (.06, -.55), (.24, -.44)], .01, .02, toon('#7d1f2b', grime=0), head, .008)
    mp, mq = surf(S, .0, -.5); mouth = empty(mp, head); mouth.rotation_mode = 'QUATERNION'; mouth.rotation_quaternion = mq
    ball((0, 0, 0), (.15, .05, .1), toon('#4a0f18', **K), .012, mouth); ball((0, -.03, -.05), (.09, .03, .04), toon('#e0606c', grime=0), 0, mouth); box((0, -.035, .065), (.15, .03, .04), toon('#fff8e6', **K | dict(fill=.25)), .006, mouth, .01)
    # bras : torchon sur la hanche, cuillère levée
    sleeve = toon('#b04a78', 'quilt', '#6b2347', 1.6)
    tube([(.3, -.02, 1.42), (.62, -.08, 1.2), (.66, -.22, .98), (.44, -.38, 1.0)], .125, sleeve, .016, root); mitten((.4, -.44, 1.02), .11, skin, root, -1)
    arm = empty((-.3, -.04, 1.42), root)
    tube([(0, 0, 0), (-.26, -.1, -.14), (-.42, -.24, .0), (-.46, -.32, .22)], .125, sleeve, .016, arm); h = mitten((-.47, -.35, .32), .12, skin, arm, 1); h.rotation_euler = (math.pi * .9, 0, 0)
    w = toon('#c98a4b', 'wood', '#7d4a22', 1.2); avant = set(arm.children); tube([(-.47, -.42, .1), (-.5, -.42, .95)], .032, w, .012, arm); ball((-.505, -.42, 1.08), (.13, .05, .18), w, .014, arm); ball((-.505, -.465, 1.08), (.09, .02, .13), toon('#7d4a22'), 0, arm); cuillere = list(set(arm.children) - avant)
    return dict(root=root, head=head, arm=arm, eyes=eyes, mouth=mouth, smile=smile, bigoudis=bigoudis, cuillere=cuillere)

def nino(loc):
    root = empty(loc); skin = toon('#b9784c', grime=.1, gloss=.03); dino = toon('#58b368', 'dots', '#3b8f53', 5); belly = toon('#f3dc8a', 'stripes', '#d8b95c', 4.5); spk = toon('#ff8a3c')
    lathe([(.02, .98), (.17, .95), (.27, .78), (.33, .5), (.31, .28), (.02, .2)], dino, .018, root, squash=.85)
    ball((0, -.13, .55), (.22, .18, .3), belly, .01, root)
    for s in (-1, 1): tube([(s * .15, 0, .35), (s * .16, 0, .12)], .12, dino, .016, root); ball((s * .17, -.09, .08), (.14, .22, .09), dino, .016, root)
    S = (.56, .5, .5); head = empty((0, 0, 1.4), root); ball((0, 0, 0), S, skin, .022, head)
    hood = ball((0, .1, .07), (.63, .56, .565), dino, .02, head)
    bm = hood.data; import bmesh; b = bmesh.new(); b.from_mesh(bm)                               # ouverture du visage
    bmesh.ops.delete(b, geom=[f for f in b.faces if (f.calc_center_median().x / .5) ** 2 + ((f.calc_center_median().z + .1) / .46) ** 2 < 1 and f.calc_center_median().y < 0], context='FACES'); b.to_mesh(bm); b.free()
    spikes([((0, -.22 + .2 * k, .6 - .05 * max(0, k - 1) ** 2), (0, .25 * (k - 1), 1), .26, .12) for k in range(4)], spk, .014, head, 12)
    for s in (-1, 1):                                                                            # yeux du dino sur la capuche
        ball((s * .32, -.18, .53), .12, dino, .014, head, seg=24); ball((s * .32, -.27, .55), (.075, .04, .075), toon('#fff6dc', **K | dict(fill=.25)), .008, head, seg=20); ball((s * .32, -.305, .55), (.03, .02, .045), toon('#050304', **K), 0, head, seg=12)
    for k in range(-3, 4): pass
    eyes = [eye(head, S, s * .36, .05, .15, '#8a5a22', (.12, .22), toon('#9c6039', grime=.05), .12) for s in (-1, 1)]
    curl = toon('#2a1a16', grime=.1)
    for x, z in ((-.2, .36), (-.07, .40), (.08, .405), (.22, .36)): ball(surf(S, x / S[0], z / S[2] if x * x / .31 + z * z / .25 < .98 else .75, .02)[0], (.1, .07, .085), curl, .01, head, seg=20)
    for s in (-1, 1):
        arc(S, [(s * .2, .46), (s * .38, .52), (s * .54, .42)], .03, .022, curl, head)
        p, q = surf(S, s * .58, -.3); ball(p, (.085, .02, .065), toon('#c9583c', grime=0), 0, head, q)
    ball(surf(S, 0, -.14, .02)[0], (.055, .06, .05), toon('#a9663d', grime=0), .01, head, seg=20)
    p, q = surf(S, .03, -.46); ball(p, (.15, .035, .1), toon('#4a0f18', **K), .012, head, q); ball(surf(S, .03, -.54, .025)[0], (.08, .02, .035), toon('#e0606c', grime=0), 0, head, q); box(surf(S, .0, -.35, .035)[0], (.075, .02, .05), toon('#fff8e6', **K | dict(fill=.25)), .006, head, .01)
    tube([(-.22, 0, .84), (-.38, -.12, .7), (-.3, -.32, .68)], .09, dino, .014, root); mitten((-.24, -.38, .7), .085, skin, root, 1)
    tube([(.22, 0, .84), (.42, -.1, .78), (.48, -.22, .98)], .09, dino, .014, root); h = mitten((.49, -.25, 1.07), .085, skin, root, -1); h.rotation_euler = (math.pi * .95, 0, 0)
    tube([(0, .2, .4), (.1, .55, .2), (.5, .7, .25), (.75, .6, .5)], .15, dino, .016, root, [1.2, 1, .6, .15])
    # bol de soupe
    lathe([(.02, 0), (.1, 0), (.2, .13), (.17, .13), (.02, .11)], toon('#f5ead0', 'stripes', '#3c7fb0', 9, gloss=.2), .012, root, loc=(-.14, -.42, .7)); lathe([(.001, .0), (.18, .0)], toon('#e58a2b', grime=.1), 0, root, loc=(-.14, -.42, .815))
    return dict(root=root, head=head, eyes=eyes)

def bete(loc):
    random.seed(4); root = empty(loc); fur = toon('#3f6f9a', 'wood', '#22405f', .5, grime=.4); dark = toon('#1b2c44', grime=.2); light_ = toon('#6fa3c4', grime=.2)
    B = (.98, .72, 1.25); body = ball((0, 0, 1.3), B, fur, .024, root); S = (.92, .74, .8); head = empty((0, -.12, 2.72), root); ball((0, 0, 0), S, fur, .026, head)
    def tufts(c, E, n, L, avoid=None):
        it = []
        while len(it) < n:
            d = Vector([random.gauss(0, 1) for _ in range(3)]).normalized()
            if d.y > .45 or (avoid and avoid(d)): continue
            nrm = Vector([d[i] / E[i] for i in range(3)]).normalized(); it.append(([c[i] + d[i] * E[i] * .97 for i in range(3)], nrm * .75 + Vector((random.uniform(-.3, .3), 0, -1.1)), L * random.uniform(.6, 1.3), random.uniform(.018, .04)))
        return it
    face = lambda d: d.y < -.25 and abs(d.x) < .78 and -.95 < d.z < .72
    for m, n, a, b_ in ((fur, 240, .3, .26), (dark, 110, .26, .22), (light_, 70, .24, .2)):
        spikes(tufts((0, 0, 1.3), B, n, a), m, .009, root); spikes(tufts((0, 0, 0), S, n // 2, b_, face), m, .009, head)
    # un grand œil, deux petits
    lid = toon('#2f5577', grime=.3)
    eyes = [eye(head, S, 0, .36, .3, '#e8b21e', (-.12, -.3), lid, .22, .4, .42, .02), eye(head, S, -.52, .44, .15, '#d8452e', (.1, -.3), lid, .1, .5, .45), eye(head, S, .53, .42, .17, '#d8452e', (-.15, -.3), lid, .3, .5, .4)]
    for s in (-1, 1): arc(S, [(s * .1, .78), (s * .36, .70), (s * .66, .74)], .05, .045, dark, head, .01, [.5, 1.3, .5])
    # gueule
    p0, q = surf(S, 0, -.38); p = Vector((0, 0, 0)); maw = empty(p0, head); ball(p, (.6, .13, .33), toon('#3a0a18', grime=.1, fill=.05), .03, maw, q); ball(p + Vector((.02, -.1, -.17)), (.28, .1, .11), toon('#d1526b', grime=.2, gloss=.15), .012, maw)
    t = []
    for k in range(13):
        a = math.pi * (k + .5) / 13; x = .55 * math.cos(a); up = .27 * math.sin(a); big = k in (2, 10)
        y = -.1 + .05 * abs(x)
        t.append((q @ Vector((x, y, up * .98)), q @ Vector((0, -.12, -1)), (.3 if big else random.uniform(.12, .2)), (.065 if big else .05)))
        if 0 < k < 12: t.append((q @ Vector((x * .95, y - .01, -up * .98)), q @ Vector((0, -.12, 1)), random.uniform(.1, .18), .048))
    spikes(t, toon('#f2dfa6', grime=.3, gloss=.15), .011, maw, 10)
    arms = []
    for s in (-1, 1):
        g = empty((s * .75, 0, 1.95), root); arms.append(g); n0 = set(root.children)
        tube([(s * .5, .05, .55), (s * .82, 0, .78), (s * .9, -.05, 1.12), (s * .68, -.1, 1.28)], .15, toon('#d9c08a', 'stripes', '#a37f45', 7), .02, head, [1.1, .9, .55, .1])
        tube([(s * .75, 0, 1.95), (s * 1.28, -.15, 1.75), (s * 1.42, -.45, 2.15), (s * 1.2, -.6, 2.6)], .2, fur, .022, root, [1.1, 1, .8, .7])
        h = mitten((s * 1.18, -.65, 2.72), .2, fur, root, -s, .018); h.rotation_euler = (math.pi * .95, 0, s * .2)
        spikes([((s * 1.18 + math.sin(-.75 + .5 * k) * .29, -.72, 2.72 + math.cos(-.75 + .5 * k) * .29), (math.sin(-.75 + .5 * k), -.25, math.cos(-.75 + .5 * k)), .2, .05) for k in range(4)], toon('#15100f', gloss=.3), .01, root)
        spikes([((s * (1.0 + .3 * random.random()), -.28 - .2 * random.random(), 1.72 + .2 * random.random()), (s * .4, -.5, -1), random.uniform(.2, .34), .035) for _ in range(26)], dark, .008, root)
        bpy.context.view_layer.update()
        for o in set(root.children) - n0: o.parent = g; o.matrix_parent_inverse = Matrix.Translation(-g.location)
    # glaçons et petit pois du frigo
    spikes([((x, -.62 + .25 * abs(x), 1.98), (0, 0, -1), random.uniform(.15, .38), .045) for x in (-.5, -.3, -.1, .12, .33, .52)], toon('#bfeaff', grime=0, glow=.35, gloss=.5), .008, root)
    return dict(root=root, head=head, eyes=eyes, maw=maw, arms=arms)

def decor():
    wood = toon('#8a4f2b', 'wood', '#4f2812', .6)
    f = box((0, 1, -.05), (9, 9, .1), toon('#c9b48a', 'checker', '#5b2f2a', 1.9, grime=.45), 0, None, 0)
    box((0, 3.0, 2.5), (9, .1, 6), toon('#2f7a72', 'tiles', '#3b8f83', 1.7, grime=.5), 0, None, 0); box((0, 2.9, .5), (9, .12, 1.0), wood, .02); box((0, 2.86, 1.03), (9, .2, .09), wood, .02)
    for x in range(-4, 5): box((x * .9, 2.82, .5), (.06, .06, .9), wood, .012)
    box((0, 1, 4.9), (9, 9, .1), toon('#6f5a48', grime=.5), 0, None, 0)
    for y in (.2, 1.5, 2.7): box((0, y, 4.7), (9, .28, .3), wood, .025)
    # frigo ouvert, lumière froide
    fr = toon('#e9dcc0', grime=.5, gloss=.1); ice = toon('#bfe6ee', grime=.1, glow=.55)
    box((0, 2.72, 1.9), (2.5, .1, 3.9), ice, 0); [box((s * 1.3, 2.3, 1.95), (.16, .95, 4.0), fr, .025, None, .05) for s in (-1, 1)]; box((0, 2.3, 3.93), (2.75, .95, .18), fr, .025, None, .05)
    for z in (1.2, 2.2, 3.1): box((0, 2.5, z), (2.45, .4, .05), toon('#8fc4d0'), .012)
    random.seed(9)
    for z in (2.25, 3.15):
        for x in (-1.05, -.8, .8, 1.05): lathe([(.02, 0), (.1, 0), (.11, .3), (.06, .38), (.06, .46), (.02, .46)], toon(random.choice(['#c8402f', '#d99b2b', '#5b9447', '#efe3c6'])), .012, None, (x, 2.4, z))
    box((-1.95, 1.75, 1.95), (.16, 1.25, 4.0), fr, .025, None, .05, (0, 0, .5))
    for x, z, c in ((-1.78, 2.75, '#f6c544'), (-1.62, 2.3, '#f2efe0')): box((x, 1.2, z), (.02, .3, .36), toon(c, grime=.1), .01, None, 0, (0, .1, .5))
    # étagère à droite, casseroles, lampe
    box((2.1, 2.6, 2.75), (1.5, .5, .08), wood, .018)
    for x, c in ((1.7, '#c8402f'), (2.05, '#e0b04a'), (2.4, '#4d7fa8')): lathe([(.02, 0), (.15, 0), (.16, .3), (.17, .32), (.13, .36), (.03, .4), (.03, .45), (.01, .45)], toon(c, gloss=.2), .014, None, (x, 2.5, 2.79))
    for x in (1.65, 2.05, 2.45): tube([(x, 2.5, 2.7), (x, 2.5, 2.3)], .02, toon('#3b3331'), .008); ball((x, 2.48, 2.12), (.19, .06, .19), toon('#7b6a5f', gloss=.3), .014)
    tube([(.75, -.1, 5), (.75, -.1, 4.15)], .015, toon('#1a1412'), 0); lathe([(.05, .32), (.1, .3), (.36, 0), (.33, .0), (.06, .24)], toon('#c8402f', gloss=.2), .016, None, (.75, -.1, 3.85)); ball((.75, -.1, 3.86), .1, toon('#ffdf9a', grime=0, glow=3), 0, seg=20)

def aim(cam, loc, target, roll=0):
    cam.location = loc; cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.rotation_euler.rotate_axis('Z', roll)

def scene(w, h, samples, threads=0):
    reset(); s = setup(w, h, samples, threads); decor()
    A = dict(b=bete((-.25, 1.2, .2)), m=mamie((.78, -.4, 0)), n=nino((-.62, -1.0, 0)))
    A['b']['root'].scale = (1.14,) * 3; A['m']['mouth'].scale = (0, 0, 0)
    A['m']['root'].rotation_euler.z = -.22; A['m']['head'].rotation_euler = (.0, .06, -.12); A['n']['root'].rotation_euler.z = .2; A['n']['head'].rotation_euler = (.04, -.1, .1); A['b']['head'].rotation_euler = (.16, .05, 0)
    light('SPOT', (2.6, -3.6, 4.6), 620, '#ffc98a', .12, (-.1, 0, 1.5), 1.1)       # clé chaude
    light('POINT', (.75, -.1, 3.6), 45, '#ffb765', .1)                              # ampoule
    light('AREA', (0, 2.5, 3.2), 130, '#9fe6ff', 1.6, (0, -1.5, 1.6))               # frigo en contre
    light('SPOT', (-.9, -3.2, 4.3), 330, '#ffe0b8', .15, (-.25, .6, 3.3), .55)     # visage de la bête
    light('AREA', (-3.4, .2, 2.6), 90, '#5a8cff', .6, (-.3, 0, 1.6))                # bord bleu
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(cam); s.camera = cam
    cd.lens = 30; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24 * 16 / 9 * .78; aim(cam, (.05, -5.9, 2.15), (.02, 0, 2.0)); A['cam'] = cam
    return s, A

if __name__ == '__main__':
    out = os.path.abspath(sys.argv[1]); w = int(sys.argv[2]) if len(sys.argv) > 2 else 540; n = int(sys.argv[3]) if len(sys.argv) > 3 else 16
    s, A = scene(w, w * 16 // 9, n); s.render.filepath = out; bpy.ops.render.render(write_still=True)
