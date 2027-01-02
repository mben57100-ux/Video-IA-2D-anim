"""Ilyès, le petit-fils de l'Hadj : boucles noires, survêt vert, pansement. Mêmes poignées que cuisine.nino + bouche."""
from cuisine import *

TEX = os.path.dirname(os.path.abspath(__file__)) + '/../assets/tex/'

def petit(loc, tenue='survet'):
    """tenue : une par épisode ('survet', 'pyjama')."""
    pyj = tenue == 'pyjama'
    random.seed(6); root = empty(loc); skin = toon('#c07a48', grime=.1, gloss=.03); vert = toon('#14693c', 'wood', '#0c4527', .5, grime=.15); blanc = toon('#f3efe6', grime=.08); noir = toon('#14161c', grime=.2); encre = toon('#0b0708', **K)
    if pyj: vert = noir = toon('#ffffff', grime=.25, fill=.10, img=(TEX + 'pyjama.png', (0, 2), (.36, .36)))
    # pantalon, baskets, veste
    for s in (-1, 1):
        tube([(s * .14, 0, .46), (s * .16, 0, .14)], .115, noir, .015, root); ball((s * .17, -.09, .08), (.125, .22, .09), blanc, .015, root); ball((s * .17, -.09, .035), (.135, .23, .04), toon('#c9c3b6'), .01, root)
    V = [(.02, .99), (.17, .97), (.27, .85), (.30, .62), (.285, .42), (.25, .39), (.02, .38)]; lathe(V, vert, .018, root, squash=.85)
    if pyj:                                                            # col ouvert, passepoil crème, boutons, poche
        for s in (-1, 1): spikes([((s * .05, -.19, .965), (s * .55, -.35, -1), .20, .075)], blanc, .010, root, 5)
        tube([(0, -.20, .93), (0, -.262, .62), (0, -.25, .40)], .010, blanc, .005, root)
        for z in (.82, .68, .54): ball((.028, -.262, z), (.022, .014, .022), toon('#f0c04a', grime=.1), .005, root, seg=14)
        box((.15, -.222, .66), (.12, .02, .12), vert, .006, root, .01, (0, 0, .35)); tube([(.095, -.25, .722), (.20, -.21, .722)], .009, blanc, .004, root)
    else: lathe([(.15, .95), (.20, .97), (.205, 1.06), (.16, 1.07)], vert, .014, root); tube([(0, -.245, .90), (0, -.262, .62), (0, -.25, .40)], .012, blanc, .005, root)
    for s in (() if pyj else (-1, 1)): tube([(s * .02, -.215, .93), (s * .15, -.215, .87), (s * .255, -.13, .85)], .011, blanc, .004, root)
    p = Vector((.13, -.235, .74))
    if not pyj: ball(p, (.055, .018, .055), blanc, .007, root, seg=24); tube([(p.x + .028 * math.cos(a), p.y - .02, p.z + .028 * math.sin(a)) for a in [math.pi * (.3 + 1.4 * k / 10) for k in range(11)]], .008, toon('#d21f34', **K | dict(fill=.3)), 0, root, [.2, .8, 1, 1, 1, 1, 1, 1, 1, .8, .2])
    S = (.56, .5, .5); head = empty((0, 0, 1.42), root); ball((0, 0, 0), S, skin, .022, head)
    for s in (-1, 1): ball((s * .555, .0, -.03), (.06, .09, .11), skin, .013, head)
    # dégradé sur les côtés, boucles dessus
    cheveu = toon('#2a1b15', grime=.1); ball((0, .07, .07), (.572, .49, .475), toon('#3a2219', grime=.3), 0, head)
    pts = []
    for _ in range(6000):
        d = Vector([random.gauss(0, 1) for _ in range(3)]).normalized()
        if d.z < .50 or (d.y < -.55 and d.z < .74) or any((d - q).length < .17 for q in pts): continue
        pts.append(d)
    for d in pts:
        c = Vector((d.x * .54, d.y * .49 + .02, d.z * .52 + .03)); r = random.uniform(.085, .12); ball(c, (r, r, r * .9), cheveu, .011, head, seg=18)
        q = d.to_track_quat('Z', 'Y'); tube([tuple(c + q @ Vector((r * .62 * (1 - k / 11) * math.cos(k * .9), r * .62 * (1 - k / 11) * math.sin(k * .9), r * .93))) for k in range(9)], .007, toon('#4a352c', **K | dict(fill=.15)), 0, head)
    eyes = [eye(head, S, s * .37, .04, .155, '#5a3216', (-s * .02 + .1, .16), skin, .16, .28, .62) for s in (-1, 1)]; brows = []
    for s in (-1, 1):
        r = .155; w = r * 1.07; zc = w * (1 - 2 * .16); ww = math.sqrt((w * 1.06 / 1.0) ** 2 - zc * zc); e = eyes[0 if s < 0 else 1]
        tube([(s * ww * 1.35, -r * .2, zc + r * .05), (s * ww * .7, -r * .44, zc + r * .05), (0, -r * .5, zc + r * .03), (-s * ww, -r * .25, zc)], r * .075, encre, 0, e['lid'], [.15, 1, 1.1, .7])
        b = empty((0, 0, 0), head); brows.append(b)
        if s < 0: arc(S, [(-.18, .42), (-.34, .50), (-.56, .42)], .03, .026, cheveu, b, .006, [.8, 1.2, .3])
        else: arc(S, [(.18, .42), (.28, .475), (.37, .495)], .03, .026, cheveu, b, .006, [.8, 1.2, 1]); arc(S, [(.43, .485), (.50, .455), (.58, .40)], .03, .024, cheveu, b, .006, [1, .9, .3])   # sourcil rasé
    ball(surf(S, 0, -.13, .02)[0], (.055, .06, .048), toon('#b06a3c', grime=0), .010, head, seg=20)
    # pansement
    q0, q = surf(S, -.56, -.34, .008); g = empty(q0, head); g.rotation_mode = 'QUATERNION'; g.rotation_quaternion = q; h = empty((0, 0, 0), g); h.rotation_euler = (0, -.6, 0)
    box((0, 0, 0), (.20, .022, .075), toon('#e8bd86', grime=.05), .008, h, .02); box((0, -.012, 0), (.07, .018, .066), toon('#f6e2bd', grime=0), 0, h, .008)
    mp, mq = surf(S, .02, -.45, .0); mouth = empty(mp, head); mouth.rotation_mode = 'QUATERNION'; mouth.rotation_quaternion = mq
    ball((0, 0, 0), (.13, .035, .09), toon('#4a0f18', **K), .012, mouth); ball((0, -.02, -.05), (.075, .02, .03), toon('#e0606c', grime=0), 0, mouth); box((0, -.028, .058), (.13, .02, .032), toon('#fff8e6', **K | dict(fill=.25)), .005, mouth, .008)
    smile = arc(S, [(-.10, -.43), (.02, -.46), (.15, -.42)], .008, .014, encre, head, 0, [.3, 1, .4]); mouth.scale = (.001,) * 3
    # bras : bol et main levée
    tube([(-.22, 0, .86), (-.38, -.12, .72), (-.3, -.32, .69)], .088, vert, .014, root); mitten((-.24, -.38, .70), .08, skin, root, 1)
    tube([(.22, 0, .86), (.42, -.1, .80), (.48, -.22, .98)], .088, vert, .014, root); m = mitten((.49, -.25, 1.07), .08, skin, root, -1); m.rotation_euler = (math.pi * .95, 0, 0)
    tube([(.462, -.20, .935), (.475, -.215, .965)], .094, blanc, .008, root); tube([(-.325, -.27, .70), (-.305, -.31, .695)], .094, blanc, .008, root)
    lathe([(.02, 0), (.1, 0), (.2, .13), (.17, .13), (.02, .11)], toon('#f5ead0', 'stripes', '#3c7fb0', 9, gloss=.2), .012, root, loc=(-.14, -.42, .7)); lathe([(.001, .0), (.18, .0)], toon('#e58a2b', grime=.1), 0, root, loc=(-.14, -.42, .815))
    return dict(root=root, head=head, eyes=eyes, brows=brows, mouth=mouth, smile=smile)
