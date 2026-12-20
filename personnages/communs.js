// =====================================================================
//  communs.js — briques réutilisables des personnages d'horreur (SVG pur)
//  Conventions :
//   - "u" = 1 unité de tête (largeur de tête). Tout est exprimé en u.
//   - Chaque élément reçoit un préfixe d'id unique (pid) : deux instances
//     d'un même perso à l'écran ne partagent jamais un dégradé / filtre / clip.
//   - Aucune image bitmap : uniquement chemins, dégradés, flous, clips, masques.
// =====================================================================
'use strict';

// ---------- nombres & maths ----------
const f = n => (Math.round(n * 100) / 100).toString();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const easeIn = k => k * k * k;
const easeOut = k => 1 - (1 - k) ** 3;
const easeInOut = k => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

// générateur pseudo-aléatoire déterministe (même graine = même dessin à chaque image)
function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (i, s = 0) => rng(i * 7919 + s * 104729 + 13)();

// bruit lisse 1D (mouvements lents organiques)
function noise(t, seed = 0) {
  const i = Math.floor(t), k = t - i, s = k * k * (3 - 2 * k);
  return lerp(hash(i, seed) * 2 - 1, hash(i + 1, seed) * 2 - 1, s);
}

// tremblement SACCADÉ : des rafales à intervalles irréguliers, valeurs qui sautent (pas d'interpolation)
function saccade(t, seed = 0, force = 1) {
  const seg = Math.floor(t * 1.7);                 // ~0,6 s par segment
  const actif = hash(seg, seed + 3) < .45;          // une rafale sur ~2
  if (!actif && force < 1.5) return [0, 0, 0];
  const q = Math.floor(t * 18);                     // nouvelle position 18 fois / s → saccadé
  return [(hash(q, seed) * 2 - 1) * force, (hash(q, seed + 1) * 2 - 1) * force, (hash(q, seed + 2) * 2 - 1) * force];
}

// ---------- chemins ----------
// Catmull-Rom → Bézier cubique : courbes lisses à partir d'une liste de points
function lisse(pts, ferme = true) {
  const n = pts.length; if (n < 2) return '';
  const get = i => ferme ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  const fin = ferme ? n : n - 1;
  for (let i = 0; i < fin; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + (ferme ? 'Z' : '');
}
const poly = pts => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
function bez(p0, p1, p2, p3, k) {
  const m = 1 - k;
  return [m * m * m * p0[0] + 3 * m * m * k * p1[0] + 3 * m * k * k * p2[0] + k * k * k * p3[0],
          m * m * m * p0[1] + 3 * m * m * k * p1[1] + 3 * m * k * k * p2[1] + k * k * k * p3[1]];
}
// forme effilée le long d'une Bézier cubique (mèches, doigts, larmes, veines épaisses)
function effile(p0, p1, p2, p3, w0, w1, n = 14, pointe = .7) {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, p = bez(p0, p1, p2, p3, k), q = bez(p0, p1, p2, p3, Math.min(1, k + .01)), r = bez(p0, p1, p2, p3, Math.max(0, k - .01));
    let dx = q[0] - r[0], dy = q[1] - r[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = lerp(w0, w1, Math.pow(k, pointe)) / 2;
    L.push([p[0] - dy * w, p[1] + dx * w]); R.unshift([p[0] + dy * w, p[1] - dx * w]);
  }
  return lisse(L.concat(R), true);
}

// ---------- défs ----------
const radial = (id, stops, o = {}) => `<radialGradient id="${id}" cx="${o.cx ?? .5}" cy="${o.cy ?? .5}" r="${o.r ?? .5}" fx="${o.fx ?? o.cx ?? .5}" fy="${o.fy ?? o.cy ?? .5}"${o.user ? ` gradientUnits="userSpaceOnUse"` : ''}>${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}" stop-opacity="${s[2] ?? 1}"/>`).join('')}</radialGradient>`;
const lineaire = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, user = false) => `<linearGradient id="${id}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}" stop-opacity="${s[2] ?? 1}"/>`).join('')}</linearGradient>`;
const flou = (id, sd) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${f(sd)}"/></filter>`;

// ---------- tête de monstre (cotes de la bible : largeur 1, hauteur 1,2, menton trop bas) ----------
// repère local : (0,0) = sommet du crâne, y vers le bas, en pixels (u fourni)
function teteMonstre(u, o = {}) {
  const open = o.open || 0, pts = [], N = 48;
  const menton = (o.menton ?? .1) + open * .42, larg = o.larg ?? 1;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2;                                  // 0 = haut
    const bas = Math.max(0, -Math.cos(a));
    let x = Math.sin(a) * .5 * larg, y = .6 - Math.cos(a) * .6;
    x *= 1 - .3 * bas * bas - (o.creux ?? .04) * Math.exp(-((Math.abs(a - Math.PI) - 1.1) ** 2) * 18); // joues creusées
    y += menton * bas ** 2.2;                                         // menton qui descend trop
    pts.push([x * u, y * u]);
  }
  return lisse(pts);
}

// ---------- peau : dégradé front clair → bords très sombres + pommettes creusées + lumière de bord ----------
function peau(pid, d, u, c, o = {}) {
  // c = { clair, moyen, sombre, rim }
  const lx = o.lumiere === 'droite' ? 1 : o.lumiere === 'haut' ? 0 : -1;
  return {
    defs: radial(`${pid}pg`, [[0, c.clair], [.5, c.moyen], [1, c.sombre]], { cx: .5 + lx * .08, cy: .32, r: .62 })
      + lineaire(`${pid}rimg`, [[0, c.rim, .9], [.45, c.rim, 0]], lx < 0 ? 0 : 1, 0, lx < 0 ? 1 : 0, lx === 0 ? 1 : 0)
      + `<clipPath id="${pid}tc"><path d="${d}"/></clipPath>` + flou(`${pid}fb`, u * .04) + flou(`${pid}fb2`, u * .015),
    fond: `<path d="${d}" fill="url(#${pid}pg)"/>`,
    creux: `<g clip-path="url(#${pid}tc)" filter="url(#${pid}fb)" opacity="${o.creux ?? .55}">`
      + `<ellipse cx="${f(-.3 * u)}" cy="${f(.7 * u)}" rx="${f(.13 * u)}" ry="${f(.09 * u)}" fill="#000"/><ellipse cx="${f(.3 * u)}" cy="${f(.7 * u)}" rx="${f(.13 * u)}" ry="${f(.09 * u)}" fill="#000"/>`
      + `<ellipse cx="${f(-.47 * u)}" cy="${f(.5 * u)}" rx="${f(.08 * u)}" ry="${f(.25 * u)}" fill="#000"/><ellipse cx="${f(.47 * u)}" cy="${f(.5 * u)}" rx="${f(.08 * u)}" ry="${f(.25 * u)}" fill="#000"/>`
      + `<ellipse cx="0" cy="${f(.02 * u)}" rx="${f(.5 * u)}" ry="${f(.16 * u)}" fill="#000"/></g>`,   // ombre portée sous les cheveux
    rim: `<path d="${d}" fill="none" stroke="url(#${pid}rimg)" stroke-width="${f(u * .03)}" clip-path="url(#${pid}tc)"/>`,
  };
}

// nez discret (deux narines + arête en ombre) — sert à donner du volume sans "mignon"
function nez(u, y = .62, c = '#000') {
  return `<path d="M${f(-.02 * u)},${f((y - .14) * u)} Q${f(-.045 * u)},${f((y - .03) * u)} ${f(-.05 * u)},${f(y * u)}" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="${f(u * .012)}" stroke-linecap="round"/>`
    + `<ellipse cx="${f(-.035 * u)}" cy="${f(y * u)}" rx="${f(.016 * u)}" ry="${f(.009 * u)}" fill="${c}" opacity=".7"/><ellipse cx="${f(.035 * u)}" cy="${f(y * u)}" rx="${f(.016 * u)}" ry="${f(.009 * u)}" fill="${c}" opacity=".7"/>`;
}

// ---------- yeux ----------
// amande (repère local centré, côté = 1 pour l'œil à droite de l'écran, -1 à gauche → symétrie parfaite)
function amande(w, h) {
  return `M${f(-w / 2)},${f(h * .05)} C${f(-w * .28)},${f(-h * .95)} ${f(w * .3)},${f(-h * 1.0)} ${f(w / 2)},${f(-h * .18)} C${f(w * .32)},${f(h * .62)} ${f(-w * .25)},${f(h * .7)} ${f(-w / 2)},${f(h * .05)}Z`;
}
const paupiereBas = (w, h) => `M${f(-w / 2)},${f(h * .05)} C${f(-w * .25)},${f(h * .7)} ${f(w * .32)},${f(h * .62)} ${f(w / 2)},${f(-h * .18)}`;

// cernes violet-noir + sourcils bas et tendus (communs aux deux types)
function cernesSourcil(pid, w, h, u, o = {}) {
  const s = o.sourcil ?? 1, col = o.sourcilCol || '#0b0608';
  const sourcil = effile([w * .62, -h * 1.35 - u * .02 * s], [w * .3, -h * 1.15], [-w * .1, -h * .95], [-w * .55, -h * .55 + u * .03 * s], u * .022, u * .05, 10, 1.2);
  return {
    cerne: `<ellipse cx="${f(w * .02)}" cy="${f(h * .55)}" rx="${f(w * .62)}" ry="${f(h * .75)}" fill="#1c0620" opacity="${o.cerne ?? .85}" filter="url(#${pid}fc)"/>`
      + `<ellipse cx="0" cy="${f(-h * .1)}" rx="${f(w * .68)}" ry="${f(h * 1.0)}" fill="#000" opacity=".45" filter="url(#${pid}fc)"/>`,
    sourcil: s ? `<path d="${sourcil}" fill="${col}"/>` : '',
  };
}

// Type A : totalement noirs, reflets, paupière rouge, veines vers les tempes, larme noire qui s'allonge
function oeilA(pid, cx, cy, cote, u, t, o = {}) {
  const w = (o.taille ?? .22) * u * 1.2, h = w * .56, sc = u / 170;
  const cs = cernesSourcil(pid, w, h, u, o);
  const r = rng(o.graine ?? (cote > 0 ? 11 : 7));
  let veines = '';
  for (let i = 0; i < 4; i++) {
    const a = -.5 + i * .33 + (r() - .5) * .2, L = w * (.55 + r() * .45);
    const x0 = w * .48, y0 = -h * .1 + i * h * .12;
    const p3 = [x0 + Math.cos(a) * L, y0 + Math.sin(a) * L * .7];
    veines += `<path d="M${f(x0)},${f(y0)} Q${f(lerp(x0, p3[0], .5) + (r() - .5) * w * .2)},${f(lerp(y0, p3[1], .5) + (r() - .5) * h * .5)} ${f(p3[0])},${f(p3[1])}" fill="none" stroke="#1a0208" stroke-width="${f(u * (.008 - i * .001))}" stroke-linecap="round" opacity=".75"/>`;
    if (i % 2 === 0) veines += `<path d="M${f(lerp(x0, p3[0], .6))},${f(lerp(y0, p3[1], .6))} l${f(w * .14)},${f((r() - .5) * h * .6)}" stroke="#1a0208" stroke-width="${f(u * .004)}" fill="none" opacity=".6"/>`;
  }
  // larme : s'allonge lentement (ease), avec une goutte au bout
  const larme = o.larme === false ? '' : (() => {
    const L = u * (.08 + .5 * (1 - Math.exp(-(t + (o.larmeAvance ?? 2)) / 7))) + u * .01 * Math.sin(t * 1.3);
    const x0 = -w * .12, y0 = h * .55, x1 = x0 - u * .02 + Math.sin(t * .4) * u * .006, y1 = y0 + L;
    return `<path d="${effile([x0, y0], [x0, y0 + L * .3], [x1, y0 + L * .7], [x1, y1], u * .042, u * .014, 12, 1)}" fill="#030103"/>`
      + `<ellipse cx="${f(x1)}" cy="${f(y1 + u * .012)}" rx="${f(u * .018)}" ry="${f(u * .024)}" fill="#030103"/>`
      + `<path d="M${f(x0 - u * .008)},${f(y0 + L * .15)} L${f(x1 - u * .005)},${f(y1 - L * .1)}" stroke="#fff" stroke-opacity=".18" stroke-width="${f(u * .005)}"/>`;
  })();
  return `<g transform="translate(${f(cx)},${f(cy)}) scale(${cote},1)">${cs.cerne}${veines}
    <path d="${amande(w, h)}" fill="#000"/>
    <path d="${paupiereBas(w, h)}" fill="none" stroke="#8a0e0e" stroke-width="${f(4 * sc)}" stroke-linecap="round"/>
    <g transform="scale(${cote},1)"><ellipse cx="${f(-w * .16)}" cy="${f(-h * .3)}" rx="${f(w * .1)}" ry="${f(h * .17)}" fill="#fff" opacity=".6" transform="rotate(-20 ${f(-w * .16)} ${f(-h * .3)})"/><circle cx="${f(w * .08)}" cy="${f(h * .1)}" r="${f(w * .028)}" fill="#fff" opacity=".45"/></g>
    ${larme}${cs.sourcil}</g>`;
}

// Type B : iris lumineux (lueur floue 12), pupille fendue, blanc injecté de sang
function oeilB(pid, cx, cy, cote, u, t, o = {}) {
  const w = (o.taille ?? .22) * u * 1.2, h = w * .6, sc = u / 170, ir = h * .5;
  const cs = cernesSourcil(pid, w, h, u, o);
  // regard limité mathématiquement : la pupille ne sort jamais de l'œil
  const g = o.regard || [0, 0], mx = w / 2 - ir * 1.15, my = h * .2;
  const gx = clamp(g[0], -1, 1) * mx * cote, gy = clamp(g[1], -1, 1) * my; // gx multiplié par cote car repère miroir
  const r = rng(o.graine ?? (cote > 0 ? 5 : 9));
  let sang = '';
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, x0 = Math.cos(a) * w * .5, y0 = Math.sin(a) * h * .5;
    sang += `<path d="M${f(x0)},${f(y0)} Q${f(x0 * .7 + (r() - .5) * w * .15)},${f(y0 * .7 + (r() - .5) * h * .3)} ${f(x0 * .38)},${f(y0 * .38)}" fill="none" stroke="#9a1010" stroke-width="${f(u * .0045)}" opacity=".85"/>`;
  }
  const col = o.iris || '#ffcf3a', col2 = o.iris2 || '#a65a00';
  const ouv = clamp(o.ouverture ?? 1, .1, 1.3);
  return `<g transform="translate(${f(cx)},${f(cy)}) scale(${cote},1)">${cs.cerne}
    <defs><clipPath id="${pid}ec${cote > 0 ? 'd' : 'g'}"><path d="${amande(w, h * ouv)}"/></clipPath>
    ${radial(`${pid}sc`, o.sclere || [[0, '#e8dcc0'], [.7, '#b9a98c'], [1, '#4a3a30']])}
    ${radial(`${pid}ir`, [[0, '#fffbe0'], [.35, col], [1, col2]])}</defs>
    <circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir * 1.9)}" fill="${col}" opacity=".55" filter="url(#${pid}fg)"/>
    <g clip-path="url(#${pid}ec${cote > 0 ? 'd' : 'g'})">
      <path d="${amande(w, h * ouv)}" fill="url(#${pid}sc)"/>${sang}
      <circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir)}" fill="url(#${pid}ir)"/>
      <circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir)}" fill="none" stroke="${col2}" stroke-width="${f(u * .008)}"/>
      <path d="M${f(gx)},${f(gy - ir * .92)} C${f(gx + ir * .2)},${f(gy - ir * .3)} ${f(gx + ir * .2)},${f(gy + ir * .3)} ${f(gx)},${f(gy + ir * .92)} C${f(gx - ir * .2)},${f(gy + ir * .3)} ${f(gx - ir * .2)},${f(gy - ir * .3)} ${f(gx)},${f(gy - ir * .92)}Z" fill="#000"/>
      <rect x="${f(-w)}" y="${f(-h * 1.2)}" width="${f(w * 2)}" height="${f(h * .75)}" fill="#000" opacity=".55" filter="url(#${pid}fl)"/>
      <g transform="scale(${cote},1)"><ellipse cx="${f(gx * cote - ir * .35)}" cy="${f(gy - ir * .45)}" rx="${f(ir * .18)}" ry="${f(ir * .12)}" fill="#fff" opacity=".85"/></g>
    </g>
    <path d="${amande(w, h * ouv)}" fill="none" stroke="#120606" stroke-width="${f(u * .014)}"/>
    <path d="${paupiereBas(w, h * ouv)}" fill="none" stroke="#5a0a0a" stroke-width="${f(3 * sc)}" opacity=".8"/>
    ${cs.sourcil}</g>`;
}
const defsYeux = (pid, u) => flou(`${pid}fc`, u * .03) + flou(`${pid}fg`, 12 * u / 170) + flou(`${pid}fl`, u * .02);

// ---------- bouche : sourire trop large, 24–32 dents, gencives, bave ----------
// cx, cy = centre de la bouche ; hw = demi-largeur (coins) ; leve = remontée des coins
function bouche(pid, cx, cy, u, t, o = {}) {
  const hw = (o.demiLargeur ?? .48) * u, leve = (o.leve ?? .17) * u, open = clamp(o.open ?? 0, 0, 1);
  const gap = (o.ecart ?? .06) * u + open * .5 * u;
  const haut = s => cy - leve * s * s + u * .015 * (1 - s * s);              // lèvre sup. (coins remontés)
  const bas = s => haut(s) + gap * Math.pow(Math.max(0, 1 - s * s), .75) + u * .004;
  const N = 26, H = [], B = [];
  for (let i = 0; i <= N; i++) { const s = -1 + 2 * i / N; H.push([cx + s * hw, haut(s)]); }
  for (let i = N; i >= 0; i--) { const s = -1 + 2 * i / N; B.push([cx + s * hw, bas(s)]); }
  const interieur = lisse(H.concat(B), true);
  const lH = lisse(H, false), lB = lisse(B, false);
  // dents
  const nb = o.dents ?? 14, r = rng(o.graine ?? 3), requin = o.requin;
  let dents = '';
  const dent = (s, sens) => {
    const x = cx + s * hw, base = sens > 0 ? haut(s) + u * .012 : bas(s) - u * .012;
    const ouvertureLoc = bas(s) - haut(s);
    const lg = Math.min((o.longDent ?? .1) * u * (0.7 + r() * .6), ouvertureLoc * (open > .2 ? .55 : .95) + u * .02);
    const wd = (2 * hw / nb) * (requin ? 1.05 : .82) * (1 - Math.abs(s) * .45);
    const tilt = (r() - .5) * .35 + s * .25 * sens;
    const pointe = [x + Math.sin(tilt) * lg * sens, base + Math.cos(tilt) * lg * sens];
    const g = [x - wd / 2, base], d = [x + wd / 2, base];
    const ctrl = requin ? 0 : .35;
    const p = `M${f(g[0])},${f(g[1])} Q${f(lerp(g[0], pointe[0], .5) - wd * ctrl * .3)},${f(lerp(g[1], pointe[1], .55))} ${f(pointe[0])},${f(pointe[1])} Q${f(lerp(d[0], pointe[0], .5) + wd * ctrl * .3)},${f(lerp(d[1], pointe[1], .55))} ${f(d[0])},${f(d[1])}Z`;
    return `<path d="${p}" fill="url(#${pid}dt${sens > 0 ? 'h' : 'b'})" stroke="#3a2a1a" stroke-width="${f(u * .003)}"/>`
      + `<path d="M${f(lerp(g[0], d[0], .3))},${f(base)} L${f(pointe[0])},${f(pointe[1])}" stroke="#fffaf0" stroke-opacity=".75" stroke-width="${f(u * .004)}"/>`;
  };
  for (let i = 0; i < nb; i++) dents += dent(-1 + (i + .5) * 2 / nb, 1);
  for (let i = 0; i < nb; i++) dents += dent(-1 + (i + 1) * 2 / nb - (1 / nb) * .9, -1);   // décalées → s'emboîtent
  // gencives (bandes rouge sombre le long des lèvres, dans la bouche)
  const gencive = `<path d="${lH}" fill="none" stroke="#4a0a0a" stroke-width="${f(u * .05)}"/><path d="${lB}" fill="none" stroke="#4a0a0a" stroke-width="${f(u * .045)}"/>`;
  // bave / sang : filets entre les lèvres + gouttes qui pendent et s'étirent
  const cb = o.bave || 'rgba(225,225,205,.55)', nf = o.filets ?? 3; let bave = '';
  for (let i = 0; i < nf; i++) {
    const s = -.6 + i * (1.2 / Math.max(1, nf - 1)) + (hash(i, 9) - .5) * .2;
    const x = cx + s * hw, y0 = haut(s) + u * .02, y1 = bas(s) - u * .015, sag = (y1 - y0) * (.15 + .1 * Math.sin(t * 2 + i));
    if (y1 - y0 > u * .05) bave += `<path d="M${f(x)},${f(y0)} Q${f(x + u * .02 * Math.sin(t + i))},${f((y0 + y1) / 2 + sag)} ${f(x + u * .01)},${f(y1)}" stroke="${cb}" stroke-width="${f(u * (.007 + .004 * Math.sin(t * 3 + i)))}" fill="none"/>`;
  }
  let gouttes = '';
  for (let i = 0; i < (o.gouttes ?? 2); i++) {
    const s = (i ? .35 : -.25) + (hash(i, 4) - .5) * .1, x = cx + s * hw, y0 = bas(s);
    const cyc = ((t * (.35 + i * .1) + i * .5) % 1), L = u * (.04 + .22 * easeIn(cyc));
    gouttes += `<path d="${effile([x, y0 - u * .01], [x, y0 + L * .4], [x + u * .005, y0 + L * .8], [x + u * .006, y0 + L], u * .022, u * .006, 10, 1)}" fill="${o.goutteCol || cb}"/><circle cx="${f(x + u * .006)}" cy="${f(y0 + L + u * .008)}" r="${f(u * .013)}" fill="${o.goutteCol || cb}"/>`;
  }
  return {
    defs: `<clipPath id="${pid}bc"><path d="${interieur}"/></clipPath>`
      + lineaire(`${pid}dth`, [[0, '#7a6a50'], [.35, '#e8e0c8'], [1, '#d8ccb0']])
      + lineaire(`${pid}dtb`, [[0, '#d8ccb0'], [.65, '#e8e0c8'], [1, '#7a6a50']]),
    svg: `<path d="${interieur}" fill="#020102"/>
      <g clip-path="url(#${pid}bc)">${gencive}<rect x="${f(cx - hw)}" y="${f(cy - leve - u * .1)}" width="${f(hw * 2)}" height="${f(gap + leve + u * .3)}" fill="none"/>${dents}${bave}
        <path d="${lH}" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="${f(u * .03)}" transform="translate(0,${f(u * .02)})"/></g>
      <path d="${lH}" fill="none" stroke="#140404" stroke-width="${f(u * .016)}" stroke-linecap="round"/>
      <path d="${lB}" fill="none" stroke="#140404" stroke-width="${f(u * .012)}" stroke-linecap="round"/>${gouttes}`,
    hautLevre: haut, basLevre: bas, hw,
  };
}

// ---------- mèches de cheveux (Bézier épaisses animées lentement) ----------
// liste : [{r:[x,y], c1, c2, e, w0, w1}] en unités u (repère tête) ; t anime un balancement sinus décalé par mèche
function meches(liste, u, t, couleur, o = {}) {
  let s = '';
  liste.forEach((m, i) => {
    const amp = (m.amp ?? o.amp ?? .025) * u, ph = t * (o.vitesse ?? .9) + i * 1.7;
    const dx1 = Math.sin(ph) * amp * .4, dx2 = Math.sin(ph + .6) * amp, dx3 = Math.sin(ph + 1.1) * amp * 1.4;
    const P = a => [a[0] * u, a[1] * u];
    const p0 = P(m.r), p1 = P(m.c1), p2 = P(m.c2), p3 = P(m.e);
    p1[0] += dx1; p2[0] += dx2; p3[0] += dx3; p3[1] += Math.cos(ph) * amp * .3;
    const fill = typeof couleur === 'function' ? couleur(i) : couleur;
    s += `<path d="${effile(p0, p1, p2, p3, (m.w0 ?? .08) * u, (m.w1 ?? .01) * u, 16, .9)}" fill="${fill}"${o.trait ? ` stroke="${o.trait}" stroke-width="${f(u * .004)}"` : ''}/>`;
    if (o.reflet) s += `<path d="${effile([p0[0] + u * .01, p0[1]], [p1[0] + u * .012, p1[1]], [p2[0] + u * .01, p2[1]], p3, (m.w0 ?? .08) * u * .18, 0, 10)}" fill="${o.reflet}" opacity="${o.refletOp ?? .35}"/>`;
  });
  return s;
}

// ---------- main aux doigts trop longs (3 phalanges, ongles noirs pointus) ----------
// (x,y) = poignet ; ang = direction des doigts en degrés (0 = vers le haut) ; pli 0..1 = doigts recourbés
function main(pid, x, y, u, ang, o = {}) {
  const peauC = o.peau || '#8a8f86', bord = o.bord || '#121210', t = o.t || 0, pli = o.pli ?? .25, cote = o.cote ?? 1;
  const L = .36 * 1.6 * u, lp = [.42, .33, .25], fw = u * .052;
  let doigts = '', jointures = '', ongles = '';
  const base = [[-.11, -.27, -8], [-.035, -.31, -2], [.04, -.3, 4], [.11, -.25, 10]];
  base.forEach((b, i) => {
    let px = b[0] * u * cote, py = b[1] * u, a = (b[2] * cote) * Math.PI / 180;
    const len = L * [.9, 1, .96, .78][i];
    const pts = [[px, py]];
    for (let k = 0; k < 3; k++) {
      a += (pli * (k + 1) * .35 + Math.sin(t * 2.3 + i + k) * .04) * cote * -1 * (o.inverse ? -1 : 1);
      px += Math.sin(a) * len * lp[k]; py -= Math.cos(a) * len * lp[k]; pts.push([px, py]);
    }
    const d = 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L');
    doigts += `<path d="${d}" fill="none" stroke="${bord}" stroke-width="${f(fw + u * .014)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    doigts += `<path d="${d}" fill="none" stroke="${peauC}" stroke-width="${f(fw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    doigts += `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="${f(fw * .25)}" transform="translate(${f(-fw * .2)},0)" stroke-linecap="round"/>`;
    for (let k = 1; k < 3; k++) { const p = pts[k]; jointures += `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(fw * .56)}" ry="${f(fw * .5)}" fill="${peauC}"/><path d="M${f(p[0] - fw * .35)},${f(p[1])} l${f(fw * .7)},0" stroke="${bord}" stroke-opacity=".6" stroke-width="${f(u * .005)}"/>`; }
    const pa = pts[3], pb = pts[2], ux = (pa[0] - pb[0]), uy = (pa[1] - pb[1]), l = Math.hypot(ux, uy) || 1, nx = ux / l, ny = uy / l;
    ongles += `<path d="M${f(pa[0] - ny * fw * .55 - nx * fw * .3)},${f(pa[1] + nx * fw * .55 - ny * fw * .3)} L${f(pa[0] + nx * u * .1)},${f(pa[1] + ny * u * .1)} L${f(pa[0] + ny * fw * .55 - nx * fw * .3)},${f(pa[1] - nx * fw * .55 - ny * fw * .3)}Z" fill="#050505" stroke="#000" stroke-width="${f(u * .004)}"/>`;
  });
  // pouce
  const pc = [[.15 * cote * u, -.08 * u], [.25 * cote * u, -.18 * u], [.3 * cote * u, -.3 * u]];
  const dp = 'M' + pc.map(p => f(p[0]) + ',' + f(p[1])).join('L');
  doigts += `<path d="${dp}" fill="none" stroke="${bord}" stroke-width="${f(fw * 1.1 + u * .014)}" stroke-linecap="round"/><path d="${dp}" fill="none" stroke="${peauC}" stroke-width="${f(fw * 1.1)}" stroke-linecap="round"/>`;
  ongles += `<path d="M${f(pc[2][0] - u * .02)},${f(pc[2][1])} L${f(pc[2][0] + .05 * cote * u)},${f(pc[2][1] - .07 * u)} L${f(pc[2][0] + u * .02)},${f(pc[2][1] + u * .01)}Z" fill="#050505"/>`;
  const paume = lisse([[-.15 * u, 0], [-.16 * u, -.2 * u], [-.12 * u, -.3 * u], [.13 * u, -.28 * u], [.17 * u, -.12 * u], [.12 * u, .04 * u], [0, .06 * u]]);
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})">
    <path d="${paume}" fill="${peauC}" stroke="${bord}" stroke-width="${f(u * .014)}"/>
    <path d="${paume}" fill="url(#${pid}mo)" />
    ${doigts}${jointures}${ongles}
    <path d="M${f(-.08 * u)},${f(-.12 * u)} Q0,${f(-.06 * u)} ${f(.09 * u)},${f(-.14 * u)}" stroke="${bord}" stroke-opacity=".5" stroke-width="${f(u * .006)}" fill="none"/></g>`;
}
const defsMain = pid => radial(`${pid}mo`, [[0, '#fff', .12], [.7, '#000', .15], [1, '#000', .5]], { cy: .3 });

// ---------- masque : le corps se fond dans le noir sous la poitrine ----------
function fondu(pid, y0, y1, plancher = 0) {
  return `<linearGradient id="${pid}fdg" gradientUnits="userSpaceOnUse" x1="0" y1="${f(y0)}" x2="0" y2="${f(y1)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${plancher}"/></linearGradient>`
    + `<mask id="${pid}fd" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#${pid}fdg)"/></mask>`;
}

// ---------- états d'animation communs (respire, tremble, penche, avance, screamer) ----------
// renvoie la transformation SVG à appliquer + l'ouverture de bouche forcée par le screamer
function etat(t, o = {}, seed = 0) {
  let ech = 1, dx = 0, dy = 0, rot = o.penche ? o.penche * (0.6 + .4 * Math.sin(t * .35)) : 0, open = o.open || 0, resp = 0, scr = 0;
  if (o.respire !== false) resp = Math.sin(t * Math.PI * 2 / 3) * .5 + .5;            // période 3 s
  if (o.avance != null) ech *= lerp(1, 2.5, easeInOut(clamp(o.avance, 0, 1)));
  if (o.tremble) { const s = saccade(t, seed, o.tremble); dx += s[0] * 9; dy += s[1] * 5; rot += s[2] * 6 * o.tremble; }
  if (o.screamer != null && t >= o.screamer) {
    const k = clamp((t - o.screamer) / .18, 0, 1); scr = easeIn(k);
    open = 1;
    const q = Math.floor(t * 30); dx += (hash(q, 77) * 2 - 1) * 26 * scr; dy += (hash(q, 78) * 2 - 1) * 20 * scr; rot += (hash(q, 79) * 2 - 1) * 4 * scr;
  }
  return { ech, dx, dy, rot, open, resp, scr, echS: 1 + 1.9 * scr };
}

// transformation d'ensemble : avance (pivot = ancrage) puis screamer (pivot = visage, py relatif à l'ancrage)
const transfo = (x, y, E, py) => `translate(${f(x + E.dx)},${f(y + E.dy)}) scale(${f(E.ech)}) translate(0,${f(py)}) scale(${f(E.echS)}) translate(0,${f(-py)})`;

// ---------- cadre final : surzoom 5 %, vignettage 70 %, grain animé 5 %, aberration chromatique, flash ----------
// effets du screamer pour la caméra (aberration 24 px qui décroît en 0,5 s, flash blanc de 2 images)
function effetsScreamer(t, t0) {
  if (t0 == null || t < t0) return { chroma: 0, flash: 0, secousse: 0 };
  const d = t - t0, imp = .18;
  return {
    chroma: d < imp ? 24 * easeIn(d / imp) : Math.max(0, 24 * (1 - (d - imp) / .5)),
    flash: (d >= imp && d < imp + 2 / 30) ? 1 : 0,
    secousse: d < imp + .6 ? 1 - Math.max(0, d - imp) / .6 : 0,
  };
}
function cadre(contenu, t, o = {}) {
  const id = 'cd' + (o.id ?? 0), W = 1080, H = 1920, fr = Math.round(t * 30);
  const ch = o.chroma || 0, sec = o.secousse || 0;
  const sx = (hash(fr, 31) * 2 - 1) * 30 * sec, sy = (hash(fr, 32) * 2 - 1) * 30 * sec;
  const zoom = 1.05 + (o.zoom || 0) + sec * .06;   // surzoom 5 % + marge pendant la secousse (aucune bande noire)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"${o.x != null ? ` x="${o.x}" y="${o.y}"` : ''}>
  <defs>
    ${radial(`${id}vg`, [[0, '#000', 0], [.55, '#000', .12], [1, '#000', .72]], { cx: .5, cy: .5, r: .75 })}
    <filter id="${id}gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${fr % 97}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.6 -.3"/></filter>
    <filter id="${id}ca" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
      <feOffset in="SourceGraphic" dx="${f(ch)}" result="o1"/><feColorMatrix in="o1" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
      <feOffset in="SourceGraphic" dx="${f(-ch)}" dy="${f(ch * .2)}" result="o2"/><feColorMatrix in="o2" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb"/>
      <feBlend in="r" in2="gb" mode="screen"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="${o.fond || '#05060c'}"/>
  <g ${ch > .3 ? `filter="url(#${id}ca)"` : ''}><g transform="translate(${f(W / 2 + sx)},${f(H / 2 + sy)}) scale(${f(zoom)}) translate(${-W / 2},${-H / 2})">${contenu}</g></g>
  <rect width="${W}" height="${H}" fill="url(#${id}vg)"/>
  <rect width="${W}" height="${H}" filter="url(#${id}gr)" opacity="${o.grain ?? .05}"/>
  ${o.flash ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(o.flash)}"/>` : ''}
</svg>`;
}

module.exports = { f, clamp, lerp, easeIn, easeOut, easeInOut, rng, hash, noise, saccade, lisse, poly, bez, effile, radial, lineaire, flou,
  teteMonstre, transfo, peau, nez, amande, oeilA, oeilB, defsYeux, bouche, meches, main, defsMain, fondu, etat, effetsScreamer, cadre };
