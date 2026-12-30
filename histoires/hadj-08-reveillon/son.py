# Son de l'hadj 08 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
from montage import VX
def demon(k):      # voix du jnoun : bien articulée devant, jumelles graves derrière ; énorme quand il est géant ; naturelle et piteuse au matin
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    if k == 'j3': return voix(k)
    G = k in ('j4', 'j5'); a, b, c = h(.80 if G else .90, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.55 if G else .62, ',lowpass=f=700'), h(.42 if G else .47, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = 1.5 if G else 1; o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.38, e=14, r=0): s = demon(k) if k[0] == 'j' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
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
for c in (2.3, 4.95, 14.75, 16.7, 19.0, 20.2, 21.25, 22.1, 23.55, 31.6, 34.95, 35.8, 37.5, 38.45, 42.45, 44.2, 52.4, 53.85, 55.7): fouet(c, .26)
AVE = [74, 75, 78, 74, 70, 69, 66, 69, 74, 75, 78, 81]
# --- LA VOIX DANS LE NOIR
cogne(.03, 34, 1.5); pose(gong(38, .9), .03, .30); ragots(0, 13.3, lambda d: vent(d), .55); grince(.12, .8, .10); os_(.55, .5); P_('n1', 1.46, 24); battement(1.2, .7); battement(2.0, .8); montee(1.4, .95, .4, 60, 900); choc(2.42, .9, 38); griffe(2.44, .4, .18)
souffle(3.62, 1.25, .30); battement(3.65, .9); P_('j1', 1.9, 20, .06); pose(br(.03, 1500, 9000), 5.0, .5); P_('h1', 1.55, 18); fouet(5.02, .7, .3); elastique(5.12, .22, .16)
P_('n2', 1.46, 20); grince(7.3, .9, .07, 180); eclairs(7.9, 8.45, 6, .12); cogne(8.45, 28, 2.0); aura_(8.4, 9.6, .15); pose(gong(33, 1.), 8.46, .3)
# --- LA LEGENDE
P_('n3', 1.40, 18); galop(9.55, 10.85); foule_(9.5, 10.9, .10); [cogne(10.95 + .26 * k, 46, .9) for k in range(5)]; grince(10.95, .5, .07); battement(12.2, .9); battement(12.8, 1.); montee(12.4, 1.0, .5, 60, 1600)
# --- SURPRISE
choc(13.46, 1.2, 44); pose(br(.05, 700, 12000), 13.46, 1.2); [langue(13.5 + .13 * k, .45, .12) for k in range(3)]; [pschit(13.5 + .09 * k, .25, .16) for k in range(4)]; P_('j2', 1.75, 22); foule_(13.5, 14.8, .22); verre_(13.6, 6, .2); P_('h2', 1.55, 18); fouet(14.9, .8, .25); cogne(15.0, 70, .6)
[(choc(a, .9, 42), debris(a + .02, 6, .3)) for a in (16.82, 17.0, 17.2)]; P_('n4', 1.44, 20)
# --- LA FETE
foule_(16.8, 25.2, .10); P_('n5', 1.42, 18); [langue(a, .4, .10) for a in (18.3, 19.4, 20.9, 23.2)]; [pschit(a, .25, .10) for a in (18.05, 19.1)]; grince(20.25, .3, .08, 260); [cogne(21.27 + .19 * k, 62, .8) for k in range(5)]; P_('h3', 1.55, 18); fouet(22.15, .9, .28)
P_('n6', 1.40, 20); ding(24.0, .5); x_ = u(.5); pose(br(.5, 500, 2600)[:len(x_)] * (.5 + .5 * np.sin(2 * np.pi * 13 * x_)) * np.sin(np.pi * x_ / .5), 24.75, .35)      # slurp
# --- QUI A BU MON THE
x_ = u(.55); pose(np.sin(2 * np.pi * np.cumsum(1100 * np.exp(-x_ * 6) + 40) / R) * np.exp(-x_ * 3), 25.24, .55); cogne(25.32, 28, 2.0); battement(25.9, .9); battement(26.6, 1.); battement(27.2, 1.1); aura_(26.0, 27.95, .16); montee(26.3, 1.55, .35, 40, 700); P_('h4', 1.70, 24); P_('j3', 1.55, 18); [fouet(27.98 + .06 * k, .8, .14) for k in range(4)]
# --- LE ROI
montee(28.85, .46, .55, 30, 500); choc(29.33, 1.9, 28); tonnerre(29.34, 1.2, 1.4); debris(29.36, 16, .7); pose(gong(33, 1.), 29.35, .5); aura_(29.4, 36.7, .13); P_('n4b', 1.46, 20); P_('j4', 1.95, 22, .12); cogne(31.7, 34, 1.2); pose(gong(29, .9), 33.0, .3); P_('n7', 1.46, 20)
fouet(34.42, 1.6, .45); fouet(34.50, 1.0, .3); montee(34.95, .22, .3); pose(br(.05, 900, 12000) * np.exp(-u(.05) * 40), 35.19, 2.0); choc(35.20, 1.8, 34); eclairs(35.2, 35.6, 4, .22); debris(35.25, 8, .4); fouet(35.85, 1.3, .35); choc(36.00, 1.8, 32); os_(36.02, .8); tonnerre(36.0, .8, 1.0)
# --- LE COMPTE A REBOURS
P_('j5', 1.9, 22, .10); [tic(36.65 + .40 * k, .9) for k in range(10)]; [cogne(36.70 + .43 * k, 40, 1.0) for k in range(4)]; montee(37.5, 1.0, .35, 60, 900); aura_(37.5, 40.5, .15); P_('h5', 1.75, 18, .05); eclairs(38.9, 40.4, 8, .14); montee(39.4, 1.15, .5, 60, 2400); fouet(40.36, 1.4, .4)
# --- LE TEMPS S'ARRETE
choc(40.50, 2.0, 28); cloche(40.52, .55); pose(boum(24, 1.6, 2.5), 40.52, 2.); x_ = u(1.0); pose(np.sin(2 * np.pi * np.cumsum(1300 * np.exp(-x_ * 4) + 35) / R) * np.exp(-x_ * 2), 40.6, .5); P_('n8', 1.44, 20); P_('n8b', 1.42, 20); [tch(42.62 + .42 * k, .5) for k in range(4)]; [tic(43.0 + 1.0 * k, .16) for k in range(5)]; ding(44.78, .7); P_('h8', 1.55, 18); pose(br(.25, 500, 2200)[:len(u(.25))] * np.sin(np.pi * u(.25) / .25), 45.95, .22)
# --- BONNE ANNEE !
P_('h6', 1.75, 20, .04); aura_(46.9, 48.4, .16); montee(47.3, 1.0, .5, 60, 2200); eclairs(47.0, 48.3, 6, .14); fouet(48.16, 1.6, .5)
pose(br(.06, 900, 12000) * np.exp(-u(.06) * 36), 48.38, 2.6); choc(48.40, 2.0, 28); pose(boum(25, 1.3, 3), 48.40, 2.); tonnerre(48.42, 1.2, 1.5); choc(49.10, 1.2, 40); foule_(48.5, 49.9, .16); choc(50.02, 1.8, 30); debris(50.05, 16, .7); [sirene(50.08 + .09 * k, 1.0, 520 + 130 * k, .10) for k in range(5)]
# --- LE FEU D'ARTIFICE
for k, a in enumerate((51.12, 51.31, 51.50, 51.69, 51.88, 52.55, 52.9, 53.3, 53.98, 54.45, 54.9, 55.3)): feu(a, (1.0 if k in (0, 5, 8) else .62)); k % 2 and sirene(a - .45, .42, 700, .05)
P_('n9', 1.50, 20); P_('n10', 1.46, 18); bravo(53.9, 56.6, .30); foule_(53.9, 55.9, .12); [langue(a, .4, .06) for a in (54.2, 55.1)]
[feu(a, .16) for a in (56.0, 56.6, 57.1, 57.6, 58.2)]; P_('h7', 1.60, 20); debris(56.5, 3, .12)
youyou(18.6, 1.2, 1050, .10); youyou(53.95, 1.5, 1050, .16); youyou(54.5, 1.3, 1210, .13)
# --- LA BOUCLE
ragots(57.9, 63.2, lambda d: vent(d), .5); P_('n11', 1.44, 20); boite(58.2, AVE[:4], .03, .34); grince(60.3, .8, .06); battement(60.6, .8); battement(61.3, .9); souffle(61.5, 1.3, .30); P_('j6', 2.0, 22, .06); cogne(62.95, 30, 1.6)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
