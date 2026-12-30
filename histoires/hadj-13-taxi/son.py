# Son de l'hadj 13 (Le taxi de minuit) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 11)
_t = open('../hadj-11-silbon/son.py').read(); exec(_t[:_t.index('for c in (2.42')])
def demon(k):      # le chauffeur : grave et bien articulé, jumelles derrière ; énorme quand il se fâche ; plus petit quand il s'excuse
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k in ('c3', 'c6', 'c2'); a, b, c = h(.84 if G else .96, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.58 if G else .66, ',lowpass=f=700'), h(.45 if G else .5, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = {1: 1.3, 0: .5}[G] * (.4 if k in ('c7', 'c8') else 1); o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.62, e=20, r=0): s = demon(k) if k[0] == 'c' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
def patate(a, g=1., f=34): vlan(a, 1.0 * g); choc(a, 1.7 * g, f); toc(a + .01, .8 * g); pose(boum(30, .5, 1.6), a, .8 * g)
def moteur(a, b, g=.10, f=74): d = b - a; x = u(d); w = 2 * np.pi * np.cumsum(f * (1 + .05 * np.sin(2 * np.pi * .7 * x))) / R; pose((np.sign(np.sin(w)) * .30 + .5 * np.sin(w / 2) + br(d, 60, 500)[:len(x)] * .7 * (.7 + .3 * np.sin(w / 2))) * np.minimum(1, x / .06) * np.minimum(1, (d - x) / .06), a, g)
def klaxon(a, d=.5, g=.2): x = u(d); pose((np.sign(np.sin(2 * np.pi * 392 * x)) * .5 + np.sign(np.sin(2 * np.pi * 494 * x)) * .5) * np.minimum(1, x / .01) * np.minimum(1, (d - x) / .03), a, g)
for c in (1.95, 3.38, 5.0, 6.36, 8.84, 10.8, 12.66, 15.03, 17.0, 18.57, 19.97, 23.6, 25.15, 34.0, 41.05, 42.97, 51.75, 57.2, 59.15, 65.7, 67.17, 69.2): fouet(c, .20)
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
moteur(31.7, 34.0, .20, 96); moteur(34.0, 47.5, .15, 98); ragots(31.7, 47.5, lambda d: vent(d), .10); aura_(32.0, 46.4, .10); toc(32.62, .9); choc(32.62, 1.2, 44); ding(32.95, .2)
P_('n6', 1.70, 24); klaxon(34.25, .25, .10); klaxon(34.6, .4, .10); pneu(35.0, .45, .10)
fouet(35.70, 2.0, .24); chute(35.80, .22, .16, 1100, 260); fouet(36.12, 1.9, .24); toc(36.27, 1.1); choc(36.27, 1.4, 48); pose(br(.03, 900, 4000), 36.27, .7); fouet(36.62, 2.0, .22); patate(36.78, 1.6, 27); os_(36.80, .8); pose(gong(46, .6), 36.79, .25)
P_('n5', 1.85, 24); fouet(37.32, 1.4, .3); montee(37.3, 1.0, .30, 80, 2200); souffle(37.95, .4, .7)
patate(38.33, 1.9, 24); pose(gong(62, 1.8), 38.33, 1.0); pose(gong(93, 1.4), 38.34, .7); cloche(38.34, .6); choc(38.35, 2.2, 28)
P_('c8', 1.95); [ding(38.95 + .33 * k, .10) for k in range(6)]; pouet(39.05, .06, 250); P_('i9', 1.78); pneu(41.15, .5, .12); pneu(42.2, .6, .12); klaxon(41.7, .22, .08)
[(fouet(43.0 + .185 * k, .55, .14)) for k in range(8)]; pouet(43.35, .05, 300); P_('h10', 1.72)
fouet(45.12, 1.8, .22); patate(45.32, 1.5, 30); os_(45.33, .7); fouet(45.68, 2.2, .26); patate(45.90, 2.1, 22); os_(45.92, 1.); pose(boum(19, 1.4, 1.9), 45.90, 1.8); chute(46.0, 1.1, .24, 1500, 260)
# --- LA LAVE
choc(47.12, 2.0, 26); pose(br(.6, 200, 2600) * np.exp(-u(.6) * 6), 47.12, 1.2); [bulle(47.15 + .05 * k, .20) for k in range(9)]; pneu(47.45, 1.15, .42); klaxon(47.5, .7, .06); debris(48.2, 18, .6)
montee(48.4, .75, .30, 40, 900); choc(48.75, 2.3, 24); tonnerre(48.75, .9, 1.1); debris(48.8, 24, .8); aura_(48.7, 53.0, .20); P_('c6', 2.10, 22, .06); [cogne(48.8 + .22 * k, 36, .6) for k in range(16)]
fouet(50.60, 2.2, .3); choc(50.87, 2.9, 21); pose(boum(18, 1.7, 1.8), 50.87, 2.2); debris(50.88, 34, 1.); [toc(51.38 + .02 * k, .5) for k in range(3)]
P_('i5', 1.95, 22); fouet(52.37, 1.8, .4); P_('n4', 1.75, 24); [fouet(52.9 + .15 * k, .5, .13) for k in range(8)]; toc(54.12, .9); choc(54.12, 1.7, 36); eclairs(54.12, 54.6, 5, .12)
# --- LA CLAQUETTE CÉLESTE
aura_(54.6, 62.0, .22); montee(54.75, 1.6, .50, 50, 3200); [cogne(54.7 + .13 * k, 40, .35 + .04 * k) for k in range(13)]; eclairs(54.8, 57.2, 14, .12); P_('h7', 1.98, 24, .06); rayon(54.95, 57.2, .13); choc(56.35, 2.6, 24); pose(gong(40, .9), 56.35, .35); ding(56.36, .6)
P_('c7', 2.0, 22); [toc(57.25 + .09 * k, .15) for k in range(20)]; P_('h8', 1.80); rayon(59.15, 61.0, .06); fouet(61.18, 2.0, .5); montee(61.14, .68, .45, 90, 2800)
vlan(61.86, 2.0); choc(61.86, 3.0, 20); pose(boum(16, 2.2, 1.6), 61.86, 2.8); os_(61.88, .6); tonnerre(61.9, .9, 1.2); vlan(62.12, 1.0); choc(62.12, 1.6, 40); choc(62.62, 1.8, 30); pose(gong(38, 1.), 62.62, .35)
choc(63.0, 2.3, 24); pose(boum(18, 1.4, 1.8), 63.0, 1.8); chute(63.05, .8, .22, 1700, 300); debris(63.1, 14, .4); souffle(63.0, .8, .5)
# --- UNE ÉTOILE
ragots(63.85, 71.1, lambda d: vent(d), .05); bip(63.95, .13, 1500); [bip(64.1 + .22 * k, .06, 1900) for k in range(5)]; P_('i6', 1.72); ding(65.2, .5); os_(65.8, .3); P_('h9', 1.74); P_('h11', 1.72); pose(sum(np.sin(2 * np.pi * f * u(.5)) for f in (62, 71, 83)) * np.sin(np.pi * u(.5) / .5) * (.5 + .5 * np.sin(2 * np.pi * 13 * u(.5))), 68.62, .14); P_('i7', 1.74)
[(toc(71.16 + .24 * k, 1.1), cogne(71.16 + .24 * k, 150, .9)) for k in range(3)]; grince(71.62, .4, .10, 240); choc(71.95, .9, 40); pose(boum(26, .9, 3), 72.0, 1.2); P_('i8', 1.74); montee(73.3, .95, .16, 60, 1000)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-900:] *= np.linspace(1, 0, 900)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
