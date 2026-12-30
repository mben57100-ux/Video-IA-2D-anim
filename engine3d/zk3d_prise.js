// =====================================================================
//  Prises au corps à corps : pose de deux persos (zeyroGLB) par positions d'articulations dans l'espace, + contrôle de pénétration.
//  juji(att, def, k, o) : juji-gatame (clé de bras au sol), chorégraphie calée sur une vraie prise filmée.
//    k = secondes depuis le début de la prise : 0 assis contre l'épaule -> .45 chute arrière -> 1.0 au sol -> CRAC à T_CRAC -> tient
//    o = { O: point au sol sous les épaules du défenseur, U: direction (horizontale) de ses hanches vers sa tête, sol(x,z) }
// =====================================================================
import { THREE } from './zk3d.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => ease(cl((t - a) / (b - a)));
export const T_CRAC = 1.35;
const wp = b => b.getWorldPosition(V());
const setQ = (b, qw) => { const p = b.parent.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.copy(p.invert().multiply(qw)); b.updateWorldMatrix(false, true); };
const base = (haut, avant) => { const Y = haut.clone().normalize(), Zz = avant.clone().addScaledVector(Y, -avant.dot(Y)).normalize(), X = Y.clone().cross(Zz); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Zz)); };
// oriente l'os pour que « de -> vers » (monde) s'aligne sur la direction voulue
const vise = (b, cur, want) => { const q = b.getWorldQuaternion(new THREE.Quaternion()); q.premultiply(new THREE.Quaternion().setFromUnitVectors(cur.clone().normalize(), want.clone().normalize())); setQ(b, q); };
// IK 2 os ; pole = direction vers laquelle pointe le coude / genou
export function ik2(up, lo, bout, T, pole) {
  up.updateWorldMatrix(true, true); const S = wp(up), E = wp(lo), H = wp(bout), a = E.distanceTo(S), b = H.distanceTo(E);
  const dv = T.clone().sub(S), d = Math.max(Math.abs(a - b) + 1e-3, Math.min(dv.length(), (a + b) * .999)), dir = dv.normalize();
  const ca = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), sa = Math.sqrt(1 - ca * ca), n = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  const K = S.clone().addScaledVector(dir, a * ca).addScaledVector(n, a * sa); vise(up, E.sub(S), K.clone().sub(S));
  const K2 = wp(lo); vise(lo, wp(bout).sub(K2), S.clone().addScaledVector(dir, d).sub(K2));
}
// pose le bassin (position + orientation) et remet le perso au repos
export function corps(p, bassin, haut, avant) {
  p.root.position.set(0, 0, 0); p.root.rotation.set(0, 0, 0); p.update(1, {}); p.root.updateMatrixWorld(true);
  const h = wp(p.bones.hips); p.root.quaternion.copy(base(haut, avant)); p.root.position.copy(bassin).sub(h.applyQuaternion(p.root.quaternion)); p.root.updateMatrixWorld(true);
}
const tourne = (b, x, y = 0, z = 0) => { b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))); b.updateWorldMatrix(false, true); };
const main = (B, s, dir) => { const h = B['hand' + s], c = V(s === 'L' ? -1 : 1, 0, 0).applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion())); vise(h, c, dir); };
const pied = (B, s, tibia, orteils) => setQ(B['foot' + s], base(tibia.clone().negate(), orteils));

export const REG = { enfonce: .08, lat: .45, bassinY: .13, pont: .045, aAssis: .82, aSol: .20, u: -.03, bras: .80, casse: .6, prise: .245 };
export function juji(att, def, k, o) {
  const G = Object.assign({}, REG, o.reg || {}), Y = V(0, 1, 0), U = o.U.clone().normalize(), L = U.clone().cross(Y), y0 = o.O.y;   // L : côté du bras tenu (os « R » du défenseur)
  const P = (u, l, y) => o.O.clone().setY(y0 + y).addScaledVector(U, u).addScaledVector(L, l);
  const chute = seg(k, .4, .95), pont = seg(k, 1.05, T_CRAC), cr = k > T_CRAC ? Math.exp(-(k - T_CRAC) * 5) : 0, casse = seg(k, T_CRAC - .03, T_CRAC + .06), trem = Math.sin(k * 38) * .012 * pont * (1 - casse * .6);
  // ================= défenseur : sur le dos, enfoncé dans la neige
  const D = def.bones, ys = .17 - G.enfonce;                                       // hauteur de l'axe du corps
  corps(def, P(-.54, 0, ys + .02 * cr), U, Y);
  tourne(D.spine, .06 * pont - .16 * cr); tourne(D.chest, -.02 - .12 * cr, 0, -.05 * chute); tourne(D.head, .12 - .45 * cr + .03 * Math.sin(k * 9) * (1 - casse), -.12 * chute, .09 * Math.sin(k * 13) * (1 - casse));
  // jambes : battent en l'air pendant la chute, puis retombent genoux pliés (comme sur la vidéo)
  const j1 = seg(k, .35, .95), j2 = seg(k, .25, .7);
  const f1 = P(-1.02, .10, 1.05).lerp(P(-1.18, .16, .10), j1), f2 = P(-1.28, -.20, .62).lerp(P(-1.30, -.17, .10), j2);
  f1.addScaledVector(Y, .22 * cr); f1.addScaledVector(U, .06 * Math.sin(k * 16) * (1 - j1)); f2.addScaledVector(Y, .12 * cr);
  ik2(D.thighR, D.shinR, D.footR, f1, Y.clone().addScaledVector(U, .3)); ik2(D.thighL, D.shinL, D.footL, f2, Y.clone().addScaledVector(U, .3));
  pied(D, 'R', wp(D.footR).sub(wp(D.shinR)).lerp(V(0, -.5, 0), j1), U.clone().negate().addScaledVector(Y, .8 * (1 - j1))); pied(D, 'L', wp(D.footL).sub(wp(D.shinL)).lerp(V(0, -.5, 0), j2), U.clone().negate().addScaledVector(Y, .4 * (1 - j2)));
  // bras libre : agrippe le tibia puis TAPE au sol (abandon)
  const tape = seg(k, 1.0, 1.2), coup = Math.max(0, Math.sin((k - 1.0) * 20)) * .17 * tape;
  ik2(D.armL, D.foreL, D.handL, P(-.20, -.38, .42).lerp(P(-.12, -.66, .06), tape).addScaledVector(Y, coup), Y.clone().addScaledVector(L, -.6)); main(D, 'L', L.clone().negate().addScaledVector(Y, .25 * (1 - tape) + coup * 2));
  // ================= attaquant : bassin collé à l'épaule, jambes par-dessus la poitrine et la gorge
  const B = att.bones, a = lerp(G.aAssis, G.aSol, chute) - .10 * pont, hb = G.bassinY + G.pont * pont;
  const H = L.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y, Math.sin(a)), Fz = L.clone().multiplyScalar(-Math.sin(a)).addScaledVector(Y, Math.cos(a));
  corps(att, P(G.u, G.lat, hb), H, Fz);
  tourne(B.spine, lerp(.14, .10, chute)); tourne(B.chest, lerp(.12, .10, chute) - .12 * pont); tourne(B.head, lerp(.12, .10, chute) - .1 * cr, 0, 0);
  const cR = P(G.u - .14, .02, .47), cL = P(G.u + .12, .03, .49);
  ik2(B.thighR, B.shinR, B.footR, cR, Y.clone().addScaledVector(U, -.25)); ik2(B.thighL, B.shinL, B.footL, cL, Y.clone().addScaledVector(U, .25));
  for (const s of ['R', 'L']) pied(B, s, wp(B['foot' + s]).sub(wp(B['shin' + s])).lerp(L.clone().multiplyScalar(-.1).addScaledVector(Y, -.2), .45), Y.clone().multiplyScalar(.9).addScaledVector(L, -.6));
  // bras tenu : tendu entre les cuisses, emporté par la chute arrière ; au CRAC le coude part à l'envers
  const S = wp(D.armR), Lb = wp(D.foreR).distanceTo(S), Lf = wp(D.handR).distanceTo(wp(D.foreR)), an = G.bras + .08 * (1 - pont) + .32 * (1 - chute) + trem;
  const dir = x => L.clone().multiplyScalar(Math.cos(x)).addScaledVector(Y, Math.sin(x)), droit = S.clone().addScaledVector(dir(an), Lb + Lf);
  ik2(D.armR, D.foreR, D.handR, droit, Y.clone().addScaledVector(L, -.3));
  if (casse > 0) { vise(D.armR, wp(D.foreR).sub(S), dir(an + .3 * casse)); vise(D.foreR, wp(D.handR).sub(wp(D.foreR)), dir(an - G.casse * casse)); }
  const dirF = wp(D.handR).sub(wp(D.foreR)).normalize();
  main(D, 'R', dirF.clone().addScaledVector(Fz, 1.5).addScaledVector(U, -.55 + .3 * Math.sin(k * 21) * (1 - casse)));
  // deux mains sur le poignet
  const Pg = wp(D.foreR).lerp(wp(D.handR), .45), Pg2 = wp(D.foreR).lerp(wp(D.handR), .78), bas = V().crossVectors(U, dirF).normalize(); if (bas.y > 0) bas.negate();
  ik2(B.armR, B.foreR, B.handR, Pg.clone().addScaledVector(U, -.075).addScaledVector(bas, .02), U.clone().negate().addScaledVector(Y, -.6)); ik2(B.armL, B.foreL, B.handL, Pg2.clone().addScaledVector(U, .075).addScaledVector(bas, .02), U.clone().addScaledVector(Y, -.6));
  main(B, 'R', U.clone().multiplyScalar(.8).addScaledVector(bas, -.75)); main(B, 'L', U.clone().multiplyScalar(-.8).addScaledVector(bas, -.75));
  att.root.updateMatrixWorld(true); def.root.updateMatrixWorld(true);
}
// sommets de la peau en position monde + os dominant
export const peau = (c, st = 1) => { const g = c.mesh.geometry, n = g.attributes.position.count, N = Object.keys(c.bones), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, P0 = [], b = []; c.root.updateMatrixWorld(true); c.mesh.skeleton.update();
    for (let i = 0; i < n; i += st) { const v = V().fromBufferAttribute(g.attributes.position, i); c.mesh.applyBoneTransform(i, v); v.applyMatrix4(c.mesh.matrixWorld); P0.push(v); let m = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, m)) m = j; b.push(N[si.getComponent(i, m)]); } return { P0, b }; };
// profondeur de pénétration entre les deux peaux (m), par paire de membres : { 'thighR/chest': .02, ... }
export function penetration(p, q, { pas = 2, seuil = .012 } = {}) {
  const A = peau(p, pas), Q = peau(q, 1), idx = q.mesh.geometry.index, nor = Q.P0.map(() => V()), e1 = V(), e2 = V();
  for (let i = 0; i < (idx ? idx.count : Q.P0.length); i += 3) { const [a, b, c] = [0, 1, 2].map(j => idx ? idx.getX(i + j) : i + j); e1.subVectors(Q.P0[b], Q.P0[a]); e2.subVectors(Q.P0[c], Q.P0[a]); e1.cross(e2); nor[a].add(e1); nor[b].add(e1); nor[c].add(e1); }
  const C = .06, G = new Map(), key = (x, y, z) => x + ',' + y + ',' + z; Q.P0.forEach((v, i) => { const kk = key(Math.floor(v.x / C), Math.floor(v.y / C), Math.floor(v.z / C)); (G.get(kk) || G.set(kk, []).get(kk)).push(i); });
  const out = {};
  A.P0.forEach((v, i) => { const x = Math.floor(v.x / C), y = Math.floor(v.y / C), z = Math.floor(v.z / C); let bd = 1, bi = -1; for (let r = 1; r <= 2 && bi < 0; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) for (const j of G.get(key(x + a, y + b, z + c)) || []) { const d = v.distanceTo(Q.P0[j]); if (d < bd) { bd = d; bi = j; } }
    if (bi < 0) return; const s = e1.subVectors(v, Q.P0[bi]).dot(nor[bi].clone().normalize()); if (s < -seuil) { const kk = A.b[i] + '/' + Q.b[bi]; out[kk] = Math.max(out[kk] || 0, -s); } });
  return out;
}
export const txtPen = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ':' + (v * 100).toFixed(1)).join(' ') || 'aucune';
