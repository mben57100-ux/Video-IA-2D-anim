import * as Z from '/engine3d/zk3d.js';
import * as THREE from 'three';
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  Z.tokyo(W);
  const P = Z.persoLights(W);
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_meshy.glb', { hauteur: 1.45 });
  const ks = Z.kuchisake(W);
  const v = new THREE.Vector3();
  const headPos = () => { zey.root.updateMatrixWorld(true); zey.bones.head.getWorldPosition(v); return [v.x, v.y + .2, v.z]; };
  const C = (p, l, f, t, tgt) => { Z.cam(W, p, l, f, t); P.aim(tgt || [l[0], 1.0, l[2]], p); };
  const EX = ['blase', 'narquois', 'determine', 'inquiet', 'terrifie'];
  const shots = [
    t => { zey.place(0, 0, .2); zey.update(t, { expr: 'blase' }); ks.root.visible = false; C([0, .9, 3.0], [0, .75, 0], 35, t); },
    t => { zey.place(0, 0, .25); const e = EX[Math.floor((t % 1) * 5)]; zey.update(t, { expr: e, look: [.25, 0], parle: e === 'terrifie' ? .8 : 0 }); ks.root.visible = false; const h = headPos(); C([h[0] + .12, h[1] - .02, 1.9], [h[0], h[1] - .08, h[2]], 30, t, h); },
    t => { zey.place(-.2, -1.2); zey.update(t, { pose: 'course', expr: 'terrifie' }); ks.place(.35, -4); ks.update(t, { pose: 'course', masque: 0, rouge: true, expr: 'colere' }); ks.root.visible = true; C([0, .9, 2.2], [0, .9, -3], 40, t, [-.2, 1, -1.2]); },
    t => { zey.place(0, 0, Math.PI * .75); zey.update(t, {}); ks.root.visible = false; const h = headPos(); C([h[0] - .5, h[1] + .1, 1.6], [h[0], h[1] - .12, h[2]], 34, t, h); },
  ];
  return { duration: shots.length, render(t) { shots[Math.min(shots.length - 1, Math.floor(t))](t); W.render(t); }, hud() { return ''; } };
}
