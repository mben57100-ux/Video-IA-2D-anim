// Démo format horreur-comédie : héros blasé vs Teke Teke sur un quai de gare
import * as K from '/engine3d/kit.js';
export async function build({ canvas }) {
  K.seed(11);
  const W = K.makeWorld({ canvas, exposure: 1.4, hemi: 1.3, sky: '#0a1420', fog: '#0f1c28', fogDensity: .02, moon: .4 });
  K.platform(W, { length: 40 });
  const hero = K.hero(W, 'blase', { skin: '#e2a982' }), teke = K.creature(W, 'tekeTeke');
  const fill = new K.THREE.PointLight('#bfe0ff', 18, 10, 1.5); fill.position.set(0, 2.5, 3); W.scene.add(fill);
  // faux sous-titres (dans un vrai épisode : timeline.json)
  const fake = [[.2, 'Au Japon, on l’appelle [Teke-Teke].'], [2.6, 'Où... sont... mes [jambes] ?!'], [5.2, 'Vous la connaissez, la [réponse] ?'], [7.6, 'Et là... elle a [bugué].']];
  const words = []; fake.forEach(([t0, txt], ci) => { txt.split(' ').forEach((w, i) => { const m = w.match(/^\[(.+)\](.*)$/); words.push({ w: m ? m[1] + m[2] : w, color: m ? 'R' : null, clip: 'c' + ci, style: 'narr', t0: t0 + i * .22, t1: t0 + i * .22 + .2 }); }); });
  const chunks = buildChunksComedy(words);
  const shots = [
    { t0: 0, t1: 2.5, pos: 'bottom', keys: [{ t: 0, pos: [3, 2.2, 6], look: [-1, 1, -2] }, { t: 2.5, pos: [2.4, 2, 5], look: [-1, 1, -2] }] },
    { t0: 2.5, t1: 5, pos: 'top', keys: [{ t: 2.5, pos: [1.6, 1.3, 2.4], look: [-.2, .5, -2.4], fov: 42 }, { t: 5, pos: [1.3, 1.1, 1.6], look: [-.2, .5, -1.7], fov: 40 }] },
    { t0: 5, t1: 7.5, pos: 'bottom', keys: [{ t: 5, pos: [.35, 1.75, 2.6], look: [0, 1.62, 0], fov: 30 }, { t: 7.5, pos: [.3, 1.72, 2.3], look: [0, 1.62, 0], fov: 30 }] },
    { t0: 7.5, t1: 10, pos: 'top', keys: [{ t: 7.5, pos: [4, 3, 4], look: [0, .8, -1.5], fov: 44 }, { t: 10, pos: [4.5, 3.2, 4.5], look: [0, .8, -1.5], fov: 44 }] },
  ];
  return {
    duration: 10,
    render(t) {
      const sh = shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];
      hero.place(0, 0, 0); hero.pose(t, 'chill', { lookY: t > 5 ? -.25 : 0 });
      teke.place(-.2, Math.min(-1.6, -6 + t * 1.2), 0); teke.pose(t, 'crawl');
      K.camPath(W.camera, sh.keys, t, t > 7.5 && t < 8.2 ? .03 : 0); W.render(t);
      this._sh = sh;
    },
    hud(t) {
      const sh = shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];
      let g = subtitlesComedy(t, chunks, sh.pos);
      if (t > 2.6 && t < 5) g += mangaSfx(t, t - 2.6, 'ゴゴゴ', { x: 940, y: 380, rot: 8 });
      if (t > 7.5) g += hudFight(t - 7.5, { left: 'Héros', right: 'Teke Teke', hpL: 1, hpR: Math.max(0, 1 - (t - 8.2) * 2) }) + (t > 8.2 ? hudImpact(t - 8.2, '9999', { y: 820, dur: 1.6 }) + hudImpact(t - 8.4, '1 SEUL COUP', { y: 980, size: 90, color: '#fff', rot: 4, dur: 1.6 }) : '');
      return g;
    },
  };
}
