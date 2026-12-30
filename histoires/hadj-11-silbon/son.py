# Son de l'hadj 11 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
from montage import VX
def demon(k):      # voix du jnoun : bien articulée devant, jumelles graves derrière ; énorme quand il est géant ; naturelle et piteuse au matin
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k in ('s2', 's3', 's5'); a, b, c = h(.80 if G else .90, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.55 if G else .62, ',lowpass=f=700'), h(.42 if G else .47, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = 1.5 if G else 1; o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.38, e=14, r=0): s = demon(k) if k[0] in 's' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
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

def sonnerie(a, d=.8, g=.12): x = u(d); pose((np.sin(2 * np.pi * 1960 * x) + .6 * np.sin(2 * np.pi * 2530 * x)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 24 * x))) * np.minimum(1, x / .01) * np.minimum(1, (d - x) / .08), a, g)      # sonnerie du lycée
def papier_(a, d=.35, g=.3): x = u(d); pose(br(d, 2200, 10000)[:len(x)] * (.4 + .6 * np.abs(np.sin(2 * np.pi * 9 * x + 3 * np.sin(17 * x)))) * np.sin(np.pi * x / d) ** .6, a, g)
def craie(a, d=.5, g=.2): [pose(br(.05, 1800, 6500) * np.exp(-u(.05) * 45), a + x, g * (.5 + .5 * rng_.random())) for x in np.arange(0, d, .085)]
def pas_(a, b, e=.5, g=.5, f=90): [(toc(x, g * .5), cogne(x, f, g * .7)) for x in np.arange(a, b, e)]
def coeur(a, n=3, e=.45): [battement(a + e * k, .8 + .06 * k) for k in range(n)]
def vlan(a, g=1.): [pose(br(.05, 700, 9000) * np.exp(-u(.05) * 70), a + e_, 2.4 * g * w_) for e_, w_ in ((0, 1.), (.012, .8), (.03, .4))]; pose(boum(70, .5, 9), a, 1.4 * g)      # la claque
def siffle(a, g, pas=.23, notes=(72, 74, 76, 77, 79, 81, 83), loin=0., tenue=.7):
    d = pas * (len(notes) - 1) + tenue; x = u(d); f = np.empty(len(x)); k = np.minimum((x / pas).astype(int), len(notes) - 1); cibles = np.array(notes)[k].astype(float); q = int(.045 * R); f = np.convolve(np.pad(cibles, (q, 0), mode='edge'), np.ones(q) / q)[q:q + len(x)]; f -= 1.4 * np.maximum(0, x - (d - .35)) / .35
    f = 440 * 2 ** ((f + .14 * np.sin(2 * np.pi * 5.6 * x) - 69 + 12) / 12); e = np.minimum(1, x / .05) * np.minimum(1, (d - x) / .25) * (.72 + .28 * np.minimum(1, (x % pas) / .05)); s = np.sin(2 * np.pi * np.cumsum(f) / R) * e; s += .22 * br(d, 1500, 5000)[:len(x)] / 1. * e * .5
    s = bp(s, 200, 9000 * (1 - loin) + 1500 * loin); pose(rev(s, 2.2, .25 + .55 * loin), a, g)
def bele(a, g=.25, f=520, d=.6): x = u(d); w = 2 * np.pi * np.cumsum(f * (1 - .18 * x / d) * (1 + .055 * np.sin(2 * np.pi * 11 * x))) / R; s = sum(np.sin(w * k) / k * (1.6 if 2 <= k <= 4 else .7) for k in range(1, 9)) * (.62 + .38 * np.sin(2 * np.pi * 11 * x)); pose(s * .4 * np.minimum(1, x / .03) * np.minimum(1, (d - x) / .12), a, g)      # bêê
def troupeau(a, b, g=.5, n=26):      # sabots
    for t_ in np.arange(a, b, 1 / n): m = g * (.4 + .6 * rng_.random()) * min(1, .15 + (t_ - a) / max(.1, b - a) * 1.2); toc(t_, .35 * m); cogne(t_, 70 + 40 * rng_.random(), .5 * m)
def frotte(a, b, g=.10): [pose(br(.12, 1500, 6000) * np.sin(np.pi * u(.12) / .12), t_, g * (.6 + .4 * rng_.random())) for t_ in np.arange(a, b, .24)]
for c in (2.05, 3.88, 6.42, 8.17, 9.9, 13.25, 16.15, 20.22, 21.85, 26.08, 28.2, 32.1, 36.0, 38.52, 43.65, 46.5, 51.65, 55.4, 57.4, 58.95): fouet(c, .24)
# --- IL SIFFLE LA NUIT
cogne(.03, 34, 1.4); siffle(.0, .30, .19, loin=.15, tenue=1.0); siffle(2.05, .34, .16, loin=.1, tenue=.7); ragots(0, 9.8, lambda d: vent(d), .25); P_('n1', 1.52, 24)
fouet(3.90, 1.2, .35); choc(3.93, .9, 50); P_('h1', 1.62, 18)
aura_(6.42, 8.1, .18); P_('s1', 2.0, 22, .10); choc(7.02, 1.9, 30); tonnerre(7.04, .8, 1.0)
P_('h2', 1.62, 18); pouet(9.6, .10, 420)
# --- LOIN, C'EST QU'IL EST DERRIÈRE TOI
siffle(9.92, .20, .14, loin=.7, tenue=.6); coeur(10.0, 4, .42); choc(10.53, 1.0, 40); choc(11.11, 1.2, 38); P_('n2', 1.52, 22); fouet(11.62, 1.5, .4); choc(11.72, 2.0, 28); griffe(11.75, .5, .3); pschit(12.35, .3, .12)
P_('h3', 1.62, 18); [toc(13.5 + .26 * k, .2) for k in range(8)]; foule_(15.3, 16.15, .10)
aura_(16.15, 18.1, .20); P_('s2', 2.0, 22, .08); cogne(17.0, 36, 1.5); foule_(16.2, 18.1, .08)
# --- TOUT LE QUARTIER
[pose(br(.10, 200, 1600) * np.exp(-u(.10) * 30), 18.25 + .085 * k, .5) for k in range(20)]; foule_(18.2, 20.2, .30); choc(18.24, 1.3, 40); P_('n3', 1.54, 22)
foule_(20.2, 21.8, .22); P_('s3', 1.95, 20); [toc(20.3 + .07 * k, .22) for k in range(18)]
P_('h4', 1.62, 18); foule_(21.9, 23.85, .10); pschit(22.95, .3, .12); ding(22.0, .35)
# --- LE SAC
os_(24.0, .5); os_(24.2, .4); P_('n4', 1.52, 22); choc(24.95, 1.6, 34); [os_(25.0 + .06 * k, .35) for k in range(9)]; pose(gong(33, .8), 24.95, .3)
choc(26.12, 1.2, 46); elastique(26.12, .22, .12); P_('h5', 1.64, 18); P_('s4', 1.95, 20); pouet(29.5, .10, 300)
aura_(29.8, 32.0, .22); P_('h6', 1.64, 18); fouet(29.8, 1.2, .3); toc(31.9, .4)
# --- LE SIFFLET QUI CASSE TOUT
souffle(32.1, .4, .4); siffle(32.44, .85, .05, (79, 86, 91), tenue=1.0); choc(32.48, 1.7, 30); montee(32.12, .34, .5, 80, 2400)
[verre_(33.4 + .09 * k, 6, .32) for k in range(11)]; [pose(br(.35, 2500, 12000) * np.exp(-u(.35) * 12), 33.38 + .16 * k, .30) for k in range(6)]; debris(33.4, 14, .4); alarme(33.9, 35.9, .05); P_('n5', 1.56, 24); ding(35.75, .3)
pschit(36.4, .3, .10); P_('h7', 1.62, 18); fouet(37.15, 1.1, .3); os_(37.25, .4)
coeur(38.55, 4, .42); P_('n6', 1.54, 22); montee(38.9, 1.45, .28, 60, 1800)
# --- SIFFLET DU BERGER
choc(40.42, 1.9, 30); aura_(40.4, 42.45, .28); eclairs(40.5, 42.4, 10, .13); P_('h8', 1.95, 24, .06); montee(41.3, 1.1, .5, 60, 3000)
siffle(42.47, 1.0, .10, (79, 91, 86, 93), tenue=.75); choc(42.47, 2.2, 26); tonnerre(42.5, .8, 1.0); pose(boum(22, 1.2, 2.6), 42.47, 1.6)
# --- LES MOUTONS
troupeau(43.7, 48.0, 1.0, 30); [cogne(43.9 + .21 * k, 40, .35 + .05 * k) for k in range(19)]; P_('n7', 1.62, 24)
[bele(44.3 + .37 * k + .1 * rng_.random(), .10 + .008 * k, 400 + 260 * rng_.random(), .45 + .25 * rng_.random()) for k in range(9)]
[toc(46.5 + .085 * k, .3) for k in range(15)]; P_('s5', 2.05, 24)
vlan(47.86, 1.3); choc(47.86, 2.4, 28); pose(boum(20, 1.6, 2.2), 47.86, 2.2); os_(47.88, .9); [bele(47.95 + .16 * k, .22, 420 + 90 * k, .5) for k in range(4)]; [cogne(48.0 + .11 * k, 52, 1.0) for k in range(9)]; fouet(48.43, 1.3, .3); choc(48.5, 1.5, 36)
pschit(49.12, .5, .2); P_('n8', 1.52, 22); bele(49.9, .22, 470, .5); bele(51.1, .18, 610, .5); [os_(49.2 + .1 * k, .25) for k in range(4)]
P_('h9', 1.64, 18); toc(51.75, .7); bele(52.9, .08, 520, .4)
# --- LE LENDEMAIN
P_('n9', 1.50, 20); ding(53.55, .35); ding(53.72, .25); [os_(54.3 + .16 * k, .16) for k in range(3)]; pschit(54.6, .3, .10); frotte(55.4, 58.9, .16); [bulle(55.5 + .19 * k, .08) for k in range(17)]; choc(55.5, .8, 60); pouet(57.0, .13, 300)
P_('h10', 1.62, 18); toc(58.1, .6)
siffle(59.12, .16, .11, (76, 79, 83, 81, 79), loin=.05, tenue=.3); frotte(58.95, 59.9, .10); P_('n10', 1.52, 20); pneu(59.96, .25, .12); [bele(60.08 + .05 * k, .20, 430 + 70 * k, .55) for k in range(3)]
battement(61.4, .9); P_('h11', 1.70, 20); fouet(61.55, 1.2, .3); choc(61.62, 1.0, 46); battement(62.4, .9); choc(63.95, 1.1, 40)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
