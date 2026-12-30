import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as F2 from '/engine3d/zk3d_foret.js';
import * as PR from '/engine3d/zk3d_props.js';
import * as V from '/engine3d/zk3d_visage.js';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';
const THREE = Z.THREE;
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  const F = F2.foret2(W, { crepuscule: true }); await PR.habiller(W, F, {});
  const P = Z.persoLights(W, { keyI: 3.0, fillI: .8, rimI: 3.2, rim2I: 1.6 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', ZEYRO3); const vis = V.visage(zey);
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  return { duration: 5, render(t) {
    zey.place(0, 1.5, Math.PI * .85); zey.update(1, {}); A.jouer(zey, lib, 'Idle_Loop', t, { boucle: true }); A.ancrer(zey, F.solY);
    vis.draw(t, { seq: [[0, 'blase']] }); F.follow(0, 0);
    const zh = zey.root.position.clone().add(new THREE.Vector3(0, 1.3, 0));
    const C = (p, l, f, tg, ap) => { Z.cam(W, p, l, f, t, { handheld: 0 }); P.aim(tg || l, p); W.focus(ap ? Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]) : 0, ap || .006); };
    if (t < 1) C([0, 1.6, 7], [0, 2.2, -20], 50);
    else if (t < 2) C([zh.x - .6, zh.y + .05, zh.z - 1.6], [zh.x, zh.y - .1, zh.z], 28, null, .007);
    else if (t < 3) C([3, 5, 6], [0, .5, -3], 46);
    else if (t < 4) C([1.2, .4, 4.5], [0, 2.5, -10], 52);
    else C([zh.x + .5, zh.y, zh.z + 1.7], [zh.x, zh.y - .1, zh.z], 28, null, .007);
    W.render(t); }, hud() { return ''; } };
}
