# Son de l'hadj 15 (SAW VS le Hadj) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 11)
# Peu de bruits, mais lourds : tic-tac du compte à rebours, gouttes, chaînes, néon ; un seul vrai coup, puis le silence.
_t = open('../hadj-11-silbon/son.py').read(); _t = _t[:_t.index("# --- DANS L'OREILLE")]; exec('\n'.join(l for l in _t.split('\n') if not l.startswith('for c in (2.42')))
from montage import PL
D = PL; T0 = 2.2; STOP = D['G8'] + .85; RE = D['H1'] + 1.05
def demon(k):      # la marionnette : bien articulée devant, vieux haut-parleur derrière ; énorme quand elle se fâche, toute petite quand elle supplie
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k == 'm5'; petit = k == 'm6'; a, b, c = h(.82 if G else 1.0 if petit else .90, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.56 if G else .64, ',lowpass=f=700'), h(.90, ',highpass=f=900,lowpass=f=3400'); m = min(map(len, (a, b, c))); q = 1.4 if G else .1 if petit else .8
    o = a[:m] + .20 * q * b[:m] + (.10 if petit else .16) * np.tanh(c[:m] * 6) * .3; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.55, e=18, r=0): e = min(e, 18); s = demon(k) if k[0] == 'm' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
def fer(a, g=.3, n=5, f=1): [pose(sum(np.sin(2 * np.pi * h * f * w * u(.16)) * np.exp(-u(.16) * q) for h, q in ((1870, 34), (2930, 42), (4410, 60))) * .5 + br(.16, 2500, 9000)[:len(u(.16))] * np.exp(-u(.16) * 70) * .6, a + x, g * z) for x, w, z in zip(np.cumsum(rng_.uniform(.02, .06, n)) - .02, rng_.uniform(.85, 1.2, n), rng_.uniform(.5, 1, n))]      # maillons
def clou(a, g=.6): pose(br(.02, 1200, 9000) * np.exp(-u(.02) * 150), a, g); pose(sum(np.sin(2 * np.pi * h * u(.5)) * np.exp(-u(.5) * q) for h, q in ((620, 12), (1410, 16), (2350, 22))), a, g * .35)      # métal sur carrelage
def goutte_(a, g=.10): x = u(.12); pose(np.sin(2 * np.pi * np.cumsum(900 + 1400 * x / .12) / R) * np.sin(np.pi * x / .12) ** 2, a, g); pose(np.sin(2 * np.pi * np.cumsum(900 + 1400 * x / .12) / R) * np.sin(np.pi * x / .12) ** 2, a + .17, g * .3)
def neon_(a, b, g=.012): ambiance(a, b, lambda d: (np.sign(np.sin(2 * np.pi * 100 * u(d))) * .4 + np.sin(2 * np.pi * 200 * u(d))) * g)
def salle(a, b, g=.05): ambiance(a, b, lambda d: (br(d, 40, 260)[:len(u(d))] + .3 * np.sin(2 * np.pi * 48 * u(d))) * g)
def lame(a, b, g=.10, f0=300, f1=900): d = b - a; x = u(d); w = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * np.minimum(1, x / min(d, .7))) / R; pose((np.sign(np.sin(w)) * .25 + np.sin(w * 2.7) * .25 + br(d, 1500, 8000)[:len(x)] * (.7 + .3 * np.sin(w / 9))) * np.minimum(1, x / .08) * np.minimum(1, (d - x) / .05), a, g)
salle(0, D['F5'] + .3, .05); salle(D['F5'] + .9, D['FIN'] - .1, .05); neon_(0, D['E1'], .010); neon_(D['G1'], D['FIN'] - .1, .010)
# le compte à rebours : une seconde = un tic ; il s'accélère dans les dix dernières ; il se tait pendant le coup
x = T0
while x < STOP - .02:
    s = 60 - (x - T0); muet = D['F2'] - .1 < x < D['F6'] + .2; dix = s <= 10.05
    if not muet: tic(x, .34 if not dix else .46); bip(x, .035 if s > 20 else .06 if not dix else .11, 1250 if not dix else 1500)
    if dix: tic(x + .5, .22)
    x += 1
for a in (.9, 5.2, 7.2, 14.9, 20.3, 24.5, 46.6, 53.9): goutte_(a, .09)
for c in 'A2 B1 B2 C2 C3 C5 D2 D4 E2 E5 F0 G1 G3 G5 G7 H2'.split(): fouet(D[c] + .02, .20)
# --- L'ACCROCHE
choc(.02, 1.5, 36); pose(boum(24, 1.3, 2.4), .02, 1.4); fer(.03, .22, 6); P_('m1', 2.0, 22); bip(T0, .16, 980); tic(T0, .7); P_('h1', 1.66); ding(D['A2'] + .66, .22)
P_('n1', 1.54, 22); choc(D['A3'], .9, 38); pose(gong(44, .8), VX['n1'] + 2.0, .34); choc(VX['n1'] + 2.0, 1.0, 42); fer(D['A4'] + .05, .30, 8); fer(D['A4'] + .8, .22, 6)
P_('i1', 1.56, 20); P_('h2', 1.62)
# --- JE VEUX JOUER À UN JEU
a = D['C1']; choc(a, 1.4, 34); P_('m2', 1.95, 22, .06); grince(a + .95, .5, .10, 230); montee(a + .6, 1.4, .16, 50, 800); P_('h3', 1.64); toc(D['C2'] + .34, .55)
P_('m3', 1.85, 22); choc(D['C3'] + .02, 1.0, 40); clou(D['C4'] + .02, .25); [bulle(D['C4'] + .25 + .13 * k, .16) for k in range(7)]; coule(D['C4'], D['C5'], .05); P_('h4', 1.64)
a = D['D1']; choc(a, 1.5, 34); bip(a + .02, .14, 1500); bip(a + .55, .14, 1500); P_('n2', 1.56, 22); souffle(D['D2'] + .10, .30, .10); ding(D['D2'] + 1.1, .18)
# --- LA SCIE
a = D['D3']; clou(a + .22, .5); griffe(a + .24, .4, .16); choc(a + .02, 1.1, 40); P_('m4', 1.88, 22); P_('h5', 1.64); toc(D['D4'] + .3, .4)
a = D['D5']; [pose(br(.17, 900, 5200)[:len(u(.17))] * np.sin(np.pi * u(.17) / .17) ** .7 * (.6 + .4 * np.sign(np.sin(2 * np.pi * 90 * u(.17)))), a + .05 + .2095 * k, .34 if k % 2 else .24) for k in range(7)]; toc(a + 1.50, .5); P_('n3', 1.66, 22)
# --- PERSONNE NE MANGE DANS MON JEU
a = D['E1']; choc(a, 2.2, 28); P_('m5', 2.10, 24, .08); pose(boum(22, 1.6, 2.0), a, 1.6); tonnerre(a + .1, .5, 1.4); neon_(a, D['F2'], .022)
a = D['E2']; [os_(a + .12 + .13 * k, .40 + .03 * k) for k in range(9)]; grince(a + .15, 1.1, .16, 120); choc(a + 1.25, 1.9, 28); pose(boum(20, 1.5, 2.0), a + 1.25, 1.6); fer(a + .4, .16, 8); P_('i2', 1.62, 20)
P_('n4', 1.60, 22); a = D['E3']; grince(a + .3, .8, .06, 90); coeur(a + .2, 3, .5); a = D['E4']; clou(a + .30, .7); lame(a + .32, D['E5'] - .02, .085); choc(a + .40, 1.2, 40)
P_('n5', 1.76, 24); choc(VX['n5'] + .70, 1.8, 30)
a = D['F0']; pouf_(a + .22, .5); toc(a + .22, .6); toc(a + .34, .25); P_('h6', 1.76)
# --- LE COUP : sec, lourd, sans musique
a = D['F1']; [(choc(a + .04 + .27 * k, 1.0 + .3 * k, 34), fer(a + .06 + .27 * k, .12, 3)) for k in range(3)]; lame(a, D['F2'] + .07, .16, 700, 1100); montee(a + .1, .72, .30, 40, 900)
a = D['F2'] + .07; clou(a, 1.4); choc(a, 2.0, 40); vlan(a, .7); griffe(a + .02, .62, .30); lame(a + .02, D['F3'], .12, 1100, 500)
a = D['F3']; fouet(a + .20, 1.3, .22); toc(a + .14, .9); choc(a + .16, 1.2, 46); os_(a + .30, .5)
a = D['F4'] + .24; fouet(a - .02, 2.0, .26); vlan(a, 1.9); choc(a, 3.0, 26); os_(a + .012, 1.0); pose(boum(20, 1.6, 2.0), a, 2.4); toc(a, 1.2); [toc(a + .16 + .05 * k, .30 - .03 * k) for k in range(6)]
a = D['K1']; pose(boum(17, 1.6, 1.8), a, 1.3)
a = D['F5'] + .30; fouet(a - .04, 1.6, .28); choc(a, 2.9, 24); clou(a, 1.2); debris(a + .02, 26, .85); plouf(a + .03, .55); pose(boum(18, 1.5, 2.0), a, 2.0)
a = D['F6']; [clou(a + .18 * (.80 ** k) * k + .06, .30 * .74 ** k) for k in range(6)]; goutte_(a + .40, .16); souffle(a + .26, .32, .13); ding(a + .78, .20)
# --- LES CHAÎNES
P_('i3', 1.60, 20); fer(D['G1'] + .1, .16, 5); P_('h7', 1.66); a = D['G2']; fer(a + .35, .22, 5); [clou(a + 1.06 + e, .55) for e in (0, .09, .17)]; fer(a + 1.10, .5, 14); choc(a + 1.08, .6, 60)
P_('i4', 1.60, 20); P_('h8', 1.66); ding(D['G4'] + 2.1, .20); souffle(D['G4'] + 1.78, .30, .10)
# --- À TOI DI JOUER
a = D['G5']; choc(a, 1.5, 34); [fer(a + .15 + .32 * k, .26, 6) for k in range(4)]; P_('m6', 1.90, 22); a = D['G6']; grince(a + .3, .5, .05, 260); coeur(a + .1, 3, .42)
a = D['G8']; fouet(a + .82, 1.1, .3); toc(STOP, 1.4); clou(STOP, .6); choc(STOP, 1.3, 44); bip(STOP + .04, .20, 1900)
P_('h9', 1.74); bip(RE, .20, 980); choc(RE, 1.0, 40); [(tic(RE + k, .5), bip(RE + k, .07, 1250)) for k in range(1, 2)]
a = D['H2']; choc(a, 1.4, 34); fer(a + .02, .3, 6); grince(a + .02, .34, .14, 300)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-900:] *= np.linspace(1, 0, 900)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
