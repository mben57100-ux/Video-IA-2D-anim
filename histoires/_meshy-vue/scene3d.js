import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as THREE from 'three';
import { WENDIGO_CARTOON } from '/histoires/_meshy-wendigo/cartoon.js';
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas, sky: '#dddddd', exposure: 1.0, bloom: 0 });
  W.scene.fog = null; W.fin.enabled = false; W.bloom.enabled = false;
  W.scene.add(new THREE.HemisphereLight('#ffffff', '#999', 2));
  const d = new THREE.DirectionalLight('#ffffff', 1.6); d.position.set(1, 3, 4); W.scene.add(d);
  const wen = await Z.zeyroGLB(W, '/modeles/wendigo_cartoon.glb', WENDIGO_CARTOON);
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  const L = [['A_TPose', 0], ['Zombie_Idle_Loop', 1], ['Zombie_Walk_Fwd_Loop', .5], ['Zombie_Scratch', .6], ['Hit_Chest', .3], ['Sprint_Loop', .3]];
  return { duration: L.length, render(t) { const [n, tt] = L[Math.min(L.length - 1, Math.floor(t))]; wen.place(0, 0, Math.floor(t) ? .5 : 0); wen.update(1, {}); if (Math.floor(t)) A.jouer(wen, lib, n, tt, { boucle: /Loop/.test(n) });
    Z.cam(W, [0, 1.4, 9], [0, 1.3, 0], 22, 0, { handheld: 0 }); W.render(t); }, hud() { return ''; } };
}
