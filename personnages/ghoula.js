// =====================================================================
//  LA GHOULA (Algérie) — ogresse
//  ghoula(x, y, echelle, t, options) → string SVG
//   x, y   : ancrage (vue 'buste' : bas du buste ; vue 'pied' / 'quatrePattes' : milieu des pieds / sol)
//   options: id, vue ('buste'|'pied'|'quatrePattes'), open (0..1), respire (bool), tremble (0..1+),
//            penche (degrés, ≤35), avance (0..1 → ×1 à ×2,5), screamer (instant de départ en s),
//            regard [x,y] (-1..1), mains (bool, griffes levées en vue buste), lumiere ('gauche'|'droite'|'haut')
// =====================================================================
'use strict';
const C = require('./communs');
const { f } = C;

const PEAU = { clair: '#a3a28e', moyen: '#5c5e50', sombre: '#101110', rim: '#9ab4ff' };
const CHEV = i => ['#6a685f', '#4e4c46', '#7d7a70', '#3c3a35', '#5a5850'][i % 5];

// mèches derrière la tête : paquets gris sales, longueurs et courbures irrégulières (graine fixe)
function mechesArriere() {
  const r = C.rng(808), m = [];
  for (let i = 0; i < 24; i++) {
    const a = -1 + 2 * (i + r() * .6) / 24, x = a * .46, L = 1.6 + r() * .9, tw = (r() - .5) * .5;
    m.push({ r: [x * .75, .06 + Math.abs(a) * .15], c1: [x * 1.2 + tw * .2, .55], c2: [x * 1.4 + a * .25 + tw, 1.1 + L * .3], e: [x * 1.45 + a * .4 + tw * 1.3, L + .6], w0: .12 + r() * .1, w1: .02 + r() * .04, amp: .02 + r() * .03 });
  }
  return m;
}
// masse sombre derrière (donne du volume et cache le vide entre les mèches)
const masse = u => `<path d="${C.lisse([[-.5 * u, .3 * u], [-.42 * u, -.05 * u], [0, -.12 * u], [.42 * u, -.05 * u], [.5 * u, .3 * u], [.72 * u, 1.3 * u], [.85 * u, 2.3 * u], [.3 * u, 2.5 * u], [-.3 * u, 2.5 * u], [-.85 * u, 2.3 * u], [-.72 * u, 1.3 * u]])}" fill="#1c1b17"/>`;
// calotte : recouvre le crâne, ligne de cheveux basse et irrégulière
const calotte = u => `<path d="${C.lisse([[-.53 * u, .55 * u], [-.5 * u, .12 * u], [-.3 * u, -.05 * u], [0, -.08 * u], [.3 * u, -.05 * u], [.5 * u, .12 * u], [.53 * u, .55 * u], [.42 * u, .3 * u], [.3 * u, .16 * u], [.12 * u, .2 * u], [-.05 * u, .13 * u], [-.22 * u, .2 * u], [-.38 * u, .24 * u], [-.46 * u, .4 * u]])}" fill="url(#${'PID'}hc)"/>`;
// mèches de devant : sur le front, une collée sur l'œil gauche
function mechesAvant() {
  return [
    { r: [-.08, .02], c1: [-.2, .2], c2: [-.27, .38], e: [-.25, .66], w0: .11, w1: .02, amp: .006 },   // sur l'œil gauche
    { r: [.1, .0], c1: [.27, .1], c2: [.4, .27], e: [.47, .55], w0: .11, w1: .02, amp: .01 },
    { r: [-.25, .02], c1: [-.42, .18], c2: [-.5, .45], e: [-.53, .85], w0: .13, w1: .02, amp: .01 },
    { r: [.28, .04], c1: [.45, .22], c2: [.52, .55], e: [.55, 1.0], w0: .11, w1: .02, amp: .012 },
    { r: [.0, -.02], c1: [.08, .12], c2: [.14, .2], e: [.15, .32], w0: .08, w1: .01, amp: .008 },
    { r: [-.35, .06], c1: [-.48, .3], c2: [-.55, .7], e: [-.6, 1.25], w0: .1, w1: .02, amp: .015 },
  ];
}

// orbite creuse : trou noir irrégulier, minuscule pupille blanche incandescente, larmes noires + sang qui coulent, veines autour
function oeilCreux(pid, cx, cy, cote, u, t, o, E) {
  const r = C.rng(cote > 0 ? 71 : 73), g = o.regard || [0, 0];
  const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; pts.push([Math.cos(a) * .15 * u * (.85 + r() * .3), Math.sin(a) * .1 * u * (.8 + r() * .35) + (Math.sin(a) > 0 ? .02 * u : 0)]); }
  const orb = C.lisse(pts), px = C.clamp(g[0], -1, 1) * .04 * u, py = C.clamp(g[1], -1, 1) * .02 * u;
  const bat = Math.abs(Math.sin(t * 3.1 + cote)) > .985 ? .2 : 1;          // clignement rare et sec
  let veines = '';
  for (let i = 0; i < 7; i++) { const a = r() * Math.PI * 2, x0 = Math.cos(a) * .14 * u, y0 = Math.sin(a) * .09 * u; veines += `<path d="M${f(x0)},${f(y0)} q${f(Math.cos(a) * .05 * u + (r() - .5) * .04 * u)},${f(Math.sin(a) * .04 * u)} ${f(Math.cos(a) * (.09 + r() * .07) * u)},${f(Math.sin(a) * (.06 + r() * .06) * u)}" stroke="#3a0a14" stroke-width="${f(u * (.004 + r() * .005))}" fill="none" opacity=".8"/>`; }
  const larme = (x, L, col, w) => `<path d="M${f(x - w)},${f(.05 * u)} C${f(x - w * 1.2)},${f(.05 * u + L * .4)} ${f(x - w * .4)},${f(.05 * u + L * .8)} ${f(x)},${f(.05 * u + L)} C${f(x + w * .4)},${f(.05 * u + L * .8)} ${f(x + w * 1.2)},${f(.05 * u + L * .4)} ${f(x + w)},${f(.05 * u)}Z" fill="${col}"/>`;
  const L1 = (.32 + .05 * Math.sin(t * .7 + cote)) * u;
  return `<g transform="translate(${f(cx)},${f(cy)}) scale(${cote},1)">
    <ellipse cx="0" cy="${f(.01 * u)}" rx="${f(.21 * u)}" ry="${f(.15 * u)}" fill="#1a0c10" opacity=".75" filter="url(#${pid}fb)"/>${veines}
    ${larme(-.03 * u, L1, '#0a0406', .018 * u)}${larme(.05 * u, L1 * .6, '#5a0608', .012 * u)}
    <g transform="scale(1,${f(bat)})"><path d="${orb}" fill="#000"/><path d="${orb}" fill="none" stroke="#2a0a0e" stroke-width="${f(u * .012)}"/>
    <circle cx="${f(px)}" cy="${f(py)}" r="${f(.034 * u * (1 + E.scr * .6))}" fill="#fff6d8" opacity=".35" filter="url(#${pid}fb2)"/>
    <circle cx="${f(px)}" cy="${f(py)}" r="${f(.013 * u * (1 + E.scr * .4))}" fill="#fffef0"/></g></g>`;
}

function tete(pid, u, t, o, E) {
  const open = E.open, d = C.teteMonstre(u, { open, menton: .12 });
  const P = C.peau(pid, d, u, PEAU, o);
  const B = C.bouche(pid, 0, .78 * u, u, t, { open, demiLargeur: .48, leve: .17, dents: 15, requin: true, longDent: .11, bave: 'rgba(110,10,10,.75)', goutteCol: '#3a0404', filets: 3, gouttes: 2, graine: 21 });
  const yeux = o.yeux === 'chat'
    ? C.oeilB(pid, -.225 * u, .42 * u, -1, u, t, { regard: o.regard, iris: '#ffd23a', iris2: '#8a4a00', ouverture: 1 + E.scr * .25 })
      + C.oeilB(pid, .225 * u, .42 * u, 1, u, t, { regard: o.regard, iris: '#ffd23a', iris2: '#8a4a00', ouverture: 1 + E.scr * .25 })
    : oeilCreux(pid, -.22 * u, .43 * u, -1, u, t, o, E) + oeilCreux(pid, .22 * u, .43 * u, 1, u, t, o, E);
  // taches et craquelures de la peau
  const r = C.rng(41); let taches = '';
  for (let i = 0; i < 9; i++) taches += `<ellipse cx="${f((r() - .5) * .8 * u)}" cy="${f((.15 + r() * .9) * u)}" rx="${f((.02 + r() * .04) * u)}" ry="${f((.015 + r() * .03) * u)}" fill="#2a2a1e" opacity="${f(.25 + r() * .3)}"/>`;
  for (let i = 0; i < 5; i++) { const x = (r() - .5) * .7 * u, y = (.1 + r() * .25) * u; taches += `<path d="M${f(x)},${f(y)} l${f((r() - .5) * .08 * u)},${f(.05 * u)} l${f((r() - .5) * .06 * u)},${f(.04 * u)}" stroke="#1a1a12" stroke-width="${f(u * .005)}" fill="none" opacity=".6"/>`; }
  return {
    defs: P.defs + B.defs + C.defsYeux(pid, u) + C.lineaire(`${pid}om`, [[0, '#000', 0], [.45, '#000', 0], [1, '#000', .7]], 0, 0, 1, .15) + C.lineaire(`${pid}hc`, [[0, '#55534b'], [1, '#2a2924']]),
    svg: `${P.fond}<g clip-path="url(#${pid}tc)">${taches}</g>${P.creux}
      <g clip-path="url(#${pid}tc)">${C.nez(u, .63, '#0a0a06')}${yeux}${B.svg}<rect x="${f(-.6 * u)}" y="${f(-.2 * u)}" width="${f(1.2 * u)}" height="${f(2 * u)}" fill="url(#${pid}om)"/></g>${P.rim}`,
    d,
  };
}

function robeKabyle(pid, u, haut, bas, epaule) {
  // tissu sombre + bandes jaune / rouge / vert désaturées, encolure déchirée
  const r = C.rng(5), dech = [];
  for (let i = 0; i <= 14; i++) { const k = i / 14, x = (-.3 + .6 * k) * u; dech.push([x, haut + (.02 + r() * .1) * u + Math.sin(k * Math.PI) * .15 * u]); }
  const corps = `M${f(-epaule)},${f(haut + .12 * u)} C${f(-epaule * 1.05)},${f(haut + .5 * u)} ${f(-epaule * .95)},${f(bas * .6)} ${f(-epaule * 1.1)},${f(bas)} L${f(epaule * 1.1)},${f(bas)} C${f(epaule * .95)},${f(bas * .6)} ${f(epaule * 1.05)},${f(haut + .5 * u)} ${f(epaule)},${f(haut + .12 * u)} Q${f(epaule * .6)},${f(haut - .05 * u)} ${f(.3 * u)},${f(haut + .02 * u)} ` + dech.slice().reverse().map(p => `L${f(p[0])},${f(p[1])}`).join('') + ` L${f(-.3 * u)},${f(haut + .02 * u)} Q${f(-epaule * .6)},${f(haut - .05 * u)} ${f(-epaule)},${f(haut + .12 * u)}Z`;
  const bandes = [['#7d6d2a', .5], ['#5e1a14', .62], ['#2b4630', .7], ['#7d6d2a', .78]];
  let s = `<path d="${corps}" fill="url(#${pid}rb)"/><g clip-path="url(#${pid}rc)">`;
  for (const [c, y] of bandes) s += `<rect x="${f(-epaule * 1.2)}" y="${f(haut + y * u)}" width="${f(epaule * 2.4)}" height="${f(.06 * u)}" fill="${c}" opacity=".85"/>`;
  // motif en zigzag kabyle
  let z = `M${f(-epaule * 1.2)},${f(haut + .88 * u)}`; for (let i = 0; i < 18; i++) z += ` l${f(epaule * 2.4 / 18 / 2)},${f((i % 2 ? .06 : -.06) * u)} l${f(epaule * 2.4 / 18 / 2)},${f((i % 2 ? -.06 : .06) * u)}`;
  s += `<path d="${z}" stroke="#6a1a12" stroke-width="${f(u * .02)}" fill="none" opacity=".8"/>`;
  // déchirures et trous
  for (let i = 0; i < 5; i++) { const x = (r() - .5) * epaule * 1.6, y = haut + (.35 + r() * .8) * u; s += `<path d="M${f(x)},${f(y)} l${f(.04 * u)},${f(.09 * u)} l${f(-.02 * u)},${f(.06 * u)} l${f(.05 * u)},${f(.08 * u)} l${f(-.08 * u)},${f(-.05 * u)} Z" fill="#050403"/>`; }
  s += `<rect x="${f(-epaule * 1.2)}" y="${f(haut)}" width="${f(epaule * 2.4)}" height="${f(bas - haut)}" fill="url(#${pid}rbs)"/></g>`;
  return { defs: C.lineaire(`${pid}rb`, [[0, '#2c2520'], [1, '#100d0b']]) + C.lineaire(`${pid}rbs`, [[0, '#000', .7], [.25, '#000', 0], [.75, '#000', 0], [1, '#000', .75]], 0, 0, 1, 0) + `<clipPath id="${pid}rc"><path d="${corps}"/></clipPath>`, svg: s };
}

// clignotement « mauvais signal » : le corps disparaît par à-coups, se décale, laisse un fantôme
function clignote(t, seed, force = 1) {
  const q = Math.floor(t * 24), h = C.hash(q, 900 + seed), burst = C.hash(Math.floor(t * 3), 950 + seed) < .55 * force;
  if (!burst) return { op: 1, dx: 0, fantome: false };
  return { op: h < .35 ? 0 : h < .55 ? .3 : 1, dx: (C.hash(q, 960 + seed) - .5) * .25, fantome: h > .8 };
}

function ghoula(x, y, echelle = 1, t = 0, o = {}) {
  const pid = 'gh' + (o.id ?? 0) + '_', u = 170 * echelle, E = C.etat(t, o, 17), vue = o.vue || 'buste';
  const H = tete(pid, u, t, o, E);
  const respK = E.resp * .015;
  const sauts = C.saccade(t, 40, o.tremble ? o.tremble * 1.2 : 0);
  if (vue === 'quatrePattes') {
    const q = quatrePattes(pid, x, y, u, t, o, E, H), cl = o.clignote ? clignote(t, o.id ?? 0, o.clignote) : null;
    return cl ? `<g opacity="${f(cl.op)}" transform="translate(${f(cl.dx * u)},0)">${q}</g>${cl.fantome ? `<g opacity=".3" transform="translate(${f(-cl.dx * 3 * u)},0)">${q}</g>` : ''}` : q;
  }
  const pied = vue === 'pied';
  // repère : (0,0) = ancrage ; épaules, cou, tête
  const epY = pied ? -3.9 * u : -1.35 * u, basBuste = pied ? 0 : 0;
  const cou0 = epY + .05 * u, cou1 = epY - .5 * u;               // cou trop long (0,5)
  const teteY = cou1 - 1.12 * u - (E.open * .0);                  // sommet du crâne
  const robe = robeKabyle(pid, u, epY, pied ? 0 : basBuste + .2 * u, .62 * u);
  const cheveuxA = C.meches(mechesArriere(), u, t, CHEV, { reflet: '#b9b4a4', refletOp: .25, amp: .03 });
  const cheveuxF = C.meches(mechesAvant(), u, t, CHEV, { reflet: '#c9c4b4', refletOp: .3, trait: '#1a1916' });
  const cou = `<path d="M${f(-.15 * u)},${f(cou1 + .1 * u)} C${f(-.12 * u)},${f(cou1 + .3 * u)} ${f(-.18 * u)},${f(cou0 - .05 * u)} ${f(-.3 * u)},${f(cou0 + .06 * u)} L${f(.3 * u)},${f(cou0 + .06 * u)} C${f(.18 * u)},${f(cou0 - .05 * u)} ${f(.12 * u)},${f(cou1 + .3 * u)} ${f(.15 * u)},${f(cou1 + .1 * u)}Z" fill="url(#${pid}cg)"/>`
    + `<path d="M${f(-.06 * u)},${f(cou1 + .2 * u)} Q${f(-.09 * u)},${f(cou0 - .1 * u)} ${f(-.16 * u)},${f(cou0)}M${f(.06 * u)},${f(cou1 + .2 * u)} Q${f(.09 * u)},${f(cou0 - .1 * u)} ${f(.16 * u)},${f(cou0)}" stroke="#0a0a08" stroke-opacity=".5" stroke-width="${f(u * .012)}" fill="none"/>`
    + `<ellipse cx="0" cy="${f(cou1 + .18 * u)}" rx="${f(.22 * u)}" ry="${f(.12 * u)}" fill="#000" opacity=".7" filter="url(#${pid}fb)"/>`;   // ombre sous le menton
  // bras (vue pied : jusqu'aux genoux ; vue buste avec mains : griffes levées près du visage)
  let bras = '', mains = '';
  const pc = PEAU.moyen;
  if (pied) {
    for (const s of [-1, 1]) {
      const sx = s * .6 * u, sy = epY + .15 * u, hx = s * (.82 * u + Math.sin(t * .8 + s) * .04 * u), hy = -1.75 * u;  // mains au niveau des genoux
      bras += `<path d="${C.effile([sx, sy], [s * .78 * u, epY + 1 * u], [s * .85 * u, -2.6 * u], [hx, hy], .2 * u, .1 * u, 14, 1)}" fill="#1a1612" stroke="#050404" stroke-width="${f(u * .01)}"/>`;
      mains += C.main(pid, hx, hy, u, 180 + s * 8, { peau: pc, t, pli: .35 + .1 * Math.sin(t * 1.5 + s), cote: -s });
    }
  } else if (o.mains !== false) {
    const lev = o.mains ? 1 : 0;
    if (lev) for (const s of [-1, 1]) {
      const hx = s * .72 * u, hy = cou1 + .55 * u + Math.sin(t * 1.1 + s) * .03 * u;
      bras += `<path d="${C.effile([s * .5 * u, epY + .2 * u], [s * 1.0 * u, epY + .75 * u], [s * 1.0 * u, hy + .55 * u], [hx, hy + .1 * u], .2 * u, .1 * u, 14, 1)}" fill="#15110e" stroke="#050404" stroke-width="${f(u * .01)}"/>`;
      mains += C.main(pid, hx, hy, u, -s * 38, { peau: pc, t, pli: .75 + .15 * Math.sin(t * 2 + s), cote: s, inverse: s > 0 });
    }
  }
  const bodyY = E.resp * -.01 * u;
  const teteG = `<g transform="translate(${f(sauts[0] * 4)},${f(teteY - E.resp * .012 * u)}) rotate(${f(E.rot)} 0 ${f(1.2 * u)}) scale(${f(1 + respK * .3)})">
      ${H.svg}${calotte(u).replace('PID', pid)}${cheveuxF}</g>`;
  const fadeY0 = pied ? epY + .8 * u : epY + .5 * u, fadeY1 = pied ? 0 : .1 * u;
  const cl = o.clignote ? clignote(t, o.id ?? 0, o.clignote) : null;
  let corps = `<g transform="translate(0,${f(bodyY)}) scale(${f(1 + respK)},1)">${robe.svg}</g>${bras}`;
  if (cl) corps = `<g opacity="${f(cl.op)}" transform="translate(${f(cl.dx * u)},0)">${corps}</g>${cl.fantome ? `<g opacity=".35" transform="translate(${f(-cl.dx * 2.5 * u)},0)">${corps}</g>` : ''}`;
  if (cl && cl.op < .5) mains = `<g opacity="${f(cl.op)}">${mains}</g>`;
  return `<g transform="${C.transfo(x, y, E, teteY + .7 * u)}"><defs>${H.defs}${robe.defs}${C.defsMain(pid)}${C.fondu(pid, fadeY0, fadeY1, pied ? .3 : 0)}
      ${C.lineaire(`${pid}cg`, [[0, '#3c3e34'], [.5, '#5c5e50'], [1, '#2a2b24']], 0, 0, 1, 0)}</defs>
    <g transform="translate(${f(sauts[0] * 4)},${f(teteY)}) rotate(${f(E.rot * .5)} 0 ${f(1.2 * u)})">${masse(u)}${cheveuxA}</g>
    <g mask="url(#${pid}fd)">${corps}${cou}</g>
    ${teteG}
    ${mains}</g>`;
}

// vue à quatre pattes, de face (elle rampe vers la caméra)
function quatrePattes(pid, x, y, u, t, o, E, H) {
  // reptation « araignée » : coudes pointus plus hauts que la tête, mains qui avancent une par une,
  // genoux repliés derrière, dos voûté avec la colonne qui ressort, tête qui tressaute
  const ph = t * 2.6, sac = C.saccade(t, 90, .8);
  const teteY = -1.45 * u + Math.abs(Math.sin(ph)) * .06 * u + sac[1] * .02 * u;
  const os = '#6e7264', osS = '#2a2c24';
  let s = '';
  // jambes repliées derrière (genoux hauts, pieds traînants), plus sombres car dans l'ombre du dos
  for (const sd of [-1, 1]) {
    const kp = Math.sin(ph + (sd > 0 ? 0 : Math.PI)) * .08 * u;
    s += `<path d="${C.effile([sd * .35 * u, -1.15 * u], [sd * 1.1 * u, -2.0 * u - kp], [sd * 1.55 * u, -1.9 * u - kp], [sd * 1.75 * u, -.9 * u], .2 * u, .08 * u, 12, 1)}" fill="#141210" stroke="#050404" stroke-width="${f(u * .01)}"/>`;
    s += `<circle cx="${f(sd * 1.45 * u)}" cy="${f(-1.98 * u - kp)}" r="${f(.07 * u)}" fill="#1e1c18"/>`;
  }
  // dos voûté : robe déchirée tendue sur la colonne
  const r = C.rng(64), dos = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * (i / 16); dos.push([-Math.cos(a) * 1.0 * u, -1.15 * u - Math.sin(a) * .75 * u + (i % 2 ? (r() * .06) * u : 0)]); }
  dos.push([.9 * u, -.95 * u]); for (let i = 0; i < 9; i++) dos.push([(.8 - i * .2) * u, (-.95 + (i % 2 ? .12 : 0) + r() * .05) * u]);
  s += `<path d="${C.lisse(dos)}" fill="#171411" stroke="#050404" stroke-width="${f(u * .012)}"/>`;
  for (let i = 0; i < 6; i++) s += `<ellipse cx="0" cy="${f((-1.88 + i * .1) * u)}" rx="${f(.07 * u)}" ry="${f(.035 * u)}" fill="#2c2822" stroke="#050404" stroke-width="${f(u * .006)}"/>`;
  s += `<path d="M${f(-.7 * u)},${f(-1.5 * u)} q${f(.2 * u)},${f(.15 * u)} ${f(.3 * u)},${f(.4 * u)} M${f(.6 * u)},${f(-1.6 * u)} q${f(-.1 * u)},${f(.2 * u)} ${f(-.25 * u)},${f(.45 * u)}" stroke="#050404" stroke-width="${f(u * .014)}" fill="none" opacity=".7"/>`;
  // bras : épaule → coude pointu très haut → main posée en avant ; une main se lève pendant que l'autre tire le corps
  let bras = '';
  for (const sd of [-1, 1]) {
    const c = Math.sin(ph + (sd > 0 ? 0 : Math.PI)), lift = Math.max(0, c) * .35 * u, reach = (c > 0 ? c : c * .4) * .25 * u;
    const sx = sd * .5 * u, sy = -1.05 * u, ex = sd * (1.3 * u + lift * .2), ey = -1.85 * u - lift * .6, hx = sd * (1.0 * u + reach * .3), hy = -.02 * u - lift + reach * .3;
    bras += `<path d="${C.effile([sx, sy], [sd * .9 * u, sy - .4 * u], [ex - sd * .1 * u, ey + .05 * u], [ex, ey], .2 * u, .12 * u, 10, 0)}" fill="#1a1613" stroke="#050404" stroke-width="${f(u * .01)}"/>`;
    bras += `<path d="${C.effile([ex, ey], [ex + sd * .05 * u, ey + .4 * u], [hx + sd * .1 * u, hy - .5 * u], [hx, hy - .12 * u], .11 * u, .07 * u, 12, 0)}" fill="${os}" stroke="${osS}" stroke-width="${f(u * .01)}"/>`;
    bras += `<path d="M${f(ex)},${f(ey + .15 * u)} Q${f(ex + sd * .02 * u)},${f((ey + hy) / 2)} ${f(hx + sd * .03 * u)},${f(hy - .3 * u)}" stroke="${osS}" stroke-width="${f(u * .008)}" fill="none" opacity=".8"/>`;
    bras += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(.075 * u)}" fill="${os}" stroke="${osS}" stroke-width="${f(u * .01)}"/>`;
    bras += C.main(pid, hx, hy, u, 180 - sd * 25, { peau: PEAU.moyen, t, pli: c > 0 ? .9 : .45, cote: -sd });
  }
  const cheveux = C.meches(mechesArriere().map(m => ({ ...m, e: [m.e[0] * 1.15, m.e[1] + .1] })), u, t, CHEV, { reflet: '#b9b4a4', refletOp: .25, amp: .05 });
  return `<g transform="${C.transfo(x, y, E, -1.0 * u)}"><defs>${H.defs}${C.defsMain(pid)}</defs>
    <ellipse cx="0" cy="${f(.02 * u)}" rx="${f(1.7 * u)}" ry="${f(.14 * u)}" fill="#000" opacity=".6"/>
    ${s}
    <g transform="translate(${f(sac[0] * .03 * u)},${f(teteY)})">${cheveux}</g>
    ${bras}
    <g transform="translate(${f(sac[0] * .03 * u)},${f(teteY)}) rotate(${f(E.rot + 10 * Math.sin(t * .5) + sac[2] * 9)} 0 ${f(.6 * u)})">${H.svg}${C.meches(mechesAvant(), u, t, CHEV, { trait: '#1a1916' })}</g></g>`;
}

module.exports = { ghoula };
