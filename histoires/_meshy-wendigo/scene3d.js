import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as THREE from 'three';
export const WENDIGO_GLB = { normaliser: true, tete3d: false, tete: 1, jambes: 1, cheveux: false, hauteur: 2.9, toon: true, teinte: '#e8ecf6', epaisseur: .0025,
  reperes: { neck: .225, chest: .09, spine: .01, hips: -.045, crotch: -.075, knee: -.225, ankle: -.455, legX: .034, shoulderY: .169, shoulderX: .107, elbowY: .011, wristY: -.18, armX: .078, armMinY: -.5, sacZ: -1 } };
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas, sky: '#dddddd', exposure: 1.0, bloom: 0 });
  W.scene.fog = null; W.fin.enabled = false; W.bloom.enabled = false;
  W.scene.add(new THREE.HemisphereLight('#ffffff', '#d8d4d0', 2.2));
  const d = new THREE.DirectionalLight('#ffffff', 1.6); d.position.set(1, 3, 4); W.scene.add(d);
  const wen = await Z.zeyroGLB(W, '/modeles/wendigo.glb', WENDIGO_GLB);
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  const L = [['Idle_Loop', 1], ['Zombie_Walk_Fwd_Loop', .5], ['Zombie_Scratch', .6], ['Hit_Head', .25], ['Sprint_Loop', .3], ['Death01', 3]];
  return { duration: L.length, render(t) { const [n, tt] = L[Math.min(L.length - 1, Math.floor(t))]; wen.place(0, 0, .6); wen.update(1, {}); A.jouer(wen, lib, n, tt, { boucle: /Loop/.test(n) });
    Z.cam(W, [0, 1.45, 9], [0, 1.4, 0], 22, 0, { handheld: 0 }); W.render(t); }, hud() { return ''; } };
}
