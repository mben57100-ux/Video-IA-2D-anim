"""Mini-gag animé. usage: gag.py dossier largeur samples part/nb [images...]  (fps 24)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuisine import *
FPS, CUTS, END = 24, (2.3, 4.2), 6.4
ss = lambda a, b, t: (lambda x: x * x * (3 - 2 * x))(min(1, max(0, (t - a) / (b - a))))
def back(a, b, t):                                                 # arrivée avec petit dépassement
    x = min(1, max(0, (t - a) / (b - a))) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x ** 2
def talk(t, spans):                                                # ouverture de bouche
    return max([0] + [.35 + .65 * abs(math.sin((t - a) * 15)) for a, b in spans if a <= t < b])

def pose(A, t):
    b, m, n, cam = A['b'], A['m'], A['n'], A['cam']; br = math.sin(t * 2.6)
    # --- la bête surgit, hurle, puis perd toute contenance
    up = back(.25, .8, t); roar = ss(.85, 1.0, t) * (1 - ss(2.1, 2.3, t)); sad = ss(4.3, 4.9, t)
    b['root'].location = (-.25, 1.2 + 1.2 * (1 - up), .2 + 1.3 * (1 - up)); sh = .03 * roar
    b['head'].rotation_euler = (.16 - .3 * roar + .1 * sad, .05 + sh * math.sin(t * 61) + .16 * sad, sh * math.sin(t * 47))
    k = max(.001, up); b['root'].scale = (k * (1.14 - .05 * roar), k * 1.14, k * (1.14 + .06 * roar + .008 * br))
    say = talk(t, [(4.75, 5.05), (5.45, 5.85)])
    op = .55 + .75 * roar if t < CUTS[1] else .16 + .42 * say
    b['maw'].scale = (1 + .08 * roar - .42 * ss(4.19, 4.2, t), 1, op)
    for s, g in zip((-1, 1), b['arms']): g.rotation_euler = (0, s * (.10 * math.sin(t * 19) * roar + .45 * sad), 0)
    for i, e in enumerate(b['eyes']):
        side = (-.1 if 5.0 < t < 5.45 else .1) if t > 4.2 else 0
        e['gaze'].location = ((side - .05) * e['r'] * 1.2, 0, -.28 * e['r']); blink(e, 4.5 + .03 * i < t < 4.62 + .03 * i or 5.95 < t < 6.07)
    # --- Mamie : imperturbable
    turn = ss(1.5, 1.95, t); q = talk(t, [(2.75, 3.05), (3.12, 3.45), (3.55, 3.8)])
    m['root'].scale = (1, 1, 1 + .006 * br); m['head'].rotation_euler = (.03 * math.sin(t * 9) * (q > 0), .06 + .07 * turn + .03 * q, -.12 - .28 * turn)
    m['mouth'].scale = (.75 + .25 * q,) * 2 + (q,) if q else (0, 0, 0); m['smile'].hide_render = q > 0
    for e in m['eyes']: e['gaze'].location = (-.28 * e['r'] * (.2 + .9 * turn), 0, (.05 + .17 * turn) * e['r']); blink(e, 1.5 < t < 1.62 or 2.52 < t < 2.66 or 3.95 < t < 4.07)
    m['arm'].rotation_euler = (0, .05 * br, .03 * br); m['arm'].rotation_euler.x = -.22 * (ss(3.1, 3.22, t) - ss(3.3, 3.5, t))
    # --- Nino
    n['root'].scale = (1, 1, 1 + .01 * math.sin(t * 2.9 + 1)); n['head'].rotation_euler = (.04, -.1 + .03 * br, .1 - .25 * ss(.7, 1.0, t))
    for e in n['eyes']: e['gaze'].location = (.16 * e['r'], 0, (.1 + .18 * ss(.5, .75, t)) * e['r']); blink(e, .55 < t < .66 or 1.9 < t < 2.0)
    # --- caméra
    if t < CUTS[0]:
        k = ss(0, 2.3, t); aim(cam, (.05 + .035 * roar * math.sin(t * 53), -6.1 + .5 * k, 2.15 + .03 * roar * math.sin(t * 67)), (.02, 0, 2.0)); cam.data.lens = 30
    elif t < CUTS[1]:
        k = (t - CUTS[0]) / 1.9; aim(cam, (.35, -3.75 + .22 * k, 2.1), (.60, -.4, 2.16), -.03); cam.data.lens = 36
    else:
        k = (t - CUTS[1]) / 2.2; aim(cam, (-.62, -2.5 + .25 * k, 3.25), (-.22, 1, 3.2), .03); cam.data.lens = 37

if __name__ == '__main__':
    d, w, smp, part = os.path.abspath(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; i, nb = map(int, part.split('/')); os.makedirs(d, exist_ok=True)
    frames = [int(x) for x in sys.argv[5:]] or list(range(int(END * FPS)))
    s, A = scene(w, w * 16 // 9, smp, max(1, os.cpu_count() // nb))
    for f in frames[i::nb]:
        fp = f'{d}/f{f:04d}.png'
        if os.path.exists(fp): continue
        pose(A, f / FPS); s.render.filepath = fp + '.tmp.png'; bpy.ops.render.render(write_still=True); os.replace(fp + '.tmp.png', fp)
