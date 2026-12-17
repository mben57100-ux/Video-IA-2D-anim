import * as K from '/engine3d/kit.js';
import { toonCast } from '/engine3d/toon.js';
export async function build({ canvas }) {
  K.seed(11);
  const W = K.makeWorld({ canvas, exposure: 1.25, hemi: 1.7, ambient: .6, sky: '#0d1a26', fog: '#132430', fogDensity: .018, moon: .6, bloom: .3 });
  K.platform(W, { length: 40 });
  const key = new K.THREE.DirectionalLight('#ffffff', 1.4); key.position.set(3, 5, 6); W.scene.add(key);
  const hero = toonCast(W, 'heros'), teke = toonCast(W, 'tekeTeke'), girl = toonCast(W, 'lyceenne'), poncho = toonCast(W, 'herosPoncho'), sif = toonCast(W, 'siffleur');
  hero.place(1.3, 0, 0); teke.place(-.4, -1.5, 0); girl.place(2.4, -3, -.6); poncho.place(-30, 0, 0); sif.place(-30, -3, 0);
  const shots = [
    { t0: 0, t1: 1, keys: [{ t: 0, pos: [2.2, 1.8, 4.2], look: [0, 1, -1], fov: 42 }] },
    { t0: 1, t1: 2, keys: [{ t: 1, pos: [1.65, 1.95, 1.6], look: [1.3, 1.88, 0], fov: 30 }] },
    { t0: 2, t1: 3, keys: [{ t: 2, pos: [-.3, .8, 1.3], look: [-.4, .7, -1.2], fov: 30 }] },
    { t0: 3, t1: 4, keys: [{ t: 3, pos: [-30 + .4, 1.95, 1.7], look: [-30, 1.85, 0], fov: 32 }] },
  ];
  return {
    duration: 4,
    render(t) {
      const sh = shots.find(s => t >= s.t0 && t < s.t1) || shots[3];
      hero.pose(t, 'chill'); teke.pose(t, 'crawl', { lookX: .85 }); girl.pose(t, 'idle'); poncho.pose(t, 'chill'); sif.pose(t, 'idle');
      K.camPath(W.camera, sh.keys.length > 1 ? sh.keys : [sh.keys[0], { ...sh.keys[0], t: sh.t1 }], t); W.render(t);
    },
    hud(t) { return ''; },
  };
}
