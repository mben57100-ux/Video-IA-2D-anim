// =====================================================================
//  decors3d.js — paysages en VRAIE perspective (2,5D) pour les vidéos d'horreur verticales
//  Une caméra se déplace dans un monde en mètres (X droite, Y haut, Z profondeur) ;
//  chaque élément (arbre, roseau, dune, mur, porte, particule, personnage) est projeté :
//      écran = centre + (P − caméra) × focale / distance
//  → parallaxe réelle, objets qui défilent quand la caméra avance, brume atmosphérique
//    qui augmente avec la distance, flou de profondeur (premier plan), rayons de lune, particules 3D.
//
//  scene(nom, t, cam, options) → string SVG (1080×1920, à passer ensuite dans C.cadre)
//    nom     : 'foret' | 'fleuve' | 'desert' | 'couloir'
//    cam     : { x, y, z, f (focale px), cy (ligne d'horizon), roll (deg), focus (m, mise au point) }
//    options : { acteurs: [{ X, Z, Y?, hauteur (m), refPx (hauteur du perso en px à échelle 1), rendu: (x, y, echelle) => svg, immersion? }],
//                id, brume (densité), lumiere (0..1) }
// =====================================================================
'use strict';
const C = require('../personnages/communs');
const { f, clamp, lerp, hash, rng } = C;

// ---------- caméra & projection ----------
function camera(o = {}) {
  return { x: o.x ?? 0, y: o.y ?? 1.6, z: o.z ?? 0, f: o.f ?? 1150, cx: 540, cy: o.cy ?? 860, roll: o.roll ?? 0, focus: o.focus ?? 8, ouverture: o.ouverture ?? 1 };
}
// caméra « à l'épaule » : micro-mouvements organiques
function epaule(cam, t, force = 1) {
  return { ...cam, x: cam.x + C.noise(t * .7, 1) * .04 * force, y: cam.y + C.noise(t * .9, 2) * .025 * force, roll: (cam.roll || 0) + C.noise(t * .5, 3) * .6 * force };
}
function proj(c, X, Y, Z) { const d = Z - c.z; if (d < .12) return null; const k = c.f / d; return { x: c.cx + (X - c.x) * k, y: c.cy - (Y - c.y) * k, k, d }; }

// ---------- couleurs ----------
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = hex(a), B = hex(b); k = clamp(k, 0, 1); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
const brume = (d, dens) => 1 - Math.exp(-d * dens);

// ---------- défs partagées par image : flous de profondeur + filtres de brume pour les persos ----------
const NIV_FLOU = [0, 1.5, 3, 5, 8, 12];
function defsCommunes(id, fog) {
  let s = NIV_FLOU.slice(1).map((v, i) => `<filter id="${id}df${i + 1}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${v}"/></filter>`).join('');
  const F = hex(fog).map(v => v / 255);
  for (let i = 1; i <= 10; i++) { const a = i / 10 * .85; s += `<filter id="${id}bm${i}" color-interpolation-filters="sRGB"><feColorMatrix values="${1 - a} 0 0 0 ${f(a * F[0])}  0 ${1 - a} 0 0 ${f(a * F[1])}  0 0 ${1 - a} 0 ${f(a * F[2])}  0 0 0 1 0"/></filter>`; }
  return s + C.flou(`${id}fl20`, 20) + C.flou(`${id}fl40`, 40) + C.flou(`${id}fl8`, 8);
}
// niveau de flou (profondeur de champ) pour un objet à la distance d
function nivFlou(c, d) { const sd = Math.abs(1 / d - 1 / c.focus) * c.f * .012 * c.ouverture; let n = 0; for (let i = 1; i < NIV_FLOU.length; i++) if (sd >= NIV_FLOU[i] * .8) n = i; return n; }
const attrFlou = (id, n) => n ? ` filter="url(#${id}df${n})"` : '';

// ---------- formes procédurales (calculées une fois, en unités : hauteur 1, base en (0,0), y vers le haut = négatif) ----------
const CACHE = {};
function arbreMort(seed) {
  const k = 'am' + seed; if (CACHE[k]) return CACHE[k];
  const r = rng(seed), parts = [];
  const branche = (x, y, a, L, w, n) => {
    const x2 = x + Math.sin(a) * L, y2 = y - Math.cos(a) * L, cx = (x + x2) / 2 + (r() - .5) * L * .25, cy = (y + y2) / 2;
    parts.push(C.effile([x, y], [lerp(x, cx, .6), lerp(y, cy, .6)], [lerp(cx, x2, .4), lerp(cy, y2, .4)], [x2, y2], w, w * .55, n > 2 ? 4 : 3, 1));
    if (n <= 0 || w < .004) return;
    const nb = n > 3 ? 2 : 2 + (r() < .5 ? 1 : 0);
    for (let i = 0; i < nb; i++) branche(x2, y2, a + (i - (nb - 1) / 2) * (.5 + r() * .4) + (r() - .5) * .3, L * (.62 + r() * .2), w * .6, n - 1);
  };
  // tronc tordu + racines
  parts.push(C.effile([-.035, 0], [-.02, -.15], [.03, -.25], [0, -.42], .075, .04, 8, 1));
  parts.push(`M-.09,0 Q-.04,-.04 -.02,-.06 L.02,-.06 Q.05,-.03 .1,0Z`);
  branche(0, -.42, (r() - .5) * .2, .2, .04, 4);
  return (CACHE[k] = parts.join(''));
}
function sapin(seed) {
  const k = 'sp' + seed; if (CACHE[k]) return CACHE[k];
  const r = rng(seed); let d = `M-.02,0 L-.016,-.2 L.016,-.2 L.02,0Z`;
  const N = 7;
  for (let i = 0; i < N; i++) {
    const y0 = -.1 - i * .125, w = .27 * (1 - i / (N + 1.5)) * (.85 + r() * .3), h = .26;
    const pts = [[r() * .02 - .01, y0 - h], [w * .55, y0 - h * .35]];
    const nb = 4 + Math.floor(r() * 3);                            // pointes de branches qui tombent
    for (let j = 0; j <= nb; j++) { const xx = w - j * w * 2 / nb; pts.push([xx, y0 + .025 + r() * .02], [xx - w / nb, y0 - .01]); }
    pts.pop(); pts.push([-w * .55, y0 - h * .35]);
    d += C.poly(pts);
  }
  return (CACHE[k] = d);
}
function roseau(seed) {
  const k = 'ro' + seed; if (CACHE[k]) return CACHE[k];
  const r = rng(seed); let d = '';
  for (let i = 0; i < 9; i++) { const x = (r() - .5) * .25, h = .6 + r() * .4, b = (r() - .5) * .3; d += C.effile([x, 0], [x + b * .2, -h * .4], [x + b * .6, -h * .75], [x + b, -h], .018, .002, 8, 1); if (r() < .35) d += `M${f(x + b - .012)},${f(-h + .12)} a.012,.06 0 1,0 .024,0 a.012,.06 0 1,0 -.024,0Z`; }
  return (CACHE[k] = d);
}
const touffe = seed => { const k = 'tf' + seed; if (CACHE[k]) return CACHE[k]; const r = rng(seed); let d = ''; for (let i = 0; i < 6; i++) { const x = (r() - .5) * .3, h = .1 + r() * .15, b = (r() - .5) * .15; d += C.effile([x, 0], [x, -h * .5], [x + b * .5, -h * .8], [x + b, -h], .02, .002, 5, 1); } return (CACHE[k] = d); };

// ---------- ciel, lune, étoiles, montagnes, rayons ----------
function ciel(c, t, o) {
  const id = o.id, haut = o.ciel || ['#03040a', '#0c1224'], mx = o.lune?.[0] ?? 760, my = o.lune?.[1] ?? 360;
  let etoiles = '';
  for (let i = 0; i < 140; i++) { const x = hash(i, 11) * 1080, y = hash(i, 12) * (c.cy - 80), s = .6 + hash(i, 13) * 1.8, tw = .4 + .6 * Math.abs(Math.sin(t * (1 + hash(i, 14) * 3) + i)); etoiles += `<circle cx="${f(x - c.x * 2)}" cy="${f(y)}" r="${f(s)}" fill="#dfe6ff" opacity="${f(tw * (.3 + hash(i, 15) * .6) * (1 - y / c.cy))}"/>`; }
  return `<defs>${C.lineaire(`${id}ci`, [[0, haut[0]], [1, haut[1]]])}${C.radial(`${id}lh`, [[0, '#9ab4ff', .35], [.3, '#9ab4ff', .12], [1, '#9ab4ff', 0]])}</defs>
    <rect x="-200" y="-200" width="1480" height="2320" fill="url(#${id}ci)"/>${etoiles}
    ${o.voieLactee ? `<ellipse cx="420" cy="${f(c.cy * .45)}" rx="900" ry="90" transform="rotate(-28 420 ${f(c.cy * .45)})" fill="#8090c0" opacity=".14" filter="url(#${id}fl40)"/><ellipse cx="420" cy="${f(c.cy * .45)}" rx="700" ry="30" transform="rotate(-28 420 ${f(c.cy * .45)})" fill="#c0c8ff" opacity=".1" filter="url(#${id}fl20)"/>` : ''}
    ${o.pasDeLune ? '' : `<circle cx="${mx}" cy="${my}" r="420" fill="url(#${id}lh)"/><circle cx="${mx}" cy="${my}" r="58" fill="#dbe4ff"/><circle cx="${mx - 18}" cy="${my - 12}" r="12" fill="#b9c6ea"/><circle cx="${mx + 20}" cy="${my + 14}" r="8" fill="#c4cff0"/><circle cx="${mx + 6}" cy="${my - 24}" r="5" fill="#c4cff0"/>`}`;
}
function montagnes(c, couches, fog, dens) {
  // chaînes très lointaines (Z en mètres), parallaxe réelle selon cam.x
  return couches.map((m, i) => {
    const pts = []; for (let x = -200; x <= 1280; x += 40) { const X = (x - c.cx) / c.f * m.Z + c.x; const h = m.h * (.55 + .45 * Math.sin(X * m.fr + i * 2) * Math.cos(X * m.fr * .37 + i)) + m.h * .2 * Math.sin(X * m.fr * 3.1); const p = proj(c, X, h, m.Z); pts.push([x, p.y]); }
    const col = mix(m.col, fog, brume(m.Z, dens));
    return `<path d="M-200,${f(c.cy + 40)} ${pts.map(p => `L${f(p[0])},${f(p[1])}`).join(' ')} L1280,${f(c.cy + 40)}Z" fill="${col}"/>`;
  }).join('');
}
function rayons(id, mx, my, n = 7, op = .07) {
  let s = ''; for (let i = 0; i < n; i++) { const a = -.95 + i * (.9 / n) + Math.sin(i * 3.3) * .05, L = 2200, w = .03 + (i % 3) * .015; s += `<path d="M${mx},${my} L${f(mx + Math.sin(a - w) * L)},${f(my + Math.cos(a - w) * L)} L${f(mx + Math.sin(a + w) * L)},${f(my + Math.cos(a + w) * L)}Z" fill="url(#${id}ry)"/>`; }
  return `<defs><linearGradient id="${id}ry" gradientUnits="userSpaceOnUse" x1="${mx}" y1="${my}" x2="${mx - 600}" y2="${my + 1500}"><stop offset="0" stop-color="#b8c8ff" stop-opacity="${op}"/><stop offset="1" stop-color="#b8c8ff" stop-opacity="0"/></linearGradient></defs><g filter="url(#${id}fl20)" style="mix-blend-mode:screen">${s}</g>`;
}
// sol : dégradé de l'horizon (brume) vers le premier plan
const sol = (c, id, pres, loin) => `<defs>${C.lineaire(`${id}sl`, [[0, loin], [.12, mix(loin, pres, .6)], [1, pres]])}</defs><rect x="-100" y="${f(c.cy - 2)}" width="1280" height="${f(1922 - c.cy + 100)}" fill="url(#${id}sl)"/>`;
// bancs de brume qui dérivent (à des profondeurs réelles)
function bancsBrume(c, t, id, col, n = 5, op = .16) {
  let s = ''; for (let i = 0; i < n; i++) { const Z = c.z + 6 + i * 9, X = ((i * 7.3 + t * .4) % 30) - 15, p = proj(c, X, .4, Z); if (!p) continue; s += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(p.k * 9)}" ry="${f(p.k * .7)}" fill="${col}" opacity="${f(op * (1 - i / n * .5))}" filter="url(#${id}fl40)"/>`; }
  return s;
}

// ---------- particules 3D (lucioles, poussière, sable, brume d'eau) ----------
function particules(c, t, id, type, n = 70) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const L = 26, baseZ = hash(i, 21) * L, Z = c.z + 1 + (((baseZ - c.z) % L) + L) % L;
    let X = (hash(i, 22) - .5) * 12 + c.x, Y = hash(i, 23) * 3.2;
    if (type === 'sable') { X += ((t * 3 + hash(i, 24) * 20) % 20) - 10; Y = hash(i, 23) * 1.5 + Math.sin(t * 2 + i) * .1; }
    else { X += Math.sin(t * .5 + i) * .4; Y += Math.sin(t * .7 + i * 1.3) * .25; }
    const p = proj(c, X, Y, Z); if (!p || p.x < -50 || p.x > 1130 || p.y < -50 || p.y > 1970) continue;
    const n2 = nivFlou(c, p.d), op = (1 - brume(p.d, .05));
    if (type === 'lucioles') { const on = .5 + .5 * Math.sin(t * (2 + hash(i, 25) * 3) + i); s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(Math.max(1.2, p.k * .025))}" fill="#d8ff9a" opacity="${f(on * op)}"${attrFlou(id, Math.max(1, n2))}/>`; }
    else if (type === 'sable') s += `<path d="M${f(p.x)},${f(p.y)} l${f(-p.k * .25)},${f(p.k * .02)}" stroke="#c8b89a" stroke-width="${f(Math.max(1, p.k * .008))}" opacity="${f(op * .5)}"${attrFlou(id, n2)}/>`;
    else s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(Math.max(1, p.k * .012))}" fill="#c8d0e8" opacity="${f(op * .45)}"${attrFlou(id, n2)}/>`;
  }
  return s;
}

// ---------- billboards (arbres, roseaux, personnages) triés par profondeur ----------
function billboard(c, id, o) {
  const p = proj(c, o.X, o.Y || 0, o.Z); if (!p) return null;
  const H = o.H * p.k;                                   // hauteur à l'écran (px)
  if (p.x + H < -400 || p.x - H > 1480 || H < 2) return null;
  return { d: p.d, p, H };
}
function rendArbres(c, id, liste, fog, dens, prochCol, rim) {
  return liste.map(a => {
    const b = billboard(c, id, a); if (!b) return null;
    const col = mix(prochCol, fog, brume(b.d, dens)), n = nivFlou(c, b.d);
    const d = a.type === 'sapin' ? sapin(a.seed) : a.type === 'roseau' ? roseau(a.seed) : a.type === 'touffe' ? touffe(a.seed) : arbreMort(a.seed);
    const sw = a.sway ? Math.sin(a.t * 1.3 + a.seed) * a.sway : 0;
    const rimP = rim && a.type === 'mort' && b.d < 40 ? `<path d="${d}" fill="${rim}" opacity="${f(.5 * (1 - b.d / 40))}" transform="translate(-.006,0)"/>` : '';
    return { d: b.d, svg: `<g${attrFlou(id, n)}><g transform="translate(${f(b.p.x)},${f(b.p.y)}) scale(${f(b.H * (a.flip ? -1 : 1))},${f(b.H)}) skewX(${f(sw)})">${rimP}<path d="${d}" fill="${col}"/></g></g>` };
  }).filter(Boolean);
}
function rendActeurs(c, id, acteurs, dens, t) {
  return (acteurs || []).map(a => {
    const p = proj(c, a.X, a.Y || 0, a.Z); if (!p) return null;
    const ech = p.k * a.hauteur / a.refPx, n = nivFlou(c, p.d), bm = Math.round(clamp(brume(p.d, dens) / .85, 0, 1) * 10);
    let svg = a.rendu(p.x, p.y, ech);
    if (bm > 0) svg = `<g filter="url(#${id}bm${bm})">${svg}</g>`;
    if (n > 0 && !a.net) svg = `<g${attrFlou(id, n)}>${svg}</g>`;
    if (a.immersion) {                                   // dans l'eau (pieds à Y<0) : on coupe le corps à la surface (Y=0), ondulation + ronds + reflet sombre
      const ps = proj(c, a.X, 0, a.Z), w = ps.k * (a.largeur || .9), cid = `${id}im${Math.round(a.X * 10)}_${Math.round(a.Z * 10)}`;
      let bord = `M-200,-400 L1280,-400 L1280,${f(ps.y)}`;
      for (let x = 1280; x >= -200; x -= 20) bord += ` L${x},${f(ps.y + Math.sin(x * .05 + t * 4) * ps.k * .008)}`;
      let ronds = ''; for (let i = 0; i < 3; i++) { const k = ((t * .5 + i / 3) % 1); ronds += `<ellipse cx="${f(ps.x)}" cy="${f(ps.y)}" rx="${f(w * (.6 + k * 1.4))}" ry="${f(w * (.6 + k * 1.4) * .12)}" fill="none" stroke="#9ab4ff" stroke-width="${f(Math.max(1, ps.k * .01))}" opacity="${f(.4 * (1 - k))}"/>`; }
      svg = `<defs><clipPath id="${cid}"><path d="${bord}Z"/></clipPath></defs><g clip-path="url(#${cid})">${svg}</g>`
        + `<ellipse cx="${f(ps.x)}" cy="${f(ps.y + w * .5)}" rx="${f(w * .7)}" ry="${f(w * .55)}" fill="#000" opacity=".35" filter="url(#${id}fl20)"/>${ronds}`;
    }
    return { d: p.d - (a.devant || 0), svg };
  }).filter(Boolean);
}
// hauteur du sable de la dune n° i en X (pour poser un perso sur une crête)
function hauteurDune(i, X) { const du = monde('desert').dunes[i]; return du.h * (.55 + .45 * Math.sin(X * du.fr + du.ph)) + du.h * .15 * Math.sin(X * du.fr * 3.7); }
const trier = l => l.sort((a, b) => b.d - a.d).map(o => o.svg).join('');

// ---------- génération des mondes (positions fixes, graine) ----------
function monde(nom) {
  const k = 'm_' + nom; if (CACHE[k]) return CACHE[k];
  const r = rng(nom.length * 977 + 3), L = [];
  if (nom === 'foret') {
    const chemin = Z => Math.sin(Z * .07) * 1.6;
    for (let i = 0; i < 230; i++) { const Z = 2 + Math.pow(r(), 1.5) * 110; let X = (r() - .5) * 60; const marge = Z < 14 ? 3.6 : 2.4; if (Math.abs(X - chemin(Z)) < marge) X += (X > chemin(Z) ? marge + .3 : -marge - .3); L.push({ X, Z, H: 5 + r() * 9, type: r() < .55 ? 'mort' : 'sapin', seed: Math.floor(r() * 40), flip: r() < .5 }); }
    for (let i = 0; i < 220; i++) { const Z = 1 + Math.pow(r(), 1.4) * 40; L.push({ X: (r() - .5) * 18, Z, H: .3 + r() * .5, type: 'touffe', seed: Math.floor(r() * 10), sway: 4 }); }
    CACHE[k] = { arbres: L, chemin };
  } else if (nom === 'fleuve') {
    for (let i = 0; i < 46; i++) { const cote = r() < .5 ? -1 : 1, Z = 1.2 + r() * 14, X = cote * (1.6 + r() * 5); L.push({ X, Z, H: 1.2 + r() * .9, type: 'roseau', seed: Math.floor(r() * 12), sway: 3 }); }
    for (let i = 0; i < 40; i++) L.push({ X: -14 - r() * 30, Z: 25 + r() * 70, H: 7 + r() * 8, type: r() < .5 ? 'sapin' : 'mort', seed: Math.floor(r() * 40) });
    const vagues = []; for (let i = 0; i < 90; i++) vagues.push({ X: (r() - .5) * 50, Z: 2 + Math.pow(r(), 1.6) * 90, L: .5 + r() * 3, v: .2 + r() * .4 });
    CACHE[k] = { arbres: L, vagues };
  } else if (nom === 'desert') {
    const dunes = [5, 9, 15, 24, 38, 60, 95, 150].map((Z, i) => ({ Z, h: [1.1, 1.9, 2.8, 4, 6, 9, 13, 18][i], fr: .12 / (1 + i * .45) + r() * .03, ph: r() * 9 }));
    CACHE[k] = { dunes };
  } else CACHE[k] = {};
  return CACHE[k];
}

// ---------- scènes ----------
function foret(t, c, o) {
  const id = o.id, fog = '#161c2c', dens = o.brume ?? .03, M = monde('foret');
  const chemin = [], N = 40;
  for (let i = 0; i <= N; i++) { const Z = c.z + .3 + Math.pow(i / N, 2) * 120, X = M.chemin(Z); const a = proj(c, X - 1.1, 0, Z), b = proj(c, X + 1.1, 0, Z); if (a && b) chemin.push([a, b, Z]); }
  const cheminSvg = chemin.length > 1 ? `<path d="M${chemin.map(q => `${f(q[0].x)},${f(q[0].y)}`).join('L')}L${chemin.slice().reverse().map(q => `${f(q[1].x)},${f(q[1].y)}`).join('L')}Z" fill="url(#${id}ch)"/>` : '';
  const arbres = rendArbres(c, id, M.arbres.map(a => ({ ...a, t })), fog, dens, '#010102', '#46557e');
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t);
  return ciel(c, t, { id, lune: [700, 330], ciel: ['#020308', '#1e2a48'] }) + rayons(id, 700, 330, 9, .14)
    + montagnes(c, [{ Z: 900, h: 140, fr: .004, col: '#0a0d18' }, { Z: 450, h: 70, fr: .009, col: '#070910' }], fog, .0016)
    + sol(c, id, '#030305', '#141a28') + `<defs>${C.lineaire(`${id}ch`, [[0, '#262d44'], [.25, '#10131c'], [1, '#050608']])}</defs>${cheminSvg}`
    + bancsBrume(c, t, id, '#8090b8', 6, .14) + trier([...arbres, ...acteurs]) + particules(c, t, id, 'lucioles', 45)
    + `<defs>${C.lineaire(`${id}hz`, [[0, '#4a5a80', 0], [.5, '#4a5a80', .3], [1, '#4a5a80', 0]])}</defs><rect y="${f(c.cy - 160)}" width="1080" height="320" fill="url(#${id}hz)"/>`;
}

function fleuve(t, c, o) {
  const id = o.id, fog = '#1a2236', dens = o.brume ?? .022, M = monde('fleuve'), mx = 600, my = 380;
  // eau : reflet de lune en colonne (perspective : traits plus larges vers le bas) + rides qui dérivent
  let reflet = '';
  for (let i = 0; i < 70; i++) { const k = hash(i, 41), y = c.cy + 6 + Math.pow(k, 1.6) * (1920 - c.cy), w = (10 + k * 220) * (.3 + .7 * hash(i, 42)) * (.6 + .4 * Math.sin(t * 2.3 + i * 1.7)), dx = (hash(i, 43) - .5) * (30 + k * 260) + Math.sin(t * 1.3 + i * 2.1) * 12 * (1 + k * 3); reflet += `<ellipse cx="${f(mx + dx)}" cy="${f(y)}" rx="${f(w / 2)}" ry="${f(1.5 + k * 6)}" fill="#c8d6ff" opacity="${f((.55 - k * .35) * (.5 + .5 * Math.sin(t * 3 + i)))}"/>`; }
  reflet = `<g filter="url(#${id}df2)">${reflet}</g><ellipse cx="${mx}" cy="${f(c.cy + 200)}" rx="120" ry="260" fill="#8aa0e0" opacity=".08" filter="url(#${id}fl40)"/>`;
  let rides = '';
  for (const v of M.vagues) { const X = v.X + ((t * v.v) % 6) - 3, a = proj(c, X, 0, v.Z), b = proj(c, X + v.L, 0, v.Z); if (!a || !b) continue; rides += `<path d="M${f(a.x)},${f(a.y)} Q${f((a.x + b.x) / 2)},${f(a.y - a.k * .01)} ${f(b.x)},${f(b.y)}" stroke="#7088b8" stroke-width="${f(Math.max(1, a.k * .015))}" opacity="${f(.45 * (1 - brume(a.d, .03)))}"/>`; }
  // rive lointaine (bande sombre + arbres) et rive gauche plus proche
  const riveP = []; for (let x = -100; x <= 1180; x += 30) { const X = (x - c.cx) / c.f * 90 + c.x, p = proj(c, X, 2.2 + Math.sin(X * .3) * .8 + Math.sin(X * 1.1) * .4, 90 + c.z); riveP.push([x, p.y]); }
  const rive = `<path d="M-100,${f(c.cy + 4)} ${riveP.map(p => `L${f(p[0])},${f(p[1])}`).join(' ')} L1180,${f(c.cy + 4)}Z" fill="${mix('#06080e', fog, .55)}"/>`;
  const berge = (() => { const pts = []; for (let Z = c.z + .5; Z < c.z + 100; Z += 2) { const p = proj(c, -9 - Math.sin(Z * .1) * 2, 0, Z); if (p) pts.push(p); } const q = proj(c, -60, 0, c.z + 100); return pts.length ? `<path d="M-300,1920 ${pts.map(p => `L${f(p.x)},${f(p.y)}`).join(' ')} L${f(q ? q.x : -300)},${f(c.cy)} L-300,${f(c.cy)}Z" fill="#05060b"/>` : ''; })();
  const arbres = rendArbres(c, id, M.arbres.map(a => ({ ...a, t })), fog, dens, '#04050a', '#6a7cac');
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t);
  return ciel(c, t, { id, lune: [mx, my] }) + rayons(id, mx, my, 6, .06) + rive
    + `<defs>${C.lineaire(`${id}eau`, [[0, '#1a2338'], [.08, '#0c1222'], [1, '#03050a']])}</defs><rect x="-200" y="${f(c.cy)}" width="1480" height="${f(2000 - c.cy)}" fill="url(#${id}eau)"/>`
    + reflet + rides + berge + bancsBrume(c, t, id, '#90a0c8', 5, .18) + trier([...arbres, ...acteurs]) + particules(c, t, id, 'poussiere', 40);
}

function desert(t, c, o) {
  const id = o.id, fog = '#20263c', dens = o.brume ?? .012, M = monde('desert');
  const liste = M.dunes.map((du, i) => {
    const Z = du.Z; if (Z - c.z < .5) return null;
    const pts = []; let first = null;
    for (let x = -150; x <= 1230; x += 24) { const X = (x - c.cx) / c.f * (Z - c.z) + c.x; const h = du.h * (.55 + .45 * Math.sin(X * du.fr + du.ph)) + du.h * .15 * Math.sin(X * du.fr * 3.7); const p = proj(c, X, h, Z); pts.push([x, p.y]); }
    const top = Math.min(...pts.map(p => p[1]));
    const lum = mix('#3a4470', fog, brume(Z - c.z, dens)), omb = mix('#04050a', fog, brume(Z - c.z, dens) * .85);
    const gid = `${id}du${i}`;
    let ondes = '';
    if (Z - c.z < 30) for (let j = 1; j < 5; j++) ondes += `<path d="M${pts.map(p => `${f(p[0])},${f(p[1] + j * (16 - (Z - c.z) * .4) * (1 + Math.sin(p[0] * .02 + j) * .3))}`).join('L')}" stroke="${mix(lum, '#000', .4)}" stroke-width="${f(Math.max(1, 3 - (Z - c.z) * .08))}" fill="none" opacity=".5"/>`;
    return { d: Z - c.z, svg: `<defs>${C.lineaire(gid, [[0, lum], [.12, mix(lum, omb, .55)], [.5, omb], [1, omb]], 0, 0, 0, 1)}</defs><path d="M-150,1950 ${pts.map(p => `L${f(p[0])},${f(p[1])}`).join(' ')} L1230,1950Z" fill="url(#${gid})"/><path d="M${pts.map(p => `${f(p[0])},${f(p[1])}`).join('L')}" stroke="#8a9ad0" stroke-opacity="${f(.35 * (1 - brume(Z - c.z, dens)))}" stroke-width="2" fill="none"/>${ondes}` };
  }).filter(Boolean);
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t);
  return ciel(c, t, { id, lune: [300, 300], ciel: ['#020308', '#121a33'], voieLactee: true }) + rayons(id, 300, 300, 5, .05)
    + sol(c, id, '#04050a', '#161b2e') + trier([...liste, ...acteurs]) + particules(c, t, id, 'sable', 90) + bancsBrume(c, t, id, '#8090b8', 3, .08);
}

// couloir modélisé en 3D : murs, sol, plafond, portes, néons qui éclairent par zones (atténuation), brume
function couloir(t, c, o) {
  const id = o.id, W = 1.5, Hc = 2.7, Zmax = 46, fog = '#030306', dens = o.brume ?? .045;
  const lumZ = [2, 8, 14, 20, 26, 32, 38, 44];
  const allume = lumZ.map((z, i) => { if (i === 3) return hash(Math.floor(t * 9), 77) < .25 ? .9 : .05; return hash(Math.floor(t * 14), i + 5) < .05 ? .2 : 1; });
  const eclair = z => { let L = .08; lumZ.forEach((lz, i) => { L += allume[i] / (1 + ((z - lz) / 2.6) ** 2); }); return clamp(L, 0, 1.3); };
  const surf = (base, lit, z) => mix(mix(base, lit, clamp(eclair(z), 0, 1)), fog, brume(Math.max(0, z - c.z), dens));
  const quad = (pts, col, extra = '') => { const P = pts.map(p => proj(c, ...p)); if (P.some(p => !p)) return ''; return `<path d="M${P.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="${col}"${extra}/>`; };
  let s = `<rect width="1080" height="1920" fill="#020203"/>`;
  s += quad([[-W, 0, Zmax], [W, 0, Zmax], [W, Hc, Zmax], [-W, Hc, Zmax]], surf('#050508', '#1a1c26', Zmax));
  const pas = 1;
  const z0 = Math.max(c.z + .2, 0);
  for (let z = Math.floor(Zmax - pas); z >= Math.floor(z0); z -= pas) {
    const za = Math.max(z, c.z + .2), zb = z + pas; if (zb <= za) continue;
    const zm = (za + zb) / 2;
    s += quad([[-W, 0, za], [W, 0, za], [W, 0, zb], [-W, 0, zb]], surf('#050609', z % 2 ? '#2a2d38' : '#262833', zm));     // sol (carrelage alterné)
    s += quad([[-W, Hc, za], [W, Hc, za], [W, Hc, zb], [-W, Hc, zb]], surf('#030305', '#181a22', zm));                    // plafond
    s += quad([[-W, 0, za], [-W, Hc, za], [-W, Hc, zb], [-W, 0, zb]], surf('#06070b', '#3a3f50', zm));                    // mur gauche
    s += quad([[W, 0, za], [W, Hc, za], [W, Hc, zb], [W, 0, zb]], surf('#05060a', '#343848', zm));                       // mur droit
    s += quad([[-W, 0, za], [-W, .12, za], [-W, .12, zb], [-W, 0, zb]], surf('#020203', '#14151c', zm));                  // plinthes
    s += quad([[W, 0, za], [W, .12, za], [W, .12, zb], [W, 0, zb]], surf('#020203', '#14151c', zm));
    if (z % 6 === 3 || z % 6 === 0) {                                                                                     // portes, côtés alternés
      const X = z % 6 === 3 ? -W + .001 : W - .001, cadre = surf('#08090d', '#4a5064', zm), porte = surf('#020203', '#101118', zm);
      s += quad([[X, 0, z + .1], [X, 2.15, z + .1], [X, 2.15, z + 1.0], [X, 0, z + 1.0]], cadre);
      s += quad([[X, 0, z + .18], [X, 2.07, z + .18], [X, 2.07, z + .92], [X, 0, z + .92]], z === 15 ? '#000' : porte);
      if (z !== 15) { const pz = proj(c, X, 1.0, z + .8); if (pz) s += `<circle cx="${f(pz.x)}" cy="${f(pz.y)}" r="${f(pz.k * .03)}" fill="${surf('#101014', '#8a8a90', zm)}"/>`; }
    }
  }
  // néons + halos + cônes de lumière volumétrique
  let lum = '';
  lumZ.forEach((lz, i) => {
    if (lz < c.z + .3) return; const a = allume[i];
    lum += quad([[-.35, Hc - .01, lz - .1], [.35, Hc - .01, lz - .1], [.35, Hc - .01, lz + .1], [-.35, Hc - .01, lz + .1]], mix('#20222a', '#f4f8ff', a), '');
    const p = proj(c, 0, Hc - .05, lz), q = proj(c, 0, 0, lz); if (!p || !q) return;
    lum += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(p.k * .9)}" ry="${f(p.k * .25)}" fill="#dfe8ff" opacity="${f(.35 * a * (1 - brume(p.d, dens)))}" filter="url(#${id}fl20)" style="mix-blend-mode:screen"/>`;
    lum += `<path d="M${f(p.x - p.k * .35)},${f(p.y)} L${f(p.x + p.k * .35)},${f(p.y)} L${f(q.x + q.k * 1.1)},${f(q.y)} L${f(q.x - q.k * 1.1)},${f(q.y)}Z" fill="#cfd8ff" opacity="${f(.07 * a * (1 - brume(p.d, dens)))}" filter="url(#${id}fl20)" style="mix-blend-mode:screen"/>`;
    lum += `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(q.k * .45)}" ry="${f(q.k * .5)}" fill="#dfe8ff" opacity="${f(.16 * a * (1 - brume(q.d, dens)))}" filter="url(#${id}fl20)" style="mix-blend-mode:screen"/>`;
  });
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t);
  return s + lum + trier(acteurs) + particules(c, t, id, 'poussiere', 60);
}

const SCENES = { foret, fleuve, desert, couloir };
const BRUMES = { foret: '#1c2438', fleuve: '#1a2236', desert: '#20263c', couloir: '#030306' };
function scene(nom, t, cam, o = {}) {
  const id = 'd3' + (o.id ?? 0) + '_', c = cam.cx ? cam : camera(cam);
  const contenu = SCENES[nom](t, c, { ...o, id });
  return `<defs>${defsCommunes(id, BRUMES[nom])}</defs><g transform="rotate(${f(c.roll)} 540 960)">${contenu}</g>`;
}

// hauteurs de référence des persos (px à échelle 1, vue pied) pour les placer en mètres
const REF = { zeyroPied: 1144, zeyroDos: 1144, ghoulaPied: 974, femmePied: 1008, enfantPied: 802, ghoula4: 303 };

module.exports = { scene, camera, epaule, proj, REF, mix, hauteurDune, monde };
