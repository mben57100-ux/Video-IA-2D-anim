// =====================================================================
//  PAROLE : vraies lèvres. Piste = [[début, forme, force, fin], …] fabriquée par parole.py (une forme par SON, consonnes comprises).
//  const P = parole([[t0, piste], …]) ; P(t) → null (silence) ou { ouv, lar, dents, langue, mord, pince }
//  ouv 0…1 mâchoire ; lar -1 (arrondi « ou ») … +1 (étiré « i ») ; mord : dents sur la lèvre (f, v) ; pince : lèvres serrées (m, b, p)
// =====================================================================
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), dx = x => { x = cl(x); return x * x * (3 - 2 * x); };
//             ouv   lar   dents langue mord pince  | dur : la forme doit être atteinte (consonnes)
export const FORMES = { a: [.92, .20, .55, .25, 0, 0], A: [.78, -.12, .35, .2, 0, 0], E: [.62, .50, .7, .3, 0, 0], e: [.40, .68, .8, .3, 0, 0], i: [.24, .95, 1, .2, 0, 0], O: [.62, -.48, .2, .2, 0, 0], o: [.42, -.80, 0, .1, 0, 0], w: [.24, -1.0, 0, 0, 0, 0], u: [.22, -.95, 0, 0, 0, 0], '@': [.40, -.40, .3, .2, 0, 0],
  m: [0, .05, 0, 0, 0, 1], f: [.13, .18, 1, 0, 1, 0], s: [.13, .55, 1, 0, 0, 0], j: [.24, -.62, 1, 0, 0, 0], t: [.20, .25, .9, .8, 0, 0], l: [.32, .15, .5, 1, 0, 0], k: [.28, .10, .5, .1, 0, 0], r: [.32, .0, .4, .1, 0, 0], '-': [0, 0, 0, 0, 0, 0] };
const VOY = 'aAEeiOowu@';
export function parole(lignes) { const L = lignes.map(([t0, p]) => { const K = []; p.forEach(([a, f, g, b], i) => { const F = FORMES[f], v = VOY.includes(f), d = b - a, o = F.slice(); o[0] *= v ? g : 1; const n = p[i + 1], q = p[i - 1];
      // les lèvres prennent d'avance la forme de la voyelle qui suit (« t » de « tu » est déjà rond)
      if (!v && f !== '-' && n && VOY.includes(n[1])) { const N = FORMES[n[1]]; o[1] = f === 'j' ? Math.min(o[1], N[1]) : o[1] * .4 + N[1] * .6; }
      const av = .035;                                                          // l'image précède très légèrement le son
      if (f === 'm') { K.push([a - av, o], [Math.max(a - av + .034, a + d * .55 - av), o]); } else if (v && d > .11) { K.push([a + Math.min(.05, d * .3) - av, o], [b - Math.min(.05, d * .3) - av, [o[0] * .86, ...o.slice(1)]]); } else K.push([a + d * .45 - av, o]); });
    K.sort((x, y) => x[0] - y[0]); K.unshift([K[0][0] - .09, FORMES['-']]); return [t0, K]; });
  return t => { for (const [t0, K] of L) { const x = t - t0; if (x < K[0][0] || x > K[K.length - 1][0] + .02) continue; let i = 0; while (i + 1 < K.length && x >= K[i + 1][0]) i++; const A = K[i][1], B = (K[i + 1] || K[i])[1], u = K[i + 1] ? dx((x - K[i][0]) / Math.max(.001, K[i + 1][0] - K[i][0])) : 1, m = z => A[z] + (B[z] - A[z]) * u; return { ouv: m(0), lar: m(1), dents: m(2), langue: m(3), mord: m(4), pince: m(5) }; } return null; }; }
