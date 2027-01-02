"""La bête du frigo, version articulée : vrais globes oculaires, paupières, sourcils, gueule qui s'étire, doigts."""
import toon as tk
from cuisine import *

def forme(ob, nom, pts):
    """Ajoute une forme-clé (mêmes points, autre position)."""
    if not ob.data.shape_keys: ob.shape_key_add(name='base', from_mix=False)
    k = ob.shape_key_add(name=nom, from_mix=False); k.data.foreach_set('co', [c for p in pts for c in p]); k.slider_max = 1.5; return k

def oeil(tete, c, r, iris, peau, sang=10, graine=1):
    """Globe qui tourne, pupille, paupières haute et basse. Axe du regard : -Y."""
    random.seed(graine); g = empty(c, tete); glo = empty((0, 0, 0), g); ball((0, 0, 0), r, toon('#efe6cf', grime=.25, gloss=.0, fill=.22), .016, glo, seg=40)
    ir = toon(iris, grime=0, fill=.3); ball((0, -r * .80, 0), (r * .50, r * .235, r * .50), ir, .007, glo, seg=36)
    for k in range(22): a = 2 * math.pi * k / 22; f = lambda q: (r * q * math.cos(a), -r * (.80 + .235 * math.sqrt(max(0, 1 - (q / .5) ** 2)) + .004), r * q * math.sin(a)); tube([f(.20), f(.33), f(.46)], r * .010, toon('#5d5410', grime=0, fill=.1), 0, glo, [.4, 1, .3], 3)
    pup = empty((0, -r * 1.03, 0), glo); ball((0, 0, 0), (r * .2, r * .025, r * .2), toon('#040303', grime=0, fill=0), 0, pup, seg=24)
    for dx, dz, q in ((-.2, .24, .105), (.2, -.17, .05)): ball((r * dx, -r * 1.03, r * dz), (r * q, r * .03, r * q), toon('#ffffff', grime=0, glow=1.0), 0, glo, seg=16)
    for k in range(sang):
        a = 2 * math.pi * k / sang + random.uniform(-.25, .25); pt = []
        for q in (1.25, 1.02, .84, random.uniform(.64, .72)): b = a + random.uniform(-.12, .12); pt.append((r * 1.004 * math.sin(q) * math.cos(b), -r * 1.004 * math.cos(q), r * 1.004 * math.sin(q) * math.sin(b)))
        tube(pt, r * .012, toon('#a02a22', grime=0, fill=.2), 0, glo, [1.5, 1, .7, .2], 4)
    def paupiere(sens):
        h = empty((0, 0, 0), g); N, M = 28, 10; R = r * 1.13; vs, fs = [], []
        for i in range(M + 1):
            for k in range(N + 1): th, ph = math.pi * k / N, math.pi * .62 * i / M; vs.append((R * math.cos(th), -R * math.sin(th) * math.cos(ph), sens * R * math.sin(th) * math.sin(ph)))
        for i in range(M):
            for k in range(N): a = i * (N + 1) + k; q = (a, a + N + 1, a + N + 2, a + 1); fs.append(q if sens > 0 else q[::-1])
        me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], [f[::-1] for f in fs]); me.update(); o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); finish(o, peau, .012, h)
        tube([(R * 1.01 * math.cos(math.pi * k / 16), -R * 1.02 * math.sin(math.pi * k / 16), 0) for k in range(17)], r * .055, peau, .010, h, None, 3); return h
    return dict(root=g, glo=glo, pup=pup, haut=paupiere(1), bas=paupiere(-1), r=r)

def regle(e, x=0, z=0, ouvert=1.0, pince=0.0, pup=1.0, roll=0.0):
    """x>0 regarde à droite de l'image, ouvert 0..1.3, pince : paupière basse qui remonte."""
    e['glo'].rotation_euler = (-z * .55, 0, x * .6); e['haut'].rotation_euler = (.10 - 1.12 * ouvert, roll, 0); e['bas'].rotation_euler = ((.10 if ouvert < .12 else .86) - .75 * pince, roll, 0); e['pup'].scale = (pup, 1, pup)
    if ouvert < .12: e['bas'].rotation_euler.x = .12

# --- la gueule -------------------------------------------------------------
Z0 = -.34
def yv(x, z=0): return -.70 * math.sqrt(max(.05, 1 - (x / 1.02) ** 2)) - .10
def contour(H, c, w):
    def haut(x): return Z0 + c * (x / w) ** 2 * w
    def bas(x): return haut(x) - H * max(0, 1 - (x / w) ** 2) ** .5
    return haut, bas, w
VAR = dict(base=(.035, .26, .50), ouvre=(.62, .16, .50), geant=(2.05, .05, .60), triste=(.05, -.42, .30), rond=(.34, -.10, .26))

def gueule(tete, peau):
    av = set(bpy.data.objects); gum = toon('#5b1c2b', grime=.2, gloss=.3); noir = toon('#0a0306', **K); dent = toon('#e2d3a0', 'wood', '#a98c4e', 1.2, grime=.2, gloss=.25, fill=.14)
    def menton(v):
        h, b, w = contour(*v); H = v[0]; zc = (h(0) + .10 + b(0) - .20) / 2; rz = (h(0) + .10 - b(0) + .20) / 2 + .05; P = []
        for i in range(25):
            for k in range(48): a, p = 2 * math.pi * k / 48, math.pi * i / 24; P.append(((w + .17 + .03 * H) * math.sin(p) * math.cos(a), -.18 + .60 * math.sin(p) * math.sin(a), zc + rz * math.cos(p)))
        return P
    def cavite(v):
        h, b, w = contour(*v); P = []
        for j in range(9):
            for k in range(33): x = -w + 2 * w * k / 32; f = j / 8; P.append((x, yv(x) - .015 + .02 * math.sin(math.pi * f), h(x) * (1 - f) + b(x) * f))
        return P
    def grille(P, a, b, mat, line, inv=False):
        fs = [(i * b + k, i * b + (k + 1) % b, (i + 1) * b + (k + 1) % b, (i + 1) * b + k) for i in range(a - 1) for k in range(b if inv else b - 1)]; me = bpy.data.meshes.new('g'); me.from_pydata(P, [], [f[::-1] for f in fs] if not inv else [f[::-1] for f in fs]); me.update(); o = bpy.data.objects.new('g', me); bpy.context.collection.objects.link(o); return finish(o, mat, line, tete)
    def dents(v):
        random.seed(12); h, b, w = contour(*v); H = v[0]; L = []; n = 15
        for k in range(n):
            x = -w * .94 + 2 * w * .94 * k / (n - 1); cx = math.sqrt(max(0, 1 - (x / w) ** 2)); t = random.uniform(.75, 1.15) * (1.35 if k in (3, 11) else 1); e = .155 * (.55 + .45 * cx) * t * (1 + .55 * H)
            L.append(((x, yv(x) - .035, h(x) + .025), (random.uniform(-.08, .08), -.10, -1), e, .036 * (1 + .25 * H)))
        for k in range(n - 1):
            x = -w * .88 + 2 * w * .88 * k / (n - 2); cx = math.sqrt(max(0, 1 - (x / w) ** 2)); t = random.uniform(.75, 1.15) * (1.5 if k in (2, 11) else 1); e = .145 * (.55 + .45 * cx) * t * (1 + .55 * H)
            L.append(((x, yv(x) - .045, b(x) - .03), (random.uniform(-.08, .08), -.10, 1), e, .036 * (1 + .25 * H)))
        for r_ in range(3):                                                                 # rangées au fond de la gorge
            for k in range(9 - r_): x = (w * (.80 - .16 * r_)) * (-1 + 2 * k / (8 - r_)); f = (.16 + .13 * r_); L.append(((x, yv(x) - .02, h(x) - H * f), (-x * .3, -.5, -1), .11 * min(1.6, H) + .001, .030 * min(1.5, H) + .0005)); L.append(((x, yv(x) - .02, b(x) + (h(x) - b(x)) * (f - .04)), (-x * .3, -.5, 1), .11 * min(1.6, H) + .001, .030 * min(1.5, H) + .0005))
        return L
    def levres(v): h, b, w = contour(*v); N = 24; return [(x, yv(x) - .03, h(x) + .015) for x in [-w + 2 * w * k / N for k in range(N + 1)]] + [(x, yv(x) - .03, b(x) - .015) for x in [w - 2 * w * k / N for k in range(1, N)]] + [(-w, yv(-w) - .03, h(-w) + .015)]
    def langue(v):
        h, b, w = contour(*v); H = v[0]; k = min(1, H / .5); z = b(0) + .03
        return [(0, yv(0) + .02, z + .10 * H), (.03, yv(0) - .10 * k, z + .02), (.06, yv(0) - .20 * k, z - .10 * k), (.02, yv(0) - .22 * k, z - .34 * k), (.07, yv(0) - .26 * k, z - .50 * k)]
    obs = []
    def serie(faire):
        o = faire(VAR['base'])
        for nm in list(VAR)[1:]:
            q = faire(VAR[nm]); forme(o, nm, [tuple(p.co) for p in q.data.vertices]); bpy.data.objects.remove(q)
        obs.append(o)
    serie(lambda v: grille(menton(v), 25, 48, peau, .022, True)); serie(lambda v: grille(cavite(v), 9, 33, noir, 0)); serie(lambda v: spikes(dents(v), dent, .008, tete, 8))
    serie(lambda v: tube(levres(v), .034, gum, .012, tete, None, 3)); serie(lambda v: tube(langue(v), .10 * min(1, v[0] / .5) + .004, toon('#93304a', grime=.25, gloss=.3), .012, tete, [1.2, 1.25, 1.1, .8, .25], 6))
    return dict(obs=obs, tout=list(set(bpy.data.objects) - av))
def bouche(G, **p):
    for o in G['obs']:
        for k in o.data.shape_keys.key_blocks[1:]: k.value = p.get(k.name, 0)

def main(racine, s, fur, peau, griffe, sombre):
    """Bras en pivots : épaule, coude, poignet, 5 doigts à 2 phalanges. Au repos il pend (-Z), la paume vers l'avant."""
    ep = empty((s * .86, -.02, 2.30), racine); L1, L2 = .92, .95; tube([(0, 0, .05), (s * .05, 0, -.4), (0, 0, -L1)], .125, fur, .016, ep, [1.35, 1, .75])
    random.seed(30 + s); spikes([((random.uniform(-.09, .09), random.uniform(-.1, .1), -random.uniform(.0, .9)), (random.uniform(-.8, .8), random.uniform(-.8, .5), -1), random.uniform(.15, .36), .020) for _ in range(70)], sombre, .006, ep, 5)
    co = empty((0, 0, -L1), ep); ball((0, 0, 0), .115, peau, .014, co, seg=20); tube([(0, 0, 0), (s * .03, 0, -.45), (0, 0, -L2)], .085, peau, .014, co, [1.1, .85, .8]); spikes([((random.uniform(-.06, .06), random.uniform(0, .07), -random.uniform(.05, .6)), (random.uniform(-.6, .6), .5, -1), random.uniform(.1, .24), .015) for _ in range(26)], sombre, .006, co, 5)
    po = empty((0, 0, -L2), co); ball((0, 0, -.10), (.17, .085, .17), peau, .015, po, seg=24); doigts = []
    for k, (x, a, l) in enumerate(((-.15, -.30, .25), (-.06, -.10, .30), (.04, .08, .31), (.13, .26, .27), (s * -.17, s * -1.0, .19))):
        d = empty((x, 0, -.20 if k < 4 else -.06), po); d.rotation_euler = (0, -a, 0); e = empty((0, 0, 0), d); tube([(0, 0, .03), (0, 0, -l)], .044, peau, .010, e, [1.05, .85]); ball((0, 0, -l), .05, peau, .009, e, seg=14)
        f = empty((0, 0, -l), e); tube([(0, 0, 0), (0, 0, -l * .8)], .038, peau, .010, f, [1, .8]); spikes([((0, 0, -l * .74), (0, -.15, -1), .20, .042)], griffe, .008, f, 9); doigts.append((e, f))
    return dict(ep=ep, co=co, po=po, doigts=doigts, s=s)
def bras2(m, ep=(0, 0, 0), co=(0, 0, 0), po=(0, 0, 0), pli=.2):
    """Angles en radians. ep.x<0 : lève le bras vers l'avant. ep.y>0 : écarte. pli : doigts fermés 0..1."""
    s = m['s']; m['ep'].rotation_euler = (ep[0], -s * ep[1], s * ep[2]); m['co'].rotation_euler = (co[0], -s * co[1], s * co[2]); m['po'].rotation_euler = (po[0], -s * po[1], s * po[2])
    for i, (a, b) in enumerate(m['doigts']): q = pli if isinstance(pli, (int, float)) else pli[i]; a.rotation_euler.x = -1.35 * q - .1; b.rotation_euler.x = -1.5 * q - .25

def bete(loc):
    random.seed(11); root = empty(loc)
    fur = toon('#2c3038', 'wood', '#12151b', .7, grime=.35, fill=.06); sombre = toon('#0f1116', grime=.1, fill=.04); peau = toon('#8b9484', grime=.38, fill=.09); ventre = toon('#a3a58d', grime=.35, fill=.09); os_ = toon('#cdbd8c', 'wood', '#84703c', .8, grime=.35, gloss=.08); griffe = toon('#d9c68a', 'wood', '#5a3a1c', 1.5, grime=.2, gloss=.25); encre = toon('#0b0708', **K); rose = toon('#a5675a', grime=.2, fill=.09)
    B = (.80, .58, 1.28); torso = empty((0, .05, 1.35), root); ball((0, 0, 0), B, fur, .022, torso); ball((0, -.20, -.12), (.60, .44, .98), ventre, .012, torso); ball((0, .10, 2.22), (.98, .48, .42), fur, .022, root)
    for k in range(5):
        v = .46 - .16 * k
        for s in (-1, 1): tube([(s * .05, -.645 + .10 * abs(v), v * 1.0), (s * .26, -.60 + .10 * abs(v), v + .04), (s * .44, -.46 + .1 * abs(v), v - .03)], .012, encre, 0, torso, [.3, 1, .2], 4)
    tete = empty((0, -.24, 2.98), root); S = (.76, .70, .86); ball((0, 0, .12), S, peau, .024, tete); ball((0, .15, .22), (.80, .66, .84), fur, .018, tete)
    def touffe(c, E, n, L, ok):
        it = []
        while len(it) < n:
            d = Vector([random.gauss(0, 1) for _ in range(3)]).normalized()
            if d.y > .55 or not ok(d): continue
            nr = Vector([d[i] / E[i] for i in range(3)]).normalized(); it.append(([c[i] + d[i] * E[i] * .96 for i in range(3)], nr + Vector((random.uniform(-.35, .35), 0, random.uniform(-1.1, .25))), L * random.uniform(.5, 1.5), random.uniform(.012, .028)))
        return it
    hv = lambda d: not (d.y < -.25 and abs(d.x) < .80 and d.z < .80); ht = lambda d: not (d.y < -.25 and abs(d.x) < .86 and d.z < .66)
    for m, n in ((fur, 190), (sombre, 190)):
        spikes(touffe((0, .05, 1.35), B, n, .30, hv), m, .006, root, 5); spikes(touffe((0, .10, 2.22), (.98, .48, .42), n // 2, .34, lambda d: 1), m, .006, root, 5); spikes(touffe((0, .15, .22), (.80, .66, .84), n, .27, ht), m, .006, tete, 5)
    # le grand œil et les deux petits
    yeux = [oeil(tete, (0, -.50, .36), .34, '#c9a81c', peau, 12, 1), oeil(tete, (-.52, -.44, .28), .135, '#b8401c', peau, 6, 2), oeil(tete, (.54, -.42, .38), .155, '#b8401c', peau, 6, 3)]
    for c, r in (((0, -.50, .36), .34), ((-.52, -.44, .28), .135), ((.54, -.42, .38), .155)):
        for j in range(3): R = r * (1.20 + .10 * j); tube([(c[0] + R * math.cos(a), c[1] - r * (.50 - .10 * j), c[2] + R * math.sin(a)) for a in [math.pi * (1.15 + .70 * q / 8) for q in range(9)]], .008, encre, 0, tete, [.1, .7, 1, 1, 1, 1, 1, .7, .1], 3)
    # sourcils en poils raides, très mobiles
    brows = []
    for s in (-1, 1):
        b = empty((s * .24, -.82, .76), tete); brows.append(b); tube([(-s * .20, .02, -.02), (0, -.03, .035), (s * .30, .10, .0)], .065, fur, .014, b, [.9, 1.2, .35]); random.seed(7)
        spikes([((s * x, -.035 + .08 * max(0, x), .01 + random.uniform(-.03, .05)), (s * random.uniform(.5, 1.3), -.35, random.uniform(-.1, .7)), random.uniform(.12, .22), .020) for x in [random.uniform(-.2, .28) for _ in range(26)]], sombre, .006, b, 5)
    for s in (-1, 1): ball((s * .075, -.755, -.12), (.032, .03, .055), encre, 0, tete, Vector((s * .5, 0, 1)).to_track_quat('Z', 'Y'), 14)
    ball((0, -.70, -.075), (.17, .11, .085), rose, .012, tete, seg=24)
    for s in (-1, 1): ball((s * .09, -.79, -.095), (.034, .02, .026), encre, 0, tete, None, 14)
    for s in (-1, 1):
        for j in range(3): tube([(s * (.60 - .02 * j), -.50, -.02 - .07 * j), (s * (.52 - .03 * j), -.60, -.06 - .08 * j), (s * (.44 - .03 * j), -.66, -.05 - .08 * j)], .008, encre, 0, tete, [.1, 1, .1], 4)
        # oreilles et bois
        o = empty((s * .70, .02, .22), tete); o.rotation_euler = (0, 0, 0); spikes([((0, 0, 0), (s, .1, .28), .58, .17)], peau, .016, o, 12); spikes([((s * .05, -.075, .0), (s, .05, .28), .42, .10)], rose, .0, o, 12)
        tube([(s * .36, -.02, .82), (s * .60, -.06, 1.0), (s * .84, -.1, .96), (s * 1.06, -.12, 1.10), (s * 1.12, -.16, 1.42)], .085, os_, .014, tete, [1.3, 1.1, .9, .7, .08]); tube([(s * .66, -.06, .98), (s * .70, -.1, 1.16), (s * .62, -.14, 1.34)], .05, os_, .012, tete, [1.1, .8, .1])
    # cicatrice recousue sur le crâne
    tube([(-.34, -.50, .86), (-.24, -.52, .92), (-.12, -.50, .965)], .010, encre, 0, tete, None, 4)
    G = gueule(tete, peau); mains = [main(root, s, fur, peau, griffe, sombre) for s in (-1, 1)]
    for m in mains: bras2(m)
    return dict(root=root, head=tete, eyes=yeux, brows=brows, gueule=G, mains=mains, torso=torso)

def sourcils(b, haut=0.0, mechant=0.0, asym=0.0):
    """haut : soulève. mechant>0 : en V ; <0 : pitié. asym : un seul se lève."""
    for s, g in zip((-1, 1), b['brows']): g.location.z = .76 + .12 * haut + .10 * asym * s - .10 * max(0, mechant); g.rotation_euler = (0, -s * .62 * mechant, 0)
