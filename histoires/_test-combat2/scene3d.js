import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as F2 from '/engine3d/zk3d_foret.js';
import * as PR from '/engine3d/zk3d_props.js';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';
import { WENDIGO_CARTOON } from '/histoires/_meshy-wendigo/cartoon.js';
const THREE = Z.THREE, cl = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x);
// temps « ralenti » autour des impacts : renvoie le temps d'animation
const IMP = [6.55, 8.0];
function tempsAnim(t) { let a = t; for (const i of IMP) { const d = t - i; if (d > 0) a -= Math.min(d, .5) * .7; } return a; }
const PF = new THREE.Vector3();
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  const F = F2.foret2(W, {}); await PR.habiller(W, F, { extra: [
    [-1.1, 2.0, .42], [1.2, 2.8, .5], [-1.2, 3.8, .38], [1.1, 4.6, .46], [-1.1, 5.4, .5], [-1.9, .8, .55], [1.6, 1.4, .4],                 // le long du chemin (vue du dessus au début)
    [-2.0, -1.2, .45], [-2.4, -3.3, .5], [-1.2, -4.4, .4], [1.0, -4.6, .48], [-3.2, -2.3, .55], [1.6, -.9, .38] ] });                   // autour du Wendigo au tapis (vue du dessus finale)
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
    F.impact(best, i); if (i === IMP[1]) PF.copy(best); }
  function render(t) {
    const a = tempsAnim(t); zey.bones.head.scale.setScalar(1); poser(a);
    F.follow(0, 0);
    // ---- caméra : alterne plans normaux, gros plans visage et vue subjective (yeux de Zeyro)
    let flash = 0, shake = .004;
    for (const i of IMP) { const d = t - i; if (d > 0 && d < .06) flash = .22; if (d > 0 && d < .35) shake = .035 * (1 - d / .35); }
    const zh = zey.root.position.clone().add(new THREE.Vector3(0, 1.3, 0));     // visage de Zeyro
    const wh = wen.bones.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .12, 0));    // crâne du Wendigo
    const q = zey.bones.chest.getWorldQuaternion(new THREE.Quaternion()), fw = new THREE.Vector3(0, 0, 1).applyQuaternion(q); fw.y = 0; fw.normalize();
    const face = (d, cote, h = .05) => [zh.x + fw.x * d + fw.z * cote, zh.y + h, zh.z + fw.z * d - fw.x * cote];   // caméra devant le visage, où qu'il regarde
    const A_ = (v, x, y, z) => [v.x + x, v.y + y, v.z + z], L_ = v => [v.x, v.y, v.z];
    const net = (cp, tg, ap = .006) => W.focus(Math.hypot(cp[0] - tg[0], cp[1] - tg[1], cp[2] - tg[2]), ap);
    const plan = (cp, tg, fov, o, lum) => { C(cp, tg, fov, t, lum || tg, o); net(cp, tg, o && o.ap); };
    const pov = (o, poing) => { const hb = zey.bones.head.getWorldPosition(new THREE.Vector3()); const e = [hb.x + fw.x * .36, hb.y + .22, hb.z + fw.z * .36]; let tg = L_(wh), fov = 50;
      if (poing) { let best = null; for (const n of ['handL', 'handR']) { const h = zey.bones[n].getWorldPosition(new THREE.Vector3()); if (!best || h.distanceTo(wh) < best.distanceTo(wh)) best = h; }
        tg = [best.x * .6 + wh.x * .4, best.y * .6 + wh.y * .4, best.z * .6 + wh.z * .4]; fov = 70; }
      C(e, tg, fov, t, L_(wh), o); W.focus(0); };
    if (t < 1.6) plan([zh.x + 1.4, 3.6, zh.z + 2.2], [zh.x - .2, .3, zh.z - 1.2], 44, { ap: .002 });                              // plongée du dessus : il marche dans la neige
    else if (t < 3.3) plan(face(1.9, .55, .1), A_(zh, 0, -.12, 0), 28, { ap: .007 });                                         // gros plan visage qui marche
    else if (t < 4.4) pov({ shake: .002 });                                                                            // vue subjective : le Wendigo sort des arbres
    else if (t < 5.3) plan(face(1.7, -.5), A_(zh, 0, -.15, 0), 28, { ap: .007 });                                          // gros plan : bras croisés, blasé
    else if (t < 6.2) plan([zh.x + .35, .35, zh.z + 1.1], [wh.x, wh.y - .2, wh.z], 46, { ap: .004, roll: -6 }, L_(wh));         // contre-plongée derrière Zeyro : le Wendigo le domine
    else if (t < 7.2) plan([3.2, 1.15, -.6], [0, 1.2, -.7], 44, { shake, ap: .004 }, [0, 1.1, -.3]);                   // profil : esquive + coup au ventre
    else if (t < 7.6) plan([3.2, 1.15, -.6], [0, 1.3, -.8], 44, { ap: .004 }, [0, 1.1, -.5]);                       // profil : il prend son élan
    else if (t < 8.25) { const wc = wen.bones.chest.getWorldPosition(new THREE.Vector3()), hb = zey.bones.head.getWorldPosition(new THREE.Vector3());
      zey.bones.head.scale.setScalar(.001); zey.root.updateMatrixWorld(true);                                          // vraie vue subjective : on « enlève » sa tête, ses bras restent
      C([hb.x, hb.y + .2, hb.z - .05], [wc.x * .5 + wh.x * .5, (wc.y + wh.y) / 2 - .6, wc.z], 100, t, L_(wh), { shake }); W.focus(0); }   // ses yeux : le poing part dans le Wendigo
    else if (t < 10.0) plan([2.6, .55, .9], [-.1, 1.5, -1.3], 52, { shake, ap: .003 }, [0, 1.2, -.4]);                 // contre-plongée : il tombe
    else if (t < 11.4) plan(face(1.8, .6), A_(zh, 0, -.12, 0), 28, { ap: .007 });                                            // gros plan final : nonchalant
    else plan([1.8, 4.2, 1.6], [-.2, .2, -2.2], 44, { ap: .002 }, [0, 1, -.8]);                                          // plongée du dessus : le Wendigo au tapis
    W.render(t, { flash });
  }
  return { duration: 12.5, render, hud() { return ''; } };
}
