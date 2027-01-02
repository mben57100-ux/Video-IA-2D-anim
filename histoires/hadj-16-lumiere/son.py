# Son de l'hadj 16 (Éteins la lumière !) : python3 son.py sortie.wav bus.npy   (boîte à outils : sons des épisodes 02, 11 et 15)
# Une maison calme ; clics d'interrupteur, grésillement électrique, compteur qui s'emballe ; un seul vrai coup, puis l'ampoule qui se dévisse.
_t = open('../hadj-11-silbon/son.py').read(); _t = _t[:_t.index("# --- DANS L'OREILLE")]; exec('\n'.join(l for l in _t.split('\n') if not l.startswith('for c in (2.42')))
from montage import PL
D = PL; BAT = (.55, .98, 1.40, 1.80, 2.18)      # mêmes instants que dans scene3d.js
def demon(k):      # le fantôme : théâtral et net devant, transformateur électrique derrière ; énorme quand il menace, minuscule une fois dévissé
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k in ('f1', 'f4'); petit = k == 'f5'; a, b, c = h(.84 if G else 1.42 if petit else .94, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4' if not petit else ',equalizer=f=2600:t=q:w=1.2:g=3'), h(.56 if G else .66, ',lowpass=f=700'), h(.92, ',highpass=f=900,lowpass=f=3400'); m = min(map(len, (a, b, c))); q = 1.4 if G else 0 if petit else .7
    gr = .75 + .25 * np.sign(np.sin(2 * np.pi * 100 * np.arange(m) / R)); o = a[:m] + .22 * q * b[:m] + (.0 if petit else .07) * np.tanh(c[:m] * 6) * gr; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.55, e=18, r=0): s = demon(k) if k[0] == 'f' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, min(e, 18))
def clac(a, g=.9): tic(a, g * 1.1); toc(a + .004, g * .9); pose(br(.03, 900, 5000) * np.exp(-u(.03) * 90), a + .012, g * .5)      # interrupteur
def zzt(a, g=.3, d=.22): x = u(d); s = np.sign(np.sin(2 * np.pi * 100 * x)) * .4 + br(d, 2000, 9000)[:len(x)] * (.5 + .5 * np.sign(np.sin(2 * np.pi * 47 * x + 3 * np.sin(61 * x)))); pose(s * np.exp(-x * 11), a, g); pose(br(.02, 3000, 12000) * np.exp(-u(.02) * 120), a, g * 1.6)      # arc électrique
def allume(a, g=1.): zzt(a - .03, .34 * g); [ding(a + .01 + .018 * i, .09 * g) for i in range(4)]; pose(boum(58, .4, 7), a, .7 * g)
def ronfle(a, b, g=.012): ambiance(a, b, lambda d: (np.sin(2 * np.pi * 100 * u(d)) + .5 * np.sin(2 * np.pi * 200 * u(d)) + .25 * np.sin(2 * np.pi * 300 * u(d))) * g)
def piece(a, b, g=.03): ambiance(a, b, lambda d: (br(d, 60, 380)[:len(u(d))]) * g)
def vent_(a, b, g=.03): ambiance(a, b, lambda d: br(d, 200, 900)[:len(u(d))] * (.6 + .4 * np.sin(2 * np.pi * .35 * u(d))) * g)
def visse(a, d=.22, g=.3): x = u(d); w = 2 * np.pi * np.cumsum(720 + 520 * np.sin(np.pi * x / d)) / R; pose((np.sin(w) * .4 + np.sign(np.sin(w * .5)) * .12 + br(d, 2500, 8000)[:len(x)] * .5) * np.sin(np.pi * x / d) ** .6, a, g); [tic(a + d * k / 6, .22) for k in range(6)]
def tissu(a, d=.5, g=.3): x = u(d); pose(br(d, 400, 4500)[:len(x)] * np.sin(np.pi * x / d) ** .7 * (.7 + .3 * np.sin(2 * np.pi * 14 * x)), a, g)
piece(0, D['FIN'] - .05); vent_(0, D['FIN'] - .05, .018); ronfle(.35, D['D1'] + .62); ronfle(D['D2'] + .48, D['D3'] + .34); ronfle(D['D6'], D['H5'] + .15)
for c in 'A2 A3 B1 B2 B3 C1 C2 C4 D2 D5 D6 D7 E1 E2 F1 F2 G1 G4 H1 H4 I1 J1'.split(): fouet(D[c] + .02, .20)
# --- L'ACCROCHE : une respiration, et tout s'allume
souffle(.02, .34, .16); grince(.02, .3, .08, 130); allume(.34, 1.5); choc(.35, 1.7, 34); pose(boum(26, 1.2, 2.4), .35, 1.2); P_('h1', 1.70); ding(1.44, .15)
a = D['A2']; choc(a, 1.2, 36); [allume(a + .22 * k, .55) for k in range(1, 4)]; P_('n1', 1.56, 22); glou(D['A3'] + .95, .25) if 'glou' in globals() else souffle(D['A3'] + .95, .28, .10)
a = D['B1']; pas_(a - .02, a + .34, .11, .5); P_('i1', 1.60, 20); P_('h2', 1.64); toc(D['B3'] + .28, .35)
# --- IL SORT LE GRAND JEU
a = D['C1']; choc(a - .03, 1.0, 32); pose(boum(22, 1.5, 2.0), a, .8); P_('f1', 2.0, 22, .07); tissu(a + .05, .7, .2); tonnerre(a + .1, .35, 1.4)
a = D['C2']; montee(a, .42, .16, 80, 900); tic(a + .41, 1.0); allume(a + .42, 1.3); choc(a + .42, .8, 50); bip(a + .60, .10, 1900); [allume(a + .42 + .13 * k, .4) for k in range(1, 4)]
a = D['C3']; clac(a + .02, .5); x = a + .05; p = .13
while x < D['C4'] - .03: tic(x, .30); bip(x, .03, 2100); x += p; p = max(.028, p * .86)
montee(a + .1, 1.1, .24, 110, 1500); sirene(a + .25, .9, 600, .07)
P_('h3', 1.66); pas_(D['C4'] + .05, D['C4'] + 1.9, .436, .35); toc(D['C4'] + .25, .45); toc(D['C4'] + 1.12, .45)
# --- CLIC. CLIC.
a = D['D1']; fouet(a + .58, .5); clac(a + .62, 1.5); pose(boum(40, .5, 5), a + .64, .6)
a = D['D2']; tic(a + .47, .9); allume(a + .48, 1.2); a = D['D3']; fouet(a + .30, .5); clac(a + .34, 1.5)
a = D['D5']; [(allume(a + b, 1.1), tic(a + b - .01, .8)) if i % 2 == 0 else (fouet(a + b - .04, .4), clac(a + b, 1.5)) for i, b in enumerate(BAT)]; [ding(a + 2.45 + .12 * k, .06) for k in range(2)]
P_('f2', 1.94, 22); grince(D['D6'] + .05, .4, .05, 260); P_('h4', 1.66); toc(D['D7'] + .22, .4)
# --- CENT ANS
a = D['E1']; choc(a, 1.5, 32); pose(gong(46, .8), a + .05, .30); P_('f3', 1.94, 22, .08); P_('h5', 1.68); choc(D['E2'] + .84, .9, 46); a = D['E3']; [tic(a + .18 + .22 * k, .20) for k in range(4)]; grince(a + .5, .3, .07, 420)
# --- LE FRIGO
a = D['F1']; grince(a + .22, .5, .14, 210); pose(boum(70, .2, 14), a + .24, .5); ronfle(a + .3, D['F3'] + .24, .03); [ding(a + .55 + .07 * k, .08) for k in range(4)]; tissu(a + .05, .4, .14); P_('h6', 1.70)
a = D['F3']; fouet(a + .20, 1.1, .2); toc(a + .10, .6); vlan(a + .24, 1.2); choc(a + .24, 1.1, 48); [ding(a + .28 + .05 * k, .13) for k in range(5)]
# --- LE CHARGEUR
P_('i2', 1.62, 20); a = D['G2']; montee(a + .05, 1.2, .10, 60, 500); ronfle(a, D['G3'], .03); [bip(a + .12 + .42 * k, .05, 900) for k in range(3)]; choc(a + .02, .8, 40)
a = D['G3']; coeur(a + .1, 1, .5); [tic(a + .66 + .03 * k, .8 - .15 * k) for k in range(4)]; ding(a + .665, .30); griffe(a + .67, .16, .12)
a = D['G4']; choc(a, 1.9, 28); pose(boum(20, 1.8, 1.8), a, 1.6); P_('h7', 1.74); tonnerre(a + .2, .4, 1.6)
# --- LE COUP
a = D['H1']; choc(a, 1.4, 34); P_('f4', 2.1, 24, .08); tissu(a + .7, .8, .5); montee(a + .55, 1.0, .34, 50, 1100); ronfle(a + .6, D['H2'] + .26, .05)
a = D['H2'] + .26; fouet(a - .02, 1.8, .24); vlan(a, 1.3); choc(a, 2.7, 27); pose(boum(20, 1.6, 2.0), a, 2.2); [ding(a + .01 + .03 * k, .10) for k in range(3)]; grince(a + .30, .5, .09, 340)
for x in (.10, .48, .86): visse(D['H3'] + x, .22, .42); zzt(D['H3'] + x + .02, .20, .16)
a = D['H5'] + .16; bulle(a, .9); toc(a, 1.0); choc(a, 1.0, 52); zzt(a, .35); pose(np.sin(2 * np.pi * np.cumsum(400 * np.exp(-u(.7) * 5) + 40) / R) * np.exp(-u(.7) * 4), a + .02, .6); tissu(a + .10, .8, .45); pouf_(a + .55, .6)
P_('h8', 1.76); ding(D['H4'] + 1.95, .2); P_('f5', 1.86, 22); P_('h9', 1.74); clac(D['I2'] + 1.38, 1.0)
# --- LA NUIT
toc(D['J1'] + .02, .25); P_('i3', 1.60, 20); P_('h10', 1.72); souffle(D['J2'] + 2.0, .36, .12)
a = D['J3']; bip(a + .42, .14, 1700); bip(a + .48, .12, 2200); fouet(a + 1.40, .9, .24); clac(a + 1.42, 1.9); toc(a + 1.42, .9); choc(a + 1.42, .7, 60)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-900:] *= np.linspace(1, 0, 900)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
