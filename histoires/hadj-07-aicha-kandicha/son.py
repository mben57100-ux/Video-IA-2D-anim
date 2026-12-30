# Son de l'hadj 07 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
from montage import VX
def demon(k):      # voix du jnoun : bien articulée devant, jumelles graves derrière ; énorme quand il est géant ; naturelle et piteuse au matin
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    if k in ('k0', 'k1', 'k2', 'k4'): return voix(k)
    G = k == 'k3'; a, b, c = h(.80 if G else .90, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.55 if G else .62, ',lowpass=f=700'), h(.42 if G else .47, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = 1.5 if G else 1; o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def tonne(k):      # Prince et Raadj : voix nette, doublée d'un grondement grave
    b = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', 'rubberband=pitch=.5,lowpass=f=500', '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768; a = voix(k); m = min(len(a), len(b)); return np.tanh((a[:m] / (np.abs(a).max() + 1e-6) + (.35 if k[0] == 'r' else .18) * b[:m]) * 1.4)
def P_(k, g=1.38, e=14, r=0): s = demon(k) if k[0] == 'k' else tonne(k) if k[0] in 'pr' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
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
def moineaux(a, b, g=.3):      # mille moineaux : essaim de pépiements qui s'emballent, crépitement électrique et souffle qui monte
    d = b - a; n = int(d * 62)
    for k in range(n):
        q = (k + rng_.random()) / n; L = .035 + .035 * rng_.random(); x = u(L); f0 = 2600 + 3400 * rng_.random() + 900 * q; s = rng_.choice((-1, 1)); f = f0 * (1 + s * .35 * x / L + .10 * np.sin(2 * np.pi * 55 * x)); pose((np.sin(2 * np.pi * np.cumsum(f) / R) + .35 * np.sin(4 * np.pi * np.cumsum(f) / R)) * np.sin(np.pi * x / L) ** .7, a + q * d, g * (.25 + .75 * min(1, q * 3)) * (.4 + .6 * rng_.random()) * .55)
    x = u(d); gr = (rng_.random(int(d * 90) + 2) > .45)[(x * 90).astype(int)]; pose(br(d, 1800, 11000)[:len(x)] * gr * (.35 + .65 * x / d) * np.minimum(1, (d - x) / .02), a, g * .9); w = 2 * np.pi * np.cumsum(100 + 40 * x / d) / R; pose(np.sign(np.sin(w)) * .3 * gr * np.minimum(1, x / .1), a, g * .6)
for c in (1.50, 10.05, 12.0, 15.45, 17.4, 25.7, 27.0, 35.3, 36.88, 39.35, 47.35, 50.6, 52.7, 55.05, 64.55, 66.95, 68.83): fouet(c, .28)
AVE = [74, 75, 78, 74, 70, 69, 66, 69]
grenouille = lambda a, g=.07: pose(np.sin(2 * np.pi * 620 * u(.3)) * (np.sin(2 * np.pi * 38 * u(.3)) > 0) * np.sin(np.pi * u(.3) / .3), a, g)
# --- ACCROCHE
P_('n0', 1.5, 18); pose(br(.05, 900, 12000) * np.exp(-u(.05) * 40), -1.79, 1.6); choc(-1.78, 1.4, 34); tonnerre(-1.7, .8); eclairs(-1.75, -.9, 9, .13); aura_(-1.78, -.05, .13); pose(gong(57, .9), -1.25, .35); moineaux(-.82, -.02, .5); montee(-.8, .78, .4, 90, 2600)
P_('n1', 1.50, 24); cogne(.02, 40, 1.2); pose(gong(33, 1.), .03, .3); ambiance(-1.8, 26.8, lambda d: vent(d) * .5); coule(-1.8, 25.6, .035); [grenouille(a) for a in (.5, 7.0, 10.6, 13.2, 21.4, 23.0)]
os_(1.04, .9); os_(1.12, .8); os_(1.20, .7); pose(gong(45, .8), 1.05, .35); battement(1.75, .8); [cogne(a, 46, 1.3) for a in (2.32, 2.56, 2.80)]; montee(2.25, .74, .45, 60, 1500); P_('k0', 2.1, 6); choc(5.37, 1.5, 34); griffe(5.38, .6, .35); eclairs(5.36, 6.2, 5, .10)
P_('h1', 1.55); P_('n2', 1.42, 18); cogne(8.02, 32, 1.5); pose(gong(45, 1.), 8.04, .3); souffle(8.0, .7, .2); P_('n3', 1.40, 18); cogne(13.1, 34, 1.); goutte(12.4, .25)
P_('k2', 1.7, 22, .3); os_(14.72, .8); os_(14.86, .7); os_(15.0, .7); montee(14.8, .62, .45, 60, 1600)
plouf(15.47, .8); P_('n4', 1.42, 20); battement(17.5, .9); battement(18.05, 1.0); goutte(17.8, .3); P_('h2', 1.6); os_(18.95, .4); montee(18.95, .52, .4, 60, 1400)
choc(19.62, 1.7, 32); pose(demon('k0')[:int(.62 * R)] * 1.0, 19.56, 1.5); griffe(19.6, .6, .4); cogne(19.62, 28, 1.8)
P_('h3', 1.55, 20); tch(21.38, .5); boite(22.35, AVE[:3], .05); os_(22.55, .3)
# --- LA MACHOIRE, LA VAGUE
[os_(23.2 + .16 * k, .7) for k in range(8)]; grince(23.2, 1.4, .10, 160); montee(23.1, 1.6, .4, 40, 500); P_('n5', 1.45, 20); aura_(24.2, 28.0, .12); cogne(25.72, 34, 1.4); P_('k3', 1.85, 22, .2); coule(26.8, 29.4, .30, 80, 2500); montee(26.8, 1.5, .5, 30, 300); tonnerre(27.1, .9);
# --- LA GIFLE : le bras s'arme, fend l'air, claque sur le flanc (chair, côtes, tissu), le corps vole et s'écrase
GI = 110; grince(GI + .10, .55, .16, 150); [os_(GI + a, .55) for a in (.18, .30, .42)]; tch(GI + .45, .35); souffle(GI + .62, .36, .5); fouet(GI + .72, 2.0, .36)
CT = GI + 1.075; pose(br(.012, 1200, 9000), CT, 2.6); choc(CT, 2.1, 38); pose(br(.09, 250, 1600) * np.exp(-u(.09) * 30), CT, 2.0); pose(boum(42, .5, 7), CT, 1.8); [os_(CT + a, .8) for a in (.03, .09, .15)]; pose(gong(33, .8), CT + .02, .22)
fouet(GI + 1.45, 1.5, .5); [fouet(GI + a, .5, .16) for a in (1.62, 1.80)]
EA = GI + 2.01; pose(br(.05, 500, 7000) * np.exp(-u(.05) * 30), EA, 2.0); plouf(EA, 2.3); choc(EA, 1.3, 36); plouf(EA + .22, .9); coule(EA + .05, GI + 2.62, .5)
# --- SOUS L'EAU
ambiance(29.2, 45.1, lambda d: br(d, 40, 260)[:int(d * R)] * .30); [pose(np.sin(2 * np.pi * np.cumsum((260 + 500 * rng_.random()) * (1 + 1.6 * u(.09) / .09)) / R) * np.sin(np.pi * u(.09) / .09) ** 2, a, .16) for a in np.arange(29.3, 33.0, .10)]; P_('n6', 1.48, 18); battement(29.4, 1.); battement(30.2, 1.); P_('h4', 1.6); montee(31.0, .85, .4, 40, 700)
P_('h8', 1.8, 14); montee(32.0, .66, .4, 80, 1800); choc(32.69, 1.9, 34); pose(gong(45, 1.2), 32.70, .5); eclairs(32.7, 33.4, 8, .14); tonnerre(33.18, 1.1, 1.6)
# --- LE PRINCE
P_('p1', 1.65, 14); eclairs(33.3, 35.2, 8, .09); aura_(33.2, 35.3, .10); P_('h9', 1.5, 20); tch(35.95, .4); P_('p2', 1.62, 12); eclairs(38.3, 39.2, 4, .10); pose(demon('k0')[:int(.95 * R)], 39.38, 1.0); choc(39.45, .9, 34); P_('p3', 1.6, 22); boite(41.2, AVE[:2], .05)
# --- LA FUSION
souffle(41.6, .6, .2); choc(42.14, 1.6, 40); pose(br(.05, 900, 12000) * np.exp(-u(.05) * 40), 42.14, 1.8); eclairs(42.14, 45.1, 30, .15); ambiance(42.2, 45.1, lambda d: np.sign(np.sin(2 * np.pi * 100 * u(d)[:int(d * R)])) * .05 + br(d, 2500, 9000)[:int(d * R)] * .08); montee(42.3, 2.8, .7, 50, 2600); [cogne(a, 40, .9) for a in (42.6, 43.0, 43.35, 43.65, 43.9, 44.1, 44.28, 44.44, 44.58, 44.7, 44.8)]; aura_(42.6, 45.1, .16)
# --- LA RÉVÉLATION : l'aura gronde, un impact par plan, les deux yeux s'allument
RV = 100; choc(RV + .02, 1.5, 28); pose(boum(25, 1.6, 3), RV + .02, 1.6); plouf(RV + .06, 1.2); aura_(RV, RV + 2.2, .10); tonnerre(RV + .1, .9, 1.8); ambiance(RV, RV + 2.0, lambda d: br(d, 30, 200)[:int(d * R)] * .22); eclairs(RV + .3, RV + 6.6, 24, .05); cogne(RV + 1.15, 36, 1.)
fouet(RV + 2.05, .8, .24); choc(RV + 2.38, 1.3, 34); plouf(RV + 2.40, .8); pose(gong(45, .9), RV + 2.38, .25); fouet(RV + 3.25, .8, .24); montee(RV + 3.3, 1.1, .22, 90, 1200); fouet(RV + 4.45, .9, .28); cogne(RV + 4.52, 34, 1.2)
[(pose(gong(m, .9), RV + a, .45), cogne(RV + a, 38, 1.5), glisse(RV + a + .02, .22), eclairs(RV + a, RV + a + .25, 5, .12)) for a, m in ((5.76, 57), (6.26, 62))]; battement(RV + 5.62, .9); montee(RV + 5.9, .95, .6, 80, 3200)
# --- RAADJ
pose(br(.06, 900, 12000) * np.exp(-u(.06) * 36), 45.15, 2.4); choc(45.16, 1.9, 28); pose(boum(25, 1.3, 3), 45.16, 2.); plouf(45.2, 1.4); tonnerre(45.2, 1.3, 1.9); aura_(45.2, 50.6, .11); P_('r1', 1.9, 10, .12); eclairs(45.6, 48.3, 8, .08)
P_('n10', 1.45, 18); pose(gong(57, .9), 48.37, .4); cogne(48.37, 40, 1.4); glisse(48.4, .2); pose(gong(62, .9), 49.88, .4); cogne(49.88, 36, 1.4); glisse(49.91, .2)
# --- LA BASTON
P_('n11', 1.45, 18); [(fouet(50.74 + k / 3, 1.1, .24), plouf(50.80 + k / 3, .5)) for k in range(6)]; [ding(a, .15) for a in (51.2, 52.1)]
aura_(52.7, 55.0, .14); P_('r2', 1.95, 10, .1); montee(52.9, .85, .45, 90, 1900); fouet(53.76, 1.6, .35); pose(br(.6, 2000, 9000) * np.exp(-u(.6) * 6), 53.76, .7); choc(54.34, 1.9, 34); plouf(54.36, 1.6); tonnerre(54.36, 1.0)
pose(gong(38, 1.), 55.07, .35); aura_(55.0, 57.3, .14); P_('r3', 1.95, 10, .1); montee(56.2, .6, .4, 40, 260); bullet(56.25, 1.1, .5); choc(56.86, 1.4, 30); eclairs(56.8, 57.35, 5, .14)
# --- LES MILLE OISEAUX
choc(57.42, .9, 50); moineaux(57.36, 59.48, .62); P_('r5', 2.1, 10, .06); eclairs(57.5, 59.5, 18, .12); montee(58.5, .98, .5, 90, 2600); [plouf(58.74 + k * .15, .45) for k in range(5)]; galop(58.74, 59.45)
pose(br(.05, 900, 12000) * np.exp(-u(.05) * 40), 59.60, 2.4); choc(59.60, 2.0, 30); tonnerre(59.62, 1.2, 1.4); verre_(60.12, 5, .3); [pose(br(.05, 2500, 13000) * np.exp(-u(.05) * 60), 60.10 + .035 * k, .6) for k in range(5)]
choc(60.25, 1.3, 60); verre_(60.25, 26, .75); pose(br(.8, 3000, 14000) * np.exp(-u(.8) * 6), 60.25, 1.1); [ding(60.3 + .5 * rng_.random(), .22) for _ in range(14)]
# --- FINALE
montee(60.6, 1.5, .6, 60, 2400); aura_(60.4, 62.2, .15); P_('r4', 2.1, 9, .1); fouet(61.92, 1.8, .4); montee(61.92, .5, .7, 120, 3600); rayon(62.23, 63.67, .85); ambiance(62.23, 63.6, lambda d: br(d, 30, 220)[:int(d * R)] * .9); pose(br(.06, 900, 12000) * np.exp(-u(.06) * 36), 62.22, 2.8); choc(62.23, 2.0, 26); pose(boum(25, 1.3, 3), 62.23, 2.2); plouf(62.25, 2.0); tonnerre(62.3, 1.3, 1.8); eclairs(62.6, 63.25, 14, .20); P_('n8', 1.5, 18)
# --- PETIT MATIN
oiseau = lambda a, f: pose(np.sin(2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(2 * np.pi * 17 * u(.18)))) / R) * np.sin(np.pi * u(.18) / .18) ** 2, a, .06)
[oiseau(a, f) for a, f in ((64.7, 3100), (65.4, 3500), (66.6, 2900), (67.8, 3300), (69.9, 3000), (70.7, 3500))]; coule(64.5, 71.0, .05); pschit(64.6, .8, .08); P_('k4', 1.6, 16); P_('h7', 1.55, 18); tch(67.85, .35); tch(68.1, .35); P_('p4', 1.6, 16); ding(70.8, .25)
[pose((np.sin(2 * np.pi * 45 * u(.42)) + .4 * np.sin(2 * np.pi * 180 * u(.42))) * np.minimum(1, u(.42) / .02) * (u(.42) < .40), a, .55) for a in (71.1, 72.3)]; cogne(71.06, 34, 1.); P_('n9', 1.5, 20); P_("k5", 1.9, 18, .4)
pose(br(.03, 1500, 9000), 73.60, 1.2); choc(73.61, 1.8, 30); pose(demon('k0')[:int(.42 * R)], 73.60, 2.2); cogne(73.6, 28, 1.6)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
