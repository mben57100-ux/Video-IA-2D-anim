"""Épisode 1 complet : le hook (hook3.py) puis la suite, plans S1 à S21.
usage: suite.py dossier largeur samples i/nb [pas] [images...]"""
import os, sys; ICI = os.path.dirname(os.path.abspath(__file__)); os.environ['MINUTAGE'] = ICI + '/../episodes/01-complet.json'; sys.path.insert(0, ICI)
import bete2; from hook3 import *
V3 = Vector; TEINTE = {'#8b9484': '#a17f97', '#a3a58d': '#c0a0ae', '#2c3038': '#54242f', '#0f1116': '#2b1017', '#c9a81c': '#63b043', '#b8401c': '#3f8fb0', '#5b1c2b': '#d0243c', '#a5675a': '#b8506a'}

def maman():
    """La mère : même famille que la bête, mais mauve, énorme, foulard à pois, bigoudis, créoles et rouge à lèvres."""
    o_ = bete2.toon; bete2.toon = lambda c, *a, **k: o_(TEINTE.get(c, c), *a, **k)
    try: g = bete((0, 2.2, 0))
    finally: bete2.toon = o_
    bouche(g['gueule']); affine(g, .86, 2.98, .92); tube([(0, .0, 2.2), (0, -.10, 2.75)], .27, toon('#a17f97', grime=.38, fill=.09), .016, g['root'], [1.3, .9, 1]); h = g['head']
    fou = toon('#b3262e', grime=.3, fill=.10); pois = toon('#f2e3c0', grime=.1, fill=.16); ball((0, .22, .36), (.88, .74, .86), fou, .020, h); random.seed(3)
    for k in range(46):
        d = V3((random.gauss(0, 1), random.gauss(-.5, 1), random.gauss(.4, 1))).normalized()
        if d.z > -.3: ball((.88 * d.x, .22 + .74 * d.y, .36 + .86 * d.z), (.055, .055, .012), pois, 0, h, d.to_track_quat('Z', 'Y'), 14)
    for s in (-1, 1): tube([(s * .80, -.10, .0), (s * .62, -.34, -.50), (s * .10, -.52, -.92)], .10, fou, .014, h, [.9, 1, .7]); spikes([((s * .05, -.54, -.92), (s, -.1, -.5), .38, .12)], fou, .014, h, 10)
    ball((0, -.56, -.92), (.10, .08, .09), fou, .014, h)
    rose = toon('#e58aa4', 'stripes', '#b84e70', 9, grime=.1, fill=.14)
    for x, z in ((-.34, 1.00), (0, 1.08), (.34, 1.00)): tube([(x - .15, -.36, z), (x + .15, -.36, z)], .115, rose, .014, h); ball((x - .15, -.36, z), (.03, .09, .09), toon('#8e3350', grime=.1), .006, h); ball((x + .15, -.36, z), (.03, .09, .09), toon('#8e3350', grime=.1), .006, h)
    for s in (-1, 1): tube([(s * 1.06 + .15 * math.cos(a), -.08, .02 + .15 * math.sin(a)) for a in [2 * math.pi * k / 18 for k in range(20)]], .026, toon('#e2b23e', grime=.1, gloss=.6, fill=.16), .008, h)
    for e in g['eyes']: r = e['r'] * 1.15; spikes([((r * math.cos(a), -r * math.sin(a) * 1.0, .0), (math.cos(a) * 1.2, -math.sin(a) * .7, .55), e['r'] * .48, e['r'] * .06) for a in [math.pi * (.14 + .72 * k / 8) for k in range(9)]], toon('#0b0708', grime=0, fill=0), 0, e['haut'], 5)
    g['root'].scale = (1.28,) * 3; return g

def assiette(parent, sale=False):
    g = empty((0, 0, 0), parent); lathe([(.01, 0), (.13, 0), (.24, .045), (.235, .055), (.13, .018), (.01, .018)], toon('#f1e8d2', grime=.12, gloss=.35, fill=.10), .012, g); lathe([(.165, .034), (.205, .050), (.20, .054), (.16, .038)], toon('#2f6f86', grime=.1), 0, g)
    if sale: random.seed(6); [ball((random.uniform(-.1, .1), random.uniform(-.1, .1), .03), (random.uniform(.008, .022),) * 3, toon('#c98a3c', grime=.3), .004, g, seg=10) for _ in range(16)]
    return g

def evier():
    """Le coin vaisselle, derrière la banquette : bac, robinet, pile d'assiettes, mousse."""
    g = empty((.22, 0, 0)); bois = toon('#5d351f', 'wood', '#2e170c', .6, grime=.3); pl = toon('#cfc3a4', grime=.35, gloss=.2); ch = toon('#aab2b6', grime=.2, gloss=.8); mou = toon('#eef7fa', grime=0, gloss=.3, fill=.30)
    box((1.0, .05, .80), (2.1, .55, 1.45), bois, .018, g, .02); box((1.0, .05, 1.55), (2.25, .70, .10), pl, .018, g, .03); box((1.0, -.02, 1.66), (.95, .50, .16), ch, .016, g, .05)
    tube([(1.62, .22, 1.60), (1.62, .22, 2.02), (1.50, .14, 2.14), (1.36, .05, 2.08), (1.34, .04, 1.98)], .035, ch, .010, g)
    for k in range(7): a = assiette(g); a.location = (.18 + .02 * sin(k * 2.3), .0, 1.60 + .05 * k); a.rotation_euler.y = .05 * sin(k * 1.7)
    for k in range(4): a = assiette(g); a.location = (1.92 + .015 * sin(k * 3), .02, 1.60 + .05 * k)
    random.seed(9); [ball((1.0 + random.uniform(-.42, .42), -.06 + random.uniform(-.18, .16), 1.74 + random.uniform(0, .07)), (random.uniform(.05, .11),) * 3, mou, .008, g, seg=16) for _ in range(30)]
    b = []
    for k in range(9): o = ball((0, 0, 0), (random.uniform(.025, .055),) * 3, toon('#bfe6f2', grime=0, gloss=.9, fill=.35), .005, g, seg=14); b.append((o, random.random(), random.uniform(-.4, .4), random.uniform(.35, .6)))
    return g, b

def tablier(torso):
    g = empty((0, 0, 0), torso); m = toon('#e07f93', 'stripes', '#f7ead6', 7, grime=.2, fill=.12); bl = toon('#fbf1e0', grime=.12, fill=.16)
    def y(x, z): q = 1 - (x / .84) ** 2 - (z / 1.34) ** 2; p = 1 - (x / .64) ** 2 - ((z + .12) / 1.02) ** 2; return min(-.62 * math.sqrt(max(.02, q)), -.20 - .48 * math.sqrt(max(0, p))) - .13
    def f(u, v): z = .78 - 1.75 * v; w = .50 if v < .42 else .50 + .20 * min(1, (v - .42) / .12); x = w * (2 * u - 1); return (x, y(x, z), z)
    surface(f, 30, 40, m, .014, g)
    for s in (-1, 1): tube([(s * .44, y(.44, .76), .76), (s * .42, -.42, .92), (s * .34, -.16, 1.10)], .035, bl, .008, g)
    tube([(x, y(x, .78) - .01, .78 + .02 * math.sin(x * 40)) for x in [-.50 + 1.0 * k / 24 for k in range(25)]], .035, bl, .008, g); tube([(x, y(x, .04) - .02, .04) for x in [-.64 + 1.28 * k / 20 for k in range(21)]], .04, bl, .010, g)
    c = empty((0, y(0, .42) - .03, .42), g); rg = toon('#c8283c', grime=.1, fill=.14); [ball((s * .065, 0, .03), (.095, .03, .085), rg, .010, c) for s in (-1, 1)]; spikes([((0, 0, .03), (0, 0, -1), .19, .125)], rg, .010, c, 12); return g

class Episode(Hook):
    def __init__(s, w, smp):
        super().__init__(w, smp); b = s.b; bpy.context.view_layer.update(); s.ampoule = []
        for o in bpy.data.objects:
            if o.type == 'MESH' and not o.parent: c = o.matrix_world @ (sum((V3(q) for q in o.bound_box), V3()) / 8); s.ampoule += [o] if abs(c.x - 1.05) < .05 and abs(c.y - .2) < .05 and c.z > 3.8 else []
        R = toon('#c8402c', grime=.15, gloss=.35, fill=.16); s.bo2, s.bo3 = empty((-.34, -.30, 1.06), b['head']), empty((.56, -.22, .96), b['head']); [ball((0, 0, 0), (.18, .18, .21), R, .014, q) for q in (s.bo2, s.bo3)]
        bl = toon('#f0dcc0', grime=.1, fill=.14)
        for a in (-.7, .7): tube([(-.10 * cos(a), -.19, .02 - .10 * sin(a)), (0, -.225, .02), (.10 * cos(a), -.19, .02 + .10 * sin(a))], .034, bl, .007, s.bo2, None, 4)
        g = s.tel = empty((0, -.10, -.26), b['mains'][1]['po']); g.rotation_euler = (1.2, 0, 0); box((0, 0, 0), (.17, .07, .50), toon('#17181c', grime=.2, gloss=.4), .012, g, .03)
        for k in range(9): ball((-.045 + .045 * (k % 3), -.04, .03 - .06 * (k // 3)), (.016, .012, .016), toon('#c9c9c4', grime=0, fill=.2), .003, g, seg=10)
        ball((0, -.04, .17), (.03, .016, .03), toon('#e0302a', grime=0, glow=.5), .004, g, seg=14)
        s.vide = assiette(None, True); s.sale = assiette(None, True); s.propre = assiette(b['mains'][0]['po']); s.propre.location = (0, -.10, -.30); s.propre.rotation_euler = (1.3, 0, 0)
        ep = s.eponge = empty((0, -.10, -.24), b['mains'][1]['po']); box((0, 0, 0), (.26, .12, .17), toon('#e9c53a', grime=.25, fill=.12), .012, ep, .03); box((0, -.07, 0), (.26, .03, .17), toon('#3f7d4a', grime=.3), .008, ep, .01)
        s.joues = []; pe = toon('#8b9484', grime=.38, fill=.09)
        for q in (-1, 1): j = empty((q * .46, -.52, -.34), b['head']); ball((0, 0, 0), (.25, .22, .23), pe, .016, j); s.joues.append(j)
        mi = s.miettes = empty((0, 0, 0), b['head']); random.seed(12); [ball((random.uniform(-.42, .42), -.80 + .0, random.uniform(-.62, -.24)), (random.uniform(.014, .034),) * 3, toon('#c98a3c', grime=.3), .005, mi, seg=10) for _ in range(20)]
        s.evier, s.bulles = evier(); s.tab = tablier(b['torso']); s.mere = maman(); s.extra = [s.tel, s.vide, s.sale, s.propre, s.eponge, s.miettes, s.evier, s.tab, s.mere['root'], *s.joues]; s.mbase = s.mere['head'].location.copy(); s.cache = {}
        s.L['maman'] = light('SPOT', (.6, -1.6, 4.3), 0, '#ffcf9a', .12, (-.1, 2, 3.0), .7); s.en['maman'] = 0; s.L['plonge'] = light('SPOT', (2.6, -1.9, 4.2), 0, '#ffc890', .12, (1.2, .9, 2.8), .7); s.en['plonge'] = 0; s.tv = s.L['tele'].data.color[:]
    def prend(s, nom, mn, racine, cible, ech=1):
        if nom not in s.cache: R = V3(racine); s.cache[nom] = atteint(mn, R, R + (V3(cible) - R) / ech)
        return s.cache[nom]
    def assis(s, t):
        """Les trois sur la banquette, la bête au milieu."""
        b, m, n = s.b, s.m, s.n; s.montre(s.pl2, 0); s.montre(s.pl3, 1); m['root'].location.x = .92; n['root'].location.x = -.94; m['arm'].rotation_euler = (0, -.95, 0); s.R0 = V3((-.02, Y + .35, -.95)); b['root'].location = s.R0 + V3((0, 0, .03 * sin(t * 2.7)))
        for q, d in (('h1', .30), ('i-1', -.36), ('i1', -.36)): s.pieds[q].location.x += d
        for q in b['mains']: bras2(q, (-.55, .05, .55), (-1.35, 0, 0), (.1, 0, 0), .6)
    def pose(s, f):
        t = f / FPS; p = next((q for q in T['plans'] if q['debut'] <= t < q['fin'] - 1e-4), T['plans'][-1]); P = p['plan']; s.montre(s.b['root'], 1)
        super().pose(f); [s.montre(g, 0) for g in s.extra]; s.bo2.scale = s.bo3.scale = (.001,) * 3; s.L['tele'].data.color = s.tv
        for o in s.ampoule: o.hide_render = P[0] == 'S' and 13 <= int(P[1:]) <= 20
        if P[0] != 'S': return
        N = int(P[1:]); u, D = t - p['debut'], p['fin'] - p['debut']; k = u / D; A, b, m, n, L, M = s.A, s.b, s.m, s.n, s.L, s.mere; G = b['gueule']; por = A['D']['porte']; br = sin(t * 2.6); cl = lambda a, d=.13: a <= u < a + d; lar = 0; va = lambda i: voix(t, i); Q = b['mains']; vue = lambda *g: [s.montre(x, 1) for x in g]
        por.rotation_euler.z = -.01; L['frigo'].data.energy = 0; s.pieds['h-1'].scale = (.001,) * 3; b2 = N >= 6; b3 = N >= 10; imp = 0
        if N >= 5: s.pieds['h1'].scale = (.001,) * 3
        if N <= 12: s.assis(t)
        if 2 <= N <= 5: c_ = [(1, .45, .75), (.45, .95, 1), (1, .9, .4)][int(t * 4) % 3]; L['tele'].data.color = c_; L['tele'].data.energy *= 1.5
        if N == 1:                                                                            # penalty !
            j = abs(sin(u * 9)) * (u < 2.5); v = va('20i'); n['root'].location.z += .10 * j; n['head'].rotation_euler = (-.08 * j, .10 * sin(u * 9), .10 + .05 * sin(u * 18)); s.dit(n, v); s.regard(n, .155, .02, -.02, cl(1.5, .1), .85); [setattr(q.location, 'z', q.location.z + .04) for q in n['brows']]
            s.yeux(-.45 if u < 1.5 else -.1, -.1, 0 if cl(1.5, .1) else 1.15, 0, 1.1); sourcils(b, .5, -.3); bouche(G, rond=.25); s.regard(m, .168, -.02, -.1); s.plan(-.66, 1.66, 2.25, -1, k, .10)
        elif N == 2:                                                                          # clic : dessins animés
            vue(s.tel); v = va('21b'); a = back(0, .3, u); zap = s.prend('zap', Q[1], s.R0, (.34, Y - .62, 1.36)); bras2(Q[1], (zap[0][0] - .08 * a, *zap[0][1:]), zap[1], (.2, 0, 0), .75); w = ss(.3, .6, u); bras2(Q[0], (-.9 * w - .4, .05, .55), (-1.5, 0, 0), (.2, 0, .1 * sin(t * 14) * w), .35)
            s.yeux(0, -.12, 0 if cl(.28, .09) or cl(2.2, .1) else 1.3, .0, 1.0 + .95 * w); sourcils(b, .75 * w + .1, -.45 * w); bouche(G, ouvre=.30 * w + .75 * v, rond=.15); b['head'].rotation_euler = (-.04, .16 * sin(u * 6) * w, .05 * sin(u * 3)); b['root'].location.z += .05 * abs(sin(u * 12)) * w; s.plan(.0, 1.98, 2.25, -.9, k, .12)
        elif N == 3:                                                                          # ils tournent la tête, lentement
            vue(s.tel); v = va('22h'); x = ss(.15, .85, u); zap = s.prend('zap', Q[1], s.R0, (.34, Y - .62, 1.36)); bras2(Q[1], zap[0], zap[1], (.2, 0, 0), .75); y_ = ss(1.5, 1.9, u); s.yeux(.10 + .65 * y_, -.10, 0 if cl(1.5, .11) else 1.25, 0, 1.9 - 1.3 * y_); sourcils(b, .6, -.6 * y_); bouche(G, ouvre=.35 * (1 - y_), rond=.3 * y_); b['head'].rotation_euler.z = .10 * y_
            m['head'].rotation_euler = (.04 + .07 * v, .04, -.06 - .78 * x); m['root'].rotation_euler.z = -.25 * x; s.dit(m, v); s.regard(m, .168, -.10 * x, -.06 + .14 * x, cl(.08, .16) or cl(2.0, .1)); n['head'].rotation_euler.z = .55 * ss(.3, .9, u); s.regard(n, .155, .2 * x, .05); s.plan(.52, 1.74, 2.45, -1, k, .14)
        elif N == 4:                                                                          # oh non
            vue(s.tel); v = va('23i'); zap = s.prend('zap', Q[1], s.R0, (.34, Y - .62, 1.36)); bras2(Q[1], zap[0], zap[1], (.2, 0, 0), .75); n['head'].rotation_euler = (.05, .05, .20 + .22 * sin(u * 8) * (.4 + .6 * (v > .05))); n['root'].location.x -= .10 * ss(1.2, 2.2, u); s.dit(n, v); s.regard(n, .155, .25, .08, cl(.6, .1), .75); [setattr(q.location, 'z', q.location.z + .05) for q in n['brows']]
            s.yeux(-.6 if u < 1.5 else .6, -.05, 0 if cl(1.45, .1) else 1.2, 0, .6); sourcils(b, .5, -.8); bouche(G, triste=.8); s.plan(-.70, 1.64, 2.1, -1, k, .10)
        elif N in (5, 9):                                                                     # BONK n° 2 et n° 3
            h = .30 if N == 5 else .35; c = u - h; imp = max(0, 1 - c / .30) if c >= 0 else 0; z = min(1, u / h); b['root'].scale = (1 + .10 * imp, 1, 1 - .16 * imp); o = s.bab if N == 5 else s.pieds['i1']; s.montre(o, 1); o.scale = (1.5,) * 3; tc = V3((-.22 if N == 5 else .36, -1.15, 2.98)); de = V3((1.5, -2.6, 1.7))
            o.location = de.lerp(tc, z) + V3((0, 0, .35 * sin(math.pi * z))) if c < 0 else tc + V3(((-1.6 if N == 5 else 1.6) * c, -.6 * c, 2.4 * c - 6 * c * c)); o.rotation_euler = (1.2 - 20 * u, .3, 12 * max(0, c)); v = va('24b') if N == 5 else .7 * imp
            if c < 0: s.yeux(.5, .1, 1.3, 0, .35); sourcils(b, .6, -.7); bouche(G, rond=.8)
            else: w = ss(0, .8, c); s.yeux(.5 * sin(u * 16) * (1 - w), .25 * cos(u * 16) * (1 - w), .15 + .7 * w - .1 * imp, .1, .6); sourcils(b, .3, -.9); bouche(G, ouvre=min(1, .5 * imp + 1.0 * v), triste=.8 * (1 - imp) * (v < .1)); b['head'].rotation_euler = (.06, .20 * sin(c * 12) * (1 - .6 * w), 0); lar = c > .45
            g = back(h + .12, h + .38, u); b2, b3 = (g, 0) if N == 5 else (1, g); s.montre(s.et, 0 <= c < .13); s.et.location = tc + V3((0, -.1, .05)); s.et.scale = (.5 + 1.2 * max(0, c),) * 3; s.et.rotation_euler.y = .3 * (1 if N == 5 else -1); m['head'].rotation_euler.z = -.5; s.regard(m, .168, -.1, .02); s.plan(.0, 2.02, 2.55, -.9, 0, 0, .06 * imp, t)
        elif N == 6:                                                                          # l'assiette vide
            vue(s.vide); v = va('25h'); a = back(.0, .35, u); m['arm'].rotation_euler = (-.55 * a, -.55, 0); s.vide.location = V3((.50, Y - .72, .95 + .42 * a)); s.vide.rotation_euler = (1.05 + .05 * sin(u * 5), 0, .12); y_ = ss(1.0, 1.3, u); m['head'].rotation_euler = (.14 * (1 - y_) + .05 * v, .05, -.20 - .55 * y_); s.dit(m, v); s.regard(m, .168, -.10, -.22 * (1 - y_) + .08, cl(.95, .13))
            s.yeux(-.7, .05, 0 if cl(.5, .1) else 1.1, 0, .7); sourcils(b, .5, -.5); bouche(G); vue(*s.joues, s.miettes); b['head'].rotation_euler.z = -.25; s.plan(.52, 1.72, 2.45, -1, k, .10)
        elif N == 7:                                                                          # la bouche pleine
            vue(*s.joues, s.miettes); v = va('26b'); mc = sin(u * 17) * (v < .08) * (u < 1.9)
            for i, j in enumerate(s.joues): j.scale = (1 + .10 * mc, 1, 1 - .10 * mc)
            s.yeux((-.75 if u < .5 else .75 if u < .95 else .55), -.05, 0 if cl(.46, .09) or cl(.93, .08) or cl(1.7, .09) else 1.2, 0, .7); sourcils(b, .6, -.7, .3); bouche(G, rond=.9 * v); b['head'].rotation_euler = (.03, .04 * mc, .16 * ss(.9, 1.2, u)); s.miettes.location.z = -.10 * max(0, sin(u * 8)) * (v > .1); bras2(Q[0], (-1.1, -.05, .6), (-1.75, 0, 0), (.3, 0, 0), .5); s.plan(.0, 2.0, 1.85, -.9, k, .10)
        elif N == 8:                                                                          # les invités !
            v = va('27h'); x = ss(.0, .25, u); m['arm'].rotation_euler = (-1.15 * x + .16 * sin(u * 20) * (u < 2.0), -.35, 0); m['head'].rotation_euler = (.02 + .10 * v, .05 + .03 * sin(u * 24) * v, -.55); m['root'].rotation_euler.z = -.22; m['root'].location.z += .05 * v; s.dit(m, v); s.regard(m, .168, -.10, .08, False, .8); sl = s.pieds['i1']; q = back(1.5, 1.85, u)
            if q > .02: sl.location = V3((.38, Y - .62, 1.18 + .30 * q)); sl.rotation_euler = (-.3, .3, .3 + .15 * sin(u * 22)); sl.scale = (1.25,) * 3
            n['head'].rotation_euler.z = .5; s.regard(n, .155, .25, .05 if u < 1.6 else .2, cl(1.6, .1)); s.yeux(.75, 0 if u < 1.6 else .15, 0 if cl(1.6, .1) else 1.25, 0, .5); sourcils(b, .6, -.9); bouche(G, triste=.5, rond=.3); vue(s.miettes); b['head'].rotation_euler = (0, -.14, .18); s.plan(.48, 1.76, 2.45, -1, k, .12)
        elif N == 10:                                                                         # « Mais je suis un MONSTRE, moi ! »
            v = va('28b'); a = back(.0, .35, u); tr = sin(t * 50) * v; b['root'].location.z += .62 * a; [bras2(q, mel((-.55, .05, .55), (-.5, 2.0 + .06 * tr, 0), a), mel((-1.35, 0, 0), (-.5, .5, 0), a), (-.2, 0, 0), .2) for q in Q]; s.yeux(0, .05, .95 + .2 * v, .1, 1.1); sourcils(b, .6, -1.0); bouche(G, geant=.34 * v, ouvre=.5 * v, triste=.7 * (1 - min(1, 2 * v))); b['head'].rotation_euler = (-.10, .05 * sin(u * 9), .04 * tr); lar = 1
            for c in (m, n): c['head'].rotation_euler.x = -.12 * a; c['head'].rotation_euler.z = (-.5 if c is m else .5) * ss(.2, .6, u)
            s.regard(m, .168, -.05, .25); s.regard(n, .155, .1, .25); s.plan(.0, 2.0, 3.55, -1, k, .10, .012 * v, t)
        elif N == 11:                                                                         # L'Hadj, tranquille
            v = va('29h'); b['root'].location.z += .58; [bras2(q, (-.5, 2.0, 0), (-.5, .5, 0), (-.2, 0, 0), .2) for q in Q]; w = ss(1.6, 2.3, u); s.yeux(.6, -.35, 0 if cl(1.45, .1) or cl(2.5, .1) else 1.05, 0, .7 + .5 * w); sourcils(b, .4, -.6 - .3 * w); bouche(G, ouvre=.40 * (1 - w), triste=.8 * w); m['head'].rotation_euler = (-.04 + .05 * v, .10, -.30 - .18 * sin(min(1, u / 1.5) * math.pi)); s.dit(m, v); s.regard(m, .168, -.12, .14, cl(.1, .15) or cl(1.35, .15)); lar = w > .5
            s.plan(.56, 1.80, 2.35, -1, k, .12)
        elif N == 12:                                                                         # « Euh… non. »
            v = va('30b'); w = 1 - ss(.0, .5, u); b['root'].location.z += .55 * w - .05; a_ = .10 * sin(u * 9); bras2(Q[0], (-1.0, -.10, .60 + .04 * a_), (-1.45, 0, 0), (.2, 0, 0), (1, .1, 1, 1, .5)); bras2(Q[1], (-1.0, -.10, .60 - .04 * a_), (-1.45, 0, 0), (.2, 0, 0), (1, .1, 1, 1, .5))
            s.yeux(.45 if u < .9 else -.4 if u < 1.5 else 0, -.45 if u < 1.5 else .1, 0 if cl(.85, .1) or cl(1.45, .1) or cl(2.2, .09) else .95, .25, 1.7); sourcils(b, .5, -1.0); bouche(G, triste=.9 * (1 - min(1, 2 * v)), rond=.9 * v); b['head'].rotation_euler = (.16, .10, .12 * sin(u * 2)); lar = 1; s.plan(.0, 1.90, 1.95, -.9, k, .12)
        else:                                                                                 # la vaisselle, puis la mère
            vue(s.tab, s.evier, s.propre); L['plonge'].data.energy = 210; R = V3((1.24, 1.02, .34)); b['root'].location = R; sc = sin(t * 15); tra = N in (13, 14, 18)
            g0 = s.prend('g', Q[0], R, (.94, .06, 1.93)); d0 = s.prend('d', Q[1], R, (1.52, .04, 1.93)); bras2(Q[0], g0[0], g0[1], (.1, 0, 0), .45); bras2(Q[1], (d0[0][0] + .09 * sc * tra, d0[0][1], d0[0][2] + .10 * cos(t * 15) * tra), d0[1], (.1, 0, 0), .5); vue(s.eponge)
            for i, (o, ph, dx, vi_) in enumerate(s.bulles): w = (ph + t * vi_) % 1; o.location = (1.22 + dx + .06 * sin(t * 3 + i), -.1, 1.8 + 1.1 * w)
            s.yeux(0, -.55, 0 if cl(.7, .1) else .8, .3, 1.2); sourcils(b, .4, -.9); bouche(G, triste=.8); b['head'].rotation_euler = (.16, .05 * sc * tra, 0); s.pieds['i1'].scale = (.001,) * 3
            mr, mh = M['root'], M['head']; my = lambda *a, **q: [regle(e, *a, **q) for e in M['eyes']]
            def sort(x, pen=.1, z=-.80):                                                      # la mère s'extrait du frigo
                R_ = V3((-.30, 2.25 - .75 * x, z - .5 * (1 - x))); mr.location = R_; vue(mr); mh.rotation_euler = (pen, 0, 0); L['maman'].data.energy = 260 * x; L['frigo'].data.energy = s.en['frigo'] * 1.6 * x
                a1, a2 = s.prend('mg', M['mains'][0], (-.30, 1.5, -.80), (-1.42, 1.20, 2.55), 1.28), s.prend('md', M['mains'][1], (-.30, 1.5, -.80), (.55, .75, 2.05), 1.28); bras2(M['mains'][0], a1[0], a1[1], (-.3, 0, 0), .45); bras2(M['mains'][1], a2[0], a2[1], (-.3, 0, 0), .45)
            if N == 13:
                v = va('31i'); x = ss(.75, 1.1, u); vue(s.sale); s.sale.location = V3((-.10, Y - .50, .95 + .32 * x)); s.sale.rotation_euler = (1.15, 0, .15 * sin(u * 6) * (u > 1.1)); n['head'].rotation_euler = (-.05 * x, .12, .55 * x); s.dit(n, v); s.regard(n, .155, .05 + .15 * x, .12 * x, cl(.7, .1)); s.montre(s.sale, x > .02); m['head'].rotation_euler.y = .06; s.regard(m, .168, -.02, -.1, cl(1.4, .15))
                y_ = ss(1.9, 2.3, u); s.yeux(-.75 * y_, -.55, 0 if cl(1.9, .1) else .85, .3, 1.2); b['head'].rotation_euler.z = -.25 * y_; s.plan(.22, 2.14, 3.75, -1, k, .10)
            elif N == 14: v = va('32b'); s.yeux(-.1, -.5 + .4 * ss(.1, .3, u), 0 if cl(.05, .1) or cl(1.2, .1) else .9, .35, 1.6); bouche(G, triste=.9, ouvre=.45 * v); b['head'].rotation_euler = (.14, .08, -.12); lar = 1; s.plan(1.22, 2.80, 2.45, .3, k, .10)
            elif N == 15:                                                                      # le frigo tremble… la porte saute
                v = va('33m'); q = min(1, u / 1.0); e = back(1.0, 1.28, u); x = ss(1.02, 1.35, u); por.rotation_euler.z = -.01 - .05 * abs(sin(t * 34)) * q * (e < .05) - 2.0 * e; s.yeux(-.75, .0, 0 if cl(.3, .09) else 1.25, 0, .5); sourcils(b, .6, -.8); bouche(G, rond=.6); b['head'].rotation_euler = (0, 0, -.45 * ss(.3, .55, u)); L['frigo'].data.energy = s.en['frigo'] * (.5 * q * (int(t * 12) % 2) if u < 1 else 1.7)
                if x > 0: sort(x, -.05); my(.25, -.10, 1.25, 0, .5); sourcils(M, .1, 1.0); bouche(M['gueule'], geant=min(.8, .25 + .5 * v) * x); mh.rotation_euler.y = .03 * sin(t * 45) * v; m['calotte'].rotation_euler.x += -.12 * v * abs(sin(t * 31))
                for c in (m, n): c['root'].location.z += .015 * sin(t * 40) * q
                s.regard(n, .155, .05, .0, cl(.5), .8); s.regard(m, .168, -.02 - .2 * ss(.4, .7, u), -.08); s.plan(.12, 2.30, 3.9, -1, k, .08, .02 * q + .05 * v, t)
            elif N == 16: v = va('34b'); s.yeux(-.7, .15, 1.35, 0, .32); sourcils(b, .9, -.9); bouche(G, ouvre=.35 + .7 * v); b['head'].rotation_euler = (-.05, .03 * sin(t * 40), -.30); b['root'].location.z += .05 * abs(sin(t * 20)); bras2(Q[1], (-1.2, .35, .1), (-1.6, 0, 0), (-.2, 0, 0), .1); s.plan(1.22, 2.85, 2.45, .3, k, .08, .012, t)
            elif N == 17:                                                                      # « Bonsoir, madame. »
                v = va('35h'); por.rotation_euler.z = -2.0; sort(1, .10); my(.45, -.45, 0 if cl(.9, .1) else 1.0, .0, .8); sourcils(M, .2, .6 - .5 * ss(1.2, 1.7, u)); bouche(M['gueule'], ouvre=.25); mh.rotation_euler.z = .15; x = back(.08, .38, u); m['root'].location.z += .10 * x; m['head'].rotation_euler = (-.05 + .20 * sin(math.pi * ss(.5, 1.5, u)) + .04 * v, .0, -.18); m['arm'].rotation_euler = (-.5 * x, -.9, 0); s.dit(m, v); s.regard(m, .168, -.08, .12, cl(.05, .16) or cl(1.9, .14)); s.yeux(-.7, .1, 1.3, 0, .4); sourcils(b, .8, -.8); bouche(G, rond=.6); b['head'].rotation_euler.z = -.3; s.plan(.38, 1.92, 2.7, -1, k, .10)
            elif N == 18:                                                                      # elle fond
                v = va('36m'); por.rotation_euler.z = -2.0; sort(1, .12); w = ss(.2, .9, u); my(.62, -.35, 0 if cl(.25, .12) or cl(1.9, .1) else 1.2, .15 * w, .6 + 1.2 * w); sourcils(M, .3 + .4 * w, .5 - 1.4 * w); bouche(M['gueule'], ouvre=.15 + .6 * v, rond=.3 * w * (1 - v)); mh.rotation_euler.z = .35; mh.rotation_euler.y = .12 * w; s.yeux(-.6, .1, 0 if cl(1.2, .1) else 1.1, .1, 1.0); sourcils(b, .7, -.8); bouche(G, triste=.5); b['head'].rotation_euler = (.05, .04 * sc, -.25); s.plan(.50, 3.02, 3.1, .6, k, .10)
            elif N == 19:                                                                      # « Je vous le laisse. »
                v = va('37m'); x = 1 - ss(1.25, 1.55, u); sort(max(.001, x), .08); s.montre(mr, x > .02); my(.1, -.25, 0 if cl(.1, .12) else .8, .2, .9); sourcils(M, .1, .2); bouche(M['gueule'], ouvre=.6 * v); mh.rotation_euler.z = .10; por.rotation_euler.z = -2.0 + 1.99 * ss(1.45, 1.71, u); s.yeux(-.7, .1, 1.3, 0, .5); sourcils(b, .8, -1.0); bouche(G, triste=1); b['head'].rotation_euler.z = -.35; s.plan(.35, 2.60, 3.6, .4, k, .06, .05 * (cl(1.71, .15)), t)
            elif N == 20: v = va('38b'); b['root'].location = (1.10, .92, .40); [bras2(q, (-1.35, .55, 0), (-.25, 0, 0), (-.3, 0, 0), .05 + .1 * sin(t * 20 + q['s'])) for q in Q]; s.montre(s.propre, 0); s.montre(s.eponge, 0); s.yeux(0, .15, .6, .4, 1.3); sourcils(b, .7, -1.0); bouche(G, geant=.15 + .55 * v); b['head'].rotation_euler = (-.14, .05 * sin(t * 30), 0); lar = 1; s.plan(1.10, 2.70, 2.6, .2, k, .14, .02 * v, t)
            elif N == 21:                                                                      # même cadre que la première image : la vidéo boucle
                v = va('39h'); x = ss(.2, 1.6, u); s.montre(s.evier, 0); s.montre(s.propre, 0); s.montre(s.eponge, 0); por.rotation_euler.z = -.62 + .27 * ss(1.5, 2.0, u); L['frigo'].data.energy = s.en['frigo'] * .6; b['root'].location = (1.15 - .30 * x, .80 + .22 * x, .05 + .05 * abs(sin(u * 7))); b['root'].rotation_euler.z = -.5 * x; [bras2(q, (-.25 - 1.15 * x * (q['s'] < 0), .05, 0), (-.25, 0, 0), (-.3 * x, 0, 0), .2) for q in Q]; s.yeux(-.2, -.5, .6, .2, 1.2); b['head'].rotation_euler = (.28, .05 * sin(u * 7), 0); m['head'].rotation_euler = (.04 + .06 * v, .06, -.06 - .22 * ss(.1, .3, u) * (1 - ss(1.5, 1.8, u))); s.dit(m, v); s.regard(m, .168, -.12 if u < 1.6 else -.02, -.05, cl(.1, .15) or cl(1.6, .14)); n['head'].rotation_euler = (-.06, .10 * sin(u * 8), .1); s.dit(n, 0, .45 * (u > 1.3)); s.plan(.03, 1.72, 3.35, -1, 1 - k, .05)
        for i, (g, z) in enumerate(s.lar): w = (t * 1.1 + .37 * i) % 1; g.scale = (max(.001, lar * min(1, w * 4) * (w < .95)),) * 3; g.location.z = z - .5 * w
        s.bosse.scale = (.85,) * 3; s.bo2.scale = (max(.001, float(b2)),) * 3; s.bo3.scale = (max(.001, float(b3)),) * 3
        if N in (14, 16, 20): m['root'].location.z = n['root'].location.z = -50

if __name__ == '__main__':
    d, w, smp = os.path.abspath(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); i, nb = map(int, sys.argv[4].split('/')); pas = int(sys.argv[5]) if len(sys.argv) > 5 else 1; L = [int(x) for x in sys.argv[6:]] or list(range(0, round(T['duree'] * FPS), pas)); os.makedirs(d, exist_ok=True); H = Episode(w, smp)
    for f in L[i::nb]:
        o = f'{d}/f{f:05d}.png'
        if os.path.exists(o): continue
        H.pose(f); H.sc.render.filepath = o; bpy.ops.render.render(write_still=True)
