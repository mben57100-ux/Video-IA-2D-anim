# Son de l'hadj 13 (Le taxi de minuit, version courte) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 11)
# Peu de bruits, mais lourds : moteur, vent ; un panneau, un seul vrai coup suivi d'un silence, puis la gorgée de thé.
_t = open('../hadj-11-silbon/son.py').read(); _t = _t[:_t.index("# --- DANS L'OREILLE")]; exec('\n'.join(l for l in _t.split('\n') if not l.startswith('for c in (2.42')))
from montage import PL as D
def demon(k):      # le chauffeur : bien articulé devant, grave derrière ; énorme quand il se fâche, tout petit quand il supplie
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    G = k in ('c3', 'c2'); a, b, c = h(.84 if G else .96, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.58 if G else .66, ',lowpass=f=700'), h(.45 if G else .5, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = {1: 1.0, 0: .5}[G] * (.35 if k in ('c7', 'c8', 'c10') else 1); o = a[:m] + .28 * q * b[:m] + .20 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.62, e=18, r=0): e = min(e, 18); s = demon(k) if k[0] == 'c' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
def moteur(a, b, g=.10, f=74): d = b - a; x = u(d); w = 2 * np.pi * np.cumsum(f * (1 + .05 * np.sin(2 * np.pi * .7 * x))) / R; pose((np.sign(np.sin(w)) * .30 + .5 * np.sin(w / 2) + br(d, 60, 500)[:len(x)] * .7 * (.7 + .3 * np.sin(w / 2))) * np.minimum(1, x / .06) * np.minimum(1, (d - x) / .06), a, g)
def klaxon(a, d=.5, g=.2): x = u(d); pose((np.sign(np.sin(2 * np.pi * 392 * x)) * .5 + np.sign(np.sin(2 * np.pi * 494 * x)) * .5) * np.minimum(1, x / .01) * np.minimum(1, (d - x) / .03), a, g)
for c in 'A2 A4 B2 C2 C3 C5 C6 R1 R3 D2 E3 E7 E8 E8c G2 G3 G4'.split(): fouet(D[c] + .01, .18)
E1, F1 = D['E1'] + .26, D['F1b'] + .05
moteur(0, D['B1'], .10); moteur(D['B1'], D['B2'], .22, 92); moteur(D['B2'], D['D5'] + .68, .075); moteur(D['D6'], E1, .09, 80); moteur(E1, D['E9'] + .50, .14, 96); moteur(D['E9c'], F1, .10, 96)
ragots(D['B1'], D['B2'], lambda d: vent(d), .12); ragots(E1, D['E9'] + .5, lambda d: vent(d), .09); ragots(D['E9b'], F1 + .9, lambda d: vent(d), .06); ragots(D['G1'], D['G5'], lambda d: vent(d), .05)
# --- L'ACCROCHE
pose(boum(26, .8, 3), .02, 1.3); choc(.02, 1.2, 42); P_('i1', 1.74); montee(1.2, .75, .14, 60, 900); ding(1.5, .18); P_('h1', 1.72); [tic(2.0 + .24 * k, .10) for k in range(18)]
a = D['A3']; grince(a + .04, .45, .14, 180); P_('c1', 1.95); choc(a + .67, 1.4, 36); tonnerre(a + .7, .35, .9); P_('h2', 1.70)
a = D['B1']; klaxon(a + .65, .22, .05); tonnerre(a + .1, .4, 1.4); P_('n1', 1.62); P_('n2', 1.60)
a = D['C1']; P_('c2', 1.95); choc(a + .05, 1.4, 36); P_('h3', 1.72); ding(D['C2'] + 1.64, .28); P_('i2', 1.72); bip(D['C3'] + .07, .14, 900); bip(D['C3'] + .22, .14, 640)
a = D['C4']; P_('c3', 2.02, 18, .05); choc(a + .02, 1.9, 30); pose(boum(22, 1.2, 2.2), a + .02, 1.1); tonnerre(a + .05, .6, 1.0)
P_('i3', 1.72); bip(D['C5'] + .1, .16, 1500); ding(D['C5'] + .54, .28); P_('h4', 1.70)
# --- LE TRAJET
P_('h12', 1.74); souffle(D['R1'] + .02, .25, .08); a = D['R2']; P_('c9', 1.95); choc(a + .02, 1.5, 34); grince(a + .1, .4, .08, 200); tonnerre(a + .9, .4, 1.1); P_('h13', 1.76); toc(D['R3'] + .2, .4)
# --- LE PETIT, PUIS LE THÉ
a = D['D1']; P_('c4', 1.98); choc(a, 1.1, 42); griffe(a + .55, .5, .20); montee(a + .1, 1.8, .14, 60, 1000); P_('h5', 1.74); pose(br(.25, 900, 4000) * np.sin(np.pi * u(.25) / .25), D['D2'] + .95, .16); P_('i4', 1.90)
a = D['D4']; fouet(a + .15, 1.2, .3); verre_(a + .52, 5, .4); toc(a + .53, .35); P_('c5', 2.0); P_('h6', 1.80)
a = D['D5'] + .74; choc(a, 2.2, 27); pose(boum(20, 1.8, 1.7), a, 1.7); [cogne(a + .30 + .52 * k, 38, .9) for k in range(3)]; P_('n3', 1.66); montee(D['D6'], 1.25, .26, 50, 1300)
# --- LE TOIT
choc(E1, 2.8, 24); pose(boum(20, 1.4, 2.0), E1, 2.0); debris(E1 + .01, 28, .9); toc(E1 + .01, 1.); grince(E1 + .04, .4, .2, 260); [toc(E1 + .34 + .13 * k, .5 - .06 * k) for k in range(5)]
P_('n6', 1.72); a = D['E3']; klaxon(a + .25, .25, .08); klaxon(a + .6, .4, .08); pneu(a + 1.0, .45, .10)
a = D['E5']; P_('n5', 1.85); fouet(a + .05, 1.4, .3); montee(a + .05, 1.0, .28, 80, 2200); souffle(a + .70, .4, .7)
a += 1.08; vlan(a, 1.9); choc(a, 3.0, 25); os_(a + .01, .8); pose(boum(22, 1.5, 2.0), a, 1.8); pose(gong(62, 1.8), a, .9); pose(gong(93, 1.4), a + .01, .6)
a = D['E6']; P_('c8', 1.95); [ding(a + .20 + .33 * k, .08) for k in range(6)]; grince(a + .1, .5, .07, 150)
a = D['E6b']; P_('n7', 1.85); montee(a + .03, .92, .30, 60, 1500); pose(br(.95, 200, 1800) * np.linspace(0, 1, len(u(.95))) ** 2.2, a + .03, .55); fouet(a + .93, 2.2, .34); choc(a + .96, 1.2, 40)
a = D['E6c'] + .60; montee(a - .35, .34, .24, 200, 2000); toc(a, 1.2); vlan(a, .9); choc(a, 2.5, 28); pose(boum(22, 1.2, 1.9), a, 1.6); debris(a + .03, 10, .35)
P_('i9', 1.80); a = D['E7']; pneu(a + .1, .5, .11); pneu(a + 1.15, .55, .11); klaxon(a + .65, .22, .07)
[(fouet(D['E8'] + .03 + .185 * k, .5, .12)) for k in range(10)]; P_('h10', 1.74); P_('c7', 1.95); P_('h8', 1.84)
# --- LE COUP : sec, lourd, sans musique
a = D['E9']; souffle(a + .02, .30, .35); grince(a + .10, .22, .06, 120); a += .50; fouet(a - .12, 2.0, .24); vlan(a, 2.0); choc(a, 3.0, 25); os_(a + .012, 1.1); pose(boum(18, 1.8, 1.8), a, 2.6); toc(a, 1.2)
a = D['E9b'] + .46; toc(a, .8); choc(a, 1.9, 34); debris(a + .01, 14, .5); [(toc(a + x, g), choc(a + x, g, 44)) for x, g in ((.17, .5), (.30, .32), (.40, .2))]; grince(a + .1, .35, .06, 240)
a = D['E9c'] + .30; verre_(a, 3, .16); toc(a, .45); souffle(a + .46, .34, .17); ding(a + .9, .16)
a = F1; pneu(a, 1.0, .40); klaxon(a + .05, .5, .05); choc(a + .98, 1.0, 50)
for x, g in ((D['B1'] + .4, .7), (D['R2'] + .1, .5), (E1 + .2, .4), (D['E6'] + .5, .3), (D['E8c'] + .5, .45), (D['E9b'] + .1, .5), (D['G2'] + .1, .3)): pose(boum(24, 1.6, 1.4), x, g); pose(br(1.4, 60, 700) * np.exp(-u(1.4) * 2.6), x + .02, g * .5)   # le volcan
# --- UNE ÉTOILE, PUIS LE RESTO
a = D['G1']; [bip(a + .25 + .22 * k, .05, 1900) for k in range(5)]; P_('i6', 1.74); ding(a + 1.35, .45); P_('c10', 1.90); P_('h9', 1.76); P_('h11', 1.74)
pose(sum(np.sin(2 * np.pi * f * u(.5)) for f in (62, 71, 83)) * np.sin(np.pi * u(.5) / .5) * (.5 + .5 * np.sin(2 * np.pi * 13 * u(.5))), D['G3'] + 1.4, .14); P_('i7', 1.76)
a = D['G5']; [(toc(a + .10 + .24 * k, 1.1), cogne(a + .10 + .24 * k, 150, .9)) for k in range(3)]; grince(a + .55, .4, .10, 240); choc(a + .88, 1.0, 40); pose(boum(26, .9, 3), a + .94, 1.2); P_('i8', 1.76); montee(D['G6'] + 1.1, .95, .16, 60, 1000)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-900:] *= np.linspace(1, 0, 900)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
