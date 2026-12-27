import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as THREE from 'three';
export const ZEYRO3 = { normaliser: true, tete3d: false, tete: 1, jambes: 1, cheveux: false, hauteur: 1.62,
  reperes: { tpose: true, neck: .15, chest: .04, spine: -.04, hips: -.1, crotch: -.135, knee: -.28, ankle: -.43, legX: .058,
    shoulderX: .1, elbowX: .24, wristX: .345, armY: .08, armBand: .055, shoulderY: .11, armX: .1, sacZ: -1 } };
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas, sky: '#dddddd', exposure: 1.0, bloom: 0 });
  W.scene.fog = null; W.fin.enabled = false; W.bloom.enabled = false;
  W.scene.add(new THREE.HemisphereLight('#ffffff', '#d8d4d0', 2.2));
  const d = new THREE.DirectionalLight('#ffffff', 1.6); d.position.set(1, 3, 4); W.scene.add(d);
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', ZEYRO3);
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  const L = [['Idle_Loop', 1], ['Walk_Loop', .4], ['Idle_FoldArms_Loop', 1], ['Punch_Cross', .3], ['Melee_Hook', .45], ['Sprint_Loop', .2]];
  return { duration: L.length, render(t) { const [n, tt] = L[Math.min(L.length - 1, Math.floor(t))]; zey.place(0, 0, .4); zey.update(1, {}); A.jouer(zey, lib, n, tt, { boucle: /Loop/.test(n) });
    Z.cam(W, [0, .9, 5], [0, .8, 0], 24, 0, { handheld: 0 }); W.render(t); }, hud() { return ''; } };
}
