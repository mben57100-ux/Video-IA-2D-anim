"""Sous-titres de la série (blanc, mot clé rouge, narrateur en italique). usage: soustitres.py minutage.json sortie.ass"""
import sys, json, re
T = json.load(open(sys.argv[1])); R = {r['id']: r for r in T['repliques']}
# morceaux : (part de la réplique où ça commence, texte) ; *mot clé*
L = {'01': ["*BOUUUH !*"], '02': ["Ti as *MANGÉ,* toi ?!"], '03': ["Euh…", (.55, "*non.*")], '04': ["Allez…", (.46, "*assieds-toi !*")], '05a': ["Mais…"], '05b': ["JE VAIS VOUS|*DÉVORER !*"], '06': ["Pas avant la|*SOUPE,* frère !"],
 '07': ["Ici, on crie pas|li *ventre vide !*", (.45, "Un cri…"), (.62, "*UNE LOUCHE !*")], '08': ["J'ai pas peur|d'une *sou—*"], '09': ["Aaah ! C'est…", (.60, "c'est *CHAUD !*")], '10': ["Il faut *SOUFFLER,*|frère !"], '12': ["*UNE* louche !"],
 '13': ["Mais… mais", (.47, "j'ai *RIEN DIT !*")], '14': ["Là… t'as *CRIÉ,*|frère !"], '15': ["*DEUX* louches !"], '17': ["Pitié…", (.45, "j'ai *plus faim…*")], '18': ["~Grosse *erreur.*"], '19': ["Oh non…", (.42, "fallait *PAS*|dire ça !")], '20': ["Ça… ci|*l'ENTRÉE !*"],
 '21': ["*AAAAAAH !*"], '22': ["Je passe plus !", (.53, "Je passe *PLUS !*")], '23': ["Tiens !", (.38, "Pour la *route !*")], '24': ["Oh…", (.4, "merci, *Hadj.*")], '25': ["*TI AS MANGÉ ?!*"], '26': ["C'est…", (.57, "*ma mère.*")], '27': ["Alors…", (.22, "fais-la *RENTRER !*")]}
if len(sys.argv) > 3: L = json.load(open(sys.argv[3]))
h = lambda t: f'{int(t // 3600)}:{int(t // 60 % 60):02d}:{t % 60:05.2f}'
o = ["[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Italic, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV\nStyle: D,Archivo Black,78,&H00FFFFFF,&H00100808,&H80000000,0,0,1,8,3,2,80,80,430\nStyle: N,Archivo Black,78,&H00FFFFFF,&H00100808,&H80000000,0,1,1,8,3,2,80,80,430\n\n[Events]\nFormat: Layer, Start, End, Style, Text"]
for i, M in L.items():
    r = R[i]; d = r['fin'] - r['debut']; M = [(0, m) if isinstance(m, str) else m for m in M]
    for k, (a, x) in enumerate(M):
        s = r['debut'] + a * d; e = r['debut'] + M[k + 1][0] * d if k + 1 < len(M) else r['fin'] + .12; cri = i in ('01', '05b', '21', '25'); st = 'N' if x[0] == '~' else 'D'
        x = re.sub(r'\*(.+?)\*', lambda m: '{\\1c&H5050FF&}' + m[1] + '{\\1c&HFFFFFF&}', x.strip('~')).replace('|', '\\N')
        o.append(f"Dialogue: 0,{h(s)},{h(e)},{st},{{\\fscx{60 if cri else 82}\\fscy{60 if cri else 82}\\t(0,90,\\fscx{125 if cri else 100}\\fscy{125 if cri else 100})" + ('\\t(90,170,\\fscx112\\fscy112)' if cri else '') + '}' + x)
open(sys.argv[2], 'w').write('\n'.join(o) + '\n')
