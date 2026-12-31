# Son de l'hadj 13 (Le taxi de minuit) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 11)
_t = open('../hadj-11-silbon/son.py').read(); exec(_t[:_t.index('for c in (2.42')])
def demon(k):      # le chauffeur : grave et bien articulé, jumelles derrière ; énorme quand il se fâche ; plus petit quand il s'excuse
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k in ('c3', 'c6', 'c2'); a, b, c = h(.84 if G else .96, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.58 if G else .66, ',lowpass=f=700'), h(.45 if G else .5, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = {1: 1.3, 0: .5}[G] * (.4 if k in ('c7', 'c8') else 1); o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.62, e=20, r=0): s = demon(k) if k[0] == 'c' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
def patate(a, g=1., f=34): vlan(a, 1.0 * g); choc(a, 1.7 * g, f); toc(a + .01, .8 * g); pose(boum(30, .5, 1.6), a, .8 * g)
def moteur(a, b, g=.10, f=74): d = b - a; x = u(d); w = 2 * np.pi * np.cumsum(f * (1 + .05 * np.sin(2 * np.pi * .7 * x))) / R; pose((np.sign(np.sin(w)) * .30 + .5 * np.sin(w / 2) + br(d, 60, 500)[:len(x)] * .7 * (.7 + .3 * np.sin(w / 2))) * np.minimum(1, x / .06) * np.minimum(1, (d - x) / .06), a, g)
def klaxon(a, d=.5, g=.2): x = u(d); pose((np.sign(np.sin(2 * np.pi * 392 * x)) * .5 + np.sign(np.sin(2 * np.pi * 494 * x)) * .5) * np.minimum(1, x / .01) * np.minimum(1, (d - x) / .03), a, g)
for c in (1.95, 3.38, 5.0, 6.36, 8.84, 10.8, 12.66, 15.03, 17.0, 18.57, 19.97, 23.6, 25.15, 34.0, 43.21, 45.13, 53.91, 59.36, 61.31, 67.86, 69.33, 71.36): fouet(c, .20)
# --- DANS LE TAXI
moteur(0, 6.4, .10); pose(boum(26, .8, 3), .02, 1.1); choc(.02, .9, 48); P_('i1', 1.70); montee(1.2, .75, .14, 60, 900); ding(1.5, .18); P_('h1', 1.70); [tic(2.0 + .24 * k, .12) for k in range(18)]
grince(3.42, .45, .14, 180); P_('c1', 1.95); choc(4.05, 1.2, 38); tonnerre(4.1, .35, .9); P_('h2', 1.70)
moteur(6.36, 8.86, .22, 92); ragots(6.36, 8.86, lambda d: vent(d), .12); klaxon(7.0, .22, .05); tonnerre(6.5, .4, 1.4); P_('n1', 1.62, 22); moteur(8.84, 31.6, .075); fouet(8.0, 1.0, .5); P_('n2', 1.60, 22); pouet(10.55, .05, 330)
P_('c2', 1.95); choc(10.86, 1.3, 38); aura_(10.9, 12.6, .14); P_('h3', 1.72); ding(14.3, .3); P_('i2', 1.72); bip(15.1, .16, 900); bip(15.25, .16, 640); [tic(15.2 + .14 * k, .3) for k in range(8)]
P_('c3', 2.05, 22, .05); choc(17.02, 1.8, 32); tonnerre(17.05, .7, 1.0); eclairs(17.05, 18.5, 7, .10); aura_(17.0, 18.55, .22); [cogne(17.1 + .18 * k, 42, .5) for k in range(8)]
P_('i3', 1.72); bip(18.66, .2, 1500); ding(19.1, .32); P_('h4', 1.70)
# --- LE PETIT, PUIS LE THÉ
P_('c4', 1.98); choc(21.55, .9, 44); griffe(22.1, .5, .22); montee(21.6, 1.8, .16, 60, 1100); P_('h5', 1.72); pose(br(.25, 900, 4000) * np.sin(np.pi * u(.25) / .25), 24.55, .16); P_('i4', 1.95)
fouet(25.95, 1.2, .3); verre_(26.32, 5, .4); toc(26.33, .35); P_('c5', 2.0); battement(27.05, 1.0); battement(27.35, 1.15); P_('h6', 1.80); choc(28.42, 1.9, 30); aura_(28.4, 31.7, .24); montee(28.4, 3.2, .22, 50, 1700); eclairs(28.5, 31.6, 9, .08); P_('n3', 1.62, 24); [cogne(28.6 + .22 * k, 40, .4) for k in range(14)]
# --- LE TOIT
choc(31.76, 2.8, 24); pose(boum(20, 1.4, 2.0), 31.76, 2.0); debris(31.77, 28, .9); toc(31.77, 1.); grince(31.8, .4, .2, 260); chute(31.85, .7, .16, 500, 1400); [toc(32.1 + .13 * k, .5 - .06 * k) for k in range(5)]
moteur(31.7, 34.0, .20, 96); moteur(34.0, 49.66, .15, 98); ragots(31.7, 49.66, lambda d: vent(d), .10); aura_(32.0, 48.56, .10); toc(32.62, .9); choc(32.62, 1.2, 44); ding(32.95, .2)
P_('n6', 1.70, 24); klaxon(34.25, .25, .10); klaxon(34.6, .4, .10); pneu(35.0, .45, .10)
fouet(35.70, 2.0, .24); chute(35.80, .22, .16, 1100, 260); fouet(36.12, 1.9, .24); toc(36.27, 1.1); choc(36.27, 1.4, 48); pose(br(.03, 900, 4000), 36.27, .7); fouet(36.62, 2.0, .22); patate(36.78, 1.6, 27); os_(36.80, .8); pose(gong(46, .6), 36.79, .25)
P_('n5', 1.85, 24); fouet(37.32, 1.4, .3); montee(37.3, 1.0, .30, 80, 2200); souffle(37.95, .4, .7)
patate(38.33, 1.9, 24); pose(gong(62, 1.8), 38.33, 1.0); pose(gong(93, 1.4), 38.34, .7); cloche(38.34, .6); choc(38.35, 2.2, 28)
P_('c8', 1.95); [ding(38.95 + .33 * k, .10) for k in range(6)]; pouet(39.05, .06, 250); P_('i9', 1.78); pneu(43.31, .5, .12); pneu(44.36, .6, .12); klaxon(43.86, .22, .08)
# --- IL REVIENT EN VOLANT
P_('n7', 1.85, 24); montee(41.08, .92, .34, 60, 1500); pose(br(.95, 200, 1800) * np.linspace(0, 1, len(u(.95))) ** 2.2, 41.08, .55); aura_(41.1, 42.7, .26); fouet(41.98, 2.4, .34); choc(42.0, 1.3, 40); chute(42.05, .34, .16, 1300, 380); montee(42.30, .34, .26, 200, 2400); fouet(42.52, 1.8, .2)
patate(42.65, 2.0, 25); os_(42.66, .5); pose(boum(20, 1.2, 1.9), 42.65, 1.6); pose(gong(52, .7), 42.66, .3); debris(42.68, 16, .5); toc(42.67, .9)
for a, g in ((6.7, .8), (8.0, .6), (31.95, .5), (36.0, .35), (41.3, .7), (50.0, .5), (55.4, .6), (67.95, .35)): pose(boum(24, 1.6, 1.4), a, g); pose(br(1.4, 60, 700) * np.exp(-u(1.4) * 2.6), a + .02, g * .55)   # le volcan
[(fouet(45.16 + .185 * k, .55, .14)) for k in range(8)]; pouet(45.51, .05, 300); P_('h10', 1.72)
fouet(47.28, 1.8, .22); patate(47.48, 1.5, 30); os_(47.49, .7); fouet(47.84, 2.2, .26); patate(48.06, 2.1, 22); os_(48.08, 1.); pose(boum(19, 1.4, 1.9), 48.06, 1.8); chute(48.16, 1.1, .24, 1500, 260)
# --- LA LAVE
choc(49.28, 2.0, 26); pose(br(.6, 200, 2600) * np.exp(-u(.6) * 6), 49.28, 1.2); [bulle(49.31 + .05 * k, .20) for k in range(9)]; pneu(49.61, 1.15, .42); klaxon(49.66, .7, .06); debris(50.36, 18, .6)
montee(50.56, .75, .30, 40, 900); choc(50.91, 2.3, 24); tonnerre(50.91, .9, 1.1); debris(50.96, 24, .8); aura_(50.86, 55.16, .20); P_('c6', 2.10, 22, .06); [cogne(50.96 + .22 * k, 36, .6) for k in range(16)]
fouet(52.76, 2.2, .3); choc(53.03, 2.9, 21); pose(boum(18, 1.7, 1.8), 53.03, 2.2); debris(53.04, 34, 1.); [toc(53.54 + .02 * k, .5) for k in range(3)]
P_('i5', 1.95, 22); fouet(54.53, 1.8, .4); P_('n4', 1.75, 24); [fouet(55.06 + .15 * k, .5, .13) for k in range(8)]; toc(56.28, .9); choc(56.28, 1.7, 36); eclairs(56.28, 56.76, 5, .12)
# --- LA CLAQUETTE CÉLESTE
aura_(56.76, 64.16, .22); montee(56.91, 1.6, .50, 50, 3200); [cogne(56.86 + .13 * k, 40, .35 + .04 * k) for k in range(13)]; eclairs(56.96, 59.36, 14, .12); P_('h7', 1.98, 24, .06); rayon(57.11, 59.36, .13); choc(58.51, 2.6, 24); pose(gong(40, .9), 58.51, .35); ding(58.52, .6)
P_('c7', 2.0, 22); [toc(59.41 + .09 * k, .15) for k in range(20)]; P_('h8', 1.80); rayon(61.31, 63.16, .06); fouet(63.34, 2.0, .5); montee(63.3, .68, .45, 90, 2800)
vlan(64.02, 2.0); choc(64.02, 3.0, 20); pose(boum(16, 2.2, 1.6), 64.02, 2.8); os_(64.04, .6); tonnerre(64.06, .9, 1.2); vlan(64.28, 1.0); choc(64.28, 1.6, 40); choc(64.78, 1.8, 30); pose(gong(38, 1.), 64.78, .35)
choc(65.16, 2.3, 24); pose(boum(18, 1.4, 1.8), 65.16, 1.8); chute(65.21, .8, .22, 1700, 300); debris(65.26, 14, .4); souffle(65.16, .8, .5)
# --- UNE ÉTOILE
ragots(66.01, 73.26, lambda d: vent(d), .05); bip(66.11, .13, 1500); [bip(66.26 + .22 * k, .06, 1900) for k in range(5)]; P_('i6', 1.72); ding(67.36, .5); os_(67.96, .3); P_('h9', 1.74); P_('h11', 1.72); pose(sum(np.sin(2 * np.pi * f * u(.5)) for f in (62, 71, 83)) * np.sin(np.pi * u(.5) / .5) * (.5 + .5 * np.sin(2 * np.pi * 13 * u(.5))), 70.78, .14); P_('i7', 1.74)
[(toc(73.32 + .24 * k, 1.1), cogne(73.32 + .24 * k, 150, .9)) for k in range(3)]; grince(73.78, .4, .10, 240); choc(74.11, .9, 40); pose(boum(26, .9, 3), 74.16, 1.2); P_('i8', 1.74); montee(75.46, .95, .16, 60, 1000)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-900:] *= np.linspace(1, 0, 900)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
