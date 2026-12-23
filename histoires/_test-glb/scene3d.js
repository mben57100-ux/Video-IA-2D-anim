import * as Z from '/engine3d/zk3d.js';
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  Z.tokyo(W);
  const P = Z.persoLights(W);
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_meshy.glb');
  const ks = Z.kuchisake(W);
  const C = (p, l, f, t, tgt) => { Z.cam(W, p, l, f, t); P.aim(tgt || [l[0], 1.1, l[2]], p); };
  const shots = [
    t => { zey.place(0, 0); zey.update(t, {}); ks.root.visible = false; C([0, 1.0, 3.2], [0, .85, 0], 35, t); },
    t => { zey.place(0, 0, .15); zey.update(t, { expr: ['blase','narquois','determine','inquiet','soulage'][Math.floor((t % 1) * 5)], look: [.3, 0] }); ks.root.visible = false; C([.3, 1.4, 1.5], [0, 1.32, 0], 30, t); },
    t => { zey.place(-.2, -1.2); zey.update(t, { pose: 'course' }); ks.place(.35, -4); ks.update(t, { pose: 'course', masque: 0, rouge: true, expr: 'colere' }); ks.root.visible = true; C([0, .9, 2.2], [0, 1.0, -3], 40, t, [-.2, 1, -1.2]); },
    t => { zey.place(0, 0, -.3); zey.update(t, { expr: 'terrifie', parle: .6 }); ks.root.visible = false; C([0, 1.4, 1.5], [0, 1.32, 0], 30, t); },
  ];
  return { duration: shots.length, render(t) { shots[Math.min(shots.length - 1, Math.floor(t))](t); W.render(t); }, hud() { return ''; } };
}
