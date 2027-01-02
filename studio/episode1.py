"""Minutage de l'épisode 1 complet (hook + suite). usage: episode1.py dossier_voix voix.wav"""
import sys, os, re; import chrono
ICI = os.path.dirname(os.path.abspath(__file__)); HOOK = re.search(r'PLANS = (\[.*?\]\n)', open(ICI + '/hook3.py').read(), re.S)[1]
PLANS = eval(HOOK)[:-1] + [('K', 0, [], 0, .8),
 ('S1', .05, [('20i', 0)], .05, 1.6), ('S2', .35, [('21b', 0)], .10, 1.6), ('S3', .75, [('22h', 0)], .15, 2.4), ('S4', .05, [('23i', 0)], .05, 1.6), ('S5', .45, [('24b', 0)], .15, 1.4),
 ('S6', .35, [('25h', 0)], .05, 1.5), ('S7', .20, [('26b', 0)], .15, 1.4), ('S8', .05, [('27h', 0)], .05, 1.5), ('S9', 0, [], 0, .9), ('S10', .10, [('28b', 0)], .25, 1.8), ('S11', .05, [('29h', 0)], .25, 2.4), ('S12', .35, [('30b', 0)], .35, 1.3),
 ('S13', 1.1, [('31i', 0)], .05, 2.4), ('S14', .15, [('32b', 0)], .30, 1.2), ('S15', 1.1, [('33m', 0)], .15, 2.6), ('S16', .05, [('34b', 0)], .10, 1.0), ('S17', .40, [('35h', 0)], .10, 1.7), ('S18', .45, [('36m', 0)], .30, 2.2), ('S19', .10, [('37m', 0)], .45, 1.8), ('S20', 0, [('38b', 0)], .05, 1.3), ('S21', .25, [('39h', 0)], .15, 1.7)]
chrono.ROLE.update(h8='hadj', h9='hadj', **{k: {'h': 'hadj', 'i': 'ilyes', 'b': 'bete', 'm': 'mere'}[k[-1]] for k in '20i 21b 22h 23i 24b 25h 26b 27h 28b 29h 30b 31i 32b 33m 34b 35h 36m 37m 38b 39h'.split()})
if __name__ == '__main__': chrono.calcule(PLANS, sys.argv[1], ICI + '/../episodes/01-complet.json', sys.argv[2])
