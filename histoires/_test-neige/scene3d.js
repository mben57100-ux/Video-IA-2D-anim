import * as Z from '/engine3d/zk3d.js';
import * as N from '/engine3d/zk3d_neige.js';
import { ZEYRO_CHIBI } from '/histoires/_test-chibi/scene3d.js';
const THREE = Z.THREE;
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  const gF = new THREE.Group(), gM = new THREE.Group(); gM.position.x = 400; W.scene.add(gF, gM);
  const F = N.foret(W, { groupe: gF });
  const M = N.maison(W, { groupe: gM });
  const P = Z.persoLights(W, { keyI: 6, fillI: 1.0, rim: '#7fb0ff', rim2: '#a0c8ff' });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_chibi.glb', Object.assign({}, ZEYRO_CHIBI, { teinte: '#d9bfae' }));
  const wen = N.wendigo(W);
  const v = new THREE.Vector3();
  const head = () => { zey.root.updateMatrixWorld(true); zey.bones.head.getWorldPosition(v); return [v.x, v.y + .27, v.z]; };
  const C = (p, l, f, t, tgt, o) => { Z.cam(W, p, l, f, t, o); P.aim(tgt || [l[0], 1.0, l[2]], p); };
  const lum = (k, f, r) => { P.key.intensity = k; P.fill.intensity = f; P.rim.intensity = r; P.rim2.intensity = r * .75; };
  const foret = () => { gF.visible = true; gM.visible = false; F.ambiance(); lum(6, 1, 3.2); }, maison = () => { gF.visible = false; gM.visible = true; M.ambiance(); lum(1.2, .35, 1.2); };
  const X = 400;
  const shots = [
    // 0 : plan large forêt, silhouette du Wendigo entre les arbres
    t => { foret(); zey.root.visible = false; wen.root.visible = true; wen.place(3.4, -9, -.4); wen.update(t, { pose: 'idle', buee: .4 }); F.follow(0, -4); C([0, 1.4, 4], [0, 1.6, -10], 38, t); },
    // 1 : Zeyro perdu dans la neige
    t => { foret(); zey.root.visible = true; wen.root.visible = false; zey.place(0, 0, .2); zey.update(t, {}); F.follow(0, 0); C([.5, .75, 2.6], [0, .7, 0], 32, t); },
    // 2 : derrière Zeyro, le Wendigo se penche (penche)
    t => { foret(); zey.root.visible = true; wen.root.visible = true; zey.place(0, 0, 0); zey.update(t, {}); wen.place(.4, -1.6, 0); wen.update(t, { pose: 'penche', saccade: .25, buee: .5 }); F.follow(0, 0); C([.3, 1.1, 2.8], [0, 1.25, -.8], 40, t); },
    // 3 : SCREAMER gros plan crâne, gueule ouverte
    t => { foret(); zey.root.visible = false; wen.root.visible = true; wen.place(0, 0, 0); wen.update(t, { pose: 'idle', gueule: 1, tremble: 1, tete: [.45, 0, 0], buee: .6 }); wen.root.updateMatrixWorld(true); wen.parts.head.getWorldPosition(v);
      C([v.x + .05, v.y - .15, v.z + 1.05], [v.x, v.y + .02, v.z], 34, t, [v.x, v.y, v.z], { shake: .006 }); },
    // 4 : course : Zeyro vers la caméra, Wendigo à quatre pattes derrière
    t => { foret(); zey.root.visible = true; wen.root.visible = true; const cz = -(t - 4) * 5; zey.place(-.15, cz - 1.2, 0); zey.update(t, { pose: 'course' }); wen.place(.3, cz - 4.2, 0); wen.update(t, { pose: 'quatre', buee: .5 }); F.follow(0, cz - 2); C([0, .85, cz + 1.6], [0, .9, cz - 4], 42, t, [-.15, 1, cz - 1.2]); },
    // 5 : maison : le Wendigo à table, Zeyro dehors derrière la fenêtre
    t => { maison(); zey.root.visible = true; wen.root.visible = true; wen.place(X - 1.25, 0, Math.PI / 2); wen.update(t, { pose: 'assis', mache: true, buee: 0, tete: [0, .5, 0] }); zey.place(X - .3, M.zWin - .42, 0); zey.update(t, { tilt: .05 }); C([X + 1.5, 1.45, 2.3], [X - .35, 1.25, -1.6], 42, t, [X - .4, 1.2, -.5]); },
    // 6 : extérieur, Zeyro nez collé à la vitre, lumière chaude sur lui
    t => { maison(); zey.root.visible = true; wen.root.visible = true; wen.place(X - 1.25, 0, Math.PI / 2); wen.update(t, { pose: 'assis', mache: true, buee: 0, tete: [0, .5, 0] }); zey.place(X + .1, M.zWin - .42, 0); zey.update(t, { tilt: .05 }); C([X + 1.7, 1.35, M.zWin - 4.6], [X, 1.4, M.zWin], 36, t, [X + .1, 1, M.zWin - .45]); },
  ];
  return { duration: shots.length, render(t) { shots[Math.min(shots.length - 1, Math.floor(t))](t); W.render(t); }, hud() { return ''; } };
}
