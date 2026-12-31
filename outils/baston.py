"""Musique de baston sombre (trap / phonk original, entièrement synthétisée) : 808 saturée, grosse caisse, claps, charleys, riff grave.
baston(n, R, zones, garde) → tableau (n, 2). zones : [(début, fin, force)] en secondes de l'original ; garde : coupe.json["garde"] ou None.
La mesure est posée sur le temps APRÈS recoupe : elle ne saute donc pas aux coupes."""
import numpy as np
BPM = 148; T = 60 / BPM
def baston(n, R, zones, garde=None):
    rng = np.random.default_rng(9); M = 32 * T; L = int(M * R)      # boucle de 8 mesures
    u = lambda d: np.arange(int(d * R)) / R; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def filt(x, lo=0, hi=1e9, p=3): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R) + 1e-6; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** (2 * p)) / np.sqrt(1 + (f / hi) ** (2 * p)), len(x))
    P = {k: np.zeros(L) for k in ('kick', 'b808', 'clap', 'hat', 'riff', 'bell')}
    def pose(k, b, x, g=1.): i = int(b * T * R) % L; m = min(len(x), L - i); P[k][i:i + m] += g * x[:m]; r = x[m:]; P[k][:len(r)] += g * r      # boucle sans couture
    t = u(.32); ph = 2 * np.pi * np.cumsum(56 + 210 * np.exp(-t * 38)) / R; kick = np.tanh(3.2 * np.sin(ph) * np.exp(-t * 9)) + .5 * rng.standard_normal(len(t)) * np.exp(-t * 400)
    t = u(.30); e = sum(np.where(t >= a, np.exp(-(t - a) * d), 0) * g for a, d, g in ((0, 190, .7), (.011, 190, .8), (.023, 26, 1.))); clap = filt(rng.standard_normal(len(t)) * e, 900, 5200)
    t = u(.06); hat = filt(rng.standard_normal(len(t)) * np.exp(-t * 90), 7000); t = u(.26); ho = filt(rng.standard_normal(len(t)) * np.exp(-t * 14), 6500)
    # grosse caisse / basse : (temps, durée, note) ; do dièse et mi bémol autour du ré = tension
    BAS = [(0, 1.4, 26), (1.75, .7, 26), (2.5, 1.4, 27), (4, 1.4, 26), (5.75, .7, 29), (6.5, .7, 27), (7.25, .7, 25)]
    for c in range(4):
        for b, d, m in BAS:
            if c == 3 and b >= 4: m += {4: 0, 5.75: -1, 6.5: 1, 7.25: 3}[b]
            t = u(d * T); f = hz(m + 12) * (1 + .5 * np.exp(-t * 45)); x = np.sin(2 * np.pi * np.cumsum(f) / R); x = np.tanh(6 * x * np.exp(-t * 1.6)) * np.minimum(1, (t[-1] - t) / .02 + 1e-9); pose('b808', c * 8 + b, x); pose('kick', c * 8 + b, kick)
        for b in (1, 3, 5, 7): pose('clap', c * 8 + b, clap)
        for k in range(32): pose('hat', c * 8 + k / 4, hat, (1., .45, .75, .45)[k % 4] * rng.uniform(.85, 1.1))
        for k in range(6): pose('hat', c * 8 + 3.5 + k / 12, hat, .35 + .1 * k); pose('hat', c * 8 + 7.5 + k / 12, hat, .4 + .1 * k)
        pose('hat', c * 8 + 2.5, ho, .7)
    # riff : accords de puissance très graves, saturés et étouffés
    saw = lambda f, t, p: 2 * ((f * t + p) % 1) - 1
    for c in range(4):
        for b, d, m in ((0, .45, 38), (.5, .22, 38), (.75, .22, 38), (1.5, .45, 38), (2.5, .9, 39), (4, .45, 38), (4.5, .22, 38), (4.75, .22, 38), (5.5, .45, 41), (6, .45, 39), (6.5, .45, 39), (7.25, .65, 37)):
            t = u(d * T); x = sum(saw(hz(m + i) * (1 + q), t, rng.random()) for i in (0, 7, 12) for q in (-.005, .004)); x = np.tanh(2.2 * x) * np.minimum(1, t / .003) * np.exp(-t * (2.2 if d > .4 else 7)) * np.minimum(1, (t[-1] - t) / .012 + 1e-9); pose('riff', c * 8 + b, x)
    P['riff'] = filt(P['riff'], 130, 3600, 2); P['b808'] = filt(P['b808'], 58, 5000, 2); P['kick'] = filt(P['kick'], 50, 9000, 2)      # rien sous 50 Hz : un téléphone ne le joue pas
    # cloche métallique grave, discrète : quatre notes qui tournent
    for c in (1, 3):
        for b, m in ((0, 62), (.75, 62), (1.5, 63), (2.5, 62), (3, 57), (4, 62), (4.75, 65), (5.5, 63), (6.5, 61)):
            t = u(.34); f = hz(m); pose('bell', c * 8 + b, np.tanh(1.5 * (np.sign(np.sin(2 * np.pi * f * t)) + .7 * np.sign(np.sin(2 * np.pi * f * 1.483 * t)))) * np.exp(-t * 13))
    P['bell'] = filt(P['bell'], 350, 3800, 2)
    # la caisse écarte la basse et le riff à chaque coup
    duck = np.ones(L)
    for c in range(4):
        for b, _, _ in BAS: i = int((c * 8 + b) * T * R); t = u(.16); m = min(len(t), L - i); duck[i:i + m] = np.minimum(duck[i:i + m], .35 + .65 * (t[:m] / .16) ** 1.5)
    ir = rng.standard_normal((2, int(1.1 * R))) * np.exp(-u(1.1) * 6.5); piece = P['clap'] * .5 + P['bell'] * .8 + P['riff'] * .18; F = np.fft.rfft(piece); W = [np.fft.irfft(F * np.fft.rfft(np.pad(k, (0, L - len(k)))), L) for k in ir]
    nz = lambda x: x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
    sec = 1.0 * nz(P['kick']) + .80 * nz(P['b808'] * duck) + .55 * nz(P['clap']) + .30 * nz(P['hat']) + .95 * nz(P['riff'] * duck) + .34 * nz(P['bell'])
    B = np.stack([sec + .22 * nz(w) for w in W], 1); B = np.tanh(B / np.abs(B).max() * 2.6); B *= .16 / np.sqrt(np.mean(B ** 2))
    # pose : phase continue dans le temps recoupé
    G = garde or [[0, n / R]]; tt = np.arange(n) / R; cu = np.full(n, -1.); x = 0
    for a, b in G: k = (tt >= a) & (tt < b + .03); cu[k] = np.where(cu[k] < 0, x + tt[k] - a, cu[k]); x += b - a
    Z = np.zeros((n, 2)); ok = cu >= 0; z0 = min(z[0] for z in zones); p0 = cu[int(z0 * R)]; ref = 0 if p0 < 0 else p0
    for a, b, v in zones:
        g = np.clip((tt - a) / .004, 0, 1) * np.clip((b - tt) / .03, 0, 1) * v; k = ok & (g > 0); Z[k] += B[(np.round((cu[k] - ref) * R).astype(int)) % L] * g[k, None]
    return Z
