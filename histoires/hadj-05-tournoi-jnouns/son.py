# Son de l'hadj 05 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
from montage import VX
def demon(k):      # voix des combattants : bien articulée devant, jumelles graves derrière ; colosse très grave, rapide sec et aigu, champion large
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    p, q = {'m': (.80, 1.5), 'v': (1.04, .7), 'b': (.88, 1.2)}[k[0]]; a, b, c = h(p, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(p * .69, ',lowpass=f=700'), h(p * .52, ',lowpass=f=400'); m = min(map(len, (a, b, c))); o = a[:m] + .30 * q * b[:m] + .22 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.38, e=14, r=0): s = demon(k) if k[0] in 'mvb' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
def ragots(a, b, f, g): ambiance(a, b, lambda d: f(d) * g)
def impact_(a, g=1.): pose(br(.03, 1500, 10000), a, g); frappe(a, 52, 1.7 * g); pose(gong(45, .6), a + .01, .25 * g)
def pouet(a, g=.25, f=390): x = u(.26); w = 2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(np.pi * x / .26))) / R; pose((np.sign(np.sin(w)) * .5 + np.sin(2 * w)) * np.sin(np.pi * x / .26) ** .5, a, g)       # nez de clown
def boite(a, L, g=.10, e=.21): [pose(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * h_ * u(.9)) * np.exp(-u(.9) * q) for h_, q in ((1, 5), (3, 9), (5.4, 16))), a + k * e, g) for k, m in enumerate(L)]      # boîte à musique
def elastique(a, d=.3, g=.4): x = u(d); pose(np.sin(2 * np.pi * np.cumsum(120 + 900 * (x / d) ** 2 + 60 * np.sin(2 * np.pi * 26 * x)) / R) * np.minimum(1, x / .02) * (1 - x / d) ** .3, a, g)
def souffle(a, d=1., g=.4): x = u(d); pose(br(d, 300, 3500)[:len(x)] * np.sin(np.pi * x / d) ** 1.5, a, g)
choc = lambda a, g=1., f=46: (pose(br(.02, 1800, 12000), a - .012, g * .9), frappe(a, f, 2.0 * g), pose(boum(f * .62, .9, 5), a, 1.3 * g))
def foule(a, b, g=.10): ambiance(a, b, lambda d: (lambda x: x * (1 + .35 * np.sin(2 * np.pi * .9 * u(len(x) / R)[:len(x)])))(br(d, 350, 1500)) * g)       # la foule gronde
def clameur(a, d=1.4, g=.35): x = u(d); y = br(d, 450, 2600)[:len(x)]; pose(y * np.minimum(1, x / .12) * np.exp(-x * 1.8), a, g)
def tac(a, g=.6): pose(br(.012, 1500, 9000), a, g); pose(np.sin(2 * np.pi * 1900 * u(.05)) * np.exp(-u(.05) * 90), a, .4 * g); cogne(a, 180, .25 * g)       # domino posé
for c in (1.65, 5.15, 8.75, 10.18, 13.5, 16.98, 18.9, 22.5, 25.2, 27.25, 29.2, 31.63, 34.65, 36.15, 39.05, 45.48, 49.47, 51.43, 55.5, 59.7, 61.5, 63.1, 68.8, 70.15): fouet(c, .28)
foule(0, 6.9); foule(13.5, 59.7); foule(61.5, 68.8); foule(68.8, 75.2, .05)
# --- ACCROCHE
cogne(.02, 38, 1.8); pose(gong(45, .9), .03, .4); clameur(.05, 1.4, .3); N_(1, VX['n1'], 1.36); ambiance(0, 5.1, feu); P_('b1', 1.6, 20, .12); clameur(4.75, .9, .4); cogne(3.92, 40, 1.0); P_('h1', 1.45)
# --- L'AFFICHE
oiseau = lambda a, f: pose(np.sin(2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(2 * np.pi * 17 * u(.18)))) / R) * np.sin(np.pi * u(.18) / .18) ** 2, a, .06)
[oiseau(a, f) for a, f in ((7.0, 3100), (7.3, 3500), (8.6, 2900), (10.0, 3300), (11.9, 3000))]; pose(br(6.5, 80, 500)[:int(6.5 * R)] * .05, 6.95); [tch(a, .4) for a in (7.05, 7.6, 8.2)]; N_(2, VX['n2'], 1.32); ding(9.45, .3); P_('h2', 1.45); tac(10.62, .5)
[pose(br(.10, 900, 6000) * np.sin(np.pi * u(.10) / .10) ** 2, a, .4) for a in (12.68, 12.80)]; N_(3, VX['n3'], 1.36); cogne(12.95, 36, 1.8); pose(gong(38, .9), 12.96, .4); [cogne(13.6 + .14 * k, 46 - 4 * k, 1.1) for k in range(3)]; clameur(13.6, 1.0, .4)
# --- LE COLOSSE
montee(14.45, .4, .5, 1500, 200); choc(14.90, 1.3, 30); debris(14.92, 14, .4); N_(4, VX['n4'], 1.46, 18); clameur(15.8, 1.0, .28); P_('m1', 1.7, 20, .12); [cogne(a, 40, .9) for a in (17.15, 18.2)]
fouet(19.0, .4); N_(5, VX['n5'], 1.34); [tch(a, .3) for a in (19.2, 19.45)]; montee(20.32, .16, .4, 1400, 300); choc(20.50, 2.0, 26); cogne(20.5, 24, 2.6); tonnerre(20.52, .9, .8); debris(20.53, 18, .6); clameur(20.6, .8, .25); N_(6, VX['n6'], 1.50, 18); P_('h3', 1.50); [os_(a, .12) for a in (21.6, 21.9)]
[cogne(24.05 + .20 * k, 50 - 2 * k, 1. + .15 * k) for k in range(6)]; montee(24.1, 1.1, .6, 60, 1200)
def vrombe(a, d, g=.5, f0=90, f1=520):      # boule d'énergie : bourdonnement qui monte + air qui tourne
    x = u(d); f = f0 * (f1 / f0) ** (x / d); w_ = 2 * np.pi * np.cumsum(f) / R; m = .6 + .4 * np.sin(2 * np.pi * np.cumsum(14 + 22 * x / d) / R); pose((np.tanh(2.2 * np.sin(w_)) * .5 + .35 * np.sin(2.01 * w_) + .9 * br(d, 1200, 7000)[:len(x)]) * m * np.minimum(1, x / .05) * np.minimum(1, (d - x) / .04), a, g)
vrombe(25.22, 1.2, .26); eclairs(25.3, 26.4, 7, .12); montee(25.7, .7, .3, 200, 1800); P_('h8', 1.95, 20, .10); choc(26.45, 1.6, 34); vrombe(26.46, .5, .40, 300, 900); eclairs(26.5, 26.95, 8, .18); choc(26.95, 1.9, 28); tonnerre(26.97, .8, .8); [fouet(26.98 + .13 * i, 1.8, .32) for i in range(8)]
N_(7, VX['n7'], 1.50, 18); choc(27.98, 1.6, 28); cogne(27.98, 26, 2.2); debris(28.0, 20, .5); clameur(28.3, 1.3, .35)
# --- LE RAPIDE
N_(8, VX['n8'], 1.42); [(fouet(a, 1.2, .25), tele_(a + .02, .30)) for a in (29.25, 29.5, 29.75, 30.0, 30.25, 30.48)]; pschit(30.57, .5, .25); cogne(30.59, 48, 1.0); P_('v1', 1.6, 20)
[fouet(a, .75, .13) for a in np.arange(33.35, 36.1, .192)]; N_(9, VX['n9'], 1.44); N_(10, VX['n10'], 1.44)
def ronfle(a, g=.28): x = u(.55); pose(br(.55, 90, 700)[:len(x)] * (.5 + .5 * np.sign(np.sin(2 * np.pi * 27 * x))) * np.sin(np.pi * x / .55) ** 1.2, a, g); y = u(.45); pose(np.sin(2 * np.pi * np.cumsum(900 - 500 * y / .45) / R) * np.sin(np.pi * y / .45) ** 2, a + .6, .10)
[ronfle(a) for a in (33.6, 34.95, 36.2)]; [fouet(a, .5, .15) for a in (36.35, 36.7, 37.05, 37.4)]
goutte(37.95, 1.0); cogne(37.98, 34, 1.7); pose(gong(62, .9), 38.0, .35); [fouet(38.05 + .10 * i, 2.2, .16) for i in range(4)]; P_('n14', 1.50); bullet(39.05, .6, .6); [battement(a, .9) for a in (39.15, 39.85, 40.5)]; P_('h9', 1.75, 18, .06); souffle(39.1, 1.6, .35)
montee(40.85, .5, .5, 200, 1800); goutte(41.15, 1.0); pose(br(.03, 2000, 9000), 41.15, .7); fouet(41.27, 1.4, .25); choc(41.37, 1.7, 40); bullet(41.41, .4, .4); fouet(41.55, 1.2, .3); cogne(41.91, 42, 1.4); debris(41.93, 8, .35); P_('h4', 1.55); clameur(42.65, .7, .3)
# --- LE CHAMPION
[(cogne(a, 34, 1.4), os_(a + .02, .15)) for a in (43.05, 43.52, 43.99, 44.46, 44.93)]; ambiance(43.0, 59.5, feu); N_(11, VX['n11'], 1.42); pose(gong(33, 1.), 43.05, .35); P_('b2', 1.65, 20, .12); battement(46.75, .8)
montee(47.55, .9, .8, 40, 1400); [os_(a, .5) for a in (47.75, 48.0, 48.25)]; choc(48.47, 1.8, 26); cogne(48.47, 24, 2.4); tonnerre(48.49, 1.1, 1.2); debris(48.51, 14, .5); aura_(47.65, 56.5, .15); eclairs(47.85, 49.45, 9, .16); P_('h5', 1.55); souffle(49.55, .4, .2); goutte(51.5, .1)
P_('b3', 1.6, 20, .12); montee(52.05, .7, .7, 50, 1500); fouet(52.6, 1.6, .4)
[(pose(br(.02, 1500, 9000), a, .9), frappe(a, 80 - 6 * (k % 3), .9), pose(np.sin(2 * np.pi * (700 + 160 * (k % 3)) * u(.12)) * np.exp(-u(.12) * 34), a, .22)) for k, a in enumerate(np.arange(52.84, 54.17, .15625))]
# --- LE REGARD VIOLET
cogne(54.30, 30, 1.9); pose(gong(41, .9), 54.30, .45); aura_(54.3, 57.0, .16); N_(15, VX['n15'], 1.48); [battement(a, .8) for a in (54.6, 55.15)]; montee(55.45, .34, .5, 1800, 120); P_('h10', 1.95, 20, .10); choc(55.80, 2.0, 26); cogne(55.8, 24, 2.4); tonnerre(55.82, .9, 1.0); fouet(55.84, 1.0, .5); debris(55.9, 18, .5); clameur(56.1, 1.0, .35)
# --- LE KI DES ABONNÉS
aura_(57.0, 64.9, .16); montee(57.0, .5, .4, 80, 900); cogne(57.45, 32, 1.6); vrombe(57.4, 2.3, .13, 60, 160); P_('h11', 1.90, 20, .06); eclairs(57.6, 59.6, 8, .08)
def etincelle(a, f, g=.07): x = u(.30); pose(np.sin(2 * np.pi * f * (1 + .25 * x / .30) * x) * np.exp(-x * 13) * np.minimum(1, x / .01), a, g)
[etincelle(58.2 + .085 * i, (1175, 1397, 1760, 2093, 2349, 2794)[(i * 5) % 6], .05 + .025 * min(1, i / 30)) for i in range(56)]
N_(16, VX['n16'], 1.48); vrombe(59.7, 1.8, .14, 90, 260); clameur(59.8, 1.6, .28); cogne(61.52, 30, 1.8); pose(gong(33, 1.), 61.55, .45); vrombe(61.5, 1.6, .15, 60, 120); P_('b5', 1.75, 20, .10)
vrombe(63.1, 1.1, .20, 70, 300); P_('h12', 1.95, 20, .12); montee(63.4, .8, .6, 60, 1500); fouet(64.18, 1.2, .5); choc(64.22, 1.5, 32); vrombe(64.24, .70, .42, 400, 90); montee(64.3, .58, .8, 2400, 60)
pose(br(.05, 900, 12000) * np.exp(-u(.05) * 40), 65.09, 3.0); choc(65.09, 2.0, 26); pose(boum(24, 1.4, 2.6), 65.09, 2.0); pose(gong(38, .9), 65.10, .5); tonnerre(65.12, 1.2, 1.3); [(pose(br(.03, 1500, 10000), 64.95 + x, .8 * q), pose(boum(62, .35, 9), 64.95 + x, 1.1 * q)) for x, q in ((.0, 1.), (.28, 1.), (.95, 1.2))]; vrombe(65.95, .42, .5, 200, 1400)
pose(br(.06, 700, 12000) * np.exp(-u(.06) * 30), 66.40, 3.0); choc(66.40, 2.2, 24); pose(boum(22, 1.8, 2.0), 66.40, 2.4); tonnerre(66.43, 1.6, 1.6); debris(66.5, 26, .5); souffle(66.45, 1.2, .5); N_(12, VX['n12'], 1.50, 18); choc(67.35, 1.2, 40); debris(67.38, 8, .35); clameur(67.5, 1.5, .4); [tch(a, .35) for a in (67.0, 67.6, 68.2)]
# --- LA PARTIE
P_('b4', 1.55, 18); tac(69.02, .5); [tac(a, .35) for a in (72.6, 74.35, 75.3)]; P_('h7', 1.50, 18); cogne(70.92, 60, 1.2); tac(70.92, 1.1); [os_(70.95 + .03 * k, .08) for k in range(3)]; N_(13, VX['n13'], 1.36)
def bele(a, g=.22): x = u(.62); f = 420 * (1 + .05 * np.sign(np.sin(2 * np.pi * 9 * x))) * (1 - .12 * x / .62); w_ = 2 * np.pi * np.cumsum(f) / R; pose((np.sin(w_) + .6 * np.sin(2 * w_) + .45 * np.sin(3 * w_) + .3 * np.sin(5 * w_)) * np.minimum(1, x / .04) * (1 - x / .62) ** .4 * (.75 + .25 * np.sin(2 * np.pi * 9 * x)), a, g)
bele(74.4); 
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
