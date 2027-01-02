"""Épisode 1 animé. usage: ep1.py dossier largeur samples part/nb [pas] [images...]   (temps en 24 i/s, pas=2 : une image sur deux)"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from accessoires import *
from gag import ss, back
ICI = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(ICI + '/../episodes/01-minutage.json')); FPS = 24
REP = {r['id']: r for r in T['repliques']}; sin = math.sin; HID = (.001,) * 3

def voix(t, *ids):
    """Ouverture de bouche 0..1, lue dans le vrai son."""
    for i in ids:
        r = REP[i]; k = int((t - r['debut']) * FPS)
        if 0 <= k < len(r['bouche']): b = r['bouche']; return sum(b[max(0, k - 1):k + 2]) / len(b[max(0, k - 1):k + 2])
    return 0
def parle(t, i): return REP[i]['debut'] <= t < REP[i]['fin']

def groupe(f, *a, **k):
    av = set(bpy.data.objects); r = f(*a, **k); return r, list(set(bpy.data.objects) - av)

class Monde:
    def __init__(s, w, smp, th):
        s.sc, A = scene(w, w * 16 // 9, smp, th); s.A = A; s.b, s.m, s.n, s.cam = A['b'], A['m'], A['n'], A['cam']; g = s.g = {}
        g['bete'] = s.b['root'].children_recursive; g['hadj'] = s.m['root'].children_recursive; g['petit'] = s.n['root'].children_recursive
        g['canne'] = list(s.m['cuillere']); s.lou, g['louche'] = groupe(louche, s.m['arm'], (-.47, -.42, .32)); s.lb, g['louche2'] = groupe(louche, None, (0, 0, 0), 1.25)
        s.tup, g['tupper'] = groupe(tupperware, s.m['arm'], (-.5, -.5, .52), .95); s.tu2, g['tupper2'] = groupe(tupperware, None, (0, 0, 0), 1.1)
        (_, g['jambes']) = groupe(jambes_assises, A); s.gonfle, g['ventre'] = groupe(ventre, A); s.ch, g['chaise'] = groupe(chaise, (0, 0, 0), 1.45)
        (_, g['tab1']) = groupe(lambda: (table((.75, -1.15, 0), 1.35, .8, .62), bol((.6, -1.2, .67), None, 1.2))); (_, g['tab2']) = groupe(table, (0, -.75, 0), 2.6)
        s.mar, g['marmite'] = groupe(marmite, (-.35, -.75, .79), 1.25); s.der, g['derriere'] = groupe(derriere)
        av = [(o, o.data.energy) for o in bpy.data.objects if o.type == 'LIGHT']; s.yx, g['yeux'] = groupe(yeux_frigo, A)
        for o, e in av: o.data.energy = e
        s.fri = next(i for i, l in enumerate(A['lights']) if l[0].data.type == 'AREA' and l[0].location.y > 2)
        s.spot, _ = groupe(light, 'SPOT', (-.6, -2.6, 4.4), 0, '#ffe9b0', .1, (-.0, -.7, 2.6), .35)
        # larmes, traits de vent, casseroles volantes, gouttes de soupe
        e0 = s.b['eyes'][0]['root']; eau = toon('#9fdcff', grime=0, gloss=.9, fill=.45); s.lar = [empty((e0.location.x + dx, e0.location.y - .12, e0.location.z - .25), s.b['head']) for dx in (-.1, .12)]
        av = set(bpy.data.objects)
        for l in s.lar: ball((0, 0, 0), (.05, .04, .065), eau, .008, l, seg=18); spikes([((0, 0, .04), (0, 0, 1), .09, .038)], eau, 0, l, 10)
        g['larmes'] = list(set(bpy.data.objects) - av); s.vent = []; random.seed(4); av = set(bpy.data.objects); bl = toon('#eef6ff', grime=0, glow=.5)
        for k in range(16): e = empty((0, 0, 0)); tube([(-.5, 0, 0), (-.15, 0, .05), (.2, 0, -.04), (.6, 0, .02)], .016, bl, 0, e, [.05, 1, .8, .05]); s.vent.append((e, random.uniform(-1.6, .2), random.uniform(.6, 3.7), random.random()))
        s.vol = []
        for k, c in enumerate(('#c8402f', '#e0b04a', '#4d7fa8', '#7b6a5f')): e = empty((0, 0, 0)); lathe([(.02, 0), (.2, 0), (.22, .22), (.2, .22), (.02, .03)], toon(c, gloss=.3), .014, e); tube([(.2, 0, .16), (.55, 0, .2)], .03, toon('#2a2020'), .01, e); s.vol.append(e)
        g['vent'] = list(set(bpy.data.objects) - av)
        b, m, n = s.b, s.m, s.n; H = [b['root'], b['head'], b['maw'], b['torso'], *b['arms'], *b['brows'], m['root'], m['head'], m['arm'], m['mouth'], m['calotte'], m['the'], n['root'], n['head'], n['mouth'], *n['brows'], s.lb['root'], s.ch, s.mar, s.der['root'], *s.der['jambes'], s.der['queue'], s.yx['root'], s.tu2, *s.lar]
        H += [e[k] for c in (b, m, n, s.yx) for e in c['eyes'] for k in ('gaze', 'pup')]
        s.base = [(o, o.location.copy(), o.rotation_euler.copy(), o.scale.copy()) for o in H]; s.all = {o for v in g.values() for o in v}

    # --- petites commandes de jeu
    def cadre(s, loc, cible, focale=30, roll=0, tremble=0, t=0):
        d = Vector((tremble * sin(t * 53), 0, tremble * sin(t * 67 + 1))); aim(s.cam, Vector(loc) + d, Vector(cible) + d * .5, roll); s.cam.data.lens = focale
    def dit(s, c, v, larg=1.0):
        on = v > .06; c['mouth'].scale = (larg * (.75 + .3 * v), 1, .25 + 1.05 * v) if on else HID; s.etat.append((c['smile'], on)) if not isinstance(c['smile'], list) else None
    def regard(s, c, x, z, cl=False):
        s.yeux.append((c['eyes'], x, z, cl))

    def pose(s, f):
        t = f / FPS; p = next((q for q in T['plans'] if q['debut'] <= t < q['fin']), T['plans'][-1]); P, u, D = p['plan'], t - p['debut'], p['fin'] - p['debut']; k = u / D
        for o, l, r, c in s.base: o.location, o.rotation_euler, o.scale = l, r, c
        for c in (s.b, s.m, s.n): c['root'].scale = (1, 1, 1 + .007 * sin(t * 2.7 + len(c)))
        s.etat = []; s.yeux = []; s.gonfle(0); vis = set(); A, b, m, n = s.A, s.b, s.m, s.n; peur = 0; lum = 0; fond = 1
        cl = lambda a, d=.12: a <= u < a + d; tr = .02 * sin(t * 61); br = sin(t * 2.6)
        vb = voix(t, '01', '03', '05a', '05b', '08', '09', '13', '17', '21', '22', '24', '26'); vh = voix(t, '02', '04', '07', '12', '15', '20', '23', '27'); vi = voix(t, '06', '10', '14', '19')
        b['maw'].scale = (.45 + .15 * vb, 1, .14 + .62 * vb); b['head'].rotation_euler = (.16 + .05 * vb, .06 + .03 * br, .04 * sin(t * 1.7)); m['head'].rotation_euler = (.05 * vh, .06 + .03 * vh * sin(t * 7), -.14 + .03 * sin(t * 1.3)); n['head'].rotation_euler = (.04, -.1 + .04 * vi * sin(t * 8), .06 + .03 * br)
        for q, a in zip((-1, 1), b['arms']): a.rotation_euler = (.75 + .04 * br, 0, -q * .1)
        s.dit(m, vh); s.dit(n, vi); rb, rh, rn = [0, 0, False], [0, .02, False], [0, 0, False]
        beau = lambda z=3.5, x=-.3: s.cadre((x - .2, -2.55 + .12 * k, z - .5 + .05), (x + .06, 1, z - .6), 30)           # gros plan bête

        if P == '1':
            vis = {'bete', 'hadj', 'petit', 'canne'}; up = back(.25, .62, u); cri = vb if u > .5 else 0; peur = lum = ss(.2, .45, u)
            b['root'].location = (-.3, 1.2 + 1.1 * (1 - up), .55 - 1.2 * (1 - up)); b['root'].scale = (max(.01, up),) * 3; b['maw'].scale = (1.03, 1, .5 + .85 * cri); b['head'].rotation_euler = (.16 - .22 * cri, .05 + tr * 1.5 * cri, tr * cri)
            for q, a in zip((-1, 1), b['arms']): a.rotation_euler = (0, q * .08 * sin(t * 21) * cri, 0)
            s.cadre((.05, -5.9 + .5 * k, 1.85), (.02, 0, 2.15), 30, 0, .035 * cri, t); rn = [.0, .12, cl(1.3)]; rh = [-.25, .15, cl(1.9)]; m['head'].rotation_euler.z = -.3
        elif P == '2':
            vis = {'hadj', 'canne'}; s.cadre((.15, -3.35 + .2 * k, 2.25), (.62, -.4, 2.1)); rh = [-.2, .14, cl(.12)]; m['head'].rotation_euler.z = -.25
        elif P == '3':
            vis = {'bete'}; b['root'].location = (-.3, 1.2, .55); beau(); rb = [.35 if u < .9 else (-.3 if u < 1.5 else 0), -.1, cl(.15) or cl(1.4)]; b['head'].rotation_euler.y = .18
        elif P == '4':
            vis = {'hadj', 'canne', 'chaise'}; x = ss(.1, .75, u); s.ch.location = (-2.1 + 1.55 * x, -.75, 0); s.ch.rotation_euler.z = .5 - .35 * x; s.ch.location.z = .05 * abs(sin(u * 26)) * (x < 1); m['arm'].rotation_euler = (.0, .25 * (1 - x), .3 * (1 - x))
            s.cadre((-.25, -4.5, 1.75), (.12, -.3, 1.6)); rh = [-.3, .0 if u < .8 else .15, cl(1.0)]
        elif P == '5':
            vis = {'bete'}; gro = ss(REP['05b']['debut'] - .15, REP['05b']['debut'] + .1, t); peur = lum = gro; b['root'].location = (-.25, 1.0 - .35 * gro, .1 + .5 * gro); b['maw'].scale = (.45 + .6 * gro + .05 * vb, 1, .16 + .5 * vb + .65 * gro * (.4 + .6 * vb)); b['head'].rotation_euler = (.2 - .15 * gro, .15 * (1 - gro) + tr * gro, tr * gro)
            for q, a in zip((-1, 1), b['arms']): a.rotation_euler = (.75 * (1 - gro), q * .07 * sin(t * 20) * gro, 0)
            s.cadre((-.2, -3.3 + .5 * gro, 1.5 + .9 * (1 - gro)), (-.22, 1, 2.75), 27, 0, .03 * gro * vb, t)
        elif P in ('6', '10', '14', '19'):
            vis = {'petit'}; s.cadre((-.45, -3.25 + .15 * k, 1.5), (-.6, -1, 1.3)); n['head'].rotation_euler.z += {'6': 0, '10': -.1, '14': .12, '19': -.25}[P]; rn = {'6': [-.05, -.28 if u < .9 else .1, cl(.9)], '10': [.1, .1, cl(.5)], '14': [-.2, .12, cl(1.5)], '19': [-.3 if u > .6 else .25, .1, cl(.55)]}[P]
            for q, w in zip((-1, 1), n['brows']): w.location.z = {'10': .05, '14': .03, '19': .06}.get(P, 0) * (1 if vi or P == '19' else .4)
            if P == '19': lum = .35; s.cadre((-.35, -2.9 + .15 * k, 1.5), (-.6, -1, 1.35))
        elif P == '7':
            vis = {'hadj', 'louche'}; up = back(.0, .45, u); m['arm'].rotation_euler.x = .5 * (1 - up) - .12 * vh; a = ss(2.2, 2.7, u); lum = .35 * a; s.sp(300 * a)
            s.cadre((-.1, -3.9 + .45 * ss(0, D, u), 1.95), (.35, -.4, 2.25), 30); rh = [-.25, .12 - .0 * a, cl(1.9)]
        elif P == '8':
            vis = {'bete', 'jambes', 'chaise', 'tab1'}; b['root'].location = (.0, .95, .62); s.ch.location = (.0, .55, 0); q = ss(REP['08']['fin'] - .12, REP['08']['fin'] + .02, t); g_ = ss(REP['08']['fin'] + .35, REP['08']['fin'] + .5, t)
            b['head'].rotation_euler = (.16 - .1 * q + .05 * vb, .14 + .05 * sin(t * 9) * (vb > .1), .08); rb = [.2, .0, False]; s.cadre((-.1, -4.0 + .2 * k, 2.6), (.0, 0, 2.55), 30)
            if q > 0: vis |= {'louche2'}; s.nourrir(q * (1 - g_), (.0, .95, .62)); b['maw'].scale = (.75, 1, .75 * (1 - g_) + .1); rb = [.3, -.3, False]; peur = .8
        elif P == '9':
            vis = {'bete', 'larmes'}; b['root'].location = (-.3, 1.2, .55); peur = .9 if u < 1.2 else .3; s.cadre((-.42, -1.75 + .1 * k, 3.35), (-.3, 1, 3.42), 30, 0, .012 * vb, t); rb = [0, 0, False]; s.pleure(u, .5); b['head'].rotation_euler = (.1, .1 + tr, tr)
        elif P == '11':
            vis = {'hadj', 'petit', 'louche', 'vent'}; w = ss(.1, .4, u); fl = ss(.45, 1.5, u); tremb = .05 * w * (1 - ss(1.9, 2.2, u)); s.cadre((-.1, -5.0, 2.0), (.1, -.4, 2.05), 30, .02 * sin(t * 30) * w, tremb, t)
            c = m['calotte']; c.location = c.location + Vector((1.6 * fl, -.5 * fl, 1.3 * sin(fl * 2.2) + .4 * fl)); c.rotation_euler = (3 * fl, 5 * fl, 2 * fl); m['head'].rotation_euler.y += .05 * sin(t * 40) * w; n['root'].rotation_euler.y = .16 * w + .04 * sin(t * 33) * w; n['head'].rotation_euler.y = .2 * w
            for (e, y, z, ph) in s.vent: x = ((u * 2.6 + ph) % 1); e.location = (-3 + 6 * x, y - 1, z); e.scale = (1.5 * w + .001,) * 3
            for j, e in enumerate(s.vol): x = ss(.15 + .22 * j, 1.1 + .22 * j, u); e.location = (-2.4 + 5.2 * x, -1.1 - .2 * j, 1.5 + .6 * j + .6 * sin(x * 3.1)); e.rotation_euler = (4 * u + j, 7 * u, 3 * u)
            rn = [0, 0, True]; rh = [-.2, .05, False]
        elif P == '12':
            vis = {'hadj', 'louche'}; fa = ss(.55, .85, u); c = m['calotte']; c.location = c.location + Vector((-.25 * (1 - fa), 0, 2.0 * (1 - fa) + .07 * sin(ss(.85, 1.05, u) * 3.14))); c.rotation_euler.y += 1.2 * (1 - fa); m['head'].rotation_euler.x += .09 * sin(ss(.84, 1.0, u) * 3.14); s.cadre((.15, -3.35, 2.35), (.62, -.4, 2.2)); rh = [-.15, .05, False]
        elif P == '13':
            vis = {'bete', 'jambes'}; b['root'].location = (-.3, 1.2, .55); beau(); ou = ss(0, .2, u); b['maw'].scale = (.5 + .25 * vb, 1, .15 + .85 * vb); rb = [.25, .05, cl(.02, .06)]; b['head'].rotation_euler = (.08, .05 + .06 * sin(t * 14) * vb, .05 * sin(t * 11)); peur = .35
            for q, a in zip((-1, 1), b['arms']): a.rotation_euler = (.35, q * .2 * ou, 0)
        elif P == '15':
            vis = {'hadj', 'louche'}; s.cadre((.25, -2.75, 2.3), (.65, -.4, 2.2)); rh = [-.2, .1, False]; m['arm'].rotation_euler.x = -.15 * vh
        elif P == '16':
            i = min(2, int(u / (D / 3))); v = u - i * D / 3; d3 = D / 3; q = ss(0, .12, v) * (1 - ss(.3, .42, v)); g_ = ss(.35, .55, v); vis = {'bete', 'ventre', 'louche2'}; L = ((-.05, .9, .1), (.05, .9, .1), (0, .9, .1))[i]; b['root'].location = L
            s.gonfle(max(.02, (i + back(.3, .6, v)) / 3)); s.nourrir(q, L); b['maw'].scale = (.75, 1, .12 + .65 * q); rb = [.3, -.3 + .5 * g_, cl(i * d3 + .42, .15)]; peur = .7 * q; s.cadre(((-.5, -3.6, 2.9), (.5, -3.4, 2.5), (0, -4.0, 2.2))[i], ((-.1, 1, 2.6), (.1, 1, 2.45), (0, 1, 2.2))[i], 30, (-.06, .06, 0)[i])
        elif P in ('17', '18'):
            L = (0, .9, .1); b['root'].location = L; s.gonfle(1 + .03 * sin(t * 5))
            if P == '17': vis = {'bete', 'ventre', 'larmes'}; s.cadre((0, -3.9 + .35 * k, 2.3), (0, 1, 2.3)); b['head'].rotation_euler = (.24, -.14 + .02 * sin(t * 15), .05); s.pleure(u, .2); rb = [.1, .2, cl(1.5, .2)]; [setattr(a, 'rotation_euler', (1.05 + .05 * sin(t * 4), 0, -q * .42)) for q, a in zip((-1, 1), b['arms'])]
            else: vis = {'hadj', 'louche'}; lum = .8 * ss(.1, .5, u); fond = .3; s.cadre((.35, -2.7 + .55 * ss(0, D, u), 2.2), (.67, -.4, 2.2)); m['head'].rotation_euler.z = .25 - .5 * ss(.1, 1.0, u); rh = [.1 - .3 * ss(.1, 1, u), .0, False]; s.sp(90)
        elif P == '20':
            vis = {'hadj', 'tab2', 'marmite', 'louche', 'petit'}; fa = min(1, (u / .5) ** 2); im = max(0, 1 - (u - .5) / .55) if u > .5 else 0; m['root'].location = (.85, .35, .25 + .1 * abs(sin(u * 20)) * im); s.mar.location.z = .79 + 3.2 * (1 - fa) + .06 * abs(sin(u * 22)) * im; s.mar.rotation_euler.y = .05 * sin(u * 24) * im
            n['root'].location = (-1.25, .3, .2 + .18 * abs(sin(u * 16)) * im); s.cadre((-.1, -5.0 + .3 * k, 2.1), (.0, 0, 1.85), 30, 0, .09 * im, t); rh = [-.15, .1, cl(.5, .15)]; rn = [.2, -.1, cl(.5, .3)]
        elif P == '21':
            vis = {'bete', 'ventre'}; s.gonfle(.75); peur = 1; lum = .25; c2 = .85
            if u < c2: b['root'].location = (-.3, .95, .55); s.cadre((-.35, -2.5 + .3 * u, 2.5), (-.27, 1, 2.98), 30, .05, .03, t); b['maw'].scale = (1, 1, 1.25); b['head'].rotation_euler = (.0, tr * 2, tr * 2); [setattr(a, 'rotation_euler', (0, q * .2 * sin(t * 22), 0)) for q, a in zip((-1, 1), b['arms'])]
            else:
                x = (u - c2) / (D - c2); vis |= {'hadj', 'petit', 'louche'}; b['root'].location = (-.2 + .12 * sin(x * 20), .1 + 1.7 * x, .1 + .22 * abs(sin(x * 16))); b['root'].rotation_euler = (0, .16 * sin(x * 16), math.pi); b['root'].scale = (.95,) * 3; s.cadre((.05, -5.9, 1.9), (.02, 0, 2.05), 30, 0, .02, t); [setattr(a, 'rotation_euler', (0, q * .35 * sin(t * 24), 0)) for q, a in zip((-1, 1), b['arms'])]; rh = [-.3, .05, False]; rn = [.0, .1, False]; m['root'].location.x = 1.15; n['root'].location.x = -1.15
        elif P == '22':
            vis = {'derriere'}; e = .5 + .5 * vb; r = s.der; r['root'].rotation_euler = (.06 * sin(t * 17) * e, .09 * sin(t * 13) * e, .05 * sin(t * 15) * e); r['root'].location.y -= .12 * max(0, sin(t * 9)) * e; [setattr(j, 'rotation_euler', (.5 * sin(t * 15 + q * 1.6) * e, 0, 0)) for q, j in zip((-1, 1), r['jambes'])]; r['queue'].rotation_euler = (0, .4 * sin(t * 12), 0); s.cadre((-.5, -3.8 + .2 * k, 1.8), (-.05, 1, 1.85), 30)
        elif P == '23':
            vis = {'hadj', 'tupper'}; a = back(0, .35, u); m['arm'].rotation_euler.x = .45 * (1 - a); s.cadre((-.1, -3.7, 1.95), (.35, -.4, 2.05)); rh = [-.25, .05, cl(1.2)]
        elif P == '24':
            vis = {'bete', 'larmes', 'tupper2'}; b['root'].location = (-.3, 1.2, .4); beau(3.3); s.cadre((-.5, -2.8 + .15 * k, 2.75), (-.25, 1, 2.65), 29); s.tu2.location = (-.3, -.22, 2.02 + .02 * br); s.tu2.rotation_euler = (.25, .05, .08); s.pleure(u, .1); rb = [0, .1, cl(.9, .18)]; b['head'].rotation_euler = (.22, .2, .05)
            for q, a in zip((-1, 1), b['arms']): a.rotation_euler = (1.12, 0, -q * .5)
        elif P in ('25', '27'):
            vis = {'yeux', 'hadj', 'petit', 'louche'}; ou = ss(.45, .7, u) if P == '25' else 1; cri = voix(t, '25') if P == '25' else 0; lum = .6; fond = 0; m['root'].location = (1.12, -.3, 0); n['root'].location = (-.95, -.9, 0)
            for e in s.yx['eyes']: e['gaze'].location.x += .12 * sin(t * 1.3) * ou
            s.yeux.append((s.yx['eyes'], None, 0, ou < .5 or cl(1.35, .1))); s.yx['root'].scale = (1 + .05 * cri, 1, 1 + .07 * cri); rn = [.1, .25, False]; rh = [-.3, .2, False]
            if P == '25': s.cadre((-.1, -6.1 + .5 * k, 1.9), (.0, 0, 2.15), 30, 0, .02 + .06 * cri, t); m['head'].rotation_euler.z = -.3
            else:
                si = ss(.1, .4, u) * (1 - ss(.75, .95, u)); m['head'].rotation_euler.x += .08 * si; s.cadre((.35, -4.1 + .25 * k, 2.0), (.6, 0, 2.05)); rh = [-.1, .0, cl(.3, .4)]; m['arm'].rotation_euler.x = -.2 * vh; fond = 0 + 30 * ss(D - .6, D - .1, u)
        elif P == '26':
            vis = {'bete'}; b['root'].location = (-.3, .9, .4); lum = .35; peur = .95; s.cadre((-.45, -2.5 + .25 * k, 2.85), (-.25, 1, 2.9), 30); rb = [.35 if u < .9 else 0, 0, cl(.85)]; b['head'].rotation_euler = (.2, .1 + .012 * sin(t * 45), .012 * sin(t * 51)); b['maw'].scale = (.42, 1, .12 + .4 * vb)
        # --- application
        humeur(A, peur); eclairage(A, lum); l = A['lights'][s.fri][0]; l.data.energy *= fond if fond > 0 else .06; s.spot.data.energy = s.spe; s.spe = 0
        for o in s.all: o.hide_render = False
        cacher(s.lou['soupe'], P in ('25', '27'))
        for es, x, z, c in [(b['eyes'], *rb), (m['eyes'], *rh), (n['eyes'], *rn)] + s.yeux:
            for i, e in enumerate(es):
                blink(e, c)
                if x is not None: e['gaze'].location = (x * e['r'], 0, z * e['r'])
        for c, v in ((m, vh), (n, vi)): cacher([c['smile']], v > .06)
        if 'ventre' not in vis: cacher(s.g['ventre'])
        for nom, L in s.g.items():
            if nom not in vis: cacher(L)
    spe = 0
    def sp(s, e): s.spe = e
    def nourrir(s, q, L):
        """La louche arrive du premier plan et entre dans la gueule."""
        from mathutils import Euler
        r = s.lb['root']; e = Euler((-.95 + .35 * (1 - q), 0, math.pi + .35)); r.rotation_euler = e; m3 = e.to_matrix()
        bou = Vector(L) + Vector((0, -.98, 2.5)) + Vector((.5, -1.7, -.5)) * (1 - q); r.location = bou - m3 @ (Vector((0, -.25, .9)) * 1.25)
    def pleure(s, u, a):
        for i, l in enumerate(s.lar): x = ((u - a - .35 * i) / 1.1); on = x > 0; x = x % 1 if on else 0; l.scale = (min(1, x * 5) + .001,) * 3 if on else HID; l.location = l.location + Vector((0, -.06 * x, -.42 * x * x))

if __name__ == '__main__':
    d, w, smp, part = os.path.abspath(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; pas = int(sys.argv[5]) if len(sys.argv) > 5 else 1; i, nb = map(int, part.split('/')); os.makedirs(d, exist_ok=True)
    F = [int(x) for x in sys.argv[6:]] or list(range(0, int(T['duree'] * FPS), pas)); W = Monde(w, smp, max(1, os.cpu_count() // nb))
    for f in F[i::nb]:
        fp = f'{d}/f{f:05d}.png'
        if os.path.exists(fp): continue
        W.pose(f); W.sc.render.filepath = fp + '.tmp.png'; bpy.ops.render.render(write_still=True); os.replace(fp + '.tmp.png', fp)
