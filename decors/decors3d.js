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
  return { x: o.x ?? 0, y: o.y ?? 1.6, z: o.z ?? 0, f: o.f ?? 1150, cx: 540, cy: o.cy ?? 860, roll: o.roll ?? 0, focus: o.focus ?? 8, ouverture: o.ouverture ?? 1, flouMvt: o.flouMvt ?? 0 };
}
// caméra « à l'épaule » : micro-mouvements organiques
function epaule(cam, t, force = 1) {
  return { ...cam, x: cam.x + C.noise(t * .7, 1) * .04 * force, y: cam.y + C.noise(t * .9, 2) * .025 * force, roll: (cam.roll || 0) + C.noise(t * .5, 3) * .6 * force };
}
function proj(c, X, Y, Z) { const d = Z - c.z; if (d < .12) return null; const k = c.f / d; return { x: c.cx + (X - c.x) * k, y: c.cy - (Y - c.y) * k, k, d }; }

// ---------- couleurs ----------
const hex = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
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
function tombe(seed) {
  const k = 'tb' + seed; if (CACHE[k]) return CACHE[k];
  const r = rng(seed + 300), ty = seed % 4, w = .32 + r() * .1, inc = (r() - .5) * .12; let d;
  if (ty === 0) d = `M${-w},0 L${-w},-.75 A${w},${w * .9} 0 0,1 ${w},-.75 L${w},0Z`;                                       // stèle arrondie
  else if (ty === 1) d = `M-.05,0 L-.05,-.75 L-.28,-.75 L-.28,-.86 L-.05,-.86 L-.05,-1.15 L.05,-1.15 L.05,-.86 L.28,-.86 L.28,-.75 L.05,-.75 L.05,0Z`; // croix
  else if (ty === 2) d = `M${-w},0 L${-w * .9},-.62 L${-w * .6},-.8 L0,-.88 L${w * .6},-.8 L${w * .9},-.62 L${w},0Z`;       // stèle ancienne
  else d = `M${-w * 1.2},0 L${-w * 1.2},-.32 L${w * 1.2},-.32 L${w * 1.2},0Z M${-w * .5},-.32 L${-w * .5},-.95 L0,-1.05 L${w * .5},-.95 L${w * .5},-.32Z`; // socle + obélisque
  if (r() < .5) d += ` M${-w * .5 + r() * .1},${-.35 - r() * .2} l.08,-.12 l.05,.06 l.06,-.1`;                           // fissure (ouverte)
  return (CACHE[k] = { d, inc });
}
function palmier(seed) {
  const k = 'pm' + seed; if (CACHE[k]) return CACHE[k];
  const r = rng(seed + 900), cb = (r() - .5) * .25, top = [cb, -1];
  let d = C.effile([0, 0], [cb * .1, -.4], [cb * .6, -.75], top, .07, .045, 10, 1);
  for (let i = 0; i < 9; i++) {                                   // palmes qui retombent
    const a = -Math.PI / 2 + (i - 4) * .38 + (r() - .5) * .2, L = .38 + r() * .14, ex = top[0] + Math.cos(a) * L, ey = top[1] + Math.sin(a) * L * .6;
    d += C.effile(top, [top[0] + Math.cos(a) * L * .4, top[1] + Math.sin(a) * L * .55 - .06], [top[0] + Math.cos(a) * L * .8, top[1] + Math.sin(a) * L * .3], [ex, ey + .18], .06, .004, 8, .8);
  }
  return (CACHE[k] = d);
}
const touffe = seed => { const k = 'tf' + seed; if (CACHE[k]) return CACHE[k]; const r = rng(seed); let d = ''; for (let i = 0; i < 6; i++) { const x = (r() - .5) * .3, h = .1 + r() * .15, b = (r() - .5) * .15; d += C.effile([x, 0], [x, -h * .5], [x + b * .5, -h * .8], [x + b, -h], .02, .002, 5, 1); } return (CACHE[k] = d); };

// ---------- ciel, lune, étoiles, montagnes, rayons ----------
function ciel(c, t, o) {
  if (o.eclair) o = { ...o, ciel: [mix((o.ciel || ['#03040a'])[0], '#5a6898', o.eclair), mix((o.ciel || ['#03040a', '#0c1224'])[1], '#9aa8d8', o.eclair)] };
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
    if (type === 'pluie') continue;
    if (type === 'lucioles') { const on = .5 + .5 * Math.sin(t * (2 + hash(i, 25) * 3) + i); s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(Math.max(1.2, p.k * .025))}" fill="#d8ff9a" opacity="${f(on * op)}"${attrFlou(id, Math.max(1, n2))}/>`; }
    else if (type === 'sable') s += `<path d="M${f(p.x)},${f(p.y)} l${f(-p.k * .25)},${f(p.k * .02)}" stroke="#c8b89a" stroke-width="${f(Math.max(1, p.k * .008))}" opacity="${f(op * .5)}"${attrFlou(id, n2)}/>`;
    else s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(Math.max(1, p.k * .012))}" fill="#c8d0e8" opacity="${f(op * .45)}"${attrFlou(id, n2)}/>`;
  }
  return s;
}

function pluie(c, t, id, force = 1, vent = .25) {
  let s = '', imp = '';
  const n = Math.round(520 * force);
  for (let i = 0; i < n; i++) {
    const L = 20, Z = c.z + .6 + (((hash(i, 51) * L - c.z) % L) + L) % L, X = (hash(i, 52) - .5) * 14 + c.x;
    const ph = (t * 1.6 + hash(i, 53)) % 1, Y = 6 - ph * 6.5;
    const a = proj(c, X + vent * ph, Y, Z), b = proj(c, X + vent * (ph - .06), Y + .55, Z); if (!a || !b) continue;
    if (a.x < -60 || a.x > 1140) continue;
    s += `<path d="M${f(b.x)},${f(b.y)} L${f(a.x)},${f(a.y)}" stroke="#a8b8dc" stroke-width="${f(clamp(a.k * .006, .6, 4))}" opacity="${f((.1 + .22 * Math.min(1, a.d / 3)) * (1 - brume(a.d, .04)))}"/>`;
    if (i % 3 === 0) { const g = proj(c, (hash(i, 54) - .5) * 10 + c.x, 0, c.z + 1 + hash(i, 55) * 14), q = (t * 3 + hash(i, 56)) % 1; if (g) imp += `<ellipse cx="${f(g.x)}" cy="${f(g.y)}" rx="${f(g.k * .05 * (.3 + q))}" ry="${f(g.k * .012 * (.3 + q))}" fill="none" stroke="#9fb0d8" stroke-width="1" opacity="${f(.35 * (1 - q))}"/>`; }
  }
  return imp + s;
}
// intensité d'éclair (double flash qui retombe) pour une liste d'instants
function eclairs(t, liste) { let v = 0; for (const t0 of liste) { const d = t - t0; if (d < 0 || d > .7) continue; v = Math.max(v, d < .06 ? 1 : d < .12 ? .25 : d < .2 ? .9 : Math.exp(-(d - .2) * 7) * .7); } return v; }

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
    if (a.type === 'tombe') {                            // pierre éclairée par la lune : face + liseré haut + ombre portée
      const T = tombe(a.seed), bru = brume(b.d, dens), haut = mix('#7484b0', fog, bru);
      return { d: b.d, svg: `<g${attrFlou(id, n)}><g transform="translate(${f(b.p.x)},${f(b.p.y)}) scale(${f(b.H)}) rotate(${f(T.inc * 57)})"><path d="${T.d}" fill="#000" opacity=".5" transform="scale(1.2,-.16) skewX(35)"/><path d="${T.d}" fill="${haut}" transform="translate(.02,-.02)"/><path d="${T.d}" fill="url(#${id}tb)"/><path d="${T.d}" fill="url(#${id}tbm)" opacity=".7"/><path d="${T.d}" fill="${fog}" opacity="${f(bru)}"/></g></g>` };
    }
    const d = a.type === 'palmier' ? palmier(a.seed) : a.type === 'sapin' ? sapin(a.seed) : a.type === 'roseau' ? roseau(a.seed) : a.type === 'touffe' ? touffe(a.seed) : arbreMort(a.seed);
    const sw = a.sway ? Math.sin(a.t * 1.3 + a.seed) * a.sway : 0;
    const rimP = rim && a.type === 'mort' && b.d < 40 ? `<path d="${d}" fill="${rim}" opacity="${f(.5 * (1 - b.d / 40))}" transform="translate(-.006,0)"/>` : '';
    return { d: b.d, svg: `<g${attrFlou(id, n)}><g transform="translate(${f(b.p.x)},${f(b.p.y)}) scale(${f(b.H * (a.flip ? -1 : 1))},${f(b.H)}) skewX(${f(sw)})">${rimP}<path d="${d}" fill="${col}"/></g></g>` };
  }).filter(Boolean);
}
// Ré-éclairage d'un perso pour l'intégrer au décor : étalonnage (teinte + exposition de la scène à sa position)
// + liseré de lumière (rim light) du côté de la source (lune, néon, éclair). L.dir = direction écran vers la lumière.
function filtreLumiere(fid, L, k, expo) {
  const o = Math.max(1.4, k * .02), [r, g, b] = L.teinte, e = expo, dx = -o * L.dir[0], dy = -o * L.dir[1];
  return `<filter id="${fid}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
    <feColorMatrix in="SourceGraphic" values="${f(r * e)} 0 0 0 ${f(L.lift || 0)}  0 ${f(g * e)} 0 0 ${f(L.lift || 0)}  0 0 ${f(b * e)} 0 ${f((L.lift || 0) * 1.5)}  0 0 0 1 0" result="g"/>
    <feOffset in="SourceAlpha" dx="${f(dx)}" dy="${f(dy)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/>
    <feGaussianBlur in="e" stdDeviation="${f(o * .45)}" result="eb"/><feFlood flood-color="${L.rim}" flood-opacity="${f(clamp(L.rimOp * e, 0, 1))}"/>
    <feComposite in2="eb" operator="in" result="rim"/><feMerge><feMergeNode in="g"/><feMergeNode in="rim"/></feMerge></filter>`;
}
function rendActeurs(c, id, acteurs, dens, t, L) {
  return (acteurs || []).map((a, ia) => {
    const p = proj(c, a.X, a.Y || 0, a.Z); if (!p) return null;
    const ech = p.k * a.hauteur / a.refPx, n = nivFlou(c, p.d), bm = Math.round(clamp(brume(p.d, dens) / .85, 0, 1) * 10);
    let svg = a.rendu(p.x, p.y, ech);
    if (L && a.eclairage !== false) {
      const fid = `${id}lu${ia}`, expo = (L.expo ? L.expo(a.Z) : 1) * (a.expo ?? 1);
      svg = `<defs>${filtreLumiere(fid, L, p.k, expo)}</defs><g filter="url(#${fid})">${svg}</g>`;
    }
    if (a.souffle) {                                     // buée de respiration (nuit froide)
      const b = proj(c, a.X + (a.souffle[0] ?? .08), a.hauteur * .88, a.Z - .05); let v = '';
      if (b) for (let i = 0; i < 3; i++) { const k = ((t / 1.8 + i * .12) % 1); if (k > .55) continue; const q = k / .55; v += `<ellipse cx="${f(b.x + q * b.k * .25 * (a.souffle[1] ?? 1))}" cy="${f(b.y - q * b.k * .12)}" rx="${f(b.k * (.04 + q * .14))}" ry="${f(b.k * (.03 + q * .08))}" fill="#c8d4f0" opacity="${f(.22 * (1 - q))}"/>`; }
      if (v) svg += `<g filter="url(#${id}fl8)">${v}</g>`;
    }
    if (bm > 0) svg = `<g filter="url(#${id}bm${bm})">${svg}</g>`;
    if (n > 0 && !a.net) svg = `<g${attrFlou(id, n)}>${svg}</g>`;
    if (a.immersion) {                                   // dans l'eau (pieds à Y<0) : coupé à la surface (Y=0) + reflet inversé ondulant + ronds
      const ps = proj(c, a.X, 0, a.Z), w = ps.k * (a.largeur || .9), cid = `${id}im${ia}`;
      let bord = `M-200,-400 L1280,-400 L1280,${f(ps.y)}`;
      for (let x = 1280; x >= -200; x -= 20) bord += ` L${x},${f(ps.y + Math.sin(x * .05 + t * 4) * ps.k * .008)}`;
      let ronds = ''; for (let i = 0; i < 3; i++) { const k = ((t * .5 + i / 3) % 1); ronds += `<ellipse cx="${f(ps.x)}" cy="${f(ps.y)}" rx="${f(w * (.6 + k * 1.4))}" ry="${f(w * (.6 + k * 1.4) * .12)}" fill="none" stroke="#9ab4ff" stroke-width="${f(Math.max(1, ps.k * .01))}" opacity="${f(.4 * (1 - k))}"/>`; }
      const haut = `<g clip-path="url(#${cid})">${svg}</g>`;
      const reflet = `<g opacity=".28" filter="url(#${id}df2)" transform="translate(0,${f(2 * ps.y)}) scale(1,-1)"><g transform="translate(${f(ps.x)},0) skewX(${f(Math.sin(t * 2.2) * 3)}) translate(${f(-ps.x)},0)">${haut}</g></g>`;
      svg = `<defs><clipPath id="${cid}"><path d="${bord}Z"/></clipPath></defs>${reflet}${haut}${ronds}`;
    } else if (a.ombre !== false) {                      // ombre de contact au sol
      const ps = proj(c, a.X, a.Y || 0, a.Z), w = ps.k * (a.largeur || .45);
      svg = `<ellipse cx="${f(ps.x + w * .25)}" cy="${f(ps.y + 2)}" rx="${f(w * 1.1)}" ry="${f(Math.max(3, w * .16))}" fill="#000" opacity="${f(.55 * (1 - brume(ps.d, dens)))}" filter="url(#${id}fl8)"/>` + svg;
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
    for (let i = 0; i < 40; i++) { const Z = 3 + r() * 60; L.push({ X: -9 - Math.sin(Z * .1) * 2 + r() * .8, Z, H: 1 + r() * .8, type: 'roseau', seed: Math.floor(r() * 12), sway: 2 }); }
    for (let i = 0; i < 40; i++) L.push({ X: -14 - r() * 30, Z: 25 + r() * 70, H: 7 + r() * 8, type: r() < .5 ? 'sapin' : 'mort', seed: Math.floor(r() * 40) });
    const vagues = []; for (let i = 0; i < 90; i++) vagues.push({ X: (r() - .5) * 50, Z: 2 + Math.pow(r(), 1.6) * 90, L: .5 + r() * 3, v: .2 + r() * .4 });
    CACHE[k] = { arbres: L, vagues };
  } else if (nom === 'desert') {
    const dunes = [5, 9, 15, 24, 38, 60, 95, 150].map((Z, i) => ({ Z, h: [1.1, 1.9, 2.8, 4, 6, 9, 13, 18][i], fr: .12 / (1 + i * .45) + r() * .03, ph: r() * 9 }));
    CACHE[k] = { dunes };
  } else if (nom === 'bled') {
    const maisons = [];
    for (const side of [-1, 1]) { let Z = 2; while (Z < 70) { const L = 4 + r() * 5, H = 2.8 + r() * 3.2, X0 = side * (3.2 + r() * .6), P = 5 + r() * 3; maisons.push({ side, X0, X1: X0 + side * P, Z0: Z, Z1: Z + L, H, seed: Math.floor(r() * 1000), porte: r() < .7, fen: r() < .8, para: r() < .35, couleur: ['#b9825a', '#c89a6a', '#a8714a', '#d0a274'][Math.floor(r() * 4)] }); Z += L + (r() < .3 ? 1.5 + r() * 3 : .05); } }
    for (let i = 0; i < 14; i++) { const side = r() < .5 ? -1 : 1; L.push({ X: side * (2.5 + r() * .4), Z: 4 + r() * 60, H: 5 + r() * 4, type: 'palmier', seed: Math.floor(r() * 30), sway: 2 }); }
    for (let i = 0; i < 30; i++) L.push({ X: (r() - .5) * 120, Z: 90 + r() * 60, H: 6 + r() * 5, type: 'palmier', seed: Math.floor(r() * 30) });
    CACHE[k] = { arbres: L, maisons };
  } else if (nom === 'cimetiere') {
    for (let row = 0; row < 16; row++) for (let side of [-1, 1]) for (let j = 0; j < 4; j++) {
      if (r() < .15) continue; const Z = 3 + row * 3.2 + (r() - .5) * .8, X = side * (2 + j * 1.9 + (r() - .5) * .6);
      L.push({ X, Z, H: .9 + r() * .5, type: 'tombe', seed: Math.floor(r() * 40) });
    }
    for (let i = 0; i < 26; i++) { const side = r() < .5 ? -1 : 1; L.push({ X: side * (9 + r() * 14), Z: 4 + r() * 70, H: 6 + r() * 7, type: 'mort', seed: Math.floor(r() * 40), flip: r() < .5 }); }
    for (let i = 0; i < 140; i++) L.push({ X: (r() - .5) * 20, Z: 1 + Math.pow(r(), 1.3) * 40, H: .25 + r() * .3, type: 'touffe', seed: Math.floor(r() * 10), sway: 3 });
    CACHE[k] = { arbres: L };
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
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t, o.L);
  return ciel(c, t, { id, lune: [700, c.cy - 570], ciel: ['#020308', '#1e2a48'] , eclair: o.eclair }) + rayons(id, 700, c.cy - 570, 9, .14)
    + montagnes(c, [{ Z: 900, h: 140, fr: .004, col: '#0a0d18' }, { Z: 450, h: 70, fr: .009, col: '#070910' }], fog, .0016)
    + sol(c, id, '#030305', '#141a28') + `<defs>${C.lineaire(`${id}ch`, [[0, '#262d44'], [.25, '#10131c'], [1, '#050608']])}</defs>${cheminSvg}`
    + bancsBrume(c, t, id, '#8090b8', 6, .14) + trier([...arbres, ...acteurs]) + particules(c, t, id, 'lucioles', 45)
    + `<defs>${C.lineaire(`${id}hz`, [[0, '#4a5a80', 0], [.5, '#4a5a80', .3], [1, '#4a5a80', 0]])}</defs><rect y="${f(c.cy - 160)}" width="1080" height="320" fill="url(#${id}hz)"/>`;
}

function fleuve(t, c, o) {
  const id = o.id, fog = '#1a2236', dens = o.brume ?? .022, M = monde('fleuve'), mx = 600, my = c.cy - 500;
  // eau : reflet de lune en colonne (perspective : traits plus larges vers le bas) + rides qui dérivent
  let reflet = '';
  for (let i = 0; i < 70; i++) { const k = hash(i, 41), y = c.cy + 6 + Math.pow(k, 1.6) * (1920 - c.cy), w = (10 + k * 220) * (.3 + .7 * hash(i, 42)) * (.6 + .4 * Math.sin(t * 2.3 + i * 1.7)), dx = (hash(i, 43) - .5) * (30 + k * 260) + Math.sin(t * 1.3 + i * 2.1) * 12 * (1 + k * 3); reflet += `<ellipse cx="${f(mx + dx)}" cy="${f(y)}" rx="${f(w / 2)}" ry="${f(1.5 + k * 6)}" fill="#c8d6ff" opacity="${f((.55 - k * .35) * (.5 + .5 * Math.sin(t * 3 + i)))}"/>`; }
  reflet = `<g filter="url(#${id}df2)">${reflet}</g><ellipse cx="${mx}" cy="${f(c.cy + 200)}" rx="120" ry="260" fill="#8aa0e0" opacity=".08" filter="url(#${id}fl40)"/>`;
  let rides = '';
  for (const v of M.vagues) { const X = v.X + ((t * v.v) % 6) - 3, a = proj(c, X, 0, v.Z); if (!a) continue; const b = proj(c, X + Math.min(v.L, 110 / a.k), 0, v.Z); rides += `<path d="M${f(a.x)},${f(a.y)} Q${f((a.x + b.x) / 2)},${f(a.y - a.k * .01)} ${f(b.x)},${f(b.y)}" stroke="#7088b8" stroke-width="${f(Math.max(1, a.k * .015))}" opacity="${f(.45 * (1 - brume(a.d, .03)))}"/>`; }
  // rive lointaine (bande sombre + arbres) et rive gauche plus proche
  const riveP = []; for (let x = -100; x <= 1180; x += 30) { const X = (x - c.cx) / c.f * 90 + c.x, p = proj(c, X, 2.2 + Math.sin(X * .3) * .8 + Math.sin(X * 1.1) * .4, 90 + c.z); riveP.push([x, p.y]); }
  const rive = `<path d="M-100,${f(c.cy + 4)} ${riveP.map(p => `L${f(p[0])},${f(p[1])}`).join(' ')} L1180,${f(c.cy + 4)}Z" fill="${mix('#06080e', fog, .55)}"/>`;
  const berge = (() => { const pts = []; for (let Z = c.z + .5; Z < c.z + 100; Z += 2) { const p = proj(c, -9 - Math.sin(Z * .1) * 2, 0, Z); if (p) pts.push(p); } const q = proj(c, -60, 0, c.z + 100); if (!pts.length) return ''; const bord = pts.map(p => `L${f(p.x)},${f(p.y)}`).join(' ');
    return `<defs>${C.lineaire(`${id}bg`, [[0, '#0e1220'], [1, '#04050a']], 0, 0, 1, 0)}</defs><g filter="url(#${id}df1)"><path d="M-300,1920 ${bord} L${f(q ? q.x : -300)},${f(c.cy)} L-300,${f(c.cy)}Z" fill="url(#${id}bg)"/><path d="M${bord.slice(1)}" stroke="#5a6c9c" stroke-width="3" fill="none" opacity=".35"/></g>`; })();
  const arbres = rendArbres(c, id, M.arbres.map(a => ({ ...a, t })), fog, dens, '#04050a', '#6a7cac');
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t, o.L);
  return ciel(c, t, { id, lune: [mx, my] , eclair: o.eclair }) + rayons(id, mx, my, 6, .06) + rive
    + `<defs>${C.lineaire(`${id}eau`, [[0, '#1a2338'], [.08, '#0c1222'], [1, '#03050a']])}</defs><rect x="-200" y="${f(c.cy)}" width="1480" height="${f(2000 - c.cy)}" fill="url(#${id}eau)"/>`
    + reflet + rides + berge + bancsBrume(c, t, id, '#90a0c8', 5, .18) + trier([...arbres, ...acteurs]) + particules(c, t, id, 'poussiere', 40);
}

function desert(t, c, o) {
  const id = o.id, fog = '#20263c', dens = o.brume ?? .012, M = monde('desert');
  // versant éclairé : bande claire sous la crête là où la pente monte vers la lune (à gauche), ombre franche ailleurs
  const versants = (pts, d) => {
    const ep = clamp(260 / d, 8, 120), op = .45 * (1 - brume(d, dens)); let out = '';
    for (let q = 1; q < pts.length; q++) { const [x0, y0] = pts[q - 1], [x1, y1] = pts[q], pente = (y1 - y0) / (x1 - x0);
      if (pente > .02) out += `<path d="M${f(x0)},${f(y0)} L${f(x1)},${f(y1)} L${f(x1)},${f(y1 + ep * clamp(pente * 4, .2, 1))} L${f(x0)},${f(y0 + ep * clamp(pente * 4, .2, 1))}Z" fill="#7d8cc4" opacity="${f(op * clamp(pente * 3, .2, 1))}"/>`; }
    return `<g filter="url(#${id}fl8)">${out}</g>`;
  };
  const liste = M.dunes.map((du, i) => {
    const Z = du.Z; if (Z - c.z < .5) return null;
    const pts = []; let first = null;
    for (let x = -150; x <= 1230; x += 24) { const X = (x - c.cx) / c.f * (Z - c.z) + c.x; const h = du.h * (.55 + .45 * Math.sin(X * du.fr + du.ph)) + du.h * .15 * Math.sin(X * du.fr * 3.7); const p = proj(c, X, h, Z); pts.push([x, p.y]); }
    const top = Math.min(...pts.map(p => p[1]));
    const lum = mix('#3a4470', fog, brume(Z - c.z, dens)), omb = mix('#04050a', fog, brume(Z - c.z, dens) * .85);
    const gid = `${id}du${i}`;
    let ondes = '';
    if (Z - c.z < 30) for (let j = 1; j < 5; j++) ondes += `<path d="M${pts.map(p => `${f(p[0])},${f(p[1] + j * (16 - (Z - c.z) * .4) * (1 + Math.sin(p[0] * .02 + j) * .3))}`).join('L')}" stroke="${mix(lum, '#000', .4)}" stroke-width="${f(Math.max(1, 3 - (Z - c.z) * .08))}" fill="none" opacity=".5"/>`;
    return { d: Z - c.z, svg: `<defs>${C.lineaire(gid, [[0, lum], [.12, mix(lum, omb, .55)], [.5, omb], [1, omb]], 0, 0, 0, 1)}</defs><path d="M-150,1950 ${pts.map(p => `L${f(p[0])},${f(p[1])}`).join(' ')} L1230,1950Z" fill="url(#${gid})"/><path d="M${pts.map(p => `${f(p[0])},${f(p[1])}`).join('L')}" stroke="#8a9ad0" stroke-opacity="${f(.35 * (1 - brume(Z - c.z, dens)))}" stroke-width="2" fill="none"/>${versants(pts, Z - c.z)}${ondes}` };
  }).filter(Boolean);
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t, o.L);
  return ciel(c, t, { id, lune: [300, c.cy - 700], ciel: ['#020308', '#121a33'], voieLactee: true , eclair: o.eclair }) + rayons(id, 300, c.cy - 700, 5, .05)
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
    lum += `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(q.k * .45)}" ry="${f(q.k * .5)}" fill="#dfe8ff" opacity="${f(.16 * a * (1 - brume(q.d, dens)) * clamp((q.d - 2) / 4, 0, 1))}" filter="url(#${id}fl20)" style="mix-blend-mode:screen"/>`;
  });
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t, { ...o.L, expo: Z => o.L.expo(Z) * clamp(.25 + eclair(Z) * .8, .2, 1.15) });
  return s + lum + trier(acteurs) + particules(c, t, id, 'poussiere', 60);
}


// GARE (Japon, nuit d'hiver) : quai à gauche (X −3 → 1,8), voies en contrebas (Y −1,1), quai d'en face (X 6,2 → 9,5),
// auvent + néons (un qui grésille), piliers, distributeurs lumineux, banc, panneaux, neige qui tombe sur les voies.
// o.train : Z du train (phare qui arrive) ; o.neonsOff : extinction progressive 0..1 ; o.flash : flash du phare
function gare(t, c, o) {
  const id = o.id, fog = '#05070e', dens = o.brume ?? .03, Zmax = 80, ROOF = 3.4, BORD = 1.8, FOSSE = -1.1, FACE = 6.2;
  const neonZ = []; for (let z = 2; z < 60; z += 5) neonZ.push(z);
  const off = o.neonsOff || 0;
  const allume = neonZ.map((z, i) => { let a = 1; if (i === 3) a = hash(Math.floor(t * 11), 91) < .3 ? .15 : 1; else if (hash(Math.floor(t * 13), i + 7) < .03) a = .3; return a * clamp(1 - (off * 1.4 - i * .05), 0, 1); });
  const eclair = z => { let L = .1; neonZ.forEach((lz, i) => { L += allume[i] / (1 + ((z - lz) / 3.2) ** 2); }); return clamp(L, 0, 1.3); };
  const surf = (base, lit, z, k = 1) => mix(mix(base, lit, clamp(eclair(z) * k, 0, 1)), fog, brume(Math.max(0, z - c.z), dens));
  const quad = (pts, col, extra = '') => { const P = pts.map(p => proj(c, ...p)); if (P.some(p => !p)) return ''; return `<path d="M${P.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="${col}"${extra}/>`; };
  const ligne = (a, b, col, w) => { const A = proj(c, ...a), B = proj(c, ...b); if (!A || !B) return ''; return `<path d="M${f(A.x)},${f(A.y)} L${f(B.x)},${f(B.y)}" stroke="${col}" stroke-width="${f(Math.max(1, A.k * w))}"/>`; };
  const items = [];
  // fond : ciel de nuit, ville lointaine
  let fond = ciel(c, t, { id, lune: [880, c.cy - 700], ciel: ['#020309', '#151b30'], pasDeLune: !!o.pasDeLune });
  let ville = ''; for (let i = 0; i < 40; i++) { const X = 12 + hash(i, 3) * 60, Z = 40 + hash(i, 4) * 60, H = 6 + hash(i, 5) * 30, w = 3 + hash(i, 6) * 6; const a = proj(c, X, 0, Z), b = proj(c, X + w, H, Z); if (!a || !b) continue; ville += `<rect x="${f(a.x)}" y="${f(b.y)}" width="${f(b.x - a.x)}" height="${f(a.y - b.y)}" fill="${mix('#0a0d18', fog, .3)}"/>`; for (let j = 0; j < 6; j++) if (hash(i * 9 + j, 8) < .4) { const q = proj(c, X + w * hash(i * 9 + j, 9), H * hash(i * 9 + j, 10), Z); if (q) ville += `<rect x="${f(q.x)}" y="${f(q.y)}" width="${f(q.k * .5)}" height="${f(q.k * .4)}" fill="#ffcf7a" opacity=".55"/>`; } }
  fond += sol(c, id, '#05060a', '#0e1220') + ville;
  const z0 = Math.max(c.z + .2, 0);
  for (let z = Zmax - 1; z >= Math.floor(z0); z--) {
    const za = Math.max(z, c.z + .2), zb = z + 1; if (zb <= za) continue;
    const zm = (za + zb) / 2; let g = '';
    // fosse des voies : sol en ballast + traverses + rails
    g += quad([[BORD, FOSSE, za], [FACE, FOSSE, za], [FACE, FOSSE, zb], [BORD, FOSSE, zb]], surf('#07080b', '#2a2c30', zm, .6));
    g += quad([[FACE, FOSSE, za], [FACE, 0, za], [FACE, 0, zb], [FACE, FOSSE, zb]], surf('#06070a', '#33363e', zm, .5));
    for (let k = 0; k < 2; k++) { const tz = z + k * .5 + .1; if (tz < c.z + .25) continue; g += quad([[2.9, FOSSE + .02, tz], [5.1, FOSSE + .02, tz], [5.1, FOSSE + .02, tz + .22], [2.9, FOSSE + .02, tz + .22]], surf('#0c0a08', '#4a3a2c', zm, .6)); }
    for (const X of [3.45, 4.55]) g += quad([[X - .04, FOSSE + .16, za], [X + .04, FOSSE + .16, za], [X + .04, FOSSE + .16, zb], [X - .04, FOSSE + .16, zb]], surf('#15171c', '#c8ccd8', zm, .9));
    // quai d'en face + mur + bord jaune
    g += quad([[FACE, 0, za], [9.5, 0, za], [9.5, 0, zb], [FACE, 0, zb]], surf('#08090d', '#3a3d46', zm, .55));
    g += quad([[FACE, .002, za], [FACE + .3, .002, za], [FACE + .3, .002, zb], [FACE, .002, zb]], surf('#3a3010', '#e8c020', zm, .7));
    g += quad([[9.5, 0, za], [9.5, 2.6, za], [9.5, 2.6, zb], [9.5, 0, zb]], surf('#07080c', '#2e3240', zm, .45));
    // notre quai : béton, bande podotactile jaune, ligne blanche
    g += quad([[-3, 0, za], [BORD, 0, za], [BORD, 0, zb], [-3, 0, zb]], surf('#06070a', z % 2 ? '#38404c' : '#343b46', zm));
    g += quad([[1.25, .002, za], [1.55, .002, za], [1.55, .002, zb], [1.25, .002, zb]], surf('#3a3010', '#f0c820', zm));
    g += quad([[1.7, .003, za], [1.78, .003, za], [1.78, .003, zb], [1.7, .003, zb]], surf('#303030', '#f4f4f4', zm));
    // mur carrelé à gauche + plinthe + auvent
    g += quad([[-3, 0, za], [-3, ROOF, za], [-3, ROOF, zb], [-3, 0, zb]], surf('#05070a', z % 2 ? '#3a5562' : '#36505c', zm, .8));
    for (const Y of [.4, .8, 1.6, 2.0, 2.4, 2.8]) g += ligne([-2.999, Y, za], [-2.999, Y, zb], surf('#030406', '#26363e', zm, .8), .008);
    g += ligne([-2.999, 0, za], [-2.999, ROOF, za], surf('#030406', '#26363e', zm, .8), .008);
    g += ligne([-3, 1.2, za], [-3, 1.2, zb], surf('#0a0b10', '#2a6aa8', zm), .03);
    g += quad([[-3, ROOF, za], [3.2, ROOF, za], [3.2, ROOF, zb], [-3, ROOF, zb]], surf('#030305', '#161a22', zm, .6));
    g += quad([[3.2, ROOF - .35, za], [3.2, ROOF, za], [3.2, ROOF, zb], [3.2, ROOF - .35, zb]], surf('#050508', '#2a2c34', zm, .6));
    items.push({ d: zb - c.z + .001, svg: `<g${attrFlou(id, nivFlou(c, Math.max(.4, zm - c.z)))}>${g}</g>` });
  }
  // piliers
  for (let Z = 4; Z < 70; Z += 7) { if (Z < c.z + .4) continue; const col = surf('#07080c', '#6a6e7a', Z); let g = quad([[.45, 0, Z], [.8, 0, Z], [.8, ROOF, Z], [.45, ROOF, Z]], col) + quad([[.45, 0, Z], [.45, ROOF, Z], [.45, ROOF, Z + .35], [.45, 0, Z + .35]], mix(col, '#000', .35));
    items.push({ d: Z - c.z, svg: `<g${attrFlou(id, nivFlou(c, Z - c.z))}>${g}</g>` }); }
  // distributeurs (boîtes lumineuses), banc, affiches
  const boite = (X0, X1, Y1, Z0, Z1, face, cote) => quad([[X1, 0, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X1, 0, Z1]], cote) + quad([[X0, 0, Z0], [X1, 0, Z0], [X1, Y1, Z0], [X0, Y1, Z0]], face);
  for (const [Z, teinte] of [[12, '#ff3a4a'], [13.3, '#3aa8ff'], [27, '#ffd23a']]) { if (Z < c.z + .5) continue;
    let g = boite(-3, -2.25, 1.85, Z, Z + 1.15, surf('#0a0a0e', '#3a3c46', Z), surf('#101018', '#c8d0e0', Z, .5));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const Y = .9 + r * .22, Zc = Z + .12 + k * .25; g += quad([[-2.249, Y, Zc], [-2.249, Y + .14, Zc], [-2.249, Y + .14, Zc + .16], [-2.249, Y, Zc + .16]], ['#e04040', '#40a0e0', '#f0d040', '#60d080', '#f08040'][(r * 4 + k) % 5]); }
    const q = proj(c, -2.2, 1.2, Z + .6); if (q) g += `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(q.k * 1.3)}" ry="${f(q.k * 1.4)}" fill="${teinte}" opacity="${f(.22 * (1 - brume(q.d, dens)))}" filter="url(#${id}fl20)" style="mix-blend-mode:screen"/>`;
    items.push({ d: Z - c.z, svg: `<g${attrFlou(id, nivFlou(c, Z - c.z))}>${g}</g>` }); }
  if (!o.sansBanc) for (const Z of [5.5, 20]) { if (Z < c.z + .5) continue; const bois = surf('#0c0805', '#8a5a34', Z), pied = surf('#050507', '#40444e', Z);
    let g = quad([[-2.7, .45, Z], [-2.1, .45, Z], [-2.1, .45, Z + 1.8], [-2.7, .45, Z + 1.8]], bois) + quad([[-2.1, .38, Z], [-2.1, .45, Z], [-2.1, .45, Z + 1.8], [-2.1, .38, Z + 1.8]], mix(bois, '#000', .3));
    g += quad([[-2.75, .5, Z], [-2.75, 1.0, Z], [-2.75, 1.0, Z + 1.8], [-2.75, .5, Z + 1.8]], mix(bois, '#000', .15));
    for (const zz of [Z + .1, Z + 1.65]) g += ligne([-2.2, 0, zz], [-2.2, .4, zz], pied, .05);
    items.push({ d: Z - c.z + .2, svg: `<g${attrFlou(id, nivFlou(c, Z - c.z))}>${g}</g>` }); }
  for (const [Z, txt] of [[8, 'ポスター'], [16, '注意'], [34, '']]) { if (Z < c.z + .5) continue; let g = quad([[-2.99, .9, Z], [-2.99, 2.2, Z], [-2.99, 2.2, Z + .9], [-2.99, .9, Z + .9]], surf('#0c0c10', Z === 16 ? '#e8e0c0' : '#c04848', Z, .7));
    items.push({ d: Z - c.z + .5, svg: `<g${attrFlou(id, nivFlou(c, Z - c.z))}>${g}</g>` }); }
  // panneaux suspendus « のりば » et nom de la gare en face
  for (const Z of [9, 30]) { if (Z < c.z + 1) continue; const a = proj(c, -1, 3.0, Z), b = proj(c, 1, 2.55, Z); if (!a || !b) continue;
    const g = `${ligne([-.7, ROOF, Z], [-.7, 3, Z], '#222', .015)}${ligne([.7, ROOF, Z], [.7, 3, Z], '#222', .015)}<rect x="${f(a.x)}" y="${f(a.y)}" width="${f(b.x - a.x)}" height="${f(b.y - a.y)}" fill="${surf('#06080c', '#1c2a3a', Z)}" stroke="${surf('#101010', '#c8d0e0', Z)}" stroke-width="${f(a.k * .015)}"/>
      <rect x="${f(a.x + (b.x - a.x) * .04)}" y="${f(a.y + (b.y - a.y) * .15)}" width="${f((b.y - a.y) * .7)}" height="${f((b.y - a.y) * .7)}" fill="#f0c020"/>
      <text x="${f(a.x + (b.x - a.x) * .55)}" y="${f(a.y + (b.y - a.y) * .7)}" text-anchor="middle" font-family="Noto Sans CJK JP, Noto Sans JP, sans-serif" font-weight="700" font-size="${f((b.y - a.y) * .55)}" fill="${surf('#303030', '#ffffff', Z)}">のりば 1・2</text>`;
    items.push({ d: Z - c.z - .1, svg: `<g${attrFlou(id, nivFlou(c, Z - c.z))}>${g}</g>` }); }
  { const Z = 14; const a = proj(c, 9.49, 2.3, Z), b = proj(c, 9.49, 1.5, Z + 3.5); if (a && b && Z > c.z + 1) { const g = quad([[9.49, 1.5, Z], [9.49, 2.3, Z], [9.49, 2.3, Z + 3.5], [9.49, 1.5, Z + 3.5]], surf('#0a0a0e', '#f4f4f4', Z, .8)) + quad([[9.48, 1.5, Z], [9.48, 1.6, Z], [9.48, 1.6, Z + 3.5], [9.48, 1.5, Z + 3.5]], '#2a8a4a');
    const m = proj(c, 9.48, 1.95, Z + 1.75); items.push({ d: Z - c.z, svg: g + (m ? `<text x="${f(m.x)}" y="${f(m.y + m.k * .12)}" text-anchor="middle" font-family="Noto Sans CJK JP, Noto Sans JP, sans-serif" font-weight="900" font-size="${f(m.k * .38)}" fill="#111" transform="translate(${f(m.x)},${f(m.y)}) scale(.45,1) translate(${f(-m.x)},${f(-m.y)})">さっぽろ</text>` : '') }); } }
  // train (phare) au loin sur la voie
  if (o.train != null) { const Z = o.train, p = proj(c, 4, .2, Z); if (p) { const q = proj(c, 4, -.6, Z); items.push({ d: Z - c.z, svg: `<rect x="${f(p.x - p.k * 1.5)}" y="${f(p.y - p.k * 1.5)}" width="${f(p.k * 3)}" height="${f(q.y - p.y + p.k * 1.5)}" fill="#0a0c12"/><ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(p.k * 3 + 60)}" ry="${f(p.k * 2 + 40)}" fill="#fff6d8" opacity=".55" filter="url(#${id}fl40)" style="mix-blend-mode:screen"/><circle cx="${f(p.x - p.k * .7)}" cy="${f(p.y)}" r="${f(p.k * .22 + 3)}" fill="#fff"/><circle cx="${f(p.x + p.k * .7)}" cy="${f(p.y)}" r="${f(p.k * .22 + 3)}" fill="#fff"/>` }); } }
  // néons sous l'auvent + halos + cônes
  let lum = '';
  neonZ.forEach((lz, i) => { if (lz < c.z + .3) return; const a = allume[i];
    lum += quad([[-.4, ROOF - .02, lz - .08], [.4, ROOF - .02, lz - .08], [.4, ROOF - .02, lz + .08], [-.4, ROOF - .02, lz + .08]], mix('#20222a', '#f4fbff', a));
    const p = proj(c, 0, ROOF - .05, lz), q = proj(c, 0, 0, lz); if (!p || !q) return;
    lum += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(p.k * 1.1)}" ry="${f(p.k * .3)}" fill="#e6f0ff" opacity="${f(.4 * a * (1 - brume(p.d, dens)))}" filter="url(#${id}fl20)" style="mix-blend-mode:screen"/>`;
    lum += `<path d="M${f(p.x - p.k * .4)},${f(p.y)} L${f(p.x + p.k * .4)},${f(p.y)} L${f(q.x + q.k * 1.4)},${f(q.y)} L${f(q.x - q.k * 1.4)},${f(q.y)}Z" fill="#d8e4ff" opacity="${f(.06 * a * (1 - brume(p.d, dens)))}" filter="url(#${id}fl20)" style="mix-blend-mode:screen"/>`; });
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t, { ...o.L, expo: Z => o.L.expo(Z) * clamp(.3 + eclair(Z) * .75, .25, 1.15) });
  // neige : tombe surtout au-dessus des voies (hors auvent)
  let neige = ''; for (let i = 0; i < 160; i++) { const L = 30, Z = c.z + .8 + (((hash(i, 71) * L - c.z) % L) + L) % L, X = 3.3 + hash(i, 72) * 9 - (hash(i, 77) < .2 ? 4 : 0), ph = (t * (.12 + hash(i, 73) * .1) + hash(i, 74)) % 1, Y = 5 - ph * 6.5 + Math.sin(t + i) * .1;
    const p = proj(c, X + Math.sin(t * .8 + i) * .2, Y, Z); if (!p || p.y < -20 || p.y > 1940) continue; neige += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(Math.max(1.2, p.k * .02))}" fill="#eef3ff" opacity="${f(.75 * (1 - brume(p.d, .04)))}"${attrFlou(id, nivFlou(c, p.d))}/>`; }
  const flash = o.flash ? `<rect x="-200" y="-200" width="1480" height="2320" fill="#fff8e0" opacity="${f(o.flash)}" style="mix-blend-mode:screen"/>` : '';
  return fond + trier([...items, ...acteurs]) + lum + neige + flash;
}

// lumière appliquée aux persos selon la scène (+ éclair : flash blanc qui sculpte les silhouettes)
function lumiereScene(nom, o) {
  const e = o.eclair || 0;
  const base = {
    foret: { teinte: [.62, .7, .92], rim: '#a8bcff', rimOp: .85, dir: [.7, -.7] },
    cimetiere: { teinte: [.6, .66, .86], rim: '#b8c8ff', rimOp: .8, dir: [-.6, -.8] },
    fleuve: { teinte: [.6, .68, .9], rim: '#b8c8ff', rimOp: .8, dir: [.3, -1] },
    desert: { teinte: [.66, .7, .9], rim: '#c0ccff', rimOp: .9, dir: [-.8, -.6] },
    couloir: { teinte: [.85, .9, 1], rim: '#eef3ff', rimOp: .75, dir: [0, -1] },
    gare: { teinte: [.82, .86, .98], rim: '#e6efff', rimOp: .8, dir: [.2, -1] },
    bled: o.heure === 'crepuscule' ? { teinte: [1.05, .82, .7], rim: '#ffb070', rimOp: .9, dir: [-.8, -.5] } : { teinte: [.62, .68, .9], rim: '#a8bcff', rimOp: .8, dir: [.7, -.7] },
  }[nom];
  const L = { ...base, ...(o.lumiere || {}) };
  const ex = L.expo;
  L.expo = Z => (ex ? ex(Z) : 1) * (1 + e * 1.1);
  if (e > 0) { L.rim = mix(L.rim, '#ffffff', e); L.rimOp = Math.min(1, L.rimOp + e * .5); }
  return L;
}
function cimetiere(t, c, o) {
  const id = o.id, fog = '#1a2032', dens = o.brume ?? .035, M = monde('cimetiere');
  // allée centrale + chapelle au fond (fenêtre allumée = point de fuite)
  const al = [], N = 30; for (let i = 0; i <= N; i++) { const Z = c.z + .3 + Math.pow(i / N, 2) * 90, a = proj(c, -.9, 0, Z), b = proj(c, .9, 0, Z); if (a && b) al.push([a, b]); }
  const allee = al.length > 1 ? `<path d="M${al.map(q => `${f(q[0].x)},${f(q[0].y)}`).join('L')}L${al.slice().reverse().map(q => `${f(q[1].x)},${f(q[1].y)}`).join('L')}Z" fill="url(#${id}al)"/>` : '';
  const ch = (X, Y, Z) => proj(c, X, Y, Z), Zc = 75;
  const P = [[-4, 0], [-4, 6], [0, 9.5], [4, 6], [4, 0]].map(([x, y]) => ch(x, y, Zc)), T = [[-1.3, 6], [-1.3, 13], [0, 15.5], [1.3, 13], [1.3, 6]].map(([x, y]) => ch(x, y, Zc - .1));
  const fen = ch(0, 3.2, Zc - .2), col = mix('#05060a', fog, brume(Zc - c.z, dens) * .8);
  const chapelle = P[0] ? `<path d="M${P.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="${col}"/><path d="M${T.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="${col}"/>
    <ellipse cx="${f(fen.x)}" cy="${f(fen.y)}" rx="${f(fen.k * 2.2)}" ry="${f(fen.k * 2.4)}" fill="#ff9a40" opacity="${f(.22 * (.8 + .2 * Math.sin(t * 9)))}" filter="url(#${id}fl20)"/>
    <path d="M${f(fen.x - fen.k * .5)},${f(fen.y + fen.k * .9)} L${f(fen.x - fen.k * .5)},${f(fen.y - fen.k * .4)} A${f(fen.k * .5)},${f(fen.k * .5)} 0 0,1 ${f(fen.x + fen.k * .5)},${f(fen.y - fen.k * .4)} L${f(fen.x + fen.k * .5)},${f(fen.y + fen.k * .9)}Z" fill="#ffb060" opacity="${f(.85 + .15 * Math.sin(t * 13))}"/>` : '';
  // grille en fer forgé au premier plan, si la caméra est derrière (Z < 2)
  let grille = ''; if (c.z < 1.6) { for (let X = -8; X <= 8; X += .14) { if (Math.abs(X) < .45) continue; const a = proj(c, X, 0, 1.8), b = proj(c, X, 1.9 + (Math.abs(X * 10) % 3 === 0 ? .15 : 0), 1.8); if (a && b) grille += `<path d="M${f(a.x)},${f(a.y)} L${f(b.x)},${f(b.y)}" stroke="#040406" stroke-width="${f(a.k * .025)}"/><path d="M${f(b.x)},${f(b.y - a.k * .08)} l${f(-a.k * .03)},${f(a.k * .08)} l${f(a.k * .06)},0Z" fill="#040406"/>`; }
    for (const Y of [.25, 1.7]) for (const [x0, x1] of [[-8, -.45], [.45, 8]]) { const a = proj(c, x0, Y, 1.8), b = proj(c, x1, Y, 1.8); if (a && b) grille += `<path d="M${f(a.x)},${f(a.y)} L${f(b.x)},${f(b.y)}" stroke="#040406" stroke-width="${f(a.k * .03)}"/>`; }
    const nf = nivFlou(c, 1.8 - c.z); grille = `<g${attrFlou(id, nf)}>${grille}</g>`; }
  const objs = rendArbres(c, id, M.arbres.map(a => ({ ...a, t })), fog, dens, '#020203', '#56658e');
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t, o.L);
  return ciel(c, t, { id, lune: [300, c.cy - 620], ciel: ['#020308', '#1a2440'], eclair: o.eclair }) + rayons(id, 300, c.cy - 620, 7, .1)
    + montagnes(c, [{ Z: 700, h: 90, fr: .006, col: '#0a0d18' }], fog, .0016) + sol(c, id, '#040406', '#161c2c')
    + `<defs>${C.lineaire(`${id}tb`, [[0, '#3a4050'], [.35, '#1e2129'], [1, '#08090c']])}${C.lineaire(`${id}tbm`, [[0, '#000', 0], [.7, '#0e140c', .2], [1, '#0a1008', .9]], 0, 0, 1, 1)}${C.lineaire(`${id}al`, [[0, '#2a3048'], [.3, '#12141c'], [1, '#07080b']])}</defs>${allee}${chapelle}`
    + bancsBrume(c, t, id, '#8494c0', 8, .2) + trier([...objs, ...acteurs]) + bancsBrume(c, t + 7, id, '#8494c0', 3, .12) + particules(c, t, id, 'poussiere', 30) + grille;
}

// BLED : rue en terre battue, maisons cubiques ocre (vraies boîtes 3D), portes bleues, fenêtres allumées, paraboles, palmiers, dunes
// o.heure : 'crepuscule' (coucher de soleil orange) | 'nuit' (lune)
function bled(t, c, o) {
  const id = o.id, nuit = o.heure !== 'crepuscule', fog = nuit ? '#1a2032' : '#b0644a', dens = o.brume ?? (nuit ? .025 : .02), M = monde('bled');
  const ombre = nuit ? .78 : .45;                                 // force de l'ombre sur les façades
  const quad = (pts, col, extra = '') => { const P = pts.map(p => proj(c, ...p)); if (P.some(p => !p)) return ''; return `<path d="M${P.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="${col}"${extra}/>`; };
  const objs = M.maisons.map(m => {
    const d = m.Z0 - c.z; if (m.Z1 < c.z + .3 || d > 120) return null;
    const z0 = Math.max(m.Z0, c.z + .3), bru = brume(Math.max(d, 0), dens), r = rng(m.seed);
    const base = nuit ? mix(m.couleur, '#0c0e18', .72) : m.couleur;
    const eclaire = !nuit && m.side > 0;                          // au crépuscule, le soleil (à gauche) frappe les façades de droite
    const face = mix(mix(base, '#000', ombre * .5), fog, bru), cote = mix(eclaire ? mix(base, '#ffb070', .35) : mix(base, '#2a1430', nuit ? ombre * .2 : .45), fog, bru);
    const Xi = m.X0, Xo = m.X1;                                      // Xi = façade côté rue
    let g = '';
    g += quad([[Xi, 0, z0], [Xi, m.H, z0], [Xi, m.H, m.Z1], [Xi, 0, m.Z1]], cote);                         // façade sur la rue
    if (m.Z0 > c.z + .3) g += quad([[Xi, 0, m.Z0], [Xo, 0, m.Z0], [Xo, m.H, m.Z0], [Xi, m.H, m.Z0]], face);  // pignon face caméra
    g += quad([[Xi, m.H, z0], [Xi, m.H + .25, z0], [Xi, m.H + .25, m.Z1], [Xi, m.H, m.Z1]], mix(cote, '#000', .25)); // acrotère
    g += quad([[Xi + m.side * -.001, 0, z0], [Xi, .4, z0], [Xi, .4, m.Z1], [Xi, 0, m.Z1]], mix(cote, '#000', .3));  // bas de mur sali
    // porte bleue + fenêtres (allumées la nuit, avec halo)
    const L = m.Z1 - m.Z0;
    if (m.porte) { const pz = m.Z0 + L * (.25 + r() * .4); if (pz > c.z + .5) { g += quad([[Xi, 0, pz], [Xi, 2.1, pz], [Xi, 2.1, pz + 1.1], [Xi, 0, pz + 1.1]], mix(nuit ? '#1a3a6a' : '#2a6ab0', fog, bru)); g += quad([[Xi, 2.1, pz - .1], [Xi, 2.25, pz - .1], [Xi, 2.25, pz + 1.2], [Xi, 2.1, pz + 1.2]], mix('#4a3020', fog, bru)); } }
    if (m.fen) for (let j = 0; j < 2; j++) { const fz = m.Z0 + L * (.15 + j * .5) + r() * .5, fy = m.H > 4.5 && j ? 3.4 : 1.4; if (fz < c.z + .5 || fz + .8 > m.Z1) continue;
      const allumee = nuit && r() < .6, col = allumee ? '#ffb45a' : mix('#120c08', fog, bru);
      g += quad([[Xi, fy, fz], [Xi, fy + .9, fz], [Xi, fy + .9, fz + .8], [Xi, fy, fz + .8]], col);
      for (const yy of [fy + .3, fy + .6]) { const a = proj(c, Xi, yy, fz), b = proj(c, Xi, yy, fz + .8); if (a && b) g += `<path d="M${f(a.x)},${f(a.y)} L${f(b.x)},${f(b.y)}" stroke="#1a1410" stroke-width="${f(Math.max(1, a.k * .03))}"/>`; }   // fer forgé
      if (allumee) { const q = proj(c, Xi, fy + .45, fz + .4); if (q) g += `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(q.k * 1.4)}" ry="${f(q.k * 1.2)}" fill="#ff9a40" opacity="${f(.18 * (1 - bru))}" filter="url(#${id}fl20)" style="mix-blend-mode:screen"/>`; } }
    if (m.para) { const q = proj(c, Xi - m.side * .8, m.H + .9, m.Z0 + L * .5); if (q && q.d > 9) g += `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(q.k * .45)}" ry="${f(q.k * .5)}" fill="${mix(nuit ? '#4a4e5a' : '#d8d8d0', fog, bru)}" transform="rotate(${-m.side * 25} ${f(q.x)} ${f(q.y)})"/><path d="M${f(q.x)},${f(q.y)} l${f(m.side * q.k * .3)},${f(-q.k * .2)}" stroke="#222" stroke-width="${f(Math.max(1, q.k * .03))}"/>`; }
    return { d: Math.max(d, .3) + .2, svg: `<g${attrFlou(id, nivFlou(c, Math.max(d, .4)))}>${g}</g>` };
  }).filter(Boolean);
  // rue : terre battue avec traces de pneus
  const rue = quad([[-3.4, 0, c.z + .3], [3.4, 0, c.z + .3], [3.4, 0, c.z + 140], [-3.4, 0, c.z + 140]], `url(#${id}ru)`);
  let traces = ''; for (const X of [-1.1, -.6, .6, 1.1]) { const a = proj(c, X, 0, c.z + 4), b = proj(c, X * .98, 0, c.z + 80); if (a && b) if (0) traces += `<path d="M${f(a.x)},${f(a.y)} L${f(b.x)},${f(b.y)}" stroke="#000" stroke-opacity=".12" stroke-width="${f(a.k * .1)}"/>`; }
  const arbres = rendArbres(c, id, M.arbres.map(a => ({ ...a, t })), fog, dens, nuit ? '#030305' : '#1a0c08', nuit ? '#5a6890' : '#ffb070');
  const acteurs = rendActeurs(c, id, o.acteurs, dens, t, o.L);
  const cielSvg = nuit ? ciel(c, t, { id, lune: [760, c.cy - 600], ciel: ['#020308', '#1c2440'], eclair: o.eclair }) + rayons(id, 760, c.cy - 600, 6, .08)
    : `<defs>${C.lineaire(`${id}cs`, [[0, '#1c1430'], [.45, '#6a3448'], [.8, '#e0703a'], [1, '#ffb060']])}${C.radial(`${id}so`, [[0, '#fff0c0'], [.15, '#ffc070', .9], [1, '#ff8040', 0]])}</defs>
      <rect x="-200" y="-200" width="1480" height="${f(c.cy + 210)}" fill="url(#${id}cs)"/><circle cx="380" cy="${f(c.cy - 60)}" r="380" fill="url(#${id}so)"/><circle cx="380" cy="${f(c.cy - 60)}" r="44" fill="#fff4d0"/>`;
  const dunes = montagnes(c, [{ Z: 600, h: 60, fr: .006, col: nuit ? '#141a2c' : '#c0704a' }, { Z: 300, h: 26, fr: .02, col: nuit ? '#0e1220' : '#a05a3a' }], fog, .001);
  return cielSvg + dunes + sol(c, id, nuit ? '#0a0a0e' : '#5a3424', nuit ? '#1a1c28' : '#c07a50')
    + `<defs>${C.lineaire(`${id}ru`, [[0, nuit ? '#262838' : '#d09060'], [.4, nuit ? '#16161e' : '#8a5636'], [1, nuit ? '#0c0c10' : '#4a2a1a']])}</defs>${rue}${traces}`
    + bancsBrume(c, t, id, nuit ? '#8090b8' : '#f0a070', 4, .1) + trier([...objs, ...arbres, ...acteurs]) + particules(c, t, id, nuit ? 'poussiere' : 'sable', 50);
}

const SCENES = { foret, fleuve, desert, couloir, cimetiere, bled, gare };
const BRUMES = { foret: '#1c2438', fleuve: '#1a2236', desert: '#20263c', couloir: '#030306', cimetiere: '#1a2032', bled: '#1a2032', gare: '#05070e' };
function scene(nom, t, cam, o = {}) {
  const id = 'd3' + (o.id ?? 0) + '_', c = cam.cx ? cam : camera(cam);
  const L = lumiereScene(nom, o);
  let contenu = SCENES[nom](t, c, { ...o, id, L });
  if (o.pluie) contenu += pluie(c, t, id, o.pluie, o.vent ?? .25);
  if (o.eclair) contenu += `<rect x="-200" y="-200" width="1480" height="2320" fill="#c8d4ff" opacity="${f(o.eclair * .35)}" style="mix-blend-mode:screen"/>`;
  if (o.pluie) contenu += `<rect x="-200" y="-200" width="1480" height="2320" fill="#0a1020" opacity=".18"/>`;
  const mv = c.flouMvt || 0;                         // flou de bougé (panoramique fouetté) : flou directionnel
  const defsMv = mv > .5 ? `<filter id="${id}mv" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${f(mv)} ${f(mv * .08)}"/></filter>` : '';
  return `<defs>${defsCommunes(id, BRUMES[nom])}${defsMv}</defs><g${defsMv ? ` filter="url(#${id}mv)"` : ''}><g transform="rotate(${f(c.roll)} 540 960)">${contenu}</g></g>`;
}

// hauteurs de référence des persos (px à échelle 1, vue pied) pour les placer en mètres
const REF = { zeyroPied: 1144, zeyroDos: 1144, ghoulaPied: 974, femmePied: 1008, enfantPied: 802, ghoula4: 303 };

module.exports = { scene, camera, epaule, proj, REF, mix, hex, hauteurDune, monde, eclairs, rendActeurs, trier, defsCommunes, particules, brume, nivFlou, attrFlou, filtreLumiere };
