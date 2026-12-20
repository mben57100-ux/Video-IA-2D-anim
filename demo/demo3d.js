// Démo « décors 3D » (22 s, 1080x1920, 30 i/s) — vraie caméra qui se déplace dans des paysages en perspective
//  0–5 s     FORÊT   : travelling avant sur le chemin, Zeyro court devant, arbres qui défilent en parallaxe ; silhouette au loin
//  5–9,5 s   COULOIR : couloir modélisé en 3D, néons par zones, la Ghoula avance du fond par à-coups
//  9,5–14 s  FLEUVE  : grue qui descend de la plongée vers la surface, à travers les roseaux → la femme du fleuve se retourne
//  14–18 s   DÉSERT  : travelling latéral sur les dunes, la Ghoula surgit d'une crête à quatre pattes et rampe vers nous
//  18–22 s   FORÊT   : Zeyro s'arrête, panoramique rapide… screamer
// usage : node demo/demo3d.js            → sortie/demo3d.mp4
//         node demo/demo3d.js 3.2 7 12   → PNG de contrôle à ces instants (sortie/demo3d-<t>.png)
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

function image(t) {
  let contenu, fx = { chroma: 0, flash: 0, secousse: 0 }, zoom = 0;

  if (t < 5) {                                                     // ---- FORÊT : travelling avant
    const k = t / 5, z = lerp(0, 11, easeInOut(k) * .3 + k * .7);
    const cam = D.epaule({ x: chemin(z + 3) * .8, y: 1.45 + Math.abs(Math.sin(t * 7.5)) * .04, z, f: 1150, cy: 900, focus: 5, ouverture: 1.4 }, t, 1.4);
    const Zz = z + 4.2 + Math.sin(t * .8) * .3;
    const acteurs = [{ X: chemin(Zz), Z: Zz, hauteur: 1.72, refPx: D.REF.zeyroDos, rendu: (x, y, e) => heros(x, y, e, t, { id: 1, vue: 'dos', pose: Math.floor(t * 15) % 8 }) }];
    if (t > 2.6) acteurs.push({ X: chemin(46) + 1.2, Z: 46, hauteur: 1.9, refPx: D.REF.ghoulaPied, rendu: (x, y, e) => `<g opacity="${f(k01(t, 2.6, 3.4) * (t > 4.3 ? 1 - k01(t, 4.3, 4.6) : 1))}">${ghoula(x, y, e, t, { id: 2, vue: 'pied', respire: true })}</g>` });
    contenu = D.scene('foret', t, cam, { acteurs, id: 1 });
    zoom = .02 * k;
  } else if (t < 9.5) {                                            // ---- COULOIR
    const k = k01(t, 5, 9.5), z = lerp(0, 2.2, easeOut(k));
    const cam = D.epaule({ x: .15 - k * .25, y: 1.55, z, f: 1050, cy: 940, focus: 0, ouverture: .6 }, t, .9);
    // avance par à-coups : des pas rapides, des arrêts nets
    const pas = Math.floor((t - 5) * 2.2), fr = ((t - 5) * 2.2) % 1, Zg = 30 - (pas + easeInOut(clamp(fr * 2, 0, 1))) * 2.45;
    cam.focus = Zg;
    const acteurs = [{ X: Math.sin(pas * 1.7) * .25, Z: Math.max(Zg, 4.5), hauteur: 1.95, refPx: D.REF.ghoulaPied, net: true, rendu: (x, y, e) => ghoula(x, y, e, t, { id: 3, vue: 'pied', tremble: fr < .5 ? .5 : .1, penche: Math.sin(pas) * 12, open: k > .7 ? .5 : 0, regard: [0, .2] }) }];
    contenu = D.scene('couloir', t, cam, { acteurs, id: 2 });
  } else if (t < 14) {                                             // ---- FLEUVE : grue descendante
    const k = k01(t, 9.5, 14), e = easeInOut(clamp(k * 1.3, 0, 1));
    const cam = D.epaule({ x: lerp(-.6, .2, e), y: lerp(4.2, .75, e), z: lerp(-2, 3, e), f: 1150, cy: lerp(380, 880, e), focus: 6.5, ouverture: 1.3 }, t, .7);
    const tourne = easeInOut(k01(t, 12.2, 13.3));
    const acteurs = [{ X: .9, Z: 6.5, Y: -.75, hauteur: 1.7, refPx: D.REF.femmePied, immersion: true, largeur: .5, eau: '#070b15',
      rendu: (x, y, e2) => femmeFleuve(x, y, e2, t, { id: 4, vue: 'pied', tourne, penche: t > 13.4 ? 16 : 0, tremble: t > 13.5 ? .6 : 0, open: t > 13.5 ? .45 : 0 }) }];
    contenu = D.scene('fleuve', t, cam, { acteurs, id: 3 });
  } else if (t < 18) {                                             // ---- DÉSERT : travelling latéral
    const k = k01(t, 14, 18);
    const cam = D.epaule({ x: lerp(-2.5, 1.2, easeInOut(k)), y: lerp(1.3, .95, k), z: lerp(0, 1, k), f: 1100, cy: 1000, focus: 5, ouverture: 1 }, t, .8);
    // elle passe la crête de la 1re dune (Z=5) puis rampe vers la caméra
    const m = easeIn(k01(t, 15, 17.6)), Xg = lerp(.4, 1.1, m), Zg = lerp(5.3, 3.5, m);
    const Y = lerp(D.hauteurDune(0, Xg) - .15, 0, clamp(m * 2.5, 0, 1));
    const acteurs = t > 14.6 ? [{ X: Xg, Z: Zg, Y, hauteur: .55, refPx: D.REF.ghoula4, rendu: (x, y, e) => ghoula(x, y, e, t, { id: 5, vue: 'quatrePattes', tremble: .3, open: m > .5 ? .6 : .2 }), devant: m < .05 ? -1 : 0 }] : [];
    contenu = D.scene('desert', t, cam, { acteurs, id: 4 });
  } else {                                                         // ---- FORÊT : panoramique + screamer
    const t0 = 20.1, z = 11;
    const pan = t < 19.6 ? 0 : easeIn(k01(t, 19.6, 20.05));      // fouetté vers la droite
    const cam = D.epaule({ x: chemin(z + 3) * .8 + pan * 2.2, y: 1.5, z, f: 1150, cy: 900, focus: 2, ouverture: 1.2 }, t, t < 19.6 ? .5 : 2.5);
    const acteurs = [];
    if (t < 19.9) acteurs.push({ X: chemin(z + 2.6) - .2, Z: z + 2.6, hauteur: 1.72, refPx: D.REF.zeyroPied, rendu: (x, y, e) => heros(x, y, e, t, { id: 6, vue: 'pied', expr: t < 19 ? 'inquiet' : 'terrifie', regard: [t < 19 ? Math.sin(t * 2) : 1, 0] }) });
    if (t > 19.75) acteurs.push({ X: chemin(z + 3) * .8 + 2.2, Z: z + 2.1, hauteur: 1.95, refPx: D.REF.ghoulaPied, net: true, rendu: (x, y, e) => ghoula(x, y, e, t, { id: 7, vue: 'pied', screamer: t0, tremble: .4 }) });
    contenu = D.scene('foret', t, cam, { acteurs, id: 5 });
    fx = C.effetsScreamer(t, t0);
    if (t > 21.4) contenu += `<rect width="1080" height="1920" fill="#000" opacity="${f(k01(t, 21.4, 21.9))}"/>`;
  }
  // coupe : 2 images noires entre les plans
  const coupes = [5, 9.5, 14, 18];
  const noir = coupes.some(c => t >= c && t < c + 2 / 30) ? 1 : 0;
  return C.cadre(contenu + (noir ? `<rect width="1080" height="1920" fill="#000"/>` : ''), t, { id: 0, zoom, ...fx });
}

if (require.main === module) {
  const args = process.argv.slice(2).map(Number);
  if (args.length) (async () => { for (const t of args) await png(image(t), path.join(__dirname, '..', 'sortie', `demo3d-${t}.png`)); })();
  else video(image, 22, path.join(__dirname, '..', 'sortie', 'demo3d.mp4'), 4);
}
module.exports = { image };
