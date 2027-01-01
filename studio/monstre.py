"""La bête du frigo, version cauchemar. Mêmes poignées d'animation que cuisine.bete (head, eyes, maw, arms)."""
from cuisine import *

def bete(loc):
    random.seed(11); root = empty(loc)
    fur = toon('#39424f', 'wood', '#141a24', .6, grime=.6, fill=.05); dark = toon('#0e1118', grime=.2, fill=.03); pale = toon('#8d9690', 'wood', '#4b5350', .7, grime=.7, fill=.06)
    bone = toon('#cbbf95', 'wood', '#7c6a3e', .8, grime=.6, gloss=.1); gum = toon('#5a1020', grime=.5, gloss=.25, fill=.05); black = toon('#050305', **K)
    B = (.74, .55, 1.3); S = (.74, .7, .98)
    ball((0, .05, 1.35), B, fur, .024, root); torso = empty((0, .05, 1.35), root)
    ball((0, .12, 2.25), (1.0, .5, .42), fur, .024, root)                                     # épaules voûtées
    for k in range(6):                                                                       # côtes apparentes
        v = .50 - .15 * k
        for s in (-1, 1): arc(B, [(s * .06, v + .03), (s * .36, v + .05), (s * .62, v - .07), (s * .74, v - .17)], .012, .036, bone, torso, .012, [.7, 1.1, .9, .3])
    head = empty((0, -.22, 2.95), root); ball((0, 0, 0), S, pale, .026, head); ball((0, .14, .12), (.79, .68, .97), fur, .022, head)

    def tufts(c, E, n, L, avoid=None):
        it = []
        while len(it) < n:
            d = Vector([random.gauss(0, 1) for _ in range(3)]).normalized()
            if d.y > .5 or (avoid and avoid(d)): continue
            nrm = Vector([d[i] / E[i] for i in range(3)]).normalized()
            it.append(([c[i] + d[i] * E[i] * .97 for i in range(3)], nrm + Vector((random.uniform(-.4, .4), 0, random.uniform(-1.2, .1))), L * random.uniform(.5, 1.6), random.uniform(.012, .03)))
        return it
    chest = lambda d: d.y < -.3 and abs(d.x) < .8 and -.45 < d.z < .62
    face = lambda d: d.y < -.2 and abs(d.x) < .88 and d.z < .74
    for m, n, L in ((fur, 260, .34), (dark, 260, .42)):
        spikes(tufts((0, .05, 1.35), B, n, L, chest), m, .007, root, 5); spikes(tufts((0, .12, 2.25), (1.0, .5, .42), n // 2, L), m, .007, root, 5); spikes(tufts((0, .14, .12), (.79, .68, .97), n, L * .8, face), m, .007, head, 5)

    # orbites creuses : un grand œil injecté de sang, deux petits de travers
    lid = toon('#4a4f4d', grime=.8, fill=.03); eyes = []
    for u, v, r, iris, look, drop in ((0, .36, .25, '#d9c31a', (0, -.1), .22), (-.60, .30, .11, '#e01b10', (.2, -.1), .18), (.62, .40, .13, '#e01b10', (-.2, -.1), .25)):
        p, q = surf(S, u, v, -.02); ball(p, (r * 1.42, r * .3, r * 1.45), black, .012, head, q)
        e = eye(head, S, u, v, r, iris, look, lid, drop, .5, .34, .016); eyes.append(e); E_ = (r, r * .5, r * 1.08)
        for k in range(11):                                                                  # veines
            a = 2 * math.pi * k / 11 + random.uniform(-.2, .2); ks = [.93, .8, .7, random.uniform(.55, .62)]
            arc(E_, [(x * math.cos(a + random.uniform(-.13, .13)), x * math.sin(a + random.uniform(-.13, .13))) for x in ks], .003, r * .016, toon('#b3121a', **K | dict(fill=.3)), e['root'], 0, [1.5, 1, .7, .2])
    brows = []
    for s in (-1, 1):                                                                        # arcades méchantes
        c_ = surf(S, s * .42, .66, .05)[0]; b = empty(c_, head); brows.append(b); n0 = set(head.children)
        tube([tuple(surf(S, u_, v_, .13)[0] - c_) for u_, v_ in ((s * .06, .56), (s * .28, .72), (s * .54, .72), (s * .74, .56))], .075, pale, .016, b, [1, 1.3, 1, .3])
        for j in range(4): arc(S, [(s * (.05 + .02 * j), .69 + .055 * j), (s * .3, .74 + .05 * j), (s * .5, .78 + .03 * j)], .004, .009, black, head, 0, [.3, 1, .3])
        for j in range(4): arc(S, [(s * .1, .09 - .05 * j), (s * .32, .02 - .06 * j), (s * .62, .10 - .07 * j)], .003, .010, black, head, 0, [.3, 1.2, .2])
        p, q = surf(S, s * .07, .0, -.005); ball(p, (.035, .03, .085), black, 0, head, q)    # narines fendues
        # oreilles déchiquetées
        spikes([((s * .70, .08, .25), (s, -.1, .45), .75, .16), ((s * .70, .1, .12), (s, 0, .05), .5, .11), ((s * .68, .1, .02), (s, 0, -.25), .34, .08)], pale, .016, head, 9)

    # gueule : deux rangées de crocs en aiguille, gencives, bave
    p0, q = surf(S, 0, -.46); maw = empty(p0, head); ball((0, 0, 0), (.6, .10, .45), gum, .026, maw, q); ball(q @ Vector((0, -.03, 0)), (.53, .09, .38), black, 0, maw, q)
    tongue = [(0, -.05, -.18), (.05, -.3, -.26), (.1, -.46, -.42), (.04, -.5, -.66), (.14, -.56, -.82)]
    tube([tuple(q @ Vector(t)) for t in tongue], .11, toon('#8c2138', 'wood', '#4f0d1c', 1, grime=.4, gloss=.35), .014, maw, [1.2, 1.2, 1, .7, .1])
    for row, (w, h, y, L) in enumerate(((.56, .415, -.09, (.24, .52)), (.43, .30, -.09, (.10, .2)))):
        t = []; n = 12 - 2 * row
        for k in range(n):
            a = math.pi * (k + .5) / n + random.uniform(-.05, .05); x, z = w * math.cos(a), h * math.sin(a)
            for s in (1, -1):
                ln = random.uniform(*L) * (.45 + .55 * math.sin(a)) * (1.25 if k in (3, 8) and not row else 1)
                t.append((q @ Vector((x, y - .03 * math.sin(a), s * z)), q @ Vector((random.uniform(-.14, .14) - x * .25, -.24, -s)), ln, random.uniform(.03, .048)))
        spikes(t, toon('#d8cb96', 'wood', '#8a6f33', 1.5, grime=.5, gloss=.3), .008, maw, 8)
    tube([tuple(q @ Vector((.585 * math.cos(2 * math.pi * k / 40), -.11 - .015 * math.sin(k * 2.1), .435 * math.sin(2 * math.pi * k / 40)))) for k in range(42)], .062, gum, .014, maw)   # lèvre qui couvre les racines
    for x, z0, z1 in ((-.33, .2, -.3), (-.1, .26, -.12), (.2, .24, -.34), (.38, .12, -.24), (-.2, -.36, -.72), (.3, -.34, -.6)):
        tube([tuple(q @ Vector((x, -.24, z0))), tuple(q @ Vector((x + .01, -.25, (z0 + z1) / 2))), tuple(q @ Vector((x, -.24, z1)))], .010, toon('#cfe8dc', grime=0, gloss=.8, fill=.22), .004, maw, [1.3, .45, 1.7])

    # bois tordus
    for s in (-1, 1):
        tube([(s * .40, -.12, .78), (s * .74, -.2, .86), (s * .92, -.24, .74), (s * 1.22, -.28, .92), (s * 1.34, -.34, 1.3)], .10, bone, .016, head, [1.4, 1.1, .9, .7, .08])
        tube([(s * .70, -.2, .84), (s * .74, -.26, 1.04), (s * .66, -.3, 1.22)], .055, bone, .012, head, [1.1, .8, .1]); tube([(s * 1.05, -.26, .84), (s * 1.04, -.32, 1.06), (s * .96, -.36, 1.22)], .05, bone, .012, head, [1.1, .8, .1])

    # bras trop longs, doigts d'araignée
    arms = []
    for s in (-1, 1):
        g = empty((s * .85, .05, 2.3), root); arms.append(g); el = (s * .68, -.25, .12); w = (s * .5, -.95, .42)
        tube([(0, 0, 0), (s * .34, -.05, .1), el], .12, fur, .018, g, [1.3, .9, .75]); tube([el, (s * .6, -.45, .66), w], .09, pale, .016, g, [1, .8, .9]); ball(el, .12, pale, .014, g, seg=20); ball(w, (.17, .1, .19), pale, .016, g, seg=24)
        spikes([(Vector(el) * random.uniform(.2, 1), (random.uniform(-.4, .4), -.3, -1), random.uniform(.2, .45), .022) for _ in range(40)], dark, .007, g, 5)
        for k in range(5):
            a = -1.15 + .5 * k; d = Vector((math.sin(a), 0, math.cos(a))); L = (.3, .42, .46, .42, .32)[k]; b0 = Vector(w) + d * .14
            j1 = b0 + d * L * .8 + Vector((0, -.06, 0)); j2 = j1 + d * L * .45 + Vector((0, -.3, -.04))
            tube([tuple(b0), tuple(j1)], .042, pale, .012, g, [1.1, .85]); ball(j1, .052, pale, .01, g, seg=14); tube([tuple(j1), tuple(j2)], .036, pale, .012, g, [1, .8]); spikes([(j2, (d.x * .3, -1, -.35), .36, .05)], toon('#d9c98c', 'wood', '#3a1712', 2, grime=.4, gloss=.4), .01, g, 9)
    return dict(root=root, head=head, eyes=eyes, maw=maw, arms=arms, brows=brows, torso=torso)

def humeur(A, peur):
    """peur=1 : terrifiante (pupilles d'épingle, sourcils froncés). peur=0 : chien battu."""
    b = A['b']
    for e in b['eyes']: k = .5 + 1.5 * (1 - peur); e['pup'].scale = (k, 1, k)
    for s, g in zip((-1, 1), b['brows']): g.rotation_euler = (0, s * .55 * (1 - peur), 0)

def eclairage(A, peur):
    """Passe la cuisine en mode horreur : lampe mourante, frigo verdâtre, lumière par-dessous."""
    for l, n, h in A['lights']: l.data.energy = n + (h - n) * peur

def scene(w, h, samples, threads=0):
    import cuisine, hadj, petit; cuisine.bete = bete; cuisine.mamie = hadj.hadj; cuisine.nino = petit.petit; s, A = cuisine.scene(w, h, samples, threads)
    L = [o for o in s.objects if o.type == 'LIGHT']; hor = (85, 8, 300, 0, 150); A['lights'] = [(o, o.data.energy, x) for o, x in zip(L, hor)]
    under = light('SPOT', (-.12, -.1, 1.2), 0, '#b8ffd0', .06, (-.25, .9, 3.3), 1.3); A['lights'].append((under, 0, 150))
    A['b']['root'].scale = (1.0,) * 3; return s, A

if __name__ == '__main__':
    out, plan, w, n = os.path.abspath(sys.argv[1]), sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); s, A = scene(w, w * 16 // 9, n, 1 if len(sys.argv) > 5 else 0); b, cam = A['b'], A['cam']
    peur = 0 if plan == 'penaude' else 1; humeur(A, peur); eclairage(A, peur)
    for o in ([] if plan == 'large' else A['m']['root'].children_recursive + A['n']['root'].children_recursive): o.hide_render = True    # champ libre en gros plan
    if plan == 'large': b['root'].location = (-.3, 1.2, .55); b['head'].rotation_euler = (.2, .1, 0); b['maw'].scale = (1, 1, 1.15); aim(cam, (.05, -5.7, 1.7), (.02, 0, 2.12)); cam.data.lens = 29
    elif plan == 'gros': b['head'].rotation_euler = (.1, .14, .1); b['maw'].scale = (1.05, 1, 1.3); aim(cam, (-.35, -2.5, 2.3), (-.25, 1, 2.98), .08); cam.data.lens = 30
    else: b['head'].rotation_euler = (.16, .2, 0); b['maw'].scale = (.5, 1, .22); [setattr(g, 'rotation_euler', (0, s_ * .9, 0)) for s_, g in zip((-1, 1), b['arms'])]; aim(cam, (-.5, -2.6, 3.0), (-.22, 1, 2.95)); cam.data.lens = 30
    s.render.filepath = out; bpy.ops.render.render(write_still=True)
