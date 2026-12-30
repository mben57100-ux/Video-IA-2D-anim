// Planches de contrôle : 4 vignettes (repos / bouche ouverte / tremble / screamer) par personnage
// usage : node demo/planche.js [ghoula|enfants|femme|heros|tous]
'use strict';
const path = require('path');
const C = require('../personnages/communs');
const { ghoula } = require('../personnages/ghoula');
const { enfantsYeuxNoirs } = require('../personnages/enfantsYeuxNoirs');
const { femmeFleuve } = require('../personnages/femmeFleuve');
const { heros } = require('../personnages/heros');
const { png } = require('./rendu');
const OUT = path.join(__dirname, '..', 'sortie');

// fond de contrôle : noir bleuté + halo de lune
const fond = (id, lum = '#9ab4ff') => `<defs>${C.radial(`fd${id}`, [[0, lum, .22], [.5, '#1a1a24', .5], [1, '#05060c', 0]], { cx: .3, cy: .25, r: .8 })}</defs><rect width="1080" height="1920" fill="#0a0b12"/><rect width="1080" height="1920" fill="url(#fd${id})"/>`;

function vignette(i, contenu, t, fx = {}) {
  const s = C.cadre(fond(i) + contenu, t, { id: i, ...fx });
  return s.replace(/^<svg ([^>]*?)width="1080" height="1920"/, `<svg $1x="${(i % 4) * 540}" y="${Math.floor(i / 4) * 1010 + 50}" width="540" height="960"`);
}
function planche(titre, vignettes, lignes = 1) {
  const W = 2160, H = 1010 * lignes + 50;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#111"/>
    ${vignettes.map(v => v.svg).join('')}
    ${vignettes.map((v, i) => `<text x="${(i % 4) * 540 + 270}" y="${Math.floor(i / 4) * 1010 + 38}" fill="#ddd" font-family="sans-serif" font-size="30" text-anchor="middle">${v.label}</text>`).join('')}
  </svg>`;
}
// les 4 états standards d'un monstre
function quatreEtats(fn, ancre, ech, extra = {}) {
  const [x, y] = ancre;
  const ts = 2.3, sc = 3.0, tsc = sc + .32;
  const fx = C.effetsScreamer(tsc, sc);
  return [
    { label: 'repos', svg: vignette(0, fn(x, y, ech, ts, { id: 0, ...extra }), ts) },
    { label: 'bouche ouverte', svg: vignette(1, fn(x, y, ech, ts, { id: 1, open: 1, ...extra }), ts) },
    { label: 'tremble + penche', svg: vignette(2, fn(x, y, ech, 1.25, { id: 2, tremble: 1, penche: 28, ...extra }), 1.25) },
    { label: 'screamer', svg: vignette(3, fn(x, y, ech * .8, tsc, { id: 3, screamer: sc, ...extra }), tsc, fx) },
  ];
}

const PLANCHES = {
  ghoula: () => planche('Ghoula', [...quatreEtats(ghoula, [540, 1850], 2.4, { mains: true }),
    { label: 'vue pied', svg: vignette(4, ghoula(540, 1840, .95, 2, { id: 4, vue: 'pied' }), 2) },
    { label: 'quatre pattes', svg: vignette(5, ghoula(540, 1700, 1.1, 2, { id: 5, vue: 'quatrePattes' }), 2) },
    { label: '2 instances', svg: vignette(6, ghoula(330, 1450, 1.1, 1, { id: 6 }) + ghoula(760, 1850, 1.4, 2, { id: 7, open: .6 }), 2) },
    { label: 'avance 1', svg: vignette(7, ghoula(540, 1950, 1.0, 2, { id: 8, avance: 1 }), 2) }], 2),
  enfants: () => planche('Enfants', [...quatreEtats((x, y, e, t, o) => enfantsYeuxNoirs(x, y, e, t, { ...o, genre: 'garcon' }), [540, 1850], 2.4),
    ...quatreEtats((x, y, e, t, o) => enfantsYeuxNoirs(x, y, e, t, { ...o, genre: 'fille', id: (o.id ?? 0) + 10 }), [540, 1850], 2.4).map((v, i) => ({ label: 'fille ' + v.label, svg: v.svg.replace(/x="(\d+)" y="50"/, (m, a) => `x="${a}" y="1060"`) }))], 2),
  femme: () => planche('Femme du fleuve', [...quatreEtats(femmeFleuve, [540, 1850], 2.4),
    { label: 'vue pied', svg: vignette(4, femmeFleuve(540, 1840, .85, 2, { id: 4, vue: 'pied' }), 2) },
    { label: 'tête retournée', svg: vignette(5, femmeFleuve(540, 1850, 2.4, 2, { id: 5, sansVisage: true }), 2) },
    { label: 'tourne 0.5', svg: vignette(6, femmeFleuve(540, 1850, 2.4, 2, { id: 6, tourne: .5 }), 2) },
    { label: 'de dos (tourne 0)', svg: vignette(7, femmeFleuve(540, 1850, 2.4, 2, { id: 7, tourne: 0 }), 2) }], 2),
  heros: () => planche('Zeyro', [
    { label: 'buste neutre', svg: vignette(0, heros(540, 1850, 2.3, 1, { id: 0, vue: 'buste', expr: 'neutre' }), 1) },
    { label: 'inquiet', svg: vignette(1, heros(540, 1850, 2.3, 1, { id: 1, vue: 'buste', expr: 'inquiet', regard: [-1, 0] }), 1) },
    { label: 'terrifié', svg: vignette(2, heros(540, 1850, 2.3, 1, { id: 2, vue: 'buste', expr: 'terrifie', regard: [3, -3] }), 1) },
    { label: 'déterminé / soulagé', svg: vignette(3, heros(330, 1750, .9, 1, { id: 3, vue: 'buste', expr: 'determine' }) + heros(760, 1750, .9, 1, { id: 13, vue: 'buste', expr: 'soulage' }), 1) },
    { label: 'pied', svg: vignette(4, heros(540, 1800, .55, 1, { id: 4, vue: 'pied', expr: 'inquiet' }), 1) },
    { label: 'dos course (8 poses)', svg: vignette(5, [0, 1, 2, 3, 4, 5, 6, 7].map(k => heros(170 + (k % 4) * 245, 900 + Math.floor(k / 4) * 900, .3, 0, { id: 20 + k, vue: 'dos', pose: k })).join(''), 1) },
    { label: 'profil', svg: vignette(6, heros(540, 1800, .55, 1, { id: 6, vue: 'profil', expr: 'inquiet' }), 1) },
    { label: '1re personne', svg: vignette(7, heros(540, 1920, 1.5, 1, { id: 7, vue: 'fps' }), 1) }], 2),
};

(async () => {
  const quoi = process.argv[2] || 'tous';
  for (const [nom, fn] of Object.entries(PLANCHES)) {
    if (quoi !== 'tous' && quoi !== nom) continue;
    const s = fn(); const m = s.match(/height="(\d+)"/);
    await png(s, path.join(OUT, `planche-${nom}.png`), 2160, +m[1]);
    console.log('planche', nom);
  }
})();
