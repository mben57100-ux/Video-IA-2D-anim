# Son de l'hadj 10 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
from montage import VX
def demon(k):      # voix du jnoun : bien articulée devant, jumelles graves derrière ; énorme quand il est géant ; naturelle et piteuse au matin
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k in ('p3', 'p4'); a, b, c = h(.80 if G else .90, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.55 if G else .62, ',lowpass=f=700'), h(.42 if G else .47, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = 1.5 if G else 1; o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.38, e=14, r=0): s = demon(k) if k[0] in 'jp' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
def ragots(a, b, f, g): ambiance(a, b, lambda d: f(d) * g)
def impact_(a, g=1.): pose(br(.03, 1500, 10000), a, g); frappe(a, 52, 1.7 * g); pose(gong(45, .6), a + .01, .25 * g)
def pouet(a, g=.25, f=390): x = u(.26); w = 2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(np.pi * x / .26))) / R; pose((np.sign(np.sin(w)) * .5 + np.sin(2 * w)) * np.sin(np.pi * x / .26) ** .5, a, g)       # nez de clown
def boite(a, L, g=.10, e=.21): [pose(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * h_ * u(.9)) * np.exp(-u(.9) * q) for h_, q in ((1, 5), (3, 9), (5.4, 16))), a + k * e, g) for k, m in enumerate(L)]      # boîte à musique
def elastique(a, d=.3, g=.4): x = u(d); pose(np.sin(2 * np.pi * np.cumsum(120 + 900 * (x / d) ** 2 + 60 * np.sin(2 * np.pi * 26 * x)) / R) * np.minimum(1, x / .02) * (1 - x / d) ** .3, a, g)
def souffle(a, d=1., g=.4): x = u(d); pose(br(d, 300, 3500)[:len(x)] * np.sin(np.pi * x / d) ** 1.5, a, g)
def grince(a, d=.6, g=.3, f=310): x = u(d); w = 2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(2 * np.pi * 1.3 * x) + .06 * np.sin(2 * np.pi * 27 * x))) / R; pose((np.sign(np.sin(w)) * .4 + np.sin(3 * w) * .3) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 34 * x))) * np.sin(np.pi * x / d) ** .6, a, g)      # vieille porte
def trotte(a, b, g=.10): [pose(br(.008, 2500, 9000), x, g * (.5 + .5 * rng_.random())) for x in np.arange(a, b, .035)]      # pattes de cafards
def verre_(a, n=8, g=.4): [ding(a + .03 * k + .02 * rng_.random(), g * (1 - k / (n + 2))) for k in range(n)]
def griffe(a, d=.45, g=.35): x = u(d); pose(br(d, 1800, 7000)[:len(x)] * (.6 + .4 * np.sin(2 * np.pi * 60 * x)) * np.sin(np.pi * x / d) ** .5, a, g)
def rayon(a, b, g=.5): d = b - a; x = u(d); w = 2 * np.pi * np.cumsum(62 + 14 * np.sin(2 * np.pi * 7 * x)) / R; pose((np.sign(np.sin(w)) * .35 + np.sin(w * 2.02) * .5 + br(d, 200, 2600)[:len(x)] * .8) * np.minimum(1, x / .04) * np.minimum(1, (d - x) / .25), a, g)
rng_ = np.random.default_rng(6); choc = lambda a, g=1., f=46: (pose(br(.02, 1800, 12000), a - .012, g * .9), frappe(a, f, 2.0 * g), pose(boum(f * .62, .9, 5), a, 1.3 * g))
def sirene(a, d=.9, f=700, g=.16): x = u(d); pose(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * x / d) + 40 * np.sin(2 * np.pi * 9 * x)) / R) * np.minimum(1, x / .03) * (1 - x / d) ** .4, a, g)      # fusée qui siffle
def feu(a, g=1.): pose(boum(44, 1.1, 4), a, 1.5 * g); pose(br(.07, 300, 6000), a, 1.0 * g); x = u(1.3); e = (rng_.random(len(x)) < .0022 * (1 - x / 1.3)).astype(float); pose(np.convolve(e, np.exp(-np.arange(220) / 28) * np.sign(rng_.standard_normal(220)))[:len(x)] * .8, a + .22, .30 * g)      # bombe puis crépitement
def tic(a, g=.6): pose(br(.012, 1800, 7000) * np.exp(-u(.012) * 260), a, g); pose(np.sin(2 * np.pi * 1650 * u(.05)) * np.exp(-u(.05) * 90), a, g * .5)
def cloche(a, g=.5): x = u(2.2); pose(sum(np.sin(2 * np.pi * f * x) * np.exp(-x * q) * w for f, q, w in ((262, 1.3, 1), (524, 1.8, .6), (629, 2.2, .5), (786, 2.6, .35), (1310, 4, .2))), a, g)
def langue(a, d=.5, g=.2): x = u(d); w = 2 * np.pi * np.cumsum(430 + 60 * np.minimum(1, x / .08)) / R; pose((np.sign(np.sin(w)) * .5 + .5 * np.sign(np.sin(w * 1.01))) * (.6 + .4 * np.sin(2 * np.pi * 33 * x)) * np.minimum(1, x / .02) * np.minimum(1, (d - x) / .05), a, g)      # langue de belle-mère
def foule_(a, b, g=.16):      # brouhaha de jnouns
    d = b - a; x = u(d); y = np.zeros(len(x))
    for k in range(9): f = 130 + 45 * k; y += np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + .10 * np.sin(2 * np.pi * (2 + k * .37) * x + k))) / R)) * np.clip(np.sin(2 * np.pi * (2.3 + .41 * k) * x + 2 * k), 0, 1) * .12
    pose((y * .5 + br(d, 400, 2400)[:len(x)] * .5) * np.minimum(1, x / .05) * np.minimum(1, (d - x) / .08), a, g)
def bravo(a, b, g=.25):      # applaudissements
    for t_ in np.arange(a, b, .011): pose(br(.012, 900, 5200) * np.exp(-u(.012) * 190), t_ + .008 * rng_.random(), g * (.3 + .7 * rng_.random()) * min(1, (t_ - a) / .35 + .15) * min(1, (b - t_) / .5))
def reacteur(a, b, g=.30, f=88, df=0):      # souffle des réacteurs vus de la cabine (df : ça pique)
    d = b - a; x = u(d); w = 2 * np.pi * np.cumsum(f * (1 + df * x / d)) / R; pose((br(d, 60, 900)[:len(x)] * .8 + .16 * np.sin(w) + .10 * np.sin(w * 2.01) + .05 * np.sin(w * (9 + 2 * df))) * np.minimum(1, x / .08) * np.minimum(1, (d - x) / .10), a, g)
def dong(a, g=.35, n=2): [pose(sum(np.sin(2 * np.pi * f * q_ * u(.9)) * np.exp(-u(.9) * 5 * q_) / q_ for q_ in (1, 2)), a + .24 * k, g) for k, f in enumerate((740, 587)[:n])]      # ding-dong de cabine
def alarme(a, b, g=.10):
    for k, t_ in enumerate(np.arange(a, b - .2, .42)): x = u(.21); pose(np.sign(np.sin(2 * np.pi * (880, 660)[k % 2] * x)) * np.minimum(1, x / .01) * np.minimum(1, (.21 - x) / .02), t_, g)
def toc(a, g=.8): pose(br(.02, 700, 3500) * np.exp(-u(.02) * 120), a, g); pose(np.sin(2 * np.pi * 210 * u(.12)) * np.exp(-u(.12) * 38), a, g * .9)
def bip(a, g=.2, f=1250): x = u(.05); pose(np.sin(2 * np.pi * f * x) * np.minimum(1, x / .004) * np.minimum(1, (.05 - x) / .01), a, g)
def chute(a, d, g=.3, f0=1500, f1=260): x = u(d); w = 2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (x / d)) / R; pose((np.sin(w) * .6 + .25 * np.sin(2 * w)) * np.minimum(1, x / .1) * np.minimum(1, (d - x) / .1), a, g)      # l'avion qui tombe
def pneu(a, d=.8, g=.3): x = u(d); w = 2 * np.pi * np.cumsum(820 + 130 * np.sin(2 * np.pi * 11 * x) - 260 * x / d) / R; pose((np.sign(np.sin(w)) * .35 + br(d, 900, 5000)[:len(x)] * .8) * np.minimum(1, x / .02) * (1 - x / d) ** .5, a, g)
def bulle(a, g=.16): x = u(.09); pose(np.sin(2 * np.pi * np.cumsum(380 + 700 * x / .09 + 200 * rng_.random()) / R) * np.sin(np.pi * x / .09), a, g)
def zip_(a, d=.16, g=.5): x = u(d); pose(br(d, 900, 6000)[:len(x)] * (.5 + .5 * np.sign(np.sin(2 * np.pi * 70 * x))) * np.linspace(.4, 1, len(x)), a, g)

for c in (2.0, 6.42, 8.18, 9.95, 12.97, 15.2, 18.45, 20.45, 24.05, 28.2, 34.5, 37.98, 41.22, 45.0, 46.9, 60.05, 66.15): fouet(c, .24)
def sonnerie(a, d=.8, g=.12): x = u(d); pose((np.sin(2 * np.pi * 1960 * x) + .6 * np.sin(2 * np.pi * 2530 * x)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 24 * x))) * np.minimum(1, x / .01) * np.minimum(1, (d - x) / .08), a, g)      # sonnerie du lycée
def papier_(a, d=.35, g=.3): x = u(d); pose(br(d, 2200, 10000)[:len(x)] * (.4 + .6 * np.abs(np.sin(2 * np.pi * 9 * x + 3 * np.sin(17 * x)))) * np.sin(np.pi * x / d) ** .6, a, g)
def craie(a, d=.5, g=.2): [pose(br(.05, 1800, 6500) * np.exp(-u(.05) * 45), a + x, g * (.5 + .5 * rng_.random())) for x in np.arange(0, d, .085)]
def pas_(a, b, e=.5, g=.5, f=90): [(toc(x, g * .5), cogne(x, f, g * .7)) for x in np.arange(a, b, e)]
def coeur(a, n=3, e=.45): [battement(a + e * k, .8 + .06 * k) for k in range(n)]
def vlan(a, g=1.): [pose(br(.05, 700, 9000) * np.exp(-u(.05) * 70), a + e_, 2.4 * g * w_) for e_, w_ in ((0, 1.), (.012, .8), (.03, .4))]; pose(boum(70, .5, 9), a, 1.4 * g)      # la claque
# --- L'ACCROCHE
cogne(.03, 34, 1.5); pose(gong(38, .9), .03, .30); aura_(0, 6.4, .10); P_('n1', 1.46, 24); coeur(1.1, 2, .5); foule_(2.0, 3.6, .05); grince(1.2, .6, .06, 160)
P_('p1', 1.95, 22, .08); montee(4.8, .9, .35, 60, 900); choc(5.62, 1.5, 34); foule_(5.7, 6.4, .14)
P_('h1', 1.60, 18); toc(6.85, .8); foule_(6.9, 8.1, .06)
# --- LE BULLETIN
P_('n2', 1.46, 20); [toc(8.3 + .285 * k, .28) for k in range(6)]; tic(8.4, .2); papier_(9.0, .3, .12); papier_(10.4, .55, .30); pouet(11.0, .08, 520)
cogne(11.47, 45, 1.3); P_('h2', 1.60, 18); choc(12.0, 1.1, 48); elastique(12.0, .22, .12)
P_('e1', 1.75, 18); [ding(13.1 + .12 * k, .12) for k in range(3)]
papier_(14.3, .25, .45); fouet(14.35, 1.1, .25); choc(14.66, 1.3, 50); P_('h3', 1.62, 18); choc(15.22, 1.5, 36); aura_(15.25, 16.1, .20)
papier_(16.1, .25, .35); P_('n3', 1.48, 20); fouet(16.8, .7, .5); ding(17.45, .5); pouet(17.75, .16, 640); ding(17.6, .3)
papier_(18.5, 1.2, .18); P_('h4', 1.60, 18); toc(18.62, .7)
# --- À LA MAISON
cogne(20.46, 34, 1.5); aura_(20.5, 22.5, .24); P_('h5', 1.66, 20, .03); coeur(20.7, 4, .42); choc(21.05, 1.2, 40); [pose(br(.02, 2500, 8000), 20.8 + .055 * k, .10) for k in range(28)]
pschit(22.56, .2, .12); P_('e2', 1.75, 18); fouet(22.85, .8, .2)
tic(24.08, .35); tic(24.25, .35); P_('h6', 1.58, 18); toc(24.62, .8)
# --- LE LYCÉE
tonnerre(25.62, .9, 1.0); ragots(25.6, 28.2, lambda d: vent(d), .6); P_('n4', 1.48, 22); pas_(25.8, 28.1, .5, .35, 80); sonnerie(27.45, .7, .07); grince(27.2, .8, .09, 140)
pas_(28.3, 32.1, .46, .38, 85); foule_(28.2, 30.3, .06); P_('h7', 1.60, 18); [pose(br(.5, 900, 5000) * .5, 30.9 + .4 * k, .10) for k in range(3)]
P_('n5', 1.46, 20); tic(32.3, .3); ding(34.1, .35)
fouet(34.52, 1.4, .35); choc(34.62, 1.4, 44); P_('h8', 1.66, 18); elastique(34.68, .2, .10)
# --- LA CLASSE
choc(36.02, 1.2, 38); aura_(36.0, 38.0, .13); P_('p2', 1.95, 22, .08); fouet(36.68, 1.1, .2); [bip(37.1 + .06 * k, .04, 300) for k in range(4)]
P_('h9', 1.60, 18); pschit(38.05, .3, .10); foule_(38.7, 39.6, .24); ding(39.4, .25)
# --- LE PROF DEVIENT ÉNORME
montee(39.6, .30, .7, 60, 2400); choc(39.90, 2.2, 26); tonnerre(39.92, 1.0, 1.4); pose(gong(31, 1.), 39.9, .5); aura_(39.9, 45.0, .22); P_('p3', 2.0, 22, .10); eclairs(39.95, 41.2, 6, .14); debris(40.0, 10, .4)
P_('n6', 1.52, 22); choc(42.06, 1.6, 34); debris(42.1, 14, .5); cogne(41.3, 36, 1.4); cogne(42.6, 34, 1.4)
# --- LA CLAQUETTE
pose(gong(29, .8), 43.26, .35); coeur(43.3, 4, .42); P_('n7', 1.50, 22); souffle(43.7, .7, .25); vlan(44.42, .45); fouet(44.05, 1.2, .35); ding(44.55, .5)
P_('e3', 1.85, 20); foule_(45.05, 46.9, .24); [toc(45.1 + .11 * k, .25) for k in range(15)]
P_('n8', 1.52, 22); foule_(46.9, 48.7, .34); [(cogne(46.95 + .10 * k, 70 + 6 * (k % 3), .55)) for k in range(17)]; [cogne(47.4 + .24 * k, 36, 1.2) for k in range(6)]; sonnerie(47.0, 1.5, .05)
choc(48.74, 1.9, 30); aura_(48.8, 51.1, .26); P_('h10', 1.95, 24, .05); eclairs(49.0, 51.0, 11, .15); montee(49.3, 1.05, .55, 60, 3000); fouet(50.40, 1.7, .5); choc(50.52, 2.0, 30); tonnerre(50.54, .7, .8)
[fouet(50.62 + .12 * k, 1.1, .22) for k in range(27)]; sirene(50.6, 1.2, 420, .08); P_('n9', 1.52, 22); pneu(51.66, .5, .20); eclairs(51.1, 53.9, 10, .10); reacteur(50.6, 53.9, .16, 140, .5)
P_('p4', 1.95, 22, .06); [cogne(52.35 + .24 * k, 38, 1.3) for k in range(7)]; montee(52.7, 1.2, .55, 60, 3400)
vlan(53.96, 1.5); choc(53.96, 2.4, 28); pose(boum(20, 1.6, 2.2), 53.96, 2.4); tonnerre(53.98, 1.2, 1.4); os_(53.98, .9); fouet(54.52, 1.4, .4); choc(54.62, 1.6, 34); ding(54.9, .4)
fouet(55.30, 1.6, .3); choc(55.58, 2.0, 30); debris(55.6, 16, .7); verre_(55.62, 6, .3); [ding(55.7 + .1 * k, .18) for k in range(3)]
# --- MONSIEUR LE PROVISEUR
sonnerie(56.08, .9, .09); P_('n10', 1.48, 20); pschit(57.3, .3, .10); craie(58.15, .95, .26); choc(59.13, .9, 60); pouet(59.75, .14, 300)
P_('h11', 1.60, 18); toc(60.6, .5); toc(61.1, .5); toc(61.55, .6); craie(60.2, 2.0, .08)
choc(62.45, 1.4, 44); P_('e4', 2.0, 22); tic(63.25, .35)
P_('h12', 1.60, 18); pschit(63.62, .3, .12); [toc(65.25 + .22 * k, .22) for k in range(3)]; ding(65.95, .4)
# --- LA CHUTE
P_('n11', 1.48, 20); [papier_(66.6 + .07 * k, .22, .14) for k in range(7)]; [toc(66.75 + .06 * k, .3) for k in range(6)]
battement(68.2, .9); P_('h13', 1.68, 20); battement(69.0, .9); fouet(69.93, 1.2, .3); vlan(70.02, .5); ding(70.15, .3)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
