# Son de l'hadj 03 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
VX = dict(h1=3.45, h2=9.3, h3=19.55, h4=32.15, h5=36.15, h6=38.25, h7=43.13, h8=57.25, h9=61.6, h10=72.52, h11=77.1, j1=17.03, j2=29.9, j3=47.33, j4=70.45, j5=24.6, b1=50.7, b2=53.0, b3=65.12)
def demon(k):      # voix de Jnouninho : la voix un peu grave et bien articulée devant, deux jumelles graves filtrées derrière (rien ne couvre les mots)
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    z = k == 'j4'; a, b, c = h(.92 if z else .84, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.60, ',lowpass=f=700'), h(.45, ',lowpass=f=400'); m = min(map(len, (a, b, c))); o = a[:m] + (.15 if z else .35) * b[:m] + (.10 if z else .30) * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def ambiance(a, b, f): d = vers(b) - vers(a); x = u(d); s = f(d); e = np.minimum(1, x / .04) * np.minimum(1, (d - x) / .04); pose(s[:len(x)] * e, a)
def P_(k, g=1.3, e=15, r=0): dire(demon(k) if k[0] == 'j' else rev(voix(k), .8, r) if r else voix(k), VX[k], g, e)
# --- foot
def murmure(a, b, g=.16): [pose(voix('j5', .2 * rng.random(), .85, .2) * (.5 + .5 * rng.random()), x, g) for x in np.arange(a, b, .7)]      # ricanements
def touche(a, g=.7): pose(boum(190, .09, 38) + .5 * br(.09, 500, 4500) * np.exp(-u(.09) * 60), a, g)              # pied qui caresse le ballon
def tir(a, g=1.5): pose(br(.02, 1500, 9000), a, g * .6); pose(boum(95, .35, 11) + .8 * br(.35, 200, 5000) * np.exp(-u(.35) * 22), a, g); fouet(a + .10, g * .5, .30)
def mur_(a, g=1.): pose(boum(130, .22, 17) + .5 * br(.22, 300, 3000) * np.exp(-u(.22) * 28), a, g); pose(boum(62, .35, 10), a, g * .7)
def sifflet(a, d=.45, g=.14): x = u(d); f = 2350 + 130 * np.sign(np.sin(2 * np.pi * 34 * x)); pose(rev(np.sin(2 * np.pi * np.cumsum(f) / R) * np.minimum(1, x / .015) * np.minimum(1, (d - x) / .03), .5, .15), a, g)
def gant_(a, g=1.): pose(br(.09, 700, 7000) * np.exp(-u(.09) * 45), a, g * 1.1); pose(boum(105, .28, 13), a, g * 1.3)
def foule(a, b, g=1., cri=0): ambiance(a, b, lambda d: foule_(d) * g); [pose(br(1.0, 350, 2600) * np.sin(np.pi * u(1.0) / 1.0) ** 1.3 * (1 + .5 * np.sin(2 * np.pi * 7 * u(1.0))), x, .22 * g) for x in ([a + .05] if cri else [])]
def oh_(a, d=1.1, g=.4, m=1.): x = u(d); f = 210 * m * (1 + .10 * np.sin(np.pi * x / d)); pose(rev(sum(np.sin(2 * np.pi * np.cumsum(f * k * (1 + .012 * np.sin(2 * np.pi * (4 + q) * x + q))) / R + q) / k ** 1.1 for k in (1, 2, 3, 4) for q in range(4)) * np.sin(np.pi * x / d) ** .8 + 2.5 * br(d, 400, 2400)[:len(x)] * np.sin(np.pi * x / d), 1., .3), a, g * .25)     # « ohhh » du stade
def tondeuse(d, g=.10): x = u(d); w = 2 * np.pi * np.cumsum(58 * (1 + .05 * np.sin(2 * np.pi * .6 * x) + .02 * np.sin(2 * np.pi * 5 * x))) / R; return g * (np.sign(np.sin(w)) * .5 + np.sin(2 * w) + .6 * np.sin(3 * w + 1)) * (.8 + .2 * np.sin(w / 2)) + g * .6 * br(d, 500, 4000)[:len(x)]
for c in (1.5, 2.35, 3.42, 7.55, 9.25, 13.75, 17.0, 19.5, 21.15, 22.1, 22.88, 23.85, 25.65, 27.15, 29.5, 32.1, 35.85, 43.1, 45.8, 48.9, 50.45, 58.75, 68.4, 72.5, 74.3, 77.0): fouet(c, .28)
# --- ACCROCHE
foule(0, 5.5, .9, 1); N_(1, .08, 1.3); sifflet(.02, .30, .10); [(touche(a, .5), fouet(a, .28, .18)) for a in (.18, .47, .77, 1.07, 1.36)]; tir(1.86, .7); touche(2.10, .9); fouet(2.0, .7, .25); [touche(a, .7) for a in (2.55, 2.90, 3.2)]; bullet(2.4, .9, .3); oh_(2.3, 1.0, .35)
P_('h1', 1.35)
# --- EN BAS DE CHEZ LUI
ambiance(5.5, 11.5, vent); N_(2, 5.55); [(mur_(5.84 + .68 * k, 1.), touche(5.50 + .68 * k, .7)) for k in range(3)]; pas(7.7, 9.2, .5, .28); [tch(a, .45) for a in (7.8, 8.8)]; [mur_(a, .35) for a in (8.0, 8.68, 9.9, 10.9)]; P_('h2', 1.35); pose(voix('j5', 0, .85, .2), 6.3, .10)
# --- LES ONZE JNOUNS
for k in range(4): cogne(11.56 + .22 * k, 52 - 3 * k, 1.0); ding(11.56 + .22 * k, .05)
foule(12.2, 24, 1.1, 1); N_(3, 11.6, 1.22); oh_(12.3, 1.3, .5, .8); murmure(12.3, 13.7, .10); [(battement(a, .7)) for a in (13.55, 14.05)]; montee(13.8, .8, .4)
BRUT = 1; N_(4, 14.62, 1.42); battement(14.7, .8); battement(15.3, .9); montee(15.2, .78, .5, 60, 900); cogne(16.02, 30, 2.6); pose(gong(45, 1.), 16.03, .45); oh_(16.05, 1.9, .8, 1.1); foule(16.0, 18.0, 1.3, 1); cogne(16.85, 40, 1.4); pose(demon('j5')[:int(.85 * R)], 16.98, .0); BRUT = 0; aura_(14.0, 19.4, .12); [touche(a, .6) for a in (14.2, 15.0, 15.7, 16.4)]; pas(14.0, 17.0, .5, .3); tonnerre(18.90, .9, 1.0); cogne(18.92, 32, 2.0); pose(gong(38, .8), 18.93, .35)
P_('j1', 1.6, 22); P_('h3', 1.38)
# --- LES DRIBBLES
foule(21.15, 33.3, 1.0, 1); N_(5, 21.2, 1.28); [(fouet(a, .40, .16), touche(a + .05, .35)) for a in (21.3, 21.6, 21.9)]; touche(22.38, .9); fouet(22.45, .8, .26); touche(22.62, 1.0); fouet(23.0, .7, .4); [touche(a, .7) for a in (23.02, 23.35, 23.68)]; fouet(23.5, .6, .35)
[touche(a, .75) for a in np.arange(24.02, 25.6, .43)]; P_('j5', 1.6, 22); oh_(23.2, 1.0, .35); sifflet(25.72, .22, .10); sifflet(26.0, .5, .10)
touche(27.35, .6); touche(27.77, 1.2); fouet(27.95, .9, .35); N_(6, 27.3, 1.3); oh_(28.0, 1.4, .6); touche(28.6, .8); [pas(28.0, 29.3, .16, .25)]
P_('j2', 1.6, 22); foule(29.5, 32.1, .8, 1); sifflet(29.52, .3, .08); P_('h4', 1.35)
# --- LE THE
fouet(33.45, .7, .3); tir(33.66, 1.7); montee(33.7, .74, .4, 200, 1500); N_(7, 33.75, 1.25)
pose(br(.03, 1500, 12000), 34.45, 1.2); verre_(34.46, 1.1, 26); frappe(34.46, 70, 1.4); [goutte(34.5 + .09 * k, .3) for k in range(7)]; plouf(34.48, .5); oh_(34.7, 1.1, .45, .8)
P_('h5', 1.38); battement(36.0, .7); battement(36.9, .8); montee(37.0, 1.1, .5, 60, 1300); cogne(37.40, 36, 2.0); pose(gong(45, .9), 37.42, .3); eclairs(37.4, 39.5, 16, .22); aura_(37.4, 48.9, .11); P_('h6', 1.4)
# --- LA FOUDRE
foule(38.2, 48.9, .9); fouet(39.42, 1.3, .5); tonnerre(39.45, 1.0, 1.2); eclairs(39.5, 42.0, 18, .20); galop(39.5, 40.7); [touche(a, .6) for a in (39.7, 40.05, 40.4)]; N_(8, 39.5, 1.34)
for a in (40.90, 41.26, 41.66): tele_(a - .10, .7); fouet(a, 1.2, .24); frappe(a + .03, 58, 1.3); tonnerre(a + .02, .5, .6)
touche(42.35, .9); [cogne(a, 60, .8) for a in (42.2, 42.4, 42.62)]; tch(42.7, .9); oh_(42.0, 1.1, .5); P_('h7', 1.36)
touche(45.17, 1.3); fouet(45.32, 1.2, .35); eclairs(45.1, 46.0, 6, .2); oh_(45.4, 1.5, .7, 1.1); N_(9, 44.75, 1.36); foule(45.3, 48.8, 1., 1); P_('j3', 1.6, 22); cogne(48.55, 58, 1.2); pouf_(48.56, .7)
# --- LE GARDIEN
ambiance(48.9, 61.4, feu); N_(10, 48.95, 1.3); montee(49.2, 1.0, .6, 40, 500); [cogne(49.35 + .24 * k, 48 - 4 * k, 1. + .15 * k) for k in range(5)]; [os_(a, .5) for a in (49.5, 49.8, 50.1)]; tonnerre(50.3, 1., 1.6); P_('b1', 1.5, 14, .25); cogne(51.95, 36, 1.4)
fouet(52.52, 1.5, .5); cogne(52.62, 26, 2.8); debris(52.64, 16, .7); pose(gong(35, .9), 52.63, .4); dire(voix('b2'), 53.0, 1.2, 12); [cogne(a, 60, .4) for a in (53.0, 53.2)]
montee(53.4, .30, .4); fouet(53.70, 1.3, .3); choc = lambda a, g=1., f=46: (pose(br(.02, 1800, 12000), a - .012, g * .9), frappe(a, f, 2.0 * g), pose(boum(f * .62, .9, 5), a, 1.3 * g)); choc(53.72, 1.5, 34); gant_(53.72, 1.6); bullet(53.8, .7, .5); N_(11, 54.9, 1.36); aura_(52.1, 58.7, .13)
for k in range(5): a = 54.88 + .27 * k; tir(a, 1.0); gant_(a + .13, 1.2); tonnerre(a + .13, .25, .4)
[(pose(br(.03, 1500, 10000), 56.10 + x, 1.1 * q), pose(boum(62 - 6 * k, .35, 9), 56.10 + x, 1.3 * q), cogne(56.10 + x, 48 - 4 * k, .7 * q)) for k, (x, q) in enumerate(((.02, .8), (.24, 1.2), (.46, 1.)))]; pose(gong(38, .7), 56.34, .4); montee(56.6, .55, .5, 60, 1500)
# --- LE STADE DU 5 JUILLET
P_('h8', 1.42, 14); cogne(57.3, 38, 1.4); pose(gong(45, .9), 57.35, .3); montee(57.6, 1.1, .55, 60, 1600); cogne(58.75, 26, 2.8); pose(gong(57, .9), 58.76, .4); foule(58.7, 70.3, 1.6, 1); [youyou(a, 1.2, f, .10) for a, f in ((59.0, 1050), (59.6, 1180), (60.4, 990))]; [pschit(a, .9, .2) for a in (59.0, 59.7)]; oh_(58.9, 1.8, .7, 1.2); derb(59.0, 61.3, .17, .5, .5); battement(61.2, .8)
dire(rev(voix('h9'), 1., .18), VX['h9'], 1.5, 11); [cogne(61.5 + .28 * k, 46 - 3 * k, .8 + .1 * k) for k in range(5)]; montee(61.6, 2.0, .6, 80, 2400); eclairs(61.6, 63.7, 20, .22); aura_(61.4, 65, .14); touche(62.98, 1.2); fouet(63.55, 1.8, .5)
pose(br(.03, 1500, 9000), 63.74, 1.3); pose(br(.10, 900, 9000) * np.exp(-u(.10) * 34), 63.75, 2.2); frappe(63.75, 32, 3.0); pose(boum(26, 1.2, 3), 63.75, 2.); pose(gong(38, .9), 63.76, .5)
[(pose(br(.03, 1500, 10000), 64.0 + x, 1.1 * q), pose(boum(62 - 6 * k, .35, 9), 64.0 + x, 1.3 * q), cogne(64.0 + x, 48 - 4 * k, .7 * q)) for k, (x, q) in enumerate(((.02, .8), (.18, 1.2), (.34, .9), (.50, .9)))]; montee(64.5, .32, .4, 200, 3000); frappe(64.82, 28, 2.4); pose(gong(45, 1.), 64.83, .4)
P_('b3', 1.3, 12, .2); fouet(65.35, 1.4, .3); choc(65.40, 1.7, 30); eclairs(65.4, 66.6, 10, .2); sable(65.5, 1.0, .8); bullet(65.45, 1.1, .5)
cogne(66.72, 24, 3.0); choc(66.72, 1.6, 28); debris(66.74, 24, .8); pose(gong(33, 1.), 66.73, .5); tonnerre(66.75, 1.1, 2.2); N_(12, 66.7, 1.42, 13); foule(66.9, 70.3, 1.6, 1); [youyou(a, 1.3, f, .11) for a, f in ((67.4, 1080), (68.2, 1190), (69.0, 1010))]; oh_(66.95, 2.0, .8, 1.2); derb(67.4, 70.2, .17, .5, .6); tch(69.4, .7)
# --- LA PELOUSE
ambiance(70.3, 78.78, tondeuse); P_('j4', 1.6, 22); P_('h10', 1.38, 16); N_(13, 74.3, 1.3); P_('h11', 1.4, 16); [pose(br(.13, 900, 7500) * np.sin(np.pi * u(.13) / .13) ** 2, a, .10) for a in np.arange(70.6, 78.5, .4)]; cogne(78.79, 40, 1.2)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-3000:] *= np.linspace(1, 0, 3000)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
