# Son de l'hadj 09 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
from montage import VX
def demon(k):      # voix du jnoun : bien articulée devant, jumelles graves derrière ; énorme quand il est géant ; naturelle et piteuse au matin
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k == 'p1'; a, b, c = h(.80 if G else .90, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.55 if G else .62, ',lowpass=f=700'), h(.42 if G else .47, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = 1.5 if G else 1; o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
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
for c in (2.05, 6.45, 8.75, 10.55, 11.95, 14.5, 17.0, 19.55, 22.6, 23.55, 25.1, 26.85, 32.15, 36.2, 37.05, 40.8, 43.5, 47.6, 49.8, 54.8, 56.0): fouet(c, .24)
# --- LE HUBLOT
cogne(.03, 34, 1.5); pose(gong(38, .9), .03, .30); reacteur(0, 6.42, .26); P_('n1', 1.46, 24); battement(1.2, .7); battement(1.8, .8); montee(1.3, .78, .4, 60, 900); choc(2.10, .8, 38); griffe(2.3, .5, .20)
[toc(3.47 + .39 * k, .9) for k in range(2)]; souffle(3.5, .9, .28); P_('j1', 1.9, 20, .06); P_('h1', 1.55, 18); fouet(5.3, .6, .22); zip_(5.78, .15, .7); cogne(5.93, 70, 1.6); pose(br(.03, 1200, 9000), 5.93, 1.2); os_(5.94, .4)
P_('n2', 1.46, 20); ragots(6.45, 8.75, lambda d: vent(d), .9); reacteur(6.45, 8.75, .55, 120); chute(7.65, 1.0, .10, 1300, 300); fouet(7.62, 1.3, .5)
# --- LA VALISE DE 58 KILOS
P_('n3', 1.44, 18); foule_(8.8, 14.45, .045); chute(8.8, .42, .05, 900, 400); choc(9.29, 1.3, 40); debris(9.31, 5, .25); [bip(9.4 + .085 * k, .10, 900 + 14 * k) for k in range(13)]; [bip(10.58 + .05 * k, .13, 1100 + 30 * k) for k in range(15)]; ding(11.33, .5); cogne(11.33, 60, .9); grince(11.5, .35, .06, 210)
P_('h2', 1.55, 18); grince(12.2, .5, .07, 260); impact_(12.73, .9); [pschit(12.75 + .1 * k, .3, .14) for k in range(3)]; debris(12.78, 5, .22)
# --- L'ACCOUDOIR
reacteur(14.5, 19.55, .24); dong(14.52, .22); P_('n4', 1.44, 20); griffe(15.1, .9, .14); battement(15.3, .7); battement(16.0, .9); battement(16.6, 1.); P_('h3', 1.55, 18); fouet(18.50, .9, .16); choc(18.71, 1.3, 60); os_(18.72, .8); pose(br(.03, 1500, 10000), 18.71, 1.4); elastique(18.8, .25, .10)
# --- TOUT L'AVION EST JNOUN
P_('n5', 1.46, 20); [(pose(br(.04, 3000, 9000), a, .5), bip(a, .06, 120)) for a in (20.1, 20.24, 20.4, 20.55, 20.68)]; chute(20.73, .45, .14, 420, 60); reacteur(19.55, 25.1, .16, 60); battement(20.9, 1.); choc(21.0, 1.1, 34); choc(21.60, 1.6, 30); pose(gong(33, 1.), 21.60, .5); foule_(21.55, 22.55, .30); griffe(21.6, .7, .22)
P_('h4', 1.60, 18); foule_(22.6, 24.15, .12); [cogne(24.38 + .035 * k, 60 + 4 * k, .8) for k in range(5)]; pose(br(.08, 300, 4000), 24.4, .7); dong(24.62, .20, 1)
# --- LE COMMANDANT
dong(25.12, .30); reacteur(25.1, 28.2, .28, 70); grince(25.45, .6, .09, 200); P_('p1', 1.95, 22, .10); pose(gong(29, .9), 25.5, .35); aura_(26.1, 28.15, .16); choc(27.32, 1.4, 30); alarme(26.9, 28.2, .05); montee(27.5, .68, .45, 40, 900)
# --- L'AVION TOMBE
choc(28.22, 1.5, 30); P_('n6', 1.52, 22); chute(28.2, 2.45, .15, 1500, 380); reacteur(28.2, 30.75, .62, 130, .9); foule_(29.45, 30.75, .32); alarme(29.45, 30.75, .06); debris(29.5, 8, .3); ragots(28.2, 29.45, lambda d: vent(d), .9)
# --- MON THE !
reacteur(30.75, 34.4, .22, 90, .3); alarme(30.8, 32.1, .035); [bulle(30.9 + .09 * k + .03 * rng_.random(), .15) for k in range(14)]; verre_(31.3, 4, .2); battement(31.35, 1.); P_('h5', 1.70, 24); aura_(32.2, 34.4, .18); eclairs(32.3, 34.2, 6, .10); montee(33.5, .88, .5, 40, 1200)
# --- IL TRAVERSE LA CABINE
fouet(34.42, 1.5, .5); [(fouet(34.48 + .11 * k, 1.2, .16), impact_(34.55 + .11 * k, .55)) for k in range(7)]; foule_(34.4, 35.3, .30); choc(35.31, 2.0, 32); tonnerre(35.32, .8, 1.0); debris(35.33, 14, .7); pose(boum(26, 1.0, 3), 35.31, 1.6); aura_(35.4, 37.8, .14)
fouet(36.32, 1.6, .5); cogne(36.55, 50, 1.2); fouet(37.08, 1.3, .3); choc(37.27, 2.0, 32); os_(37.28, .8); eclairs(37.27, 37.7, 4, .2); debris(37.3, 6, .35); 
# --- LA BASTON SUR LE TOIT (temps 100 … 114,517 : voir montage.py)
P_('p2', 1.95, 22, .08); aura_(100, 101.5, .14); cogne(100.02, 34, 1.4); alarme(100.1, 101.5, .035)
choc(101.55, 2.0, 28); verre_(101.56, 14, .55); pose(br(.25, 1800, 12000) * np.exp(-u(.25) * 14), 101.55, 1.8); debris(101.58, 14, .6); fouet(101.7, 1.4, .4); ragots(101.55, 114.5, lambda d: vent(d), .8); reacteur(101.55, 114.5, .22, 120)
choc(102.57, 1.8, 30); debris(102.6, 8, .4); fouet(102.36, 1., .3)
P_('h9', 1.75, 20, .04); battement(103.4, .9); battement(103.95, 1.); montee(103.6, 1.03, .5, 60, 2600); choc(104.65, 1.7, 30); pose(gong(33, 1.), 104.66, .5); eclairs(104.65, 105.3, 5, .16); aura_(104.65, 107.4, .24)
choc(105.35, 2.2, 26); pose(boum(22, 1.6, 2.4), 105.35, 2.2); tonnerre(105.37, 1.2, 1.5); [fouet(105.40 + .055 * k, 1.1, .20) for k in range(9)]; P_('n11', 1.56, 22); eclairs(105.5, 107.2, 9, .13); ding(106.9, .3)
fouet(107.50, 1.7, .5); choc(107.75, 2.2, 32); os_(107.76, .9); pose(br(.04, 1500, 10000), 107.75, 1.6); tonnerre(107.76, .6, .8)
[(fouet(h - .09, 1.2, .2), choc(h, 1.5 if k != 4 else 2.0, 44 - 4 * k), os_(h + .01, .7), pose(br(.03, 1500, 10000), h, 1.2)) for k, h in enumerate((108.32, 108.60, 108.90, 109.02, 109.14))]
fouet(109.45, 1.7, .4); choc(109.65, 1.9, 34); eclairs(109.65, 109.95, 3, .16); ding(109.95, .5); feu(109.65, .35)
[fouet(110.22 + .05 * k, 1.1, .2) for k in range(4)]; elastique(110.28, .26, .14); fouet(110.50, 1.7, .4); choc(110.68, 2.2, 28); debris(110.70, 16, .8); pose(boum(24, 1.2, 3), 110.68, 2.); tonnerre(110.69, .6, .8)
P_('h10', 1.90, 20, .06); rayon(111.0, 112.2, .24); montee(111.0, 1.13, .55, 60, 3000); aura_(111.0, 113.2, .20); eclairs(111.2, 112.1, 6, .13)
choc(112.24, 2.4, 26); pose(boum(20, 1.6, 2.2), 112.24, 2.5); tonnerre(112.26, 1.2, 1.6); rayon(112.3, 113.0, .26); montee(112.75, .52, .4, 60, 1800)
choc(113.30, 2.0, 28); fouet(113.31, 1.8, .5); sirene(113.35, .85, 500, .10); P_('n12', 1.54, 20); ding(114.24, .8); ding(114.30, .5)
# --- LE PARE-BRISE OUVERT
ragots(40.8, 46.2, lambda d: vent(d), .8); reacteur(40.8, 46.2, .34, 130, .4)
P_('n7', 1.52, 22); alarme(40.8, 43.45, .055); battement(43.0, 1.); P_('h6', 1.62, 18); ding(43.62, .4); alarme(43.6, 44.9, .025)
fouet(45.0, 1.6, .5); aura_(45.1, 46.2, .20); montee(45.2, .95, .5, 60, 2400); chute(45.1, 1.05, .12, 1400, 420)
# --- A UNE MAIN
choc(46.50, 2.2, 26); pose(boum(22, 1.6, 2.4), 46.50, 2.2); tonnerre(46.52, 1.0, 1.2); pose(gong(31, 1.), 46.51, .5); grince(46.55, 1.0, .10, 130); aura_(46.6, 53.0, .15); reacteur(46.2, 51.6, .30, 78); P_('n8', 1.52, 22); ragots(46.2, 51.6, lambda d: vent(d), .5); ding(49.72, .3); P_('h7', 1.70, 20, .05); os_(50.6, .5)
# --- L'ATTERRISSAGE
montee(51.2, .66, .4, 60, 900); choc(51.88, 2.1, 28); pneu(51.9, 1.2, .34); pneu(52.0, .9, .18); debris(51.92, 12, .5); pose(boum(26, 1.2, 3), 51.88, 1.8); reacteur(51.6, 53.45, .45, 120, -.6); grince(52.6, .5, .09, 150); cogne(53.05, 36, 1.6); pschit(53.1, .35, .2)
# --- LES APPLAUDISSEMENTS
dong(53.55, .28); bravo(53.5, 57.4, .36); foule_(53.5, 56.0, .10); youyou(53.9, 1.4, 1050, .13); youyou(55.0, 1.0, 1210, .12); P_('n9', 1.52, 20); [cogne(56.05 + .06 * k, 70, .4) for k in range(3)]; P_('h8', 1.68, 18); [cogne(57.05 + .05 * k, 58, .8) for k in range(5)]; dong(58.55, .22, 1)
# --- LA BOUCLE
reacteur(58.9, 63.2, .26); P_('n10', 1.46, 20); battement(60.3, .8); grince(60.7, .95, .07, 180); battement(61.2, .9); zip_(61.72, .15, .5); choc(61.86, .9, 40); P_('j2', 2.0, 22, .06); souffle(61.8, 1.2, .28); cogne(62.95, 30, 1.6)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
