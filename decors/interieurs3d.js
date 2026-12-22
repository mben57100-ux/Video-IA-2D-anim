// =====================================================================
//  interieurs3d.js — pièces en VRAIE 3D éclairées (lumières ponctuelles, ombrage par facette)
//  Même repère que decors3d : X droite, Y haut, Z profondeur (mètres), caméra { x, y, z, f, cy, roll, focus }.
//  Chaque mur / sol / plafond est découpé en carreaux : la couleur de chaque carreau est calculée à partir des
//  lumières (atténuation en distance + angle d'incidence) → dégradés de lumière réalistes, coins sombres,
//  halo de l'ampoule, rai de lune depuis la fenêtre. Meubles = boîtes éclairées face par face.
//
//  interieur(nom, t, cam, o) → SVG 1080×1920
//    nom : 'cuisine' (bled) | 'chambre' (bled) | 'sdb' (bled, miroir) | 'lyon' (cuisine d'appart) | 'tuyau' (dans le siphon)
//    o   : { id, acteurs, lumiere (0..1 ampoule), clignote, vapeur, miroir: (pts, k) => svg, silhouette, porteOuverte, robinet }
// =====================================================================
'use strict';
const C = require('../personnages/communs');
const D = require('./decors3d');
const { f, clamp, lerp, hash, rng } = C;
const { proj, mix, hex } = D;

const toHex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
// éclairement d'un point P de normale n (couleur de base → couleur éclairée)
function eclaire(base, P, n, L, amb) {
  const B = hex(base); let acc = [amb[0], amb[1], amb[2]];
  for (const l of L) {
    if (!l.I) continue;
    const v = [l.p[0] - P[0], l.p[1] - P[1], l.p[2] - P[2]], d = Math.hypot(...v) + 1e-6;
    let ndl = n ? (n[0] * v[0] + n[1] * v[1] + n[2] * v[2]) / d : 1; ndl = Math.max(0, ndl);
    if (l.cone) { const cs = -(v[0] * l.cone[0] + v[1] * l.cone[1] + v[2] * l.cone[2]) / d; ndl *= clamp((cs - l.cone[3]) / .15, 0, 1); }
    const att = l.I / (1 + (d / l.r) ** 2), c = l.c;
    acc = acc.map((a, i) => a + c[i] * att * (.2 + .8 * ndl));
  }
  return toHex(B.map((v, i) => v * acc[i] / (1 + acc[i] * .12)));
}
const coul = h => hex(h).map(v => v / 255);
// lumière seule (multiplicateur RVB 0..1, compressé) pour la couche « multiply »
function lumiere(P, n, L, amb) {
  let acc = [amb[0], amb[1], amb[2]];
  for (const l of L) {
    if (!l.I) continue;
    const v = [l.p[0] - P[0], l.p[1] - P[1], l.p[2] - P[2]], d = Math.hypot(...v) + 1e-6;
    let ndl = n ? Math.max(0, (n[0] * v[0] + n[1] * v[1] + n[2] * v[2]) / d) : 1;
    if (l.cone) { const cs = -(v[0] * l.cone[0] + v[1] * l.cone[1] + v[2] * l.cone[2]) / d; ndl *= clamp((cs - l.cone[3]) / .15, 0, 1); }
    const att = l.I / (1 + (d / l.r) ** 2);
    acc = acc.map((a, i) => a + l.c[i] * att * (.2 + .8 * ndl));
  }
  return toHex(acc.map(v => 255 * Math.pow(1 - Math.exp(-v * 1.4), 1.6)));
}

// ---------- définition des pièces ----------
// motif(surface, u, v, i, j) → couleur de base du carreau
const ZEL = ['#1e6a52', '#e8e0cc', '#1c4a8a', '#e8e0cc', '#c89a2a', '#e8e0cc'];
const zellige = (i, j) => { const k = ((i + j) % 2 === 0) ? ZEL[(Math.floor(i / 2) + Math.floor(j / 2)) % ZEL.length] : (((i * 3 + j) % 4) ? '#e4dcc8' : '#2a5a8a'); return k; };
const PIECES = {
  cuisine: { W: 1.9, D: 4.6, H: 2.9, pas: .29, amb: [.035, .035, .06], brumeC: '#0a0806',
    motif: (s, u, v, i, j) => s === 'sol' ? (((i + j) % 2) ? '#8a4a30' : '#b8a888') : s === 'plafond' ? '#a8a090' : v < 1.25 ? zellige(i, j) : v < 1.32 ? '#2a4a3a' : '#d8ceb4',
    joints: (s, v) => s === 'sol' || (s !== 'plafond' && v < 1.25),
    fenetre: { mur: 'fond', X0: -1.35, X1: -.45, Y0: 1.35, Y1: 2.3 } },
  chambre: { W: 2.0, D: 4.8, H: 3.0, pas: .3, amb: [.1, .11, .17], brumeC: '#05060c',
    motif: (s, u, v, i, j) => s === 'sol' ? (((i + j) % 2) ? '#6a5a48' : '#7a6a56') : s === 'plafond' ? '#8a8478' : v < .9 ? (((i + j) % 2) ? '#2a5a6a' : '#e0d8c4') : v < .96 ? '#1a3a4a' : '#c8c0aa',
    joints: (s, v) => s === 'sol' || (s !== 'plafond' && v < .9),
    fenetre: { mur: 'fond', X0: .2, X1: 1.25, Y0: 1.1, Y1: 2.35, grille: true } },
  sdb: { W: 1.35, D: 2.9, H: 2.6, pas: .2, amb: [.03, .035, .04], brumeC: '#040606',
    motif: (s, u, v, i, j) => s === 'sol' ? (((i + j) % 2) ? '#2a2e34' : '#c8ccd0') : s === 'plafond' ? '#9a9c98' : v < 1.8 ? (((i * 7 + j * 3) % 11 === 0) ? '#2a6aa0' : '#dfe6ea') : '#c0bca8',
    joints: (s, v) => s !== 'plafond' && (s === 'sol' || v < 1.8) },
  lyon: { W: 1.8, D: 4.2, H: 2.6, pas: .3, amb: [.1, .11, .15], brumeC: '#04060a',
    motif: (s, u, v, i, j) => s === 'sol' ? (((i + j) % 2) ? '#3a3a3e' : '#46464c') : s === 'plafond' ? '#a8aab0' : (v > .9 && v < 1.5 && s !== 'gauche') ? '#e8eaee' : '#b8bcc4',
    joints: (s, v) => s === 'sol' || (v > .9 && v < 1.5 && s !== 'gauche'),
    fenetre: { mur: 'fond', X0: .3, X1: 1.4, Y0: 1.1, Y1: 2.2, ville: true } },
};

// boîte éclairée (meuble) : faces visibles depuis la caméra
function boite(c, L, amb, b, brumeF) {
  const [X0, X1, Y0, Y1, Z0, Z1] = b.p, col = b.col, faces = [];
  const Q = (pts, n, cc) => ({ pts, n, cc: cc || col });
  if (c.z < Z0) faces.push(Q([[X0, Y0, Z0], [X1, Y0, Z0], [X1, Y1, Z0], [X0, Y1, Z0]], [0, 0, -1], b.devant));
  if (c.y > Y1) faces.push(Q([[X0, Y1, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X0, Y1, Z1]], [0, 1, 0], b.dessus));
  if (c.y < Y0) faces.push(Q([[X0, Y0, Z0], [X1, Y0, Z0], [X1, Y0, Z1], [X0, Y0, Z1]], [0, -1, 0]));
  if (c.x < X0) faces.push(Q([[X0, Y0, Z0], [X0, Y1, Z0], [X0, Y1, Z1], [X0, Y0, Z1]], [-1, 0, 0], b.cote));
  if (c.x > X1) faces.push(Q([[X1, Y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X1, Y0, Z1]], [1, 0, 0], b.cote));
  let s = '', dmin = 1e9;
  for (const q of faces) {
    const P = q.pts.map(p => proj(c, ...p)); if (P.some(p => !p)) continue;
    const m = q.pts.reduce((a, p) => a.map((v, i) => v + p[i] / 4), [0, 0, 0]);
    s += `<path d="M${P.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="${brumeF(eclaire(q.cc, m, q.n, L, amb), m[2] - c.z)}" stroke="#000" stroke-opacity=".35" stroke-width="1"/>`;
    dmin = Math.min(dmin, ...P.map(p => p.d));
  }
  return { d: (Z0 + Z1) / 2 - c.z + (b.dz || 0), svg: s + (b.extra ? b.extra(c, L, amb) : '') };
}

function meubles(nom, t, c, o) {
  const M = [];
  if (nom === 'cuisine') {
    M.push({ p: [1.25, 1.9, 0, .88, 1.6, 4.0], col: '#6a5a4a', devant: '#5a4a3a', dessus: '#c8c0b0' });                 // plan de travail + évier (mur droit)
    M.push({ p: [1.4, 1.75, .88, .9, 2.3, 2.9], col: '#2a2a2e', dz: -.4, nom: 'evier' });                                // bac d'évier (creux sombre)
    M.push({ p: [1.82, 1.9, .9, 1.25, 2.55, 2.65], col: '#9aa0a8', dz: -.5 });                                         // robinet
    M.push({ p: [-1.9, -1.25, 0, .82, 1.5, 3.2], col: '#4a3a2e', devant: '#3a2e24', dessus: '#8a7a64' });              // meuble gauche
    M.push({ p: [-1.75, -1.35, .82, .92, 1.9, 2.5], col: '#2a2a2e', dessus: '#1a1a1c' });                              // réchaud
    M.push({ p: [-1.72, -1.38, .92, 1.12, 2.0, 2.4], col: '#7a7e86', dessus: '#3a3c40', nom: 'casserole' });          // casserole
    M.push({ p: [-1.85, -1.5, 0, .55, 3.4, 3.75], col: '#2a5ab8', dessus: '#4a7ad8' });                                // bouteille de butane
    M.push({ p: [-1.9, -1.6, 1.7, 1.74, 1.4, 3.4], col: '#5a4030' });                                                  // étagère
    for (let i = 0; i < 4; i++) M.push({ p: [-1.88, -1.66, 1.74, 1.95 + (i % 2) * .1, 1.55 + i * .45, 1.85 + i * .45], col: ['#a85a30', '#e0d8c0', '#2a6a5a', '#c08a40'][i] });  // tajines / pots
  } else if (nom === 'chambre') {
    M.push({ p: [-2.0, -.75, 0, .45, 1.2, 4.0], col: '#3a2a20', devant: '#2a1e16' });                                  // lit (sommier)
    M.push({ p: [-2.0, -.72, .45, .62, 1.25, 4.0], col: '#8a2a2a', dessus: '#9a3030', devant: '#7a2424' });           // couverture kabyle
    M.push({ p: [-2.0, -1.1, .62, .78, 3.4, 3.95], col: '#d8d0c0' });                                                  // oreiller
    M.push({ p: [1.4, 2.0, 0, 1.9, 1.0, 2.0], col: '#4a3424', devant: '#3a2818' });                                    // armoire
    M.push({ p: [-.6, .6, 0, .01, 1.4, 3.4], col: '#6a2a2a', dessus: '#7a3030', dz: 3 });                              // tapis
  } else if (nom === 'sdb') {
    M.push({ p: [-.45, .45, .75, .9, 2.45, 2.9], col: '#e8eaec', dessus: '#f0f2f4' });                                // lavabo
    M.push({ p: [-.08, .08, .0, .75, 2.65, 2.85], col: '#d8dadc' });                                                   // colonne
    M.push({ p: [-.04, .04, .9, 1.05, 2.72, 2.84], col: '#a0a6ae', dz: -.3 });                                         // robinet
    M.push({ p: [-.5, .5, 1.25, 2.15, 2.86, 2.9], col: '#2a2420', nom: 'cadreMiroir' });                               // armoire-miroir
  } else if (nom === 'lyon') {
    M.push({ p: [-1.8, -1.2, 0, .9, 1.2, 4.2], col: '#3a3e46', devant: '#2e3238', dessus: '#9a9ea6' });                // plan de travail
    M.push({ p: [-1.7, -1.3, .9, .92, 2.4, 3.0], col: '#1a1c20', dz: -.4 });                                           // évier
    M.push({ p: [-1.8, -1.72, .92, 1.35, 2.66, 2.74], col: '#c0c4cc', dz: -.5, nom: 'robinet' });                     // robinet
    M.push({ p: [1.1, 1.8, 0, 1.9, 3.3, 4.0], col: '#d0d2d6', devant: '#c4c6ca' });                                    // frigo
    M.push({ p: [-.5, .5, 0, .75, 1.6, 2.4], col: '#5a4030', dessus: '#6a4a38' });                                     // table
  }
  return M;
}

function interieur(nom, t, cam, o = {}) {
  if (nom === 'tuyau') return tuyau(t, cam, o);
  const id = 'i3' + (o.id ?? 0) + '_', c = cam.cx ? cam : D.camera(cam), P = PIECES[nom], { W, D: Dp, H, pas } = P;
  // lumières
  const flick = o.clignote ? (hash(Math.floor(t * 12), 91) < o.clignote ? .15 : 1) * (.9 + .1 * Math.sin(t * 40)) : 1;
  const ampoule = (o.lumiere ?? 1) * flick;
  const L = [];
  if (nom === 'cuisine') L.push({ p: [0, H - .35, 2.4], c: coul('#ffc27a'), I: 2.6 * ampoule, r: 1.5 }), L.push({ p: [-.9, 1.8, Dp + 1.2], c: coul('#7a90d0'), I: .55, r: 2.2, cone: [0, -.35, -1, .55] });
  if (nom === 'chambre') L.push({ p: [.7, 1.8, Dp + 1.4], c: coul('#8aa0e0'), I: 1.6, r: 2.4, cone: [0, -.45, -1, .6] }), L.push({ p: [1.6, 1.2, 1.0], c: coul('#ff9a50'), I: .5 * (o.lumiere ?? 0), r: 1.2 });
  if (nom === 'sdb') L.push({ p: [0, H - .25, 1.6], c: coul('#d8f0e8'), I: 2.2 * ampoule, r: 1.2 });
  if (nom === 'lyon') L.push({ p: [.85, 1.7, Dp + 1.2], c: coul('#ffb070'), I: .7, r: 2.2, cone: [0, -.3, -1, .5] }), L.push({ p: [0, H - .3, 2.2], c: coul('#fff0d8'), I: 1.2 * (o.lumiere ?? 0), r: 1.6 });
  if (o.lumieres) L.push(...o.lumieres);
  const amb = P.amb, fogC = P.brumeC;
  const brumeF = (col, d) => mix(col, fogC, clamp(d / 9, 0, .5) * .35);
  const quad = (pts, col, joint) => { const Pp = pts.map(p => proj(c, ...p)); if (Pp.some(p => !p)) return ''; return `<path d="M${Pp.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="${col}" stroke="${joint ? mix(col, '#000', .45) : col}" stroke-width="${joint ? 1.2 : .8}"/>`; };
  const F = P.fenetre;
  const dansFenetre = (s, x, y) => F && F.mur === s && x > F.X0 && x < F.X1 && y > F.Y0 && y < F.Y1;
  let s = `<rect width="1080" height="1920" fill="#000"/>`;
  const zA = Math.max(c.z + .15, 0);
  // surfaces : [nom, normale, fonction (i,j) → 4 coins, nb i, nb j, (u,v) du centre]
  let lumi = '';                                        // carte de lumière (floutée puis multipliée)
  const surf = (nomS, n, ni, nj, coin, uv) => {
    let g = '';
    for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) {
      const q = coin(i, j); if (!q) continue;
      const m = q.reduce((a, p) => a.map((v, k) => v + p[k] / 4), [0, 0, 0]), [u, v] = uv(m);
      if (dansFenetre(nomS, u, v)) { lumi += quad(q, '#ffffff', false); continue; }
      g += quad(q, P.motif(nomS, u, v, i, j), P.joints(nomS, v));
      const lc = lumiere(m, n, L, amb); lumi += quad(q, lc, false).replace('stroke-width="0.8"', 'stroke-width="2"');
    }
    return g;
  };
  const nz = Math.ceil((Dp - zA) / pas), nx = Math.ceil(2 * W / pas), ny = Math.ceil(H / pas);
  const Zc = k => Math.min(Dp, zA + k * pas), Xc = k => Math.min(W, -W + k * pas), Yc = k => Math.min(H, k * pas);
  s += surf('plafond', [0, -1, 0], nx, nz, (i, j) => [[Xc(i), H, Zc(j)], [Xc(i + 1), H, Zc(j)], [Xc(i + 1), H, Zc(j + 1)], [Xc(i), H, Zc(j + 1)]], m => [m[0], m[2]]);
  s += surf('fond', [0, 0, -1], nx, ny, (i, j) => [[Xc(i), Yc(j), Dp], [Xc(i + 1), Yc(j), Dp], [Xc(i + 1), Yc(j + 1), Dp], [Xc(i), Yc(j + 1), Dp]], m => [m[0], m[1]]);
  // fenêtre : ciel de nuit + lune / ville, croisillons ou grille en fer forgé
  if (F) {
    const fp = [[F.X0, F.Y0, Dp], [F.X1, F.Y0, Dp], [F.X1, F.Y1, Dp], [F.X0, F.Y1, Dp]].map(p => proj(c, ...p));
    if (fp.every(Boolean)) {
      const d = `M${fp.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z`, k = fp[0].k;
      let vue = `<rect x="-200" y="-200" width="1480" height="2320" fill="${F.ville ? '#0c1020' : '#0a1028'}"/>`;
      if (F.ville) for (let i = 0; i < 40; i++) vue += `<rect x="${f(fp[0].x + hash(i, 5) * (fp[1].x - fp[0].x))}" y="${f(fp[3].y + (.45 + hash(i, 6) * .55) * (fp[0].y - fp[3].y))}" width="${f(k * .04)}" height="${f(k * .05)}" fill="#ffc870" opacity="${f(.3 + hash(i, 7) * .6)}"/>`;
      else vue += `<circle cx="${f(lerp(fp[0].x, fp[1].x, .7))}" cy="${f(lerp(fp[3].y, fp[0].y, .3))}" r="${f(k * .09)}" fill="#e8eeff"/><circle cx="${f(lerp(fp[0].x, fp[1].x, .7))}" cy="${f(lerp(fp[3].y, fp[0].y, .3))}" r="${f(k * .3)}" fill="#9ab0ff" opacity=".25" filter="url(#${id}fl20)"/>`;
      for (let i = 0; i < 25; i++) vue += `<circle cx="${f(lerp(fp[0].x, fp[1].x, hash(i, 8)))}" cy="${f(lerp(fp[3].y, fp[0].y, hash(i, 9) * .6))}" r="1.5" fill="#fff" opacity="${f(.3 + .5 * hash(i, 3))}"/>`;
      if (o.silhouetteFenetre) vue += o.silhouetteFenetre(fp);
      s += `<defs><clipPath id="${id}fc"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id}fc)">${vue}</g>`;
      // cadre + barreaux
      const bar = (a, b, w) => { const pa = proj(c, ...a), pb = proj(c, ...b); return pa && pb ? `<path d="M${f(pa.x)},${f(pa.y)} L${f(pb.x)},${f(pb.y)}" stroke="#14100c" stroke-width="${f(pa.k * w)}"/>` : ''; };
      let g = `<path d="${d}" fill="none" stroke="#2a2018" stroke-width="${f(k * .07)}"/>`;
      if (F.grille) { for (let x = F.X0 + .18; x < F.X1; x += .18) g += bar([x, F.Y0, Dp], [x, F.Y1, Dp], .018); for (let y = F.Y0 + .3; y < F.Y1; y += .3) g += bar([F.X0, y, Dp], [F.X1, y, Dp], .015); }
      else { g += bar([(F.X0 + F.X1) / 2, F.Y0, Dp], [(F.X0 + F.X1) / 2, F.Y1, Dp], .035); g += bar([F.X0, (F.Y0 + F.Y1) / 2, Dp], [F.X1, (F.Y0 + F.Y1) / 2, Dp], .03); }
      s += g;
    }
  }
  s += surf('gauche', [1, 0, 0], nz, ny, (i, j) => [[-W, Yc(j), Zc(i)], [-W, Yc(j), Zc(i + 1)], [-W, Yc(j + 1), Zc(i + 1)], [-W, Yc(j + 1), Zc(i)]], m => [m[2], m[1]]);
  s += surf('droite', [-1, 0, 0], nz, ny, (i, j) => [[W, Yc(j), Zc(i)], [W, Yc(j), Zc(i + 1)], [W, Yc(j + 1), Zc(i + 1)], [W, Yc(j + 1), Zc(i)]], m => [m[2], m[1]]);
  s += surf('sol', [0, 1, 0], nx, nz, (i, j) => [[Xc(i), 0, Zc(j)], [Xc(i + 1), 0, Zc(j)], [Xc(i + 1), 0, Zc(j + 1)], [Xc(i), 0, Zc(j + 1)]], m => [m[0], m[2]]);
  s += `<defs><filter id="${id}lm" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="2040" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="34"/><feComponentTransfer><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer></filter></defs><g filter="url(#${id}lm)" style="mix-blend-mode:multiply">${lumi}</g>`;
  // porte (mur droit de la chambre) : entrebâillée sur le noir du patio
  if (nom === 'chambre') {
    const pz0 = 2.9, pz1 = 3.8, ouv = o.porteOuverte ?? .35;
    const fente = [[W - .001, 0, pz0], [W - .001, 2.1, pz0], [W - .001, 2.1, lerp(pz0, pz1, ouv)], [W - .001, 0, lerp(pz0, pz1, ouv)]].map(p => proj(c, ...p));
    if (fente.every(Boolean)) {
      s += `<path d="M${fente.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="#010102"/>`;
      if (o.silhouettePorte) s += o.silhouettePorte(fente);
      s += quad([[W - .01, 0, lerp(pz0, pz1, ouv)], [W - .01, 2.1, lerp(pz0, pz1, ouv)], [W - .45, 2.1, pz1 + .1], [W - .45, 0, pz1 + .1]], eclaire('#2a4a8a', [W - .2, 1, pz1], [-1, 0, 0], L, amb));
    }
  }
  // rai de lune au sol + halo de l'ampoule
  let lum = '';
  if (F && !F.ville) {
    const pts = [[F.X0 - .1, 0, Dp - 1.9], [F.X1 + .1, 0, Dp - 1.9], [F.X1, 0, Dp - .3], [F.X0, 0, Dp - .3]].map(p => proj(c, ...p));
    if (pts.every(Boolean)) lum += `<path d="M${pts.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="#9ab0ff" opacity=".16" filter="url(#${id}fl20)" style="mix-blend-mode:screen"/>`;
    const a = [[F.X0, F.Y1, Dp], [F.X1, F.Y1, Dp], [F.X1 + .1, 0, Dp - 1.9], [F.X0 - .1, 0, Dp - 1.9]].map(p => proj(c, ...p));
    if (a.every(Boolean)) lum += `<path d="M${a.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="#b8c8ff" opacity=".07" filter="url(#${id}fl40)" style="mix-blend-mode:screen"/>`;
  }
  for (const l of L) {
    if (l.cone || !l.I) continue; const p = proj(c, ...l.p); if (!p) continue;
    const col = toHex(l.c.map(v => v * 255));
    lum += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.k * .9)}" fill="${col}" opacity="${f(.22 * Math.min(1, l.I))}" filter="url(#${id}fl40)" style="mix-blend-mode:screen"/>`;
    if (l.ampoule !== false) lum += `<path d="M${f(p.x)},${f(p.y - p.k * .35)} L${f(p.x)},${f(p.y - p.k * .08)}" stroke="#111" stroke-width="${f(p.k * .01)}"/><circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.k * .055)}" fill="${mix('#3a3028', '#fff6e0', Math.min(1, l.I))}"/>`;
  }
  // meubles + acteurs, triés en profondeur
  const objs = meubles(nom, t, c, o).map(b => {
    const r = boite(c, L, amb, b, brumeF);
    if (b.nom === 'cadreMiroir' && o.miroir) {
      const [X0, X1, Y0, Y1, Z0] = b.p, m = [[X0 + .06, Y1 - .06, Z0 - .001], [X1 - .06, Y1 - .06, Z0 - .001], [X1 - .06, Y0 + .06, Z0 - .001], [X0 + .06, Y0 + .06, Z0 - .001]].map(p => proj(c, ...p));
      if (m.every(Boolean)) r.svg += o.miroir(m, m[0].k, id);
    }
    if (b.nom === 'casserole' && o.vapeur) r.svg += vapeur(c, t, id, [(b.p[0] + b.p[1]) / 2, b.p[3], (b.p[4] + b.p[5]) / 2], o.vapeur);
    if ((b.nom === 'robinet' || b.nom === 'evier') && o.robinet) { const a = proj(c, b.p[0] + .02, b.p[2] + .4, (b.p[4] + b.p[5]) / 2), z = proj(c, b.p[0] + .02, b.p[2] - .02, (b.p[4] + b.p[5]) / 2); if (a && z) r.svg += `<path d="M${f(a.x)},${f(a.y)} L${f(z.x)},${f(z.y)}" stroke="#a8c8ff" stroke-width="${f(a.k * .02)}" opacity="${f(.7 * o.robinet)}" stroke-dasharray="${f(a.k * .05)} ${f(a.k * .02)}" stroke-dashoffset="${f(-t * 400)}"/>`; }
    return r;
  });
  const Lp = L.find(l => !l.cone && l.I) || L[0];
  const Lc = Lp ? Lp.c : [.7, .76, 1], k = (Lp ? Math.min(1.3, .35 + Lp.I * .55) : .6);
  const LA = { teinte: [Lc[0] * k, Lc[1] * k, Lc[2] * k], rim: o.rim || (nom === 'chambre' ? '#a8bcff' : '#ffd8a0'), rimOp: .7, dir: o.dirLum || [.4, -1], expo: () => 1 };
  const acteurs = D.rendActeurs(c, id, o.acteurs, .03, t, LA);
  // poussière dans la lumière + vignette d'ombre
  let pous = ''; for (let i = 0; i < 40; i++) { const X = (hash(i, 31) - .5) * 2 * W, Y = .3 + hash(i, 32) * (H - .5) + Math.sin(t * .6 + i) * .08, Z = 1 + hash(i, 33) * (Dp - 1), p = proj(c, X + Math.sin(t * .3 + i * 2) * .1, Y, Z); if (p) pous += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(Math.max(.8, p.k * .006))}" fill="#fff4dc" opacity="${f(.25 * hash(i, 34))}"/>`; }
  return `<defs>${D.defsCommunes(id, fogC)}</defs><g transform="rotate(${f(c.roll)} 540 960)">${s}${lum}${D.trier([...objs, ...acteurs])}${pous}</g>`;
}

// vapeur qui monte (casserole d'eau bouillante)
function vapeur(c, t, id, P, force = 1) {
  let s = ''; for (let i = 0; i < 14; i++) { const ph = (t * .45 + i / 14) % 1, X = P[0] + Math.sin(t * 1.3 + i * 2.1) * .12 * ph, Y = P[1] + ph * 1.3, p = proj(c, X, Y, P[2] + Math.cos(i) * .05); if (!p) continue; s += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(p.k * (.06 + ph * .22))}" ry="${f(p.k * (.05 + ph * .16))}" fill="#e8ecf4" opacity="${f(.28 * force * Math.sin(ph * Math.PI))}"/>`; }
  return `<g filter="url(#${id}fl20)">${s}</g>`;
}

// dans le siphon : tunnel de tuyau rouillé en 3D, la caméra avance ; au fond, des yeux qui s'allument
function tuyau(t, cam, o) {
  const id = 'i3' + (o.id ?? 0) + '_';
  const courbe = z => [Math.sin(z * .35) * .3, Math.cos(z * .27) * .2 - .2];
  const [cx0, cy0] = courbe(cam.z ?? 0);
  const c = D.camera({ x: cx0 * .85, y: cy0 * .85 + .05, z: cam.z ?? 0, f: cam.f ?? 900, cy: 960, roll: cam.roll ?? 0 });
  const R = .55, N = 36, L = .3; let s = `<rect width="1080" height="1920" fill="#030201"/>`;
  const z0 = Math.floor(c.z / L) * L;
  for (let k = 60; k >= 0; k--) {
    const za = z0 + k * L, zb = za + L; if (za < c.z + .15) continue;
    const [ox, oy] = courbe(za), [qx, qy] = courbe(zb), joint = Math.round(za / L) % 6 === 0;
    for (let a = 0; a < N; a++) {
      const t0 = a / N * Math.PI * 2, t1 = (a + 1) / N * Math.PI * 2, tm = (t0 + t1) / 2;
      const pts = [[ox + Math.cos(t0) * R, oy + Math.sin(t0) * R, za], [ox + Math.cos(t1) * R, oy + Math.sin(t1) * R, za], [qx + Math.cos(t1) * R, qy + Math.sin(t1) * R, zb], [qx + Math.cos(t0) * R, qy + Math.sin(t0) * R, zb]].map(p => proj(c, ...p));
      if (pts.some(p => !p)) continue;
      const d = za - c.z, lampe = Math.exp(-d * .42), bas = -Math.sin(tm);          // lampe frontale + eau au fond
      const eau = bas > .82, rv = Math.sin(za * 1.1 + tm * .8) + Math.sin(za * 2.3 - tm * 1.6) * .6 + Math.sin(tm * 7 + za * 3) * .15, rouille = rv > .7, coulure = Math.sin(tm * 11 + 2) > .92 && !eau;
      let base = eau ? '#1a2a26' : rouille ? mix('#4a463c', '#4e3020', clamp((rv - .7) * 1.5, 0, 1)) : coulure ? '#3a4a3a' : '#4a463c';
      if (joint) base = mix(base, '#6a6250', .5);
      let lit = lampe * (.55 + .45 * Math.max(0, Math.cos(tm - 1.2)));
      if (eau) lit *= .8 + .5 * Math.max(0, Math.sin(za * 9 + t * 6 + a));                  // reflets qui bougent
      const col = mix('#020101', base, clamp(lit * 1.6, 0, 1));
      s += `<path d="M${pts.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="${col}" stroke="${col}" stroke-width="1.2"/>`;
      if (eau && lit > .25 && hash(a, Math.round(za / L) + 3) < .3) s += `<path d="M${f(pts[0].x)},${f(pts[0].y)} L${f(pts[1].x)},${f(pts[1].y)}" stroke="#cfe4dc" stroke-width="${f(1 + 3 * lampe)}" opacity="${f(.5 * lit)}"/>`;
    }
  }
  // brume au fond + gouttes
  const fond = proj(c, ...courbe(c.z + 9), c.z + 9);
  if (fond) s += `<circle cx="${f(fond.x)}" cy="${f(fond.y)}" r="${f(fond.k * .7)}" fill="#000" opacity=".85" filter="url(#${id}fl20)"/>`;
  for (let i = 0; i < 8; i++) { const zz = c.z + 1 + ((i * 1.3 + t * .1) % 6), [gx, gy] = courbe(zz), ph = (t * 1.4 + i * .37) % 1, p = proj(c, gx + (hash(i, 9) - .5) * .6, gy + R * .9 - ph * R * 1.7, zz); if (p) s += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(p.k * .008)}" ry="${f(p.k * .02)}" fill="#cfe4e8" opacity="${f(.7 * Math.exp(-(zz - c.z) * .3))}"/>`; }
  if (o.yeux) {
    const zz = c.z + 4.5, [ex, ey] = courbe(zz), p = proj(c, ex, ey - .15, zz);
    if (p) { s += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(p.k * .5)}" ry="${f(p.k * .3)}" fill="#ff5000" opacity="${f(.25 * o.yeux)}" filter="url(#${id}fl20)"/>`;
      for (const sd of [-1, 1]) s += `<ellipse cx="${f(p.x + sd * p.k * .11)}" cy="${f(p.y)}" rx="${f(p.k * .18)}" ry="${f(p.k * .11)}" fill="#ff7010" opacity="${f(.5 * o.yeux)}" filter="url(#${id}fl20)"/><ellipse cx="${f(p.x + sd * p.k * .11)}" cy="${f(p.y)}" rx="${f(p.k * .06)}" ry="${f(p.k * .035)}" fill="#ffc040" opacity="${f(o.yeux)}"/><ellipse cx="${f(p.x + sd * p.k * .11)}" cy="${f(p.y)}" rx="${f(p.k * .01)}" ry="${f(p.k * .032)}" fill="#200800" opacity="${f(o.yeux)}"/>`; }
  }
  return `<defs>${D.defsCommunes(id, '#020100')}</defs><g transform="rotate(${f(c.roll)} 540 960)">${s}</g>`;
}

module.exports = { interieur, PIECES };
