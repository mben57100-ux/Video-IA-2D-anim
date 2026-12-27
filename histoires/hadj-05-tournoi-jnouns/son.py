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
for c in (1.65, 5.15, 8.75, 10.18, 13.5, 16.98, 18.9, 22.5, 30.38, 33.4, 34.9, 40.93, 44.92, 46.88, 56.0, 58.4, 59.75): fouet(c, .28)
foule(0, 6.9); foule(13.5, 58.4); foule(58.4, 66, .05)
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
elastique(25.22, .22, .3); pose(br(.03, 2500, 12000), 25.50, 2.2); ding(25.50, .5); montee(25.56, .10, .2); choc(25.72, 1.5, 34); fouet(25.80, 1.8, .4); N_(7, VX['n7'], 1.50, 18); choc(26.52, 1.5, 28); cogne(26.52, 26, 2.2); debris(26.56, 18, .5); clameur(26.9, 1.3, .35)
# --- LE RAPIDE
N_(8, VX['n8'], 1.42); [(fouet(a, 1.2, .25), tele_(a + .02, .30)) for a in (28.0, 28.25, 28.5, 28.75, 29.0, 29.23)]; pschit(29.32, .5, .25); cogne(29.34, 48, 1.0); P_('v1', 1.6, 20)
[fouet(a, .75, .13) for a in np.arange(32.10, 34.85, .192)]; N_(9, VX['n9'], 1.44); N_(10, VX['n10'], 1.44)
def ronfle(a, g=.28): x = u(.55); pose(br(.55, 90, 700)[:len(x)] * (.5 + .5 * np.sign(np.sin(2 * np.pi * 27 * x))) * np.sin(np.pi * x / .55) ** 1.2, a, g); y = u(.45); pose(np.sin(2 * np.pi * np.cumsum(900 - 500 * y / .45) / R) * np.sin(np.pi * y / .45) ** 2, a + .6, .10)
[ronfle(a) for a in (32.35, 33.7, 34.95)]; [fouet(a, .5, .15) for a in (35.1, 35.45, 35.8, 36.15)]
montee(36.3, .5, .5, 200, 1800); goutte(36.60, 1.0); pose(br(.03, 2000, 9000), 36.60, .7); fouet(36.72, 1.4, .25); choc(36.82, 1.7, 40); bullet(36.86, .4, .4); fouet(37.0, 1.2, .3); cogne(37.36, 42, 1.4); debris(37.38, 8, .35); P_('h4', 1.55); clameur(38.1, .7, .3)
# --- LE CHAMPION
[(cogne(a, 34, 1.4), os_(a + .02, .15)) for a in (38.5, 38.97, 39.44, 39.91, 40.38)]; ambiance(38.45, 53.2, feu); N_(11, VX['n11'], 1.42); pose(gong(33, 1.), 38.5, .35); P_('b2', 1.65, 20, .12); battement(42.2, .8)
montee(43.0, .9, .8, 40, 1400); [os_(a, .5) for a in (43.2, 43.45, 43.7)]; choc(43.92, 1.8, 26); cogne(43.92, 24, 2.4); tonnerre(43.94, 1.1, 1.2); debris(43.96, 14, .5); aura_(43.1, 53.2, .15); eclairs(43.3, 44.9, 9, .16); P_('h5', 1.55); souffle(45.0, .4, .2); goutte(46.95, .1)
P_('b3', 1.6, 20, .12); montee(47.5, .7, .7, 50, 1500); fouet(48.05, 1.6, .4)
[(pose(br(.02, 1500, 9000), a, .9), frappe(a, 80 - 6 * (k % 3), .9), pose(np.sin(2 * np.pi * (700 + 160 * (k % 3)) * u(.12)) * np.exp(-u(.12) * 34), a, .22)) for k, a in enumerate(np.arange(48.29, 49.62, .15625))]
fouet(49.70, 1.4, .3); choc(49.92, 1.6, 30); debris(49.94, 14, .5); fouet(50.30, 1.6, .25); choc(50.45, 1.7, 42); os_(50.47, .8); fouet(50.6, 1.2, .4); clameur(50.6, .8, .3)
# --- DOUBLE SIX
montee(51.05, .85, .5, 60, 1300); cogne(51.95, 34, 2.0); eclairs(51.9, 53.1, 9, .14); P_('h6', 1.75, 20, .10); cogne(52.12, 40, 1.0); cogne(52.58, 34, 1.3); pose(gong(57, .9), 52.6, .3); tac(51.2, .5)
montee(53.2, 1.26, .9, 2600, 60); battement(53.35, .8); battement(53.95, 1.0); fouet(54.2, 2., .4)
pose(br(.05, 900, 12000) * np.exp(-u(.05) * 40), 54.64, 3.0); choc(54.64, 2.0, 26); pose(boum(24, 1.4, 2.6), 54.64, 2.2); pose(gong(38, .9), 54.65, .5); tonnerre(54.67, 1.2, 1.4); debris(54.7, 20, .6)
[(pose(br(.03, 1500, 10000), 54.64 + x, 1.1 * q), pose(boum(62 - 6 * k, .35, 9), 54.64 + x, 1.3 * q)) for k, (x, q) in enumerate(((.18, 1.2), (.32, .9)))]; N_(12, VX['n12'], 1.42); clameur(55.9, 2.2, .4); [tch(a, .35) for a in (56.2, 56.85, 57.5, 58.1)]
# --- LA PARTIE
P_('b4', 1.55, 18); tac(58.62, .5); [tac(a, .35) for a in (62.2, 63.95, 64.9)]; P_('h7', 1.50, 18); cogne(60.52, 60, 1.2); tac(60.52, 1.1); [os_(60.55 + .03 * k, .08) for k in range(3)]; N_(13, VX['n13'], 1.36)
def bele(a, g=.22): x = u(.62); f = 420 * (1 + .05 * np.sign(np.sin(2 * np.pi * 9 * x))) * (1 - .12 * x / .62); w_ = 2 * np.pi * np.cumsum(f) / R; pose((np.sin(w_) + .6 * np.sin(2 * w_) + .45 * np.sin(3 * w_) + .3 * np.sin(5 * w_)) * np.minimum(1, x / .04) * (1 - x / .62) ** .4 * (.75 + .25 * np.sin(2 * np.pi * 9 * x)), a, g)
bele(64.0); bele(65.15, .16)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
