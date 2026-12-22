// =====================================================================
//  KUCHISAKÉ-ONNA (Japon) — « la femme à la bouche fendue »
//  kuchisake(x, y, echelle, t, options) → string SVG
//   vue 'buste' : ancrage = bas du buste ; 'pied' / 'course' : ancrage = sol entre les pieds
//   options : id, vue, masque (1 = porté, 0 = retiré ; entre les deux il glisse vers le bas),
//             ciseaux (bool), leve (0..1 : ciseaux levés), regard, penche, tremble, screamer, colere (0..1),
//             confuse (0..1 : sourcils de travers), perruque (bool : porte la crête de Zeyro)
//  Très belle au premier regard (peau de porcelaine, frange droite, longs cheveux noirs, trench beige,
//  masque chirurgical) ; sous le masque : sourire tranché d'une oreille à l'autre, points de suture, sang.
// =====================================================================
'use strict';
const C = require('./communs');
const { f, clamp, lerp } = C;

const PEAU = { clair: '#f6ebe4', moyen: '#d9c2b8', sombre: '#5a4048', rim: '#ff6ab8' };
const NOIR = i => ['#08070c', '#0e0c12', '#05040a', '#12101a'][i % 4];

// fente : lignes de coupe des coins de la bouche jusqu'aux oreilles + points de suture
function fente(pid, u, cy, k) {
  if (k <= 0) return '';
  let s = '';
  for (const sd of [-1, 1]) {
    const x0 = sd * .3 * u, y0 = cy - .07 * u, x1 = sd * .5 * u, y1 = cy - .3 * u, cx = sd * .44 * u, cyy = cy - .1 * u;
    const d = `M${f(x0)},${f(y0)} Q${f(cx)},${f(cyy)} ${f(x1)},${f(y1)}`;
    s += `<path d="${d}" stroke="#5a0408" stroke-width="${f(u * .05)}" fill="none" stroke-linecap="round" opacity="${f(.6 * k)}" filter="url(#${pid}sg)"/>`;
    s += `<path d="${d}" stroke="#1a0004" stroke-width="${f(u * .02)}" fill="none" stroke-linecap="round" opacity="${f(k)}"/>`;
    for (let i = 1; i < 6; i++) { const q = i / 6, px = (1 - q) ** 2 * x0 + 2 * (1 - q) * q * cx + q * q * x1, py = (1 - q) ** 2 * y0 + 2 * (1 - q) * q * cyy + q * q * y1;
      s += `<path d="M${f(px - sd * .02 * u)},${f(py - .035 * u)} L${f(px + sd * .02 * u)},${f(py + .035 * u)}" stroke="#2a1416" stroke-width="${f(u * .008)}" opacity="${f(k)}"/>`; }
    // coulée de sang depuis la plaie
    s += `<path d="${C.effile([sd * .4 * u, cy - .16 * u], [sd * .41 * u, cy], [sd * .4 * u, cy + .12 * u], [sd * .41 * u, cy + .22 * u], u * .025, u * .008, 10, 1)}" fill="#7a0a10" opacity="${f(.85 * k)}"/>`;
  }
  return s;
}

function tete(pid, u, t, o, E) {
  const masque = clamp(o.masque ?? 1, 0, 1), colere = o.colere ?? 0, nu = 1 - masque;
  const open = Math.max(E.open, nu * (o.ouvre ?? .35)), d = C.teteMonstre(u, { open: open * .5, menton: .04, larg: .9, creux: .02 });
  const P = C.peau(pid, d, u, PEAU, { creux: .25 });
  const conf = o.confuse || 0;
  const iris = colere > .5 ? '#c81818' : '#3a1a1a', iris2 = colere > .5 ? '#3a0000' : '#100404';
  const ouv = .75 + E.scr * .45 + colere * .15;
  const yeux = [-1, 1].map(cote => C.oeilB(pid, cote * .21 * u, .43 * u, cote, u, t, { regard: o.regard, iris, iris2, ouverture: ouv, taille: .2, cerne: .3,
    sourcil: .35 + (cote > 0 ? conf * 1.4 : -conf * .3) + colere * 1.2, sourcilCol: '#0a0608', sclere: [[0, '#fbf6f2'], [.7, '#e0d4d0'], [1, '#8a7078']], graine: cote > 0 ? 21 : 22 })).join('');
  // bouche (sous le masque) : lèvres rouges + sourire géant
  const B = C.bouche(pid, 0, .82 * u, u, t, { open, demiLargeur: .3 + nu * .04, leve: .14, dents: 16, longDent: .07, bave: 'rgba(160,10,20,.6)', goutteCol: '#8a0a14', filets: 2, gouttes: 2, graine: 41 });
  const levres = `<path d="M${f(-.3 * u)},${f(.8 * u - .14 * u)} Q0,${f(.86 * u)} ${f(.3 * u)},${f(.8 * u - .14 * u)}" stroke="#b0101e" stroke-width="${f(u * .035)}" fill="none" stroke-linecap="round" opacity=".9"/>`;
  // masque chirurgical blanc qui glisse vers le bas
  const my = masque < 1 ? (1 - masque) * .9 * u : 0, mop = masque > 0 ? clamp(masque * 1.6, 0, 1) : 0;
  const mq = `M${f(-.47 * u)},${f(.56 * u)} Q0,${f(.5 * u)} ${f(.47 * u)},${f(.56 * u)} L${f(.44 * u)},${f(1.02 * u)} Q0,${f(1.24 * u)} ${f(-.44 * u)},${f(1.02 * u)}Z`;
  const masqueSvg = mop > 0 ? `<g transform="translate(0,${f(my)})" opacity="${f(mop)}">
    <path d="M${f(-.47 * u)},${f(.6 * u)} L${f(-.56 * u)},${f(.5 * u)} M${f(.47 * u)},${f(.6 * u)} L${f(.56 * u)},${f(.5 * u)} M${f(-.44 * u)},${f(.98 * u)} L${f(-.55 * u)},${f(.66 * u)} M${f(.44 * u)},${f(.98 * u)} L${f(.55 * u)},${f(.66 * u)}" stroke="#e8e8ec" stroke-width="${f(u * .016)}" fill="none"/>
    <path d="${mq}" fill="url(#${pid}mq)" stroke="#9a9aa6" stroke-width="${f(u * .008)}"/>
    ${[.7, .82, .94].map(y => `<path d="M${f(-.44 * u)},${f(y * u)} Q0,${f((y + .07) * u)} ${f(.44 * u)},${f(y * u)}" stroke="#b8b8c4" stroke-width="${f(u * .008)}" fill="none"/>`).join('')}
    <ellipse cx="${f(.36 * u)}" cy="${f(.86 * u)}" rx="${f(.05 * u)}" ry="${f(.07 * u)}" fill="#8a0a14" opacity=".55" filter="url(#${pid}sg)"/><ellipse cx="${f(-.37 * u)}" cy="${f(.84 * u)}" rx="${f(.035 * u)}" ry="${f(.05 * u)}" fill="#8a0a14" opacity=".45" filter="url(#${pid}sg)"/>
    <path d="M${f(-.04 * u)},${f(.56 * u)} Q0,${f(.5 * u)} ${f(.04 * u)},${f(.56 * u)}" stroke="#c0c0c8" stroke-width="${f(u * .01)}" fill="none"/></g>` : '';
  const ombreFr = `<ellipse cx="0" cy="${f(.3 * u)}" rx="${f(.5 * u)}" ry="${f(.1 * u)}" fill="#000" opacity=".35" filter="url(#${pid}sg)"/>`;
  const fard = `<ellipse cx="${f(-.3 * u)}" cy="${f(.62 * u)}" rx="${f(.08 * u)}" ry="${f(.04 * u)}" fill="#ff8aa0" opacity=".35" filter="url(#${pid}sg)"/><ellipse cx="${f(.3 * u)}" cy="${f(.62 * u)}" rx="${f(.08 * u)}" ry="${f(.04 * u)}" fill="#ff8aa0" opacity=".35" filter="url(#${pid}sg)"/>`;
  return {
    defs: P.defs + B.defs + C.defsYeux(pid, u) + C.flou(`${pid}sg`, u * .025) + C.lineaire(`${pid}mq`, [[0, '#ffffff'], [.6, '#eceef2'], [1, '#b8bac4']]),
    svg: `${P.fond}${P.creux}<g clip-path="url(#${pid}tc)">${ombreFr}${fard}${C.nez(u, .63, '#5a3a3a')}${yeux}${nu > .02 ? `<g opacity="${f(clamp(nu * 2, 0, 1))}">${B.svg}${fente(pid, u, .82 * u, nu)}</g>` : levres}</g>${P.rim}${masqueSvg}`,
  };
}

// cheveux : masse arrière très longue + frange droite (hime) + deux rideaux devant les épaules
function cheveuxArriere(u, L, vent) {
  const v = vent * u;
  return `<path d="${C.lisse([[-.5 * u, .35 * u], [-.48 * u, -.02 * u], [0, -.1 * u], [.48 * u, -.02 * u], [.5 * u, .35 * u], [.66 * u + v * .3, L * .45], [.7 * u + v, L], [0 + v * .8, L * 1.03], [-.7 * u + v, L], [-.66 * u + v * .3, L * .45]])}" fill="#07060b"/>`;
}
function frange(u) {
  let d = `M${f(-.5 * u)},${f(.36 * u)} C${f(-.52 * u)},${f(.02 * u)} ${f(-.3 * u)},${f(-.1 * u)} 0,${f(-.11 * u)} C${f(.3 * u)},${f(-.1 * u)} ${f(.52 * u)},${f(.02 * u)} ${f(.5 * u)},${f(.36 * u)}`;
  for (let i = 12; i >= 0; i--) { const x = (-.44 + i * .88 / 12) * u, y = (.3 + (i % 2) * .025 + Math.abs(i - 6) * .002) * u; d += ` L${f(x)},${f(y)}`; }
  return `<path d="${d}Z" fill="url(#__hg)"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${f((-.36 + i * .09) * u)},${f(-.04 * u)} L${f((-.37 + i * .09) * u)},${f(.28 * u)}" stroke="#2a2836" stroke-width="${f(u * .006)}" opacity=".6"/>`).join('');
}
function rideaux(u, L, vent, t) {
  return [-1, 1].map(sd => { const sw = Math.sin(t * 1.3 + sd) * .03 * u + vent * u * .6;
    return `<path d="M${f(sd * .5 * u)},${f(.3 * u)} C${f(sd * .58 * u)},${f(.9 * u)} ${f(sd * .62 * u + sw)},${f(L * .6)} ${f(sd * .6 * u + sw)},${f(L * .78)} L${f(sd * .4 * u + sw)},${f(L * .8)} C${f(sd * .44 * u + sw * .5)},${f(L * .5)} ${f(sd * .46 * u)},${f(.9 * u)} ${f(sd * .43 * u)},${f(.4 * u)}Z" fill="#0a0910"/>`; }).join('');
}

// grands ciseaux de tailleur (repère : pivot au centre, lames vers -y)
function ciseaux(pid, L, ouv, ang) {
  const lame = sd => `<path d="M0,0 L${f(sd * L * .07)},${f(-L * .12)} L${f(sd * L * .02)},${f(-L)} L${f(-sd * L * .015)},${f(-L * .2)}Z" fill="url(#${pid}lm)" stroke="#3a3c44" stroke-width="${f(L * .008)}"/>`;
  const anneau = sd => `<ellipse cx="${f(sd * L * .09)}" cy="${f(L * .3)}" rx="${f(L * .085)}" ry="${f(L * .12)}" fill="none" stroke="#1a1a1e" stroke-width="${f(L * .045)}"/><path d="M0,0 L${f(sd * L * .06)},${f(L * .19)}" stroke="#1a1a1e" stroke-width="${f(L * .05)}"/>`;
  return `<g transform="rotate(${f(ang)})"><g transform="rotate(${f(-ouv)})">${lame(-1)}${anneau(1)}</g><g transform="rotate(${f(ouv)})">${lame(1)}${anneau(-1)}</g>
    <circle r="${f(L * .025)}" fill="#c8ccd4" stroke="#2a2a30" stroke-width="${f(L * .008)}"/><path d="M${f(L * .01)},${f(-L * .2)} L${f(L * .02)},${f(-L * .9)}" stroke="#fff" stroke-width="${f(L * .01)}" opacity=".7"/></g>`;
}

// trench-coat beige : col relevé, revers, ceinture nouée
function trench(pid, u, haut, bas, ep, evase = 1) {
  const corps = `M${f(-ep)},${f(haut + .1 * u)} C${f(-ep * 1.12)},${f(haut + .7 * u)} ${f(-ep * .9)},${f(lerp(haut, bas, .5))} ${f(-ep * evase)},${f(bas)} L${f(ep * evase)},${f(bas)} C${f(ep * .9)},${f(lerp(haut, bas, .5))} ${f(ep * 1.12)},${f(haut + .7 * u)} ${f(ep)},${f(haut + .1 * u)} Q${f(ep * .6)},${f(haut - .06 * u)} ${f(.2 * u)},${f(haut - .02 * u)} L0,${f(haut + .5 * u)} L${f(-.2 * u)},${f(haut - .02 * u)} Q${f(-ep * .6)},${f(haut - .06 * u)} ${f(-ep)},${f(haut + .1 * u)}Z`;
  const ceint = haut + 1.6 * u;
  let s = `<path d="${corps}" fill="url(#${pid}tr)"/><g clip-path="url(#${pid}tcc)">`;
  s += `<path d="M${f(-.2 * u)},${f(haut - .02 * u)} L${f(-.34 * u)},${f(haut + .55 * u)} L0,${f(haut + .5 * u)}Z" fill="#a08660"/><path d="M${f(.2 * u)},${f(haut - .02 * u)} L${f(.34 * u)},${f(haut + .55 * u)} L0,${f(haut + .5 * u)}Z" fill="#a08660"/>`;
  s += `<path d="M${f(-.2 * u)},${f(haut - .02 * u)} L0,${f(haut + .5 * u)} L${f(.2 * u)},${f(haut - .02 * u)}" fill="#1a1418"/>`;
  s += `<path d="M${f(.05 * u)},${f(haut + .5 * u)} L${f(.05 * u)},${f(bas)}" stroke="#7a6444" stroke-width="${f(u * .012)}"/>`;
  for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) s += `<circle cx="${f(sd * .17 * u + .05 * u)}" cy="${f(haut + (.7 + i * .38) * u)}" r="${f(u * .028)}" fill="#3a2a1a"/>`;
  if (bas > ceint) s += `<rect x="${f(-ep * 1.3)}" y="${f(ceint)}" width="${f(ep * 2.6)}" height="${f(u * .13)}" fill="#9a7e56"/><rect x="${f(-.08 * u)}" y="${f(ceint - .02 * u)}" width="${f(.16 * u)}" height="${f(.17 * u)}" fill="none" stroke="#3a2a1a" stroke-width="${f(u * .02)}"/><path d="M${f(.05 * u)},${f(ceint + .13 * u)} l${f(.06 * u)},${f(.5 * u)} M${f(.1 * u)},${f(ceint + .13 * u)} l${f(.14 * u)},${f(.42 * u)}" stroke="#9a7e56" stroke-width="${f(u * .08)}"/>`;
  s += `<rect x="${f(-ep * 1.4)}" y="${f(haut - .1 * u)}" width="${f(ep * 2.8)}" height="${f(bas - haut + .2 * u)}" fill="url(#${pid}ts)"/></g>`;
  return { defs: C.lineaire(`${pid}tr`, [[0, '#d2b98e'], [.5, '#bca078'], [1, '#8a7252']]) + C.lineaire(`${pid}ts`, [[0, '#000', .55], [.28, '#000', 0], [.72, '#000', 0], [1, '#000', .6]], 0, 0, 1, 0) + `<clipPath id="${pid}tcc"><path d="${corps}"/></clipPath>`, svg: s };
}

function kuchisake(x, y, echelle = 1, t = 0, o = {}) {
  const pid = 'ks' + (o.id ?? 0) + '_', u = 170 * echelle, E = C.etat(t, o, 31), vue = o.vue || 'buste';
  const pied = vue !== 'buste', course = vue === 'course', ph = t * 9;
  const vent = course ? -1.1 : (o.vent ?? 0) + Math.sin(t * .8) * .04;
  const epY = pied ? -6.0 * u + (course ? Math.abs(Math.sin(ph)) * -.15 * u : 0) : -1.35 * u;
  const cou0 = epY + .05 * u, cou1 = epY - .4 * u, teteY = cou1 - 1.12 * u;
  const H = tete(pid, u, t, o, E);
  const coat = trench(pid, u, epY, pied ? -2.4 * u : .2 * u, .66 * u, pied ? 1.25 : 1.05);
  const Lh = pied ? 4.2 * u : 2.6 * u;
  const cou = `<path d="M${f(-.13 * u)},${f(cou1 + .1 * u)} L${f(-.15 * u)},${f(cou0 + .05 * u)} L${f(.15 * u)},${f(cou0 + .05 * u)} L${f(.13 * u)},${f(cou1 + .1 * u)}Z" fill="url(#${pid}cg)"/>`;
  // jambes (vue pied / course) : bas noirs, escarpins rouges
  let jambes = '';
  if (pied) for (const sd of [-1, 1]) {
    const a = course ? Math.sin(ph + (sd > 0 ? 0 : Math.PI)) : 0, hip = [sd * .22 * u, -2.6 * u];
    const genou = [hip[0] + a * .9 * u, -1.35 * u + Math.max(0, a) * -.35 * u], pied0 = [genou[0] + (course ? -Math.max(0, -a) * 1.1 * u + a * .2 * u : sd * .04 * u), course ? -.05 * u - Math.max(0, a) * .5 * u : 0];
    jambes += `<path d="${C.effile(hip, genou, genou, pied0, .17 * u, .08 * u, 12, 1)}" fill="#141218"/><path d="M${f(pied0[0] - .06 * u)},${f(pied0[1])} l${f(.3 * u * (course ? 1 : sd * .3 + .8))},0 l${f(-.04 * u)},${f(-.08 * u)} l${f(-.22 * u)},${f(-.02 * u)}Z" fill="#b0101e" stroke="#2a0004" stroke-width="${f(u * .01)}"/><path d="M${f(pied0[0] - .04 * u)},${f(pied0[1])} l0,${f(.0 * u)} l${f(-.02 * u)},${f(-.12 * u)}" stroke="#2a0004" stroke-width="${f(u * .03)}"/>`;
  }
  // bras + mains ; main droite (écran) tient les ciseaux
  const leve = o.leve ?? 0, aB = course ? Math.sin(ph) * 30 : 0;
  let bras = '', devant = '';
  for (const sd of [-1, 1]) {
    const tient = sd > 0 && o.ciseaux !== false;
    if (!pied && !tient && !o.deuxMains) continue;
    const hx = sd * (pied ? .78 : .72) * u + (tient ? -leve * .25 * u : 0), hy = (pied ? epY + 2.6 * u : cou1 + 1.25 * u) - (tient ? leve * (pied ? 2.6 : 1.1) * u : 0) + (course ? Math.sin(ph + sd) * .3 * u : 0);
    bras += `<path d="${C.effile([sd * .55 * u, epY + .2 * u], [sd * .82 * u, epY + .8 * u], [hx + sd * .1 * u, hy + .4 * u], [hx, hy + .1 * u], .24 * u, .15 * u, 14, 1)}" fill="#b49a72" stroke="#5a4a32" stroke-width="${f(u * .01)}"/>`;
    const m = C.main(pid, hx, hy, u * (pied ? .85 : .62), -sd * (tient ? 10 : 25) + aB * sd, { peau: '#e8d4ca', bord: '#6a4a48', t, pli: tient ? .9 : .5, cote: sd, inverse: sd > 0 });
    if (tient) devant += `<g transform="translate(${f(hx)},${f(hy - .05 * u)})">${ciseaux(pid, 1.15 * u, 8 + 10 * Math.max(0, Math.sin(t * 4)) * (o.coupe ?? 0) + (o.coupe ? 14 * Math.max(0, Math.sin(t * 14)) : 0), -8 + leve * -10 + (course ? 70 : 0))}</g>` + m;
    else devant += m;
  }
  const perruque = o.perruque ? `<g transform="translate(0,${f(-.05 * u)})">${Array.from({ length: 9 }, (_, i) => { const a = -.9 + i * .225; return `<path d="M${f(a * .45 * u)},${f(.05 * u)} L${f(a * .62 * u + (C.hash(i, 3) - .5) * .1 * u)},${f(-.38 * u - Math.cos(a) * .12 * u)} L${f((a + .2) * .45 * u)},${f(.02 * u)}Z" fill="#141016" stroke="#000" stroke-width="${f(u * .01)}"/>`; }).join('')}</g>` : '';
  const rotC = course ? 14 : 0;
  const tt = `<g transform="translate(0,${f(teteY - E.resp * .012 * u)}) rotate(${f(E.rot + (o.penche ?? 0) * 0 + rotC * .3)} 0 ${f(1.2 * u)})">${H.svg}<g>${frange(u).replace('__hg', pid + 'hg')}</g>${perruque}</g>`;
  const arr = `<g transform="translate(0,${f(teteY)}) rotate(${f(E.rot * .5)} 0 ${f(1.2 * u)})">${cheveuxArriere(u, Lh, vent)}</g>`;
  const avant = `<g transform="translate(0,${f(teteY)})">${rideaux(u, Lh * .62, vent, t)}</g>`;
  const corps = pied ? `${jambes}${bras}${coat.svg}${cou}` : `<g mask="url(#${pid}fd)">${bras}${coat.svg}${cou}</g>`;
  const tout = `<g transform="rotate(${f(rotC)} 0 ${f(-2.6 * u)})">${arr}${corps}${tt}${avant}${devant}</g>`;
  return `<g transform="${C.transfo(x, y, E, teteY + .7 * u)}" opacity="${f(o.opacite ?? 1)}"><defs>${H.defs}${coat.defs}${C.defsMain(pid)}${C.fondu(pid, epY + .9 * u, .15 * u, 0)}
      ${C.lineaire(`${pid}cg`, [[0, '#c8b0a8'], [.5, '#e8d6cc'], [1, '#b8a098']], 0, 0, 1, 0)}${C.lineaire(`${pid}hg`, [[0, '#1a1824'], [1, '#07060b']])}
      ${C.lineaire(`${pid}lm`, [[0, '#f4f6fa'], [.5, '#a8acb8'], [1, '#5a5e6a']], 0, 0, 1, 0)}</defs>${tout}</g>`;
}

module.exports = { kuchisake };
