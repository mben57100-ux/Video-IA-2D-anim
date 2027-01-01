"""Accessoires et décor de l'épisode 1. usage: accessoires.py sortie.png plan largeur samples [x]"""
from monstre import *

STEEL = lambda: toon('#9aa4ab', 'wood', '#6a747c', .5, grime=.3, gloss=.7)
SOUP = lambda: toon('#e5832a', grime=.25, gloss=.35, fill=.2)

def cacher(obs, oui=True):
    for o in obs: o.hide_render = oui

def louche(parent=None, loc=(0, 0, 0), k=1.0, pleine=True):
    """Manche vertical, cuilleron vers l'avant. Origine = prise en main."""
    g = empty(loc, parent); g.scale = (k,) * 3
    tube([(0, .05, -.62), (0, -.05, -.66), (0, -.08, -.58), (0, 0, -.5), (0, 0, 0), (0, 0, .62), (0, -.05, .78)], .03, STEEL(), .012, g)
    c = empty((0, -.03, .80), g); c.rotation_euler.x = .62
    lathe([(.005, -.17), (.1, -.155), (.19, -.09), (.225, 0), (.245, .012), (.215, .012), (.18, -.07), (.09, -.13), (.005, -.145)], STEEL(), .014, c, (0, -.22, .06))
    soupe = [lathe([(.001, 0), (.205, 0)], SOUP(), 0, c, (0, -.22, .062)), ball((.07, -.27, .075), (.06, .05, .035), toon('#d9481f'), .008, c, seg=16), ball((-.08, -.17, .075), (.045, .045, .03), toon('#5b9447'), .008, c, seg=16)]
    cacher(soupe, not pleine)
    return dict(root=g, soupe=soupe)

def vapeur(loc, n=3, parent=None, h=.7):
    g = empty(loc, parent); m = toon('#f4efe0', grime=0, fill=.35)
    for i in range(n):
        x = (i - (n - 1) / 2) * .28; tube([(x + .07 * math.sin(k * 1.5 + i), 0, k * h / 6 + .07 * (i % 2)) for k in range(7)], .028, m, .008, g, [.1, .8, 1, .9, .7, .45, .05])
    return g

def marmite(loc, k=1.0, parent=None):
    g = empty(loc, parent); g.scale = (k,) * 3; em = toon('#b8352a', 'wood', '#7c1d18', .35, grime=.45, gloss=.35)
    lathe([(.02, 0), (.5, 0), (.6, .06), (.64, .3), (.62, .62), (.66, .68), (.66, .72), (.58, .72), (.56, .6), (.02, .58)], em, .022, g)
    lathe([(.645, .16), (.66, .18), (.645, .2)], toon('#f2e3c0'), 0, g); lathe([(.001, .0), (.57, .0)], SOUP(), 0, g, (0, 0, .64))
    for s in (-1, 1): tube([(s * .6, -.13, .5), (s * .8, -.13, .52), (s * .8, .13, .52), (s * .6, .13, .5)], .045, STEEL(), .014, g)
    random.seed(3)
    for c, r in (('#e8641c', .1), ('#5b9447', .08), ('#f0d9a0', .11), ('#e8641c', .08), ('#5b9447', .06), ('#f0d9a0', .08)):
        a, d = random.uniform(0, 6.3), random.uniform(.1, .42); ball((d * math.cos(a), d * math.sin(a), .66), (r, r, r * .6), toon(c, grime=.15), .01, g, seg=18)
    tube([(.1, -.2, .62), (.12, -.24, .9), (.2, -.3, 1.0)], .05, toon('#e9dfc4', grime=.3), .012, g); ball((.2, -.3, 1.04), .075, toon('#e9dfc4', grime=.3), .012, g, seg=16); ball((.27, -.3, 1.0), .065, toon('#e9dfc4', grime=.3), .012, g, seg=16)     # un os dépasse
    vapeur((0, 0, .85), 3, g, .8); return g

def bol(loc, parent=None, k=1.0):
    g = empty(loc, parent); g.scale = (k,) * 3
    lathe([(.02, 0), (.12, 0), (.25, .16), (.22, .16), (.02, .13)], toon('#f5ead0', 'stripes', '#3c7fb0', 9, gloss=.2), .012, g); lathe([(.001, 0), (.225, 0)], SOUP(), 0, g, (0, 0, .145)); return g

def table(loc, L=2.3, P=.95, H=.74):
    g = empty(loc); w = toon('#8a4f2b', 'wood', '#4f2812', .6)
    box((0, 0, H), (L, P, .07), w, .018, g); box((0, 0, H + .035), (L + .05, P + .05, .03), toon('#f4e6bd', 'checker', '#e0b23a', 4.3, grime=.3), .012, g, .012)
    for s in (-1, 1): box((s * L * .25, -P / 2 - .03, H - .08), (L * .5, .02, .22), toon('#f4e6bd', 'checker', '#e0b23a', 4.3, grime=.3), .010, g, 0)
    for x in (-1, 1):
        for y in (-1, 1): box((x * (L / 2 - .1), y * (P / 2 - .1), H / 2), (.1, .1, H), w, .016, g)
    return g

def chaise(loc, k=1.0, rot=0):
    """La mini-chaise : beaucoup trop petite pour la bête."""
    g = empty(loc); g.scale = (k,) * 3; g.rotation_euler.z = rot; w = toon('#3f9c8f', 'wood', '#22655c', .7)
    box((0, 0, .42), (.5, .46, .06), w, .014, g)
    for x in (-1, 1):
        for y in (-1, 1): tube([(x * .2, y * .18, .42), (x * .24, y * .22, 0)], .032, w, .012, g)
        tube([(x * .21, .2, .42), (x * .23, .28, 1.0)], .032, w, .012, g)
    for z in (.68, .92): box((0, .25 + (z - .68) * .12, z), (.46, .04, .12), w, .012, g)
    return g

def tupperware(parent=None, loc=(0, 0, 0), k=1.0):
    g = empty(loc, parent); g.scale = (k,) * 3
    box((0, 0, 0), (.62, .44, .26), toon('#cfe6e4', grime=.1, gloss=.4, fill=.22), .014, g, .06); box((0, 0, -.035), (.57, .455, .15), SOUP(), .006, g, .04)
    for x, c in ((-.18, '#d9481f'), (.02, '#5b9447'), (.19, '#f0d9a0')): ball((x, -.225, -.03), (.055, .02, .045), toon(c, grime=.1), .006, g, seg=16)
    box((0, 0, .15), (.68, .5, .06), toon('#e2433a', gloss=.35), .014, g, .03); box((0, 0, .185), (.5, .32, .02), toon('#c22f29'), .006, g, .01)
    return g

def jambes_assises(A):
    """Genoux au menton."""
    r = A['b']['root']; fur = toon('#39424f', 'wood', '#141a24', .6, grime=.6, fill=.05); pale = toon('#8d9690', 'wood', '#4b5350', .7, grime=.7, fill=.06); g = empty((0, 0, 0), r); random.seed(5)
    for s in (-1, 1):
        kn = (s * .74, -.72, 1.45); tube([(s * .35, -.05, .5), (s * .6, -.45, 1.0), kn], .17, fur, .018, g, [1.3, 1, .7]); ball(kn, .15, pale, .016, g, seg=20)
        tube([kn, (s * .74, -.72, .6), (s * .66, -.66, -.22)], .10, pale, .016, g, [1, .8, .9]); pied(g, (s * .68, -.78, -.3), pale)
        spikes([((s * (.4 + .3 * t), -.1 - .55 * t, .6 + .8 * t), (s * random.uniform(0, .8), -.5, -1), random.uniform(.15, .35), .025) for t in [random.random() for _ in range(45)]], toon('#0e1118', grime=.2, fill=.03), .007, g, 5)
    return g

def pied(g, p, m, rot=(0, 0, 0)):
    f = empty(p, g); f.rotation_euler = rot; ball((0, -.08, 0), (.16, .3, .1), m, .016, f, seg=24)
    for k in (-1, 0, 1): ball((k * .1, -.36, -.01), (.06, .12, .06), m, .012, f, seg=14)
    spikes([((k * .1, -.44, 0), (k * .1, -1, -.15), .2, .04) for k in (-1, 0, 1)], toon('#d9c98c', 'wood', '#3a1712', 2, grime=.4), .009, f, 8); return f

def ventre(A):
    """Retourne une poignée : gonfle(0..1)."""
    t = A['b']['torso']; g = empty((0, -.12, -.25), t); pale = toon('#8d9690', 'wood', '#4b5350', .7, grime=.6, fill=.08); E_ = (1.0, .95, .95); black = toon('#050305', **K)
    ball((0, 0, 0), E_, pale, .024, g); p, q = surf(E_, 0, -.12, .0); ball(p, (.07, .03, .09), black, 0, g, q)
    for v in (.45, .2): arc(E_, [(-.5, v - .06), (-.2, v), (.2, v), (.5, v - .06)], .003, .009, black, g, 0, [.2, 1, 1, .2])
    for s in (-1, 1): arc(E_, [(s * .62, .35), (s * .74, .05), (s * .66, -.3)], .003, .010, black, g, 0, [.2, 1, .2])
    def gonfle(k): g.scale = (max(.001, .55 + .55 * k),) * 3 if k > 0 else (.001,) * 3
    gonfle(0); return gonfle

def yeux_frigo(A):
    """Le frigo s'éteint, deux yeux immenses s'allument au fond : la mère."""
    g = empty((-.12, 2.1, 2.85)); black = toon('#030307', **K); box((.12, .06, -.95), (2.46, .1, 3.75), black, 0, g, 0); lid = toon('#1a2029', grime=.5, fill=.04); S_ = (1.3, .5, 1.3); es = []
    for s in (-1, 1):
        e = eye(g, S_, s * .44, .1, .43, '#f2c21a', (-s * .12, -.18), lid, .24, .35, .28, .016); es.append(e); E_ = (.43, .15, .464)
        for k in range(14):
            a = 2 * math.pi * k / 14; arc(E_, [(x * math.cos(a + random.uniform(-.1, .1)), x * math.sin(a + random.uniform(-.1, .1))) for x in (.94, .82, .7, .62)], .003, .007, toon('#b3121a', **K | dict(fill=.5)), e['root'], 0, [1.5, 1, .7, .2])
        arc(S_, [(s * .12, .36), (s * .42, .56), (s * .78, .5)], .05, .09, toon('#2b333f', 'wood', '#0e1118', .6, fill=.10), g, .012, [1.2, 1.2, .2])
    random.seed(2); t = []                                                                    # sourire à peine visible
    for k in range(15): x = -.84 + .12 * k; z = -.95 + .32 * x * x; t += [((x, -.05, z + .17), (0, -.1, -1), random.uniform(.15, .28), .045), ((x + .06, -.05, z - .17), (0, -.1, 1), random.uniform(.12, .22), .04)]
    spikes(t, toon('#6f6a50', grime=.5, fill=.10), .008, g, 8)
    for o in [x for x in bpy.data.objects if x.type == 'LIGHT' and x.data.type == 'AREA' and x.location.y > 2]: o.data.energy = 8
    return dict(root=g, eyes=es)

def derriere():
    """La bête vue de dos, coincée dans le frigo, en caleçon."""
    g = empty((0, 1.75, 1.75)); random.seed(8); fur = toon('#39424f', 'wood', '#141a24', .6, grime=.6, fill=.05); dark = toon('#0e1118', grime=.2, fill=.03); pale = toon('#8d9690', 'wood', '#4b5350', .7, grime=.7, fill=.08); cal = toon('#f3ead2', 'dots', '#d8342c', 1.9, grime=.2)
    ball((0, .45, .1), (1.1, .7, 1.05), fur, .024, g); it = []
    while len(it) < 420:
        d = Vector([random.gauss(0, 1) for _ in range(3)]).normalized()
        if d.y < .35: it.append(((d.x * 1.08, .45 + d.y * .68, .1 + d.z * 1.03), (d.x * 1.2, -.2, d.z + random.uniform(-.7, .3)), random.uniform(.2, .5), random.uniform(.015, .035)))
    spikes(it[:210], fur, .007, g, 5); spikes(it[210:], dark, .007, g, 5)
    for s in (-1, 1): ball((s * .36, -.14, -.12), (.52, .46, .55), cal, .022, g)
    tube([(.86 * math.cos(a), .0 - .12 * abs(math.sin(a)), .36 + .1 * math.sin(a)) for a in [math.pi * k / 8 for k in range(9)]], .05, toon('#d8342c'), .012, g)
    jambes = []
    for s in (-1, 1):
        j = empty((s * .45, -.2, -.42), g); jambes.append(j)
        tube([(0, .1, .1), (s * .02, -.08, -.1)], .30, cal, .018, j, [1, 1.1]); tube([(0, 0, 0), (s * .22, -.35, -.35), (s * .30, -.55, -.1)], .11, pale, .016, j, [1.2, 1, .8]); tube([(s * .30, -.55, -.1), (s * .38, -.8, .32)], .085, pale, .016, j); pied(j, (s * .38, -.84, .42), pale, (-1.25 - .2 * s, 0, s * .25))
    queue = empty((0, -.5, .22), g); tube([(0, 0, 0), (.08, -.25, .18), (-.12, -.3, .45), (.1, -.25, .72)], .07, fur, .014, queue, [1.3, 1, .8, .4]); spikes([((.1, -.25, .68), (random.uniform(-.8, .8), random.uniform(-.8, .3), 1), random.uniform(.15, .32), .03) for _ in range(26)], dark, .007, queue, 5)
    return dict(root=g, jambes=jambes, queue=queue)

def bras(A, x, ecart=0):
    for s, g in zip((-1, 1), A['b']['arms']): g.rotation_euler = (x, 0, s * ecart)

if __name__ == '__main__':
    out, plan, w, n = os.path.abspath(sys.argv[1]), sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); s, A = scene(w, w * 16 // 9, n, 1 if len(sys.argv) > 5 else 0); b, m, no, cam = A['b'], A['m'], A['n'], A['cam']; fam = lambda r: r.children_recursive
    humeur(A, 0); eclairage(A, 0); cacher(m['cuillere']); cam.data.lens = 30
    if plan == 'louche':
        cacher(fam(b['root']) + fam(no['root'])); louche(m['arm'], (-.47, -.42, .32)); light('SPOT', (-.6, -2.6, 4.4), 260, '#ffe9b0', .1, (-.0, -.7, 2.6), .35); aim(cam, (-.1, -3.5, 1.95), (.35, -.4, 2.3)); m['mouth'].scale = (1, 1, .8); cacher([m['smile']])
    elif plan == 'marmite':
        cacher(fam(b['root']) + fam(no['root'])); m['root'].location = (.75, .35, .25); louche(m['arm'], (-.47, -.42, .32)); table((0, -.75, 0), 2.6); marmite((-.35, -.75, .79), 1.25); bol((.85, -1.0, .79)); aim(cam, (-.1, -4.6, 2.0), (.1, 0, 1.85))
    elif plan == 'assise':
        cacher(fam(m['root'])); b['root'].location = (.15, .95, .62); jambes_assises(A); bras(A, .95, -.1); b['maw'].scale = (.45, 1, .2); b['head'].rotation_euler = (.2, .22, .1); chaise((.15, .55, 0), 1.45); no['root'].location = (-1.15, -.5, 0); t = table((.75, -1.15, 0), 1.35, .8, .62); bol((.6, -1.2, .67), None, 1.2); vapeur((.6, -1.2, .95), 2, None, .45); aim(cam, (-.1, -6.0, 2.0), (.05, 0, 2.05))
    elif plan == 'ventre':
        cacher(fam(m['root']) + fam(no['root'])); b['root'].location = (0, .9, .1); ventre(A)(1); bras(A, .75, -.25); b['maw'].scale = (.4, 1, .18); b['head'].rotation_euler = (.22, -.12, 0); aim(cam, (0, -4.0, 2.0), (0, 1, 2.1))
    elif plan == 'coince':
        cacher(fam(b['root']) + fam(no['root'])); derriere(); cacher(fam(m['root'])); aim(cam, (-.5, -3.6, 1.8), (-.05, 1, 1.85))
    elif plan == 'tupper':
        cacher(fam(b['root']) + fam(no['root'])); tupperware(m['arm'], (-.5, -.5, .52), .95); aim(cam, (-.1, -3.7, 1.9), (.35, -.4, 2.05))
    elif plan == 'portrait':
        cacher(fam(b['root']) + fam(no['root']) + m['cuillere']); aim(cam, (.1, -3.1, 2.25), (.62, -.4, 2.12))
    elif plan == 'petit':
        cacher(fam(b['root']) + fam(m['root'])); no['mouth'].scale = (1, 1, .9); cacher([no['smile']]); aim(cam, (-.45, -3.3, 1.5), (-.6, -1, 1.28))
    elif plan == 'duo':
        cacher(m['cuillere'], False); b['root'].location = (-.3, 1.2, .55); humeur(A, 1); eclairage(A, .8); aim(cam, (.05, -5.7, 1.8), (.02, 0, 2.12))
    elif plan == 'tempete':
        cacher(fam(b['root']) + fam(no['root'])); c = m['calotte']; c.location = (-.75, -.1, 1.15); c.rotation_euler = (.5, -.7, .3); aim(cam, (-.0, -4.0, 2.1), (.35, -.4, 2.3))
    elif plan == 'yeux':
        cacher(fam(b['root'])); yeux_frigo(A); eclairage(A, .55); m['root'].location = (1.12, -.3, 0); louche(m['arm'], (-.47, -.42, .32), 1, False); no['root'].location = (-.95, -.9, 0); aim(cam, (-.1, -5.9, 1.9), (.0, 0, 2.1))
    s.render.filepath = out; bpy.ops.render.render(write_still=True)
