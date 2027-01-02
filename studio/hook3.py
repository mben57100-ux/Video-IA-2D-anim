"""Hook « Regarde tis pieds ! » avec les vrais enregistrements de l'Hadj (gardés hors du dépôt, qui est public).
usage: hook3.py chrono dossier_voix voix.wav | hook3.py dossier largeur samples i/nb [pas] [images...]"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ICI = os.path.dirname(os.path.abspath(__file__)); JS = os.environ.get('MINUTAGE') or ICI + '/../episodes/01-hook3.json'
PLANS = [('A', .02, [('i0', -1.15), ('s1', 0)], .05, 2.1), ('P', 0, [], 0, .92), ('B', .25, [('05a', 0)], .05, 1.15), ('C', .10, [('s2', 0)], .25, 1.3), ('D', .05, [('05b', 0)], .05, 2.2), ('D2', .25, [('h9', 0)], .20, 1.6), ('E', .10, [('i1', 0)], .12, 2.0), ('F', .05, [('h8', .05)], 0, 1.75), ('G', 0, [], 0, 1.25), ('H', .80, [('b1', 0)], .15, 2.6), ('I', .75, [('b2', .30)], 0, 2.5), ('J', .08, [('s3', 0)], .15, 1.9), ('K', 0, [], 0, 1.3)]
if sys.argv[1] == 'chrono':
    import chrono; chrono.ROLE.update(h8='hadj', h9='hadj'); chrono.calcule(PLANS, sys.argv[2], JS, sys.argv[3]); sys.exit()
from salon import *
from gag import ss, back
from mathutils import Euler
T = json.load(open(JS)); FPS = 24; REP = {r['id']: r for r in T['repliques']}; sin, cos = math.sin, math.cos
def voix(t, *ids):
    for i in ids:
        r = REP[i]; k = int((t - r['debut']) * FPS); b = r['bouche']
        if 0 <= k < len(b): w = b[max(0, k - 1):k + 2]; return sum(w) / len(w)
    return 0
mel = lambda a, b, x: tuple(p + (q - p) * x for p, q in zip(a, b))

def atteint(mn, racine, cible):
    """Angles d'épaule et de coude qui amènent le bout de la main sur la cible (recherche directe)."""
    random.seed(1); R = lambda v: Euler(v).to_matrix().to_4x4(); s_ = mn['s']; L0 = Matrix.Translation(racine) @ Matrix.Translation(mn['ep'].location); E0 = Matrix.Diagonal((*mn['ep'].scale, 1))
    def bout(a): return (L0 @ R((a[0], -s_ * a[1], s_ * a[2])) @ E0 @ Matrix.Translation((0, 0, -.92)) @ R((a[3], -s_ * a[4], 0)) @ Matrix.Translation((0, 0, -.95)) @ Vector((0, 0, -.30)))
    best, a = 9, [-.8, .3, 0, -1.0, 0]; pas = .8
    for k in range(5000):
        q = [x + random.gauss(0, pas) for x in a]; q[3] = min(-.1, max(-2.4, q[3])); q[0] = min(.3, max(-2, q[0])); d = (bout(q) - cible).length + .02 * abs(q[2]) + .02 * abs(q[4]) + max(0, (L0 @ R((q[0], -s_ * q[1], s_ * q[2])) @ E0 @ Matrix.Translation((0, 0, -.92)) @ R((q[3], -s_ * q[4], 0)) @ Vector((0, 0, -.95))).z - 1.0)
        if d < best: best, a = d, q
        if k % 500 == 499: pas *= .6
    return tuple(a[:3]), (a[3], a[4], 0), best

def pattes(root):
    """Deux gros pieds griffus, crasseux, et les traces de pas qui viennent du frigo."""
    peau = toon('#8b9484', grime=.45, fill=.09); gr = toon('#d9c68a', 'wood', '#5a3a1c', 1.5, grime=.3, gloss=.25); boue = toon('#4a3a1a', grime=.3, gloss=.45, fill=.08); vert = toon('#6d7a2a', grime=.3, gloss=.45, fill=.10); noir = toon('#0f1116', grime=.1, fill=.04); D = []
    for s in (-1, 1):
        g = empty((s * .33, -.10, .0), root); g.rotation_euler.z = s * .12; D.append(g); tube([(-s * .05, .12, 1.7), (0, .12, .9), (0, .10, .38), (0, .04, .12)], .10, peau, .014, g, [1.5, 1.0, .8, 1.1]); ball((0, -.02, .11), (.20, .26, .12), peau, .014, g); random.seed(40 + s)
        spikes([((random.uniform(-.11, .11), random.uniform(-.02, .12), random.uniform(.50, 1.3)), (random.uniform(-1, 1), -.5, -.6), random.uniform(.10, .2), .014) for _ in range(120)], noir, .005, g, 5)
        for k, a in enumerate((-.5, 0, .5)): d = empty((.14 * math.sin(a) * 1.3, -.20 * math.cos(a), .09), g); d.rotation_euler.z = a; ball((0, -.10, .0), (.085, .15, .085), peau, .012, d); spikes([((0, -.20, .015), (0, -1, -.12), .17, .050)], gr, .009, d, 9); ball((0, -.05, .075), (.05, .07, .025), vert if k == 1 else boue, .006, d, seg=16); D.append((d, k, s))
        lathe([(.001, .030), (.30, .026), (.40, .0)], boue, .008, g, (0, -.10, .006), .9)
        for k in range(4): ball((random.uniform(-.13, .13), random.uniform(-.1, .1), random.uniform(.16, .34)), (.045, .03, .035), vert if k % 2 else boue, .006, g, seg=14)
    for k in range(5):                                                                     # traces
        s = 1 if k % 2 else -1; x, y = .02 + s * .24, 2.30 - .24 * k
        lathe([(.001, .012), (.15, .010), (.17, .0)], boue, .006, None, (x, y, .026), 1.3)
        for a in (-.5, 0, .5): lathe([(.001, .012), (.05, .010), (.06, .0)], boue, .005, None, (x + .24 * math.sin(a), y - .25 * math.cos(a), .026), 1.4)
    return D

class Hook:
    def __init__(s, w, smp):
        s.sc, A = scene2(w, w * 16 // 9, smp, 1); s.A = A; s.b, s.m, s.n, s.cam, s.L = A['b'], A['m'], A['n'], A['cam'], A['L']; b, m, n = s.b, s.m, s.n
        for o in m['cuillere']: o.hide_render = True
        L_ = pattes(b['root']); s.jambes = [o for o in L_ if not isinstance(o, tuple)]; s.orteils = [o for o in L_ if isinstance(o, tuple)]; banquette(); gouter(); s.pieds = pieds(); s.pl2 = plaid([(-.60, .25, .18), (.66, .29, .22)]); s.pl3 = plaid([(-.98, .25, .18), (-.02, .48, .34), (.96, .29, .22)])
        s.L['tele'] = light('AREA', (-.3, -6.2, 1.1), 55, '#9ec4ff', 1.2, (0, -1, 1.4)); s.L['salon'] = light('SPOT', (1.6, -5.2, 4.2), 420, '#ffb474', .15, (0, -.9, 1.3), .9)
        s.L['pied'] = light('SPOT', (.9, -.1, 1.9), 0, '#ffc08a', .06, (.0, 1.25, .1), 1.3)
        rouge = toon('#c8402c', grime=.15, gloss=.35, fill=.16); s.bosse = empty((.16, -.30, 1.16), b['head']); ball((0, 0, 0), (.21, .21, .25), rouge, .014, s.bosse)
        jaune = toon('#e3b04b', grime=.3); s.bab = empty((0, 0, 0)); s.bab.scale = (1.5,) * 3; ball((0, 0, 0), (.14, .26, .10), jaune, .010, s.bab); spikes([((0, -.21, .02), (0, -1, .5), .15, .07)], jaune, .008, s.bab, 10); ball((0, .05, .05), (.10, .14, .062), toon('#7a4a20', grime=.2), .006, s.bab)
        s.et = empty((0, 0, 0)); P = [(cos(math.pi * k / 11) * (.52 if k % 2 else 1.0 + .15 * (k % 4 == 0)), 0, sin(math.pi * k / 11) * (.52 if k % 2 else 1.0)) for k in range(22)]
        for q, c, y in ((1.10, '#0b0708', .02), (1.0, '#ffe7a8', 0), (.62, '#ffffff', -.02)): me = bpy.data.meshes.new('e'); me.from_pydata([(x * q, y, z * q) for x, _, z in P] + [(0, y, 0)], [], [(k, (k + 1) % 22, 22) for k in range(22)]); o = bpy.data.objects.new('e', me); bpy.context.collection.objects.link(o); finish(o, toon(c, grime=0, glow=0 if c == '#0b0708' else .9, fill=0), 0, s.et)
        eau = toon('#9fdcff', grime=0, gloss=.9, fill=.45); s.lar = []
        for x, z in ((-.20, .12), (.22, .08), (-.50, .14)): g = empty((x, -.80 if abs(x) < .4 else -.60, z), b['head']); ball((0, 0, 0), (.045, .035, .06), eau, .008, g, seg=16); spikes([((0, 0, .035), (0, 0, 1), .085, .034)], eau, 0, g, 10); s.lar.append((g, z))
        H = [b['root'], b['head'], m['root'], m['head'], m['arm'], m['calotte'], n['root'], n['head'], *n['brows'], A['D']['porte'], *s.pieds.values()]; assieds(m, n); s.base = [(o, o.location.copy(), o.rotation_euler.copy(), o.scale.copy()) for o in H]; s.en = {k: l.data.energy for k, l in s.L.items()}
    def dit(s, c, v, rit=0):
        on = v > .06 or rit; c['mouth'].scale = (.75 + .3 * v + .35 * rit, 1, max(.25 + 1.05 * v, rit)) if on else (.001,) * 3; c['smile'].hide_render = bool(on)
    def regard(s, c, r, x, z, clos=False, pup=1.0):
        for e in c['eyes']: blink(e, clos); e['gaze'].location = (x * r, 0, z * r); e['pup'].scale = (pup, 1, pup)
    def yeux(s, x, z, ouv=1., pince=0., pup=1., loucher=0.):
        for i, e in enumerate(s.b['eyes']): regle(e, x + (0, loucher, -loucher)[i], z, ouv, pince, pup)
    def cadre(s, loc, cible, focale=32, roll=0, tr=0, t=0): d = Vector((tr * sin(t * 53), 0, tr * sin(t * 67 + 1))); aim(s.cam, Vector(loc) + d, Vector(cible) + d * .6, roll); s.cam.data.lens = focale
    def plan(s, x, z, larg, y, k=0, avance=.06, tr=0, t=0):
        """Caméra droite, à hauteur z ; 'larg' = largeur de décor visible à la profondeur y ; lente poussée."""
        d = larg * (1 - avance * k) / (.5625 * 33.28 / 32); s.cadre((x, y - d, z), (x, y, z), 32, 0, tr, t)
    def montre(s, g, oui):
        for o in g.children_recursive: o.hide_render = not oui

    def pose(s, f):
        t = f / FPS; p = next((q for q in T['plans'] if q['debut'] <= t < q['fin'] - 1e-4), T['plans'][-1]); P, u, D = p['plan'], t - p['debut'], p['fin'] - p['debut']; k = u / D; A, b, m, n, L = s.A, s.b, s.m, s.n, s.L
        for g in s.jambes: g.location.z = 0
        for o, l, r, c in s.base: o.location, o.rotation_euler, o.scale = l, r, c
        for q, e in s.en.items(): L[q].data.energy = e
        L['tele'].data.energy *= .75 + .25 * sin(t * 7) * sin(t * 3.1 + 1) + .2 * (int(t * 5) % 3 == 0)
        for o, ph, v in A['D']['pluie']: o.location.z = 3.6 - ((ph + t * v) % 1) * 1.65
        cl = lambda a, d=.13: a <= u < a + d; vb, vh, vi = voix(t, '05a', '05b', 'b1', 'b2'), voix(t, 's1', 's2', 's3', 'h8', 'h9'), voix(t, 'i0', 'i1'); br = sin(t * 2.6); bosse = lar = 0; G = b['gueule']; por = A['D']['porte']; s.montre(s.pl2, P not in 'IJK'); s.montre(s.pl3, P in 'IJK'); s.montre(s.bab, 0); s.montre(s.et, 0)
        m['arm'].rotation_euler = (0, -1.15 + .03 * br, 0); m['head'].rotation_euler = (.04 + .05 * vh, .06 + .02 * br, -.06); n['head'].rotation_euler = (.0, .08 + .04 * vi * sin(t * 9), .05 * br); s.dit(m, vh); s.dit(n, vi); s.regard(m, .168, -.02, -.10); s.regard(n, .155, .05, -.04)
        for c in (m, n): c['root'].scale = (1, 1, 1 + .008 * sin(t * 2.7 + len(c)))
        for i, q in enumerate(('i-1', 'i1')): s.pieds[q].rotation_euler.y = .22 * sin(t * 5 + i * 1.4)
        b['root'].location = (.02, .75, .05); b['head'].rotation_euler = (.02 * br, .03 * br, 0); s.yeux(0, 0); sourcils(b); bouche(G); [bras2(q, (-.1, .12 + .02 * br, 0), (-.35, 0, 0), (0, 0, 0), .25) for q in b['mains']]

        if P == 'A':                                                                          # ils rigolent devant le match ; derrière, le frigo s'ouvre
            r_ = 1 - ss(.5, .8, u); a = sin(u * 21) * r_; n['root'].location.z += .03 * abs(a); n['head'].rotation_euler = (-.16 * r_, .16 * r_ + .06 * a, .25 * r_); s.dit(n, vi, .75 * r_ * (.7 + .3 * abs(a))); s.regard(n, .155, .1, -.02, r_ > .5)
            m['head'].rotation_euler = (.04 + .03 * a, -.05 - .03 * a, .02); s.regard(m, .168, -.02, -.12, cl(.0, .45) or cl(2.7, .16)); s.dit(m, vh, .6 * (1 - ss(.4, .62, u)) * (.7 + .3 * abs(a))); m['root'].location.z += .012 * abs(a)
            e = back(.0, .45, u); por.rotation_euler.z = -.35 - 1.75 * e; y = ss(.35, 1.9, u); b['root'].location = (.06 + .05 * sin(u * 5), 2.25 - 1.75 * y, .0 + .16 * y + .10 * abs(sin(u * 6)) * (1 - y)); b['root'].rotation_euler.y = .05 * sin(u * 6) * (1 - y); b['head'].rotation_euler = (.26 * y, .14 * sin(u * 2.4), 0); L['frigo'].data.energy *= .3 + 1.6 * e
            s.yeux(0, -.5 * y, 1.15, .2, .7); sourcils(b, .1, .9); bouche(G, ouvre=.85 * ss(.8, 1.8, u)); w = ss(.4, 1.6, u)
            for q in b['mains']: bras2(q, mel((-.4, .3, .1), (-1.0, 1.35, .2), w), mel((-.9, 0, 0), (-1.25, .1, 0), w), (-.2, 0, 0), .12 + .16 * sin(t * 7 + q['s']))
            s.plan(.03, 1.72, 3.35, -1, k, .12)
        elif P == 'P':                                                                        # gros plan : les pieds
            b['root'].location = (.02, 1.42, .95); [setattr(g.location, 'z', -.95 + .03) for g in s.jambes]; w = lambda k, s_: max(0, sin(u * 13 + k * .9 + (s_ > 0) * 1.6)) * ss(.30, .42, u) * (1 - ss(.72, .84, u))
            for d, k_, s_ in s.orteils: d.rotation_euler.x = .55 * w(k_, s_)
            L['frigo'].data.energy *= 1.6; L['fond'].data.energy *= 1.8; L['pied'].data.energy = 75; s.cadre((.02, -.13 + .05 * k, .98), (.02, 1.30, .30), 24)
        elif P == 'B':                                                                        # le grand vide
            b['root'].location = (-.02, .75, .0); q_ = ss(.16, .30, u); s.yeux(0, -1.0 * (1 - q_), 0 if cl(.17, .10) or cl(.95, .09) else 1.2, 0, .5); sourcils(b, .5, -.35, .7 * q_); bouche(G, rond=.25 + 1.0 * vb); b['head'].rotation_euler = (.30 - .27 * q_, .22 * q_, 0); [bras2(q, (-1.0, 1.35, .2), (-1.25, .1, 0), (-.2 + .5 * ss(.1, .4, u), 0, 0), .3) for q in b['mains']]
            s.plan(-.02, 2.98, 1.95, .1, k, .08)
        elif P == 'C':                                                                        # il ne se retourne même pas
            s.regard(m, .168, -.05 if u < 1.0 else .30, -.08 if u < 1.0 else .16, cl(.05, .16) or cl(1.75, .16)); m['head'].rotation_euler.z = .10 * ss(.9, 1.2, u); m['head'].rotation_euler.y = .10; b['root'].location = (-.22, .45, -.12); b['head'].rotation_euler = (.14, .16, .22); s.yeux(.6, -.3, 0 if cl(.9, .1) else 1.2, 0, .5); sourcils(b, .3, -.3, .5); bouche(G, rond=.5); [bras2(q, (-.9, .1, .2), (-1.3, 0, 0), (.3, 0, 0), .5) for q in b['mains']]
            s.plan(.48, 1.84, 2.15, -1, k, .10)
        elif P == 'D2':                                                                       # « Et toi ? Ti fais peur à qui ? »
            x = ss(.25, .45, u); g = 1; tr = sin(t * 60) * .25; b['root'].location = (-.30, .50, .0); bouche(G, geant=.62); s.yeux(.45, -.35, 1.25, 0, .42); sourcils(b, .2, 1.0 - 1.1 * ss(1.1, 1.5, u)); b['head'].rotation_euler = (-.05, .08 + .03 * tr, .15); [bras2(q, (-.45, 2.2 + .05 * tr, 0), (-.4, .55, 0), (-.2, 0, 0), .15) for q in b['mains']]; L['dessous'].data.energy = 45
            s.regard(m, .168, -.05 - .33 * x, -.06 + .16 * x, cl(.10, .14)); m['head'].rotation_euler.z = -.10 * x; m['head'].rotation_euler.y = .06 - .14 * x; s.plan(.36, 1.86, 2.3, -1, k, .12)
        elif P in 'DE':                                                                       # la gueule s'ouvre au-dessus d'eux, ils regardent le match
            g = back(.5, .9, u) if P == 'D' else 1; a = ss(0, .45, u) if P == 'D' else 1; f_ = ss(1.15, 1.6, u) if P == 'E' else 0; g *= 1 - f_; tr = sin(t * 60) * g * (1 if P == 'D' else .2); b['root'].location = (.0, .62 + .1 * (1 - a), .18 + .22 * g)
            bouche(G, geant=g * (.62 + .10 * vb), ouvre=max(0, a - g) * .8 * (P == 'D'), rond=.5 * f_); s.yeux(0, -.15 if P == 'D' else -.55, 0 if P == 'E' and cl(1.62, .1) else 1.25, 0, .45); sourcils(b, .2 * g + .2 * f_, 1.0 * g - .2 * f_, .9 * f_); b['head'].rotation_euler = (-.10 * g, .05 + .03 * tr + .2 * f_, .02 * tr)
            for q in b['mains']: bras2(q, mel((-.5, .5, 0), (-.45, 2.2 + .05 * tr, 0), g), (-.4, .55 * g, 0), (-.2, 0, 0), .15 + .1 * sin(t * 25) * g)
            L['dessous'].data.energy = 60 * g; v_ = g * (P == 'D') * (.3 + vb); m['calotte'].rotation_euler.x += -.10 * v_ * abs(sin(t * 31)); s.regard(m, .168, -.02, -.10, cl(1.35, .15)); n['head'].rotation_euler.z += .03 * v_ * sin(t * 40)
            if P == 'D': s.plan(.03, 1.62, 3.75, -1, k, .12, .03 * g * (.3 + vb), t)
            else: n['head'].rotation_euler.z = .30 * ss(.0, .2, u) * (1 - ss(1.2, 1.5, u)); s.regard(n, .155, .3 if u < 1.2 else .05, .30 if u < 1.2 else -.04, cl(1.25)); n['brows'][1].location.z = .05
            if P == 'E' and u < 1.12: b['root'].location.z -= .62; s.plan(-.42, 1.66, 1.85, -1, u / 1.12, .06)
            elif P == 'E': s.plan(.03, 1.85, 3.1, -1, (u - 1.12), .05)
        elif P == 'F':                                                                        # la babouche part sans qu'il regarde
            b['root'].location = (.02, .75, .1); s.yeux(.2, -.5, 1.2, 0, .4); sourcils(b, .4, -.5); bouche(G, rond=.7); x = ss(.05, .35, u); y = ss(1.33, 1.50, u); sec = .10 * sin(u * 22) * (u < 1.2) * x; m['arm'].rotation_euler = (-.9 * x + 1.3 * y + sec, -1.15 + 1.0 * x, 0); m['head'].rotation_euler.y = .10 * y; s.regard(m, .168, -.02, -.1); s.pieds['h-1'].scale = (.001,) * 3; s.montre(s.bab, 1)
            h = m['root'].matrix_world @ Vector((0, 0, 0)); M = Matrix.Translation(Vector((.62, Y + .12, -.34)) + Vector((-.22, -.04, 1.42))) @ m['arm'].rotation_euler.to_matrix().to_4x4(); h = M @ Vector((-.47, -.48, .36)); z = ss(1.43, 1.74, u); s.bab.location = h.lerp(Vector((.05, .1, 3.15)), z) + Vector((0, 0, .5 * sin(math.pi * z))); s.bab.rotation_euler = (1.2 - 16 * z, .3, 0)
            s.plan(.25, 1.85, 2.75, -1, k, .05)
        elif P == 'G':                                                                        # BONK
            h = .20; b['root'].location = (-.02, .75, .0); imp = max(0, 1 - (u - h) / .30) if u >= h else 0; b['root'].scale = (1 + .12 * imp, 1, 1 - .20 * imp); s.montre(s.bab, 1); z = u / h
            if u < h: s.bab.location = (.9 - .8 * z, -2.4 + 2.2 * z, 2.9 + .55 * z); s.yeux(.3, .1, 1.25, 0, .35); sourcils(b, .5, -.5); bouche(G, rond=.8)
            else:
                c = u - h; s.bab.location = (.1 + 1.5 * c, -.25 - .6 * c, 3.45 + 2.6 * c - 5.5 * c * c); w = ss(h, h + .9, u); s.yeux(.55 * sin(u * 15) * (1 - w), .25 * cos(u * 15) * (1 - w), .25 + .75 * w - .2 * imp, 0, .5, .8); sourcils(b, .3, -.6, .7); bouche(G, ouvre=.6 * imp, triste=.9 * (1 - imp)); b['head'].rotation_euler = (.1, .24 * sin(c * 11) * (1 - w * .6), 0); bosse = back(h + .15, h + .42, u); s.montre(s.et, u < h + .13)
            s.bab.rotation_euler = (1.2 - 22 * u, .3, 14 * max(0, u - h)); s.et.location = (.12, -.55, 3.50); s.et.scale = (.55 + 1.2 * max(0, u - h),) * 3; s.et.rotation_euler.y = .3; s.plan(.0, 2.75, 2.75, .1, 0, 0, .07 * imp, t)
        elif P == 'H':                                                                        # il referme la porte, tout doucement
            x = ss(.1, .75, u); bosse = 1; b['root'].location = (.10, .02, .0); b['root'].rotation_euler.z = -.35; q_ = sin(t * 38) * .008; b['root'].location.x += q_; por.rotation_euler.z = -.62 * (1 - x) - .01; L['frigo'].data.energy *= 1.5 * (1 - x) + .02
            s.yeux(-.1, -.25, 0 if cl(.8, .12) or cl(2.0, .1) else .95, .25, 1.7); sourcils(b, .5, -1.0 + .06 * sin(t * 9)); bouche(G, triste=1, ouvre=.6 * vb); b['head'].rotation_euler = (.16, .12 + .03 * sin(t * 5), .25)
            bras2(b['mains'][0], (.55 - .5 * x, .9 - .3 * x, 0), (-.7, 0, 0), (-.3, 0, 0), .1); bras2(b['mains'][1], (-1.0, -.1, .55), (-1.5, 0, 0), (.25, 0, 0), .55); s.regard(m, .168, -.02, -.1, cl(1.1, .15)); lar = 1
            if u < .86: s.plan(.0, 2.7, 3.0, -.2, k, .1)
            else: b['root'].location = (.0 + q_, .75, .0); b['root'].rotation_euler.z = 0; s.plan(.04, 3.0, 1.75, .1, k, .10)
        elif P in 'IJK':                                                                      # sous le plaid… et la grosse main se glisse vers le thé
            bosse = .8; por.rotation_euler.z = -.01; L['frigo'].data.energy = 0; m['root'].location.x = .92; n['root'].location.x = -.94; [setattr(s.pieds[q].location, 'x', s.pieds[q].location.x + d) for q, d in (('h-1', .30), ('h1', .30), ('i-1', -.36), ('i1', -.36))]; m['arm'].rotation_euler = (0, -.95, 0); R0 = Vector((-.02, Y + .35, -.95)); b['root'].location = R0 + Vector((0, 0, .03 * sin(t * 2.7)))
            if not hasattr(s, 'vise'): s.vise = atteint(b['mains'][1], R0, Vector((1.10, Y - .66, .88))); print('main', s.vise)
            rep, rc = ((-.55, .05, .55), (-1.35, 0, 0)); v = ss(1.2, 2.3, u) if P == 'I' else 1 if P == 'J' else 1 - ss(.15, .9, u); tourne = 0 if P == 'I' else back(.05, .35, u) if P == 'J' else 1 - .6 * ss(.5, 1.1, u)
            bras2(b['mains'][0], rep, rc, (.1, 0, 0), .6); bras2(b['mains'][1], mel(rep, s.vise[0], v), mel(rc, s.vise[1], v), (.1 * (1 - v), 0, 0), .6 - .35 * v + .10 * sin(t * 9) * v * (P == 'I'))
            m['root'].rotation_euler.z = .50 * tourne; m['root'].location.x += .06 * tourne; m['head'].rotation_euler.z = -.06 - .85 * tourne; fige = P != 'I'
            s.yeux((-.1 if u < .6 else .55) if P == 'I' else .75 if P == 'J' else 0, (-.05 if u < 1.2 else -.35) if P == 'I' else .05 if P == 'J' else -.05, 0 if (P == 'I' and (cl(.45, .12) or cl(1.3, .1))) or (P == 'K' and (cl(.25, .1) or cl(.5, .1))) else 1.25 if fige else 1.05, .15 * (not fige), .55 if fige else 1.35); sourcils(b, .45, -.5 - .3 * fige); bouche(G, rond=.9 * vb + .35 * (P == 'J'), triste=.25 if P == 'I' else .2 if P == 'J' else .9); b['head'].rotation_euler = (.05, .14 * ss(.5, .8, u) if P == 'I' else -.10 if P == 'J' else -.10 * (1 - ss(.2, .6, u)), .0)
            s.regard(n, .155, .05 if P == 'I' and u < .7 else .5 if P != 'K' or u < .7 else 0, .0 if P == 'I' and u < .7 else .2 if P != 'K' or u < .7 else -.04, cl(.3) if P == 'I' else cl(.7)); s.regard(m, .168, -.02 if P == 'I' else -.15, -.1 if P == 'I' else .12, cl(1.0, .15) if P == 'I' else cl(.95, .15) if P == 'K' else False)
            if P == 'J': s.plan(.62, 1.66, 2.35, -1, k, .10)
            else: s.plan(.0, 1.72, 3.65 if P == 'I' else 3.35, -1, k, .08)
        for i, (g, z) in enumerate(s.lar): w = (t * 1.1 + .37 * i) % 1; g.scale = (max(.001, lar * min(1, w * 4) * (w < .95)),) * 3; g.location.z = z - .5 * w
        if P in 'FGHIJK': s.pieds['h-1'].scale = (.001,) * 3
        if P == 'B' or P == 'H' and u >= .86: m['root'].location.z = n['root'].location.z = -50
        s.bosse.scale = (max(.001, bosse),) * 3

if __name__ == '__main__':
    d, w, smp = os.path.abspath(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); i, nb = map(int, sys.argv[4].split('/')); pas = int(sys.argv[5]) if len(sys.argv) > 5 else 1; L = [int(x) for x in sys.argv[6:]] or list(range(0, round(T['duree'] * FPS), pas)); os.makedirs(d, exist_ok=True); H = Hook(w, smp)
    for f in L[i::nb]:
        o = f'{d}/f{f:05d}.png'
        if os.path.exists(o): continue
        H.pose(f); H.sc.render.filepath = o; bpy.ops.render.render(write_still=True)
