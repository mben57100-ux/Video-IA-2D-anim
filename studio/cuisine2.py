"""La cuisine de l'Hadj la nuit : boiseries, papier peint, zellige, tapis, pluie à la fenêtre. Une seule lampe chaude."""
import toon as tk; tk.STYLE = 2
from bete2 import *
import hadj, petit
TEX = os.path.dirname(os.path.abspath(__file__)) + '/../assets/tex/'

def decor2():
    bois = toon('#5d351f', 'wood', '#2e170c', .6, grime=.3); fonce = toon('#3c2216', 'wood', '#1c0e08', .6, grime=.3); mur = toon('#ffffff', grime=.55, fill=.05, img=(TEX + 'papier.png', (0, 2), (1.7, 1.7))); lam = toon('#ffffff', grime=.45, fill=.05, img=(TEX + 'lambris.png', (0, 2), (1.9, 1.9))); zel = toon('#ffffff', grime=.5, fill=.05, img=(TEX + 'zellige.png', (0, 2), (1.36, 1.36)))
    box((0, -2, -.05), (9, 16, .1), toon('#ffffff', grime=.5, fill=.04, img=(TEX + 'plancher.png', (0, 1), (2.2, 2.2))), 0, None, 0)
    t = box((0, -.9, .012), (3.0, 4.4, .02), toon('#ffffff', grime=.4, fill=.05, img=(TEX + 'tapis.png', (0, 1), (3.0, 4.4))), .010, None, 0); t.data.transform(Matrix.Translation((1.5, 2.2, 0))); t.location = (-1.5, -3.1, .012)
    for x in range(-14, 15): spikes([((x * .105, .9 + 2.2 - 2.2 + .0, .02), (random.uniform(-.2, .2), 1, 0), .16, .012)], toon('#cdb98a', grime=.2), 0, None, 4)
    box((0, 3.0, 3.1), (9, .1, 4.0), mur, 0, None, 0); box((0, 2.95, .55), (9, .12, 1.1), lam, .012, None, 0); box((0, 2.90, 1.32), (9, .10, .44), zel, .010, None, 0)
    for z in (1.10, 1.56): box((0, 2.86, z), (9, .16, .07), bois, .014, None, .01)
    for s in (-1, 1):                                                                        # murs de côté
        w = empty((s * 3.3, .5, 0)); w.rotation_euler.z = s * math.pi / 2; box((0, -.0, 3.1), (9, .1, 4.0), mur, 0, w, 0); box((0, -.05, .55), (9, .12, 1.1), lam, .012, w, 0); box((0, -.10, 1.10), (9, .16, .07), bois, .014, w, .01)
    box((0, 1, 4.95), (9, 9, .1), toon('#4a3a2c', grime=.5), 0, None, 0)
    for y in (-1.2, .3, 1.7, 2.8): box((0, y, 4.72), (9, .26, .34), fonce, .02)
    # frigo bombé, ouvert, sombre dedans : on y voit la lueur froide
    fr = toon('#a89d7e', grime=.5); ice = toon('#4d7479', grime=.3, glow=.10); ch = toon('#8b8f92', grime=.2, gloss=.5)
    box((-.1, 2.80, 1.95), (2.3, .1, 3.9), ice, 0)
    for s in (-1, 1): box((-.1 + s * 1.22, 2.35, 1.98), (.18, 1.0, 4.05), fr, .022, None, .07)
    box((-.1, 2.35, 3.98), (2.62, 1.0, .2), fr, .022, None, .08); g = [box((-.1, 2.6, z), (2.3, .35, .05), toon('#6f979b', grime=.1), .010, None, 0) for z in (1.25, 2.25, 3.15)]
    random.seed(9)
    for z in (2.28, 3.18):
        for x in (-1.02, -.80, .62, .86): lathe([(.02, 0), (.1, 0), (.11, .3), (.06, .38), (.06, .46), (.02, .46)], toon(random.choice(['#8c3626', '#a87a2a', '#4b6b38', '#b3a684']), grime=.3, gloss=.2), .011, None, (x, 2.5, z))
    p = empty((-1.36, 1.82, 0)); p.rotation_euler.z = -2.0; box((1.26, 0, 1.98), (2.5, .16, 4.0), fr, .022, p, .07); box((1.26, .09, 1.98), (2.25, .06, 3.7), toon('#7d8f8c', grime=.3), .010, p, .02); tube([(2.30, -.10, 1.7), (2.30, -.20, 1.8), (2.30, -.20, 2.3), (2.30, -.10, 2.4)], .04, ch, .012, p)
    # fenêtre de nuit, pluie
    fx = 2.28; box((fx, 2.92, 2.75), (1.35, .06, 1.7), toon('#15242b', grime=.3, glow=.10), 0, None, 0); random.seed(5)
    for k in range(5): x = fx - .5 + .25 * k; tube([(x, 2.87, 1.95), (x + .1, 2.87, 2.5), (x + random.uniform(-.2, .25), 2.87, 3.1)], .016, toon('#060a0c', grime=0), 0, None, [1.4, .8, .1], 4)
    pl = []
    for k in range(26): o = tube([(0, 0, 0), (-.03, 0, -.26)], .005, toon('#8fb0ba', grime=0, glow=.25), 0, None, None, 2); o.location = (fx + random.uniform(-.6, .6), 2.85, 0); pl.append((o, random.random(), random.uniform(1.3, 2.2)))
    for dx, dz, a, b in ((0, 0, .06, 1.7), (-.68, 0, .1, 1.9), (.68, 0, .1, 1.9)): box((fx + dx, 2.82, 2.75), (a, .1, b), bois, .014, None, .01)
    for dz in (-.88, 0, .88): box((fx, 2.82, 2.75 + dz), (1.46, .1, .10 if dz else .05), bois, .014, None, .01)
    for s in (-1, 1): tube([(fx + s * .82, 2.72, 3.75), (fx + s * .78, 2.68, 2.8), (fx + s * .86, 2.7, 1.72)], .15, toon('#5a1f20', 'wood', '#33100f', .8, grime=.3), .016, None, [1, .8, 1.15])
    tube([(fx - 1.0, 2.7, 3.78), (fx + 1.0, 2.7, 3.78)], .03, toon('#8a6a34', gloss=.4), .010)
    # ampoules nues
    for x, y, z in ((1.05, .2, 3.95), (-1.5, 1.2, 4.05)):
        tube([(x, y, 4.9), (x, y, z + .16)], .012, toon('#0d0a08', grime=0), 0); lathe([(.02, .2), (.05, .19), (.055, .1), (.03, .08)], ch, .008, None, (x, y, z)); ball((x, y, z + .01), .075, toon('#ffd890', grime=0, glow=2.2), 0, seg=18)
    return dict(pluie=pl, porte=p, lampe=(1.05, .2, 3.95))

def affine(c, tete, z, large, calotte=None):
    """Silhouette fine : petite tête, cou visible, corps étroit. large = facteur de largeur du corps."""
    bpy.context.view_layer.update(); h = c['head']; h.scale = (tete * .96, tete * .96, tete); h.location.z = z
    for o in c['root'].children:
        if o is h or o == h: continue
        o.location.x *= large; o.location.y *= .9
        if o == c.get('arm') or o in [m['ep'] for m in c.get('mains', [])]: o.scale = (.86, .86, .96)
        else: o.scale.x *= large; o.scale.y *= .9
    if calotte: c['calotte'].scale = calotte

def scene2(w, h, samples, threads=0):
    reset(); s = setup(w, h, samples, threads); D = decor2(); A = dict(b=bete((-.15, 1.25, .1)), m=hadj.hadj((.85, -.4, 0)), n=petit.petit((-.62, -1.0, 0), 'pyjama'), D=D); wd = s.world.node_tree.nodes['Background']; wd.inputs[0].default_value = rgb('#1a2430'); wd.inputs[1].default_value = .22
    A['m']['mouth'].scale = (0, 0, 0); A['m']['root'].rotation_euler.z = -.15; A['n']['root'].rotation_euler.z = .12
    bouche(A['b']['gueule']); affine(A['m'], .70, 2.14, .74, (.95, .95, .72)); affine(A['n'], .74, 1.44, .78); affine(A['b'], .80, 2.98, .74)
    peau_ = toon('#dc9a68', grime=.12, gloss=.03); tube([(0, .02, 1.50), (0, .02, 1.85)], .105, peau_, .012, A['m']['root']); tube([(0, .01, .98), (0, .01, 1.20)], .085, toon('#c07a48', grime=.1, gloss=.03), .012, A['n']['root']); tube([(0, .0, 2.2), (0, -.10, 2.75)], .22, toon('#8b9484', grime=.38, fill=.09), .016, A['b']['root'], [1.3, .9, 1])
    L = A['L'] = dict(cle=light('SPOT', (3.1, -3.3, 4.3), 620, '#ffb877', .10, (-.1, -.2, 1.7), .95), fond=light('POINT', (.9, .6, 3.7), 150, '#ffae60', .08), frigo=light('AREA', (-.1, 2.5, 3.0), 34, '#8fd8e6', 1.3, (0, -1.5, 1.7)), bete=light('SPOT', (1.9, -2.6, 4.2), 190, '#ffc890', .12, (-.15, .8, 3.0), .6), bord=light('AREA', (-3.0, .9, 3.2), 46, '#6f9fd0', .5, (-.2, -.2, 1.8)), mur=light('POINT', (-2.4, -.6, 3.5), 120, '#ffb070', .3), face=light('SPOT', (1.3, -6.4, 2.9), 0, '#ffc08a', .25, (0, -2, 1.6), .8), dessous=light('SPOT', (-.15, -.7, .9), 0, '#9fe8c0', .05, (-.15, .9, 3.3), 1.3))
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(cam); s.camera = cam; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24 * 16 / 9 * .78; cd.lens = 32; aim(cam, (.0, -5.6, 2.0), (.0, 0, 2.0)); A['cam'] = cam; return s, A

if __name__ == '__main__':
    out, plan, w, n = os.path.abspath(sys.argv[1]), sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); s, A = scene2(w, w * 16 // 9, n, 1); b, m, no, cam = A['b'], A['m'], A['n'], A['cam']; fam = lambda r: r.children_recursive
    def cacher(L):
        for o in L: o.hide_render = True
    for o in m['cuillere']: o.hide_render = True
    for o in m['mouth'].children: o.hide_render = True
    Y = b['eyes']
    if plan == 'duo': [regle(e, 0, .1, .9, .2, .8) for e in Y]; sourcils(b, 0, .6)
    else:
        cacher(fam(m['root']) + fam(no['root']))
        if plan == 'sournois': [regle(e, .5, -.1, .55, .5, .8) for e in Y]; sourcils(b, 0, .7, .3); bouche(b['gueule'], ouvre=.1); aim(cam, (-.1, -2.5, 3.0), (-.1, 1, 2.85)); [bras2(q, (-1.0, .1, .25), (-1.5, 0, 0), (.4, 0, 0), .35) for q in b['mains']]
        elif plan == 'hurle': [regle(e, 0, 0, 1.2, 0, .5) for e in Y]; sourcils(b, .2, 1); bouche(b['gueule'], geant=1); b['head'].rotation_euler.x = -.1; aim(cam, (-.1, -3.3, 2.5), (-.1, 1, 2.6)); [bras2(q, (-.5, 2.1, 0), (-.3, .5, 0), (-.2, 0, 0), .15) for q in b['mains']]; A['L']['dessous'].data.energy = 70
        elif plan == 'triste': [regle(e, .1, .25, .8, .3, 1.7) for e in Y]; sourcils(b, .5, -1); bouche(b['gueule'], triste=1); b['head'].rotation_euler = (.15, .12, 0); aim(cam, (-.1, -2.7, 2.7), (-.1, 1, 2.6)); [bras2(q, (-.9, -.15, .45), (-1.65, 0, 0), (.3, 0, 0), .5) for q in b['mains']]
    s.render.filepath = out; bpy.ops.render.render(write_still=True)
