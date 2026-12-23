import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as F2 from '/engine3d/zk3d_foret.js';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';
import { WENDIGO_CARTOON } from '/histoires/_meshy-wendigo/cartoon.js';
const THREE = Z.THREE, cl = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x);
// temps « ralenti » autour des impacts : renvoie le temps d'animation
const IMP = [6.55, 8.0];
function tempsAnim(t) { let a = t; for (const i of IMP) { const d = t - i; if (d > 0) a -= Math.min(d, .5) * .7; } return a; }
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  const F = F2.foret2(W, {});
  const P = Z.persoLights(W, { keyI: 3.5, fillI: .9, rimI: 2.2, rim2I: 1.4 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', ZEYRO3);
  const wen = await Z.zeyroGLB(W, '/modeles/wendigo_cartoon.glb', Object.assign({}, WENDIGO_CARTOON, { hauteur: 2.5 }));
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  const C = (p, l, f, t, tgt, o) => { Z.cam(W, p, l, f, t, o); P.aim(tgt || [l[0], 1.0, l[2]], p); };
  // positions : combat près du feu, Zeyro regarde -Z (vers le Wendigo)
  const ZX = 0, ZZ = .2, WX = 0;
  const seqZ = [[0, 'Walk_Loop'], [3.1, 'Idle_Loop'], [3.6, 'Idle_FoldArms_Loop'], [5.55, 'Crouch_Idle_Loop'], [6.15, 'Punch_Cross', .05], [7.25, 'Melee_Hook', .0], [9.0, 'Idle_No_Loop']];
  const seqW = [[0, 'Zombie_Idle_Loop'], [3.4, 'Zombie_Walk_Fwd_Loop'], [5.2, 'Zombie_Scratch', .25], [6.55 - .05, 'Hit_Chest', 0], [8.0 - .1, 'Hit_Knockback', 0], [8.9, 'Death01', 1.2]];
  let zz = ZZ;
  function poser(a) {
    // ---- Zeyro
    let zry = Math.PI; zz = ZZ;
    if (a < 3.1) { zz = 4.2 - a * 1.3; zry = Math.PI; }
    else if (a > 6.15 && a < 7.25) zz = ZZ - ease(cl((a - 6.15) / .35)) * .55;           // il avance pour frapper
    else if (a >= 7.25) zz = ZZ - .55 - ease(cl((a - 7.25) / .4)) * .25;
    zey.place(ZX, zz, zry); zey.update(1, {}); A.jouerSeq(zey, lib, seqZ, a);
    const saut = a > 7.35 && a < 8.3 ? Math.sin(cl((a - 7.35) / .95) * Math.PI) * .75 : 0;
    A.ancrer(zey, F.solY, { leve: saut });
    // ---- Wendigo : sort des arbres, recule sous les coups
    let wz = -1.05;
    if (a < 5.2) wz = -6.5 + ease(cl((a - 3.4) / 1.8)) * 5.45;
    if (a > 5.9 && a < 6.5) wz += ease(cl((a - 5.9) / .5)) * .0;
    if (a > 6.5) wz -= ease(cl((a - 6.5) / .5)) * .2;
    if (a > 6.9) wz = Math.min(wz, -1.05 - .2 + ease(cl((a - 6.9) / .4)) * .05);
    if (a > 7.9) wz -= ease(cl((a - 7.9) / 1.1)) * 1.6;
    wen.place(WX + .1, wz, 0); wen.update(1, {}); A.jouerSeq(wen, lib, seqW, a);
    A.ancrer(wen, F.solY);
  }
  // impacts : éclats placés au poing de Zeyro à l'instant du coup
  const v = new THREE.Vector3(), w = new THREE.Vector3();
  for (const i of IMP) { poser(i); wen.bones.chest.getWorldPosition(w); let best = null;
    for (const h of ['handL', 'handR']) { zey.bones[h].getWorldPosition(v); if (!best || v.distanceTo(w) < best.distanceTo(w)) best = v.clone(); }
    F.impact(best, i); }
  function render(t) {
    const a = tempsAnim(t); poser(a);
    F.follow(0, 0);
    // ---- caméra
    let flash = 0, shake = .004;
    for (const i of IMP) { const d = t - i; if (d > 0 && d < .06) flash = .22; if (d > 0 && d < .35) shake = .035 * (1 - d / .35); }
    if (t < 3.3) C([1.6, 1.25, zz + 4.8], [0, .95, zz - .6], 34, t, [0, 1, zz]);                                   // arrivée, plan large
    else if (t < 5.3) C([2.4, 1.35, 2.6], [-.3, 1.4, -2.2], 40, t, [0, 1, ZZ]);                                   // le Wendigo approche, Zeyro bras croisés
    else if (t < 7.2) C([3.6, 1.2, -.7], [0, 1.25, -.75], 44, t, [0, 1.1, -.3], { shake });                       // profil : esquive + coup au ventre
    else if (t < 9.0) C([2.6, .55, .9], [-.1, 1.5, -1.3], 52, t, [0, 1.2, -.4], { shake });                       // contre-plongée : crochet sauté
    else C([1.6, 1.5, 2.4], [-.2, .6, -1.8], 40, t, [0, 1, -.4]);                                                  // final : le Wendigo au sol
    W.render(t, { flash });
  }
  return { duration: 11, render, hud() { return ''; } };
}
