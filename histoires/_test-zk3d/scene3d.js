import * as Z from '/engine3d/zk3d.js';
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  const T = Z.tokyo(W);
  const P = Z.persoLights(W);
  const zey = Z.zeyro(W), ks = Z.kuchisake(W);
  const C = (p, l, f, t, tgt) => { Z.cam(W, p, l, f, t); P.aim(tgt || [l[0], 1.2, l[2]], p); };
  const shots = [
    t => { zey.place(-.3, -2); ks.place(.4, -7); zey.update(t, { pose: 'marche', expr: 'blase' }); ks.update(t, {}); C([0, 1.5, 3], [0, 1.3, -6], 40, t, [-.3, 1.2, -2]); },
    t => { ks.place(0, 0); ks.update(t, { masque: 1, penche: .12, look: [0, .1] }); C([0.05, 1.72, 1.4], [0, 1.66, 0], 26, t); },
    t => { zey.place(0, 0); zey.update(t, { expr: 'blase', look: [.5, -.2], parle: .3 }); C([-.1, 1.55, 1.3], [0, 1.5, 0], 26, t); },
    t => { ks.place(0, 0); ks.update(t, { masque: 0, expr: 'colere', rouge: true, leve: 1, parle: .5 }); C([0.15, 1.65, 1.7], [0, 1.58, 0], 30, t); },
    t => { zey.place(-.25, -1.2); ks.place(.3, -4); zey.update(t, { pose: 'course', expr: 'terrifie' }); ks.update(t, { pose: 'course', masque: 0, rouge: true, expr: 'colere' }); C([0, .9, 2.2], [0, 1.1, -3], 40, t, [-.25, 1.1, -1.2]); },
    t => { zey.place(0, 0); zey.update(t, { expr: 'inquiet', rase: true }); C([-.1, 1.55, 1.3], [0, 1.5, 0], 26, t); },
  ];
  return { duration: shots.length, render(t) { const i = Math.min(shots.length - 1, Math.floor(t)); zey.root.visible = ks.root.visible = true; shots[i](t); if (i === 1 || i === 3) zey.root.visible = false; if (i === 2 || i === 5) ks.root.visible = false; W.render(t); }, hud() { return ''; } };
}
