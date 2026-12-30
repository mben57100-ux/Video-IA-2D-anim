// Mini-vidéo de démonstration (20 s, 1080x1920, 30 i/s)
//  0–3 s    Zeyro de face, inquiet (couloir)
//  3–6 s    Zeyro de dos qui court dans le couloir sombre
//  6–9 s    Vue 1re personne avec la lampe
//  9–12,5 s La Ghoula sort du noir et avance
//  12,5–15,5 Les enfants aux yeux noirs derrière une vitre
//  15,5–18,5 La femme du fleuve tourne la tête
//  18,5–20  Screamer final
// usage : node demo/anim.js [debut fin] (sans argument : vidéo complète → sortie/demo.mp4)
'use strict';
const path = require('path');
const C = require('../personnages/communs');
const { f } = C;
const { heros, faisceauFps } = require('../personnages/heros');
const { ghoula } = require('../personnages/ghoula');
const { enfantsYeuxNoirs } = require('../personnages/enfantsYeuxNoirs');
const { femmeFleuve } = require('../personnages/femmeFleuve');
const { video, png } = require('./rendu');

// ---------- décors (une seule source de lumière par plan) ----------
// couloir en perspective, néon qui grésille (lumière froide), point de fuite (vx, vy)
function couloir(t, o = {}) {
  const vx = 540, vy = o.vy ?? 820, bw = 230, bh = 300, flick = o.flicker === false ? 1 : (C.hash(Math.floor(t * 12), 3) < .1 ? .35 : 1);
  const L = (o.lum ?? 1) * flick;
  const b = [vx - bw / 2, vy - bh / 2, vx + bw / 2, vy + bh / 2];
  let portes = '';
  for (let i = 0; i < 4; i++) {
    const k = [.15, .38, .58, .74][i], k2 = k + .1;
    const lx = x => C.lerp(0, b[0], x), ty = x => C.lerp(-200, b[1], x), by = x => C.lerp(1920 + 300, b[3], x);
    for (const s of [0, 1]) {
      const X = x => s ? 1080 - lx(x) : lx(x);
      portes += `<path d="M${f(X(k))},${f(C.lerp(ty(k), by(k), .3))} L${f(X(k2))},${f(C.lerp(ty(k2), by(k2), .3))} L${f(X(k2))},${f(by(k2))} L${f(X(k))},${f(by(k))}Z" fill="#0b0c12" stroke="#1d1e28" stroke-width="4"/>`;
    }
  }
  return `<defs>${C.lineaire('cs', [[0, '#1a1a24'], [1, '#08090f']])}${C.lineaire('cm', [[0, '#05060c'], [1, '#14151e']], 0, 0, 1, 0)}${C.lineaire('cmr', [[0, '#14151e'], [1, '#05060c']], 0, 0, 1, 0)}
      ${C.radial('cl', [[0, '#9ab4ff', .35 * L], [1, '#9ab4ff', 0]], { cx: vx, cy: vy - 260, r: 700, user: true })}</defs>
    <rect width="1080" height="1920" fill="#05060c"/>
    <path d="M0,-200 L${b[0]},${b[1]} L${b[0]},${b[3]} L0,2220Z" fill="url(#cm)"/><path d="M1080,-200 L${b[2]},${b[1]} L${b[2]},${b[3]} L1080,2220Z" fill="url(#cmr)"/>
    <path d="M0,-200 L1080,-200 L${b[2]},${b[1]} L${b[0]},${b[1]}Z" fill="#0a0b10"/><path d="M0,2220 L1080,2220 L${b[2]},${b[3]} L${b[0]},${b[3]}Z" fill="url(#cs)"/>
    <rect x="${b[0]}" y="${b[1]}" width="${bw}" height="${bh}" fill="#020204"/>${portes}
    ${[0, 1, 2, 3, 4].map(i => { const k = .05 + i * .2; return `<path d="M${f(C.lerp(0, b[0], k))},${f(C.lerp(2220, b[3], k))} L${f(C.lerp(1080, b[2], k))},${f(C.lerp(2220, b[3], k))}" stroke="#1a1b26" stroke-width="${f(6 - i)}"/>`; }).join('')}
    <rect x="${vx - 90}" y="${vy - 420}" width="180" height="14" rx="6" fill="#dfe8ff" opacity="${f(.85 * L)}"/>
    <rect width="1080" height="1920" fill="url(#cl)"/>`;
}

// vitre de nuit vue de l'intérieur : cadre, pluie qui coule, reflet
function vitre(t, dedans) {
  const g = [180, 380, 900, 1500];   // x, y, largeur, hauteur de la vitre
  let pluie = '';
  for (let i = 0; i < 40; i++) {
    const x = g[0] + C.hash(i, 1) * g[2], v = 60 + C.hash(i, 2) * 220, y = g[1] + ((t * v + C.hash(i, 3) * g[3]) % g[3]), L = 20 + C.hash(i, 4) * 60;
    pluie += `<path d="M${f(x)},${f(y - L)} L${f(x + 2)},${f(y)}" stroke="#b8c8e0" stroke-opacity=".35" stroke-width="2.5"/><circle cx="${f(x + 2)}" cy="${f(y)}" r="3.5" fill="#d8e4f4" opacity=".5"/>`;
  }
  for (let i = 0; i < 60; i++) pluie += `<circle cx="${f(g[0] + C.hash(i, 7) * g[2])}" cy="${f(g[1] + C.hash(i, 8) * g[3])}" r="${f(2 + C.hash(i, 9) * 4)}" fill="#cfdcf0" opacity=".28"/>`;
  return `<defs><clipPath id="vg"><rect x="${g[0]}" y="${g[1]}" width="${g[2]}" height="${g[3]}"/></clipPath>${C.lineaire('vr', [[0, '#9ab4ff', .12], [.4, '#9ab4ff', 0], [.6, '#9ab4ff', 0], [1, '#9ab4ff', .08]], 0, 0, 1, 1)}
      ${C.radial('vlune', [[0, '#9ab4ff', .3], [1, '#9ab4ff', 0]], { cx: .7, cy: .1, r: .9 })}</defs>
    <rect width="1080" height="1920" fill="#06070c"/>
    <g clip-path="url(#vg)"><rect x="${g[0]}" y="${g[1]}" width="${g[2]}" height="${g[3]}" fill="#0b0f1a"/><rect x="${g[0]}" y="${g[1]}" width="${g[2]}" height="${g[3]}" fill="url(#vlune)"/>
      ${dedans}<rect x="${g[0]}" y="${g[1]}" width="${g[2]}" height="${g[3]}" fill="#0a1424" opacity=".25"/>${pluie}<rect x="${g[0]}" y="${g[1]}" width="${g[2]}" height="${g[3]}" fill="url(#vr)"/></g>
    <rect x="${g[0] - 40}" y="${g[1] - 40}" width="${g[2] + 80}" height="${g[3] + 80}" fill="none" stroke="#14110e" stroke-width="80"/>
    <rect x="${g[0] - 40}" y="${g[1] - 40}" width="${g[2] + 80}" height="${g[3] + 80}" fill="none" stroke="#2a241c" stroke-width="6"/>
    <rect x="${g[0] + g[2] / 2 - 18}" y="${g[1]}" width="36" height="${g[3]}" fill="#14110e"/><rect x="${g[0]}" y="${g[1] + g[3] * .42}" width="${g[2]}" height="36" fill="#14110e"/>
    <rect x="0" y="${g[1] + g[3] + 40}" width="1080" height="60" fill="#1a1612"/>`;
}

// fleuve de nuit, lune bleue, reflets qui scintillent, brume
function fleuve(t) {
  let reflets = '';
  for (let i = 0; i < 26; i++) { const y = 1180 + i * 28, w = 40 + (i % 5) * 30 + 30 * Math.sin(t * 2 + i); reflets += `<rect x="${f(700 - w / 2 + Math.sin(t * 1.3 + i * 1.7) * 18)}" y="${y}" width="${f(w)}" height="4" fill="#9ab4ff" opacity="${f(.35 - i * .01)}"/>`; }
  let arbres = '';
  for (let i = 0; i < 9; i++) { const x = i * 130 - 40, h = 260 + C.hash(i, 3) * 200; arbres += `<path d="M${x},1150 Q${x + 30},${1150 - h} ${x + 65},${1150 - h * .9} Q${x + 100},${1150 - h * .6} ${x + 140},1150Z" fill="#06080d"/>`; }
  return `<defs>${C.lineaire('fc', [[0, '#05060c'], [1, '#121626']])}${C.lineaire('fe', [[0, '#0e1322'], [1, '#04050a']])}${C.radial('fh', [[0, '#9ab4ff', .25], [1, '#9ab4ff', 0]], { cx: .65, cy: .3, r: .5 })}${C.flou('fbr', 30)}</defs>
    <rect width="1080" height="1920" fill="url(#fc)"/><rect width="1080" height="1920" fill="url(#fh)"/>
    <circle cx="700" cy="560" r="70" fill="#c8d6ff"/><circle cx="700" cy="560" r="150" fill="#9ab4ff" opacity=".18" filter="url(#fbr)"/>
    ${arbres}<rect y="1150" width="1080" height="770" fill="url(#fe)"/>${reflets}
    <rect x="-100" y="${1080 + Math.sin(t * .4) * 20}" width="1300" height="160" fill="#8a9ab8" opacity=".12" filter="url(#fbr)"/>`;
}
// surface de l'eau par-dessus le corps (le perso est dans le fleuve)
const eauDevant = (t, y) => `<rect y="${y}" width="1080" height="${1920 - y}" fill="#070a12" opacity=".92"/>${[0, 1, 2, 3, 4].map(i => `<path d="M0,${f(y + i * 26 + 4)} ${[...Array(12)].map((_, k) => `Q${k * 90 + 45},${f(y + i * 26 + Math.sin(t * 2 + k + i) * 6)} ${(k + 1) * 90},${f(y + i * 26 + 4)}`).join(' ')}" stroke="#9ab4ff" stroke-opacity="${f(.25 - i * .04)}" stroke-width="3" fill="none"/>`).join('')}`;

// ---------- montage ----------
const fondu = (t, a, b, d = .18) => Math.max(0, 1 - Math.min(t - a, b - t) / d);   // noir en entrée/sortie de plan

function image(t) {
  let contenu = '', fx = {}, noir = 0, zoom = 0;
  if (t < 3) {                                     // Zeyro de face, inquiet
    zoom = t * .02;
    contenu = couloir(t, { lum: .8 }) + `<rect width="1080" height="1920" fill="#000" opacity=".35"/>`
      + heros(540, 1980, 2.6, t, { id: 1, vue: 'buste', expr: t < 1.8 ? 'inquiet' : 'terrifie', regard: [Math.sin(t * 1.6) * 1.2, -.1] });
    noir = fondu(t, -1, 3);
  } else if (t < 6) {                              // de dos, il court
    const k = (t - 3) / 3;
    contenu = couloir(t) + heros(540, 1780 - k * 260, .95 - k * .3, t, { id: 2, vue: 'dos' });
    noir = fondu(t, 3, 6);
  } else if (t < 9) {                              // 1re personne : seul le faisceau éclaire
    const F = faisceauFps(1.6, t);
    const loin = t > 7.6 ? ghoula(540 + Math.sin(t) * 30, 1080, .32, t, { id: 9, respire: true }) : '';
    contenu = `<defs><mask id="mfx" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="#000"/><path d="${F.d}" fill="#fff" filter="url(#mfb)"/></mask>${C.flou('mfb', 40)}</defs>
      <rect width="1080" height="1920" fill="#020204"/><g mask="url(#mfx)">${couloir(t, { flicker: false, lum: 1.4 })}${loin}</g>` + heros(540, 1920, 1.6, t, { id: 3, vue: 'fps' });
    noir = fondu(t, 6, 9);
  } else if (t < 12.5) {                           // la Ghoula sort du noir et avance
    const k = (t - 9) / 3.5;
    contenu = couloir(t, { lum: .6 }) + `<g opacity="${f(C.clamp(k * 3, 0, 1))}">${ghoula(540, 1960, 1.25, t, { id: 4, avance: C.easeIn(C.clamp(k * 1.15, 0, 1)), mains: k > .45, open: C.clamp((k - .6) * 2, 0, .55), regard: [0, .2] })}</g>`
      + `<rect width="1080" height="1920" fill="#000" opacity="${f(.4 * (1 - k) ** 2)}"/>`;
    noir = fondu(t, 9, 12.5);
  } else if (t < 15.5) {                           // enfants derrière la vitre
    const k = (t - 12.5) / 3;
    contenu = vitre(t, enfantsYeuxNoirs(390, 1820, 1.45, t, { id: 5, genre: 'garcon', sourire: .15 + k * .7, respire: true })
      + enfantsYeuxNoirs(760, 1850, 1.4, t, { id: 6, genre: 'fille', sourire: .1 + k * .85, penche: k > .6 ? 14 : 0 }));
    zoom = k * .06;
    noir = fondu(t, 12.5, 15.5);
  } else if (t < 18.5) {                           // la femme du fleuve tourne la tête
    const k = C.clamp((t - 16.2) / 1.0, 0, 1);
    contenu = fleuve(t) + femmeFleuve(620, 1990, 1.6, t, { id: 7, tourne: k, penche: t > 17.6 ? 18 : 0, tremble: t > 17.9 ? .6 : 0, open: t > 17.9 ? .4 : 0 }) + eauDevant(t, 1720);
    zoom = (t - 15.5) * .03;
    noir = fondu(t, 15.5, 18.5);
  } else {                                         // screamer final
    const t0 = 18.95;
    contenu = couloir(t, { lum: .5 }) + `<rect width="1080" height="1920" fill="#000" opacity=".4"/>` + ghoula(540, 1820, 1.15, t, { id: 8, screamer: t0, mains: true, tremble: .4 });
    fx = C.effetsScreamer(t, t0);
    noir = t < 18.65 ? fondu(t, 18.5, 30) : 0;
  }
  if (noir > 0) contenu += `<rect width="1080" height="1920" fill="#000" opacity="${f(noir)}"/>`;
  return C.cadre(contenu, t, { id: 0, zoom, ...fx });
}

(async () => {
  const a = process.argv.slice(2).map(Number);
  if (a.length === 1) { await png(image(a[0]), path.join(__dirname, '..', 'sortie', `demo_t${a[0]}.png`)); return; }
  await video(image, 20, path.join(__dirname, '..', 'sortie', 'demo.mp4'), 4);
})();
module.exports = { image };
