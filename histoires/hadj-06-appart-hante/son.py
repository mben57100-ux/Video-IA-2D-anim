# Son de l'hadj 06 (synthèse + voix) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 02)
_s = open('../hadj-02-hammam-minuit/son.py').read(); _s = _s[:_s.index('# --- ACCROCHE')]; exec('\n'.join(l for l in _s.split('\n') if not l.startswith('for c in (1.6')))
from montage import VX
def demon(k):      # voix du jnoun : bien articulée devant, jumelles graves derrière ; énorme quand il est géant ; naturelle et piteuse au matin
    def h(p, f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voix/{k}.wav', '-af', f'rubberband=pitch={p}' + f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
    if k == 'j4': return voix(k)
    G = k == 'j3'; a, b, c = h(.80 if G else .90, ':formant=preserved,equalizer=f=2800:t=q:w=1.2:g=4'), h(.55 if G else .62, ',lowpass=f=700'), h(.42 if G else .47, ',lowpass=f=400'); m = min(map(len, (a, b, c))); q = 1.5 if G else 1; o = a[:m] + .30 * q * b[:m] + .24 * q * c[:m]; return np.tanh(o / np.abs(o).max() * 1.6)
def P_(k, g=1.38, e=14, r=0): s = demon(k) if k[0] == 'j' else voix(k); dire(rev(s, .8, r) if r else s, VX[k], g, e)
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
for c in (2.58, 4.38, 5.6, 6.78, 10.06, 12.52, 15.0, 16.76, 25.6, 29.6, 35.02, 37.9, 40.15, 42.76, 50.0, 53.36, 55.12, 56.7, 58.88): fouet(c, .28)
AVE = [74, 75, 78, 74, 70, 69, 66, 69, 74, 75, 78, 81]
# --- ACCROCHE : la porte, le monstre derrière
N_(1, VX['n1'], 1.46, 24); cogne(.02, 40, 1.1); ragots(0, 15, lambda d: vent(d), .55); os_(.22, .5); grince(.3, .7, .06); montee(1.05, .9, .35, 60, 700); P_('h1', 1.45); N_(2, VX['n2'], 1.32)
[tch(a, .35) for a in (4.55, 4.95, 5.35)]; griffe(5.88, .50, .30); cogne(6.42, 44, .9); trotte(6.8, 8.6, .12); N_(2.5, VX['n2b'], 1.36); boite(7.1, AVE[:5], .05)
# --- LE PLAFOND
montee(8.25, .42, .5, 60, 1500); fouet(8.62, 1.2, .35); choc(8.80, 1.2, 36); debris(8.82, 7, .4); eclairs(8.62, 9.9, 6, .10); P_('j1', 1.65, 20); P_('h2', 1.46); fouet(10.14, .7, .2); os_(10.62, .4)
# --- LA LEGENDE
N_(3, VX['n3'], 1.40, 18); cogne(12.54, 30, 1.8); aura_(12.5, 14.0, .14); pose(gong(33, 1.), 12.56, .22); choc(14.16, 1.0, 40); debris(14.18, 10, .4); battement(15.1, .7); fouet(15.05, .8, .2); verre_(15.85, 6, .3); [fouet(a, .8, .2) for a in (15.86, 16.05, 16.25)]; [cogne(a, 60, .6) for a in (16.35, 16.5, 16.62)]
montee(17.2, 1.24, .55, 50, 1600)
# --- « LE NARRATEUR… » : le monde s'arrête
cogne(18.48, 30, 2.0); x_ = u(.7); pose(np.sin(2 * np.pi * np.cumsum(900 * np.exp(-x_ * 5) + 40) / R) * np.exp(-x_ * 3), 18.46, .6); P_('h3', 1.60, 24); N_(4, VX['n4'], 1.30); boite(22.0, AVE[:3], .04); montee(22.6, .5, .5, 80, 1500)
# --- DEVORER
choc(23.24, 1.2, 38); debris(23.26, 6, .3); aura_(23.2, 25.5, .10); P_('j2', 1.65, 20); fouet(25.66, 1., .3); pose(br(.03, 1500, 9000), 25.76, .9); cogne(25.76, 70, .9); P_('h4', 1.50, 18)
# --- LA BAGARRE
montee(27.8, .25, .3); fouet(28.02, 1.5, .4); fouet(28.14, 1.1, .25); fouet(28.82, 1.2, .3); choc(29.02, 1.6, 40); os_(29.03, .8); debris(29.05, 6, .3); N_(5, VX['n5'], 1.42, 18)
galop(29.62, 30.0); fouet(29.78, .8, .25); choc(30.02, 1.3, 42); [ding(30.05 + .09 * k, .45 - .05 * k) for k in range(7)]; debris(30.05, 9, .4); [fouet(30.58 + .09 * k, .8, .16) for k in range(10)]
fouet(31.55, 1.4, .4); pose(br(.05, 900, 12000) * np.exp(-u(.05) * 40), 31.70, 2.0); choc(31.70, 1.8, 32); tonnerre(31.72, .9, 1.2); choc(32.15, 1.1, 44); verre_(32.15, 10, .5); eclairs(32.15, 32.5, 4, .2); debris(32.17, 10, .5)
# --- LE GEANT
montee(32.5, 1.1, .6, 30, 420); [cogne(32.6 + .24 * k, 48 - 4 * k, 1. + .12 * k) for k in range(5)]; [os_(a, .5) for a in (32.8, 33.1, 33.45)]; aura_(32.5, 35.0, .15); P_('j3', 1.75, 22, .15)
# --- IL POSE SON THE
N_(6, VX['n6'], 1.42, 18); battement(35.1, .7); ding(35.95, .9); pose(br(.02, 1200, 6000), 35.95, .8); cogne(35.96, 46, 1.0); os_(36.95, .7); os_(37.08, .6); battement(36.6, .9); montee(37.0, .7, .5, 60, 1500); cogne(37.40, 32, 2.0); pose(gong(45, .9), 37.41, .3)
# --- KAAA MEEE HADJ
BRUT = 0; P_('h5', 1.75, 15, .10); P_('h6', 2.0, 16, .10); aura_(37.6, 45.0, .13); eclairs(38.0, 45.0, 22, .09); montee(37.9, 2.2, .30, 60, 700); verre_(38.82, 9, .4); montee(40.1, 2.6, .32, 80, 1100); montee(42.7, 2.2, .55, 60, 2600); [cogne(a, 42, .8) for a in (43.0, 43.4, 43.8, 44.15, 44.45)]; ambiance(38.5, 45, lambda d: vent(d) * .8)
# --- MEHAAA
pose(br(.06, 900, 12000) * np.exp(-u(.06) * 36), 45.02, 2.6); choc(45.04, 1.9, 30); pose(boum(25, 1.3, 3), 45.04, 2.); rayon(45.02, 46.6, .26); rayon(46.6, 48.62, .30); choc(46.72, 1.1, 40); choc(46.86, 1.0, 36); choc(48.14, 1.9, 28); debris(48.16, 14, .7); pose(gong(38, .9), 48.15, .5); tonnerre(48.16, 1.2, 1.6)
# --- LA RUE
choc(48.64, 1.6, 30); rayon(48.62, 49.85, .24); debris(48.7, 16, .6); N_(7, VX['n7'], 1.46, 18); x_ = u(1.2); pose(np.sin(2 * np.pi * np.cumsum(1500 - 1000 * x_ / 1.2) / R) * np.minimum(1, x_ / .03) * (1 - x_ / 1.2), 49.0, .10); [cogne(a, 60, .5) for a in (49.4, 49.55, 49.75)]; debris(50.2, 6, .2); goutte(51.0, .1)
# --- LE MATIN
oiseau = lambda a, f: pose(np.sin(2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(2 * np.pi * 17 * u(.18)))) / R) * np.sin(np.pi * u(.18) / .18) ** 2, a, .06)
[oiseau(a, f) for a, f in ((51.55, 3100), (51.8, 3500), (53.3, 2900), (55.0, 3300), (56.6, 3000), (58.7, 3500), (61.3, 3200))]; pose(br(10.4, 80, 500)[:int(10.4 * R)] * .05, 51.5); P_('j4', 1.5, 16); N_(8, VX['n8'], 1.34)
[pose(br(.18, 700, 4500) * np.sin(np.pi * u(.18) / .18) ** 2, a, .26) for a in np.arange(53.45, 55.0, .21)]; pose(br(.12, 900, 6000) * np.sin(np.pi * u(.12) / .12) ** 2, 55.4, .3); ding(56.2, .6); ding(56.32, .5); P_('h7', 1.55, 18); fouet(56.8, .8, .25); galop(57.1, 57.5); N_(9, VX['n9'], 1.34); trotte(58.95, 61.9, .10); pschit(61.2, .4, .06); ding(61.6, .25)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
