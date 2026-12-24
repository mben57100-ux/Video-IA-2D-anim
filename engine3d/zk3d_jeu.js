// =====================================================================
//  JEU D'ACTEUR de Zeyro : poses tenues qui claquent (pose à pose, façon dessin animé), visage de marbre, corps qui raconte.
//  const jeu = comedien(zey);  jeu.jouer(t, [[t0, 'pose'], …], { k, jambes, solY })  après zey.place / A.jouer / A.ancrer
//  k < 1 : fondu avec la pose déjà en place (mocap) ; jambes: false = haut du corps seulement (pendant la marche)
//  Repères d'une main : 'h' bassin, 'c' poitrine, 't' tête (la main suit la tête) ; x > 0 = côté R, z > 0 = devant
// =====================================================================
import { THREE } from './zk3d.js';
import { ik2 } from './zk3d_prise.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = x => Math.max(0, Math.min(1, x)), Q = () => new THREE.Quaternion(), wp = b => b.getWorldPosition(V());
const S1 = Math.sin, b1 = (x, a, b) => x > a && x < b ? S1((x - a) / (b - a) * Math.PI) : 0;
// main : { r: repère, p: position, c: direction du coude, f: direction des doigts, m: direction de la paume }
const poche = s => ({ r: 'h', po: 1, p: [s * .158, -.045, .045], c: [s * .9, 0, -.7], f: [-s * .25, -1, .15], m: [-s, 0, 0] });
const pend = s => ({ r: 'c', p: [s * .235, -.40, .03], c: [s * .3, 0, -1], f: [s * .1, -1, .05], m: [-s, 0, 0] });
// b: bassin [x, y, z, rx, ry, rz] ; c: poitrine ; n: tête ; g / d : mains L / R ; pg / pd : pieds [x, z, lacet, talon levé]
const P0 = { b: [0, 0, 0, 0, 0, 0], c: [0, 0, 0], n: [0, 0, 0], pg: [-.085, 0, -.3, 0], pd: [.085, 0, .3, 0] };
export const POSES = {
  // appuyé sur une jambe, mains dans les poches, menton un peu levé
  poches: x => ({ b: [.045, -.012, 0, 0, -.12, -.07], c: [-.07 + .018 * S1(x * 2.2), .05, .10], n: [-.06, .06, .10], g: poche(-1), d: poche(1), pg: [-.13, .07, -.45, 0], pd: [.075, -.02, .25, 0] }),
  // il scrolle : téléphone devant, tête penchée dessus, le pouce bouge
  tel: x => ({ b: [-.04, -.012, 0, 0, .10, .06], c: [.06 + .015 * S1(x * 2), -.04, -.07], n: [.24, -.12, -.05], g: poche(-1), d: { r: 'c', p: [.045, -.02 + .004 * S1(x * 11), .30], c: [.9, -1, 0], f: [-.45, .62, .35], m: [0, .45, -1] }, pg: [-.08, -.02, -.25, 0], pd: [.14, .07, .45, 0], tel: 1 }),
  // sans lever la tête : juste un regard en coin
  coin: x => ({ ...POSES.tel(x), n: [.15, -.10, .07] }),
  // « flemme » : le téléphone plus haut, tête à peine penchée, il ne la regarde même pas
  flemme: x => { const p = POSES.tel(x); return { ...p, n: [.05, -.06, .13], c: [-.04, -.04, -.05], d: { ...p.d, p: [.105, -.02, .30] } }; },
  // « viens, toi » : bras tendu mou, deux coups de poignet
  appel: x => { const w = Math.max(0, S1(x * 13)) * (x < .75 ? 1 : 0); return { b: [.05, -.01, 0, 0, -.10, -.07], c: [-.08, .16, .08], n: [-.12, -.08, .15], g: poche(-1), d: { r: 'c', p: [.10, .02 + .02 * w, .36 - .05 * w], c: [1, -.8, 0], f: [-.05, .15 + 1.1 * w, 1 - .8 * w], m: [0, 1, .15 - w] }, pg: [-.13, .06, -.45, 0], pd: [.075, -.02, .25, 0] }; },
  // se gratte la nuque, coude en l'air
  nuque: x => ({ b: [-.045, -.012, 0, 0, .12, .07], c: [-.10, .10, -.14], n: [.10, .10, -.20 + .012 * S1(x * 22)], g: poche(-1), d: { r: 't', p: [.13, .16 + .012 * S1(x * 22), -.20], c: [1, .5, .1], f: [-.8, .3, -.2], m: [-.2, 0, 1] }, pg: [-.075, -.02, -.25, 0], pd: [.13, .06, .45, 0] }),
  // bâille : se cambre, main mollement devant la bouche, puis retombe
  baille: x => { const k = cl(x / .3) * (1 - cl((x - .85) / .25)); return { b: [.02, 0, .02 * k, -.10 * k, 0, -.04], c: [-.20 * k, 0, .05], n: [-.26 * k, 0, .08], g: poche(-1), d: { r: 't', p: [.11, -.085, .27], c: [1, -.8, 0], f: [-1, .15, 0], m: [0, 0, -1] }, pg: [-.11, .03, -.35, 0], pd: [.09, 0, .3, 0] }; },
  // se cure l'oreille, tête penchée vers la main, regarde ailleurs
  oreille: x => ({ b: [.05, -.012, 0, 0, -.08, -.08], c: [-.04, 0, .12], n: [.02, -.10, -.26 + .02 * S1(x * 26)], g: poche(-1), d: { r: 't', p: [.255, .10, .03 + .006 * S1(x * 26)], c: [1, -.3, .1], f: [-1, .25, 0], m: [0, 0, 1] }, pg: [-.13, .05, -.4, 0], pd: [.075, -.02, .25, 0] }),
  // la montre du doigt, sans conviction
  pointe: x => ({ b: [.05, -.01, .01, 0, -.14, -.07], c: [-.04, .20, .07], n: [-.05, -.10, .16], g: poche(-1), d: { r: 'c', p: [.09, .07, .40], c: [1, -.7, 0], f: [-.05, .05, 1], m: [-.4, -1, 0] }, pg: [-.13, .06, -.45, 0], pd: [.075, -.02, .25, 0] }),
  // haussement d'épaules : paumes en l'air, tête rentrée et penchée
  epaules: x => { const k = 1 - .35 * cl((x - .3) / .4); return { b: [0, -.02, 0, .02, 0, 0], c: [-.10, 0, .05], n: [.02, 0, .24 * k], g: { r: 'c', p: [-.33, -.13 + .06 * k, .17], c: [-.5, -1, -.4], f: [-.75, .1, .6], m: [0, 1, .1] }, d: { r: 'c', p: [.33, -.13 + .06 * k, .17], c: [.5, -1, -.4], f: [.75, .1, .6], m: [0, 1, .1] }, pg: [-.10, 0, -.35, 0], pd: [.10, 0, .35, 0] }; },
  // se penche pour regarder par terre, main au genou, l'autre montre
  penche: x => ({ b: [0, -.05, -.10, .34, 0, 0], c: [.22, .08, .05], n: [-.05, 0, .16], g: { r: 'h', p: [-.13, -.17, .17], c: [-1, .2, -.3], f: [0, -1, .3], m: [0, 0, -1] }, d: { r: 'c', p: [.10, -.20, .34], c: [1, -.4, 0], f: [0, -.7, .7], m: [-.6, -.6, 0] }, pg: [-.11, .02, -.3, 0], pd: [.11, -.02, .3, 0] }),
  // soufflé par le cri : penché en arrière, un œil fermé, une main sur l'oreille
  souffle: x => ({ b: [0, -.02, .05, -.20, 0, 0], c: [-.16 + .012 * S1(x * 40), .05, .05], n: [-.10 + .014 * S1(x * 47), .22, .16], g: poche(-1), d: { r: 't', p: [.262, .11, .02], c: [1, 0, .1], f: [-.2, 1, 0], m: [-1, 0, 0] }, pg: [-.10, .10, -.35, 0], pd: [.10, -.08, .35, 0] }),
  // s'essuie la joue d'un revers de main
  essuie: x => ({ b: [.03, -.01, 0, 0, -.05, -.05], c: [-.02, 0, .06], n: [.06, .12, -.10], g: poche(-1), d: { r: 't', p: [.19 - .04 * S1(x * 12), .01, .20], c: [1, -.7, 0], f: [-1, .4, 0], m: [0, 0, 1] }, pg: [-.12, .05, -.4, 0], pd: [.08, -.02, .25, 0] }),
  // fait craquer sa nuque d'un côté puis de l'autre, poings serrés l'un dans l'autre
  craque: x => { const n = x < .3 ? .42 : -.42; return { b: [0, -.02, 0, .02, 0, 0], c: [.02, 0, 0], n: [.05, 0, n], g: { r: 'c', p: [-.035, -.08, .27], c: [-1, -.5, 0], f: [1, .2, .2], m: [0, 0, 1] }, d: { r: 'c', p: [.045, -.075, .25], c: [1, -.5, 0], f: [-1, .2, .3], m: [0, 0, 1] }, pg: [-.13, .03, -.35, 0], pd: [.13, -.03, .35, 0] }; },
  // esquive : tout le buste part en arrière, main dans la poche, et il en profite pour bâiller
  esquive: x => { const k = cl(x / .1); return { b: [0, -.10 * k, .12 * k, -.72 * k, 0, 0], c: [-.42 * k, 0, .06], n: [.42 * k, -.1, .10], g: poche(-1), d: { r: 't', p: [.11, -.085, .27], c: [1, -.6, 0], f: [-1, .15, 0], m: [0, 0, -1] }, pg: [-.10, .16, -.3, 0], pd: [.10, -.12, .35, 0] }; },
  // s'époussette l'épaule
  epoussette: x => ({ b: [.04, -.01, 0, 0, -.1, -.06], c: [-.06, 0, .06], n: [.14, -.42, .05], g: poche(-1), d: { r: 'c', p: [-.13 - .03 * S1(x * 20), .10 + .012 * S1(x * 20), .15], c: [.9, -.4, .5], f: [-1, .3, -.1], m: [0, -1, -.2] }, pg: [-.13, .06, -.45, 0], pd: [.075, -.02, .25, 0] }),
  // deux doigts au front, « à la prochaine »
  salut: x => { const k = cl((x - .22) / .12); return { b: [.04, -.01, 0, 0, -.1, -.06], c: [-.06, 0, .06], n: [-.06, 0, .16], g: poche(-1), d: { r: 't', p: [.21 + .10 * k, .20 + .05 * k, .17 + .12 * k], c: [1, -.5, 0], f: [-.7 + .9 * k, .8, .1 + .3 * k], m: [0, -.2, 1] }, pg: [-.13, .06, -.45, 0], pd: [.075, -.02, .25, 0] }; },
};
const ressort = x => x <= 0 ? 0 : 1 - Math.exp(-x * 15) * Math.cos(x * 15);                  // part vite, dépasse un peu, se pose
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function comedien(perso) {
  const B = perso.bones, os = Object.keys(B);
  perso.root.updateMatrixWorld(true); const ech = perso.root.children[0].scale.x;
  // téléphone (sans marque) dans la main R
  const tel = new THREE.Group(), coque = new THREE.Mesh(new THREE.BoxGeometry(.135, .010, .07), new THREE.MeshStandardMaterial({ color: '#23242e', roughness: .5 })), ecran = new THREE.Mesh(new THREE.PlaneGeometry(.122, .06), new THREE.MeshBasicMaterial({ color: '#bfe4ff' }));
  ecran.rotation.x = Math.PI / 2; ecran.position.y = -.0052; tel.add(coque, ecran); tel.position.set(.074, -.022, 0); coque.castShadow = true; B.handR.add(tel); tel.visible = false;
  const lire = (seq, t) => { let i = 0; while (i + 1 < seq.length && t >= seq[i + 1][0]) i++; const [t0, n] = seq[i], a = Object.assign({}, P0, POSES[n](t - t0)); if (!i) return [a, a, 1]; const p = seq[i - 1]; return [Object.assign({}, P0, POSES[p[1]](t - p[0])), a, ressort(t - t0)]; };
  return { tel,
    jouer(t, seq, o = {}) {
      const [p, a, kr] = lire(seq, t), K = o.k ?? 1; B.handL.scale.setScalar(1); B.handR.scale.setScalar(1); if (K <= 0) { tel.visible = false; return; }
      const avant = {}; for (const n of os) avant[n] = B[n].quaternion.clone(); const hp = B.hips.position.clone(), ry = perso.root.position.y;
      const Ry = Q().setFromAxisAngle(V(0, 1, 0), perso.root.rotation.y), loc = v => V(...v).applyQuaternion(Ry);
      const jambes = o.jambes !== false; tel.visible = !!(kr > .5 ? a.tel : p.tel);
      const rot = (b, v) => b.quaternion.multiply(Q().setFromEuler(new THREE.Euler(v[0], v[1], v[2])));
      if (jambes) { perso.update(1, {}); for (const n of os) if (n !== 'hips' && n !== 'thighL' && n !== 'thighR') B[n].quaternion.identity(); B.hips.quaternion.identity(); B.thighL.quaternion.identity(); B.thighR.quaternion.identity(); perso.root.updateMatrixWorld(true); }
      if (jambes) {
        const cheville = (B.footL.userData.abs[1] + .5) * ech, g = o.solY ? o.solY(perso.root.position.x, perso.root.position.z) : perso.root.position.y; perso.root.position.y = g + (wp(B.footL).y > -9 ? cheville - (wp(B.footL).y - perso.root.position.y) : 0); perso.root.updateMatrixWorld(true);
        const b = mix(p.b, a.b, kr); B.hips.position.add(V(b[0], b[1], b[2]).divideScalar(ech)); rot(B.hips, b.slice(3)); perso.root.updateMatrixWorld(true);
        for (const [s, c] of [['L', 'pg'], ['R', 'pd']]) { const f = mix(p[c], a[c], kr), d = Math.abs(a[c][0] - p[c][0]) + Math.abs(a[c][1] - p[c][1]), lv = d > .03 && kr > 0 && kr < 1 ? .05 * S1(cl(kr) * Math.PI) : 0, C = loc([f[0], 0, f[1]]).add(perso.root.position); C.y = g + cheville + lv; ik2(B['thigh' + s], B['shin' + s], B['foot' + s], C, loc([S1(f[2]), 0, Math.cos(f[2])]));
          const q = Q().setFromAxisAngle(V(0, 1, 0), perso.root.rotation.y + f[2]), pq = B['foot' + s].parent.getWorldQuaternion(Q()); B['foot' + s].quaternion.copy(pq.invert().multiply(q)); }
      }
      const c = mix(p.c, a.c, kr), n = mix(p.n, a.n, kr);
      if (jambes) { rot(B.spine, c.map(v => v * .4)); rot(B.chest, c.map(v => v * .6)); } else { rot(B.chest, c.map(v => v * .5)); }
      rot(B.head, n); perso.root.updateMatrixWorld(true);
      const rep = m => { const b = m.r === 'h' ? B.hips : m.r === 'c' ? B.chest : B.head, qb = b.getWorldQuaternion(Q()); return V(...m.p).applyQuaternion(qb).add(wp(b)); };
      for (const [s, k] of [['L', 'g'], ['R', 'd']]) { const m0 = p[k], m1 = a[k]; if (!m1) continue; const T = rep(m0).lerp(rep(m1), kr), dem = kr > 0 && kr < 1 ? S1(cl(kr) * Math.PI) * Math.min(.09, rep(m0).distanceTo(rep(m1)) * .3) : 0; T.add(loc([0, 0, dem]));                      // trajectoire en arc, devant le corps
        const kk = cl(kr), pole = loc(mix(m0.c, m1.c, kk)); ik2(B['arm' + s], B['fore' + s], B['hand' + s], T, pole);
        const qt = m1.r === 't' ? B.head : B.chest, wq = qt.getWorldQuaternion(Q()), F = V(...mix(m0.f, m1.f, kk)).applyQuaternion(wq).normalize(), M = V(...mix(m0.m, m1.m, kk)).applyQuaternion(wq); M.addScaledVector(F, -M.dot(F)); if (M.lengthSq() < 1e-4) M.set(0, 0, 1).addScaledVector(F, -F.z); M.normalize();
        const X = F.clone().multiplyScalar(s === 'L' ? -1 : 1), Y = M.clone().negate(), Z = X.clone().cross(Y); const h = B['hand' + s], pq = h.parent.getWorldQuaternion(Q()); h.quaternion.copy(pq.invert().multiply(Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)))); h.scale.setScalar(Math.max(.05, 1 - ((m0.po || 0) * (1 - kk) + (m1.po || 0) * kk) * K)); h.updateWorldMatrix(false, true); }
      if (K < 1) { for (const m of os) B[m].quaternion.copy(avant[m].slerp(B[m].quaternion, K)); B.hips.position.lerp(hp, 1 - K); perso.root.position.y = ry + (perso.root.position.y - ry) * K; }
      perso.root.updateMatrixWorld(true);
    } };
}
