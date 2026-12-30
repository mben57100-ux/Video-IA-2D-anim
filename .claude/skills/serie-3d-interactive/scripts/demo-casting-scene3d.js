// Casting des nouveaux personnages 3D
import * as K from '/engine3d/kit.js';
export async function build({ canvas }) {
  K.seed(3);
  const W = K.makeWorld({ canvas, exposure: 1.5, hemi: 1.6, fogDensity: .015 });
  K.street(W, { length: 80 }); K.buildings(W, -1, 20, -60); K.buildings(W, 1, 20, -60);
  [[-3.9, 2], [3.9, -4], [-3.9, -14]].forEach(([x, z]) => K.streetLamp(W, x, z));
  const front = new K.THREE.PointLight('#ffe2c0', 25, 14, 1.5); front.position.set(0, 3, 6); W.scene.add(front);
  K.rain(W, { count: 1500 });
  const hk = ['ado', 'lyceenne', 'livreur', 'enfant', 'voisin', 'mamie'], ck = ['sansVisage', 'cheveux', 'lapin', 'pale', 'casque', 'ombre'];
  const heroes = hk.map((k, i) => { const p = K.hero(W, k); p.place(-3.1 + i * 1.25, 0, 0); return p; });
  const creeps = ck.map((k, i) => { const p = K.creature(W, k); p.place(-3.4 + i * 1.36, -12, 0); return p; });
  const fl = new K.THREE.PointLight('#bcd0ff', 30, 12, 1.5); fl.position.set(0, 3, -7); W.scene.add(fl);
  const shots = [
    { t0: 0, t1: 1, keys: [{ t: 0, pos: [0, 1.3, 9.5], look: [0, 1.0, 0], fov: 46 }, { t: 1, pos: [0, 1.3, 9.5], look: [0, 1.0, 0], fov: 46 }] },
    { t0: 1, t1: 2, keys: [{ t: 1, pos: [0, 1.8, -1.5], look: [0, 1.7, -12], fov: 50 }, { t: 2, pos: [0, 1.8, -1.5], look: [0, 1.7, -12], fov: 50 }] },
    { t0: 2, t1: 3, keys: [{ t: 2, pos: [-1.36, 2.0, -7.4], look: [-1.36, 1.8, -12], fov: 48 }, { t: 3, pos: [-1.36, 2.0, -7.4], look: [-1.36, 1.8, -12], fov: 48 }] },
    { t0: 3, t1: 4, keys: [{ t: 3, pos: [1.36, 2.3, -7.4], look: [1.36, 2.2, -12], fov: 48 }, { t: 4, pos: [1.36, 2.3, -7.4], look: [1.36, 2.2, -12], fov: 48 }] },
  ];
  return {
    duration: 4,
    render(t) {
      const sh = shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];
      heroes.forEach((p, i) => p.pose(t + i, 'idle'));
      creeps.forEach((p, i) => p.pose(t + i, i === 1 ? 'still' : i === 3 ? 'reach' : 'creep', { tilt: i === 1 ? .6 : .35, twitch: true }));
      K.camPath(W.camera, sh.keys, t); W.render(t);
    },
    hud(t) {
      const lab = t < 1 ? 'HÉROS' : 'CRÉATURES';
      return `<g transform="translate(540,1700)"><text text-anchor="middle" font-family="MS" font-weight="900" font-size="80" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">${lab}</text></g>`;
    },
  };
}
