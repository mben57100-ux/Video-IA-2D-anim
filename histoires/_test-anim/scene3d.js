import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as N from '/engine3d/zk3d_neige.js';
import { ZEYRO_CHIBI } from '/histoires/_test-chibi/scene3d.js';
const ease = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  const F = N.foret(W, {});
  const P = Z.persoLights(W, { keyI: 6, fillI: 1.0 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_chibi.glb', ZEYRO_CHIBI);
  const wen = N.wendigo(W);
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  const C = (p, l, f, t, tgt, o) => { Z.cam(W, p, l, f, t, o); P.aim(tgt || [l[0], 1.0, l[2]], p); };
  // coups : [début, anim, durée, instant d'impact]
  const COUPS = [[7.0, 'Punch_Jab', .9, .28], [7.8, 'Punch_Cross', 1.0, .32], [8.8, 'Melee_Hook', 1.3, .5]];
  function render(t) {
    F.follow(0, 0);
    if (t < 4) {               // 1. il arrive, nonchalant, plan large
      wen.root.visible = false; const z = 3.2 - t * .75; zey.place(0, z, 0); zey.update(t, {}); A.jouer(zey, lib, 'Walk_Loop', t);
      C([1.2 - t * .1, 1.15, z + 4.6 + t * .2], [0, .8, z - .3], 34, t, [0, 1, z]);
    } else if (t < 6.4) {      // 2. le Wendigo surgit, Zeyro croise les bras
      wen.root.visible = true; zey.place(0, .2, Math.PI); zey.update(t, {}); A.jouer(zey, lib, 'Idle_FoldArms_Loop', t - 4);
      wen.place(0, -2.4, 0); wen.update(t, { pose: 'idle', gueule: .4 + .3 * Math.sin(t * 3), buee: .5 });
      C([1.3, 1.05, 2.9], [-.2, 1.35, -1.4], 44, t, [0, 1, .2]);
    } else if (t < 7) {        // 3. il se met en garde (anim épée/garde -> on prend Idle_Shield? non : garde poing = début Punch_Jab figé)
      wen.root.visible = true; zey.place(0, -.3, Math.PI); zey.update(t, {}); A.jouer(zey, lib, 'Punch_Jab', .05, { boucle: false });
      wen.place(0, -1.65, 0); wen.update(t, { pose: 'touche', k: 0, gueule: .8, buee: .5 });
      C([-3.6, 1.25, -1.0], [0, 1.2, -1.0], 46, t, [0, 1, -.3]);
    } else {                   // 4. enchaînement
      const c = COUPS.filter(c => t >= c[0]).pop() || COUPS[0], lt = t - c[0];
      zey.place(0, -.3, Math.PI); zey.update(t, {}); A.jouer(zey, lib, c[1], Math.min(lt, c[2]), { boucle: false });
      const k = cl((lt - c[3]) / .35), dernier = c === COUPS[2];
      wen.place(0, -1.65 - (dernier ? ease(cl((lt - c[3]) / .6)) * 1.2 : 0), 0);
      wen.update(t, { pose: 'touche', k: k > 0 ? Math.sin(Math.min(1, k) * Math.PI * (dernier ? .5 : 1)) : 0, cote: c[1] === 'Punch_Cross' ? -1 : 1, gueule: .6, buee: .3 });
      const sh = lt > c[3] && lt < c[3] + .15 ? .05 : .004;
      C(dernier ? [-2.6, .5, .2] : [-3.6, 1.25, -1.0], dernier ? [0, 1.45, -1.3] : [0, 1.2, -1.0], dernier ? 54 : 46, t, [0, 1, -.3], { shake: sh });
    }
    W.render(t, { flash: COUPS.some(c => t - c[0] > c[3] && t - c[0] < c[3] + .06) ? .6 : 0 });
  }
  return { duration: 10.3, render, hud() { return ''; } };
}
