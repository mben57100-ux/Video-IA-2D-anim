import * as Z from '/engine3d/zk3d.js'; import * as O from '/engine3d/zk3d_oued.js';
export async function build({ canvas }) { const W = Z.makeWorld({ canvas, bloom: .25 }); const D = await O.oued(W); W.bloom.strength = .28; W.bloom.threshold = .9; D.ronds.push({ x: -2.2, z: -4, t0: .2, f: .5 });
  const V = [[[1.2, 1.5, 6], [-1.6, 1.3, -6], 40], [[-3, .5, 5], [-4, 1.4, -20], 36], [[.6, 5, 9], [-2, 2, -30], 40], [[-1, 1.2, -2], [1, 1.0, 3], 40]];
  return { duration: 4, render(t) { const i = Math.min(3, Math.floor(t)); D.maj(t); Z.cam(W, ...V[i], 0, { handheld: 0 }); W.render(t); }, hud: () => '' }; }
