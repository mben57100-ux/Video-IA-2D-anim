// =====================================================================
//  LA DJINNIYA (jnoun, Maghreb) — mère djinn née du « feu sans fumée »
//  djinniya(x, y, echelle, t, options) → string SVG
//   x, y   : ancrage (vue 'buste' : bas du buste ; vue 'pied' : bas de la colonne de fumée, au sol)
//   options: id, vue ('buste'|'pied'), open, regard [x,y], tremble, penche, screamer (t de départ),
//            colere (0..1 : braises, yeux, cheveux qui s'envolent), doux (0..1 : visage apaisé),
//            mains ('griffes' | false), opacite, apparition (0..1 : se matérialise dans la fumée)
//  Peau gris cendre craquelée de braises orange, yeux de feu à pupille fendue, gueule incandescente,
//  cheveux noirs qui flottent vers le haut comme de la fumée, caftan noir à galons cuivre,
//  bas du corps qui se dissout en fumée + étincelles.
// =====================================================================
'use strict';
const C = require('./communs');
const { f, clamp, lerp } = C;

const PEAU = { clair: '#7a6a62', moyen: '#3e3430', sombre: '#0a0605', rim: '#ff8a3a' };
const NOIR = i => ['#07060a', '#0d0b10', '#050407', '#110e14'][i % 4];

// cheveux qui flottent vers le haut et sur les côtés (comme sous l'eau / dans la fumée)
function mechesFlottantes(colere) {
  const r = C.rng(606), m = [], n = 30;
  for (let i = 0; i < n; i++) {
    const a = -1 + 2 * (i + r() * .6) / n, x = a * .46, cote = Math.sign(a) || 1, monte = colere * (.4 + r() * .5);
    // longues mèches qui tombent sur les côtés puis remontent en flottant (ondulation en S)
    const L = 1.8 + r() * 1.2, ex = x * 1.3 + cote * (.5 + Math.abs(a) * (.9 + monte)) + (r() - .5) * .3;
    const ey = lerp(L, -.6 - r() * .6, monte * (.4 + Math.abs(a) * .6));
    m.push({ r: [x * .8, .06 + Math.abs(a) * .14], c1: [x * 1.35 + cote * .15, .45 + (1 - monte) * .3], c2: [lerp(x, ex, .5) - cote * .25, lerp(.5, ey, .55) + .25], e: [ex, ey], w0: .14 + r() * .1, w1: .02, amp: .06 + r() * .06 + colere * .06 });
  }
  return m;
}
const masse = u => `<path d="${C.lisse([[-.52 * u, .3 * u], [-.42 * u, -.06 * u], [0, -.14 * u], [.42 * u, -.06 * u], [.52 * u, .3 * u], [.78 * u, 1.2 * u], [.95 * u, 2.1 * u], [.35 * u, 2.3 * u], [-.35 * u, 2.3 * u], [-.95 * u, 2.1 * u], [-.78 * u, 1.2 * u]])}" fill="#070609"/>`;
const calotte = (u, pid) => `<path d="${C.lisse([[-.53 * u, .5 * u], [-.5 * u, .1 * u], [-.3 * u, -.06 * u], [0, -.09 * u], [.3 * u, -.06 * u], [.5 * u, .1 * u], [.53 * u, .5 * u], [.4 * u, .26 * u], [.22 * u, .15 * u], [.04 * u, .14 * u], [-.04 * u, .14 * u], [-.22 * u, .15 * u], [-.4 * u, .26 * u]])}" fill="url(#${pid}hc)"/>`;
// fissures de braise (graine fixe), dessinées en deux passes : lueur floue + trait vif
function braises(pid, u, zones, n, seed, force) {
  const r = C.rng(seed); let d = '';
  for (let i = 0; i < n; i++) {
    const z = zones[i % zones.length]; let x = lerp(z[0], z[2], r()) * u, y = lerp(z[1], z[3], r()) * u; d += `M${f(x)},${f(y)}`;
    for (let k = 0; k < 4; k++) { x += (r() - .5) * .14 * u; y += (r() - .3) * .1 * u; d += ` L${f(x)},${f(y)}`; }
  }
  return `<path d="${d}" stroke="#ff5a10" stroke-width="${f(u * .03)}" fill="none" opacity="${f(.55 * force)}" filter="url(#${pid}bg)"/>`
    + `<path d="${d}" stroke="#ffb040" stroke-width="${f(u * .008)}" fill="none" stroke-linejoin="round" opacity="${f(.95 * force)}"/>`;
}

function tete(pid, u, t, o, E) {
  const doux = o.doux || 0, colere = o.colere ?? .6, open = E.open * (1 - doux), d = C.teteMonstre(u, { open, menton: .1 });
  const P = C.peau(pid, d, u, PEAU, o);
  const pulse = .75 + .25 * Math.sin(t * 5.3) * Math.sin(t * 2.1);
  const B = doux > .5
    ? { defs: '', svg: `<path d="M${f(-.16 * u)},${f(.8 * u)} Q0,${f(.84 * u)} ${f(.16 * u)},${f(.8 * u)}" stroke="#1a0806" stroke-width="${f(u * .02)}" fill="none" stroke-linecap="round"/>` }
    : C.bouche(pid, 0, .78 * u, u, t, { open, demiLargeur: .44, leve: .12, dents: 14, requin: true, longDent: .1, bave: 'rgba(255,120,30,.35)', goutteCol: '#ff7a20', filets: 2, gouttes: 1, graine: 33 });
  // lueur de feu dans la gueule
  const feu = open > .05 ? `<ellipse cx="0" cy="${f(.86 * u + open * .2 * u)}" rx="${f(.3 * u)}" ry="${f((.06 + open * .25) * u)}" fill="#ff6a10" opacity="${f(.55 * pulse * open)}" filter="url(#${pid}bg)"/>` : '';
  const ouv = doux > .5 ? .55 : 1 + E.scr * .3;
  const iris = doux > .5 ? '#ffd890' : '#ffb020', iris2 = doux > .5 ? '#a06a20' : '#c02800';
  const yeux = C.oeilB(pid, -.225 * u, .42 * u, -1, u, t, { regard: o.regard, iris, iris2, ouverture: ouv, sclere: [[0, '#2a0a04'], [.6, '#120402'], [1, '#000']] })
    + C.oeilB(pid, .225 * u, .42 * u, 1, u, t, { regard: o.regard, iris, iris2, ouverture: ouv, sclere: [[0, '#2a0a04'], [.6, '#120402'], [1, '#000']] });
  const halo = `<ellipse cx="${f(-.225 * u)}" cy="${f(.42 * u)}" rx="${f(.2 * u)}" ry="${f(.12 * u)}" fill="#ff7a10" opacity="${f((.35 + E.scr * .4) * pulse * (1 - doux * .6))}" filter="url(#${pid}bg)"/><ellipse cx="${f(.225 * u)}" cy="${f(.42 * u)}" rx="${f(.2 * u)}" ry="${f(.12 * u)}" fill="#ff7a10" opacity="${f((.35 + E.scr * .4) * pulse * (1 - doux * .6))}" filter="url(#${pid}bg)"/>`;
  const fiss = braises(pid, u, [[-.45, .05, -.1, .3], [.1, .05, .45, .3], [-.5, .6, -.25, .95], [.25, .6, .5, .95], [-.1, .9, .1, 1.1]], 9, 51, (.35 + colere * .65) * pulse * (1 - doux * .5));
  // tatouages berbères au menton et au front (signe qu'elle a « vécu » parmi les humains)
  const tat = `<g stroke="#120806" stroke-width="${f(u * .012)}" fill="none" opacity=".75"><path d="M0,${f(.98 * u)} L0,${f(1.1 * u)} M${f(-.05 * u)},${f(1.02 * u)} L${f(.05 * u)},${f(1.02 * u)} M${f(-.04 * u)},${f(1.07 * u)} L0,${f(1.11 * u)} L${f(.04 * u)},${f(1.07 * u)}"/><path d="M0,${f(.12 * u)} L${f(-.04 * u)},${f(.18 * u)} L0,${f(.24 * u)} L${f(.04 * u)},${f(.18 * u)}Z"/></g>`;
  return {
    defs: P.defs + (B.defs || '') + C.defsYeux(pid, u) + C.flou(`${pid}bg`, u * .04) + C.lineaire(`${pid}om`, [[0, '#000', 0], [.5, '#000', 0], [1, '#000', .7]], 0, 0, 1, .15) + C.lineaire(`${pid}hc`, [[0, '#120e14'], [1, '#050407']]),
    svg: `${P.fond}<g clip-path="url(#${pid}tc)">${fiss}${tat}</g>${P.creux}
      <g clip-path="url(#${pid}tc)">${C.nez(u, .63, '#050302')}${halo}${yeux}${feu}${B.svg}<rect x="${f(-.6 * u)}" y="${f(-.2 * u)}" width="${f(1.2 * u)}" height="${f(2 * u)}" fill="url(#${pid}om)"/></g>${P.rim}`,
  };
}

// caftan noir, galons cuivre, plastron brodé ; se dissout vers le bas
function caftan(pid, u, haut, bas, ep) {
  const corps = `M${f(-ep)},${f(haut + .12 * u)} C${f(-ep * 1.1)},${f(haut + .6 * u)} ${f(-ep * 1.0)},${f(bas * .6)} ${f(-ep * 1.25)},${f(bas)} L${f(ep * 1.25)},${f(bas)} C${f(ep * 1.0)},${f(bas * .6)} ${f(ep * 1.1)},${f(haut + .6 * u)} ${f(ep)},${f(haut + .12 * u)} Q${f(ep * .5)},${f(haut - .04 * u)} ${f(.18 * u)},${f(haut)} L0,${f(haut + .4 * u)} L${f(-.18 * u)},${f(haut)} Q${f(-ep * .5)},${f(haut - .04 * u)} ${f(-ep)},${f(haut + .12 * u)}Z`;
  let s = `<path d="${corps}" fill="url(#${pid}cf)"/><g clip-path="url(#${pid}cc)">`;
  s += `<path d="M${f(-.18 * u)},${f(haut)} L0,${f(haut + .4 * u)} L${f(.18 * u)},${f(haut)}" stroke="#a8682a" stroke-width="${f(u * .03)}" fill="none"/>`;
  s += `<path d="M0,${f(haut + .4 * u)} L0,${f(bas)}" stroke="#a8682a" stroke-width="${f(u * .025)}"/>`;
  for (let i = 0; i < 8; i++) s += `<circle cx="0" cy="${f(haut + (.5 + i * .14) * u)}" r="${f(u * .022)}" fill="#c88a3a"/>`;      // boutons « aakad »
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) s += `<path d="M${f(sd * .06 * u)},${f(haut + (.55 + i * .2) * u)} q${f(sd * .08 * u)},${f(-.05 * u)} ${f(sd * .16 * u)},0 q${f(-sd * .08 * u)},${f(.05 * u)} ${f(-sd * .16 * u)},0" stroke="#8a5420" stroke-width="${f(u * .008)}" fill="none" opacity=".8"/>`;
  s += `<rect x="${f(-ep * 1.4)}" y="${f(haut)}" width="${f(ep * 2.8)}" height="${f(bas - haut)}" fill="url(#${pid}cs)"/></g>`;
  return { defs: C.lineaire(`${pid}cf`, [[0, '#1a1016'], [1, '#08060a']]) + C.lineaire(`${pid}cs`, [[0, '#000', .7], [.3, '#000', 0], [.7, '#000', 0], [1, '#000', .75]], 0, 0, 1, 0) + `<clipPath id="${pid}cc"><path d="${corps}"/></clipPath>`, svg: s };
}

// fumée noire qui monte + étincelles (bas du corps)
function fumee(pid, u, t, y0, y1, w, n = 16, force = 1) {
  let s = '', e = '';
  for (let i = 0; i < n; i++) {
    const ph = (t * .35 + C.hash(i, 3)) % 1, x = (C.hash(i, 4) - .5) * w * (1 + ph * .6) + Math.sin(t * 1.2 + i) * .08 * u, y = lerp(y1, y0, ph);
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(u * (.25 + ph * .35))}" ry="${f(u * (.18 + ph * .2))}" fill="${i % 3 ? '#0c0a0e' : '#1e1a20'}" opacity="${f(.55 * force * Math.sin(ph * Math.PI))}"/>`;
  }
  for (let i = 0; i < 18; i++) {
    const ph = (t * .6 + C.hash(i, 8)) % 1, x = (C.hash(i, 9) - .5) * w * 1.4 + Math.sin(t * 3 + i) * .05 * u, y = lerp(y1, y0 - .6 * u, ph);
    e += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(u * (.008 + C.hash(i, 10) * .012))}" fill="#ffa030" opacity="${f(force * (1 - ph))}"/>`;
  }
  return `<g filter="url(#${pid}fm)">${s}</g>${e}`;
}

function djinniya(x, y, echelle = 1, t = 0, o = {}) {
  const pid = 'dj' + (o.id ?? 0) + '_', u = 170 * echelle, E = C.etat(t, o, 23), vue = o.vue || 'buste';
  const colere = o.colere ?? .6, H = tete(pid, u, t, { ...o, colere }, E);
  const pied = vue === 'pied', flotte = Math.sin(t * 1.3) * .06 * u;
  const epY = (pied ? -3.6 * u : -1.35 * u) + (pied ? flotte : 0), cou0 = epY + .05 * u, cou1 = epY - .42 * u, teteY = cou1 - 1.12 * u;
  const robe = caftan(pid, u, epY, pied ? -.6 * u : .2 * u, .6 * u);
  const cheveux = C.meches(mechesFlottantes(colere + E.scr * .4), u, t * (1 + colere), NOIR, { reflet: '#5a3a50', refletOp: .25, amp: .05, vitesse: 1.4 });
  const cou = `<path d="M${f(-.14 * u)},${f(cou1 + .1 * u)} C${f(-.12 * u)},${f(cou1 + .3 * u)} ${f(-.18 * u)},${f(cou0 - .05 * u)} ${f(-.28 * u)},${f(cou0 + .06 * u)} L${f(.28 * u)},${f(cou0 + .06 * u)} C${f(.18 * u)},${f(cou0 - .05 * u)} ${f(.12 * u)},${f(cou1 + .3 * u)} ${f(.14 * u)},${f(cou1 + .1 * u)}Z" fill="url(#${pid}cg)"/>`
    + braises(pid, u, [[-.12, (cou1 + .15 * u) / u, .12, cou0 / u]], 3, 61, .6 * colere)
    + `<ellipse cx="0" cy="${f(cou1 + .18 * u)}" rx="${f(.22 * u)}" ry="${f(.12 * u)}" fill="#000" opacity=".7" filter="url(#${pid}fb)"/>`;
  let bras = '', mains = '';
  if (o.mains) for (const s of [-1, 1]) {
    const hx = s * (pied ? .95 : .74) * u, hy = (pied ? epY + .9 * u : cou1 + .5 * u) + Math.sin(t * 1.1 + s) * .04 * u;
    bras += `<path d="${C.effile([s * .5 * u, epY + .2 * u], [s * 1.05 * u, epY + .75 * u], [s * 1.05 * u, hy + .55 * u], [hx, hy + .1 * u], .2 * u, .11 * u, 14, 1)}" fill="#120c12" stroke="#040304" stroke-width="${f(u * .01)}"/>`;
    mains += C.main(pid, hx, hy, u, -s * (pied ? 20 : 38), { peau: PEAU.moyen, t, pli: .7 + .2 * Math.sin(t * 2 + s), cote: s, inverse: s > 0, bord: '#0a0404' })
      + braises(pid, u, [[(hx / u) - .12, (hy / u) - .45, (hx / u) + .12, (hy / u) - .05]], 2, 70 + s, .7 * colere);
  }
  const fadeY0 = pied ? epY + .9 * u : epY + .55 * u, fadeY1 = pied ? -.3 * u : .15 * u;
  const corps = `<g mask="url(#${pid}fd)">${robe.svg}${bras}${cou}</g>`;
  const fum = pied ? fumee(pid, u, t, epY + 1.5 * u, 0, 1.3 * u, 18, 1) : fumee(pid, u, t, epY + .8 * u, .3 * u, 1.6 * u, 14, .8);
  const app = o.apparition ?? 1;
  const tt = `<g transform="translate(0,${f(teteY - E.resp * .012 * u)}) rotate(${f(E.rot)} 0 ${f(1.2 * u)})">${H.svg}${calotte(u, pid)}</g>`;
  const tout = `<g transform="translate(0,${f(teteY)}) rotate(${f(E.rot * .5)} 0 ${f(1.2 * u)})">${masse(u)}${cheveux}</g>${fum}${corps}${tt}${mains}`;
  const contenu = app < 1 ? `<g opacity="${f(app)}" filter="url(#${pid}ap)">${tout}</g>` : tout;
  return `<g transform="${C.transfo(x, y, E, teteY + .7 * u)}" opacity="${f(o.opacite ?? 1)}"><defs>${H.defs}${robe.defs}${C.defsMain(pid)}${C.fondu(pid, fadeY0, fadeY1, 0)}
      ${C.flou(`${pid}fb`, u * .03)}${C.flou(`${pid}fm`, u * .09)}${C.flou(`${pid}ap`, u * .12 * (1 - app))}
      ${C.lineaire(`${pid}cg`, [[0, '#2a2220'], [.5, '#3e3430'], [1, '#1a1412']], 0, 0, 1, 0)}</defs>${contenu}</g>`;
}

module.exports = { djinniya };
