// =====================================================================
//  JEU D'ACTEUR 6 : expressions tenues puis changées d'un coup sec, yeux et sourcils indépendants, bouche par syllabes, attitude de tête.
//  v = { seq: [[t, 'agace'], …], mots: [[t, 'a'], …], look: [x, y], mache }  →  etat6(t, v) (visage) et pose6(t, v) ([rx, ry, rz] à ajouter à la tête)
//  g = œil/sourcil à gauche de l'image, d = à droite. ang > 0 : sourcil qui descend vers le nez. tilt > 0 : paupière en colère.
// =====================================================================
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mel = (a, b, k) => a + (b - a) * k;
//            paupières      inclin.  bas    sourcils g [haut, ang]   d [haut, ang]   bouche : large haut  tourne  dx     dy    sourire asym   regard        tête [rx, ry, rz]
const E = (lg, ld, tilt, bas, sg, sd, w, h, rot, mx, my, sou, asy, look, tete, plus = {}) => ({ lg, ld, tilt, bas, sgy: sg[0], sga: sg[1], sdy: sd[0], sda: sd[1], w, h, rot, mx, my, sou, asy, lx: look[0], ly: look[1], rx: tete[0], ry: tete[1], rz: tete[2], rire: 0, arc: 1, ...plus });
// JE-M'EN-FOUS : sourcils plats posés bas sur les yeux (arc ≈ 0), paupières lourdes, bouche molle
const F = (l, look, tete, o = {}) => E(l, l, .02, .12, [-.0185, .17], [-.0185, .17], o.w ?? .0110, .0018, o.rot ?? 0, o.mx ?? .002, 0, o.sou ?? -.06, o.asy ?? 0, look, tete, { arc: .12 });
export const JEU = {
  jmenfous: F(.58, [0, -.45], [0, 0, 0]),
  mou:      F(.68, [.10, -.70], [.05, .03, .06], { w: .0092, sou: -.12 }),
  vague:    F(.60, [.75, -.40], [-.02, .10, .04], { mx: .005, rot: .06 }),
  bof:      F(.62, [-.55, -.45], [0, -.08, -.05], { mx: -.006, rot: -.10, sou: -.15, asy: -.4 }),
  baille:   F(.98, [0, 0], [-.10, 0, .08], { w: .0080, sou: 0 }),
  rictus:   F(.60, [0, -.45], [-.04, .03, .08], { w: .0120, mx: .006, rot: .06, sou: .45, asy: .9 }),
  blase:    E(.44, .44, .00, 0,   [0, .10], [0, .10],        .0125, .0018, 0, 0, 0, 0, 0,              [0, 0], [0, 0, 0]),
  ennui:    E(.56, .56, -.06, 0,  [.004, -.10], [.004, -.10], .0095, .0018, 0, .003, 0, -.25, 0,        [.25, -.35], [.07, .05, .07]),
  ciel:     E(.30, .30, -.04, 0,  [.009, -.05], [.009, -.05], .0110, .0018, .06, .004, .001, -.35, .3,   [.35, 1.35], [-.13, .06, .05]),
  soupir:   E(.96, .96, -.10, 0,  [.007, -.38], [.007, -.38], .0062, .0060, .10, .007, -.002, 0, 0,     [0, -.4], [.12, -.03, .05]),
  agace:    E(.54, .40, .10, 0, [-.006, .42], [.010, -.02], .0100, .0019, -.14, -.007, .001, -.45, -.4, [0, 0], [.02, 0, -.08]),
  froid:    E(.50, .50, .24, 0, [-.0085, .55], [-.0085, .55], .0092, .0019, 0, 0, 0, -.22, 0,         [0, .05], [.13, 0, 0]),
  colere:   E(.36, .36, .34, 0, [-.012, .85], [-.012, .85], .0150, .0062, 0, 0, 0, -.75, 0,           [0, 0], [.15, 0, 0]),
  degout:   E(.66, .42, .06, .34, [-.005, .30], [.009, .16],  .0135, .0030, .20, .008, .002, -.80, .8,  [0, 0], [-.09, -.10, .13]),
  narquois: E(.52, .42, .02, 0, [-.003, .16], [.0125, .04], .0125, .0019, .08, .007, .001, .60, .9,   [0, 0], [-.05, .03, .09]),
  defi:     E(.60, .60, .04, 0, [.003, .14], [.007, .06],   .0110, .0019, 0, .004, 0, .30, .6,        [0, -.55], [-.19, .04, -.03]),
  doute:    E(.50, .22, .00, 0,   [-.005, .20], [.0145, -.02], .0080, .0019, -.10, -.006, 0, -.15, 0,   [0, 0], [-.03, 0, .13]),
  tiens:    E(.10, .16, .00, 0,   [.012, -.04], [.0145, -.04], .0058, .0060, 0, 0, -.001, 0, 0,         [0, 0], [-.07, 0, .03]),
  rire:     E(.98, .98, 0, .3,    [.009, -.10], [.009, -.10], .0175, .0125, 0, 0, .002, .9, 0,          [0, 0], [-.12, 0, .05], { rire: 1 }),
  dodo:     E(.98, .98, 0, 0,     [.002, -.10], [.002, -.10], .0080, .0018, 0, .002, 0, .1, 0,          [0, 0], [.10, 0, .10]) };
// formes de bouche par son : demi-largeur, demi-hauteur, rotation, décalage
export const SONS = { X: [.034, .030, 0, 0], Y: [.030, .019, 0, 0], C: [.0230, .0300, .04, .002], E: [.0250, .0190, .03, .002], m: [.0115, .0018, 0, 0], p: [.0085, .0018, 0, .001], t: [.0110, .0034, .05, .001], i: [.0150, .0040, .04, .002], e: [.0118, .0066, -.06, .002], a: [.0108, .0122, .10, .003], A: [.0140, .0158, .06, .002], o: [.0078, .0092, -.10, .001], u: [.0050, .0056, 0, .002], r: [.0095, .0076, .16, .004], s: [.0135, .0030, 0, .001] };
const back = x => { x = cl(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; }, doux = x => { x = cl(x); return 1 - (1 - x) ** 3; };
const bruit = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5; return (s - Math.floor(s)) * 2 - 1; };
function base(t, v, d, f) { const q = v.seq || [[0, 'blase']]; let i = 0; while (i + 1 < q.length && t >= q[i + 1][0]) i++; const B = JEU[q[i][1]] || JEU.blase; if (!i) return [{ ...B }, 9, B]; const A = JEU[q[i - 1][1]] || JEU.blase, x = t - q[i][0], k = f(x / d), o = {}; for (const c in B) o[c] = mel(A[c], B[c], k); return [o, x, B]; }
export function etat6(t, v = {}) { const [e, x, B] = base(t, v, .15, back); e.lg = cl(e.lg); e.ld = cl(e.ld); e.bas = cl(e.bas); e.rire = e.rire > .5 ? 1 : 0;
  // clignement qui « avale » le changement d'expression, puis clignements réguliers (jamais en colère : il fixe)
  const cli = (y, d) => y < 0 || y > d ? 0 : Math.sin(Math.PI * y / d); let c = B.lg < .8 ? cli(x + .01, .13) : 0; const per = 2.6, n = Math.floor(t / per), ph = t - n * per - (.9 + .5 * bruit(n)); if (x > .5 && B !== JEU.colere) c = Math.max(c, cli(ph, .15), n % 3 === 1 ? cli(ph - .20, .13) : 0); if (c > .35 && !e.rire) { e.lg = Math.max(e.lg, mel(e.lg, 1, cl(c * 1.25))); e.ld = Math.max(e.ld, mel(e.ld, 1, cl(c * 1.25))); }
  // micro-regards par paliers
  const p = Math.floor(t / .62); e.lx += (v.look?.[0] || 0) + .07 * bruit(p); e.ly += (v.look?.[1] || 0) + .05 * bruit(p + 40);
  // syllabes : la bouche saute d'une forme à l'autre (≈ 45 ms de passage), sourcils qui accentuent
  if (v.mots) { let j = -1; while (j + 1 < v.mots.length && t >= v.mots[j + 1][0]) j++; const M = z => z < 0 || z >= v.mots.length || !SONS[v.mots[z][1]] ? [e.w, e.h, e.rot, 0] : SONS[v.mots[z][1]]; if (j >= 0 && (SONS[v.mots[j][1]] || t - v.mots[j][0] < .06)) { const a = M(j - 1), b = M(j), k = doux((t - v.mots[j][0]) / .05), s = e.mx < 0 ? -1 : 1; e.w = mel(a[0], b[0], k); e.h = mel(a[1], b[1], k); e.rot = mel(a[2], b[2], k) * s; e.mx += mel(a[3], b[3], k) * s; e.sou *= .45; const acc = cl(e.h / .012) * .0022 * e.arc; e.sgy += acc; e.sdy += acc; } }
  if (v.mache) { const m = Math.sin(t * 19), n2 = Math.sin(t * 9.5); e.mx += .0045 * n2; e.my += -.0022 * Math.abs(m); e.rot += .16 * n2; e.w *= .92 + .10 * m; e.sou += .15 * n2; e.sgy += .0012 * m; e.sdy += .0012 * m; }
  return e; }
export function pose6(t, v = {}) { const [e] = base(t, v, .30, back), a = [e.rx, e.ry, e.rz]; if (v.mots) for (const [q, s] of v.mots) { const x = t - q; if (x > 0 && x < .26 && 'aAor'.includes(s)) a[0] += (s === 'A' ? .050 : .026) * Math.sin(Math.PI * x / .26); } if (v.mache) { a[0] += .020 * Math.sin(t * 19); a[2] += .016 * Math.sin(t * 9.5); } return a; }
