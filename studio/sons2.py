"""Son du hook canapé. usage: sons2.py minutage.json voix.wav sortie.wav"""
import os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/sons.py').read(); exec(src[:src.index('# bruitages')])
V = {r['id']: r for r in T['repliques']}; foule = filtre(R.normal(size=N), 350, 1500); foule /= np.abs(foule).max(); n_ = np.arange(N) / SR
fx += .05 * foule * (.7 + .3 * np.sin(n_ * .9)) + .018 * filtre(R.normal(size=N), 1800, 7000) / .6                          # match à la télé, pluie
for k in (.25, .55): pose(fx, D('A', k), np.sin(2 * np.pi * 2350 * tt(.16)) * (1 + .5 * np.sin(2 * np.pi * 32 * tt(.16))) * np.exp(-tt(.16) * 6), .018)   # sifflet
g = tt(.9); pose(fx, D('A'), np.sin(2 * np.pi * np.cumsum(190 + 90 * np.sin(g * 9) + 40 * g) / SR) * np.sign(np.sin(2 * np.pi * np.cumsum(38 + 20 * g) / SR)) * np.hanning(len(g)), .10)   # porte qui grince
pose(fx, D('A', .05), souffle(.7, 300, 2500, .6), .3)
for k in (.7, 1.15, 1.6): pose(fx, D('A', k), boum(.5, 48), .6)
pose(mus, D('A'), nappe(2.05, (41.2, 43.7, 58.3)), .55)
for k in (.10, .36, .86): pose(fx, D('B', k), pizz(523, .12), .18)
pose(fx, D('D'), souffle(.6, 60, 700, .8), .6); pose(fx, D('D', .5), boum(1.3, 46), 1.0); pose(fx, D('D', .5), nappe(1.7, (49, 51.9, 73.4, 98)), .5)
pose(fx, D('E', 1.15), souffle(.35, 200, 900, .4), .3); pose(fx, D('E', 1.62), pizz(523, .12), .2)
h3 = 'P' in P; tf = 1.05 if h3 else 0; pose(fx, D('F', .28 + tf), souffle(.3, 500, 4500, .5), .7)
for k in range(4): pose(fx, D('F', .42 + tf + (.08 if h3 else .09) * k), souffle(.08, 700, 3500), .35)
pose(fx, D('G', .02), souffle(.18, 600, 5000, .8), .5); b = D('G', .20); pose(fx, b, boum(.5, 120), 1.0); pose(fx, b, bruit(.14, 600, 5000) * np.exp(-tt(.14) * 32), 1.0); t = tt(.35); pose(fx, b + .18, np.sin(2 * np.pi * np.cumsum(240 + 900 * (t / .35)) / SR) * np.exp(-t * 7), .35); pose(fx, b + .75, boum(.18, 150), .35)
for k in range(6): pose(fx, b + .3 + .11 * k, np.sin(2 * np.pi * (1500 + 260 * (k % 3)) * tt(.14)) * np.exp(-tt(.14) * 22), .07)
g = tt(.65); pose(fx, D('H', .05), np.sin(2 * np.pi * np.cumsum(260 - 120 * g + 50 * np.sin(g * 14)) / SR) * np.sign(np.sin(2 * np.pi * 45 * g)) * np.hanning(len(g)), .07); pose(fx, D('H', .74), boum(.25, 110), .6)
pose(fx, D('I', .02), boum(.35, 75), .45); pose(fx, D('I', .05), filtre(R.normal(size=int(.4 * SR)), 300, 1800) * np.hanning(int(.4 * SR)), .6)
n = 60 / 112 / 2
def riff(a, b, L, vol=.5):
    k = 0
    while a + k * n < b:
        if L[k % len(L)]: pose(mus, a + k * n, pizz(L[k % len(L)], .5), vol)
        k += 1
riff(D('C'), D('D'), (110, 0, 164.8, 0, 130.8, 0, 123.5, 0)); riff(D('E'), D('F'), (110, 0, 164.8, 0, 130.8, 0, 123.5, 0)); riff(D('I', .5), V['s3']['debut'] - .1, (130.8, 196, 164.8, 196, 146.8, 220, 174.6, 196))
if h3:
    for a in (.02, .36, .50, .64): pose(fx, D('P', a), bruit(.13, 250, 1500) * np.hanning(int(.13 * SR)) * (1 + .6 * np.sin(2 * np.pi * 55 * tt(.13))), .55)      # pieds dans la boue
    pose(fx, D('P'), boum(.4, 70), .4); pose(fx, D('J'), boum(.5, 62), .6); pose(fx, D('J', .05), souffle(.2, 400, 3000), .4); pose(fx, D('F', .08), souffle(.25, 400, 3000), .35)
    for k in (.25, .5): pose(fx, D('K', k), pizz(523, .12), .2)
riff(V['s3']['fin'] + .15, T['duree'] - .1, (130.8, 196, 261.6, 0), .6)
if 'S1' in P:                                                        # la suite de l'épisode
    def bonk(b): pose(fx, b - .16, souffle(.18, 600, 5000, .8), .5); pose(fx, b, boum(.5, 120), 1.0); pose(fx, b, bruit(.14, 600, 5000) * np.exp(-tt(.14) * 32), 1.0); t = tt(.35); pose(fx, b + .18, np.sin(2 * np.pi * np.cumsum(240 + 900 * (t / .35)) / SR) * np.exp(-t * 7), .35)
    pose(fx, D('S1'), foule[:int(1.9 * SR)] * np.hanning(int(1.9 * SR)), .6); pose(fx, D('S2', .02), bruit(.14, 1500, 9000), .35)
    for k, f in enumerate((659, 784, 988, 784, 1047, 988, 784, 659)): pose(mus, D('S2', .18 + .17 * k), pizz(f, .25), .28)     # dessin animé
    pose(fx, D('S3', .02), boum(1.1, 44), .6); pose(mus, D('S3'), nappe(P['S3']['fin'] - D('S3'), (41.2, 43.7)), .35)
    for b in (D('S5', .30), D('S9', .35)): bonk(b)
    riff(D('S6'), D('S8'), (110, 0, 164.8, 0, 130.8, 0, 123.5, 0)); pose(fx, D('S10', .02), boum(.9, 50), .6)
    for k in range(5): pose(fx, D('S7', .1 + .13 * k), bruit(.05, 1200, 6000) * np.exp(-tt(.05) * 50), .22)                     # miettes
    riff(D('S13'), D('S15'), (196, 246.9, 293.7, 246.9, 220, 261.6, 329.6, 261.6), .45); L = int((D('S15') - D('S13')) * SR); pose(fx, D('S13'), filtre(R.normal(size=L), 900, 6000) * .5, .10)
    for k in range(7): pose(fx, D('S13', .2 + .45 * k), metal(.25, 1700 + 130 * (k % 3), 16), .10)                              # assiettes
    L = int(2.4 * SR); pose(fx, D('S15'), filtre(R.normal(size=L), 25, 120) * np.minimum(1, np.arange(L) / SR) * 3, .5); [pose(fx, D('S15', .1 + .16 * k), boum(.2, 90), .3) for k in range(6)]; pose(fx, V['33m']['debut'] - .05, boum(1.4, 38), .9); pose(mus, D('S15'), nappe(2.6, (41.2, 43.7, 61.7)), .5)
    for a in (.12, .30): pose(fx, D('S17', a), pizz(392, .15), .2)
    riff(D('S18', .2), P['S19']['fin'], (130.8, 0, 196, 0, 164.8, 0, 196, 0), .35); pose(fx, P['S19']['fin'] - .25, boum(.5, 75), .9); pose(fx, P['S19']['fin'] - .25, metal(.5, 300, 9), .2)
    riff(V['39h']['fin'] - .05, T['duree'], (261.6, 0), .6)
w = wave.open(sys.argv[2]); v = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; v = np.pad(v, (0, max(0, N - len(v))))[:N]
env = np.abs(v); h = int(.12 * SR); env = np.convolve(env, np.ones(h) / h, 'same'); q = np.clip(env / .05, 0, 1); y = 1.35 * v + .32 * mus * (1 - .55 * q) + .46 * fx * (1 - .4 * q); y = np.tanh(y * 1.15) * .93
w = wave.open(sys.argv[3], 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); print('durée', N / SR, 'crête', np.abs(y).max())
