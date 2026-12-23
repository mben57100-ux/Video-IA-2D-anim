// =====================================================================
//  TEKE TEKE (Japon) — lycéenne coupée en deux par un train, rampe sur les coudes
//  tekeTeke(x, y, echelle, t, options) → string SVG
//   vue 'buste'  : (x, y) = bas du buste ; options mains ('griffes'|'visage'|false), faux (bool : faux levée),
//                  pleure (bool), sourire (0..1, sourire géant), open (0..1), regard [x,y], tremble, screamer, penche
//   vue 'rampe'  : (x, y) = sol sous la poitrine ; elle avance vers la caméra sur les coudes (« teke teke »)
//   vue 'skate'  : comme 'rampe', posée sur un skate
// =====================================================================
'use strict';
const C = require('./communs');
const { f } = C;

const PEAU = { clair: '#e4e6ee', moyen: '#a6abba', sombre: '#2a2d3a', rim: '#d6e4ff' };
const NOIR = i => ['#0b0b0f', '#121218', '#08080b', '#16161d', '#0e0e13'][i % 5];

// cheveux : longue masse noire derrière, mèches latérales qui encadrent le visage, frange droite (coupe « hime »)
function mechesArriere(long = 1) {
  const r = C.rng(512), m = [];
  for (let i = 0; i < 26; i++) {
    const a = -1 + 2 * (i + r() * .5) / 26, x = a * .5, L = (1.9 + r() * .6) * long, tw = (r() - .5) * .3;
    m.push({ r: [x * .8, .05 + Math.abs(a) * .12], c1: [x * 1.15, .6], c2: [x * 1.25 + tw * .3, 1.2 + L * .25], e: [x * 1.3 + a * .25 + tw, L + .5], w0: .13 + r() * .08, w1: .03 + r() * .03, amp: .015 + r() * .02 });
  }
  return m;
}
function mechesCotes() {
  const m = [];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) m.push({ r: [s * (.36 + i * .04), .12 + i * .03], c1: [s * (.48 + i * .03), .5], c2: [s * (.46 + i * .05), 1.0], e: [s * (.42 + i * .07), 1.55 + i * .12], w0: .1, w1: .02, amp: .01 });
  // une mèche qui barre le visage
  m.push({ r: [.12, .1], c1: [.18, .35], c2: [.1, .7], e: [.16, 1.05], w0: .07, w1: .01, amp: .008 });
  return m;
}
const frange = (u, pid) => {
  // frange droite qui descend jusqu'aux sourcils, bord dentelé
  let bord = ''; for (let i = 0; i <= 12; i++) { const x = (-.47 + .94 * i / 12) * u; bord += ` L${f(x)},${f((.3 + (i % 2 ? .05 : 0) + Math.abs(i - 6) * .008) * u)}`; }
  return `<path d="M${f(-.53 * u)},${f(.5 * u)} C${f(-.56 * u)},${f(.05 * u)} ${f(-.3 * u)},${f(-.08 * u)} 0,${f(-.08 * u)} C${f(.3 * u)},${f(-.08 * u)} ${f(.56 * u)},${f(.05 * u)} ${f(.53 * u)},${f(.5 * u)} L${f(.47 * u)},${f(.3 * u)}${bord.split(' L').reverse().join(' L').replace(/ L$/, '')} L${f(-.47 * u)},${f(.32 * u)}Z" fill="url(#${pid}hf)"/>
    <path d="M${f(-.3 * u)},${f(.02 * u)} Q0,${f(-.06 * u)} ${f(.3 * u)},${f(.02 * u)}" stroke="#6a7088" stroke-opacity=".35" stroke-width="${f(u * .03)}" fill="none"/>`;
};

// œil : orbite noire, pupille blanche minuscule, larmes noires (ou vraies larmes si pleure)
function oeil(pid, cx, cy, cote, u, t, o, E) {
  const g = o.regard || [0, 0], px = C.clamp(g[0], -1, 1) * .035 * u, py = C.clamp(g[1], -1, 1) * .02 * u;
  const bat = Math.abs(Math.sin(t * 2.7 + cote)) > .99 ? .15 : 1, ouv = o.pleure ? .7 : 1 + E.scr * .3;
  const orb = `M${f(-.14 * u)},${f(.01 * u)} C${f(-.1 * u)},${f(-.1 * u * ouv)} ${f(.1 * u)},${f(-.11 * u * ouv)} ${f(.15 * u)},${f(-.01 * u)} C${f(.1 * u)},${f(.09 * u * ouv)} ${f(-.1 * u)},${f(.1 * u * ouv)} ${f(-.14 * u)},${f(.01 * u)}Z`;
  const L = (.26 + .04 * Math.sin(t * .8 + cote)) * u, larme = (x, l, col, w) => `<path d="M${f(x - w)},${f(.06 * u)} C${f(x - w * 1.2)},${f(.06 * u + l * .5)} ${f(x - w * .3)},${f(.06 * u + l * .85)} ${f(x)},${f(.06 * u + l)} C${f(x + w * .3)},${f(.06 * u + l * .85)} ${f(x + w * 1.2)},${f(.06 * u + l * .5)} ${f(x + w)},${f(.06 * u)}Z" fill="${col}"/>`;
  const sourcil = o.pleure ? `<path d="M${f(-.16 * u)},${f(-.12 * u)} Q${f(-.02 * u)},${f(-.2 * u)} ${f(.15 * u)},${f(-.24 * u)}" stroke="#1a1a22" stroke-width="${f(u * .025)}" fill="none" stroke-linecap="round"/>` : '';
  return `<g transform="translate(${f(cx)},${f(cy)}) scale(${cote},1)">
    <ellipse cx="0" cy="${f(.01 * u)}" rx="${f(.22 * u)}" ry="${f(.16 * u)}" fill="#2a1e2c" opacity=".7" filter="url(#${pid}fb)"/>
    ${o.pleure ? larme(-.02 * u, L * 1.3, '#bcd4ff', .02 * u) + larme(.05 * u, L * .8, '#bcd4ff', .014 * u) : larme(-.03 * u, L, '#050306', .016 * u) + larme(.06 * u, L * .55, '#4a0610', .01 * u)}
    <g transform="scale(1,${f(bat)})"><path d="${orb}" fill="#000"/>
      <circle cx="${f(px)}" cy="${f(py)}" r="${f(.036 * u * (1 + E.scr * .5))}" fill="#fff" opacity=".3" filter="url(#${pid}fb2)"/>
      <circle cx="${f(px)}" cy="${f(py)}" r="${f(.014 * u * (1 + E.scr * .5))}" fill="#fff"/></g>${sourcil}</g>`;
}


// sang sur le visage (o.sang 0..1) : entaille au front, larmes de sang épaisses, bouche qui déborde, gouttes qui tombent du menton
function sangVisage(pid, u, t, force) {
  const r = C.rng(303), F = force;
  const coulee = (x0, y0, L, w, seed) => {
    const rr = C.rng(seed), pts = []; let x = x0, y = y0; const n = 10;
    for (let i = 0; i <= n; i++) { pts.push([x, y]); y += L / n; x += (rr() - .5) * .025 * u; }
    const g = pts.map(([px, py], i) => [px - w * (1 - i / n * .6) / 2, py]), d = pts.map(([px, py], i) => [px + w * (1 - i / n * .6) / 2, py]).reverse();
    const fin = pts[n];
    return `<path d="M${g.concat(d).map(p => `${f(p[0])},${f(p[1])}`).join('L')}Z" fill="url(#${pid}sg)"/><circle cx="${f(fin[0])}" cy="${f(fin[1])}" r="${f(w * .55)}" fill="#7a0010"/>
      <path d="M${pts.slice(1, n - 1).map(p => `${f(p[0] - w * .15)},${f(p[1])}`).join('L')}" stroke="#ff8a90" stroke-opacity=".45" stroke-width="${f(w * .18)}" fill="none"/>`;
  };
  const grow = k => .55 + .45 * ((t * .35 + k) % 1);
  let s = '';
  // entaille au front
  s += `<path d="M${f(-.32 * u)},${f(.16 * u)} l${f(.06 * u)},${f(-.03 * u)} l${f(.05 * u)},${f(.04 * u)} l${f(.07 * u)},${f(-.04 * u)} l${f(.06 * u)},${f(.03 * u)} l${f(.05 * u)},${f(-.02 * u)}" stroke="#2a0004" stroke-width="${f(u * .03 * F)}" fill="none" stroke-linecap="round"/>`;
  for (const [x, L, k] of [[-.28, .5, .1], [-.18, .35, .4], [-.1, .62, .7]]) s += coulee(x * u, .17 * u, L * u * grow(k) * F, .035 * u, 40 + k * 10);
  // larmes de sang (épaisses)
  for (const cote of [-1, 1]) for (const [dx, L, k] of [[-.03, .85, .2], [.04, .6, .55]]) s += coulee(cote * (.21 + dx) * u, .5 * u, L * u * grow(k + cote) * F, .045 * u, 60 + k * 10 + cote);
  // bouche qui déborde sur le menton
  for (const [x, L, k] of [[-.12, .55, .3], [.02, .75, .8], [.15, .45, .05]]) s += coulee(x * u, .88 * u, L * u * grow(k) * F, .05 * u, 80 + k * 10);
  // éclaboussures
  for (let i = 0; i < 14; i++) s += `<circle cx="${f((r() - .5) * .9 * u)}" cy="${f((.1 + r() * 1.0) * u)}" r="${f((.006 + r() * .018) * u * F)}" fill="#6a0010" opacity="${f(.6 + r() * .4)}"/>`;
  // gouttes qui tombent du menton
  for (let i = 0; i < 3; i++) { const k = (t * (.9 + i * .2) + i * .37) % 1, x = (-.08 + i * .09) * u; s += `<ellipse cx="${f(x)}" cy="${f((1.35 + k * 1.2) * u)}" rx="${f(.018 * u)}" ry="${f(.03 * u)}" fill="#8a0014" opacity="${f(F * (1 - k))}"/>`; }
  return s;
}

function tete(pid, u, t, o, E) {
  const sourire = o.sourire ?? 1, open = E.open, d = C.teteMonstre(u, { open: open * .8, menton: .08, larg: .96, creux: .06 });
  const P = C.peau(pid, d, u, PEAU, o);
  let bouche = '', bdefs = '';
  if (o.pleure && !E.scr) {
    const ouv = .05 * u + open * .12 * u;
    bouche = `<path d="M${f(-.16 * u)},${f(.86 * u)} Q0,${f(.76 * u - ouv * .3)} ${f(.16 * u)},${f(.86 * u)} Q0,${f(.8 * u + ouv)} ${f(-.16 * u)},${f(.86 * u)}Z" fill="#1a0408" stroke="#3a1420" stroke-width="${f(u * .01)}"/>`;
  } else {
    const B = C.bouche(pid, 0, .8 * u, u, t, { open: Math.max(open, .05), demiLargeur: .2 + .3 * sourire, leve: .05 + .2 * sourire, dents: Math.round(10 + 14 * sourire), longDent: .07, bave: 'rgba(120,10,20,.7)', goutteCol: '#4a0408', filets: 2, gouttes: 2, graine: 33 });
    bouche = B.svg; bdefs = B.defs;
    // fentes du sourire jusqu'aux oreilles (cicatrices)
    if (sourire > .5) bouche += `<path d="M${f(-.47 * u)},${f(.64 * u)} q${f(.05 * u)},${f(.03 * u)} ${f(.1 * u)},${f(.02 * u)} M${f(.47 * u)},${f(.64 * u)} q${f(-.05 * u)},${f(.03 * u)} ${f(-.1 * u)},${f(.02 * u)}" stroke="#4a0610" stroke-width="${f(u * .012)}" fill="none"/>`;
  }
  const r = C.rng(19); let fissures = '';
  for (let i = 0; i < 6; i++) { const x = (r() - .5) * .7 * u, y = (.35 + r() * .5) * u; fissures += `<path d="M${f(x)},${f(y)} l${f((r() - .5) * .07 * u)},${f(.05 * u)} l${f((r() - .5) * .05 * u)},${f(.04 * u)}" stroke="#3a3c4a" stroke-width="${f(u * .005)}" fill="none" opacity=".5"/>`; }
  const sang = `<path d="M${f(.28 * u)},${f(.05 * u)} q${f(.02 * u)},${f(.25 * u)} ${f(-.03 * u)},${f(.45 * u)} q${f(.02 * u)},${f(.06 * u)} ${f(.04 * u)},0 q${f(.03 * u)},${f(-.2 * u)} ${f(.02 * u)},${f(-.45 * u)}Z" fill="#5a0610" opacity=".75"/>`;
  return {
    defs: P.defs + bdefs + C.defsYeux(pid, u) + C.lineaire(`${pid}om`, [[0, '#000', 0], [.5, '#000', 0], [1, '#000', .6]], 0, 0, 1, .15) + C.lineaire(`${pid}hf`, [[0, '#1a1a22'], [1, '#050507']]) + C.lineaire(`${pid}sg`, [[0, '#4a0008'], [.5, '#a0001a'], [1, '#c8102a']], 0, 0, 1, 0),
    svg: `${P.fond}<g clip-path="url(#${pid}tc)">${fissures}${sang}</g>${P.creux}
      <g clip-path="url(#${pid}tc)">${C.nez(u, .63, '#1a1c26')}${oeil(pid, -.21 * u, .44 * u, -1, u, t, o, E)}${oeil(pid, .21 * u, .44 * u, 1, u, t, o, E)}${bouche}<rect x="${f(-.6 * u)}" y="${f(-.2 * u)}" width="${f(1.2 * u)}" height="${f(2 * u)}" fill="url(#${pid}om)"/></g>${P.rim}${o.sang ? sangVisage(pid, u, t, o.sang) : ''}`,
  };
}

// uniforme marin : corps bleu nuit, grand col marin à rayures blanches, foulard rouge
function uniforme(pid, u, epY, bas, ep) {
  const corps = `M${f(-ep)},${f(epY + .1 * u)} C${f(-ep * 1.08)},${f(epY + .5 * u)} ${f(-ep * 1.02)},${f(bas - .3 * u)} ${f(-ep * 1.05)},${f(bas)} L${f(ep * 1.05)},${f(bas)} C${f(ep * 1.02)},${f(bas - .3 * u)} ${f(ep * 1.08)},${f(epY + .5 * u)} ${f(ep)},${f(epY + .1 * u)} Q${f(ep * .5)},${f(epY - .08 * u)} ${f(.2 * u)},${f(epY - .02 * u)} L${f(-.2 * u)},${f(epY - .02 * u)} Q${f(-ep * .5)},${f(epY - .08 * u)} ${f(-ep)},${f(epY + .1 * u)}Z`;
  const col = s => `M${f(s * .2 * u)},${f(epY - .02 * u)} L${f(s * ep * 1.02)},${f(epY + .12 * u)} L${f(s * ep * .98)},${f(epY + .5 * u)} L${f(s * .05 * u)},${f(epY + .62 * u)}Z`;
  const raie = (s, k) => `M${f(s * (.2 + k * .05) * u)},${f(epY + (.02 + k * .04) * u)} L${f(s * (ep / u * .98 - k * .05) * u)},${f(epY + (.15 + k * .03) * u)} L${f(s * (ep / u * .95 - k * .05) * u)},${f(epY + (.47 - k * .04) * u)} L${f(s * (.08 + k * .04) * u)},${f(epY + (.57 - k * .05) * u)}`;
  const foulard = `<path d="M${f(-.08 * u)},${f(epY + .5 * u)} L${f(.08 * u)},${f(epY + .5 * u)} L${f(.24 * u)},${f(epY + .62 * u)} L${f(.1 * u)},${f(epY + .7 * u)} L${f(.14 * u)},${f(epY + 1.05 * u)} L${f(.02 * u)},${f(epY + .95 * u)} L${f(-.1 * u)},${f(epY + 1.08 * u)} L${f(-.08 * u)},${f(epY + .7 * u)} L${f(-.24 * u)},${f(epY + .62 * u)}Z" fill="url(#${pid}rf)" stroke="#3a0408" stroke-width="${f(u * .01)}"/>
    <ellipse cx="0" cy="${f(epY + .58 * u)}" rx="${f(.09 * u)}" ry="${f(.07 * u)}" fill="#8a0a14" stroke="#3a0408" stroke-width="${f(u * .01)}"/>`;
  // taches de sang, déchirures
  const r = C.rng(88); let sale = '';
  for (let i = 0; i < 5; i++) sale += `<ellipse cx="${f((r() - .5) * ep * 1.6)}" cy="${f(epY + (.7 + r() * .8) * u)}" rx="${f((.04 + r() * .08) * u)}" ry="${f((.03 + r() * .06) * u)}" fill="#3a0410" opacity="${f(.4 + r() * .4)}"/>`;
  return {
    defs: C.lineaire(`${pid}uf`, [[0, '#1c2238'], [1, '#080a12']]) + C.lineaire(`${pid}ufs`, [[0, '#000', .7], [.3, '#000', 0], [.7, '#000', 0], [1, '#000', .7]], 0, 0, 1, 0) + C.lineaire(`${pid}rf`, [[0, '#d01a28'], [1, '#6a0610']]) + `<clipPath id="${pid}uc"><path d="${corps}"/></clipPath>`,
    svg: `<path d="${corps}" fill="url(#${pid}uf)" stroke="#020204" stroke-width="${f(u * .012)}"/><g clip-path="url(#${pid}uc)">${sale}<rect x="${f(-ep * 1.2)}" y="${f(epY - .2 * u)}" width="${f(ep * 2.4)}" height="${f(bas - epY + .4 * u)}" fill="url(#${pid}ufs)"/></g>
      ${[-1, 1].map(s => `<path d="${col(s)}" fill="#141a30" stroke="#020204" stroke-width="${f(u * .01)}"/><path d="${raie(s, 1)}" stroke="#dfe4f0" stroke-width="${f(u * .018)}" fill="none"/><path d="${raie(s, 2)}" stroke="#dfe4f0" stroke-width="${f(u * .012)}" fill="none"/>`).join('')}${foulard}`,
  };
}

// faux : long manche en bois, lame courbe d'acier tachée de sang ; (x,y) = main ; ang en degrés (0 = manche vertical, lame en haut)
function faux(pid, x, y, u, ang) {
  const L = 3.2 * u;
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})">
    <defs>${C.lineaire(`${pid}lm`, [[0, '#f4f6fa'], [.45, '#9aa2b2'], [1, '#2a2e38']], 0, 0, 0, 1)}${C.lineaire(`${pid}mb`, [[0, '#2a1a10'], [.5, '#5a3a22'], [1, '#1a0e08']], 0, 0, 1, 0)}</defs>
    <rect x="${f(-.05 * u)}" y="${f(-L * .75)}" width="${f(.1 * u)}" height="${f(L)}" rx="${f(.04 * u)}" fill="url(#${pid}mb)" stroke="#0a0604" stroke-width="${f(u * .01)}"/>
    <path d="M${f(.02 * u)},${f(-L * .72)} C${f(-.6 * u)},${f(-L * .9)} ${f(-1.4 * u)},${f(-L * .82)} ${f(-1.9 * u)},${f(-L * .55)} C${f(-1.3 * u)},${f(-L * .7)} ${f(-.6 * u)},${f(-L * .72)} ${f(.02 * u)},${f(-L * .62)}Z" fill="url(#${pid}lm)" stroke="#14161c" stroke-width="${f(u * .012)}"/>
    <path d="M${f(-1.88 * u)},${f(-L * .555)} C${f(-1.3 * u)},${f(-L * .69)} ${f(-.6 * u)},${f(-L * .71)} ${f(0)},${f(-L * .63)}" stroke="#fff" stroke-opacity=".8" stroke-width="${f(u * .012)}" fill="none"/>
    <path d="M${f(-.9 * u)},${f(-L * .7)} q${f(.05 * u)},${f(.08 * u)} ${f(.02 * u)},${f(.2 * u)} q${f(.03 * u)},${f(.02 * u)} ${f(.04 * u)},${f(-.03 * u)}Z M${f(-1.4 * u)},${f(-L * .64)} q${f(.02 * u)},${f(.05 * u)} 0,${f(.12 * u)}" fill="#6a0610" stroke="#6a0610" stroke-width="${f(u * .015)}"/>
    <rect x="${f(-.08 * u)}" y="${f(-L * .74)}" width="${f(.16 * u)}" height="${f(.16 * u)}" fill="#3a3e48" stroke="#0a0a0c" stroke-width="${f(u * .01)}"/></g>`;
}

function tekeTeke(x, y, echelle = 1, t = 0, o = {}) {
  const pid = 'tk' + (o.id ?? 0) + '_', u = 170 * echelle, E = C.etat(t, o, 23), vue = o.vue || 'buste';
  const H = tete(pid, u, t, o, E);
  const sauts = C.saccade(t, 55, o.tremble ? o.tremble * 1.2 : 0);
  if (vue === 'rampe' || vue === 'skate') return rampe(pid, x, y, u, t, o, E, H, vue === 'skate');
  const epY = -1.35 * u, cou0 = epY + .05 * u, cou1 = epY - .38 * u, teteY = cou1 - 1.1 * u;
  const U = uniforme(pid, u, epY, .25 * u, .6 * u);
  const cheveuxA = C.meches(mechesArriere(), u, t, NOIR, { reflet: '#5a6280', refletOp: .3, amp: .02 });
  const cheveuxF = C.meches(mechesCotes(), u, t, NOIR, { reflet: '#6a7290', refletOp: .3, trait: '#000' });
  const cou = `<path d="M${f(-.14 * u)},${f(cou1 + .1 * u)} C${f(-.12 * u)},${f(cou1 + .25 * u)} ${f(-.15 * u)},${f(cou0 - .05 * u)} ${f(-.24 * u)},${f(cou0 + .04 * u)} L${f(.24 * u)},${f(cou0 + .04 * u)} C${f(.15 * u)},${f(cou0 - .05 * u)} ${f(.12 * u)},${f(cou1 + .25 * u)} ${f(.14 * u)},${f(cou1 + .1 * u)}Z" fill="url(#${pid}cg)"/><ellipse cx="0" cy="${f(cou1 + .16 * u)}" rx="${f(.2 * u)}" ry="${f(.1 * u)}" fill="#000" opacity=".6" filter="url(#${pid}fb)"/>`;
  let bras = '', mains = '', fx = '';
  const pc = PEAU.moyen, manche = '#10141f';
  if (o.mains === 'griffes') for (const s of [-1, 1]) {
    const hx = s * .74 * u, hy = cou1 + .5 * u + Math.sin(t * 1.3 + s) * .03 * u;
    bras += `<path d="${C.effile([s * .48 * u, epY + .2 * u], [s * 1.0 * u, epY + .75 * u], [s * 1.02 * u, hy + .55 * u], [hx, hy + .1 * u], .2 * u, .1 * u, 14, 1)}" fill="${manche}" stroke="#020204" stroke-width="${f(u * .01)}"/>`;
    mains += C.main(pid, hx, hy, u, -s * 36, { peau: pc, t, pli: .8 + .15 * Math.sin(t * 2 + s), cote: s, inverse: s > 0 });
  }
  if (o.mains === 'visage') for (const s of [-1, 1]) {
    const hx = s * .3 * u, hy = teteY + .95 * u;
    bras += `<path d="${C.effile([s * .48 * u, epY + .2 * u], [s * .8 * u, epY + .6 * u], [s * .6 * u, hy + .6 * u], [hx, hy + .15 * u], .2 * u, .1 * u, 14, 1)}" fill="${manche}" stroke="#020204" stroke-width="${f(u * .01)}"/>`;
    mains += C.main(pid, hx, hy, u, s * 12, { peau: pc, t, pli: .2, cote: s });
  }
  if (o.faux != null && o.faux !== false) { const hx = .7 * u, hy = epY - .2 * u, lev = o.faux === true ? 0 : o.faux;
    bras += `<path d="${C.effile([.48 * u, epY + .2 * u], [.9 * u, epY + .1 * u], [.85 * u, hy + .3 * u], [hx, hy + .05 * u], .2 * u, .11 * u, 14, 1)}" fill="${manche}" stroke="#020204" stroke-width="${f(u * .01)}"/>`;
    fx = faux(pid, hx, hy, u, 14 - lev * 40); mains += C.main(pid, hx, hy + .05 * u, u, -20, { peau: pc, t, pli: 1, cote: 1 }); }
  const teteG = `<g transform="translate(${f(sauts[0] * 4)},${f(teteY)}) rotate(${f(E.rot)} 0 ${f(1.2 * u)})">${H.svg}${frange(u, pid)}${cheveuxF}</g>`;
  return `<g transform="${C.transfo(x, y, E, teteY + .7 * u)}"><defs>${H.defs}${U.defs}${C.defsMain(pid)}${C.fondu(pid, epY + .9 * u, .2 * u)}${C.lineaire(`${pid}cg`, [[0, '#6a6e7c'], [.5, '#a6abba'], [1, '#4a4e5a']], 0, 0, 1, 0)}</defs>
    <g transform="translate(${f(sauts[0] * 4)},${f(teteY)}) rotate(${f(E.rot * .5)} 0 ${f(1.2 * u)})"><path d="${C.lisse([[-.55 * u, .3 * u], [-.45 * u, -.06 * u], [0, -.12 * u], [.45 * u, -.06 * u], [.55 * u, .3 * u], [.7 * u, 1.4 * u], [.8 * u, 2.4 * u], [-.8 * u, 2.4 * u], [-.7 * u, 1.4 * u]])}" fill="#060608"/>${cheveuxA}</g>
    ${fx}<g mask="url(#${pid}fd)">${U.svg}${bras}${cou}</g>${teteG}${mains}</g>`;
}

// vue rampante de face : buste relevé sur les coudes, tête haute qui tressaute, épaules qui roulent à chaque appui,
// cheveux qui pendent jusqu'au sol, corps qui se perd dans l'ombre derrière, traînée de sang
function rampe(pid, x, y, u, t, o, E, H, skate) {
  const cad = o.cadence ?? 2.2, ph = t * Math.PI * 2 * cad, sac = C.saccade(t, 77, .9 * (cad > 0 ? 1 : .3));
  const sw = Math.sin(ph) * .07 * u * (cad > 0 ? 1 : 0), bob = Math.abs(Math.cos(ph)) * .06 * u * (cad > 0 ? 1 : 0);
  const epY = -1.3 * u + bob, teteY = epY - 1.08 * u + sac[1] * .03 * u;
  let s = '';
  // traînée de sang + ombre
  if (!skate) s += `<ellipse cx="0" cy="${f(-.12 * u)}" rx="${f(1.0 * u)}" ry="${f(.16 * u)}" fill="#3a020a" opacity=".8"/><path d="M${f(-.35 * u)},${f(-.2 * u)} C${f(-.4 * u)},${f(-.4 * u)} ${f(-.2 * u)},${f(-.55 * u)} 0,${f(-.6 * u)} C${f(.2 * u)},${f(-.55 * u)} ${f(.4 * u)},${f(-.4 * u)} ${f(.35 * u)},${f(-.2 * u)}Z" fill="#2a0206" opacity=".7"/>`;
  const planche = skate ? `<g><rect x="${f(-1.0 * u)}" y="${f(-.1 * u)}" width="${f(2.0 * u)}" height="${f(.16 * u)}" rx="${f(.08 * u)}" fill="#c8402a" stroke="#1a0a06" stroke-width="${f(u * .015)}"/><rect x="${f(-.95 * u)}" y="${f(-.12 * u)}" width="${f(1.9 * u)}" height="${f(.05 * u)}" rx="${f(.03 * u)}" fill="#1a1a1a"/>
    ${[-.65, .65].map(k => `<rect x="${f(k * u - .12 * u)}" y="${f(.04 * u)}" width="${f(.24 * u)}" height="${f(.06 * u)}" fill="#9aa0aa"/><circle cx="${f(k * u - .12 * u)}" cy="${f(.14 * u)}" r="${f(.09 * u)}" fill="#f0e8c0" stroke="#3a3420" stroke-width="${f(u * .012)}"/><circle cx="${f(k * u + .12 * u)}" cy="${f(.14 * u)}" r="${f(.09 * u)}" fill="#f0e8c0" stroke="#3a3420" stroke-width="${f(u * .012)}"/>`).join('')}</g>` : '';
  // buste relevé (uniforme) qui se fond dans le noir vers le sol
  const U = uniforme(pid, u, epY, -.05 * u, .6 * u);
  const buste = `<g transform="translate(${f(sw * .6)},0) rotate(${f(Math.sin(ph) * 3 * (cad > 0 ? 1 : 0))} 0 ${f(-.1 * u)})">${U.svg}<rect x="${f(-.8 * u)}" y="${f(epY + .5 * u)}" width="${f(1.6 * u)}" height="${f(-epY)}" fill="url(#${pid}rbf)"/></g>`;
  const cou = `<path d="M${f(-.13 * u + sw)},${f(epY - .3 * u)} L${f(.13 * u + sw)},${f(epY - .3 * u)} L${f(.2 * u + sw * .6)},${f(epY + .05 * u)} L${f(-.2 * u + sw * .6)},${f(epY + .05 * u)}Z" fill="#6a6e7c"/>`;
  // cheveux qui pendent jusqu'au sol, derrière et devant les épaules
  const hautT = -teteY / u - .05;
  const cheveux = C.meches(mechesArriere(1).map(m => ({ ...m, e: [m.e[0] * 1.35, Math.min(m.e[1], hautT)], c2: [m.c2[0] * 1.2, Math.min(m.c2[1], hautT - .3)] })), u, t, NOIR, { reflet: '#5a6280', refletOp: .25, amp: .03 });
  const devant = C.meches(mechesCotes().map(m => ({ ...m, e: [m.e[0] * 1.1, Math.min(m.e[1] + .5, hautT)] })), u, t, NOIR, { trait: '#000', reflet: '#6a7290', refletOp: .25 });
  // bras : épaule → coude planté au sol → avant-bras vers la caméra, main qui griffe le béton
  let bras = '';
  for (const sd of [-1, 1]) {
    const c = Math.sin(ph + (sd > 0 ? 0 : Math.PI)), lift = (skate ? .5 + .4 * Math.sin(t * 9 + sd) : cad > 0 ? Math.max(0, c) : 0) * .32 * u;
    const sx = sd * .52 * u + sw, sy = epY + .12 * u, ex = sd * 1.0 * u + sw * .3, ey = -.1 * u - lift, hx = sd * (.62 * u) + sw * .2, hy = .22 * u - lift * .6;
    bras += `<path d="${C.effile([sx, sy], [sd * .85 * u, sy + .3 * u], [ex + sd * .05 * u, ey - .45 * u], [ex, ey], .24 * u, .18 * u, 10, 0)}" fill="url(#${pid}mch)" stroke="#020204" stroke-width="${f(u * .012)}"/>`;
    bras += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(.1 * u)}" fill="#141a2a" stroke="#020204" stroke-width="${f(u * .01)}"/>`;
    bras += `<path d="${C.effile([ex, ey], [ex - sd * .08 * u, ey + .08 * u], [hx + sd * .12 * u, hy - .08 * u], [hx, hy], .17 * u, .12 * u, 10, 0)}" fill="${PEAU.moyen}" stroke="#2a2d3a" stroke-width="${f(u * .012)}"/>`;
    bras += `<path d="M${f(ex - sd * .02 * u)},${f(ey + .06 * u)} Q${f((ex + hx) / 2)},${f((ey + hy) / 2 + .02 * u)} ${f(hx + sd * .04 * u)},${f(hy - .06 * u)}" stroke="#4a4e5e" stroke-width="${f(u * .008)}" fill="none" opacity=".7"/>`;
    bras += C.main(pid, hx, hy, u * .8, sd * 160, { peau: PEAU.moyen, t, pli: lift > .05 * u ? .35 : .95, cote: -sd });
    if (!skate && lift < .03 * u) bras += `<ellipse cx="${f(ex)}" cy="${f(ey + .07 * u)}" rx="${f(.22 * u)}" ry="${f(.045 * u)}" fill="#000" opacity=".55"/>`;
  }
  const tt = `<g transform="translate(${f(sw + sac[0] * .03 * u)},${f(teteY)}) rotate(${f(E.rot + 6 * Math.sin(t * .6) + sac[2] * 10)} 0 ${f(1.1 * u)})">${H.svg}${frange(u, pid)}</g>`;
  return `<g transform="${C.transfo(x, y, E, epY - .5 * u)}"><defs>${H.defs}${U.defs}${C.defsMain(pid)}${C.lineaire(`${pid}rbf`, [[0, '#000', 0], [1, '#000', .85]])}${C.lineaire(`${pid}mch`, [[0, '#0c101a'], [.5, '#1c2438'], [1, '#0a0d16']], 0, 0, 1, 0)}</defs>
    <ellipse cx="0" cy="${f(.06 * u)}" rx="${f(1.45 * u)}" ry="${f(.14 * u)}" fill="#000" opacity=".6"/>
    ${s}<g transform="translate(${f(sw)},${f(teteY)})">${cheveux}</g>${planche}${buste}${cou}${tt}<g transform="translate(${f(sw)},${f(teteY)})">${devant}</g>${bras}</g>`;
}

module.exports = { tekeTeke, faux };
