import * as Z from '/engine3d/zk3d.js';
import * as F2 from '/engine3d/zk3d_foret.js';
import * as P from '/engine3d/zk3d_props.js';
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  const F = F2.foret2(W, {}); await P.habiller(W, F);
  const cams = [[[0, 1.6, 12], [0, 1.2, -2], 40], [[3.5, 1.1, 1.5], [1.5, .8, -4], 42], [[-2, 2.4, 6], [-6, 1.5, -12], 38], [[1, .6, 3], [0, 1.6, -3], 50], [[4.2, 1.0, -1.2], [2.6, .4, -3.2], 40]];
  return { duration: cams.length, render(t) { const c = cams[Math.min(cams.length - 1, Math.floor(t))]; F.follow(0, 0); Z.cam(W, c[0], c[1], c[2], t); W.render(t); }, hud() { return ''; } };
}
