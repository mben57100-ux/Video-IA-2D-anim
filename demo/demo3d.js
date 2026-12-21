// Démo « décors 3D » v2 (26 s, 1080x1920, 30 i/s) — vraie caméra dans des paysages en perspective,
// persos ré-éclairés par la scène (liseré de lune / néon), ombres de contact, buée, pluie, éclairs, flou de bougé
//  0–4,5 s    FORÊT     : travelling avant sous la pluie, Zeyro court devant ; silhouette au loin
//  4,5–9,5 s  CIMETIÈRE : derrière la grille, orage. Chaque éclair révèle la Ghoula… plus près à chaque fois
//  9,5–13,5 s COULOIR   : couloir 3D, néons par zones, la Ghoula avance du fond par à-coups (elle s'éteint avec les néons)
//  13,5–18 s  FLEUVE    : grue qui descend vers la surface → la femme se retourne (reflet dans l'eau)
//  18–22 s    DÉSERT    : travelling latéral, la Ghoula passe la crête à quatre pattes et rampe vers nous
//  22–26 s    FORÊT     : Zeyro s'arrête… panoramique fouetté (flou de bougé) → screamer
// usage : node demo/demo3d.js            → sortie/demo3d.mp4
//         node demo/demo3d.js 3.2 7 12   → PNG de contrôle (sortie/demo3d-<t>.png)
'use strict';
const path = require('path');
const C = require('../personnages/communs');
const { f, clamp, lerp, easeIn, easeOut, easeInOut } = C;
const D = require('../decors/decors3d');
const { heros } = require('../personnages/heros');
const { ghoula } = require('../personnages/ghoula');
const { femmeFleuve } = require('../personnages/femmeFleuve');
const { video, png } = require('./rendu');

const chemin = Z => D.monde('foret').chemin(Z);
const k01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const COUPES = [4.5, 9.5, 13.5, 18, 22];

function image(t) {
  let contenu, fx = { chroma: 0, flash: 0, secousse: 0 }, zoom = 0;

  if (t < 4.5) {                                                   // ---- FORÊT : travelling avant sous la pluie
    const k = t / 4.5, z = lerp(0, 10, easeInOut(k) * .3 + k * .7);
    const cam = D.epaule({ x: chemin(z + 3) * .8, y: 1.45 + Math.abs(Math.sin(t * 7.5)) * .04, z, f: 1150, cy: 900, focus: 5, ouverture: 1.4 }, t, 1.4);
    const Zz = z + 4.2 + Math.sin(t * .8) * .3;
    const acteurs = [{ X: chemin(Zz), Z: Zz, hauteur: 1.72, refPx: D.REF.zeyroDos, rendu: (x, y, e) => heros(x, y, e, t, { id: 1, vue: 'dos', pose: Math.floor(t * 15) % 8 }) }];
    if (t > 2.3) acteurs.push({ X: chemin(44) + 1.2, Z: 44, hauteur: 1.9, refPx: D.REF.ghoulaPied, rendu: (x, y, e) => `<g opacity="${f(k01(t, 2.3, 3.1) * (1 - k01(t, 4, 4.3)))}">${ghoula(x, y, e, t, { id: 2, vue: 'pied', respire: true })}</g>` });
    contenu = D.scene('foret', t, cam, { acteurs, id: 1, pluie: .6 });
    zoom = .02 * k;
  } else if (t < 9.5) {                                            // ---- CIMETIÈRE : orage, la Ghoula n'existe que dans les éclairs
    const k = k01(t, 4.5, 9.5);
    const e = D.eclairs(t, [5.9, 8.1]);
    const cam = D.epaule({ x: lerp(-.3, .1, k), y: 1.55, z: lerp(-1.3, .9, easeOut(k)), f: 1100, cy: 920, focus: 4.4, ouverture: 1.1 }, t, .8);
    const acteurs = [{ X: .3, Z: 4.4, hauteur: 1.72, refPx: D.REF.zeyroPied, souffle: [.08, 1],
      rendu: (x, y, s) => heros(x, y, s, t, { id: 3, vue: 'pied', expr: t < 8.2 ? 'inquiet' : 'terrifie', regard: t < 6 ? [Math.sin(t * 1.5), 0] : [-1.2, 0] }) }];
    const pos = t < 7.5 ? { X: -2.6, Z: 15 } : { X: -1.0, Z: 6.8 };
    const vis = t < 7.5 ? (t > 5.9 && t < 6.6 ? 1 : 0) : (t > 8.1 ? 1 : 0);
    if (vis) acteurs.push({ ...pos, hauteur: 1.95, refPx: D.REF.ghoulaPied, rendu: (x, y, s) => ghoula(x, y, s, t, { id: 4, vue: 'pied', tremble: .3, penche: 14, open: t > 8.1 ? .4 : 0 }) });
    contenu = D.scene('cimetiere', t, cam, { acteurs, id: 2, pluie: 1, vent: .35, eclair: e });
    if (e > .5) zoom = .015;
  } else if (t < 13.5) {                                           // ---- COULOIR
    const k = k01(t, 9.5, 13.5), z = lerp(0, 2.2, easeOut(k));
    const cam = D.epaule({ x: .15 - k * .25, y: 1.55, z, f: 1050, cy: 940, focus: 0, ouverture: .6 }, t, .9);
    const pas = Math.floor((t - 9.5) * 2.4), fr = ((t - 9.5) * 2.4) % 1, Zg = 30 - (pas + easeInOut(clamp(fr * 2, 0, 1))) * 2.5;
    cam.focus = Zg;
    const acteurs = [{ X: Math.sin(pas * 1.7) * .25, Z: Math.max(Zg, 4.5), hauteur: 1.95, refPx: D.REF.ghoulaPied, net: true, rendu: (x, y, e) => ghoula(x, y, e, t, { id: 5, vue: 'pied', tremble: fr < .5 ? .5 : .1, penche: Math.sin(pas) * 12, open: k > .7 ? .5 : 0, regard: [0, .2] }) }];
    contenu = D.scene('couloir', t, cam, { acteurs, id: 3 });
  } else if (t < 18) {                                             // ---- FLEUVE : grue descendante
    const k = k01(t, 13.5, 18), e = easeInOut(clamp(k * 1.3, 0, 1));
    const cam = D.epaule({ x: lerp(-.6, .2, e), y: lerp(4.2, .75, e), z: lerp(-2, 3, e), f: 1150, cy: lerp(380, 880, e), focus: 6.5, ouverture: 1.3 }, t, .7);
    const tourne = easeInOut(k01(t, 16.2, 17.3));
    const acteurs = [{ X: .9, Z: 6.5, Y: -.75, hauteur: 1.7, refPx: D.REF.femmePied, immersion: true, largeur: .5,
      rendu: (x, y, e2) => femmeFleuve(x, y, e2, t, { id: 6, vue: 'pied', tourne, penche: t > 17.4 ? 16 : 0, tremble: t > 17.5 ? .6 : 0, open: t > 17.5 ? .45 : 0 }) }];
    contenu = D.scene('fleuve', t, cam, { acteurs, id: 4 });
  } else if (t < 22) {                                             // ---- DÉSERT : travelling latéral
    const k = k01(t, 18, 22);
    const cam = D.epaule({ x: lerp(-2.5, 1.2, easeInOut(k)), y: lerp(1.3, .95, k), z: lerp(0, 1, k), f: 1100, cy: 1000, focus: 5, ouverture: 1 }, t, .8);
    const m = easeIn(k01(t, 19, 21.6)), Xg = lerp(.4, 1.1, m), Zg = lerp(5.3, 3.5, m);
    const Y = lerp(D.hauteurDune(0, Xg) - .15, 0, clamp(m * 2.5, 0, 1));
    const acteurs = t > 18.6 ? [{ X: Xg, Z: Zg, Y, hauteur: .55, refPx: D.REF.ghoula4, largeur: .7, ombre: m > .3, rendu: (x, y, e) => ghoula(x, y, e, t, { id: 7, vue: 'quatrePattes', tremble: .3, open: m > .5 ? .6 : .2 }) }] : [];
    contenu = D.scene('desert', t, cam, { acteurs, id: 5 });
  } else {                                                         // ---- FORÊT : panoramique fouetté + screamer
    const t0 = 24.1, z = 11;
    const pan = t < 23.6 ? 0 : easeIn(k01(t, 23.6, 24.05)), vit = t > 23.6 && t < 24.05 ? (pan - easeIn(k01(t - 1 / 30, 23.6, 24.05))) * 30 : 0;
    const cam = D.epaule({ x: chemin(z + 3) * .8 + pan * 2.2, y: 1.5, z, f: 1150, cy: 900, focus: 2.6, ouverture: 1.2, flouMvt: vit * 6 }, t, t < 23.6 ? .5 : 2.5);
    const acteurs = [];
    if (t < 23.9) acteurs.push({ X: chemin(z + 2.6) - .2, Z: z + 2.6, hauteur: 1.72, refPx: D.REF.zeyroPied, souffle: [.08, 1], rendu: (x, y, e) => heros(x, y, e, t, { id: 8, vue: 'pied', expr: t < 23 ? 'inquiet' : 'terrifie', regard: [t < 23 ? Math.sin(t * 2) : 1, 0] }) });
    if (t > 23.75) acteurs.push({ X: chemin(z + 3) * .8 + 2.2, Z: z + 2.1, hauteur: 1.95, refPx: D.REF.ghoulaPied, net: true, rendu: (x, y, e) => ghoula(x, y, e, t, { id: 9, vue: 'pied', screamer: t0, tremble: .4 }) });
    contenu = D.scene('foret', t, cam, { acteurs, id: 6, pluie: .4 });
    fx = C.effetsScreamer(t, t0);
    if (t > 25.4) contenu += `<rect width="1080" height="1920" fill="#000" opacity="${f(k01(t, 25.4, 25.9))}"/>`;
  }
  const noir = COUPES.some(c => t >= c && t < c + 2 / 30) ? 1 : 0;   // 2 images noires entre les plans
  return C.cadre(contenu + (noir ? `<rect width="1080" height="1920" fill="#000"/>` : ''), t, { id: 0, zoom, ...fx });
}

if (require.main === module) {
  const args = process.argv.slice(2).map(Number);
  if (args.length) (async () => { for (const t of args) await png(image(t), path.join(__dirname, '..', 'sortie', `demo3d-${t}.png`)); })();
  else video(image, 26, path.join(__dirname, '..', 'sortie', 'demo3d.mp4'), 4);
}
module.exports = { image };
