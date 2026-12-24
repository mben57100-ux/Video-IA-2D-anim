import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as V from '/engine3d/zk3d_visage.js';
import * as THREE from 'three';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';
const L = Object.keys(V.PRESETS);
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas, sky: '#3a3550', exposure: 1.0, bloom: 0 });
  W.scene.fog = null; W.fin.enabled = false; W.bloom.enabled = false;
  W.scene.add(new THREE.HemisphereLight('#bcd0ff', '#504040', 1.4));
  const d = new THREE.DirectionalLight('#ffc890', 2.2); d.position.set(2, 3, 4); W.scene.add(d);
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', ZEYRO3);
  const vis = V.visage(zey, undefined, { sansBoucle: [.102, .142, .158, .2] });
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  return { duration: L.length, render(t) { const n = L[Math.min(L.length - 1, Math.floor(t))]; zey.place(0, 0, 0); zey.update(1, {}); A.jouer(zey, lib, 'Idle_Loop', 1, { boucle: true });
    vis.draw(t, { seq: [[0, n]], parle: (t % 1) > .5 ? .5 : 0, look: [.3, 0] });
    Z.cam(W, [t > 5 ? 1.2 : .15, 1.32, t > 5 ? 1.2 : 2.4], [t > 5 ? .1 : 0, 1.3, 0], 24, 0, { handheld: 0 }); W.render(t); }, hud(t) { return `<text x="40" y="100" font-size="60" fill="#fff" font-family="MS">${L[Math.min(L.length - 1, Math.floor(t))]}${(t % 1) > .5 ? ' + parle' : ''}</text>`; } };
}
