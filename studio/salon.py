"""Le salon : banquette marocaine, coussins, plaid sur les genoux, thé et gâteaux. L'Hadj et Ilyès regardent le match."""
from cuisine2 import *
Y = -.95                                                                                     # profondeur de la banquette

def surface(f, nu, nv, mat, line=.014, parent=None):
    vs = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; fs = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    me = bpy.data.meshes.new('s'); me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new('s', me); bpy.context.collection.objects.link(o); return finish(o, mat, line, parent)

def banquette():
    br = lambda a, k: toon('#ffffff', grime=.45, fill=.06, img=(TEX + 'brocart.png', a, (k, k))); bois = toon('#5d351f', 'wood', '#2e170c', .6, grime=.3); or_ = toon('#c9a24e', 'wood', '#7c5c20', 3, grime=.2, gloss=.2)
    box((0, Y + .10, .16), (3.7, 1.05, .30), bois, .018, None, .03); box((0, Y + .02, .43), (3.7, 1.15, .30), br((0, 2), .62), .020, None, .12); box((0, Y + .62, .95), (3.7, .30, 1.0), br((0, 2), .62), .020, None, .13)
    for s in (-1, 1): box((s * 1.95, Y + .06, .55), (.34, 1.2, .90), br((1, 2), .62), .020, None, .14)
    for z, y in ((.59, Y - .56), (.29, Y - .56)): tube([(-1.8, y, z), (0, y - .01, z), (1.8, y, z)], .022, or_, .008)
    random.seed(8); spikes([((-1.75 + .07 * k, Y - .55, .28), (random.uniform(-.1, .1), 0, -1), .12, .014) for k in range(51)], or_, .005, None, 5)
    for x, c, r in ((-1.45, '#a8402c', .22), (1.50, '#c08a34', -.2), (-.02, '#2f6468', .05)):   # coussins
        g = empty((x, Y + .36, .86), None); g.rotation_euler = (-.22, r, 0); ball((0, 0, 0), (.34, .15, .32), toon(c, 'wood', '#2a1510', .5, grime=.35), .018, g); tube([(.30 * math.cos(a) * (1 + .12 * abs(math.sin(2 * a))), -.02, .29 * math.sin(a) * (1 + .12 * abs(math.sin(2 * a)))) for a in [2 * math.pi * k / 24 for k in range(26)]], .018, or_, .006, g)

def plaid(genoux):
    """Couverture posée sur les genoux, qui retombe devant. genoux = [(x, largeur, hauteur)]"""
    g = empty((0, 0, 0)); m = toon('#ffffff', grime=.4, fill=.07, img=(TEX + 'plaid.png', (0, 2), (.62, .62))); x0, x1 = genoux[0][0] - genoux[0][1] * 1.5, genoux[-1][0] + genoux[-1][1] * 1.5
    def f(u, v):
        x = x0 + (x1 - x0) * u; h = max([.0] + [hh * math.exp(-((x - a) / w) ** 2 * 1.6) for a, w, hh in genoux]); pl = .02 * math.sin(x * 23) + .013 * math.sin(x * 41 + 1)
        if v < .5: q = v / .5; return (x, Y + .22 - .84 * q, .66 + h * (1 - .28 * q ** 2) + .05 * math.sin(math.pi * q) * (h > .05) - .02)
        q = (v - .5) / .5; r = math.sin(min(1, q * 3) * math.pi / 2); return (x, Y - .62 - .08 * r - pl * q - .03 * h * q, .64 + h * .72 - q * (.48 + h * .72) + pl * .3)
    surface(f, 120, 28, m, .016, g); fr = toon('#e0c48a', grime=.2); random.seed(4); b = [f(k / 60, 1) for k in range(61)]; spikes([((p[0], p[1], p[2] + .02), (random.uniform(-.15, .15), -.1, -1), .12, .013) for p in b], fr, .005, g, 5); return g

def pieds():
    """Les babouches de l'Hadj et les baskets d'Ilyès, qui dépassent du plaid."""
    jaune = toon('#e3b04b', grime=.3); blanc = toon('#f3efe6', grime=.1); G = {}
    for s in (-1, 1): g = empty((.66 + s * .15, Y - .86, .09)); g.rotation_euler.z = s * .22; ball((0, 0, 0), (.14, .26, .10), jaune, .016, g); spikes([((0, -.21, .02), (0, -1, .5), .15, .07)], jaune, .012, g, 10); ball((0, .03, .055), (.10, .13, .06), toon('#a87a2a', grime=.2), .008, g); g.scale = (.78,) * 3; G[f'h{s}'] = g
    poil = toon('#6fae9a', 'wood', '#3d7265', .8, grime=.25); sem = toon('#e9dcc0', grime=.3); blc = toon('#f4ecd8', grime=0, fill=.22); ir = toon('#e8b92c', grime=0, fill=.3)
    for s in (-1, 1):                                                                        # chaussons petit monstre : un œil, deux dents, deux cornes
        g = empty((-.60 + s * .14, Y - .80, .60)); g.rotation_euler = (-.55, 0, s * .16); ball((0, -.03, .02), (.125, .19, .115), poil, .013, g); ball((0, -.03, -.07), (.13, .20, .035), sem, .010, g)
        ball((0, -.17, .085), (.068, .05, .068), blc, .009, g, seg=24); ball((0, -.213, .085), (.034, .016, .034), ir, .003, g, seg=18); ball((0, -.227, .085), (.013, .008, .016), toon('#050304', grime=0, fill=0), 0, g, seg=12)
        spikes([((q * .06, -.06, .11), (q * .4, 0, 1), .11, .030) for q in (-1, 1)], sem, .008, g, 8); spikes([((q * .035, -.208, .005), (0, -.1, -1), .045, .016) for q in (-1, 1)], toon('#fff8e6', grime=0), .004, g, 6); random.seed(5); spikes([((random.uniform(-.1, .1), random.uniform(-.12, .1), .10), (random.uniform(-.6, .6), .2, 1), .07, .010) for _ in range(30)], poil, .004, g, 5)
        g.scale = (.92,) * 3; G[f'i{s}'] = g
    return G

def gouter():
    """Table basse : théière, verres, assiette de gâteaux."""
    or_ = toon('#d6a748', grime=.25, gloss=.55); g = empty((1.72, Y - 1.0, 0)); lathe([(.02, .40), (.44, .40), (.46, .43), (.44, .46), (.02, .45)], or_, .016, g); tube([(0, 0, .02), (0, 0, .40)], .07, toon('#5d351f', 'wood', '#2e170c', .6), .014, g, [2.2, .7, 1.2])
    t = empty((.12, .05, .47), g); lathe([(.02, 0), (.10, 0), (.15, .09), (.13, .20), (.06, .28), (.07, .31), (.02, .40), (.005, .45)], toon('#b9bfc4', grime=.25, gloss=.8), .013, t); tube([(-.12, 0, .09), (-.22, 0, .13), (-.25, 0, .26)], .026, toon('#b9bfc4', grime=.25, gloss=.8), .010, t, [1.3, 1, .7]); tube([(.13, 0, .20), (.23, 0, .18), (.22, 0, .07), (.14, 0, .06)], .018, toon('#b9bfc4', grime=.25, gloss=.8), .010, t)
    lathe([(.01, 0), (.11, 0), (.17, .03), (.16, .035), (.01, .015)], toon('#efe4c8', 'stripes', '#2f6f86', 20, grime=.1), .010, g, (-.20, -.12, .46)); random.seed(2)
    for k in range(7): a = k * .9; o = ball((-.20 + .075 * math.cos(a) * (k > 0), -.12 + .075 * math.sin(a) * (k > 0), .505 + (.045 if k == 0 else 0)), (.055, .032, .030), toon('#c98a3c', grime=.3), .008, g, Vector((math.cos(a * 2), math.sin(a * 2), .2)).to_track_quat('X', 'Z'), 14)
    return g

def assieds(m, n, xm=.62, xn=-.58):
    """Pose les deux héros sur la banquette."""
    m['root'].location = (xm, Y + .12, -.34); m['root'].rotation_euler = (0, 0, 0); n['root'].location = (xn, Y + .08, .20); n['root'].rotation_euler = (0, 0, 0)
