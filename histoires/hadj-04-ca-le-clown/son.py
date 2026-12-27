# Son de l'hadj 04 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
from montage import VX
def demon(k):      # voix du clown : bien articulée devant, jumelles graves filtrées derrière ; plus énorme quand il est géant ; naturelle quand il vend ses ballons
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    if k == 'c8': return voix(k)
    G = k in ('c6', 'c7'); a, b, c = h(.80 if G else .92, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.55 if G else .64, ',lowpass=f=700'), h(.42 if G else .48, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = 1.6 if G else 1; o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.38, e=14, r=0): s = demon(k) if k[0] == 'c' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
def ragots(a, b, f, g): ambiance(a, b, lambda d: f(d) * g)
def impact_(a, g=1.): pose(br(.03, 1500, 10000), a, g); frappe(a, 52, 1.7 * g); pose(gong(45, .6), a + .01, .25 * g)
def pouet(a, g=.25, f=390): x = u(.26); w = 2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(np.pi * x / .26))) / R; pose((np.sign(np.sin(w)) * .5 + np.sin(2 * w)) * np.sin(np.pi * x / .26) ** .5, a, g)       # nez de clown
def boite(a, L, g=.10, e=.21): [pose(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * h_ * u(.9)) * np.exp(-u(.9) * q) for h_, q in ((1, 5), (3, 9), (5.4, 16))), a + k * e, g) for k, m in enumerate(L)]      # boîte à musique
def elastique(a, d=.3, g=.4): x = u(d); pose(np.sin(2 * np.pi * np.cumsum(120 + 900 * (x / d) ** 2 + 60 * np.sin(2 * np.pi * 26 * x)) / R) * np.minimum(1, x / .02) * (1 - x / d) ** .3, a, g)
def souffle(a, d=1., g=.4): x = u(d); pose(br(d, 300, 3500)[:len(x)] * np.sin(np.pi * x / d) ** 1.5, a, g)
for c in (1.75, 3.05, 4.98, 7.55, 13.68, 18.45, 22.6, 24.95, 28.4, 30.0, 34.05, 35.65, 36.6, 40.4, 48.45, 61.2, 62.95): fouet(c, .28)
AVE = [74, 75, 78, 74, 70, 69, 66, 69, 74, 75, 78, 81]
# --- ACCROCHE
ragots(0, 18.2, lambda d: pluie(d, .06), 1); N_(1, VX['n1'], 1.34); fouet(.10, .8, .3); cogne(.02, 40, 1.6); pose(gong(45, .9), .03, .3); ambiance(0, 5, vent); boite(1.7, AVE[:6], .06); montee(3.3, .95, .45, 60, 900); P_('c1', 1.55, 20); tonnerre(4.18, 1.1, 1.0); cogne(4.20, 32, 2.0); P_('h1', 1.40)
# --- LA CLAQUETTE
ragots(6.15, 18.2, lambda d: vent(d), .8); tonnerre(6.35, .9, 1.6); N_(2, VX['n2'], 1.30); [tch(a, .4) for a in (6.6, 7.1)]; [goutte(7.7 + .22 * k, .25) for k in range(5)]; glisse(8.1, .22); plouf(8.76, .9); goutter(9.4, 11, .3, .35); battement(9.55, .9); battement(10.2, 1.0); N_(3, VX['n3'], 1.32); cogne(9.98, 38, 1.0); boite(10.0, AVE[:5], .08)
fouet(11.2, 1., .3); cogne(11.18, 36, 1.8); eclairs(11.2, 11.5, 3, .15); P_('c2', 1.6, 20); pouet(12.25, .10); P_('h2', 1.42)
# --- LE BRAS
montee(15.75, .25, .3); elastique(15.98, .30, .5); fouet(16.12, 1.2, .3); pose(br(.09, 700, 7000) * np.exp(-u(.09) * 45), 16.23, 1.2); cogne(16.23, 60, 1.2); N_(4, VX['n4'], 1.36); frappe(17.18, 70, 1.0); sable(17.2, .95, .6); plouf(17.25, .4); montee(17.3, .85, .4, 80, 700); cogne(18.16, 40, 1.5)
# --- L'EGOUT
goutter(18.4, 32, .22, .30); ragots(18.4, 59.4, salle, 1.2); plouf(18.62, 1.2); cogne(18.64, 52, 1.2); P_('h3', 1.42); boite(19.3, AVE, .07); murm = [pouet(20.35, .08, 300)]
galop(20.65, 21.35); os_(20.7, .4); fouet(21.45, 1., .35); plouf(21.64, .9); cogne(21.64, 40, 1.6); P_('c3', 1.6, 20)
montee(22.75, 1.05, .55, 60, 1700); N_(5, VX['n5'], 1.50, 18); [fouet(a, .6, .16) for a in (22.95, 23.15, 23.32, 23.46, 23.58, 23.68)]; eclairs(22.8, 23.8, 8, .15); cogne(23.82, 28, 1.5); pose(gong(33, 1.), 23.84, .22); ambiance(23.9, 26.8, feu); tonnerre(24.36, 1.1, 1.0); os_(24.42, .6); os_(24.62, .5)
P_('h4', 1.42)
# --- LA FACTURE
pouf_(26.62, .8); pouf_(26.84, 1.); fouet(26.95, .8, .3); ding(27.18, .5); ding(27.30, .4); N_(6, VX['n6'], 1.34); [pose(br(.12, 900, 6000) * np.sin(np.pi * u(.12) / .12) ** 2, a, .18) for a in np.arange(27.0, 31.8, .31)]; fouet(28.48, 1., .25); P_('h5', 1.45)
N_(7, VX['n7'], 1.32); battement(30.05, .9); montee(30.0, .55, .5, 60, 1300); cogne(30.55, 34, 2.4); pose(gong(45, .9), 30.56, .35); aura_(30.5, 34, .15); eclairs(30.6, 32, 9, .16)
# --- SUBSTITUTION
P_('c4', 1.5, 18); galop(31.95, 32.85); fouet(33.0, 1.1, .4); montee(32.9, .65, .5, 90, 1500); pose(br(.05, 1500, 9000), 33.60, 1.2); os_(33.60, 1.); pouf_(33.62, 1.2); ding(33.64, .6); N_(8, VX['n8'], 1.36); pschit(34.3, 1.3, .16); P_('c5', 1.6, 20); pouet(35.60, .16)
# --- TELEPORTATION
N_(9, VX['n9'], 1.34); montee(36.65, .95, .3, 200, 1800); aura_(36.6, 37.6, .13); tele_(37.62, 1.3); tele_(37.96, 1.3); fouet(37.97, .8, .2); P_('h6', 1.45); battement(38.9, .7)
fouet(39.52, 1.6, .35); choc = lambda a, g=1., f=46: (pose(br(.02, 1800, 12000), a - .012, g * .9), frappe(a, f, 2.0 * g), pose(boum(f * .62, .9, 5), a, 1.3 * g)); choc(39.60, 1.5, 36); bullet(39.62, .5, .4); aura_(39.3, 44, .11); cogne(40.32, 44, 1.6); debris(40.32, 8, .5)
# --- SOUFFLE DU THE
souffle(40.5, .9, .5); coule(40.6, 44.0, .20); montee(41.2, 1.1, .5, 80, 1400); P_('h7', 1.48); verre = [goutte(40.8 + .13 * k, .2) for k in range(9)]
fouet(42.50, 1.9, .5); coule(42.45, 43.8, .5, 300, 8000); plouf(42.60, 1.0); choc(42.92, 1.7, 34); plouf(42.95, 1.6); pose(gong(57, .9), 42.93, .4); [fouet(a, .8, .2) for a in (43.15, 43.38, 43.6)]; cogne(43.95, 46, 1.2)
# --- LE GEANT
montee(44.15, 1.2, .7, 30, 420); N_(10, VX['n10'], 1.38); [cogne(44.3 + .24 * k, 48 - 4 * k, 1. + .15 * k) for k in range(5)]; [os_(a, .5) for a in (44.45, 44.8, 45.1)]; tonnerre(45.1, 1., 1.6); aura_(44.2, 47.6, .16); P_('c6', 1.7, 22, .18); montee(46.6, 1.0, .7, 50, 900); fouet(47.35, 1.5, .5)
# --- LE TEMPS S'ARRETE
P_('h8', 1.9, 26); BRUT = 0; pose(gong(110, 1.6), 48.12, .5); cogne(48.12, 30, 2.0); x_ = u(.9); pose(np.sin(2 * np.pi * np.cumsum(900 * np.exp(-x_ * 4) + 40) / R) * np.exp(-x_ * 2.4), 48.10, .7)
[pose(br(.012, 1800, 7000), a, .45) for a in np.arange(48.6, 51.3, .5)]; N_(11, VX['n11'], 1.34); [pose(br(.16, 900, 5000) * np.sin(np.pi * u(.16) / .16) ** 2 * (1 + np.sin(2 * np.pi * 30 * u(.16))), a, .30) for a in (49.35, 49.62, 49.9)]; souffle(50.45, .5, .2); ding(50.95, .2)
# --- LA GIFLE
x_ = u(.4); pose(np.sin(2 * np.pi * np.cumsum(60 + 1100 * (x_ / .4) ** 3) / R) * (x_ / .4), 51.35, .6); cogne(51.76, 34, 2.0); aura_(51.7, 55.3, .16); P_('h9', 1.5, 13); elastique(51.95, .7, .4); montee(51.9, .95, .6, 60, 1200); [cogne(51.95 + .22 * k, 52 - 5 * k, .8 + .15 * k) for k in range(5)]
P_('c7', 1.6, 20, .12); battement(53.2, .8); battement(53.9, .9); montee(54.0, 1.25, .8, 60, 2600); fouet(55.12, 2.2, .7)
pose(br(.05, 900, 12000) * np.exp(-u(.05) * 40), 55.30, 3.0); choc(55.30, 2.0, 30); pose(boum(26, 1.2, 3), 55.30, 2.); pose(gong(38, .9), 55.31, .5); tonnerre(55.33, 1.2, 1.6)
[(pose(br(.03, 1500, 10000), 55.3 + x, 1.1 * q), pose(boum(62 - 6 * k, .35, 9), 55.3 + x, 1.3 * q)) for k, (x, q) in enumerate(((.18, 1.2), (.32, .9)))]; montee(56.2, .62, .4, 200, 3000)
# --- LA LUNE
cogne(57.01, 28, 2.8); choc(57.01, 1.5, 32); debris(57.03, 16, .7); N_(12, VX['n12'], 1.40); x_ = u(1.3); pose(np.sin(2 * np.pi * np.cumsum(500 + 1500 * x_ / 1.3) / R) * np.minimum(1, x_ / .03) * (1 - x_ / 1.3), 57.05, .22); fouet(58.4, 1.2, .4); choc(58.62, 1.3, 40); pouf_(58.64, 1.2); debris(58.66, 9, .4); pouet(58.95, .16, 280)
# --- LE MATIN
oiseau = lambda a, f: pose(np.sin(2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(2 * np.pi * 17 * u(.18)))) / R) * np.sin(np.pi * u(.18) / .18) ** 2, a, .06)
[oiseau(a, f) for a, f in ((59.6, 3100), (59.85, 3500), (61.0, 2900), (62.8, 3300), (63.9, 3000), (65.0, 3500))]; pose(br(6.3, 80, 500)[:int(6.3 * R)] * .05, 59.55); P_('c8', 1.45, 16); P_('h10', 1.45, 16); [pose(br(.10, 900, 6000) * np.sin(np.pi * u(.10) / .10) ** 2, a, .2) for a in (61.25, 61.35)]; N_(13, VX['n13'], 1.32); [tch(a, .35) for a in (63.3, 63.95, 64.6, 65.2)]; pouet(65.62, .14)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
