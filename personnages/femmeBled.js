// =====================================================================
//  FEMMES DU BLED — Mémé (grand-mère kabyle) et « la belle femme » (la Ghoula déguisée)
//  femmeBled(x, y, echelle, t, options) → string SVG
//   x, y    : vue 'buste' → bas du buste ; vue 'pied' → milieu des pieds
//   options : id, vue ('buste'|'pied'), age ('vieille'|'jeune'),
//             expr ('douce'|'inquiete'|'serieuse'|'calme'|'sourire'),
//             sourire (0..1 : 1 = sourire beaucoup trop large, dents pointues),
//             dechire (0..1, vieille : le visage se fend jusqu'aux oreilles, yeux jaunes),
//             regard [x,y], vent (0..1, cheveux), respire, tremble, penche, lumiere (couleur du contre-jour)
// =====================================================================
'use strict';
const C = require('./communs');
const { f, clamp, lerp } = C;

const PAL = {
  vieille: { peau: '#b98a62', peauC: '#cfa47a', peauS: '#7a5434', robe: ['#c8901a', '#b02a1e', '#1a1a1a', '#e8d8b0'], foulard: '#9a1e1a', foulardM: '#e0a020' },
  jeune: { peau: '#c99a70', peauC: '#e0b48a', peauS: '#8a5e3c', robe: ['#a01c22', '#d8a21c', '#141414', '#f0e2c0'], cheveux: '#0b0908' },
};

function oeil(pid, cx, cy, cote, u, o, e) {
  const w = .19 * u, h = .085 * u * (e.ouv ?? 1), ir = .043 * u, pr = ir * (e.pup ?? .5);
  const rg = o.regard || [0, 0], gx = clamp(rg[0], -1, 1) * (w / 2 - ir), gy = clamp(rg[1], -1, 1) * h * .3;
  const forme = `M${f(-w / 2)},0 C${f(-w * .25)},${f(-h)} ${f(w * .3)},${f(-h)} ${f(w / 2)},${f(-h * .15)} C${f(w * .3)},${f(h * .7)} ${f(-w * .3)},${f(h * .7)} ${f(-w / 2)},0Z`, cl = `${pid}o${cote > 0 ? 'd' : 'g'}`;
  const jaune = e.jaune || 0;
  return `<g transform="translate(${f(cx)},${f(cy)}) scale(${cote},1)"><defs><clipPath id="${cl}"><path d="${forme}"/></clipPath></defs>
    <path d="${forme}" fill="${jaune > .5 ? '#1a1408' : '#efe6d8'}"/>
    <g clip-path="url(#${cl})"><g transform="scale(${cote},1)"><circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir)}" fill="${jaune > .5 ? '#f0c020' : '#3a2412'}"/>
      ${jaune > .5 ? `<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="${f(ir * .18)}" ry="${f(ir * .9)}" fill="#000"/>` : `<circle cx="${f(gx)}" cy="${f(gy)}" r="${f(pr)}" fill="#050302"/>`}
      <circle cx="${f(gx - ir * .35)}" cy="${f(gy - ir * .35)}" r="${f(ir * .22)}" fill="#fff" opacity="${e.vide ? 0 : .9}"/></g>
      <rect x="${f(-w)}" y="${f(-h * 1.6)}" width="${f(2 * w)}" height="${f(h * (1 - (e.ouv ?? 1)) * 1.2 + h * .35)}" fill="${e.peauP}"/></g>
    <path d="M${f(-w / 2)},0 C${f(-w * .25)},${f(-h)} ${f(w * .3)},${f(-h)} ${f(w / 2)},${f(-h * .15)}" fill="none" stroke="${e.khol ? '#050302' : '#2a1608'}" stroke-width="${f(u * (e.khol ? .028 : .016))}" stroke-linecap="round"/>
    ${e.khol ? `<path d="M${f(w / 2)},${f(-h * .15)} l${f(w * .25)},${f(-h * .35)}" stroke="#050302" stroke-width="${f(u * .018)}" stroke-linecap="round"/>` : ''}
    ${e.rides ? `<path d="M${f(w * .55)},${f(-h * .1)} l${f(w * .2)},${f(-h * .3)} M${f(w * .55)},${f(h * .1)} l${f(w * .22)},${f(h * .05)} M${f(-w * .35)},${f(h * .55)} q${f(w * .35)},${f(h * .35)} ${f(w * .7)},0" stroke="${e.peauS}" stroke-width="${f(u * .008)}" fill="none" opacity=".8"/>` : ''}
    ${jaune > 0 && jaune <= .5 ? `<path d="${forme}" fill="#f0c020" opacity="${f(jaune * 1.2)}"/>` : ''}</g>`;
}

const EXPR = {
  douce: { ouv: .85, pup: .5, sl: 0, bouche: 'douce' },
  inquiete: { ouv: 1.05, pup: .45, sl: .05, bouche: 'pincee' },
  serieuse: { ouv: .7, pup: .5, sl: -.03, bouche: 'pincee' },
  calme: { ouv: .95, pup: .3, sl: 0, bouche: 'douce', vide: true },          // « trop calme » : regard fixe, pas de reflet
  sourire: { ouv: .75, pup: .5, sl: .02, bouche: 'sourire' },
};

function tete(pid, u, t, o, P, vieille) {
  const e = { ...(EXPR[o.expr] || EXPR.douce) }, dech = o.dechire || 0, sour = clamp(o.sourire || 0, 0, 1);
  e.peauP = P.peau; e.peauS = P.peauS; e.rides = vieille; e.khol = !vieille; e.jaune = dech > .35 ? (dech - .35) * 2 : 0;
  if (dech > .5) e.vide = true;
  const d = C.lisse([[0, 0], [.33 * u, .06 * u], [.45 * u, .38 * u], [.42 * u, .7 * u], [.3 * u, .95 * u], [.12 * u, 1.07 * u], [0, 1.1 * u], [-.12 * u, 1.07 * u], [-.3 * u, .95 * u], [-.42 * u, .7 * u], [-.45 * u, .38 * u], [-.33 * u, .06 * u]]);
  const yb = .85 * u;
  // bouche : douce / pincée / sourire → sourire trop large (dents pointues) → déchirure jusqu'aux oreilles
  const large = Math.max(sour, dech);
  let bouche;
  if (large > .05) {
    const hw = lerp(.09, .44, large) * u, ouv = lerp(.01, .16, large) * u, lev = lerp(.0, .12, large) * u;
    const ext = `M${f(-hw)},${f(yb - lev)} Q0,${f(yb + ouv * 2.2)} ${f(hw)},${f(yb - lev)} Q0,${f(yb + ouv * .3)} ${f(-hw)},${f(yb - lev)}Z`;
    let dents = '';
    if (large > .3) { const n = 12; for (let i = 0; i < n; i++) { const k = i / (n - 1), x = lerp(-hw * .85, hw * .85, k), yt = yb - lev * (1 - Math.pow(2 * k - 1, 2)) * .2 + ouv * .25, L = ouv * (.6 + .3 * Math.sin(i * 2.3)); dents += `<path d="M${f(x - hw * .05)},${f(yt)} L${f(x)},${f(yt + L)} L${f(x + hw * .05)},${f(yt)}Z" fill="#e8e0c8"/>`; } }
    bouche = `<path d="${ext}" fill="#1a0404" stroke="#3a0c08" stroke-width="${f(u * .012)}"/>${dents}`
      + (dech > .2 ? `<path d="M${f(-hw)},${f(yb - lev)} l${f(-.05 * u)},${f(-.04 * u)} M${f(hw)},${f(yb - lev)} l${f(.05 * u)},${f(-.04 * u)} M${f(-hw * .7)},${f(yb + ouv)} l${f(-.02 * u)},${f(.06 * u)}" stroke="#3a0808" stroke-width="${f(u * .012)}"/><path d="M${f(-hw * .5)},${f(yb + ouv * 1.3)} q${f(.01 * u)},${f(.08 * u)} 0,${f(.1 * u)}" stroke="#6a0a0a" stroke-width="${f(u * .014)}" fill="none" opacity="${f(dech)}"/>` : '');
  } else if ((o.parle || 0) > .08) {                     // lip-sync : bouche entrouverte qui parle
    const ov = clamp(o.parle, 0, 1) * .055 * u;
    bouche = `<path d="M${f(-.075 * u)},${f(yb)} Q0,${f(yb - .02 * u)} ${f(.075 * u)},${f(yb)} Q0,${f(yb + ov * 2)} ${f(-.075 * u)},${f(yb)}Z" fill="#2a0806" stroke="${vieille ? '#5a2418' : '#9a1e24'}" stroke-width="${f(u * .016)}"/><path d="M${f(-.04 * u)},${f(yb + .002 * u)} q${f(.04 * u)},${f(.012 * u)} ${f(.08 * u)},0" stroke="#efe6d8" stroke-width="${f(u * .012)}" fill="none" opacity="${vieille ? .5 : .9}"/>`;
  } else if (e.bouche === 'pincee') bouche = `<path d="M${f(-.07 * u)},${f(yb)} Q0,${f(yb - .01 * u)} ${f(.07 * u)},${f(yb)}" stroke="#5a2418" stroke-width="${f(u * .02)}" fill="none" stroke-linecap="round"/>`;
  else bouche = vieille ? `<path d="M${f(-.08 * u)},${f(yb - .005 * u)} Q0,${f(yb + .035 * u)} ${f(.08 * u)},${f(yb - .005 * u)}" stroke="#5a2418" stroke-width="${f(u * .018)}" fill="none" stroke-linecap="round"/>`
    : `<path d="M${f(-.08 * u)},${f(yb)} Q${f(-.03 * u)},${f(yb - .03 * u)} 0,${f(yb - .015 * u)} Q${f(.03 * u)},${f(yb - .03 * u)} ${f(.08 * u)},${f(yb)} Q0,${f(yb + .05 * u)} ${f(-.08 * u)},${f(yb)}Z" fill="#9a1e24"/><path d="M${f(-.08 * u)},${f(yb)} Q0,${f(yb + .012 * u)} ${f(.08 * u)},${f(yb)}" stroke="#4a0a0e" stroke-width="${f(u * .008)}" fill="none"/>`;
  const sourc = s => { const y = .43 * u - (.1 + e.sl) * u; return `<path d="${C.effile([s * .1 * u, y + .02 * u], [s * .15 * u, y - .02 * u], [s * .24 * u, y - .025 * u], [s * .3 * u, y + .01 * u], .028 * u, .01 * u, 8, 1)}" fill="${vieille ? '#8a8078' : '#120a06'}"/>`; };
  const tatouage = vieille ? `<g stroke="#2a4a5a" stroke-width="${f(u * .012)}" fill="none" opacity=".75"><path d="M0,${f(.94 * u)} L0,${f(1.06 * u)} M${f(-.04 * u)},${f(.97 * u)} L0,${f(1.0 * u)} L${f(.04 * u)},${f(.97 * u)}"/><circle cx="0" cy="${f(.4 * u)}" r="${f(.012 * u)}" fill="#2a4a5a"/></g>` : '';
  const rides = vieille ? `<g stroke="${P.peauS}" stroke-width="${f(u * .009)}" fill="none" opacity=".75"><path d="M${f(-.18 * u)},${f(.22 * u)} q${f(.18 * u)},${f(-.03 * u)} ${f(.36 * u)},0 M${f(-.14 * u)},${f(.27 * u)} q${f(.14 * u)},${f(-.02 * u)} ${f(.28 * u)},0"/><path d="M${f(-.14 * u)},${f(.68 * u)} q${f(-.04 * u)},${f(.12 * u)} ${f(-.02 * u)},${f(.2 * u)} M${f(.14 * u)},${f(.68 * u)} q${f(.04 * u)},${f(.12 * u)} ${f(.02 * u)},${f(.2 * u)}"/></g>` : '';
  const skin = vieille ? [P.peauC, P.peau, P.peauS] : [P.peauC, P.peau, P.peauS];
  return {
    defs: C.radial(`${pid}sk`, [[0, skin[0]], [.6, skin[1]], [1, skin[2]]], { cx: .42, cy: .4, r: .65 }) + C.lineaire(`${pid}om`, [[0, '#2a1004', 0], [.55, '#2a1004', .06], [1, '#2a1004', .5]], 0, 0, 1, 0) + `<clipPath id="${pid}hc"><path d="${d}"/></clipPath>`,
    svg: `<path d="${d}" fill="url(#${pid}sk)" stroke="#2a1608" stroke-width="${f(u * .012)}"/>
      <g clip-path="url(#${pid}hc)"><rect x="${f(-.6 * u)}" y="0" width="${f(1.2 * u)}" height="${f(1.2 * u)}" fill="url(#${pid}om)"/>
        <ellipse cx="${f(-.24 * u)}" cy="${f(.68 * u)}" rx="${f(.07 * u)}" ry="${f(.04 * u)}" fill="#b0503a" opacity="${vieille ? .18 : .3}"/><ellipse cx="${f(.24 * u)}" cy="${f(.68 * u)}" rx="${f(.07 * u)}" ry="${f(.04 * u)}" fill="#b0503a" opacity="${vieille ? .18 : .3}"/>
        ${dech > 0 ? `<path d="${d}" fill="#6a7a5a" opacity="${f(dech * .55)}"/>` : ''}</g>
      ${rides}${oeil(pid, -.18 * u, .5 * u, -1, u, o, e)}${oeil(pid, .18 * u, .5 * u, 1, u, o, e)}${sourc(-1)}${sourc(1)}
      <path d="M${f(-.01 * u)},${f(.56 * u)} Q${f(-.045 * u)},${f(.68 * u)} ${f(-.03 * u)},${f(.71 * u)} Q0,${f(.73 * u)} ${f(.035 * u)},${f(.7 * u)}" fill="none" stroke="#6a3a1a" stroke-width="${f(u * .012)}" stroke-linecap="round"/>
      ${bouche}${tatouage}`,
  };
}

// foulard (vieille) : tissu rouge à motifs, nœud sur le côté, franges
function foulard(pid, u, t, P) {
  const d = C.lisse([[-.52 * u, .55 * u], [-.56 * u, .1 * u], [-.35 * u, -.2 * u], [0, -.28 * u], [.35 * u, -.2 * u], [.56 * u, .1 * u], [.52 * u, .55 * u], [.42 * u, .3 * u], [.3 * u, .1 * u], [0, .05 * u], [-.3 * u, .1 * u], [-.42 * u, .3 * u]]);
  let motifs = ''; for (let i = 0; i < 9; i++) { const x = (-.4 + i * .1) * u, y = (-.05 + Math.abs(i - 4) * .04) * u; motifs += `<path d="M${f(x)},${f(y)} l${f(.03 * u)},${f(-.04 * u)} l${f(.03 * u)},${f(.04 * u)}" stroke="${P.foulardM}" stroke-width="${f(u * .012)}" fill="none"/>`; }
  let franges = ''; for (let i = 0; i < 8; i++) franges += `<path d="M${f(.42 * u + i * .012 * u)},${f(.5 * u)} l${f(.01 * u + Math.sin(t * 2 + i) * .01 * u)},${f(.12 * u)}" stroke="${P.foulardM}" stroke-width="${f(u * .008)}"/>`;
  const pans = [-1, 1].map(s => `<path d="M${f(s * .5 * u)},${f(.1 * u)} Q${f(s * .58 * u)},${f(.5 * u)} ${f(s * .5 * u)},${f(.85 * u)} L${f(s * .4 * u)},${f(.8 * u)} Q${f(s * .46 * u)},${f(.45 * u)} ${f(s * .42 * u)},${f(.25 * u)}Z" fill="${P.foulard}" stroke="#3a0806" stroke-width="${f(u * .01)}"/>`).join('');
  return `${pans}<path d="${d}" fill="${P.foulard}" stroke="#3a0806" stroke-width="${f(u * .012)}"/>${motifs}
    <path d="M${f(.38 * u)},${f(.4 * u)} q${f(.12 * u)},${f(-.02 * u)} ${f(.16 * u)},${f(.08 * u)} q${f(-.04 * u)},${f(.12 * u)} ${f(-.14 * u)},${f(.06 * u)}Z" fill="${P.foulard}" stroke="#3a0806" stroke-width="${f(u * .01)}"/>${franges}
    <path d="M${f(-.3 * u)},${f(.1 * u)} Q0,${f(.03 * u)} ${f(.3 * u)},${f(.1 * u)}" stroke="#7a3a30" stroke-width="${f(u * .02)}" fill="none" opacity=".6"/>
    <path d="M${f(-.33 * u)},${f(.12 * u)} q${f(.02 * u)},${f(.12 * u)} ${f(.06 * u)},${f(.16 * u)}" stroke="#c8c0b8" stroke-width="${f(u * .02)}" fill="none" opacity=".8"/>`;
}
// longs cheveux noirs (jeune) : derrière la tête, mèches qui bougent au vent
function cheveux(pid, u, t, P, vent, devant) {
  const r = C.rng(41); let s = '';
  const n = devant ? 6 : 18;
  for (let i = 0; i < n; i++) {
    const side = devant ? (i < 3 ? -1 : 1) : (i % 2 ? 1 : -1), base = devant ? [side * (.38 + r() * .06) * u, .15 * u] : [side * (.1 + r() * .35) * u, (-.15 + r() * .2) * u];
    const L = (devant ? .9 : 2.2 + r() * .8) * u, ph = r() * 6, w = Math.sin(t * 1.4 + ph) * .08 * u * (1 + vent * 3);
    const end = [base[0] + side * (devant ? .08 : .3 + r() * .25) * u + vent * .5 * u * (1 + r()), base[1] + L];
    s += `<path d="${C.effile(base, [base[0] + side * .25 * u, base[1] + L * .3], [end[0] + w, base[1] + L * .7], end, (devant ? .1 : .18) * u, .01 * u, 10, .8)}" fill="${P.cheveux}"/>`;
  }
  if (!devant) s = `<path d="${C.lisse([[-.47 * u, .5 * u], [-.5 * u, .05 * u], [-.36 * u, -.22 * u], [0, -.3 * u], [.36 * u, -.22 * u], [.5 * u, .05 * u], [.47 * u, .5 * u], [.4 * u, .2 * u], [.22 * u, .04 * u], [0, .0], [-.22 * u, .04 * u], [-.4 * u, .2 * u]])}" fill="${P.cheveux}"/>` + s;
  if (devant) s = `<path d="${C.lisse([[-.44 * u, .3 * u], [-.46 * u, .02 * u], [-.33 * u, -.2 * u], [0, -.28 * u], [.33 * u, -.2 * u], [.46 * u, .02 * u], [.44 * u, .3 * u], [.36 * u, .12 * u], [.18 * u, .03 * u], [.02 * u, .05 * u], [-.18 * u, .03 * u], [-.36 * u, .12 * u]])}" fill="${P.cheveux}"/><path d="M${f(.02 * u)},${f(-.27 * u)} L${f(.02 * u)},${f(.03 * u)}" stroke="#2a2228" stroke-width="${f(u * .012)}"/>` + s;
  return s + (devant ? '' : `<path d="M${f(-.32 * u)},${f(-.12 * u)} q${f(.2 * u)},${f(-.1 * u)} ${f(.4 * u)},${f(-.08 * u)}" stroke="#3a3440" stroke-width="${f(u * .02)}" fill="none" opacity=".6"/>`);
}
// robe kabyle : rayures horizontales colorées + galons en zigzag, ceinture tissée
function robe(pid, u, y0, y1, P, largeBas, t) {
  const [a, b, c2, d2] = P.robe;
  const forme = `M${f(-.3 * u)},${f(y0)} Q${f(-.7 * u)},${f(y0 + .05 * u)} ${f(-.78 * u)},${f(y0 + .4 * u)} L${f(-largeBas * u)},${f(y1)} L${f(largeBas * u)},${f(y1)} L${f(.78 * u)},${f(y0 + .4 * u)} Q${f(.7 * u)},${f(y0 + .05 * u)} ${f(.3 * u)},${f(y0)}Z`;
  const H = y1 - y0; let bandes = '';
  const galon = (yy, hh) => {                                    // bande décorative kabyle : liserés + zigzag + losanges
    let g = `<rect x="${f(-1.5 * u)}" y="${f(yy)}" width="${f(3 * u)}" height="${f(hh)}" fill="${c2}"/>`;
    g += `<rect x="${f(-1.5 * u)}" y="${f(yy)}" width="${f(3 * u)}" height="${f(hh * .14)}" fill="${b}"/><rect x="${f(-1.5 * u)}" y="${f(yy + hh * .86)}" width="${f(3 * u)}" height="${f(hh * .14)}" fill="${b}"/>`;
    let z = `M${f(-1.5 * u)},${f(yy + hh * .3)}`; for (let x = -1.5; x < 1.5; x += .1) z += ` L${f((x + .05) * u)},${f(yy + hh * .7)} L${f((x + .1) * u)},${f(yy + hh * .3)}`;
    g += `<path d="${z}" stroke="${d2}" stroke-width="${f(hh * .1)}" fill="none"/>`;
    for (let x = -1.45; x < 1.5; x += .2) g += `<path d="M${f(x * u)},${f(yy + hh * .5)} l${f(.03 * u)},${f(-hh * .12)} l${f(.03 * u)},${f(hh * .12)} l${f(-.03 * u)},${f(hh * .12)}Z" fill="${a === d2 ? b : a}"/>`;
    return g;
  };
  bandes += galon(y0 + H * .2, H * .09) + galon(y0 + H * .52, H * .07) + galon(y1 - H * .14, H * .1);
  return `<defs><clipPath id="${pid}rb"><path d="${forme}"/></clipPath>${C.lineaire(`${pid}rbo`, [[0, '#000', 0], [.6, '#000', .1], [1, '#000', .55]], 0, 0, 1, 0)}</defs>
    <path d="${forme}" fill="${a}" stroke="#1a0c06" stroke-width="${f(u * .014)}"/><g clip-path="url(#${pid}rb)">${bandes}<rect x="${f(-1.5 * u)}" y="${f(y0)}" width="${f(3 * u)}" height="${f(H)}" fill="url(#${pid}rbo)"/></g>
    <path d="M${f(-.25 * u)},${f(y0 + .02 * u)} Q0,${f(y0 + .3 * u)} ${f(.25 * u)},${f(y0 + .02 * u)}" stroke="${a}" stroke-width="${f(u * .04)}" fill="none"/>
    ${[-.12, -.04, .04, .12].map((x, i) => `<circle cx="${f(x * u)}" cy="${f(y0 + (.2 + (i % 2) * .04) * u)}" r="${f(.03 * u)}" fill="${i % 2 ? '#c8402a' : '#c8c4b8'}" stroke="#3a2a1a" stroke-width="${f(u * .006)}"/>`).join('')}`;
}

function femmeBled(x, y, echelle = 1, t = 0, o = {}) {
  const pid = 'fb' + (o.id ?? 0) + '_', u = 170 * echelle, vieille = (o.age || 'vieille') === 'vieille', P = PAL[vieille ? 'vieille' : 'jeune'];
  const E = C.etat(t, o, 23), vue = o.vue || 'buste', vent = o.vent || 0;
  const T = tete(pid, u, t, o, P, vieille);
  if (vue === 'buste') {
    const y0 = -1.3 * u, ty = y0 - .2 * u - 1.1 * u;
    return `<g transform="translate(${f(x + E.dx)},${f(y + E.dy)})"><defs>${T.defs}</defs>
      <g transform="translate(0,${f(ty)})">${vieille ? '' : cheveux(pid, u, t, P, vent, false)}</g>
      <g transform="scale(${f(1 + E.resp * .01)},1)">${robe(pid, u, y0, .1 * u, P, .95, t)}</g>
      <path d="M${f(-.13 * u)},${f(y0 - .3 * u)} L${f(-.14 * u)},${f(y0 + .06 * u)} L${f(.14 * u)},${f(y0 + .06 * u)} L${f(.13 * u)},${f(y0 - .3 * u)}Z" fill="${P.peauS}"/>
      <g transform="translate(0,${f(ty - E.resp * .01 * u)}) rotate(${f(E.rot)} 0 ${f(1.1 * u)})">${T.svg}${vieille ? foulard(pid, u, t, P) : cheveux(pid, u, t, P, vent, true)}
        ${vieille ? '' : `<circle cx="${f(-.45 * u)}" cy="${f(.68 * u)}" r="${f(.035 * u)}" fill="none" stroke="#d8b040" stroke-width="${f(u * .012)}"/><circle cx="${f(.45 * u)}" cy="${f(.68 * u)}" r="${f(.035 * u)}" fill="none" stroke="#d8b040" stroke-width="${f(u * .012)}"/>`}</g>
      ${o.lumiere ? `<path d="M${f(.3 * u)},${f(ty)} Q${f(.6 * u)},${f(ty + .6 * u)} ${f(.8 * u)},${f(y0 + .4 * u)}" stroke="${o.lumiere}" stroke-width="${f(u * .03)}" fill="none" opacity=".6" filter="url(#${pid}rim)"/><defs>${C.flou(`${pid}rim`, u * .02)}</defs>` : ''}</g>`;
  }
  // vue en pied : longue robe jusqu'au sol, sabots d'âne qui dépassent (o.sabots !== false)
  const hip = -3.1 * u, y0 = -5.0 * u, ty = y0 - .2 * u - 1.1 * u;
  const sab = o.sabots === false ? '' : [-1, 1].map(s => sabot(s * .2 * u, 0, u * .9, s)).join('');
  const bras = [-1, 1].map(s => `<path d="${C.effile([s * .72 * u, y0 + .3 * u], [s * .85 * u, y0 + 1.1 * u], [s * .8 * u, y0 + 1.7 * u], [s * .74 * u, y0 + 2.2 * u], .26 * u, .16 * u, 10, 1)}" fill="${P.robe[0]}" stroke="#1a0c06" stroke-width="${f(u * .012)}"/><ellipse cx="${f(s * .74 * u)}" cy="${f(y0 + 2.3 * u)}" rx="${f(.07 * u)}" ry="${f(.1 * u)}" fill="${P.peau}" stroke="#2a1608" stroke-width="${f(u * .01)}"/>`).join('');
  return `<g transform="translate(${f(x + E.dx)},${f(y + E.dy)}) rotate(${f(E.rot * .3)} 0 0)"><defs>${T.defs}</defs>
    <g transform="translate(0,${f(ty)}) scale(.86)">${vieille ? '' : cheveux(pid, u, t, P, vent, false)}</g>
    ${sab}${robe(pid, u, y0, -.18 * u, P, 1.05, t)}${bras}
    <path d="M${f(-.12 * u)},${f(y0 - .25 * u)} L${f(-.13 * u)},${f(y0 + .06 * u)} L${f(.13 * u)},${f(y0 + .06 * u)} L${f(.12 * u)},${f(y0 - .25 * u)}Z" fill="${P.peauS}"/>
    <g transform="translate(0,${f(ty)}) rotate(${f(E.rot)} 0 ${f(1.1 * u)}) translate(0,${f(1.1 * u)}) scale(.84) translate(0,${f(-1.1 * u)})">${T.svg}${vieille ? foulard(pid, u, t, P) : cheveux(pid, u, t, P, vent, true)}</g></g>`;
}

// sabot d'âne vu de 3/4 profil (x, y = sol, u = taille) : paturon poilu, couronne, paroi de corne inclinée et striée
function sabot(x, y, u, s = 1) {
  const w = .22 * u, h = .2 * u;
  const paroi = `M${f(-w * .55)},${f(-h)} L${f(w * .35)},${f(-h * 1.05)} L${f(w)},0 L${f(-w * .8)},0 Q${f(-w * .75)},${f(-h * .5)} ${f(-w * .55)},${f(-h)}Z`;
  let stries = ''; for (let i = 1; i < 6; i++) { const k = i / 6; stries += `<path d="M${f(lerp(-w * .55, w * .35, k))},${f(-h * (1 + .05 * k))} L${f(lerp(-w * .8, w, k))},0" stroke="#1a1612" stroke-width="${f(u * .006)}" opacity=".6"/>`; }
  let poils = ''; for (let i = 0; i < 16; i++) { const k = i / 15, px = lerp(-w * .6, w * .4, k); poils += `<path d="M${f(px)},${f(-h * 1.05)} q${f(-w * .05)},${f(-h * .3)} ${f(w * .03 + Math.sin(i * 3) * w * .04)},${f(-h * (.5 + .3 * ((i * 7) % 3) / 3))}" stroke="${i % 3 ? '#5a4c40' : '#7a6a5a'}" stroke-width="${f(u * .018)}" stroke-linecap="round" fill="none"/>`; }
  return `<g transform="translate(${f(x)},${f(y)}) scale(${s},1)">
    <path d="M${f(-w * .58)},${f(-h)} C${f(-w * .5)},${f(-h * 1.6)} ${f(-w * .35)},${f(-h * 2.2)} ${f(-w * .3)},${f(-h * 2.8)} L${f(w * .2)},${f(-h * 2.8)} C${f(w * .25)},${f(-h * 2.1)} ${f(w * .5)},${f(-h * 1.5)} ${f(w * .42)},${f(-h * 1.05)}Z" fill="#4e4136" stroke="#1a140e" stroke-width="${f(u * .008)}"/>
    ${[...Array(10)].map((_, i) => `<path d="M${f(-w * .4 + i * w * .07)},${f(-h * (1.3 + (i % 4) * .35))} q${f(w * .03)},${f(h * .2)} ${f(w * .01)},${f(h * .35)}" stroke="#6e5e50" stroke-width="${f(u * .008)}" fill="none"/>`).join('')}${poils}
    <path d="${paroi}" fill="#2c2622" stroke="#050403" stroke-width="${f(u * .01)}"/>${stries}
    <path d="M${f(-w * .45)},${f(-h * .9)} L${f(-w * .65)},${f(-h * .1)}" stroke="#8a8078" stroke-width="${f(u * .014)}" opacity=".6" stroke-linecap="round"/>
    <path d="M${f(-w * .8)},0 L${f(w)},0 L${f(w * .95)},${f(h * .06)} L${f(-w * .78)},${f(h * .06)}Z" fill="#6a6058"/>
    <path d="M${f(-w * .6)},${f(-h * 1.02)} Q${f(-w * .1)},${f(-h * 1.15)} ${f(w * .4)},${f(-h * 1.08)}" stroke="#1a1410" stroke-width="${f(u * .02)}" fill="none"/></g>`;
}

module.exports = { femmeBled, sabot };
