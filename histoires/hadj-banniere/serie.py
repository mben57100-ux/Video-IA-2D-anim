# serie.py <images noir> <images blanc> <titre> <sortie> [n1,n2…] : bannière « toute la série ». Quatre cases en biais avec les vrais plans des épisodes 1 à 5, le Hadj détouré (deux rendus, fond noir et fond blanc) devant, titre. Boucle de 5 s (150 images).
import sys, os, glob, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
NO, BL, TI, OUT = sys.argv[1:5]; SEL = [int(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else range(150)
R = os.path.dirname(os.path.abspath(__file__)) + '/../'; W, H, N, FL = 1920, 752, 150, 92      # FL : demi-pente des cases
V = {n: glob.glob(R + f'hadj-0{n}-*/build/' + p)[0] for n, p in ((1, 'Le*.mp4'), (2, 'Le*.mp4'), (3, 'Hadj*.mp4'), (4, 'Hadj*.mp4'), (5, 'Hadj*.mp4'))}
# (épisode, début, durée, centre x, haut y, échelle) ; phase = décalage des coupes, pour que les cases ne changent pas toutes ensemble
CASES = [((0, 350), 0, [(1, 53.95, .72, 640, 300, .62), (1, 34.02, .60, 540, 60, .60), (1, 64.55, 1.0, 560, 120, .56)]),
         ((350, 700), 25, [(2, 1.75, 1.25, 420, 40, .56), (2, 20.75, 1.1, 640, 60, .64), (2, 43.45, .85, 540, 120, .56)]),
         ((1220, 1570), 12, [(3, 16.75, .78, 540, 80, .56), (3, 51.55, 1.25, 430, 0, .64), (3, 0.05, 1.3, 700, 330, .64)]),
         ((1570, 1920), 38, [(4, 3.25, .85, 540, 0, .56), (5, 41.45, 1.3, 540, 60, .56), (5, 17.1, 1.35, 560, 40, .56)])]
def lire(n, a, d, cx, y0, s, w):
    cw, ch = int(w / s), int(H / s); x = max(0, min(1080 - cw, int(cx - cw / 2))) if cw < 1080 else 0; y = min(y0, 1480 - ch)
    assert y >= 0 and cw <= 1080, (n, a, cw, ch, y); k = max(2, round(d * 30))
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', V[n], '-frames:v', str(k), '-vf', f'crop={cw}:{ch}:{x}:{y},scale={w}:{H}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, H, w, 3)
P = []
for (x0, x1), ph, L in CASES:
    w = x1 - x0 + 2 * FL; T = [lire(*l, w) for l in L]; D = sum(l[2] for l in L); c = [0]
    for l in L[:-1]: c.append(c[-1] + round(N * l[2] / D))
    P.append((x0, x1, w, ph, T, c + [N]))
q = lambda x0, x1, m=0, S=1: [((x0 + FL + m) * S, -4 * S), ((x1 + FL - m) * S, -4 * S), ((x1 - FL - m) * S, (H + 4) * S), ((x0 - FL + m) * S, (H + 4) * S)]
def masque(x0, x1, m): g = Image.new('L', (W * 2, H * 2)); ImageDraw.Draw(g).polygon(q(x0, x1, m, 2), fill=255); return g.resize((W, H), Image.LANCZOS)
# bords extérieurs étirés hors cadre
EX = lambda a, b: (a - 300 if a == 0 else a, b + 300 if b == W else b); MA = [masque(*EX(p[0], p[1]), 9) for p in P]; MB = [masque(*EX(p[0], p[1]), 3) for p in P]; MC = masque(700, 1220, 9)
yy, xx = np.mgrid[0:H, 0:W]; AN, RA = np.arctan2(yy - 330, xx - 960), np.hypot(yy - 330, xx - 960)
def rayons(f, g):       # fond de la case du milieu : lignes de vitesse
    r = np.random.default_rng(100 + f // 2 % 25); h = np.repeat(r.random(240), 1); i = ((AN + np.pi) / (2 * np.pi) * 240).astype(int) % 240; k = np.clip((RA / 560 - .25 - .55 * h[i]) * 6, 0, 1)[..., None]
    a, b = np.array([14, 26, 110.]), np.array([90, 200, 255.]); c, d = np.array([150, 40, 0.]), np.array([255, 224, 110.]); fo, tr = a * (1 - g) + c * g, b * (1 - g) + d * g
    return fo * (1.25 - .5 * np.clip(RA / 500, 0, 1))[..., None] * (1 - k) + tr * k
fn, fb = sorted(glob.glob(NO + '/*.png')), sorted(glob.glob(BL + '/*.png'))
def det(i):
    n, b = (np.asarray(Image.open(f[i]).convert('RGB')).astype(np.float32) for f in (fn, fb)); a = np.clip((np.clip(1 - (b - n).mean(2) / 255, 0, 1) - .02) / .96, 0, 1); return np.dstack([n, a * 255])       # couleur prémultipliée
sm = lambda x: (lambda x: x * x * (3 - 2 * x))(max(0, min(1, x)))
os.makedirs(OUT, exist_ok=True); nuit = np.zeros((H, W, 1), np.float32); nuit[..., 0] = np.clip((yy - 430) / 320, 0, 1) * .55
for f in SEL:
    t = f / 30; v = t - 1.6; im = np.exp(-v * 7) if v > 0 else 0; g = sm((t - 1.57) / .1) * (1 - sm((t - 4.35) / .2)); A = Image.new('RGB', (W, H), (12, 8, 24))
    A.paste(Image.fromarray(np.clip(rayons(f, g), 0, 255).astype('uint8')), (0, 0), MC)
    for (x0, x1, w, ph, T, c), ma, mb in zip(P, MA, MB):
        j = (f + ph) % N; i = max(k for k in range(3) if c[k] <= j); e = j - c[i]; s = T[i]; F = Image.fromarray(s[min(len(s) - 1, int(e * len(s) / (c[i + 1] - c[i])))]); z = 1 + .16 * np.exp(-e / 2.5) + .05 * im * abs(np.cos(v * 40)); F = F.resize((int(w * z), int(H * z)), Image.BICUBIC)
        px, py = int((w * z - w) / 2), int((H * z - H) / 2); F = F.crop((px, py, px + w, py + H)); F = Image.eval(F, lambda p: min(255, int(p * 1.12 + 4)))
        if e < 2: F = Image.blend(F, Image.new('RGB', F.size, 'white'), (.75, .35)[e])
        C = Image.new('RGB', (W, H)); C.paste(F, (x0 - FL, 0)); A.paste((255, 250, 238), (0, 0), mb); A.paste(C, (0, 0), ma)
    a = np.asarray(A).astype(np.float32); a = a * (1 - nuit) + np.array([10, 5, 28.]) * nuit
    h = det(f) if f >= 15 else (lambda k: det(150 + f) * (1 - k) + det(f) * k)((f + .5) / 15); h = Image.fromarray(np.clip(h, 0, 255).astype('uint8'), 'RGBA'); z = 1 + .07 * im * np.cos(v * 24) + .015 * g
    w2, h2 = int(960 * z), int(752 * z); h = np.asarray(h.resize((w2, h2), Image.BICUBIC)).astype(np.float32); X = 960 - w2 // 2 + int(8 * im * np.sin(v * 70)); Y = H - h2; ly = max(0, -Y); h = h[ly:]; o = a[max(0, Y):, X:X + w2]; k = h[..., 3:] / 255
    # liseré sombre pour décoller le Hadj des cases
    om = np.asarray(Image.fromarray((k[..., 0] * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(22))).astype(np.float32)[..., None] / 255 * .6; a[max(0, Y):, X:X + w2] = (o * (1 - om) + np.array([6, 4, 24.]) * om) * (1 - k) + h[..., :3]
    if 0 <= v < .2: a = a * (1 - .55 * (1 - v / .2)) + 255 * .55 * (1 - v / .2)
    B = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); ti = Image.open(f'{TI}/{f:03d}.png'); B.paste(ti, (0, 0), ti); B.save(f'{OUT}/{f:03d}.png', compress_level=1)
