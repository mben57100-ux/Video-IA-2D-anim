// =====================================================================
//  LA FEMME DU FLEUVE (Sénégal) — noyée
//  femmeFleuve(x, y, echelle, t, options) → string SVG
//   x, y    : vue 'buste' → bas du buste ; vue 'pied' → milieu des pieds
//   options : id, vue ('buste'|'pied'), open (0..1), respire, tremble, penche, avance, screamer, regard, lumiere,
//             tourne (0 = de dos, 1 = de face ; défaut 1) — la tête pivote, les cheveux recouvrent le visage,
//             sansVisage (bool) — tête retournée sans visage : une bouche béante d'où coule de l'eau noire en continu
// =====================================================================
'use strict';
const C = require('./communs');
const { f } = C;

const PEAU = { clair: '#a6b6c4', moyen: '#56687a', sombre: '#0b1017', rim: '#9ab4ff' };
const NOIR = i => ['#06070a', '#0d0f14', '#090a0e', '#121419'][i % 4];

function mechesLongues(L) {          // longs cheveux mouillés, collés, qui descendent jusqu'au sol (L en u)
  const r = C.rng(91), m = [];
  for (let i = 0; i < 26; i++) {
    const a = -1 + 2 * (i + r() * .5) / 26, x = a * .48, w = (r() - .5) * .2;
    m.push({ r: [x * .7, .04 + Math.abs(a) * .14], c1: [x * 1.1 + w, .7], c2: [x * 1.05 + a * .15 - w, L * .55], e: [x * 1.15 + a * .25 + w * 1.5, L * (.85 + r() * .15)], w0: .09 + r() * .09, w1: .02 + r() * .03, amp: .012 });
  }
  return m;
}
const mechesVisage = [
  { r: [.02, .0], c1: [.15, .2], c2: [.22, .45], e: [.2, .9], w0: .09, w1: .02, amp: .004 },       // sur l'œil droit
  { r: [-.15, .02], c1: [-.3, .25], c2: [-.38, .6], e: [-.4, 1.1], w0: .1, w1: .02, amp: .004 },
  { r: [.25, .04], c1: [.4, .3], c2: [.46, .7], e: [.48, 1.25], w0: .09, w1: .02, amp: .005 },
  { r: [-.32, .06], c1: [-.46, .35], c2: [-.5, .8], e: [-.52, 1.3], w0: .08, w1: .02, amp: .005 },
];
// calotte de cheveux plaqués (vue de dos = cache tout le visage)
const calotte = (u, bas = .55) => `<path d="${C.lisse([[-.5 * u, bas * u], [-.53 * u, .35 * u], [-.45 * u, .05 * u], [-.25 * u, -.07 * u], [0, -.09 * u], [.25 * u, -.07 * u], [.45 * u, .05 * u], [.53 * u, .35 * u], [.5 * u, bas * u], [.35 * u, (bas + .12) * u], [.15 * u, (bas + .02) * u], [0, (bas + .15) * u], [-.15 * u, (bas + .02) * u], [-.35 * u, (bas + .12) * u]])}" fill="#0a0b0f"/>`;

// eau noire qui coule en continu (traînée + flux animé + gouttes)
function eauNoire(pid, x0, y0, u, t, L) {
  const pts = [[x0, y0]], n = 8;
  for (let i = 1; i <= n; i++) { const k = i / n; pts.push([x0 + Math.sin(k * 3 + t * 1.5) * u * .03 * k, y0 + L * k]); }
  const d = 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L');
  let gouttes = '';
  for (let i = 0; i < 6; i++) { const k = (t * .9 + i / 6) % 1; gouttes += `<ellipse cx="${f(x0 + Math.sin(i * 2.1) * u * .05)}" cy="${f(y0 + L * (1 + k * .3))}" rx="${f(u * .012)}" ry="${f(u * .02)}" fill="#020304" opacity="${f(1 - k)}"/>`; }
  return `<path d="${d}" stroke="#020304" stroke-width="${f(u * .14)}" fill="none" stroke-linecap="round"/>`
    + `<path d="${d}" stroke="#1a2430" stroke-width="${f(u * .035)}" fill="none" stroke-dasharray="${f(u * .03)} ${f(u * .09)}" stroke-dashoffset="${f(-t * u * 1.2)}" stroke-linecap="round" opacity=".5"/>`
    + `<path d="${d}" stroke="#05070a" stroke-width="${f(u * .07)}" fill="none" stroke-dasharray="${f(u * .05)} ${f(u * .2)}" stroke-dashoffset="${f(-t * u * 1.6)}" opacity=".9"/>` + gouttes;
}

function tete(pid, u, t, o, E) {
  const open = E.open, d = C.teteMonstre(u, { open, menton: .1, creux: .06 });
  const P = C.peau(pid, d, u, PEAU, o);
  if (o.sansVisage) {
    // tête retournée : on voit l'arrière du crâne couvert de cheveux, qui s'ouvre sur une bouche béante
    const my = .66 * u, mh = (.22 + .08 * Math.sin(t * 1.3) + open * .1) * u;
    return {
      defs: P.defs + C.radial(`${pid}bq`, [[0, '#000'], [.75, '#030405'], [1, '#2a1014']]),
      svg: `${P.fond}${calotte(u, 1.5)}
        ${C.meches(mechesVisage.map(m => ({ ...m, r: [m.r[0], m.r[1] + .1] })), u, t, NOIR, { reflet: '#6a7a90', refletOp: .4 })}
        <ellipse cx="0" cy="${f(my)}" rx="${f(.17 * u)}" ry="${f(mh)}" fill="#3a1418"/>
        <ellipse cx="0" cy="${f(my)}" rx="${f(.14 * u)}" ry="${f(mh * .9)}" fill="url(#${pid}bq)"/>
        ${[...Array(9)].map((_, i) => { const a = Math.PI * (.15 + .7 * i / 8); return `<path d="M${f(Math.cos(a) * .14 * u - u * .012)},${f(my - Math.sin(a) * mh * .88)} L${f(Math.cos(a) * .11 * u)},${f(my - Math.sin(a) * mh * .62)} L${f(Math.cos(a) * .14 * u + u * .012)},${f(my - Math.sin(a) * mh * .88)}Z" fill="#d8d0b8"/>`; }).join('')}
        ${eauNoire(pid, 0, my + mh * .6, u, t, 2.2 * u)}`,
    };
  }
  const B = C.bouche(pid, 0, .8 * u, u, t, { open, demiLargeur: .46, leve: .15, dents: 13, longDent: .085, bave: 'rgba(10,14,20,.85)', goutteCol: '#05070a', filets: 3, gouttes: 3, graine: 52 });
  const yeux = C.oeilB(pid, -.225 * u, .42 * u, -1, u, t, { regard: o.regard, iris: '#f4f8ff', iris2: '#8a9ab0', ouverture: 1.05 + E.scr * .3, sclere: [[0, '#5a6470'], [.7, '#2e3640'], [1, '#0a0d12']] })
    + C.oeilB(pid, .225 * u, .42 * u, 1, u, t, { regard: o.regard, iris: '#f4f8ff', iris2: '#8a9ab0', ouverture: 1.05 + E.scr * .3, sclere: [[0, '#5a6470'], [.7, '#2e3640'], [1, '#0a0d12']] });
  // veines bleu-noir de noyée
  const r = C.rng(17); let veines = '';
  for (let i = 0; i < 7; i++) { const x = (r() - .5) * .8 * u, y = (.5 + r() * .6) * u; veines += `<path d="M${f(x)},${f(y)} q${f((r() - .5) * .1 * u)},${f(.06 * u)} ${f((r() - .5) * .08 * u)},${f(.14 * u)}" stroke="#1a2a3a" stroke-width="${f(u * .006)}" fill="none" opacity=".7"/>`; }
  return {
    defs: P.defs + B.defs + C.defsYeux(pid, u) + C.lineaire(`${pid}om`, [[0, '#000', .6], [.55, '#000', 0], [1, '#000', 0]], 0, 0, 1, .15),
    svg: `${P.fond}<g clip-path="url(#${pid}tc)">${veines}</g>${P.creux}<g clip-path="url(#${pid}tc)">${C.nez(u, .63, '#060a10')}${yeux}${B.svg}<rect x="${f(-.6 * u)}" y="${f(-.2 * u)}" width="${f(1.2 * u)}" height="${f(2 * u)}" fill="url(#${pid}om)"/></g>${P.rim}`,
  };
}

function femmeFleuve(x, y, echelle = 1, t = 0, o = {}) {
  const pid = 'ff' + (o.id ?? 0) + '_', u = 170 * echelle, E = C.etat(t, o, 61), vue = o.vue || 'buste';
  const pied = vue === 'pied';
  const tourne = C.clamp(o.tourne ?? 1, 0, 1), kf = C.easeInOut(tourne);
  const H = tete(pid, u, t, o, E);
  const epY = pied ? -4.1 * u : -1.3 * u, cou1 = epY - .5 * u, teteY = cou1 - 1.12 * u;
  const L = (pied ? 5.2 : 3.4);           // longueur des cheveux (u) → jusqu'au sol en vue pied
  // robe blanche trempée : plis collés, taches d'eau, gouttes qui tombent de l'ourlet
  const ep = .5 * u, basR = pied ? 0 : .2 * u;
  const robe = `M${f(-.3 * u)},${f(epY - .04 * u)} Q${f(-ep * .75)},${f(epY + .05 * u)} ${f(-ep)},${f(epY + .3 * u)} C${f(-ep * .95)},${f(epY + 1.0 * u)} ${f(-ep * .75)},${f(epY + 1.6 * u)} ${f(-ep * (pied ? 1.25 : .95))},${f(basR)} L${f(ep * (pied ? 1.25 : .95))},${f(basR)} C${f(ep * .75)},${f(epY + 1.6 * u)} ${f(ep * .95)},${f(epY + 1.0 * u)} ${f(ep)},${f(epY + .3 * u)} Q${f(ep * .75)},${f(epY + .05 * u)} ${f(.3 * u)},${f(epY - .04 * u)} Q0,${f(epY + .25 * u)} ${f(-.3 * u)},${f(epY - .04 * u)}Z`;
  let plis = '';
  for (let i = 0; i < 7; i++) { const px = (-.45 + i * .15) * u; plis += `<path d="M${f(px)},${f(epY + .5 * u)} C${f(px + .05 * u)},${f(epY + 1.2 * u)} ${f(px - .06 * u)},${f(basR - .8 * u)} ${f(px * 1.2)},${f(basR)}" stroke="#7a8896" stroke-width="${f(u * (.012 + (i % 2) * .008))}" fill="none" opacity=".6"/>`; }
  let gouttesR = '';
  if (pied) for (let i = 0; i < 6; i++) { const k = (t * 1.2 + i / 6) % 1, gx = (-.6 + i * .24) * u; gouttesR += `<ellipse cx="${f(gx)}" cy="${f(-.02 * u + k * .25 * u)}" rx="${f(u * .01)}" ry="${f(u * .018)}" fill="#a8bccc" opacity="${f(.7 * (1 - k))}"/>`; }
  const corps = `<path d="${robe}" fill="url(#${pid}rb)"/><g clip-path="url(#${pid}rc)">${plis}
      <ellipse cx="${f(-.15 * u)}" cy="${f(epY + .7 * u)}" rx="${f(.25 * u)}" ry="${f(.4 * u)}" fill="#56687a" opacity=".35" filter="url(#${pid}fb)"/>
      <ellipse cx="${f(.2 * u)}" cy="${f(epY + 1.3 * u)}" rx="${f(.2 * u)}" ry="${f(.5 * u)}" fill="#56687a" opacity=".3" filter="url(#${pid}fb)"/>
      <rect x="${f(-ep * 1.4)}" y="${f(epY - .1 * u)}" width="${f(ep * 2.8)}" height="${f(6 * u)}" fill="url(#${pid}rs)"/></g>${gouttesR}`;
  const cou = `<path d="M${f(-.14 * u)},${f(cou1)} C${f(-.13 * u)},${f(cou1 + .3 * u)} ${f(-.2 * u)},${f(epY - .05 * u)} ${f(-.3 * u)},${f(epY)} L${f(.3 * u)},${f(epY)} C${f(.2 * u)},${f(epY - .05 * u)} ${f(.13 * u)},${f(cou1 + .3 * u)} ${f(.14 * u)},${f(cou1)}Z" fill="url(#${pid}cg)"/><ellipse cx="0" cy="${f(cou1 + .14 * u)}" rx="${f(.22 * u)}" ry="${f(.12 * u)}" fill="#000" opacity=".7" filter="url(#${pid}fb)"/>`;
  // bras (vue pied) : maigres, jusqu'aux genoux, avec les longues mains
  let bras = '';
  if (pied) for (const s of [-1, 1]) { const hx = s * .78 * u, hy = -1.85 * u; bras += `<path d="${C.effile([s * .55 * u, epY + .15 * u], [s * .75 * u, epY + 1.0 * u], [s * .8 * u, -2.6 * u], [hx, hy], .14 * u, .08 * u, 12, 1)}" fill="${PEAU.moyen}" stroke="#05070a" stroke-width="${f(u * .008)}"/>` + C.main(pid, hx, hy, u, 180 + s * 6, { peau: PEAU.moyen, t, pli: .3, cote: -s }); }
  const sc = C.saccade(t, 70, o.tremble || 0);
  const fadeY0 = pied ? epY + .8 * u : epY + .35 * u, fadeY1 = pied ? 0 : 0;
  // visage qui pivote : compression horizontale + calotte de cheveux qui recouvre progressivement
  const visage = `<g transform="translate(0,0) scale(${f(Math.max(.04, kf))},1)">${H.svg}</g>`
    + (tourne < 1 && !o.sansVisage ? `<g opacity="${f(1 - kf)}">${calotte(u, 1.45)}${C.meches(mechesLongues(L * .8).filter((m, i) => i % 2), u, t, NOIR, { reflet: '#5a6a80', refletOp: .45 })}${C.meches(mechesVisage.map(m => ({ ...m, r: [m.r[0] * .5, m.r[1]] })), u, t, NOIR, { reflet: '#6a7a90', refletOp: .35 })}</g>` : '');
  return `<g transform="${C.transfo(x, y, E, teteY + .7 * u)}"><defs>${H.defs}${C.defsMain(pid)}${C.fondu(pid, fadeY0, fadeY1, pied ? .35 : 0)}
      ${C.lineaire(`${pid}rb`, [[0, '#a8b2ba'], [.45, '#7c8892'], [1, '#2c3640']])}${C.lineaire(`${pid}rs`, [[0, '#000', .65], [.3, '#000', 0], [.7, '#000', 0], [1, '#000', .7]], 0, 0, 1, 0)}
      ${C.lineaire(`${pid}cg`, [[0, '#26313d'], [.5, '#56687a'], [1, '#1c242e']], 0, 0, 1, 0)}<clipPath id="${pid}rc"><path d="${robe}"/></clipPath></defs>
    <g transform="translate(${f(sc[0] * 3)},${f(teteY)}) rotate(${f(E.rot * .4)} 0 ${f(1.2 * u)})">${C.meches(mechesLongues(L), u, t, NOIR, { reflet: '#5a6a80', refletOp: .45, amp: .012 })}</g>
    <g mask="url(#${pid}fd)">${corps}${cou}${bras}</g>
    <g transform="translate(${f(sc[0] * 3)},${f(teteY - E.resp * .01 * u)}) rotate(${f(E.rot)} 0 ${f(1.2 * u)})">${visage}${tourne > .5 && !o.sansVisage ? C.meches(mechesVisage, u, t, NOIR, { reflet: '#6a7a90', refletOp: .45 }) : ''}</g></g>`;
}

module.exports = { femmeFleuve };
