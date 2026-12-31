# Son de l'hadj 14 (Il y a deux Hadj) : python3 son.py sortie.wav bus.npy   (boîte à outils : son.py de l'épisode 11)
import re
_t = open('../hadj-11-silbon/son.py').read(); _t = _t[:_t.index("# --- DANS L'OREILLE")]; exec('\n'.join(l for l in _t.split('\n') if not l.startswith('for c in (2.42')))
from montage import PL
D = PL
for c in 'A2 A3 B1 B3 D1 D2 E1 E3 E4 F2 F4 F7 T1 F6 G2 H1 H4 I1'.split(): fouet(D[c] + .02, .24)
# --- L'ACCROCHE
choc(.03, 1.0, 44); P_('i1', 1.55, 22); P_('n1', 1.52, 22); pose(gong(70, .5), 1.86, .16); ding(D['A2'] + .60, .30); toc(D['A3'] + .10, .3)
P_('i2', 1.55, 20); choc(D['B2'] + .02, 1.2, 50); P_('h1', 1.85, 22, .05); P_('n2', 1.54, 22)
# --- coup de canne en même temps, puis l'échange
a = D['C1']; fouet(a + .02, 1.0, .2); P_('h2', 1.68, 18); fouet(a + .40, 1.5, .24); [(toc(a + .42 + e, 1.0), os_(a + .43 + e, .5)) for e in (0, .02)]; choc(a + .42, 1.5, 52); pouet(a + .62, .10, 420)
a = D['C2']
for h, g in ((.18, .8), (.46, .8), (.74, .9), (1.16, 1.5)): fouet(a + h - .02, 1.2, .2); toc(a + h, 1.0); vlan(a + h, .35 * g); choc(a + h, 1.0 * g, 48)
frotte(a + 1.2, a + 1.75, g=.22)
# --- les cinquante euros
P_('i3', 1.55, 20); papier_(D['D2'] + .30, .35, .35); ding(D['D2'] + .55, .30); P_('h3', 1.66, 18)
a = D['D3']; pose(boum(38, 1.2, 3), a, .9); [tic(a + .16 + .42 * k, .35) for k in range(3)]; grince(a + .28, .45, .07, 240)
P_('n3', 1.56, 22); a = D['D4']; coeur(a + .2, 3, .42); montee(a + 1.0, 1.1, .34, 50, 900); choc(a + 1.05, .9, 34)
# --- LA GIFLE
a = D['E1']; fouet(a + .36, 1.9, .34); vlan(a + .40, 1.5); choc(a + .40, 2.5, 30); pose(boum(24, 1.1, 2.6), a + .40, 1.5); elastique(a + .66, .30, .12); chute(a + .72, .5, .10, 1100, 400)
a = D['E2']; montee(a, 1.35, .42, 40, 1500); aura_(a, a + 2.1, .26); [os_(a + .30 + .14 * k, .35 + .05 * k) for k in range(8)]; tonnerre(a + .35, .9, 1.4); choc(a + 1.35, 2.3, 26); pose(boum(20, 1.4, 2.2), a + 1.35, 1.8); P_('n8', 1.60, 22)
a = D['E3']; choc(a, 1.6, 32); aura_(a, a + 1.65, .20); P_('f1', 2.05, 26, .03); tonnerre(a + 1.0, .5, .6)
a = D['E4']; souffle(a, .5, .3); montee(a + .15, .5, .3, 80, 1600); choc(a + .40, 1.5, 38); aura_(a + .4, a + 1.3, .22); pose(gong(50, .7), a + .40, .25)
# --- LA BASTON EN MIROIR
def heurt(x, g=1., f=44, bois=1): fouet(x - .02, 1.3, .24); toc(x, 1.0 * bois); vlan(x, .45 * g); choc(x, 1.25 * g, f)
aura_(D['F1'], D['T1'], .10)
heurt(D['F1'] + .42, 1.6, 32); pose(gong(60, .6), D['F1'] + .42, .3); eclairs(D['F1'] + .42, D['F1'] + 1.1, 7, .12)
P_('n4', 1.60, 24); [heurt(D['F2'] + h, g) for h, g in ((.22, .9), (.50, .9), (.78, .9), (1.06, 1.0), (1.42, 1.5))]
a = D['F3'] + .48; fouet(a - .04, 1.8, .36); vlan(a, 1.2); vlan(a + .03, .8); choc(a, 2.4, 28); os_(a + .02, .7); pose(boum(22, 1.1, 2.6), a, 1.4); frotte(a + .35, a + .95, g=.25)
a = D['F4'] + .52; fouet(a - .05, 1.9, .4); heurt(a, 1.8, 30); debris(a + .02, 16, .6); pose(boum(24, 1.1, 2.6), a, 1.4)
a = D['F5']; fouet(a + .50, 1.8, .4); souffle(a + .30, .5, .35); heurt(a + 1.08, 1.6, 34); eclairs(a + 1.08, a + 1.45, 5, .12)
a = D['F7'] + .46; heurt(a, 1.7, 28, 0); rayon(a, a + .74, .22); eclairs(a, a + .76, 9, .14); montee(a, .74, .35, 60, 2600); choc(a + .74, 2.6, 24); pose(boum(20, 1.4, 2.2), a + .74, 1.9); debris(a + .76, 14, .5)
# --- IL BOIT SON THÉ
a = D['T1']; ding(a + .05, .22); P_('n9', 1.56, 22); [bulle(a + .55 + .09 * k, .12) for k in range(6)]; [bulle(a + .72 + .09 * k, .07) for k in range(6)]; P_('h8', 1.70, 18); ding(D['T2'] + 1.18, .35)
P_('h4', 1.78, 20); a = D['F6'] + 1.20; choc(a, 1.5, 40); fouet(a - .05, 1.4, .3); aura_(a, a + .75, .15)
# --- LA SIESTE
def ronfle_(a, d=.8, g=.3, f=62): x = u(d); m = x / d; pose((br(d, 90, 900)[:len(x)] * (.5 + .5 * np.sign(np.sin(2 * np.pi * f * .5 * x))) + .4 * np.sin(2 * np.pi * f * x)) * np.sin(np.pi * m) ** 1.3, a, g); y = u(.45); pose(np.sin(2 * np.pi * np.cumsum(900 - 500 * y / .45) / R) * np.sin(np.pi * y / .45) ** 1.5, a + d + .05, g * .22)
a = D['G1']; pouf_(a + .22, .9); elastique(a + .22, .25, .08); P_('n5', 1.56, 22); ronfle_(a + .75, .6, .26)
a = D['G2']; P_('n6', 1.60, 22); grince(a + .25, .9, .06, 190); aura_(a, a + 1.4, .14); chute(a + 1.42, .42, .20, 900, 200); choc(a + 1.86, 2.5, 24); pose(boum(20, 1.4, 2.2), a + 1.86, 2.0); debris(a + 1.88, 12, .4)
a = D['G3']; ronfle_(a + .05, .7, .30, 66); ronfle_(a + .55, .9, .62, 36); [bulle(a + .74 + .286 * k, .08) for k in range(4)]
a = D['G4']; ding(a + .14, .4); tic(a + .12, .5); P_('h5', 1.74, 20); montee(a + 1.2, .8, .32, 50, 1600); aura_(a + 1.3, a + 2.0, .2)
# --- HADJ… SIESTE… ÉTERNELLE !
a = D['H1']; choc(a, 1.9, 30); aura_(a, D['K1'], .28); tonnerre(a + .05, .7, 1.4); eclairs(a, a + 1.5, 9, .10); montee(a + .5, .95, .3, 60, 1800); P_('h6', 2.0, 26, .06)
a = D['H2']; fouet(a, 1.4, .4); montee(a, 1.5, .40, 70, 3400); choc(a + .62, 1.0, 40); fouet(a + 1.52, 2.0, .45)
a = D['K1']; vlan(a + .02, 1.1); choc(a + .02, 2.7, 24); pose(boum(18, 1.7, 2.0), a + .02, 2.3); [choc(a + .11 * k + .02, .9, 50) for k in (1, 2)]; pouf_(a + .02, 1.0); choc(a + .56, 1.7, 32); rayon(a + .56, a + 1.55, .12)
a = D['H4']; choc(a + .02, 1.8, 28); pouf_(a, 1.0); choc(a + .16, 2.4, 26); debris(a + .17, 26, .9); chute(a + .22, .80, .18, 1500, 300); ding(a + 1.02, .55); ding(a + 1.06, .4); [souffle(a + .5 + .3 * k, .4, .10) for k in range(4)]
# --- « ET MES CINQUANTE EUROS ? »
P_('i4', 1.55, 20); a = D['I2']; pose(boum(60, .3, 12), a, .4); P_('h7', 1.68, 18); [bulle(a + 1.22 + .09 * k, .11) for k in range(3)]
a = D['I3']; vlan(a + .52, .16); P_('n7', 1.56, 22); ronfle_(a + 1.55, .55, .26)
M = np.tanh(M * 1.05); B = mixe(M, V, K); X = limite((B + V) * 1.35); X[-2500:] *= np.linspace(1, 0, 2500)
if len(sys.argv) > 2: np.save(sys.argv[2], np.stack([B, V, K])[:, ::4].astype(np.float32))
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype(np.int16).tobytes())
