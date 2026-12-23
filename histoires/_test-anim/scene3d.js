import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as N from '/engine3d/zk3d_neige.js';
import { ZEYRO_CHIBI } from '/histoires/_test-chibi/scene3d.js';
import { WENDIGO_GLB } from '/histoires/_meshy-wendigo/scene3d.js';
const ease = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas });
  const F = N.foret(W, {});
  const P = Z.persoLights(W, { keyI: 4, fillI: 1.2, rimI: 2, rim2I: 1.5 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_chibi.glb', ZEYRO_CHIBI);
  const wen = await Z.zeyroGLB(W, '/modeles/wendigo.glb', WENDIGO_GLB);
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  const C = (p, l, f, t, tgt, o) => { Z.cam(W, p, l, f, t, o); P.aim(tgt || [l[0], 1.0, l[2]], p); };
  function render(t) {
    F.follow(0, 0); let flash = 0;
    if (t < 3.5) {             // il arrive tranquille
      wen.root.visible = false; const z = 3 - t * .7; zey.place(0, z, 0); zey.update(t, {}); A.jouer(zey, lib, 'Walk_Loop', t);
      C([1.3, 1.2, z + 5.2], [0, .85, z - .4], 32, t, [0, 1, z]);
    } else if (t < 6) {        // le Wendigo arrive, Zeyro croise les bras
      wen.root.visible = true; zey.place(0, .5, Math.PI); zey.update(t, {}); A.jouer(zey, lib, 'Idle_FoldArms_Loop', t - 3.5);
      const wz = -6 + Math.min(t - 3.5, 2.2) * 1.4; wen.place(.15, wz, 0); wen.update(t, {}); A.jouer(wen, lib, t - 3.5 < 2.2 ? 'Zombie_Walk_Fwd_Loop' : 'Zombie_Idle_Loop', t);
      C([1.4, 1.1, 3.6], [-.1, 1.5, -1.8], 44, t, [0, 1, .5]);
    } else {                   // combat : jab au ventre, puis crochet sauté dans la mâchoire
      wen.root.visible = true; zey.place(0, -.2, Math.PI); zey.update(t, {});
      const lt = t - 6;
      if (lt < 1) { A.jouer(zey, lib, 'Punch_Jab', lt, { boucle: false }); wen.place(.15, -1.25, 0); wen.update(t, {}); A.jouer(wen, lib, lt > .3 ? 'Hit_Chest' : 'Zombie_Idle_Loop', lt > .3 ? lt - .3 : t, { boucle: lt <= .3 }); if (lt > .3 && lt < .36) flash = .3;
        C([3.8, 1.3, -.6], [0, 1.35, -.75], 48, t, [0, 1, -.2], { shake: lt > .3 && lt < .5 ? .03 : .004 }); }
      else { const h = lt - 1, jump = Math.sin(cl(h / .9) * Math.PI) * .75; A.jouer(zey, lib, 'Melee_Hook', Math.min(h, 1.2), { boucle: false }); zey.root.position.y = jump;
        const hit = h > .45; wen.place(.15, -1.25 - (hit ? ease(cl((h - .45) / .8)) * 1.6 : 0), 0); wen.update(t, {}); A.jouer(wen, lib, hit ? 'Hit_Knockback' : 'Hit_Chest', hit ? h - .45 : .9, { boucle: false }); if (hit && h < .51) flash = .4;
        C([3.0, .8, .4], [0, 1.6, -1.3], 56, t, [0, 1.2, -.2], { shake: hit && h < .7 ? .04 : .004 }); }
    }
    W.render(t, { flash });
  }
  return { duration: 8.6, render, hud() { return ''; } };
}
