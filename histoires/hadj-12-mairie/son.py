# Son de l'hadj 12 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode précédent)
_t = open('../hadj-11-silbon/son.py').read(); exec(_t[:_t.index('for c in (2.42')])
def demon(k):      # le guichetier : nasillard et bien articulé, jumelle grave derrière ; énorme quand il se fâche
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k in ('j3', 'j4'); a, b, c = h(.84 if G else .95, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.58 if G else .66, ',lowpass=f=700'), h(.45 if G else .5, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = 1.3 if G else .55; o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.55, e=20, r=0): s = demon(k) if k[0] == 'j' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
def tampon_(a, g=1.): toc(a, .9 * g); cogne(a, 95, .9 * g); pose(br(.03, 500, 3000) * np.exp(-u(.03) * 90), a, .8 * g)      # tampon de bureau
def scan(a, d=.8, g=.12): x = u(d); w = 2 * np.pi * np.cumsum(170 + 90 * x / d) / R; pose((np.sign(np.sin(w)) * .3 + .4 * np.sin(3 * w) + br(d, 800, 4000)[:len(x)] * .3) * np.minimum(1, x / .05) * np.minimum(1, (d - x) / .08), a, g)
for c in (4.52, 6.05, 8.15, 9.2, 10.95, 12.6, 14.9, 20.45, 24.65, 31.8, 42.35, 45.25, 53.05, 62.6, 64.35, 66.75): fouet(c, .22)
# --- LE TAMPON
fouet(.0, 1.6, .25); choc(.16, 2.2, 30); debris(.17, 12, .5); aura_(.1, 1.85, .22); tonnerre(.05, .6, 1.0); P_('n1', 1.62, 22); montee(.6, 1.25, .28, 50, 1500); souffle(1.60, .3, .6); choc(1.88, 2.6, 26); pose(boum(22, 1.1, 2.6), 1.88, 1.7); tampon_(1.9, 1.3)
fouet(2.38, 1.2, .3); P_('n2', 1.58, 22); papier_(2.7, .3, .18)
# --- LA SALLE D'ATTENTE
dong(4.55, .24); ragots(4.5, 8.1, lambda d: vent(d), .05); P_('n3', 1.55, 22); [tic(4.8 + .5 * k, .22) for k in range(26)]; os_(7.35, .5); os_(7.62, .35); grince(7.5, .35, .07, 420)
[pose(br(.10, 200, 1300) * np.exp(-u(.10) * 34), 8.2 + .30 * k, .4) for k in range(2)]; P_('h1', 1.64, 18); ding(10.55, .2)
P_('j1', 1.9, 20); papier_(11.0, .35, .2); P_('h2', 1.66, 18); souffle(14.05, .7, .45); P_('j2', 1.9, 20); bip(15.6, .06)
P_('n4', 1.56, 22); pouet(17.5, .07, 260)
# --- DÉCÉDÉ
P_('j3', 2.05, 22, .05); choc(17.92, 1.2, 40); aura_(18.7, 20.4, .22); montee(18.75, 1.1, .28, 60, 1500); choc(18.85, 1.6, 32); tonnerre(18.9, .6, 1.0); [cogne(19.0 + .16 * k, 42, .5) for k in range(9)]
aura_(20.45, 24.6, .26); debris(20.5, 14, .5); choc(20.5, 1.5, 32); [cogne(20.6 + .2 * k, 38, .55) for k in range(11)]; P_('n5', 1.60, 24); fouet(22.98, 1.8, .4); chute(22.95, .28, .18, 900, 200); choc(23.21, 2.2, 28); debris(23.22, 18, .6); grince(23.5, 1.0, .14, 150)
P_('n6', 1.60, 24); [os_(24.9 + .28 * k, .5) for k in range(4)]; eclairs(24.7, 26.0, 7, .10); grince(24.7, 1.3, .12, 210); os_(26.15, .9); toc(26.57, 1.); choc(26.57, 1.5, 48); verre_(26.6, 12, .5); debris(26.58, 10, .5)
chute(27.06, .42, .30, 1200, 120); choc(27.47, 2.8, 22); pose(boum(19, 1.8, 1.8), 27.47, 2.2); debris(27.5, 30, 1.); tonnerre(27.5, .8, 1.0)
# --- LE SILENCE
debris(28.3, 6, .18); ragots(28.2, 36.1, lambda d: vent(d), .13); P_('n7', 1.62, 22, .10); toc(29.62, .22); toc(29.95, .14); [cogne(30.5 + .28 * k, 120, .10) for k in range(2)]; toc(30.95, .3)
P_('n8', 1.66, 22, .08); toc(33.2, .12); tampon_(34.6, .9); P_('j4', 2.0, 20, .05); papier_(34.95, .25, .15)
battement(35.43, 1.2); battement(35.81, 1.35); debris(36.23, 18, .7); choc(36.23, 2.3, 32); souffle(36.2, .5, .4)
debris(37.0, 8, .28); [cogne(37.1 + .3 * k, 60, .35) for k in range(4)]; P_('h3', 1.72, 20); toc(38.47, .4); montee(38.55, 1.1, .42, 50, 2400); aura_(38.6, 39.7, .28); [cogne(38.6 + .14 * k, 40, .4 + .07 * k) for k in range(8)]
# --- L'AURA
choc(39.72, 2.7, 24); pose(boum(20, 1.5, 2.2), 39.72, 2.0); tonnerre(39.75, .9, 1.0); debris(39.75, 14, .5); aura_(39.72, 53.0, .20); pose(gong(40, .9), 39.72, .3); P_('n9', 1.70, 24)
for a_, g_ in ((42.45, 1.6), (43.36, 1.9), (44.21, 2.3)): fouet(a_ - .12, 1.1, .3); choc(a_, g_, 30); toc(a_ + .01, .8); eclairs(a_, a_ + .75, 8, .13); pose(gong(56, .4), a_, .25)
[P_(k, 1.95, 24, .06) for k in ('h4a', 'h4b', 'h4c')]; rayon(42.4, 46.2, .09); P_('h5', 1.80, 20); eclairs(45.3, 47.2, 8, .10); choc(46.2, 1.6, 36); ding(46.22, .5); montee(46.3, .95, .35, 90, 2600)
# --- LA FEUILLE
fouet(47.28, 1.9, .3); vlan(47.55, 1.35); choc(47.55, 2.5, 28); os_(47.58, .5); chute(47.7, 1.0, .16, 1300, 300)
for a_ in (48.09, 48.33, 48.62): choc(a_, 1.6, 40); verre_(a_, 9, .45); debris(a_, 10, .5)
choc(48.69, 2.5, 25); debris(48.7, 24, .8); papier_(48.75, .6, .3)
aura_(49.12, 50.5, .25); choc(49.16, 1.2, 36); fouet(49.38, 1.8, .4); chute(49.42, 1.2, .22, 300, 1100); P_('h6', 1.85, 22); ding(49.78, .55); eclairs(49.75, 50.55, 9, .13)
# --- LES CISEAUX
fouet(50.56, 1.9, .16); pose(br(.35, 3500, 13000) * np.exp(-u(.35) * 9), 50.68, .75); ding(50.69, .9); ding(50.72, .7); choc(50.69, 2.2, 34); os_(50.72, .6)
choc(51.24, 2.1, 26); choc(51.36, 1.6, 30); debris(51.26, 22, .7); P_('n10', 1.62, 24); souffle(52.25, .5, .5)
P_('j5', 1.95, 20); [toc(53.1 + .09 * k, .16) for k in range(20)]
# --- LA PIERRE
aura_(55.12, 58.0, .28); montee(55.5, 2.4, .50, 50, 3200); [cogne(55.2 + .15 * k, 38, .4 + .04 * k) for k in range(17)]; eclairs(55.4, 58.0, 14, .12); P_('n12', 1.66, 24); rayon(55.7, 58.0, .14)
P_('h7', 2.0, 24, .06); fouet(57.35, 1.8, .4); fouet(57.75, 1.9, .3)
vlan(58.10, 1.3); choc(58.10, 2.8, 23); pose(boum(18, 1.8, 1.9), 58.10, 2.4); os_(58.13, .8); tonnerre(58.15, .9, 1.0); [choc(58.72 + .09 * k, .9, 50) for k in range(3)]; choc(59.32, 2.3, 26); pose(gong(38, 1.), 59.32, .35)
chute(60.2, .3, .24, 500, 1500); choc(60.5, 2.4, 28); debris(60.52, 16, .6); toc(60.72, 1.); choc(60.73, 1.3, 60)
# --- COPIE CONFORME
bip(61.2, .16); scan(61.22, .65); scan(61.95, .6); [papier_(61.25 + .11 * k, .16, .24) for k in range(13)]; bip(62.4, .14, 1600)
P_('h8', 1.72, 18); papier_(62.62, .3, .35); ding(62.9, .3); papier_(64.4, .7, .30); P_('n11', 1.56, 20); [papier_(65.2 + .3 * k, .3, .08) for k in range(4)]
grince(66.78, .3, .12, 380); toc(67.0, .3); P_('j6', 1.95, 20); pouet(68.62, .08, 240)
fouet(68.9, 1.2, .3); P_('h9', 1.90, 22); aura_(69.5, 70.4, .30); choc(69.52, 1.6, 32); montee(69.55, .85, .42, 90, 3000); choc(70.42, 2.4, 26)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-1200:] *= np.linspace(1, 0, 1200)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
