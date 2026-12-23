// =====================================================================
//  LES ENFANTS AUX YEUX NOIRS (USA) — un garçon et une fille
//  enfantsYeuxNoirs(x, y, echelle, t, options) → string SVG
//   x, y    : vue 'buste' → bas du buste ; vue 'pied' → milieu des pieds
//   options : id, genre ('garcon'|'fille'), vue ('buste'|'pied'), open (0..1),
//             sourire (0..1 ; par défaut il s'élargit tout seul avec le temps),
//             respire, tremble, penche, avance, screamer, lumiere, mouille (bool, gouttes animées)
// =====================================================================
'use strict';
const C = require('./communs');
const { f } = C;

const PEAU = { clair: '#aeb2b6', moyen: '#61666d', sombre: '#111317', rim: '#9ab4ff' };

// gouttes d'eau qui glissent sur le visage (positions cycliques déterministes)
function gouttes(u, t, n = 7) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = (C.hash(i, 5) - .5) * .7 * u, v = .05 + C.hash(i, 6) * .08, cyc = (t * v + C.hash(i, 7)) % 1;
    const y = (.1 + cyc * 1.0) * u, L = (.03 + C.hash(i, 8) * .04) * u;
    s += `<path d="M${f(x)},${f(y - L)} Q${f(x + u * .008)},${f(y)} ${f(x)},${f(y + u * .012)} Q${f(x - u * .008)},${f(y)} ${f(x)},${f(y - L)}Z" fill="#c8d4e0" opacity=".55"/><circle cx="${f(x - u * .003)}" cy="${f(y)}" r="${f(u * .004)}" fill="#fff" opacity=".8"/>`;
  }
  return s;
}

function tete(pid, u, t, o, E, fille) {
  const open = E.open, d = C.teteMonstre(u, { open, menton: .06, creux: .05 });
  const P = C.peau(pid, d, u, PEAU, { ...o, creux: .5 });
  // petit sourire immobile qui s'élargit lentement (0,16 → 0,48)
  const sr = o.sourire ?? (.12 + .88 * (1 - Math.exp(-t / 10)));
  const hw = C.lerp(.16, .48, C.clamp(sr, 0, 1));
  const B = C.bouche(pid, 0, .8 * u, u, t, { open, demiLargeur: hw, leve: .04 + .14 * sr, ecart: .012 + .045 * sr, dents: Math.round(8 + 6 * sr), longDent: .06, filets: open > .2 ? 2 : 0, gouttes: 0, graine: fille ? 31 : 33 });
  const yeux = C.oeilA(pid, -.225 * u, .42 * u, -1, u, t, { larmeAvance: fille ? 4 : 1, sourcil: .6, taille: .27 }) + C.oeilA(pid, .225 * u, .42 * u, 1, u, t, { larmeAvance: fille ? 3 : 2, sourcil: .6, larme: fille, taille: .27 });
  return {
    defs: P.defs + B.defs + C.defsYeux(pid, u) + C.lineaire(`${pid}om`, [[0, '#000', 0], [.5, '#000', 0], [1, '#000', .65]], 0, 0, 1, .15),
    svg: `${P.fond}${P.creux}<g clip-path="url(#${pid}tc)">${C.nez(u, .64, '#08090a')}${yeux}${B.svg}${o.mouille !== false ? gouttes(u, t) : ''}<rect x="${f(-.6 * u)}" y="${f(-.2 * u)}" width="${f(1.2 * u)}" height="${f(2 * u)}" fill="url(#${pid}om)"/></g>${P.rim}`,
  };
}

// cheveux mouillés : mèches fines collées (garçon court, fille longs)
function cheveux(fille) {
  const r = C.rng(fille ? 61 : 62), av = [], ar = [];
  if (fille) {
    for (let i = 0; i < 20; i++) { const a = -1 + 2 * i / 19, x = a * .47; const w = (r() - .5) * .25; ar.push({ r: [x * .7, .05 + Math.abs(a) * .12], c1: [x * 1.15 + w, .6], c2: [x * 1.15 + a * .1 - w * 1.2, 1.25 + r() * .2], e: [x * 1.3 + a * .2 + w, 1.8 + r() * .8], w0: .06 + r() * .12, w1: .01 + r() * .03, amp: .008 }); }
    av.push({ r: [-.05, .0], c1: [-.15, .2], c2: [-.2, .45], e: [-.2, .75], w0: .09, w1: .015, amp: .004 }, { r: [.12, .0], c1: [.28, .15], c2: [.36, .4], e: [.4, .7], w0: .1, w1: .015, amp: .004 }, { r: [-.25, .03], c1: [-.4, .25], c2: [-.47, .6], e: [-.48, 1.0], w0: .1, w1: .02, amp: .004 });
  } else {
    for (let i = 0; i < 16; i++) { const a = -1 + 2 * i / 15, x = a * .44; av.push({ r: [x * .6, -.02], c1: [x * .8, .08], c2: [x * .95 + (r() - .5) * .05, .18], e: [x * 1.05 + (r() - .5) * .06, .26 + r() * .12], w0: .08 + r() * .03, w1: .01, amp: .003 }); }
  }
  return { av, ar };
}

function enfantsYeuxNoirs(x, y, echelle = 1, t = 0, o = {}) {
  const fille = o.genre === 'fille';
  const pid = 'ey' + (fille ? 'f' : 'g') + (o.id ?? 0) + '_', u = 170 * echelle, E = C.etat(t, o, fille ? 23 : 29), vue = o.vue || 'buste';
  const pied = vue === 'pied';
  const H = tete(pid, u, t, o, E, fille);
  const epY = pied ? -2.9 * u : -1.2 * u, cou1 = epY - .5 * u, teteY = cou1 - 1.1 * u;
  const ch = cheveux(fille), hairC = i => ['#0d0d10', '#16161a', '#0a0a0c'][i % 3];
  // capuche (sweat sombre du garçon / ciré bordeaux de la fille)
  const tissu = fille ? ['#4a1a20', '#2a0c10'] : ['#202329', '#0c0d10'];
  const capuche = `<path d="${C.lisse([[-.62 * u, 1.3 * u], [-.66 * u, .5 * u], [-.5 * u, -.08 * u], [0, -.22 * u], [.5 * u, -.08 * u], [.66 * u, .5 * u], [.62 * u, 1.3 * u], [.3 * u, 1.55 * u], [-.3 * u, 1.55 * u]])}" fill="url(#${pid}cp)"/>`;
  const bordCap = `<path d="M${f(-.56 * u)},${f(1.25 * u)} C${f(-.62 * u)},${f(.3 * u)} ${f(-.35 * u)},${f(-.12 * u)} 0,${f(-.14 * u)} C${f(.35 * u)},${f(-.12 * u)} ${f(.62 * u)},${f(.3 * u)} ${f(.56 * u)},${f(1.25 * u)}" fill="none" stroke="${tissu[1]}" stroke-width="${f(u * .07)}"/>`
    + `<path d="M${f(-.56 * u)},${f(1.25 * u)} C${f(-.62 * u)},${f(.3 * u)} ${f(-.35 * u)},${f(-.12 * u)} 0,${f(-.14 * u)} C${f(.35 * u)},${f(-.12 * u)} ${f(.62 * u)},${f(.3 * u)} ${f(.56 * u)},${f(1.25 * u)}" fill="none" stroke="#fff" stroke-opacity="${fille ? .25 : .08}" stroke-width="${f(u * .012)}" transform="translate(${f(-u * .015)},0)"/>`;
  // corps : épaules étroites, vêtement mouillé (reflets), se fond dans le noir
  const ep = .52 * u;
  const corps = `<path d="M${f(-.14 * u)},${f(epY - .1 * u)} Q${f(-ep * .8)},${f(epY - .05 * u)} ${f(-ep)},${f(epY + .25 * u)} L${f(-ep * 1.1)},${f(pied ? -.9 * u : .2 * u)} L${f(ep * 1.1)},${f(pied ? -.9 * u : .2 * u)} L${f(ep)},${f(epY + .25 * u)} Q${f(ep * .8)},${f(epY - .05 * u)} ${f(.14 * u)},${f(epY - .1 * u)}Z" fill="url(#${pid}cp)"/>`
    + (fille ? `<path d="M0,${f(epY)} L0,${f(.2 * u)}" stroke="#1a0508" stroke-width="${f(u * .02)}"/>${[0, 1, 2].map(i => `<circle cx="${f(u * .05)}" cy="${f(epY + (.3 + i * .35) * u)}" r="${f(u * .025)}" fill="#1a0a0c"/>`).join('')}`
      : `<path d="M${f(-.1 * u)},${f(epY)} l${f(-.02 * u)},${f(.5 * u)}M${f(.1 * u)},${f(epY)} l${f(.02 * u)},${f(.45 * u)}" stroke="#8a8e94" stroke-width="${f(u * .015)}" stroke-linecap="round"/>`)
    + `<path d="M${f(-ep * .9)},${f(epY + .35 * u)} q${f(u * .05)},${f(u * .5)} ${f(u * .02)},${f(u * .9)}M${f(ep * .7)},${f(epY + .4 * u)} q${f(-u * .04)},${f(u * .4)} 0,${f(u * .8)}" stroke="#fff" stroke-opacity=".07" stroke-width="${f(u * .03)}" fill="none"/>`
    + (pied ? `<path d="M${f(-.32 * u)},${f(-.9 * u)} L${f(-.3 * u)},${f(-.05 * u)} M${f(.32 * u)},${f(-.9 * u)} L${f(.3 * u)},${f(-.05 * u)}" stroke="#15161a" stroke-width="${f(u * .2)}" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="${f(.6 * u)}" ry="${f(.06 * u)}" fill="#000" opacity=".6"/>` : '');
  const cou = `<path d="M${f(-.13 * u)},${f(cou1)} L${f(-.15 * u)},${f(epY + .02 * u)} L${f(.15 * u)},${f(epY + .02 * u)} L${f(.13 * u)},${f(cou1)}Z" fill="url(#${pid}cg)"/><path d="M${f(-.05 * u)},${f(cou1 + .15 * u)} l${f(-.03 * u)},${f(.32 * u)}M${f(.05 * u)},${f(cou1 + .15 * u)} l${f(.03 * u)},${f(.32 * u)}" stroke="#000" stroke-opacity=".35" stroke-width="${f(u * .01)}"/><ellipse cx="0" cy="${f(cou1 + .12 * u)}" rx="${f(.2 * u)}" ry="${f(.1 * u)}" fill="#000" opacity=".7" filter="url(#${pid}fb)"/>`;
  const fadeY0 = epY + .3 * u, fadeY1 = pied ? 0 : .15 * u;
  const sc = C.saccade(t, 50, o.tremble || 0);
  return `<g transform="${C.transfo(x, y, E, teteY + .7 * u)}"><defs>${H.defs}${C.fondu(pid, fadeY0, fadeY1, pied ? .3 : 0)}${C.lineaire(`${pid}cg`, [[0, '#2a2d32'], [.45, '#5c6168'], [1, '#1c1e22']], 0, 0, 1, 0)}${C.lineaire(`${pid}cp`, [[0, tissu[0]], [1, tissu[1]]], 0, 0, 1, 1)}</defs>
    <g transform="translate(${f(sc[0] * 3)},${f(teteY)}) rotate(${f(E.rot * .5)} 0 ${f(1.2 * u)})">${capuche}${C.meches(ch.ar, u, t, hairC, { reflet: '#8a9aaa', refletOp: .35 })}</g>
    <g mask="url(#${pid}fd)" transform="scale(${f(1 + E.resp * .015)},1)">${corps}${cou}</g>
    <g transform="translate(${f(sc[0] * 3)},${f(teteY - E.resp * .01 * u)}) rotate(${f(E.rot)} 0 ${f(1.2 * u)})">${H.svg}${C.meches(ch.av, u, t, hairC, { reflet: '#8a9aaa', refletOp: .4 })}${bordCap}</g></g>`;
}

module.exports = { enfantsYeuxNoirs };
