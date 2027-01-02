"""Le hook et la première réaction. usage: hook.py chrono | hook.py dossier largeur samples i/nb [pas] [images...]"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ICI = os.path.dirname(os.path.abspath(__file__)); JS = ICI + '/../episodes/01-hook.json'
PLANS = [('A', .08, [('h1', 0)], .12, 2.5), ('B', .30, [('h2', 0)], .45, 2.1), ('C', .35, [('05a', 0)], .05, 1.2), ('D', .05, [('05b', 0)], .10, 2.2), ('E', .25, [('06', 0)], .20, 2.0), ('F', .12, [('12', 0)], .12, 1.0), ('G', 0, [], 0, 1.35), ('H', .25, [('17', 0)], .35, 2.6)]
if sys.argv[1] == 'chrono':
    import chrono; chrono.calcule(PLANS, ICI + '/../assets/voix-hook', JS, sys.argv[2]); sys.exit()
from accessoires import louche
from cuisine2 import *
from gag import ss, back
T = json.load(open(JS)); FPS = 24; REP = {r['id']: r for r in T['repliques']}; sin = math.sin

def voix(t, *ids):
    for i in ids:
        r = REP[i]; k = int((t - r['debut']) * FPS); b = r['bouche']
        if 0 <= k < len(b): w = b[max(0, k - 1):k + 2]; return sum(w) / len(w)
    return 0
mel = lambda a, b, x: tuple(p + (q - p) * x for p, q in zip(a, b))

class Hook:
    def __init__(s, w, smp):
        s.sc, A = scene2(w, w * 16 // 9, smp, 1); s.A = A; s.b, s.m, s.n, s.cam, s.L = A['b'], A['m'], A['n'], A['cam'], A['L']; b, m, n = s.b, s.m, s.n
        av = set(bpy.data.objects); s.lou = louche(m['arm'], (-.47, -.42, .32)); s.ob_l = list(set(bpy.data.objects) - av); av = set(bpy.data.objects); s.lb = louche(None, (0, 0, 0), 1.35, False); s.ob_lb = list(set(bpy.data.objects) - av)
        for o in m['cuillere']: o.hide_render = True
        # bosses rouges, étoile d'impact, larmes
        rouge = toon('#c8402c', grime=.15, gloss=.35, fill=.16); s.bos = []
        for c, r in (((.16, -.30, 1.16), .21), ((-.34, -.26, 1.06), .16), ((.50, -.22, .98), .13)): g = empty(c, b['head']); ball((0, 0, 0), (r, r, r * 1.15), rouge, .014, g); s.bos.append(g)
        s.et = empty((0, 0, 0)); av = set(bpy.data.objects); P = [(math.cos(math.pi * k / 11) * (.52 if k % 2 else 1.0 + .15 * (k % 4 == 0)), 0, math.sin(math.pi * k / 11) * (.52 if k % 2 else 1.0)) for k in range(22)]
        for q, c, y in ((1.12, '#0b0708', .02), (1.0, '#fff3cf', 0), (.62, '#ffffff', -.02)): me = bpy.data.meshes.new('e'); me.from_pydata([(x * q, y, z * q) for x, _, z in P] + [(0, y, 0)], [], [(k, (k + 1) % 22, 22) for k in range(22)]); o = bpy.data.objects.new('e', me); bpy.context.collection.objects.link(o); finish(o, toon(c, grime=0, glow=0 if c == '#0b0708' else .9, fill=0), 0, s.et)
        s.ob_et = [o for o in bpy.data.objects if o not in av]; eau = toon('#9fdcff', grime=0, gloss=.9, fill=.45); s.lar = []
        for x in (-.16, .18): g = empty((x, -.86, .1), b['head']); ball((0, 0, 0), (.045, .035, .06), eau, .008, g, seg=16); spikes([((0, 0, .035), (0, 0, 1), .085, .034)], eau, 0, g, 10); s.lar.append(g)
        H = [b['root'], b['head'], m['root'], m['head'], m['arm'], m['calotte'], n['root'], n['head'], *n['brows'], s.lb['root']]; s.base = [(o, o.location.copy(), o.rotation_euler.copy(), o.scale.copy()) for o in H]; s.en = {k: l.data.energy for k, l in s.L.items()}
        s.f = {'b': b['root'].children_recursive, 'm': [o for o in m['root'].children_recursive if o not in m['cuillere'] and o not in s.ob_l], 'n': n['root'].children_recursive, 'l': s.ob_l, 'lb': s.ob_lb, 'et': s.ob_et}
    def dit(s, c, v):
        on = v > .06; c['mouth'].scale = (.75 + .3 * v, 1, .25 + 1.05 * v) if on else (.001,) * 3; c['smile'].hide_render = on
    def regard(s, c, r, x, z, clos=False, pup=1.0):
        for e in c['eyes']: blink(e, clos); e['gaze'].location = (x * r, 0, z * r); e['pup'].scale = (pup, 1, pup)
    def yeux(s, x, z, ouv=1., pince=0., pup=1., loucher=0.):
        for i, e in enumerate(s.b['eyes']): regle(e, x + (0, loucher, -loucher)[i], z, ouv, pince, pup)
    def cadre(s, loc, cible, focale=32, roll=0, tr=0, t=0): d = Vector((tr * sin(t * 53), 0, tr * sin(t * 67 + 1))); aim(s.cam, Vector(loc) + d, Vector(cible) + d * .6, roll); s.cam.data.lens = focale

    def pose(s, f):
        t = f / FPS; p = next((q for q in T['plans'] if q['debut'] <= t < q['fin'] - 1e-4), T['plans'][-1]); P, u, D = p['plan'], t - p['debut'], p['fin'] - p['debut']; k = u / D; A, b, m, n, L = s.A, s.b, s.m, s.n, s.L
        for e in n['eyes']: e['lid'].location.z = 0
        for o, l, r, c in s.base: o.location, o.rotation_euler, o.scale = l, r, c
        for q, e in s.en.items(): L[q].data.energy = e
        for o, ph, v in A['D']['pluie']: o.location.z = 3.6 - ((ph + t * v) % 1) * 1.65
        vis = {'b', 'm', 'n'}; cl = lambda a, d=.13: a <= u < a + d; vb, vh, vi = voix(t, '05a', '05b', '17'), voix(t, 'h2', '12'), voix(t, 'h1', '06'); br = sin(t * 2.6); bos = [0, 0, 0]; et = 0; lar = 0
        G = b['gueule']; B0, B1 = b['mains']; s.yeux(0, 0); sourcils(b); bouche(G); m['head'].rotation_euler = (.05 * vh, .05, -.1 + .03 * sin(t * 1.3)); n['head'].rotation_euler = (.03, .05 * vi * sin(t * 9), .05 * br); s.dit(m, vh); s.dit(n, vi); s.regard(m, .168, -.12, -.02); s.regard(n, .155, 0, .05); b['head'].rotation_euler = (.02 * br, .03 * br, 0)
        for q in b['mains']: bras2(q, (-.1, .12 + .02 * br, 0), (-.35, 0, 0), 0, .25) if False else bras2(q, (-.1, .12 + .02 * br, 0), (-.35, 0, 0), (0, 0, 0), .25)

        if P == 'A':                                                                          # il court vers nous ; derrière, le frigo ouvre les yeux et sort
            x = ss(0, 1.5, u); pas = u * 11 * (1 - .8 * ss(1.1, 1.6, u)); n['root'].location = (-.34 + .06 * x, -.7 - 1.65 * x, .10 * abs(sin(pas)) * (1 - ss(1.3, 1.7, u))); n['root'].rotation_euler = (.14 * (1 - x), .10 * sin(pas) * (1 - x * .7), 0); n['head'].rotation_euler.x = -.04
            s.regard(n, .155, 0, .06, cl(1.9, .1), .72); [setattr(q.location, 'z', .05 + .02 * sin(t * 20)) for q in n['brows']]; vis = {'b', 'n'}; [setattr(e['lid'].location, 'z', .045) for e in n['eyes']]; L['face'].data.energy = 260 * x
            y = ss(.5, 2.3, u); o_ = back(.05, .35, u); b['root'].location = (.22 + .06 * sin(u * 4), 2.25 - 2.3 * y, .02 - .15 * sin(math.pi * y)); b['root'].rotation_euler = (-.02 + .30 * y * 0, .05 * sin(u * 5) * y, 0); b['head'].rotation_euler = (.28 * y, .18 * sin(u * 2.4), 0)
            s.yeux(-.2 * y, -.45 * y, 1.15 * o_ if o_ > 0 else 0, .2, .7); sourcils(b, .1, .8); bouche(G, ouvre=.75 * ss(1.1, 2.2, u)); e = ss(.35, 1.0, u); w = ss(1.2, 2.3, u)
            for q in b['mains']: bras2(q, mel((-.9 * e, .2, .3), (-1.35, .75, .3), w), mel((-.9, 0, 0), (-1.0, .1, 0), w), (-.2, 0, 0), .15 + .2 * sin(t * 6 + q['s']))
            L['frigo'].data.energy *= .35 + .65 * o_; s.cadre((.14, -4.45 - .35 * x, 1.55), (.02, 0, 1.82 + .10 * y), 30, .03 * sin(u * 3), .02 * (1 - x), t)
        elif P == 'B':                                                                        # il s'en fout ; la bête arrive par-dessus son épaule
            vis = {'b', 'm'}; x = back(.05, .6, u); b['root'].location = (-1.05 + .72 * x, .35, -.28); b['root'].rotation_euler.y = -.10 + .22 * x; b['head'].rotation_euler = (.14, .10, .25); s.yeux(.75, -.25, 1.25 if u > .9 else 1.0, 0, .6); sourcils(b, .3 if u > .9 else 0, .5 if u < .9 else 0); bouche(G, ouvre=.45 if u < .9 else 0, rond=.35 if u > .9 else 0)
            s.regard(m, .168, -.34 if u < 1.0 else -.1, .0, cl(.12, .16) or cl(1.75, .16)); m['head'].rotation_euler.z = -.28 * ss(.0, .3, u) + .14; s.cadre((.22, -3.55 + .22 * k, 2.3), (.30, -.3, 2.36), 31); L['bete'].data.energy *= 1.3
        elif P == 'C':                                                                        # le grand vide
            vis = {'b'}; b['root'].location = (-.1, .9, 0); s.yeux((-.35 if u < .45 else .35) if u < .9 else 0, 0, 0 if cl(.14, .1) or cl(.42, .09) or cl(.84, .09) else 1.15, 0, .55); sourcils(b, .25, -.15, 1.1); bouche(G, rond=.25 + 1.0 * vb); b['head'].rotation_euler = (.03, .24 * ss(0, .25, u), 0); s.cadre((-.1, -2.15 + .1 * k, 2.95), (-.1, 1, 2.92), 32)
        elif P in 'DE':                                                                       # la gueule s'ouvre jusqu'au sol, eux ne bougent pas
            g = back(.55, .95, u) if P == 'D' else 1 - .0 * u; a = ss(0, .5, u) if P == 'D' else 1; f_ = ss(1.25, 1.75, u) if P == 'E' else 0; g *= (1 - f_); tr = sin(t * 60) * g * (1 if P == 'D' else .25 * (1 - f_)); b['root'].location = (-.1, .9 - .25 * a, .05)
            bouche(G, geant=g * (.9 + .12 * vb), ouvre=max(0, a - g) * .8 * (P == 'D'), rond=.5 * f_); s.yeux(0, -.1 if P == 'D' else -.4, 1.25, 0, .45); sourcils(b, .2 * g + .2 * f_, 1.0 * g - .1 * f_, .9 * f_); b['head'].rotation_euler = (-.16 * g, .05 + .03 * tr, .02 * tr)
            for q in b['mains']: bras2(q, mel((-.5, .5, 0), (-.55, 2.15 + .05 * tr, 0), g), (-.4, .55 * g, 0), (-.2, 0, 0), .15 + .1 * sin(t * 25) * g)
            L['dessous'].data.energy = 60 * g
            if P == 'D': m['root'].location = (1.38, -.9, -.12); m['root'].rotation_euler.z = 2.6; n['root'].location = (-1.02, -1.25, -.08); n['root'].rotation_euler.z = -2.8; s.cadre((.05, -4.5 + .7 * k, 1.75), (-.02, 0, 2.15 + .05 * g), 30, .02 * tr, .03 * g * (.4 + vb), t)
            else: n['root'].location = (-.55, -1.35, -.1); m['root'].location = (1.05, -.95, -.05); b['root'].location.x = -.32; s.regard(n, .155, .30 if u < .4 else 0, .12, cl(.35)); s.regard(m, .168, -.35, -.05, cl(.9, .15)); n['head'].rotation_euler.y += -.10; n['brows'][1].location.z = .05; s.cadre((.05, -4.75 + .25 * k, 1.75), (.08, 0, 2.0), 31)
        elif P == 'F':
            vis = {'m', 'l'}; x = back(.0, .35, u); m['arm'].rotation_euler = (-.15, .25 - .35 * x, .1); m['arm'].location.z += -.45 + .5 * x; s.regard(m, .168, -.25, .12, cl(.05)); m['head'].rotation_euler.z = -.22; s.cadre((.55, -3.55 + .35 * k, 1.95), (.58, -.4, 2.2), 31)
        elif P == 'G':                                                                        # BONK
            vis = {'b', 'lb'}; h = .30; c = ss(.10, h, u) ** 2; r_ = ss(h + .12, h + .45, u); b['root'].location = (-.1, .9, 0); imp = max(0, 1 - (u - h) / .28) if u >= h else 0; b['root'].scale = (1 + .12 * imp, 1, 1 - .20 * imp); b['root'].location.z = 0; lg = s.lb['root']; lg.location = (1.35 + .5 * r_, -.15, 3.20 + .2 * r_ - .2 * imp); lg.rotation_euler = (0, .55 - 1.50 * c + .9 * r_, 0)
            if u < h: s.yeux(.5, .7, 1.25, 0, .4); sourcils(b, .5, -.3); bouche(G, rond=.7)
            else: w = ss(h, h + .9, u); s.yeux(.55 * sin(u * 14) * (1 - w), .25 * math.cos(u * 14) * (1 - w), .25 + .75 * w - .2 * imp, 0, .5, .7); sourcils(b, .3, -.6, .7); bouche(G, ouvre=.5 * imp, triste=.9 * (1 - imp)); b['head'].rotation_euler = (.1, .22 * sin((u - h) * 11) * (1 - w * .6), 0); bos[0] = back(h + .18, h + .48, u); et = 1 if u < h + .13 else 0
            s.et.location = (.25, -.75, 3.95); s.et.scale = (.55 + 1.2 * max(0, u - h),) * 3; s.et.rotation_euler.y = .3; s.cadre((.05, -3.25, 3.15), (.05, 1, 3.15), 30, .0, .07 * imp, t)
        elif P == 'H':                                                                        # il supplie
            bos = [1, 1, 1]; vis = {'b', 'm', 'l'}; lar = 1; q_ = sin(t * 38) * .012; b['root'].location = (-.14 + q_, .55, -.30); s.yeux(.25 if u < 1.2 else 0, .35, 0 if cl(.75, .12) or cl(1.9, .1) else .95, .25, 1.75); sourcils(b, .55, -1.05 + .08 * sin(t * 9)); bouche(G, triste=1.0, ouvre=.65 * vb); b['head'].rotation_euler = (.12, .13 + .03 * sin(t * 5), -.12)
            for q in b['mains']: bras2(q, (-1.0 + .03 * sin(t * 38), -.12, .62), (-1.45, 0, 0), (.25, 0, 0), .55)
            m['root'].location = (1.52, -.9, 0); m['root'].rotation_euler.z = -.75; m['arm'].rotation_euler = (-.1, .05 + .05 * sin(t * 6), .1); s.regard(m, .168, -.5, .05, cl(1.5)); s.cadre((.05, -3.35 + .25 * k, 2.5), (.08, .5, 2.72), 32)
        for g, v in zip(s.bos, bos): g.scale = (max(.001, v),) * 3
        for i, g in enumerate(s.lar): w = (t * 1.1 + .5 * i) % 1; g.scale = (max(.001, lar * min(1, w * 4) * (w < .95)),) * 3; g.location.z = .10 - .55 * w
        if et: vis.add('et')
        for q, l in s.f.items():
            if q not in vis: [setattr(o, 'hide_render', True) for o in l]
            elif q in ('b', 'l', 'lb', 'et') and s.__dict__.get('v', {}).get(q) != 1: [setattr(o, 'hide_render', o in s.lou['soupe'] + s.lb['soupe']) for o in l]
            elif q in 'mn':
                c = A[q]; tx = {o for e in c['eyes'] for w in ('shut', 'gaze', 'lid') for o in e[w].children_recursive} | {c['smile']}
                for o in l:
                    if o not in tx: o.hide_render = False

if __name__ == '__main__':
    d, w, smp = os.path.abspath(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); i, nb = map(int, sys.argv[4].split('/')); pas = int(sys.argv[5]) if len(sys.argv) > 5 else 1; L = [int(x) for x in sys.argv[6:]] or list(range(0, round(T['duree'] * FPS), pas)); os.makedirs(d, exist_ok=True); H = Hook(w, smp)
    for f in L[i::nb]:
        o = f'{d}/f{f:05d}.png'
        if os.path.exists(o): continue
        H.pose(f); H.sc.render.filepath = o; bpy.ops.render.render(write_still=True)
