// =====================================================================
//  ZEYRO — héros récurrent (ado de 15 ans)
//  heros(x, y, echelle, t, options) → string SVG
//   x, y    : 'buste' → bas du buste ; 'pied' / 'dos' / 'profil' → milieu des pieds ; 'fps' → bas-centre de l'écran
//   options : id, vue ('buste'|'pied'|'dos'|'profil'|'fps'),
//             expr ('neutre'|'inquiet'|'terrifie'|'determine'|'soulage'),
//             regard [x,y] (-1..1, CLAMPÉ : la pupille ne sort jamais de l'œil),
//             pose (0..7, vue 'dos' : pose du cycle de course ; sinon calculée depuis t),
//             lampe (bool, défaut true), faisceau (bool), respire (bool)
//  faisceauFps(echelle, t) → { d, lx, ly } : cône de la lampe en vue 1re personne (pour masquer un décor)
// =====================================================================
'use strict';
const C = require('./communs');
const { f } = C;

const COL = { peau: '#c89a6a', peauC: '#ddb284', peauS: '#8a6140', chev: '#0d0b0b', sweat: '#17181c', sweatC: '#2a2c33', cordon: '#f2f2f2', sac: '#d8641a', sacS: '#8a3a0c', jean: '#1f2a44', jeanC: '#2f3d60', basket: '#f4f4f2', semelle: '#c9c9c4' };

// ---------- visage de face ----------
const EXPR = {
  //            ouv. œil, pupille, sourcil intérieur (haut +), sourcil extérieur, bouche
  neutre:    { oeil: 1, pup: 1, si: 0, se: 0, bouche: 'neutre' },
  inquiet:   { oeil: 1.15, pup: .9, si: .06, se: -.01, bouche: 'inquiet' },
  terrifie:  { oeil: 1.6, pup: .45, si: .1, se: .05, bouche: 'cri', sueur: true, pale: .25 },
  determine: { oeil: .75, pup: 1, si: -.05, se: .02, bouche: 'ferme' },
  soulage:   { oeil: .55, pup: 1, si: .03, se: .03, bouche: 'sourire' },
  // nonchalance : paupières lourdes, un sourcil qui se lève, sourire en coin
  blase:     { oeil: .58, pup: 1, si: -.01, se: -.02, bouche: 'coin', leve: .05, lourd: true },
  baille:    { oeil: .2, pup: 1, si: .04, se: .02, bouche: 'baille', lourd: true },
  narquois:  { oeil: .7, pup: 1, si: -.02, se: 0, bouche: 'coin', leve: .08, lourd: true },
  dort:      { oeil: .06, pup: 1, si: .01, se: 0, bouche: 'neutre', lourd: true },
};

function oeilHumain(pid, cx, cy, cote, u, e, regard, t) {
  const w = .2 * u, h = .1 * u * e.oeil, ir = .046 * u * Math.min(1, .8 + e.oeil * .2) * (e.oeil > 1.3 ? .7 : 1), pr = ir * .48 * e.pup;
  // CLAMP : le centre de l'iris reste dans l'ellipse (demi-axes de l'œil − rayon de l'iris)
  const ax = Math.max(0, w / 2 - ir * 1.05), ay = Math.max(0, h * .5 - ir * .55);
  let gx = C.clamp(regard[0], -3, 3) * ax, gy = C.clamp(regard[1], -3, 3) * ay;
  const n = Math.hypot(ax ? gx / ax : 0, ay ? gy / ay : 0); if (n > 1) { gx /= n; gy /= n; }
  const cl = `${pid}oe${cote > 0 ? 'd' : 'g'}`;
  const forme = `M${f(-w / 2)},0 C${f(-w * .3)},${f(-h * .95)} ${f(w * .3)},${f(-h * .95)} ${f(w / 2)},${f(-h * .1)} C${f(w * .3)},${f(h * .75)} ${f(-w * .3)},${f(h * .75)} ${f(-w / 2)},0Z`;
  return `<g transform="translate(${f(cx)},${f(cy)}) scale(${cote},1)"><defs><clipPath id="${cl}"><path d="${forme}"/></clipPath></defs>
    <path d="${forme}" fill="#f2ede4"/>
    <g clip-path="url(#${cl})"><g transform="scale(${cote},1)">
      <circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir)}" fill="url(#${pid}iris)"/>
      <circle cx="${f(gx)}" cy="${f(gy)}" r="${f(pr)}" fill="#050403"/>
      <circle cx="${f(gx - ir * .35)}" cy="${f(gy - ir * .35)}" r="${f(ir * .22)}" fill="#fff"/></g>
      <path d="M${f(-w)},${f(-h * 1.4)} L${f(w)},${f(-h * 1.4)} L${f(w)},${f(-h * .55)} Q0,${f(-h * .25)} ${f(-w)},${f(-h * .55)}Z" fill="#000" opacity=".22"/></g>
    <path d="M${f(-w / 2)},0 C${f(-w * .3)},${f(-h * .95)} ${f(w * .3)},${f(-h * .95)} ${f(w / 2)},${f(-h * .1)}" fill="none" stroke="#1a0f08" stroke-width="${f(u * (e.lourd ? .026 : .018))}" stroke-linecap="round"/>
    ${e.lourd ? `<path d="M${f(-w * .55)},${f(-h * .3)} C${f(-w * .3)},${f(-h * 1.05 - .05 * u)} ${f(w * .3)},${f(-h * 1.05 - .05 * u)} ${f(w * .55)},${f(-h * .4)}" fill="none" stroke="#7a5030" stroke-width="${f(u * .01)}" opacity=".7"/>` : ''}
    <path d="M${f(w * .45)},${f(-h * .25)} l${f(w * .1)},${f(-h * .25)}" stroke="#1a0f08" stroke-width="${f(u * .012)}" stroke-linecap="round"/></g>`;
}

function sourcil(cx, cy, cote, u, e) {
  const lv = cote > 0 ? (e.leve || 0) : 0;
  const yi = cy - (.11 + e.si + lv * .6) * u, ye = cy - (.12 + e.se + lv) * u;
  return `<path d="${C.effile([cx + cote * .12 * u, ye], [cx + cote * .05 * u, ye - .015 * u], [cx - cote * .03 * u, yi - .01 * u], [cx - cote * .09 * u, yi], .022 * u, .04 * u, 8, 1)}" fill="${COL.chev}"/>`;
}

function boucheHumaine(u, e, t) {
  const y = .86 * u;
  if ((e.parle || 0) > .08 && e.bouche !== 'cri' && e.bouche !== 'baille') {   // lip-sync
    const ov = C.clamp(e.parle, 0, 1) * .05 * u, dx = e.bouche === 'coin' ? .012 * u : 0;
    return `<path d="M${f(-.072 * u + dx)},${f(y)} Q${f(dx)},${f(y - .012 * u)} ${f(.075 * u + dx)},${f(y - (dx ? .015 * u : 0))} Q${f(dx)},${f(y + ov * 2)} ${f(-.072 * u + dx)},${f(y)}Z" fill="#2a0c0a" stroke="#3a1a10" stroke-width="${f(u * .014)}"/><path d="M${f(-.04 * u + dx)},${f(y + .002 * u)} q${f(.04 * u)},${f(.01 * u)} ${f(.08 * u)},0" stroke="#f2ede4" stroke-width="${f(u * .012)}" fill="none"/>`;
  }
  switch (e.bouche) {
    case 'cri': { const o = .07 + .015 * Math.sin(t * 9); return `<ellipse cx="0" cy="${f(y + .02 * u)}" rx="${f(.08 * u)}" ry="${f(o * u)}" fill="#2a0c0a"/><path d="M${f(-.06 * u)},${f(y - o * u * .6)} q${f(.06 * u)},${f(-.02 * u)} ${f(.12 * u)},0" stroke="#f2ede4" stroke-width="${f(u * .02)}" fill="none"/><ellipse cx="0" cy="${f(y + (o - .02) * u)}" rx="${f(.045 * u)}" ry="${f(.02 * u)}" fill="#8a3a3a"/>`; }
    case 'inquiet': return `<path d="M${f(-.07 * u)},${f(y + .01 * u)} q${f(.035 * u)},${f(-.025 * u)} ${f(.07 * u)},0 t${f(.07 * u)},0" stroke="#3a1a10" stroke-width="${f(u * .016)}" fill="none" stroke-linecap="round"/>`;
    case 'ferme': return `<path d="M${f(-.08 * u)},${f(y + .01 * u)} L${f(.08 * u)},${f(y)}" stroke="#3a1a10" stroke-width="${f(u * .02)}" stroke-linecap="round"/><path d="M${f(-.04 * u)},${f(y + .04 * u)} l${f(.08 * u)},0" stroke="#000" stroke-opacity=".2" stroke-width="${f(u * .01)}"/>`;
    case 'coin': return `<path d="M${f(-.075 * u)},${f(y + .01 * u)} Q${f(.01 * u)},${f(y + .02 * u)} ${f(.08 * u)},${f(y - .03 * u)}" stroke="#3a1a10" stroke-width="${f(u * .017)}" fill="none" stroke-linecap="round"/><path d="M${f(.08 * u)},${f(y - .03 * u)} q${f(.015 * u)},${f(-.005 * u)} ${f(.02 * u)},${f(-.02 * u)}" stroke="#6a3a1a" stroke-width="${f(u * .01)}" fill="none" stroke-linecap="round"/>`;
    case 'baille': { const o = .09 + .02 * Math.sin(t * 2); return `<ellipse cx="0" cy="${f(y + .02 * u)}" rx="${f(.07 * u)}" ry="${f(o * u)}" fill="#2a0c0a" stroke="#3a1a10" stroke-width="${f(u * .012)}"/><ellipse cx="0" cy="${f(y + (o - .015) * u)}" rx="${f(.045 * u)}" ry="${f(.025 * u)}" fill="#8a3a3a"/><path d="M${f(-.05 * u)},${f(y + .02 * u - o * u * .85)} q${f(.05 * u)},${f(-.01 * u)} ${f(.1 * u)},0" stroke="#f2ede4" stroke-width="${f(u * .016)}" fill="none"/>`; }
    case 'sourire': return `<path d="M${f(-.08 * u)},${f(y - .01 * u)} Q0,${f(y + .05 * u)} ${f(.08 * u)},${f(y - .01 * u)}" stroke="#3a1a10" stroke-width="${f(u * .018)}" fill="none" stroke-linecap="round"/>`;
    default: return `<path d="M${f(-.07 * u)},${f(y)} Q0,${f(y + .012 * u)} ${f(.07 * u)},${f(y)}" stroke="#3a1a10" stroke-width="${f(u * .017)}" fill="none" stroke-linecap="round"/>`;
  }
}

// cheveux noirs courts en épis
function cheveuxFace(u, t, o = {}) {
  const bonnet = o.bonnet ? (() => { const b = o.bonnet, dy = -(1 - b) * 1.4 * u, rot = (1 - b) * -25;   // bonnet noir (1 = enfoncé, 0 = arraché vers le haut)
    const dome = C.lisse([[-.56 * u, .34 * u], [-.58 * u, .02 * u], [-.36 * u, -.24 * u], [0, -.31 * u], [.36 * u, -.24 * u], [.58 * u, .02 * u], [.56 * u, .34 * u]]);
    return `<g transform="translate(0,${f(dy)}) rotate(${f(rot)} 0 0)" opacity="${f(Math.min(1, b * 1.5))}"><path d="${dome}Z" fill="#17181d" stroke="#000" stroke-width="${f(u * .012)}"/>`
      + Array.from({ length: 9 }, (_, k) => `<path d="M${f((-.4 + k * .1) * u)},${f(.2 * u)} Q${f((-.4 + k * .1) * u * .9)},${f(-.1 * u)} ${f((-.4 + k * .1) * u * .5)},${f(-.27 * u)}" stroke="#2a2c33" stroke-width="${f(u * .012)}" fill="none"/>`).join('')
      + `<path d="M${f(-.6 * u)},${f(.16 * u)} Q0,${f(.08 * u)} ${f(.6 * u)},${f(.16 * u)} L${f(.6 * u)},${f(.38 * u)} Q0,${f(.3 * u)} ${f(-.6 * u)},${f(.38 * u)}Z" fill="#22242a" stroke="#000" stroke-width="${f(u * .012)}"/></g>`; })() : '';
  if (o.rase) {   // coupe massacrée aux ciseaux : duvet ras irrégulier, trous où ça a coupé à blanc, quelques épis rescapés
    const cap = C.lisse([[-.52 * u, .44 * u], [-.54 * u, .16 * u], [-.38 * u, -.02 * u], [0, -.06 * u], [.38 * u, -.02 * u], [.54 * u, .16 * u], [.52 * u, .44 * u], [.45 * u, .3 * u], [.3 * u, .2 * u], [.12 * u, .15 * u], [-.06 * u, .17 * u], [-.28 * u, .19 * u], [-.45 * u, .3 * u]]);
    // une seule « tranchée » rasée à blanc en diagonale (le coup de ciseaux) + petite entaille
    const tranchee = `<path d="M${f(-.3 * u)},${f(.02 * u)} Q${f(-.05 * u)},${f(-.07 * u)} ${f(.22 * u)},${f(.1 * u)} L${f(.19 * u)},${f(.17 * u)} Q${f(-.05 * u)},${f(.02 * u)} ${f(-.31 * u)},${f(.09 * u)}Z" fill="${COL.peauC}"/><path d="M${f(.02 * u)},${f(.03 * u)} l${f(.06 * u)},${f(.025 * u)}" stroke="#b02a2a" stroke-width="${f(u * .01)}" stroke-linecap="round"/>`;
    const epis = [[-.44, .22, .07], [.4, .12, .08], [.1, -.03, .05]].map(([x, y, h], k) => `<path d="M${f((x - .03) * u)},${f(y * u + .02 * u)} L${f((x + .01) * u + Math.sin(t * 3 + k) * .006 * u)},${f((y - h) * u)} L${f((x + .03) * u)},${f(y * u + .02 * u)}Z" fill="#1a1614"/>`).join('');
    const duvet = Array.from({ length: 40 }, (_, k) => { const a = C.hash(k, 7) * 2 - 1, r = C.hash(k, 8); const x = a * .46 * u, y = (r * .34 + Math.abs(a) * .12) * u; return `<path d="M${f(x)},${f(y)} l${f(.012 * u)},${f(-.02 * u)}" stroke="#4a403a" stroke-width="${f(u * .006)}" opacity=".6"/>`; }).join('');
    const trous = tranchee;
    return `<path d="${cap}" fill="#1c1816" opacity=".93"/>${duvet}${trous}${epis}${bonnet}`;
  }
  if (bonnet) return bonnet;
  const pts = [[-.52, .5], [-.55, .2], [-.62, .05], [-.48, -.02], [-.5, -.2], [-.32, -.14], [-.3, -.34], [-.14, -.2], [-.05, -.38], [.06, -.2], [.2, -.36], [.25, -.16], [.42, -.28], [.42, -.08], [.6, -.06], [.52, .12], [.58, .28], [.5, .45],
    [.46, .28], [.36, .3], [.32, .16], [.2, .28], [.12, .14], [0, .26], [-.1, .14], [-.2, .28], [-.3, .16], [-.38, .3], [-.47, .26]];
  return `<path d="${C.poly(pts.map(p => [p[0] * u, p[1] * u + Math.sin(t * 2 + p[0] * 9) * u * .003]))}" fill="${COL.chev}" stroke="#000" stroke-width="${f(u * .01)}" stroke-linejoin="round"/>`
    + `<path d="M${f(-.3 * u)},${f(-.1 * u)} l${f(.15 * u)},${f(.1 * u)} M${f(.05 * u)},${f(-.15 * u)} l${f(.1 * u)},${f(.12 * u)}" stroke="#3a3f4a" stroke-width="${f(u * .015)}" stroke-linecap="round"/>`;
}

function teteFace(pid, u, t, o) {
  const e = { ...(EXPR[o.expr] || EXPR.neutre), parle: o.parle || 0 }, regard = o.regard || [0, 0];
  const d = C.lisse([[0, 0], [.36 * u, .07 * u], [.5 * u, .4 * u], [.47 * u, .72 * u], [.34 * u, .98 * u], [.14 * u, 1.1 * u], [0, 1.13 * u], [-.14 * u, 1.1 * u], [-.34 * u, .98 * u], [-.47 * u, .72 * u], [-.5 * u, .4 * u], [-.36 * u, .07 * u]]);
  let sueur = '';
  if (e.sueur) for (let i = 0; i < 3; i++) { const k = (t * .5 + i * .33) % 1, sx = [-.38, .4, .3][i] * u, sy = (.25 + k * .5) * u; sueur += `<path d="M${f(sx)},${f(sy - .04 * u)} q${f(.02 * u)},${f(.04 * u)} 0,${f(.055 * u)} q${f(-.02 * u)},${f(-.015 * u)} 0,${f(-.055 * u)}Z" fill="#cfe6ff" opacity="${f(.9 - k * .5)}" stroke="#7aa0c8" stroke-width="${f(u * .004)}"/>`; }
  return {
    defs: C.radial(`${pid}sk`, [[0, COL.peauC], [.65, COL.peau], [1, COL.peauS]], { cx: .42, cy: .4, r: .62 }) + C.radial(`${pid}iris`, [[0, '#9a6a3a'], [.7, '#4a2e1a'], [1, '#1a0e06']]) + C.lineaire(`${pid}ombre`, [[0, '#2a1004', 0], [.55, '#2a1004', .05], [1, '#2a1004', .45]], 0, 0, 1, 0) + `<clipPath id="${pid}hc"><path d="${d}"/></clipPath>`,
    svg: `<ellipse cx="${f(-.5 * u)}" cy="${f(.6 * u)}" rx="${f(.07 * u)}" ry="${f(.11 * u)}" fill="${COL.peau}" stroke="#2a1608" stroke-width="${f(u * .01)}"/><ellipse cx="${f(.5 * u)}" cy="${f(.6 * u)}" rx="${f(.07 * u)}" ry="${f(.11 * u)}" fill="${COL.peau}" stroke="#2a1608" stroke-width="${f(u * .01)}"/>
      <path d="${d}" fill="url(#${pid}sk)" stroke="#2a1608" stroke-width="${f(u * .012)}"/>
      <g clip-path="url(#${pid}hc)"><rect x="${f(-.6 * u)}" y="0" width="${f(1.2 * u)}" height="${f(1.2 * u)}" fill="url(#${pid}ombre)"/>
        ${e.pale ? `<path d="${d}" fill="#d8e0f0" opacity="${e.pale}"/>` : ''}
        <ellipse cx="${f(-.25 * u)}" cy="${f(.75 * u)}" rx="${f(.07 * u)}" ry="${f(.04 * u)}" fill="#b0603a" opacity=".25"/><ellipse cx="${f(.25 * u)}" cy="${f(.75 * u)}" rx="${f(.07 * u)}" ry="${f(.04 * u)}" fill="#b0603a" opacity=".25"/></g>
      ${o.clin ? `<path d="M${f(-.31 * u)},${f(.57 * u)} Q${f(-.2 * u)},${f(.62 * u)} ${f(-.09 * u)},${f(.56 * u)}" stroke="#1a0e06" stroke-width="${f(u * .022)}" fill="none" stroke-linecap="round"/>` : oeilHumain(pid, -.2 * u, .56 * u, -1, u, e, regard, t)}${oeilHumain(pid, .2 * u, .56 * u, 1, u, e, regard, t)}
      ${sourcil(-.2 * u, .56 * u, -1, u, e)}${sourcil(.2 * u, .56 * u, 1, u, e)}
      <path d="M${f(-.01 * u)},${f(.62 * u)} Q${f(-.05 * u)},${f(.72 * u)} ${f(-.03 * u)},${f(.75 * u)} Q0,${f(.77 * u)} ${f(.035 * u)},${f(.74 * u)}" fill="none" stroke="#6a3a1a" stroke-width="${f(u * .013)}" stroke-linecap="round"/>
      ${boucheHumaine(u, e, t)}${sueur}${cheveuxFace(u, t, o)}`,
  };
}

// ---------- torse de face (sweat noir, capuche, cordons, bretelles orange) ----------
function torseFace(pid, u, y0, y1, t, galbe = false) {
  const ep = .78 * u;
  // galbe (vue en pied) : épaules tombantes arrondies, cage thoracique, taille un peu plus fine → silhouette moins « boîte »
  const corps = galbe
    ? `M${f(-.2 * u)},${f(y0)} Q${f(-.56 * u)},${f(y0 - .02 * u)} ${f(-.74 * u)},${f(y0 + .2 * u)} C${f(-.84 * u)},${f(y0 + .4 * u)} ${f(-.8 * u)},${f(y0 + .95 * u)} ${f(-.72 * u)},${f(y0 + 1.35 * u)} Q${f(-.66 * u)},${f(y1 - .4 * u)} ${f(-.7 * u)},${f(y1)} L${f(.7 * u)},${f(y1)} Q${f(.66 * u)},${f(y1 - .4 * u)} ${f(.72 * u)},${f(y0 + 1.35 * u)} C${f(.8 * u)},${f(y0 + .95 * u)} ${f(.84 * u)},${f(y0 + .4 * u)} ${f(.74 * u)},${f(y0 + .2 * u)} Q${f(.56 * u)},${f(y0 - .02 * u)} ${f(.2 * u)},${f(y0)}Z`
    : `M${f(-.2 * u)},${f(y0)} Q${f(-ep * .8)},${f(y0 + .02 * u)} ${f(-ep)},${f(y0 + .3 * u)} L${f(-ep * 1.02)},${f(y1)} L${f(ep * 1.02)},${f(y1)} L${f(ep)},${f(y0 + .3 * u)} Q${f(ep * .8)},${f(y0 + .02 * u)} ${f(.2 * u)},${f(y0)}Z`;
  const pecs = galbe ? `<path d="M${f(-.5 * u)},${f(y0 + .75 * u)} Q${f(-.25 * u)},${f(y0 + .88 * u)} ${f(-.05 * u)},${f(y0 + .8 * u)} M${f(.5 * u)},${f(y0 + .75 * u)} Q${f(.25 * u)},${f(y0 + .88 * u)} ${f(.05 * u)},${f(y0 + .8 * u)}" stroke="#08090b" stroke-width="${f(u * .014)}" fill="none" opacity=".6"/>
    <path d="M${f(-.72 * u)},${f(y0 + .25 * u)} Q${f(-.6 * u)},${f(y0 + .35 * u)} ${f(-.6 * u)},${f(y0 + .6 * u)} M${f(.72 * u)},${f(y0 + .25 * u)} Q${f(.6 * u)},${f(y0 + .35 * u)} ${f(.6 * u)},${f(y0 + .6 * u)}" stroke="#08090b" stroke-width="${f(u * .014)}" fill="none" opacity=".7"/>` : '';
  return `<path d="${corps}" fill="url(#${pid}sw)" stroke="#050506" stroke-width="${f(u * .012)}"/>${pecs}
    <path d="M${f(-.42 * u)},${f(y0 + .05 * u)} C${f(-.45 * u)},${f(y0 - .2 * u)} ${f(.45 * u)},${f(y0 - .2 * u)} ${f(.42 * u)},${f(y0 + .05 * u)} Q0,${f(y0 + .35 * u)} ${f(-.42 * u)},${f(y0 + .05 * u)}Z" fill="${COL.sweatC}" stroke="#050506" stroke-width="${f(u * .012)}"/>
    ${[-1, 1].map(s => `<path d="M${f(s * .1 * u)},${f(y0 + .18 * u)} q${f(s * .02 * u)},${f(.3 * u)} ${f(s * -.01 * u + Math.sin(t * 2 + s) * .01 * u)},${f(.55 * u)}" stroke="${COL.cordon}" stroke-width="${f(u * .022)}" fill="none" stroke-linecap="round"/><rect x="${f(s * .09 * u - .015 * u)}" y="${f(y0 + .72 * u)}" width="${f(.03 * u)}" height="${f(.06 * u)}" fill="#b8b8b8"/>`).join('')}
    ${[-1, 1].map(s => `<path d="M${f(s * .35 * u)},${f(y0 - .02 * u)} C${f(s * .5 * u)},${f(y0 + .1 * u)} ${f(s * .55 * u)},${f(y0 + .6 * u)} ${f(s * .5 * u)},${f(y1)}" stroke="${COL.sac}" stroke-width="${f(u * .11)}" fill="none"/><path d="M${f(s * .35 * u)},${f(y0 - .02 * u)} C${f(s * .5 * u)},${f(y0 + .1 * u)} ${f(s * .55 * u)},${f(y0 + .6 * u)} ${f(s * .5 * u)},${f(y1)}" stroke="${COL.sacS}" stroke-width="${f(u * .02)}" fill="none" transform="translate(${f(s * .045 * u)},0)"/><rect x="${f(s * .53 * u - .06 * u)}" y="${f(y0 + .55 * u)}" width="${f(.12 * u)}" height="${f(.06 * u)}" rx="${f(.01 * u)}" fill="#222" stroke="#888" stroke-width="${f(u * .006)}"/>`).join('')}`;
}

// lampe torche (repère : (0,0) = arrière, axe vers +x)
const lampe = (u, faisceau, pid) => `<g>${faisceau ? `<path d="M${f(.28 * u)},${f(-.05 * u)} L${f(3.2 * u)},${f(-.8 * u)} L${f(3.2 * u)},${f(.8 * u)} L${f(.28 * u)},${f(.05 * u)}Z" fill="url(#${pid}bm)"/>` : ''}
  <rect x="0" y="${f(-.045 * u)}" width="${f(.22 * u)}" height="${f(.09 * u)}" rx="${f(.02 * u)}" fill="#2a2a2e" stroke="#000" stroke-width="${f(u * .008)}"/><path d="M${f(.2 * u)},${f(-.06 * u)} L${f(.3 * u)},${f(-.08 * u)} L${f(.3 * u)},${f(.08 * u)} L${f(.2 * u)},${f(.06 * u)}Z" fill="#3a3a40" stroke="#000" stroke-width="${f(u * .008)}"/><ellipse cx="${f(.3 * u)}" cy="0" rx="${f(.015 * u)}" ry="${f(.075 * u)}" fill="#fff2c8"/></g>`;

const membre = (pts, w, col, bord = '#050506') => { const d = 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L'); return `<path d="${d}" stroke="${bord}" stroke-width="${f(w + w * .18)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };
const mainH = (x, y, u) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.075 * u)}" fill="${COL.peau}" stroke="#2a1608" stroke-width="${f(u * .01)}"/>`;
const basket = (x, y, u, s = 1) => `<path d="M${f(x - .13 * u * s)},${f(y)} Q${f(x - .14 * u * s)},${f(y - .12 * u)} ${f(x)},${f(y - .13 * u)} Q${f(x + .16 * u * s)},${f(y - .1 * u)} ${f(x + .16 * u * s)},${f(y)}Z" fill="${COL.basket}" stroke="#222" stroke-width="${f(u * .01)}"/><rect x="${f(x - .14 * u)}" y="${f(y - .03 * u)}" width="${f(.3 * u)}" height="${f(.035 * u)}" fill="${COL.semelle}"/>`;

// ---------- vues ----------
// buste « nonchalant » réaliste : épaules tombantes et asymétriques (une plus basse), bras le long du corps,
// capuche roulée derrière la nuque, plis du sweat, ombre sous la mâchoire, tête légèrement penchée
function torseBuste(pid, u, y0, y1, t) {
  const g = .07 * u;                      // l'épaule gauche (écran) tombe plus bas
  const P = (s, dy) => s < 0 ? dy + g : dy - g * .3;
  const contour = `M${f(-.2 * u)},${f(y0 - .02 * u)} C${f(-.45 * u)},${f(y0 + .02 * u + g * .5)} ${f(-.7 * u)},${f(y0 + .12 * u + g)} ${f(-.86 * u)},${f(y0 + .3 * u + g)}
    C${f(-1.0 * u)},${f(y0 + .45 * u + g)} ${f(-1.02 * u)},${f(y0 + .8 * u + g)} ${f(-1.0 * u)},${f(y0 + 1.1 * u)} L${f(-.98 * u)},${f(y1)} L${f(.98 * u)},${f(y1)} L${f(1.0 * u)},${f(y0 + 1.1 * u)}
    C${f(1.02 * u)},${f(y0 + .75 * u - g * .3)} ${f(.98 * u)},${f(y0 + .4 * u - g * .3)} ${f(.84 * u)},${f(y0 + .26 * u - g * .3)} C${f(.68 * u)},${f(y0 + .1 * u - g * .3)} ${f(.45 * u)},${f(y0 + .0 * u)} ${f(.2 * u)},${f(y0 - .02 * u)}Z`;
  let s = `<path d="${contour}" fill="url(#${pid}swb)" stroke="#050506" stroke-width="${f(u * .012)}"/>`;
  // ombrage volumique (bras plus sombres, lumière au centre du torse)
  s += `<path d="${contour}" fill="url(#${pid}swv)"/>`;
  // séparation bras / torse + plis d'aisselle
  for (const sd of [-1, 1]) {
    const ax = sd * .66 * u, ay = P(sd, y0 + .72 * u);
    s += `<path d="M${f(ax)},${f(ay)} C${f(sd * .64 * u)},${f(ay + .4 * u)} ${f(sd * .66 * u)},${f(y1 - .5 * u)} ${f(sd * .68 * u)},${f(y1)}" stroke="#040405" stroke-width="${f(u * .022)}" fill="none" opacity=".9"/>`;
    s += `<path d="M${f(ax)},${f(ay + .05 * u)} q${f(-sd * .15 * u)},${f(.12 * u)} ${f(-sd * .28 * u)},${f(.14 * u)} M${f(ax - sd * .02 * u)},${f(ay + .2 * u)} q${f(-sd * .12 * u)},${f(.08 * u)} ${f(-sd * .22 * u)},${f(.08 * u)}" stroke="#040405" stroke-width="${f(u * .012)}" fill="none" opacity=".7"/>`;
    s += `<path d="M${f(sd * .88 * u)},${f(P(sd, y0 + .45 * u))} q${f(sd * .05 * u)},${f(.2 * u)} ${f(sd * .02 * u)},${f(.45 * u)} M${f(sd * .82 * u)},${f(y1 - .6 * u)} q${f(sd * .08 * u)},${f(.05 * u)} ${f(sd * .14 * u)},${f(.02 * u)}" stroke="#3a3c46" stroke-width="${f(u * .012)}" fill="none" opacity=".6"/>`;
  }
  // capuche roulée derrière la nuque (volume au-dessus des épaules)
  s += `<path d="M${f(-.5 * u)},${f(y0 + .08 * u + g * .3)} C${f(-.62 * u)},${f(y0 - .25 * u)} ${f(.62 * u)},${f(y0 - .3 * u)} ${f(.52 * u)},${f(y0 + .05 * u)} Q${f(.3 * u)},${f(y0 + .3 * u)} 0,${f(y0 + .32 * u)} Q${f(-.3 * u)},${f(y0 + .3 * u)} ${f(-.5 * u)},${f(y0 + .08 * u + g * .3)}Z" fill="${COL.sweatC}" stroke="#050506" stroke-width="${f(u * .012)}"/>
    <path d="M${f(-.42 * u)},${f(y0 + .05 * u)} C${f(-.4 * u)},${f(y0 - .12 * u)} ${f(.4 * u)},${f(y0 - .16 * u)} ${f(.42 * u)},${f(y0 + .03 * u)}" stroke="#08080a" stroke-width="${f(u * .03)}" fill="none" opacity=".8"/>
    <path d="M${f(-.36 * u)},${f(y0 + .14 * u)} Q0,${f(y0 + .3 * u)} ${f(.36 * u)},${f(y0 + .12 * u)}" stroke="#4a4c56" stroke-width="${f(u * .012)}" fill="none" opacity=".7"/>`;
  // cordons (un plus long que l'autre) + bretelles du sac qui suivent la pente des épaules
  s += [-1, 1].map(sd => `<path d="M${f(sd * .1 * u)},${f(y0 + .2 * u)} q${f(sd * .02 * u)},${f(.3 * u)} ${f(sd * -.01 * u + Math.sin(t * 2 + sd) * .01 * u)},${f((sd < 0 ? .62 : .5) * u)}" stroke="${COL.cordon}" stroke-width="${f(u * .022)}" fill="none" stroke-linecap="round"/><rect x="${f(sd * .09 * u - .015 * u)}" y="${f(y0 + (sd < 0 ? .8 : .68) * u)}" width="${f(.03 * u)}" height="${f(.06 * u)}" fill="#b8b8b8"/>`).join('');
  s += [-1, 1].map(sd => { const d = `M${f(sd * .38 * u)},${f(P(sd, y0 + .05 * u))} C${f(sd * .58 * u)},${f(P(sd, y0 + .15 * u))} ${f(sd * .6 * u)},${f(y0 + .7 * u)} ${f(sd * .55 * u)},${f(y1)}`;
    return `<path d="${d}" stroke="${COL.sacS}" stroke-width="${f(u * .13)}" fill="none"/><path d="${d}" stroke="${COL.sac}" stroke-width="${f(u * .1)}" fill="none"/><path d="${d}" stroke="#ffb070" stroke-width="${f(u * .015)}" fill="none" opacity=".5" transform="translate(${f(-sd * .03 * u)},0)"/><rect x="${f(sd * .58 * u - .07 * u)}" y="${f(y0 + .95 * u)}" width="${f(.14 * u)}" height="${f(.05 * u)}" rx="${f(.01 * u)}" fill="#1a1a1e" stroke="#555" stroke-width="${f(u * .006)}"/>`; }).join('');
  return s;
}

function vueBuste(pid, x, y, u, t, o, E) {
  const tete = teteFace(pid, u, t, o), y0 = -1.35 * u;
  const teteY = y0 - .2 * u - 1.1 * u, pen = o.penche ?? 4;
  return `<g transform="translate(${f(x + E.dx)},${f(y + E.dy)})"><defs>${tete.defs}${C.lineaire(`${pid}sw`, [[0, COL.sweatC], [1, COL.sweat]])}
      ${C.lineaire(`${pid}swb`, [[0, '#2c2e36'], [.5, '#1c1d22'], [1, '#121316']])}${C.lineaire(`${pid}swv`, [[0, '#000', .55], [.22, '#000', .1], [.5, '#fff', .05], [.78, '#000', .1], [1, '#000', .6]], 0, 0, 1, 0)}
      ${C.radial(`${pid}cou`, [[0, '#2a1004', .55], [1, '#2a1004', 0]])}</defs>
    <g transform="scale(${f(1 + E.resp * .012)},1)">${torseBuste(pid, u, y0, .1 * u, t)}</g>
    <path d="M${f(-.15 * u)},${f(y0 - .32 * u)} C${f(-.16 * u)},${f(y0 - .1 * u)} ${f(-.18 * u)},${f(y0 + .05 * u)} ${f(-.22 * u)},${f(y0 + .12 * u)} L${f(.22 * u)},${f(y0 + .12 * u)} C${f(.18 * u)},${f(y0 + .05 * u)} ${f(.16 * u)},${f(y0 - .1 * u)} ${f(.15 * u)},${f(y0 - .32 * u)}Z" fill="${COL.peauS}"/>
    <ellipse cx="0" cy="${f(y0 - .26 * u)}" rx="${f(.2 * u)}" ry="${f(.1 * u)}" fill="url(#${pid}cou)"/>
    <path d="M${f(-.04 * u)},${f(y0 - .1 * u)} q${f(.03 * u)},${f(.1 * u)} ${f(.08 * u)},${f(.14 * u)}" stroke="#5a3a20" stroke-width="${f(u * .01)}" fill="none" opacity=".6"/>
    <g transform="translate(0,${f(teteY - E.resp * .01 * u)}) rotate(${f(E.rot + pen + Math.sin(t * .6) * 1.2)} 0 ${f(1.1 * u)})">${tete.svg}</g></g>`;
}

// main de face un peu plus détaillée : paume + doigts repliés + pouce (côté s = -1 gauche, 1 droite)
function mainDetail(x, y, u, s) {
  const p = `M${f(x - .07 * u)},${f(y - .06 * u)} Q${f(x - .09 * u)},${f(y + .08 * u)} ${f(x - .03 * u)},${f(y + .13 * u)} Q${f(x + .04 * u)},${f(y + .15 * u)} ${f(x + .07 * u)},${f(y + .08 * u)} L${f(x + .07 * u)},${f(y - .06 * u)}Z`;
  const pouce = `M${f(x + s * .06 * u)},${f(y - .03 * u)} q${f(s * .05 * u)},${f(.03 * u)} ${f(s * .03 * u)},${f(.09 * u)}`;
  return `<path d="${p}" fill="${COL.peau}" stroke="#2a1608" stroke-width="${f(u * .01)}"/><path d="${pouce}" stroke="#2a1608" stroke-width="${f(u * .035)}" stroke-linecap="round" fill="none"/><path d="${pouce}" stroke="${COL.peau}" stroke-width="${f(u * .02)}" stroke-linecap="round" fill="none"/>
    <path d="M${f(x - .05 * u)},${f(y + .05 * u)} l${f(.09 * u)},0 M${f(x - .05 * u)},${f(y + .09 * u)} l${f(.08 * u)},0" stroke="#8a5a36" stroke-width="${f(u * .008)}"/>`;
}
// membre effilé (forme pleine, pas un trait) : épaule/hanche → coude/genou → main/cheville
function membreEffile(a, b, c, w0, w1, fill, bord = '#050506') {
  const d = C.effile(a, [C.lerp(a[0], b[0], .7), C.lerp(a[1], b[1], .7)], [C.lerp(b[0], c[0], .3), C.lerp(b[1], c[1], .3)], c, w0, w1, 12, 1);
  return `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(w0 * .5)}" fill="#1c1d22" stroke="${bord}" stroke-width="${f(w0 * .06)}"/><path d="${d}" fill="${fill}" stroke="${bord}" stroke-width="${f(w0 * .06)}" stroke-linejoin="round"/>`;
}
function vuePied(pid, x, y, u, t, o, E) {
  const tete = teteFace(pid, u, t, o), hip = -2.9 * u, y0 = -5.05 * u;
  // o.court : course de face (vers la caméra) — genoux qui montent en alternance, bras qui balancent, rebond du corps
  const cph = t * 13, leve = s => o.court ? Math.max(0, Math.sin(cph + (s > 0 ? 0 : Math.PI))) : 0, rebond = o.court ? -Math.abs(Math.sin(cph)) * .14 * u : 0;
  const lampeOn = o.lampe !== false;
  const poids = Math.sin(t * .9) * .05 * u;                                // transfert du poids d'une jambe à l'autre (pose vivante)
  // jambes : jean effilé, genou légèrement décalé, plis aux genoux et aux chevilles
  let jambes = '';
  for (const s of [-1, 1]) {
    const relax = o.poches && s > 0, hx = s * .27 * u + poids, kx = s * (.3 * u) + poids * .5 + (s > 0 ? .02 * u : -.01 * u) + (relax ? .08 * u : 0), ax = s * .29 * u + (relax ? .16 * u : 0);
    const lv = leve(s);
    jambes += membreEffile([hx, hip], [kx + s * lv * .08 * u, -1.45 * u - lv * .6 * u], [ax, -.14 * u - lv * .8 * u], .42 * u, .28 * u, `url(#${pid}jn)`);
    jambes += `<path d="M${f(kx - .12 * u)},${f(-1.5 * u)} q${f(.1 * u)},${f(.06 * u)} ${f(.2 * u)},${f(-.02 * u)} M${f(kx - .1 * u)},${f(-1.38 * u)} q${f(.08 * u)},${f(.05 * u)} ${f(.16 * u)},0
      M${f(ax - .12 * u)},${f(-.32 * u)} q${f(.12 * u)},${f(-.05 * u)} ${f(.24 * u)},${f(.02 * u)} M${f(ax - .11 * u)},${f(-.22 * u)} q${f(.1 * u)},${f(.04 * u)} ${f(.22 * u)},0" stroke="#0e1424" stroke-width="${f(u * .018)}" fill="none" stroke-linecap="round"/>
      <path d="M${f(hx + s * .04 * u)},${f(hip + .1 * u)} L${f(ax + s * .03 * u)},${f(-.2 * u)}" stroke="#5a6a90" stroke-width="${f(u * .008)}" stroke-dasharray="${f(u * .03)} ${f(u * .03)}" opacity=".5"/>`;
  }
  const baskets = [-1, 1].map(s => { const bx = s * .29 * u + (o.poches && s > 0 ? .16 * u : 0); return `<g transform="translate(0,${f(-leve(s) * .8 * u)})"><path d="M${f(bx - .17 * u)},0 Q${f(bx - .18 * u)},${f(-.15 * u)} ${f(bx)},${f(-.17 * u)} Q${f(bx + .18 * u)},${f(-.15 * u)} ${f(bx + .19 * u)},0Z" fill="${COL.basket}" stroke="#222" stroke-width="${f(u * .01)}"/><rect x="${f(bx - .19 * u)}" y="${f(-.04 * u)}" width="${f(.39 * u)}" height="${f(.045 * u)}" rx="${f(.01 * u)}" fill="${COL.semelle}"/><path d="M${f(bx - .07 * u)},${f(-.13 * u)} l${f(.14 * u)},${f(.02 * u)} M${f(bx - .08 * u)},${f(-.09 * u)} l${f(.16 * u)},${f(.02 * u)}" stroke="#9a9a96" stroke-width="${f(u * .012)}"/><path d="M${f(bx - .17 * u)},${f(-.06 * u)} Q${f(bx)},${f(-.03 * u)} ${f(bx + .19 * u)},${f(-.06 * u)}" stroke="#b8b8b4" stroke-width="${f(u * .008)}" fill="none"/></g>`; }).join('');
  // bras : manches effilées, poignets resserrés, main détaillée
  const ag = Math.sin(t * 1.1) * .03 * u;
  const brasG = membreEffile([-.7 * u, y0 + .3 * u], [-.86 * u, y0 + 1.15 * u + ag], [-.8 * u, y0 + 1.95 * u], .32 * u, .22 * u, `url(#${pid}sw)`)
    + `<rect x="${f(-.92 * u)}" y="${f(y0 + 1.86 * u)}" width="${f(.24 * u)}" height="${f(.1 * u)}" rx="${f(.03 * u)}" fill="${COL.sweatC}" stroke="#050506" stroke-width="${f(u * .01)}"/>` + mainDetail(-.8 * u, y0 + 2.04 * u, u, 1);
  const brasD = membreEffile([.7 * u, y0 + .3 * u], [.88 * u, y0 + 1.1 * u], [.68 * u, y0 + 1.7 * u], .32 * u, .22 * u, `url(#${pid}swd)`)
    + `<rect x="${f(.56 * u)}" y="${f(y0 + 1.64 * u)}" width="${f(.24 * u)}" height="${f(.1 * u)}" rx="${f(.03 * u)}" fill="${COL.sweatC}" stroke="#050506" stroke-width="${f(u * .01)}" transform="rotate(-20 ${f(.68 * u)} ${f(y0 + 1.7 * u)})"/>`;
  const brasCourse = o.court ? [-1, 1].map(sd => { const sw = Math.sin(cph + (sd > 0 ? Math.PI : 0));
    return membreEffile([sd * .7 * u, y0 + .3 * u], [sd * .92 * u, y0 + 1.15 * u - sw * .2 * u], [sd * .55 * u, y0 + 1.45 * u - sw * .55 * u], .32 * u, .22 * u, `url(#${pid}${sd > 0 ? 'swd' : 'sw'})`) + mainDetail(sd * .55 * u, y0 + 1.5 * u - sw * .55 * u, u, -sd); }).join('') : '';
  // pose nonchalante : mains dans la poche kangourou (avant-bras qui rentrent dans la poche, coudes écartés)
  const poches = !!o.poches;
  const brasPoches = poches ? [-1, 1].map(sd => membreEffile([sd * .68 * u, y0 + .32 * u], [sd * .8 * u, y0 + 1.3 * u + (sd > 0 ? ag : -ag)], [sd * .34 * u, hip - .55 * u], .27 * u, .2 * u, `url(#${pid}${sd > 0 ? 'swd' : 'sw'})`)).join('') : '';
  const poche = `<path d="M${f(-.36 * u)},${f(hip - .78 * u)} Q0,${f(hip - .84 * u)} ${f(.36 * u)},${f(hip - .78 * u)} C${f(.5 * u)},${f(hip - .6 * u)} ${f(.52 * u)},${f(hip - .35 * u)} ${f(.46 * u)},${f(hip - .2 * u)} L${f(-.46 * u)},${f(hip - .2 * u)} C${f(-.52 * u)},${f(hip - .35 * u)} ${f(-.5 * u)},${f(hip - .6 * u)} ${f(-.36 * u)},${f(hip - .78 * u)}Z" fill="#202227" stroke="#050506" stroke-width="${f(u * .01)}"/><path d="M${f(-.36 * u)},${f(hip - .74 * u)} C${f(-.46 * u)},${f(hip - .58 * u)} ${f(-.47 * u)},${f(hip - .38 * u)} ${f(-.42 * u)},${f(hip - .24 * u)} M${f(.36 * u)},${f(hip - .74 * u)} C${f(.46 * u)},${f(hip - .58 * u)} ${f(.47 * u)},${f(hip - .38 * u)} ${f(.42 * u)},${f(hip - .24 * u)}" stroke="#3a3d46" stroke-width="${f(u * .012)}" fill="none"/><ellipse cx="${f(-.2 * u)}" cy="${f(hip - .45 * u)}" rx="${f(.16 * u)}" ry="${f(.1 * u)}" fill="#2a2c32" opacity=".7"/><ellipse cx="${f(.2 * u)}" cy="${f(hip - .45 * u)}" rx="${f(.16 * u)}" ry="${f(.1 * u)}" fill="#2a2c32" opacity=".7"/>`
    + (poches ? `<path d="M${f(-.42 * u)},${f(hip - .62 * u)} q${f(.2 * u)},${f(.06 * u)} ${f(.3 * u)},${f(.02 * u)} M${f(.42 * u)},${f(hip - .62 * u)} q${f(-.2 * u)},${f(.06 * u)} ${f(-.3 * u)},${f(.02 * u)}" stroke="#08090b" stroke-width="${f(u * .016)}" fill="none"/>` : '');
  // sweat : poche kangourou, bord-côte, plis, ombre du côté opposé à la lumière
  const sweatDetails = `${poches ? '' : `<path d="M${f(-.42 * u)},${f(hip - .85 * u)} L${f(.42 * u)},${f(hip - .85 * u)} L${f(.5 * u)},${f(hip - .2 * u)} L${f(-.5 * u)},${f(hip - .2 * u)}Z" fill="#202227" stroke="#050506" stroke-width="${f(u * .01)}"/>
    <path d="M${f(-.42 * u)},${f(hip - .85 * u)} L${f(-.5 * u)},${f(hip - .2 * u)} M${f(.42 * u)},${f(hip - .85 * u)} L${f(.5 * u)},${f(hip - .2 * u)}" stroke="#3a3d46" stroke-width="${f(u * .012)}"/>`}
    <rect x="${f(-.72 * u)}" y="${f(hip - .12 * u)}" width="${f(1.44 * u)}" height="${f(.2 * u)}" rx="${f(.04 * u)}" fill="#1c1d22" stroke="#050506" stroke-width="${f(u * .01)}"/>
    <path d="M${f(-.6 * u)},${f(y0 + 1.1 * u)} q${f(.15 * u)},${f(.25 * u)} ${f(.05 * u)},${f(.55 * u)} M${f(.55 * u)},${f(y0 + 1.3 * u)} q${f(-.12 * u)},${f(.2 * u)} ${f(-.02 * u)},${f(.45 * u)} M${f(-.25 * u)},${f(hip - .95 * u)} q${f(.25 * u)},${f(-.08 * u)} ${f(.5 * u)},0" stroke="#08090b" stroke-width="${f(u * .016)}" fill="none" stroke-linecap="round" opacity=".8"/>`;
  return `<g transform="translate(${f(x + E.dx)},${f(y + E.dy + rebond)})"><defs>${tete.defs}${C.lineaire(`${pid}sw`, [[0, '#3a3d46'], [.45, COL.sweatC], [1, '#0c0d10']], 0, 0, 1, 0)}${C.lineaire(`${pid}swd`, [[0, COL.sweatC], [1, '#08090b']], 0, 0, 1, 0)}
      ${C.lineaire(`${pid}jn`, [[0, '#3a4a72'], [.5, COL.jean], [1, '#0c1222']], 0, 0, 1, 0)}${C.lineaire(`${pid}bm`, [[0, '#fff2c8', .55], [1, '#fff2c8', 0]], 0, 0, 1, 0)}</defs>
    <ellipse cx="0" cy="${f(.01 * u)}" rx="${f(.8 * u)}" ry="${f(.07 * u)}" fill="#000" opacity=".5"/>
    <g transform="rotate(${f(poids / u * 8)} 0 ${f(hip)})">${jambes}</g>${baskets}
    ${poches || o.court ? '' : brasG}<g transform="translate(${f(poids * .6)},0)">${torseFace(pid, u, y0, hip + .1 * u, t, true)}${sweatDetails}
    ${o.court ? brasCourse : poches ? brasPoches + poche : `${brasD}<g transform="translate(${f(.68 * u)},${f(y0 + 1.82 * u)}) rotate(${f(70 + Math.sin(t * 1.3) * 4)})">${lampeOn ? lampe(u, o.faisceau !== false, pid) : ''}</g>${mainDetail(.68 * u, y0 + 1.78 * u, u, -1)}`}
    <path d="M${f(-.14 * u)},${f(y0 - .25 * u)} L${f(-.15 * u)},${f(y0 + .08 * u)} L${f(.15 * u)},${f(y0 + .08 * u)} L${f(.14 * u)},${f(y0 - .25 * u)}Z" fill="${COL.peauS}"/>
    <g transform="translate(0,${f(y0 - .2 * u - 1.1 * u)}) rotate(${f(E.rot + poids / u * 6 + (o.poches ? 5 : 0))} 0 ${f(1.1 * u)}) translate(0,${f(1.1 * u)}) scale(.84) translate(0,${f(-1.1 * u)})">${tete.svg}</g></g></g>`;
}

// de dos en train de courir : cycle de 8 poses (pose = 0..7)
function vueDos(pid, x, y, u, t, o) {
  const k = o.pose != null ? o.pose % 8 : Math.floor(t * 15) % 8;     // 8 poses, 2 images par pose à 30 i/s
  const a = k / 8 * Math.PI * 2, bob = Math.abs(Math.cos(a)) * .12 * u, hip = -2.9 * u - bob, y0 = -5.0 * u - bob, sway = Math.sin(a) * 3;
  let jambes = '';
  for (const s of [-1, 1]) {
    const p = a + (s > 0 ? 0 : Math.PI), av = Math.sin(p);                 // av > 0 : jambe en avant (s'éloigne), < 0 : talon remonte vers la caméra
    const lift = av < 0 ? -av * 1.1 * u : av * .35 * u;
    const fx = s * .28 * u, fy = -lift, kx = s * .32 * u, ky = av < 0 ? hip + 1.0 * u + (-av) * .25 * u : hip + 1.35 * u - av * .3 * u;
    jambes += membre([[s * .24 * u, hip], [kx, ky], [fx, fy - (av < 0 ? 0 : 0)]], .3 * u, COL.jean);
    jambes += av < -.25
      ? `<ellipse cx="${f(fx)}" cy="${f(fy - .02 * u)}" rx="${f(.12 * u)}" ry="${f(.17 * u)}" fill="${COL.semelle}" stroke="#222" stroke-width="${f(u * .01)}"/><path d="M${f(fx - .07 * u)},${f(fy - .1 * u)} h${f(.14 * u)} M${f(fx - .08 * u)},${f(fy - .02 * u)} h${f(.16 * u)} M${f(fx - .07 * u)},${f(fy + .06 * u)} h${f(.14 * u)}" stroke="#8a8a86" stroke-width="${f(u * .015)}"/>`
      : `<path d="M${f(fx - .13 * u)},${f(fy + .02 * u)} Q${f(fx)},${f(fy - .16 * u)} ${f(fx + .13 * u)},${f(fy + .02 * u)}Z" fill="${COL.basket}" stroke="#222" stroke-width="${f(u * .01)}"/>`;
  }
  let bras = '';
  for (const s of [-1, 1]) {
    const q = a + (s > 0 ? Math.PI : 0), av = Math.sin(q);
    const hx = s * (.7 * u - av * .12 * u), hy = y0 + 1.25 * u - av * .55 * u, ex = s * .95 * u, ey = y0 + .85 * u + av * .1 * u;
    bras += membre([[s * .66 * u, y0 + .3 * u], [ex, ey], [hx, hy]], .24 * u, COL.sweat) + mainH(hx, hy, u);
    if (s > 0 && o.lampe !== false) bras += `<g transform="translate(${f(hx)},${f(hy)}) rotate(${f(-80 + av * 10)})">${lampe(u * .9, false, pid)}</g>`;
  }
  const sac = `<rect x="${f(-.55 * u)}" y="${f(y0 + .3 * u)}" width="${f(1.1 * u)}" height="${f(1.45 * u)}" rx="${f(.25 * u)}" fill="url(#${pid}sac)" stroke="#2a1004" stroke-width="${f(u * .015)}"/>
    <rect x="${f(-.38 * u)}" y="${f(y0 + 1.0 * u)}" width="${f(.76 * u)}" height="${f(.6 * u)}" rx="${f(.12 * u)}" fill="${COL.sacS}" opacity=".55" stroke="#2a1004" stroke-width="${f(u * .01)}"/>
    <path d="M${f(-.4 * u)},${f(y0 + .55 * u)} Q0,${f(y0 + .45 * u)} ${f(.4 * u)},${f(y0 + .55 * u)}" stroke="#1a1a1a" stroke-width="${f(u * .02)}" fill="none"/><rect x="${f(-.06 * u)}" y="${f(y0 + .5 * u)}" width="${f(.12 * u)}" height="${f(.08 * u)}" fill="#888"/>`;
  const dos = `<path d="M${f(-.72 * u)},${f(y0 + .3 * u)} Q${f(-.7 * u)},${f(y0)} ${f(-.2 * u)},${f(y0 - .05 * u)} L${f(.2 * u)},${f(y0 - .05 * u)} Q${f(.7 * u)},${f(y0)} ${f(.72 * u)},${f(y0 + .3 * u)} L${f(.7 * u)},${f(hip + .1 * u)} L${f(-.7 * u)},${f(hip + .1 * u)}Z" fill="url(#${pid}sw)" stroke="#050506" stroke-width="${f(u * .012)}"/>
    <path d="M${f(-.38 * u)},${f(y0 - .02 * u)} Q0,${f(y0 + .45 * u)} ${f(.38 * u)},${f(y0 - .02 * u)} Q0,${f(y0 - .2 * u)} ${f(-.38 * u)},${f(y0 - .02 * u)}Z" fill="${COL.sweatC}" stroke="#050506" stroke-width="${f(u * .01)}"/>`;
  const nuque = `<g transform="translate(0,${f(y0 - 1.25 * u)})"><ellipse cx="${f(-.5 * u)}" cy="${f(.62 * u)}" rx="${f(.06 * u)}" ry="${f(.1 * u)}" fill="${COL.peauS}"/><ellipse cx="${f(.5 * u)}" cy="${f(.62 * u)}" rx="${f(.06 * u)}" ry="${f(.1 * u)}" fill="${COL.peauS}"/>
    <path d="${C.lisse([[0, 0], [.4 * u, .08 * u], [.52 * u, .45 * u], [.42 * u, .9 * u], [.15 * u, 1.08 * u], [-.15 * u, 1.08 * u], [-.42 * u, .9 * u], [-.52 * u, .45 * u], [-.4 * u, .08 * u]])}" fill="${COL.peauS}"/>
    <path d="${C.poly([[-.53, .8], [-.56, .3], [-.62, .1], [-.45, 0], [-.5, -.18], [-.28, -.12], [-.25, -.32], [-.06, -.18], [.04, -.36], [.16, -.18], [.3, -.32], [.32, -.1], [.55, -.12], [.5, .1], [.6, .3], [.53, .8], [.4, .92], [.3, .82], [.18, .95], [.05, .84], [-.08, .96], [-.2, .84], [-.32, .94], [-.42, .84]].map(p => [p[0] * u, p[1] * u]))}" fill="${COL.chev}" stroke="#000" stroke-width="${f(u * .01)}"/></g>`;
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(sway)} 0 ${f(hip)})"><defs>${C.lineaire(`${pid}sw`, [[0, COL.sweatC], [1, COL.sweat]])}${C.lineaire(`${pid}sac`, [[0, '#f0802e'], [.6, COL.sac], [1, COL.sacS]])}</defs>
    <ellipse cx="0" cy="${f(.02 * u)}" rx="${f(.75 * u)}" ry="${f(.07 * u)}" fill="#000" opacity=".5"/>
    ${jambes}${bras}${dos}${nuque}${sac}</g>`;
}

function vueProfil(pid, x, y, u, t, o, E) {
  const e = EXPR[o.expr] || EXPR.neutre, hip = -2.9 * u, y0 = -5.05 * u, ph = Math.sin(t * 4) * (o.marche ? 1 : 0);
  const teteP = C.lisse([[-.1 * u, 0], [.25 * u, .05 * u], [.42 * u, .3 * u], [.46 * u, .52 * u], [.56 * u, .66 * u], [.47 * u, .72 * u], [.46 * u, .86 * u], [.36 * u, 1.04 * u], [.1 * u, 1.12 * u], [-.2 * u, 1.0 * u], [-.42 * u, .7 * u], [-.45 * u, .3 * u]]);
  const gx = C.clamp((o.regard || [1, 0])[0], -1, 1) * .02 * u;
  const tete = `<path d="${teteP}" fill="url(#${pid}sk)" stroke="#2a1608" stroke-width="${f(u * .012)}"/>
    <ellipse cx="${f(-.08 * u)}" cy="${f(.62 * u)}" rx="${f(.07 * u)}" ry="${f(.11 * u)}" fill="${COL.peau}" stroke="#2a1608" stroke-width="${f(u * .01)}"/>
    <path d="M${f(.22 * u)},${f(.56 * u - .05 * u * e.oeil)} Q${f(.32 * u)},${f(.52 * u - .05 * u * e.oeil)} ${f(.36 * u)},${f(.58 * u)} Q${f(.3 * u)},${f(.6 * u + .03 * u * e.oeil)} ${f(.22 * u)},${f(.56 * u - .05 * u * e.oeil)}Z" fill="#f2ede4"/>
    <circle cx="${f(.31 * u + gx)}" cy="${f(.565 * u)}" r="${f(.022 * u * (e.pup < .6 ? .6 : 1))}" fill="#1a0e06"/>
    <path d="${C.effile([.19 * u, (.43 - e.se) * u], [.25 * u, (.42 - e.se) * u], [.32 * u, (.42 - e.si) * u], [.38 * u, (.44 - e.si) * u], .02 * u, .035 * u, 6, 1)}" fill="${COL.chev}"/>
    ${e.bouche === 'cri' ? `<ellipse cx="${f(.4 * u)}" cy="${f(.88 * u)}" rx="${f(.04 * u)}" ry="${f(.06 * u)}" fill="#2a0c0a"/>` : `<path d="M${f(.36 * u)},${f(.86 * u)} l${f(.08 * u)},${f(e.bouche === 'sourire' ? -.01 * u : .005 * u)}" stroke="#3a1a10" stroke-width="${f(u * .016)}" stroke-linecap="round"/>`}
    <path d="${C.poly([[.3, .3], [.05, .05], [.2, -.15], [-.05, -.12], [0, -.32], [-.2, -.16], [-.32, -.3], [-.38, -.08], [-.58, -.1], [-.48, .1], [-.62, .25], [-.46, .38], [-.5, .6], [-.35, .55], [-.25, .4], [-.12, .45], [-.05, .3], [.1, .32], [.2, .22]].map(p => [p[0] * u, p[1] * u]))}" fill="${COL.chev}" stroke="#000" stroke-width="${f(u * .01)}"/>`;
  return `<g transform="translate(${f(x + E.dx)},${f(y + E.dy)})"><defs>${C.radial(`${pid}sk`, [[0, COL.peauC], [.65, COL.peau], [1, COL.peauS]], { cx: .6, cy: .4, r: .7 })}${C.lineaire(`${pid}sw`, [[0, COL.sweatC], [1, COL.sweat]])}${C.lineaire(`${pid}sac`, [[0, '#f0802e'], [1, COL.sacS]], 0, 0, 1, 0)}${C.lineaire(`${pid}bm`, [[0, '#fff2c8', .55], [1, '#fff2c8', 0]], 0, 0, 1, 0)}</defs>
    <ellipse cx="0" cy="${f(.01 * u)}" rx="${f(.7 * u)}" ry="${f(.06 * u)}" fill="#000" opacity=".5"/>
    ${membre([[-.05 * u, hip], [-.05 * u - ph * .3 * u, -1.5 * u], [-.08 * u - ph * .4 * u, -.12 * u]], .3 * u, '#18213a')}${basket(-.05 * u - ph * .4 * u, 0, u)}
    ${membre([[.05 * u, hip], [.05 * u + ph * .3 * u, -1.5 * u], [.08 * u + ph * .4 * u, -.12 * u]], .3 * u, COL.jean)}${basket(.1 * u + ph * .4 * u, 0, u)}
    <rect x="${f(-.85 * u)}" y="${f(y0 + .25 * u)}" width="${f(.5 * u)}" height="${f(1.4 * u)}" rx="${f(.18 * u)}" fill="url(#${pid}sac)" stroke="#2a1004" stroke-width="${f(u * .014)}"/>
    <path d="M${f(-.4 * u)},${f(y0 + .1 * u)} Q${f(.3 * u)},${f(y0 - .05 * u)} ${f(.38 * u)},${f(y0 + .4 * u)} L${f(.36 * u)},${f(hip + .15 * u)} L${f(-.42 * u)},${f(hip + .15 * u)}Z" fill="url(#${pid}sw)" stroke="#050506" stroke-width="${f(u * .012)}"/>
    <path d="M${f(-.36 * u)},${f(y0 + .2 * u)} Q${f(-.3 * u)},${f(y0 + .9 * u)} ${f(-.36 * u)},${f(hip)}" stroke="${COL.sac}" stroke-width="${f(u * .09)}" fill="none"/>
    <path d="M${f(-.1 * u)},${f(y0 - .25 * u)} L${f(-.12 * u)},${f(y0 + .1 * u)} L${f(.18 * u)},${f(y0 + .1 * u)} L${f(.16 * u)},${f(y0 - .25 * u)}Z" fill="${COL.peauS}"/>
    ${membre([[0, y0 + .35 * u], [.35 * u, y0 + 1.05 * u], [.82 * u, y0 + 1.0 * u]], .24 * u, COL.sweat)}
    <g transform="translate(${f(.85 * u)},${f(y0 + 1.0 * u)}) rotate(-6)">${o.lampe !== false ? lampe(u, o.faisceau !== false, pid) : ''}</g>${mainH(.85 * u, y0 + 1.0 * u, u)}
    <g transform="translate(0,${f(y0 - 1.3 * u)})">${tete}</g></g>`;
}

// vue 1re personne : seulement les mains et la lampe ; faisceau conique ; le reste est noir
function faisceauFps(echelle = 1, t = 0, x = 540, y = 1920) {
  const u = 170 * echelle, lx = x + .1 * u + Math.sin(t * 1.7) * .08 * u, ly = y - 2.2 * u + Math.sin(t * 2.3) * .05 * u;
  const ang = Math.sin(t * .9) * .12, L = 2400, half = .42;
  const p1 = [lx + Math.sin(ang - half) * L, ly - Math.cos(ang - half) * L], p2 = [lx + Math.sin(ang + half) * L, ly - Math.cos(ang + half) * L];
  return { d: `M${f(lx - .05 * u)},${f(ly)} L${f(p1[0])},${f(p1[1])} L${f(p2[0])},${f(p2[1])} L${f(lx + .05 * u)},${f(ly)}Z`, lx, ly, ang };
}
function vueFps(pid, x, y, u, t, o) {
  const F = faisceauFps(u / 170, t, x, y);
  const rot = F.ang * 180 / Math.PI;
  return `<g><defs>${C.radial(`${pid}fb`, [[0, '#fff6dc', .85], [.35, '#fff2c8', .35], [1, '#fff2c8', 0]], { cx: F.lx, cy: F.ly, r: 1900, user: true })}${C.flou(`${pid}fl`, 18)}${C.lineaire(`${pid}mc`, [[0, '#17181c'], [1, '#2a2c33']], 0, 0, 1, 0)}</defs>
    ${o.faisceau !== false ? `<path d="${F.d}" fill="url(#${pid}fb)" filter="url(#${pid}fl)"/>` : ''}
    <g transform="translate(${f(F.lx)},${f(F.ly)}) rotate(${f(rot)})">
      <path d="M${f(-.12 * u)},${f(.05 * u)} L${f(-.16 * u)},${f(1.0 * u)} L${f(.16 * u)},${f(1.0 * u)} L${f(.12 * u)},${f(.05 * u)}Z" fill="#2a2a2e" stroke="#000" stroke-width="${f(u * .012)}"/>
      <path d="M${f(-.16 * u)},${f(.08 * u)} L${f(-.2 * u)},${f(-.12 * u)} L${f(.2 * u)},${f(-.12 * u)} L${f(.16 * u)},${f(.08 * u)}Z" fill="#3a3a40" stroke="#000" stroke-width="${f(u * .012)}"/>
      <ellipse cx="0" cy="${f(-.12 * u)}" rx="${f(.2 * u)}" ry="${f(.04 * u)}" fill="#fff8e0"/>
      <path d="M${f(-.26 * u)},${f(.35 * u)} Q${f(-.3 * u)},${f(.2 * u)} ${f(-.1 * u)},${f(.22 * u)} L${f(.18 * u)},${f(.25 * u)} Q${f(.32 * u)},${f(.3 * u)} ${f(.26 * u)},${f(.48 * u)} L${f(.25 * u)},${f(.75 * u)} Q${f(.1 * u)},${f(.9 * u)} ${f(-.2 * u)},${f(.8 * u)}Z" fill="${COL.peau}" stroke="#2a1608" stroke-width="${f(u * .012)}"/>
      ${[0, 1, 2].map(i => `<path d="M${f(-.24 * u)},${f((.4 + i * .12) * u)} q${f(.25 * u)},${f(-.03 * u)} ${f(.45 * u)},0" stroke="#7a4a28" stroke-width="${f(u * .01)}" fill="none"/>`).join('')}
      <path d="M${f(-.35 * u)},${f(.85 * u)} L${f(-.3 * u)},${f(2.2 * u)} L${f(.45 * u)},${f(2.2 * u)} L${f(.35 * u)},${f(.85 * u)}Z" fill="url(#${pid}mc)" stroke="#000" stroke-width="${f(u * .012)}"/></g>
    <g transform="translate(${f(x - 2.0 * u)},${f(y - .55 * u + Math.sin(t * 1.9) * .05 * u)}) rotate(28)">
      <path d="M${f(-.3 * u)},${f(.3 * u)} L${f(.4 * u)},${f(.2 * u)} L${f(.55 * u)},${f(1.4 * u)} L${f(-.35 * u)},${f(1.5 * u)}Z" fill="#0e0f12" stroke="#000" stroke-width="${f(u * .012)}"/>
      <path d="M${f(-.28 * u)},${f(.32 * u)} Q${f(-.3 * u)},${f(-.05 * u)} ${f(-.05 * u)},${f(-.1 * u)} L${f(.3 * u)},${f(-.08 * u)} Q${f(.42 * u)},${f(.05 * u)} ${f(.4 * u)},${f(.25 * u)}Z" fill="${COL.peauS}" stroke="#1a0e06" stroke-width="${f(u * .012)}"/>
      ${[0, 1, 2, 3].map(i => membre([[(-.2 + i * .17) * u, -.05 * u], [(-.22 + i * .18) * u, (-.32 - (i % 3 ? .06 : 0)) * u], [(-.2 + i * .18) * u, (-.5 - (i % 3 ? .08 : 0)) * u]], .1 * u, COL.peauS, '#1a0e06')).join('')}
      ${membre([[.36 * u, .15 * u], [.55 * u, -.02 * u], [.62 * u, -.2 * u]], .11 * u, COL.peauS, '#1a0e06')}</g></g>`;
}

function heros(x, y, echelle = 1, t = 0, o = {}) {
  const pid = 'zy' + (o.id ?? 0) + '_', u = 170 * echelle, vue = o.vue || 'buste';
  const E = C.etat(t, { respire: o.respire, tremble: o.tremble || (o.expr === 'terrifie' ? .35 : 0) }, 5);
  if (vue === 'pied') return vuePied(pid, x, y, u, t, o, E);
  if (vue === 'dos') return vueDos(pid, x, y, u, t, o);
  if (vue === 'profil') return vueProfil(pid, x, y, u, t, o, E);
  if (vue === 'fps') return vueFps(pid, x, y, u, t, o);
  return vueBuste(pid, x, y, u, t, o, E);
}

module.exports = { heros, faisceauFps };
