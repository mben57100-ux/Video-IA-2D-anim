// Planche de réglage de la clé de bras : t = caméra*10 + k
import * as Z from '/engine3d/zk3d.js';
import * as J from '/engine3d/zk3d_prise.js';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';
import { WENDIGO_CARTOON } from '/histoires/_meshy-wendigo/cartoon.js';
const THREE = Z.THREE;
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas, bloom: 0, fogDensity: 0 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', ZEYRO3);
  const wen = await Z.zeyroGLB(W, '/modeles/wendigo_cartoon.glb', Object.assign({}, WENDIGO_CARTOON, { hauteur: 2.5 }));
  for (const p of [zey, wen]) p.root.traverse(o => { if (o.isMesh) { o.material.roughness = .9; } });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: '#ccd' })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; W.scene.add(s);
  W.scene.add(new THREE.HemisphereLight('#fff', '#99a', 2.4)); const d = new THREE.DirectionalLight('#fff', 1.8); d.position.set(3, 6, 4); W.scene.add(d);
  zey.mesh.material.emissive = new THREE.Color('#223'); 
  const CAM = [[[.5, .7, -2.5], [.05, .4, .4]], [[.3, 3.2, .3], [.25, 0, 0]], [[2.5, .75, -.5], [.0, .35, .4]], [[-1.6, .7, 2.0], [.1, .3, 0]]];
  // U = +x (tête du monstre à droite), L = U x Y = +z -> l'attaquant est côté caméra 0
  return { duration: 40, render(t) { const c = Math.floor(t / 10 + 1e-6), k = t - c * 10; J.juji(zey, wen, k, { O: new THREE.Vector3(), U: new THREE.Vector3(1, 0, 0) });
    if (c === 0) console.log('DBG k', k.toFixed(2), 'zey dans wen', J.txtPen(J.penetration(zey, wen)), '| wen dans zey', J.txtPen(J.penetration(wen, zey)));
    Z.cam(W, CAM[c][0], CAM[c][1], 40, 0, { handheld: 0 }); W.focus(0); W.render(t); }, hud: () => '' };
}
