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
  if (e.creux) {
    const k = e.creux;
    return `<g transform="translate(${f(cx)},${f(cy)}) scale(${cote},1)">
      <ellipse cx="0" cy="${f(.01 * u)}" rx="${f(w * .75)}" ry="${f(h * 1.9)}" fill="#1a060a" opacity="${f(.6 * k)}"/>
      <path d="${forme}" fill="#000" transform="scale(1.15,${f(1 + .5 * k)})"/>
      <path d="M${f(-w * .1)},${f(h * .5)} C${f(-w * .14)},${f(h * 2)} ${f(-w * .05)},${f(h * 3.5)} ${f(-w * .02)},${f(h * (3 + 3 * k))}" stroke="#4a0204" stroke-width="${f(u * .018)}" stroke-linecap="round" fill="none" opacity="${f(k)}"/>
      <path d="M${f(w * .12)},${f(h * .5)} C${f(w * .1)},${f(h * 1.6)} ${f(w * .16)},${f(h * 2.4)} ${f(w * .14)},${f(h * (2 + 2 * k))}" stroke="#0a0204" stroke-width="${f(u * .012)}" stroke-linecap="round" fill="none" opacity="${f(k)}"/>
      <circle cx="${f(clamp((o.regard || [0])[0], -1, 1) * w * .15)}" cy="0" r="${f(.03 * u)}" fill="#fff6d8" opacity=".3"/>
      <circle cx="${f(clamp((o.regard || [0])[0], -1, 1) * w * .15)}" cy="0" r="${f(.011 * u)}" fill="#fff"/></g>`;
  }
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

// veines violettes qui partent des yeux et des coins de la bouche + craquelures de la peau
function veinesVisage(u, dech) {
  const r = C.rng(404); let v = '';
  const src = [[-.18, .5], [.18, .5], [-.4, .82], [.4, .82], [0, .2]];
  for (let i = 0; i < 26; i++) {
    const [sx, sy] = src[i % src.length], a = r() * Math.PI * 2, L = (.08 + r() * .2) * dech;
    let x = sx * u, y = sy * u, d = `M${f(x)},${f(y)}`;
    for (let k = 0; k < 4; k++) { x += Math.cos(a + (r() - .5) * 1.2) * L * u / 4; y += Math.sin(a + (r() - .5) * 1.2) * L * u / 4; d += ` L${f(x)},${f(y)}`; }
    v += `<path d="${d}" stroke="${i % 3 ? '#3a0a2a' : '#1a0410'}" stroke-width="${f(u * (.004 + r() * .006))}" fill="none" opacity="${f(clamp(dech * 1.4, 0, .9))}"/>`;
  }
  if (dech > .5) for (let i = 0; i < 6; i++) { const x = (r() - .5) * .7 * u, y = (.15 + r() * .8) * u; v += `<path d="M${f(x)},${f(y)} l${f((r() - .5) * .08 * u)},${f(.05 * u)} l${f((r() - .5) * .06 * u)},${f(.05 * u)} l${f((r() - .5) * .05 * u)},${f(.04 * u)}" stroke="#0a0404" stroke-width="${f(u * .008)}" fill="none" opacity="${f((dech - .5) * 2)}"/>`; }
  return v;
}

// mèches grises et sales qui s'échappent du foulard quand la Ghoula sort
function mechesGrises(u, t, dech) {
  if (dech < .45) return '';
  const r = C.rng(77), k = clamp((dech - .45) * 2.5, 0, 1); let s = '';
  for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, x0 = sd * (.3 + r() * .15) * u, y0 = (.05 + r() * .25) * u, L = (.6 + r() * 1.1) * u * k, sw = Math.sin(t * 2 + i) * .03 * u;
    s += `<path d="${C.effile([x0, y0], [x0 + sd * .05 * u, y0 + L * .3], [x0 - sd * .08 * u + sw, y0 + L * .7], [x0 + sd * (r() - .3) * .2 * u + sw, y0 + L], (.05 + r() * .04) * u, .005 * u, 10, .8)}" fill="${['#8a867a', '#5a574e', '#aaa69a', '#3e3c36'][i % 4]}" opacity=".95"/>`; }
  return s;
}

function tete(pid, u, t, o, P, vieille) {
  const e = { ...(EXPR[o.expr] || EXPR.douce) }, dech = o.dechire || 0, sour = clamp(o.sourire || 0, 0, 1);
  e.peauP = P.peau; e.peauS = P.peauS; e.rides = vieille; e.khol = !vieille; e.jaune = dech > .35 ? (dech - .35) * 2 : 0;
  if (dech > .5) e.vide = true;
  if (dech > .4) e.creux = clamp((dech - .4) / .4, 0, 1);
  const d = C.lisse([[0, 0], [.33 * u, .06 * u], [.45 * u, .38 * u], [.42 * u, .7 * u], [.3 * u, .95 * u], [.12 * u, 1.07 * u], [0, 1.1 * u], [-.12 * u, 1.07 * u], [-.3 * u, .95 * u], [-.42 * u, .7 * u], [-.45 * u, .38 * u], [-.33 * u, .06 * u]]);
  const yb = .85 * u;
  // bouche : douce / pincée / sourire → sourire trop large (dents pointues) → déchirure jusqu'aux oreilles
  const large = Math.max(sour, dech);
  let bouche;
  if (large > .05) {
    const hw = lerp(.09, .44, large) * u, ouv = (lerp(.01, .16, large) + Math.max(0, dech - .5) * .2) * u, lev = lerp(.0, .12, large) * u;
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
        ${dech > 0 ? `<path d="${d}" fill="#6a7a5a" opacity="${f(dech * .55)}"/>` + veinesVisage(u, dech) : ''}</g>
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
  const rr = C.rng(17); let ourlet = '';
  for (let i = 0; i <= 24; i++) { const k = i / 24, x = lerp(-largeBas, largeBas, k) * u; ourlet += ` L${f(x + Math.sin(t * 1.3 + k * 6) * .012 * u)},${f(y1 + (Math.sin(k * 23) * .025 + (rr() - .3) * .04) * u)}`; }
  const forme = `M${f(-.3 * u)},${f(y0)} Q${f(-.7 * u)},${f(y0 + .05 * u)} ${f(-.78 * u)},${f(y0 + .4 * u)} L${f(-largeBas * u)},${f(y1 - .05 * u)}${ourlet} L${f(.78 * u)},${f(y0 + .4 * u)} Q${f(.7 * u)},${f(y0 + .05 * u)} ${f(.3 * u)},${f(y0)}Z`;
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
  // plis du tissu : creux sombres et crêtes claires qui suivent la chute de la robe
  for (let i = 0; i < 7; i++) { const x0 = (-.55 + i * .18) * u, x1 = x0 * largeBas * 1.25 + Math.sin(t * 1.1 + i) * .02 * u, d = `M${f(x0)},${f(y0 + .35 * u)} C${f(x0 + .03 * u)},${f(y0 + H * .4)} ${f(x1 - .04 * u)},${f(y0 + H * .7)} ${f(x1)},${f(y1 + .05 * u)}`;
    bandes += `<path d="${d}" stroke="#000" stroke-width="${f(u * (.06 + (i % 3) * .02))}" opacity=".22" fill="none" filter="url(#${pid}rpf)"/><path d="${d}" stroke="#fff" stroke-width="${f(u * .02)}" opacity=".08" fill="none" transform="translate(${f(.05 * u)},0)" filter="url(#${pid}rpf)"/>`; }
  bandes += `<rect x="${f(-1.5 * u)}" y="${f(y1 - H * .12)}" width="${f(3 * u)}" height="${f(H * .14)}" fill="url(#${pid}rbt)"/>`;
  for (let i = 0; i < 26; i++) { const x = (rr() * 2 - 1) * largeBas * u; bandes += `<path d="M${f(x)},${f(y1)} l${f((rr() - .5) * .03 * u)},${f((.03 + rr() * .06) * u)}" stroke="${c2}" stroke-width="${f(u * .006)}" opacity=".8"/>`; }
  return `<defs><clipPath id="${pid}rb"><path d="${forme}"/></clipPath>${C.lineaire(`${pid}rbo`, [[0, '#000', 0], [.6, '#000', .1], [1, '#000', .55]], 0, 0, 1, 0)}${C.lineaire(`${pid}rbt`, [[0, '#3a2a1a', 0], [1, '#3a2a1a', .6]])}${C.flou(`${pid}rpf`, u * .012)}</defs>
    <path d="${forme}" fill="${a}" stroke="#1a0c06" stroke-width="${f(u * .014)}"/><g clip-path="url(#${pid}rb)">${bandes}<rect x="${f(-1.5 * u)}" y="${f(y0)}" width="${f(3 * u)}" height="${f(H)}" fill="url(#${pid}rbo)"/></g>
    <path d="M${f(-.25 * u)},${f(y0 + .02 * u)} Q0,${f(y0 + .3 * u)} ${f(.25 * u)},${f(y0 + .02 * u)}" stroke="${a}" stroke-width="${f(u * .04)}" fill="none"/>
    ${[-.12, -.04, .04, .12].map((x, i) => `<circle cx="${f(x * u)}" cy="${f(y0 + (.2 + (i % 2) * .04) * u)}" r="${f(.03 * u)}" fill="${i % 2 ? '#c8402a' : '#c8c4b8'}" stroke="#3a2a1a" stroke-width="${f(u * .006)}"/>`).join('')}`;
}

// main qui pend le long de la robe : paume, 4 doigts longs et maigres, ongles foncés
function mainPend(x, y, u, s, P) {
  let d = `<path d="M${f(-.07 * u)},0 C${f(-.09 * u)},${f(.08 * u)} ${f(-.08 * u)},${f(.16 * u)} ${f(-.05 * u)},${f(.2 * u)} L${f(.05 * u)},${f(.2 * u)} C${f(.08 * u)},${f(.15 * u)} ${f(.08 * u)},${f(.07 * u)} ${f(.07 * u)},0Z" fill="${P.peau}" stroke="#2a1608" stroke-width="${f(u * .008)}"/>`;
  [-.04, -.013, .013, .04].forEach((dx, i) => { const L = [.17, .21, .2, .15][i] * u; d += `<path d="M${f(dx * u * 1.1)},${f(.18 * u)} q${f(dx * .3 * u)},${f(L * .6)} ${f(dx * .2 * u)},${f(L)}" stroke="#2a1608" stroke-width="${f(u * .034)}" stroke-linecap="round" fill="none"/><path d="M${f(dx * u * 1.1)},${f(.18 * u)} q${f(dx * .3 * u)},${f(L * .6)} ${f(dx * .2 * u)},${f(L)}" stroke="${P.peau}" stroke-width="${f(u * .024)}" stroke-linecap="round" fill="none"/><circle cx="${f(dx * u * 1.1 + dx * .2 * u)}" cy="${f(.18 * u + L)}" r="${f(.011 * u)}" fill="#2a1a14"/>`; });
  d += `<path d="M${f(-s * .065 * u)},${f(.03 * u)} q${f(-s * .04 * u)},${f(.1 * u)} ${f(-s * .01 * u)},${f(.17 * u)}" stroke="#2a1608" stroke-width="${f(u * .03)}" stroke-linecap="round" fill="none"/>`;
  return `<g transform="translate(${f(x)},${f(y)})">${d}</g>`;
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
      <g transform="translate(0,${f(ty - E.resp * .01 * u)}) rotate(${f(E.rot)} 0 ${f(1.1 * u)})">${T.svg}${vieille ? foulard(pid, u, t, P) + mechesGrises(u, t, o.dechire || 0) : cheveux(pid, u, t, P, vent, true)}
        ${vieille ? '' : `<circle cx="${f(-.45 * u)}" cy="${f(.68 * u)}" r="${f(.035 * u)}" fill="none" stroke="#d8b040" stroke-width="${f(u * .012)}"/><circle cx="${f(.45 * u)}" cy="${f(.68 * u)}" r="${f(.035 * u)}" fill="none" stroke="#d8b040" stroke-width="${f(u * .012)}"/>`}</g>
      ${o.lumiere ? `<path d="M${f(.3 * u)},${f(ty)} Q${f(.6 * u)},${f(ty + .6 * u)} ${f(.8 * u)},${f(y0 + .4 * u)}" stroke="${o.lumiere}" stroke-width="${f(u * .03)}" fill="none" opacity=".6" filter="url(#${pid}rim)"/><defs>${C.flou(`${pid}rim`, u * .02)}</defs>` : ''}</g>`;
  }
  // vue en pied : longue robe jusqu'au sol, sabots d'âne qui dépassent (o.sabots !== false)
  const hip = -3.1 * u, y0 = -5.0 * u, ty = y0 - .2 * u - 1.1 * u;
  const sab = o.sabots === false ? '' : [-1, 1].map(s => sabot(s * .21 * u, 0, u * .95, s, { jambe: 4.5 })).join('');
  const bras = [-1, 1].map(s => `<path d="${C.effile([s * .72 * u, y0 + .3 * u], [s * .85 * u, y0 + 1.1 * u], [s * .8 * u, y0 + 1.7 * u], [s * .74 * u, y0 + 2.2 * u], .26 * u, .16 * u, 10, 1)}" fill="${P.robe[0]}" stroke="#1a0c06" stroke-width="${f(u * .012)}"/>${mainPend(s * .74 * u, y0 + 2.2 * u, u, s, P)}`).join('');
  return `<g transform="translate(${f(x + E.dx)},${f(y + E.dy)}) rotate(${f(E.rot * .3)} 0 0)"><defs>${T.defs}</defs>
    <g transform="translate(0,${f(ty)}) scale(.86)">${vieille ? '' : cheveux(pid, u, t, P, vent, false)}</g>
    ${sab}${robe(pid, u, y0, -.42 * u, P, 1.05, t)}${bras}
    <path d="M${f(-.12 * u)},${f(y0 - .25 * u)} L${f(-.13 * u)},${f(y0 + .06 * u)} L${f(.13 * u)},${f(y0 + .06 * u)} L${f(.12 * u)},${f(y0 - .25 * u)}Z" fill="${P.peauS}"/>
    <g transform="translate(0,${f(ty)}) rotate(${f(E.rot)} 0 ${f(1.1 * u)}) translate(0,${f(1.1 * u)}) scale(.84) translate(0,${f(-1.1 * u)})">${T.svg}${vieille ? foulard(pid, u, t, P) : cheveux(pid, u, t, P, vent, true)}</g></g>`;
}

// sabot d'âne réaliste (x, y = sol, u = taille) : jambe grise maigre et poilue qui monte sous la robe (o.jambe en hauteurs de sabot),
// boulet osseux, fanons de poils sales qui retombent, corne noire striée, fendue et ébréchée, boue et sang séché
function sabot(x, y, u, s = 1, o = {}) {
  const w = .2 * u, h = .2 * u, J = (o.jambe ?? 3.2) * h, r = C.rng(31 + (s > 0 ? 1 : 0));
  const d = `<defs>${C.lineaire('sbC', [[0, '#4a4440'], [.3, '#1c1816'], [.7, '#0a0807'], [1, '#2a2420']], 0, 0, 1, 0)}${C.lineaire('sbJ', [[0, '#6a6258'], [.5, '#8a8274'], [1, '#3e3830']], 0, 0, 1, 0)}${C.flou('sbF', u * .01)}</defs>`;
  // jambe : canon fin + boulet
  const jambe = `<path d="M${f(-w * .2)},${f(-J)} C${f(-w * .22)},${f(-J * .6)} ${f(-w * .3)},${f(-h * 2.2)} ${f(-w * .46)},${f(-h * 1.7)} Q${f(-w * .58)},${f(-h * 1.35)} ${f(-w * .48)},${f(-h * 1.15)} L${f(w * .48)},${f(-h * 1.15)} Q${f(w * .58)},${f(-h * 1.35)} ${f(w * .44)},${f(-h * 1.7)} C${f(w * .28)},${f(-h * 2.2)} ${f(w * .22)},${f(-J * .6)} ${f(w * .2)},${f(-J)}Z" fill="url(#sbJ)" stroke="#16120e" stroke-width="${f(u * .008)}"/>`;
  let poils = '';
  for (let i = 0; i < 26; i++) { const k = r(), px = (k - .5) * w * .7, py = -J + r() * (J - h * 1.6); poils += `<path d="M${f(px)},${f(py)} q${f((r() - .5) * w * .1)},${f(h * .12)} ${f((r() - .5) * w * .08)},${f(h * (.15 + r() * .15))}" stroke="${r() < .5 ? '#3a342c' : '#9a9284'}" stroke-width="${f(u * .005)}" fill="none" opacity=".8"/>`; }
  // fanons : longs poils sales qui retombent sur la couronne
  let fanons = '';
  for (let i = 0; i < 48; i++) { const k = r(), px = lerp(-w * .6, w * .6, k), L = h * (.25 + r() * .55), sw = (r() - .5) * w * .25;
    fanons += `<path d="M${f(px * .8)},${f(-h * 1.75)} Q${f(px + sw)},${f(-h * 1.45)} ${f(px * 1.1 + sw * 1.6)},${f(-h * 1.65 + L * 1.2)}" stroke="${['#2a241e', '#4a4034', '#1a1612', '#7a6e5e', '#121010'][i % 5]}" stroke-width="${f(u * (.003 + r() * .006))}" stroke-linecap="round" fill="none"/>`; }
  // corne : vue de 3/4 face, s'évase vers le sol, pince arrondie, bord ébréché
  let bord = ''; for (let i = 0; i <= 10; i++) { const k = i / 10; bord += ` L${f(lerp(w * .84, -w * .84, k))},${f(-(i % 3 === 1 ? .03 : 0) * h - r() * .03 * h)}`; }
  const corne = `M${f(-w * .56)},${f(-h * 1.2)} Q0,${f(-h * 1.32)} ${f(w * .56)},${f(-h * 1.2)} C${f(w * .66)},${f(-h * .8)} ${f(w * .8)},${f(-h * .3)} ${f(w * .84)},0${bord} C${f(-w * .8)},${f(-h * .3)} ${f(-w * .66)},${f(-h * .8)} ${f(-w * .56)},${f(-h * 1.2)}Z`;
  let stries = '';
  for (let i = 1; i < 9; i++) { const k = i / 9, xa = lerp(-w * .55, w * .55, k), xb = lerp(-w * .82, w * .82, k); stries += `<path d="M${f(xa)},${f(-h * 1.22)} L${f(xb)},0" stroke="#000" stroke-width="${f(u * .004)}" opacity=".45"/>`; }
  for (let i = 1; i < 4; i++) stries += `<path d="M${f(-w * (.62 + i * .09))},${f(-h * (1 - i * .24))} Q0,${f(-h * (1.08 - i * .24))} ${f(w * (.62 + i * .09))},${f(-h * (1 - i * .24))}" stroke="#000" stroke-width="${f(u * .005)}" fill="none" opacity=".35"/>`;
  const fente = `<path d="M${f(w * .15)},${f(-h * 1.05)} l${f(w * .04)},${f(h * .3)} l${f(-w * .05)},${f(h * .25)} l${f(w * .06)},${f(h * .3)} l${f(-w * .02)},${f(h * .2)}" stroke="#000" stroke-width="${f(u * .01)}" fill="none"/>`;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${s},1)">${d}
    <ellipse cx="0" cy="${f(h * .02)}" rx="${f(w * 1.25)}" ry="${f(h * .14)}" fill="#000" opacity=".6" filter="url(#sbF)"/>
    ${jambe}${poils}
    <circle cx="${f(-w * .12)}" cy="${f(-h * 1.45)}" r="${f(w * .09)}" fill="#5a0e0a" opacity=".8"/><path d="M${f(-w * .12)},${f(-h * 1.4)} q${f(w * .02)},${f(h * .3)} 0,${f(h * .5)}" stroke="#4a0806" stroke-width="${f(u * .008)}" opacity=".8"/>
    <path d="${corne}" fill="url(#sbC)" stroke="#030202" stroke-width="${f(u * .01)}"/>${stries}${fente}
    <path d="M${f(-w * .45)},${f(-h * .95)} C${f(-w * .6)},${f(-h * .6)} ${f(-w * .75)},${f(-h * .3)} ${f(-w * .8)},${f(-h * .08)}" stroke="#d8d0c4" stroke-width="${f(u * .016)}" stroke-linecap="round" fill="none" opacity=".35"/>
    <path d="M${f(-w * .84)},${f(-h * .12)} Q0,${f(-h * .02)} ${f(w * .84)},${f(-h * .12)} L${f(w * .84)},0 L${f(-w * .84)},0Z" fill="#4a3a28" opacity=".55"/>
    ${fanons}</g>`;
}

module.exports = { femmeBled, sabot };
