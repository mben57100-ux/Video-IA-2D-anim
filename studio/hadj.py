"""L'Hadj, héros de la série. Mêmes poignées d'animation que cuisine.mamie."""
from cuisine import *

def meche(pts, r, parent, mat, prof=(.35, 1, .95, .6, .04)):
    return tube([tuple(p) for p in pts], r, mat, .013, parent, list(prof), 6)

def hadj(loc):
    random.seed(21); root = empty(loc)
    skin = toon('#dc9a68', grime=.12, gloss=.03); ride = toon('#8a4a26', **K); blanc = toon('#f3ede6', 'wood', '#c9bdd0', .9, grime=.08, fill=.14)
    robe = toon('#efe7db', 'wood', '#cdbfd0', .35, grime=.15, fill=.12); or_ = toon('#e0a93a', gloss=.6); noir = toon('#0b0708', **K)
    # gandoura et col brodé, babouches
    lathe([(.02, 1.66), (.2, 1.64), (.36, 1.5), (.43, 1.15), (.5, .7), (.6, .25), (.63, .1), (.02, .08)], robe, .02, root, squash=.8)
    for s in (-1, 1): tube([(s * .05, -.30, 1.5), (s * .05, -.365, 1.2), (s * .045, -.39, .98)], .014, or_, .006, root)
    for k in range(4): ball((0, -.335 - .018 * k, 1.44 - .12 * k), .022, or_, .006, root, seg=12)
    for s in (-1, 1): ball((s * .24, -.32, .08), (.17, .32, .1), toon('#e3b04b', grime=.3), .016, root); spikes([((s * .24, -.58, .09), (0, -1, .35), .16, .07)], toon('#e3b04b', grime=.3), .012, root, 10)
    tube([(0, 0, 1.55), (0, 0, 1.78)], .13, skin, .014, root)

    S = (.64, .57, .62); head = empty((0, 0, 2.24), root); ball((0, 0, 0), S, skin, .024, head)
    for s in (-1, 1): ball((s * .635, -.02, -.02), (.08, .12, .15), skin, .014, head)
    # calotte tressée, sur son propre pivot : elle peut s'envoler
    cal = empty((0, .05, .41), head); cal.rotation_euler = (-.10, .04, 0)
    lathe([(.60, -.10), (.625, -.12), (.64, -.08), (.665, .16), (.67, .29), (.62, .345), (.4, .38), (.01, .39)], toon('#f2eadf', 'losanges', '#a89fae', 34, grime=.1, fill=.14), .022, cal)
    tube([(.635 * math.cos(2 * math.pi * k / 40), .635 * math.sin(2 * math.pi * k / 40), -.10) for k in range(42)], .026, toon('#e6dccf', 'wood', '#b9aebb', 2, grime=.1), .010, cal)

    # yeux lourds, trait de paupière épais, iris rayonné
    eyes = []
    for s in (-1, 1):
        r = .168; e = eye(head, S, s * .36, .0, r, '#7d4318', (-.12, -.02), skin, .38, .28, .36); eyes.append(e); w = r * 1.07
        zc = w * (1 - 2 * .38); ww = math.sqrt((w * 1.06 / 1.0) ** 2 - zc * zc)
        tube([(s * ww * 1.45, -r * .18, zc + r * .10), (s * ww * .9, -r * .40, zc), (0, -r * .50, zc), (-s * ww * 1.0, -r * .22, zc - .002)], r * .10, noir, 0, e['lid'], [.15, 1, 1.15, .8])
        for k in range(14): a = 2 * math.pi * k / 14; tube([(r * .24 * math.cos(a), -r * .345, r * .24 * math.sin(a)), (r * .5 * math.cos(a), -r * .325, r * .5 * math.sin(a))], r * .018, toon('#c9853a', **K | dict(fill=.4)), 0, e['gaze'])
        # sourcils blancs en bataille
        arc(S, [(s * .14, .29), (s * .32, .38), (s * .54, .36), (s * .68, .25)], .03, .034, blanc, head, .010, [.7, 1.3, 1, .15])
        spikes([(surf(S, s * u, v, .03)[0], (s * .9, -.35, dz), .13, .035) for u, v, dz in ((.26, .37, .3), (.42, .39, .2), (.55, .35, .0), (.2, .31, -.4), (.36, .34, -.45))], blanc, .008, head, 7)
        # rides
        for dv in (-.10, .0, .10): arc(S, [(s * .70, .0 + dv), (s * .80, .02 + dv * 1.5), (s * .87, .02 + dv * 2)], .001, .007, ride, head, 0, [1, .8, .1])
        for j in range(2): arc(S, [(s * .24, -.33 - .05 * j), (s * .36, -.37 - .05 * j), (s * .48, -.33 - .05 * j)], .001, .006, ride, head, 0, [.1, 1, .1])
        arc(S, [(s * .04, .30), (s * .06, .38), (s * .05, .46)], .001, .007, ride, head, 0, [.1, 1, .1])
    for j in range(2): arc(S, [(-.3, .52 + .05 * j), (0, .55 + .05 * j), (.3, .52 + .05 * j)], .001, .007, ride, head, 0, [.1, 1, .1])
    ball(surf(S, 0, -.15, .04)[0], (.105, .11, .085), toon('#c9794c', grime=.05, gloss=.06), .013, head)

    # barbe en grosses mèches, deux rangs, puis les favoris
    for rang, (n, L, r, out_) in enumerate(((15, .66, .088, .0), (14, .50, .075, .07))):
        for k in range(n):
            a = -1.18 + 2.36 * k / (n - 1) + (0 if rang else 0) + random.uniform(-.03, .03); cx, c0 = math.sin(a), max(0, math.cos(a))
            x, z = .60 * cx, -.50 * c0 - .04; y = -math.sqrt(max(.02, 1 - (x / .68) ** 2 - (z / .66) ** 2)) * .55 * (.55 + .45 * c0) - out_; l_ = L * (.62 + .45 * c0) * random.uniform(.9, 1.1); o = .16 * cx
            meche([(x * .97, y + .05, z + .06), (x + o * .5, y - .05, z - l_ * .22), (x + o * .75, y - .07, z - l_ * .55), (x + o * .4, y - .05, z - l_ * .82), (x * .86, y - .02, z - l_)], r, head, blanc)
    for s in (-1, 1):
        for j in range(3): meche([(s * .60, -.10 + .13 * j, .22), (s * .70, -.14 + .13 * j, .05), (s * .74, -.14 + .13 * j, -.15), (s * .70, -.16 + .13 * j, -.32), (s * .58, -.18 + .13 * j, -.46)], .085, head, blanc)
        # moustache
        for j, (dx, dz) in enumerate(((.46, -.20), (.38, -.27), (.24, -.24))):
            p = surf(S, s * .05, -.27 - .012 * j, .05)[0]; q = surf(S, s * (.05 + dx), -.27 + dz, .05)[0]; m_ = (p + q) / 2 + Vector((0, -.035, .05 - .015 * j)); meche([p, p.lerp(m_, .6), m_, q.lerp(m_, .35), q], .038, head, blanc, (.6, 1, 1, .6, .04))
    smile = arc(S, [(-.06, -.50), (.04, -.53), (.14, -.51), (.20, -.44)], .012, .017, noir, head, 0, [.3, 1, 1, .5])
    mp, mq = surf(S, .04, -.52, .01); mouth = empty(mp, head); mouth.rotation_mode = 'QUATERNION'; mouth.rotation_quaternion = mq
    ball((0, 0, 0), (.13, .05, .085), toon('#4a0f18', **K), .012, mouth); ball((0, -.03, -.045), (.08, .03, .03), toon('#e0606c', grime=0), 0, mouth); box((0, -.035, .055), (.12, .03, .03), toon('#fff8e6', **K | dict(fill=.25)), .005, mouth, .01)

    # main gauche : verre de thé à la menthe
    tube([(.32, -.02, 1.44), (.62, -.08, 1.2), (.64, -.26, 1.02), (.40, -.44, 1.08)], .135, robe, .016, root, [1, 1.05, 1.15, 1.2]); mitten((.33, -.50, 1.12), .105, skin, root, -1)
    the = empty((.27, -.62, 1.12), root)
    lathe([(.01, -.13), (.075, -.13), (.082, -.06), (.07, .0), (.088, .13), (.082, .13), (.062, .07), (.01, .07)], toon('#c9791f', grime=0, gloss=.6, fill=.3), .010, the)
    for z in (-.05, .10): lathe([(.088, z - .008), (.092, z), (.088, z + .008)], or_, 0, the)
    for a in (-.5, .1, .7): ball((.03 * math.sin(a), 0, .17), (.03, .012, .06), toon('#3c9a3f', grime=.1), .007, the, Vector((math.sin(a), .1, 1)).to_track_quat('Z', 'Y'), 14)
    # main droite : canne (remplacée par la louche selon les plans)
    arm = empty((-.3, -.04, 1.42), root)
    tube([(0, 0, 0), (-.26, -.1, -.14), (-.42, -.24, .0), (-.46, -.32, .20)], .135, robe, .016, arm, [1, 1.05, 1.15, 1.2]); h = mitten((-.47, -.35, .32), .12, skin, arm, 1); h.rotation_euler = (math.pi * .9, 0, 0)
    avant = set(arm.children); tube([(-.47, -.42, -1.38), (-.48, -.42, -.4), (-.47, -.42, .5)], .034, toon('#6b3a1c', 'wood', '#3a1c0c', 1.2), .012, arm); ball((-.47, -.42, .54), .075, toon('#6b3a1c', 'wood', '#3a1c0c', 1.2, gloss=.2), .012, arm, seg=20); canne = list(set(arm.children) - avant)
    return dict(root=root, head=head, arm=arm, eyes=eyes, mouth=mouth, smile=smile, calotte=cal, bigoudis=[cal], cuillere=canne, the=the)
