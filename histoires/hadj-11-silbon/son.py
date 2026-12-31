# Son de l'hadj 11 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
from montage import VX
def demon(k):      # voix du jnoun : bien articulée devant, jumelles graves derrière ; énorme quand il est géant ; plus petite quand il s'excuse
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k in ('s1', 's3'); a, b, c = h(.80 if G else .90, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.55 if G else .62, ',lowpass=f=700'), h(.42 if G else .47, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = 1.5 if G else 1; o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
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
for c in (2.42, 5.52, 7.55, 10.68, 14.4, 18.12, 21.7, 29.85, 34.25, 36.75, 40.8, 41.8, 43.4, 45.85, 51.65, 54.85, 57.55, 59.9): fouet(c, .24)
# --- DANS L'OREILLE DU HADJ
cogne(.03, 34, 1.4); siffle(.0, .34, .19, loin=.05, tenue=1.0); ragots(0, 5.5, lambda d: vent(d), .20); P_('n1', 1.52, 24); siffle(2.0, .26, .15, loin=.05, tenue=.9); fouet(2.44, 1.1, .3); choc(2.46, .9, 50); P_('h1', 1.62, 18)
# --- LA LÉGENDE
choc(5.52, 1.3, 38); siffle(5.5, .20, .22, loin=.6, tenue=.6); [cogne(5.75 + .52 * k, 60, .8) for k in range(4)]; coeur(6.6, 2, .42); P_('n2', 1.52, 22); fouet(7.58, 1.5, .4); choc(7.72, 2.0, 28); griffe(7.76, .5, .3); pschit(8.3, .3, .12)
aura_(8.65, 10.65, .22); P_('s1', 2.0, 22, .08); choc(9.62, 1.9, 30); tonnerre(9.64, .7, 1.0)
P_('h2', 1.62, 18); fouet(10.74, 1.1, .3); pouet(11.95, .12, 380); [pose(br(.10, 200, 1300) * np.exp(-u(.10) * 34), 12.4 + .33 * k, .5) for k in range(3)]
P_('s2', 1.9, 20); pouet(13.2, .09, 300); choc(14.42, .8, 56); P_('n3', 1.54, 22); [toc(14.7 + .26 * k, .18) for k in range(5)]
P_('s4', 1.95, 20); aura_(16.75, 18.1, .20); choc(16.78, 1.3, 36)
# --- LA TÉLÉ
souffle(18.12, .45, .5); fouet(18.38, 1.6, .4); choc(18.64, 2.4, 30); verre_(18.65, 14, .5); debris(18.66, 14, .5); eclairs(18.68, 19.4, 7, .16); elastique(18.42, .2, .12)
eclairs(19.5, 21.6, 6, .06); P_('h3', 1.66, 18); fouet(19.42, 1.1, .3); pose(br(1.8, 3000, 9000) * .5, 19.4, .035)
P_('n4', 1.52, 22); aura_(22.35, 23.92, .28); choc(22.36, 1.7, 32); montee(22.6, 1.3, .3, 60, 2200)
# --- LA CANNE
fouet(24.0, 1.7, .3); impact_(24.16, 1.4); choc(24.16, 1.7, 42); os_(24.18, .6); souffle(24.22, .35, .4)
for a_, g_ in ((24.88, 1.0), (25.14, 1.0), (25.46, 1.5)): fouet(a_ - .11, 1.3, .2); toc(a_, .9); vlan(a_, .5 * g_); choc(a_, 1.1 * g_, 46); os_(a_ + .02, .4 * g_)
fouet(25.86, 1.9, .3); vlan(26.06, 1.0); choc(26.06, 2.2, 30); chute(26.08, .2, .12, 900, 400)
choc(26.26, 2.5, 26); debris(26.27, 26, .9); pose(boum(24, 1.2, 2.6), 26.26, 1.6)
# --- PAR LA FAÇADE
debris(26.62, 18, .6); choc(26.62, 1.4, 34); P_('n5', 1.54, 22); chute(26.72, .92, .16, 1400, 260); choc(27.65, 2.4, 26); pose(boum(22, 1.2, 2.6), 27.65, 1.8); debris(27.68, 20, .7); os_(28.3, .4); os_(28.75, .3); pschit(28.9, .4, .12)
pas_(30.05, 34.0, .56, .42); [toc(30.2 + 1.12 * k, .55) for k in range(4)]; P_('n6', 1.54, 22); P_('h7', 1.66, 18)
aura_(34.3, 36.75, .28); choc(34.3, 1.7, 30); montee(34.35, 1.1, .35, 50, 1400); [cogne(34.4 + .17 * k, 40, .5 + .05 * k) for k in range(8)]; P_('s3', 2.05, 22, .06); tonnerre(35.4, .7, 1.0)
# --- MODE HADJMITE
montee(36.8, 1.35, .35, 60, 2600); P_('h9', 1.72, 20); choc(38.15, 2.1, 28); aura_(38.15, 47.8, .20); pose(gong(40, .9), 38.15, .3); tonnerre(38.2, .6, 1.0)
choc(38.98, 1.8, 30); [fouet(39.0 + .07 * k, .9, .3) for k in range(9)]; P_('n11', 1.60, 24)
# --- LA BASTON
fouet(40.85, 1.6, .3); vlan(41.10, .9); choc(41.10, 2.2, 30); os_(41.12, .6)
for a_, g_ in ((41.92, 1.0), (42.18, 1.0), (42.46, .9), (42.60, .9), (42.74, 1.0), (43.0, 1.6)): fouet(a_ - .10, 1.2, .2); impact_(a_, .7 * g_); choc(a_, 1.2 * g_, 44); toc(a_, .7)
fouet(43.5, 1.8, .3); choc(43.72, 1.7, 36); pose(gong(70, .5), 43.72, .25); [bulle(43.95 + .1 * k, .10) for k in range(4)]
elastique(44.5, .3, .18); fouet(44.82, 1.8, .3); choc(45.02, 2.6, 24); pose(boum(20, 1.4, 2.2), 45.02, 2.0); debris(45.04, 24, .8)
# --- SUITE DE LA BASTON (temps de la vidéo)
BRUT = 1
fouet(45.86, 1.6, .3); debris(45.88, 18, .8); choc(45.9, 2.0, 28); aura_(46.0, 46.8, .30); tonnerre(46.1, .8, 1.0); langue(46.15, .5, .10); pose(boum(24, 1.2, 2.6), 46.05, 1.6)
[souffle(47.05 + .1 * k, .35, .30) for k in range(5)]; fouet(47.05, 1.7, .5); fouet(47.55, 1.5, .3); P_('n14', 1.56, 22); [toc(47.1 + .07 * k, .14) for k in range(9)]; fouet(48.0, 1.8, .35); elastique(47.95, .2, .12); choc(48.14, .9, 60); ding(48.55, .35)
fouet(48.95, 1.8, .25); vlan(49.09, 1.0); choc(49.09, 1.9, 40); os_(49.1, .7); souffle(49.15, .45, .5)
chute(49.62, .38, .18, 1500, 420); fouet(49.85, 1.9, .25); vlan(50.02, 1.2); choc(50.02, 2.7, 24); pose(boum(20, 1.4, 2.2), 50.02, 2.0); debris(50.04, 26, .9); os_(50.06, .7)
elastique(50.52, .3, .16); P_('s5', 2.0, 22); [fouet(a, 1.2 + .12 * i, .30 - .02 * i) for i, a in enumerate((50.95, 51.4, 51.72, 51.98, 52.2, 52.38))]; montee(50.9, 1.55, .30, 80, 1800)
chute(52.5, .3, .22, 1300, 500); vlan(52.8, 1.2); choc(52.8, 2.7, 26); verre_(52.81, 18, .55); debris(52.83, 22, .8); pose(boum(22, 1.2, 2.4), 52.8, 1.9); P_('n13', 1.56, 22)
for k in range(5): sirene(53.1 + .27 * k, .25, 620 if k % 2 else 840, .075)
fouet(54.47, 1.4, .3); [cogne(54.5 + .13 * k, 46, .8) for k in range(6)]; aura_(54.45, 55.25, .30); tonnerre(54.6, .5, .7)
BRUT = 0
# --- HADJ SENGANE
montee(45.9, 1.95, .50, 70, 3200); rayon(45.9, 47.8, .16); eclairs(46.0, 47.8, 10, .12); P_('h10', 1.95, 24, .06)
vlan(47.95, 1.1); choc(47.95, 2.6, 24); pose(boum(20, 1.6, 2.2), 47.95, 2.2); tonnerre(48.0, .9, 1.0); [choc(48.04 + .09 * k, .8, 50) for k in range(3)]; choc(48.45, 1.6, 34)
chute(49.17, 1.0, .20, 500, 1900); souffle(49.15, .6, .5); choc(49.17, 1.6, 32); ding(50.22, .6); ding(50.27, .45); P_('n7', 1.54, 22)
# --- LA COCOTTE-MINUTE
[pose(br(.09, 2500, 9000) * np.sin(np.pi * u(.09) / .09), 51.7 + .16 * k, .16) for k in range(8)]; [bulle(51.75 + .15 * k, .10) for k in range(38)]; siffle(51.9, .14, .14, (72, 74, 76, 77, 79), loin=.1, tenue=.3); P_('n8', 1.54, 22)
pose(br(1.9, 2500, 10000) * np.minimum(1, u(1.9) / .05), 53.0, .10); sirene(53.0, 1.9, 1500, .06); choc(53.05, .8, 60)
P_('h5', 1.66, 18); toc(55.05, .8); fouet(54.95, 1.1, .3); pschit(55.35, .6, .20); pouet(55.75, .10, 300)
# --- L'ANTENNE
foule_(57.6, 59.85, .07); bravo(58.2, 59.7, .06); P_('n9', 1.52, 20); [bulle(58.5 + .1 * k, .09) for k in range(4)]
# --- ET ÇA RECOMMENCE
siffle(59.95, .24, .13, loin=.4, tenue=.9); P_('h6', 1.70, 20); fouet(60.9, 1.3, .3); choc(61.05, 1.3, 40); siffle(61.6, .22, .12, (72, 74, 76, 77), loin=.05, tenue=.4); battement(62.2, .8)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
