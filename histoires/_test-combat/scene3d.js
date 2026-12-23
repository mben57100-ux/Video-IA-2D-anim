import * as Z from '/engine3d/zk3d.js';
import * as N from '/engine3d/zk3d_neige.js';
import { ZEYRO_CHIBI } from '/histoires/_test-chibi/scene3d.js';
const THREE = Z.THREE;
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  const F = N.foret(W, {});
  const P = Z.persoLights(W, { keyI: 6, fillI: 1.0 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_chibi.glb', ZEYRO_CHIBI);
  const wen = N.wendigo(W);
  const C = (p, l, f, t, tgt, o) => { Z.cam(W, p, l, f, t, o); P.aim(tgt || [l[0], 1.0, l[2]], p); };
  const shots = [
    // 0 démarche de caïd, plan large (corps entier + décor)
    t => { wen.root.visible = false; const z = 2 - t * .9; zey.place(0, z, 0); zey.update(t, { pose: 'frime' }); F.follow(0, z); C([1.6, 1.3, z + 5.2], [0, .75, z - .5], 34, t, [0, 1, z]); },
    // 1 il se craque la nuque face au Wendigo
    t => { wen.root.visible = true; zey.place(0, 0, Math.PI); zey.update(t, { pose: 'craque' }); wen.place(0, -2.6, 0); wen.update(t, { pose: 'idle', buee: .4 }); F.follow(0, -1); C([.9, .8, -5.2], [0, 1.0, 0], 40, t, [0, 1, 0]); },
    // 2 garde de combat
    t => { wen.root.visible = true; zey.place(0, 0, Math.PI); zey.update(t, { pose: 'garde' }); wen.place(0, -2.2, 0); wen.update(t, { pose: 'idle', gueule: .6, buee: .4 }); C([1.1, 1.15, 2.3], [-.1, 1.35, -1.6], 44, t, [0, 1, 0]); },
    // 3 coup de poing qui touche
    t => { wen.root.visible = true; const k = (t % 1); zey.place(0, -.6, Math.PI); zey.update(t, { pose: 'coup', k: .35 }); wen.place(0, -1.7, 0); wen.update(t, { pose: 'touche', k: .6 }); C([-3.9, 1.3, -1.1], [0, 1.3, -1.15], 48, t, [0, 1, -.6], { shake: .02 }); },
    // 4 uppercut
    t => { wen.root.visible = true; zey.place(0, -.6, Math.PI); zey.update(t, { pose: 'uppercut', k: .32 }); wen.place(0, -1.6, 0); wen.update(t, { pose: 'touche', k: 1 }); C([-2.7, .3, -1.0], [0, 1.45, -1.1], 56, t, [0, 1, -.6], { shake: .02 }); },
    // 5 coup de pied
    t => { wen.root.visible = true; zey.place(0, -.4, Math.PI); zey.update(t, { pose: 'pied', k: .32 }); wen.place(0, -1.7, 0); wen.update(t, { pose: 'touche', k: .8 }); C([-3.9, 1.1, -1.0], [0, 1.2, -1.05], 48, t, [0, 1, -.4], { shake: .02 }); },
    // 6 Wendigo K.O., Zeyro repart les mains dans les poches
    t => { wen.root.visible = true; zey.place(.4, .4, -.3); zey.update(t, { pose: 'frime' }); wen.place(0, -1.2, 0); wen.update(t, { pose: 'ko', yeux: .3, buee: 0 }); C([2.4, 3.0, 3.4], [0, .3, -1.3], 46, t, [.4, 1, .4]); },
  ];
  return { duration: shots.length, render(t) { shots[Math.min(shots.length - 1, Math.floor(t))](t); W.render(t); }, hud() { return ''; } };
}
