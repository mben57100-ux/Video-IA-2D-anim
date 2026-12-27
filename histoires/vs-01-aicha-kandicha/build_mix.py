"""Musique + bruitages synthétisés calés sur la timeline, mix avec la voix -> build/mix.wav"""
import json, os, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'engine'))
from sfx import *
tl = json.load(open(os.path.join(HERE, 'build', 'timeline.json'))); D = tl['duration']
C = lambda k, i=0: tl['clips'][k][i]; B = lambda k, i=0: tl['beats'][k][i]
mus, fx = Bus(D + 1), Bus(D + 1)
# ambiance oued : grillons + eau + vent léger (tout le long sauf combat)
t = tt(D); crick = np.sin(2 * np.pi * 4200 * t) * (np.sin(2 * np.pi * 9 * t) > .6) * (np.sin(2 * np.pi * .7 * t) > 0) * .05
water = bandnoise(D, 300, 2500) * (.5 + .5 * np.sin(t * .9)) * .12
amb = crick + water; amb[int(C('S2') * SR):int(C('A8') * SR)] *= .3
mus.add(0, amb, .8)
# musique : drone mystérieux + luth hijaz au début ; pulsation « combat » pendant les rounds
mus.add(0, drone(C('S1'), 49) * .35)
HIJAZ = [146.8, 155.6, 185.0, 196.0, 220.0, 233.1, 261.6, 293.7]
for i, k in enumerate([4, 3, 2, 1, 0, 1, 2]): mus.add(.3 + i * .55, pluck(HIJAZ[k] * 2, 1.4), .18)
mus.add(C('N2'), drone(C('S2') - C('N2'), 55) * .22)
mus.add(C('S2'), trailer_pulse(C('A8') - C('S2'), 128, 45), .45)
mus.add(C('A8'), drone(D - C('A8'), 55) * .18)
for i, k in enumerate([0, 2, 4, 5, 4, 2]): mus.add(C('N8') + i * .5, pluck(HIJAZ[k] * 2, 1.2), .15)
# générique : gong + whoosh
fx.add(C('S1'), hit(1.6, 42), 1.0); fx.add(C('S1'), whoosh(.6, 400, 6000), .6); fx.add(C('S1') + .05, ding(330), .4)
# transformation : glitch + cri + stinger
fx.add(C('N4') + .3, bandnoise(.6, 1000, 7000) * env(.6, .01, .1), .35)
fx.add(C('A5'), hit(1.2, 38), .9); fx.add(C('A5'), scream(1.2), .3)
# rounds
for k in ('S2', 'S3'): fx.add(C(k) + 1.1, hit(.8, 60), .8); fx.add(C(k) + 1.1, whoosh(.4, 800, 6000), .5)
fx.add(B('r1_coup') + .2, whoosh(.5, 200, 2000), .6)                     # coup de sabot raté
fx.add(B('r1_coup') + 1.5, np.sin(2 * np.pi * 900 * tt(.08)) * env(.08, .001, .05) + bandnoise(.08, 2000, 8000) * .5 * env(.08, .001, .05), .8)  # pop de la bulle
fx.add(C('N6'), riser(1.4), .35); fx.add(C('N6') + 1.2, hit(.6, 70), .7)  # cheveux / -30
fx.add(C('N7') + 2, bells(.8), .4)                                           # fers qui tintent
fx.add(C('S4'), whoosh(.8, 300, 8000), .7); fx.add(C('S4'), hit(1.0, 50), .6)
for i in range(4):                                                            # CLANG x4
    tc = C('Y6') + .2 + i * .55
    fx.add(tc, (np.sin(2 * np.pi * 1850 * tt(.6)) + .6 * np.sin(2 * np.pi * 2730 * tt(.6))) * np.exp(-tt(.6) * 7) * .7, .9); fx.add(tc, knock(), .45)
fx.add(B('super') + .4, hit(.8, 55), .7)
fx.add(C('S5'), hit(1.6, 36), 1.1); fx.add(C('S5'), whoosh(.5, 100, 3000), .5)
fx.add(C('S6'), ding(990), .4); fx.add(C('S6') + .15, ding(1320), .35)
for i in range(3): fx.add(C('A9') + .3 + i * .5, click() * 2, .8); fx.add(C('A9') + .3 + i * .5, knock(), .3)   # clac clac
for i in range(8): fx.add(C('N8') + .4 + i * .45, click() * 1.5, .35)
fx.add(B('verdict'), hit(.5, 80), .5); fx.add(B('verdict') + .35, ding(784), .35)  # tampon verdict
with wave.open(os.path.join(HERE, 'build', 'voice.wav')) as f:
    v = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32767
master(v, mus, fx, os.path.join(HERE, 'build', 'mix.wav'))
print('mix ok')
