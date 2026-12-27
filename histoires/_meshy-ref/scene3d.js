import * as Z from '/engine3d/zk3d.js';
import * as THREE from 'three';
// Planche de référence pour Meshy (Image to 3D) : fond blanc, lumière neutre, A-pose, face / profil / dos
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas, sky: '#ffffff', exposure: 1.0, bloom: 0 });
  W.scene.fog = null; W.fin.enabled = false; W.bloom.enabled = false;
  W.scene.add(new THREE.HemisphereLight('#ffffff', '#d8d4d0', 2.2));
  const d = new THREE.DirectionalLight('#ffffff', 1.6); d.position.set(1, 3, 4); W.scene.add(d);
  const d2 = new THREE.DirectionalLight('#ffffff', .8); d2.position.set(-2, 2, -3); W.scene.add(d2);
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_meshy.glb', { hauteur: 1.45 });
  const ry = [0, Math.PI / 2, Math.PI, -Math.PI / 4];
  return { duration: 4, render(t) { const i = Math.min(3, Math.floor(t)); zey.place(0, 0, ry[i]);
    zey.update(1, { expr: 'blase', fixe: true, roll: 0, tilt: 0, look: [0, .15], curedent: false });
    Z.cam(W, [0, .74, 4.6], [0, .74, 0], 22, 0, { handheld: 0 }); W.render(t); }, hud() { return ''; } };
}
