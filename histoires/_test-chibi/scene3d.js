import * as Z from '/engine3d/zk3d.js';
import * as THREE from 'three';
export const ZEYRO_CHIBI = { normaliser: true, tete3d: false, tete: 1, jambes: 1, cheveux: false, hauteur: 1.45, teinte: '#d9bfae',
  reperes: { neck: .12, chest: .03, spine: -.076, hips: -.209, crotch: -.24, knee: -.368, ankle: -.474, legX: .045, shoulderY: .056, shoulderX: .154, elbowY: -.05, wristY: -.14, armX: .132, sacZ: -.106 } };
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  Z.tokyo(W);
  const P = Z.persoLights(W, { keyI: 6, fillI: 1.0 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_chibi.glb', ZEYRO_CHIBI);
  const ks = Z.kuchisake(W);
  const v = new THREE.Vector3();
  const headPos = () => { zey.root.updateMatrixWorld(true); zey.bones.head.getWorldPosition(v); return [v.x, v.y + .27, v.z]; };
  const C = (p, l, f, t, tgt) => { Z.cam(W, p, l, f, t); P.aim(tgt || [l[0], 1.0, l[2]], p); };
  const shots = [
    t => { zey.place(0, 0, .25); zey.update(t, {}); ks.root.visible = false; C([.4, .75, 3.0], [0, .72, 0], 32, t); },
    t => { zey.place(0, 0, .3); zey.update(t, { tilt: .05, roll: .06 }); ks.root.visible = false; const h = headPos(); C([h[0] + .25, h[1] - .05, 2.1], [h[0], h[1] - .1, h[2]], 30, t, h); },
    t => { zey.place(0, -1.2 + (t - 2) * 1.2, 0); zey.update(t, { pose: 'marche' }); ks.root.visible = false; C([.6, .8, 2.6], [0, .7, -1], 34, t); },
    t => { zey.place(-.2, -1.2); zey.update(t, { pose: 'course' }); ks.place(.35, -4); ks.update(t, { pose: 'course', masque: 0, rouge: true, expr: 'colere' }); ks.root.visible = true; C([0, .9, 2.2], [0, .9, -3], 40, t, [-.2, 1, -1.2]); },
    t => { zey.place(0, 0, Math.PI * .75); zey.update(t, {}); ks.root.visible = false; const h = headPos(); C([h[0] - .5, h[1] + .1, 1.9], [h[0], h[1] - .15, h[2]], 34, t, h); },
  ];
  return { duration: shots.length, render(t) { shots[Math.min(shots.length - 1, Math.floor(t))](t); W.render(t); }, hud() { return ''; } };
}
