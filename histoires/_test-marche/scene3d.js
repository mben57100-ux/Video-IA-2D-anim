// Mesure de la foulée : vitesse du pied d'appui dans les cycles de marche (pour caler la vitesse de déplacement)
import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';
import { WENDIGO_CARTOON } from '/histoires/_meshy-wendigo/cartoon.js';
const THREE = Z.THREE;
export async function build({ canvas }) {
  const W = Z.makeWorld({ canvas, bloom: 0, fogDensity: 0 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', ZEYRO3);
  const wen = await Z.zeyroGLB(W, '/modeles/wendigo_cartoon.glb', Object.assign({}, WENDIGO_CARTOON, { hauteur: 2.5 }));
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  const v = new THREE.Vector3(), sol = () => 0;
  for (const [nom, P] of [['Walk_Loop', zey], ['Walk_Formal_Loop', zey], ['Sprint_Loop', zey], ['Zombie_Walk_Fwd_Loop', wen], ['Walk_Loop', wen], ['Crouch_Fwd_Loop', wen], ['Jog_Fwd_Loop', wen], ['Jog_Fwd_Loop', zey]]) {
    const d = lib.duree(nom), N = 120; let prev = null, sum = 0, n = 0, h = 0;
    for (let i = 0; i <= N; i++) { const t = i / N * d; P.place(0, 0, 0); P.update(1, {}); A.jouer(P, lib, nom, t); A.ancrer(P, sol);
      const f = ['footL', 'footR'].map(k => { P.bones[k].getWorldPosition(v); return v.clone(); }); const lo = f[0].y < f[1].y ? 0 : 1;
      P.bones.head.getWorldPosition(v); h = Math.max(h, v.y);
      if (prev && prev.lo === lo) { sum += prev.z[lo] - f[lo].z; n += d / N; } prev = { lo, z: f.map(x => x.z) }; }
    console.log('DBG', nom, 'durée', d.toFixed(3), 'vitesse', (sum / n).toFixed(3), 'm/s', 'tête', h.toFixed(2));
  }
  const sol2 = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: '#ddd' })); sol2.rotation.x = -Math.PI / 2; sol2.receiveShadow = true; W.scene.add(sol2);
  W.scene.add(new THREE.HemisphereLight('#fff', '#666', 2)); const dl = new THREE.DirectionalLight('#fff', 2); dl.position.set(3, 6, 4); W.scene.add(dl);
  const TZ = [['Idle_Shield_Loop', .5], ['Roll', .4], ['Punch_Jab', .25], ['Melee_Hook', .45], ['Idle_TalkingPhone_Loop', 1], ['Jump_Start', .3], ['NinjaJump_Start', .3], ['Idle_Shield_Break', .4]];
  const TW = [['Sword_Regular_A', .35], ['Sword_Dash', .3], ['Crouch_Fwd_Loop', .3], ['Idle_Shield_Break', .4], ['Hit_Knockback', .3], ['Hit_Head', .2], ['Zombie_Scratch', .6], ['Interact', .8]];
  return { duration: 8, render(t) { const i = Math.min(7, Math.floor(t));
    zey.place(0, 1.3, Math.PI / 2); zey.update(1, {}); A.jouer(zey, lib, TZ[i][0], TZ[i][1] * lib.duree(TZ[i][0]) * (1 + (t % 1)), { boucle: false }); A.ancrer(zey, sol);
    wen.place(0, -1.3, Math.PI / 2); wen.update(1, {}); A.jouer(wen, lib, TW[i][0], TW[i][1] * lib.duree(TW[i][0]) * (1 + (t % 1)), { boucle: false }); A.ancrer(wen, sol);
    Z.cam(W, [7, 1.3, 0], [0, 1.0, 0], 42, 0, {}); W.focus(0); W.render(t); },
    hud(t) { const i = Math.min(7, Math.floor(t)); return `<text x="40" y="100" font-size="50" fill="#000">${TZ[i][0]} / ${TW[i][0]}</text>`; } };
}
