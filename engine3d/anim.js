// =====================================================================
//  Retarget de vraies animations (Quaternius UAL, CC0) sur les persos auto-riggés (zeyroGLB)
//  lib = await chargerAnims(['/modeles/anim/UAL1_Standard.glb', ...])
//  jouer(zey, lib, 'Walk_Loop', t, { boucle:true, melange:[['Idle_Loop', .3]] })
// =====================================================================
import { THREE, loadGLB } from './zk3d.js';

const MAP = { hips: 'pelvis', spine: 'spine_01', chest: 'spine_03', head: 'Head',
  thighL: 'thigh_r', shinL: 'calf_r', footL: 'foot_r', armL: 'upperarm_r', foreL: 'lowerarm_r', handL: 'hand_r',
  thighR: 'thigh_l', shinR: 'calf_l', footR: 'foot_l', armR: 'upperarm_l', foreR: 'lowerarm_l', handR: 'hand_l' };
// os « membres » : orientés par direction (os -> enfant), indépendant de la pose de repos (T-pose vs bras le long du corps)
const DIR = { thighL: 'calf_r', shinL: 'foot_r', armL: 'lowerarm_r', foreL: 'hand_r', handL: 'middle_01_r', footL: 'ball_r',
  thighR: 'calf_l', shinR: 'foot_l', armR: 'lowerarm_l', foreR: 'hand_l', handR: 'middle_01_l', footR: 'ball_l' };
const ORDER = ['hips', 'spine', 'chest', 'head', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'];

export async function chargerAnims(urls) {
  const clips = {}; let src = null;
  for (const u of urls) { const g = await loadGLB(u); if (!src) src = g.scene; for (const c of g.animations) clips[c.name] = c; }
  const bones = {}; src.traverse(o => { if (o.isBone || o.type === 'Bone' || o.name) bones[o.name] = bones[o.name] || o; });
  const top = bones.root || src; const charRoot = top.parent || src;
  const mixer = new THREE.AnimationMixer(src);
  const actions = {};
  const M = new THREE.Matrix4(), inv = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  // capture des poses en espace « personnage » (relatif au parent du squelette)
  const snap = () => { src.updateMatrixWorld(true); inv.copy(charRoot.matrixWorld).invert(); const out = {};
    for (const n of new Set([...Object.values(MAP), ...Object.values(DIR)])) { const b = bones[n]; if (!b) continue; M.multiplyMatrices(inv, b.matrixWorld); M.decompose(p, q, s); out[n] = { p: p.clone(), q: q.clone() }; } return out; };
  const rest = snap();
  // repère : avant du perso source = direction pied -> orteil, haut = +Y
  const fwd = rest.ball_r.p.clone().sub(rest.foot_r.p); fwd.y = 0; fwd.normalize();
  const F = new THREE.Quaternion().setFromUnitVectors(fwd, new THREE.Vector3(0, 0, 1));
  const hipH = rest.pelvis.p.y - Math.min(rest.foot_l.p.y, rest.foot_r.p.y);
  function pose(name, t, boucle = true) {
    const c = clips[name]; if (!c) throw new Error('anim inconnue ' + name);
    mixer.stopAllAction(); const a = actions[name] || (actions[name] = mixer.clipAction(c)); a.reset(); a.play();
    a.time = boucle ? ((t % c.duration) + c.duration) % c.duration : Math.min(Math.max(t, 0), c.duration - 1e-3); mixer.update(0);
    return snap();
  }
  const neutre = clips.Idle_Loop ? pose('Idle_Loop', 0) : rest;
  return { clips, rest: neutre, F, hipH, pose, noms: Object.keys(clips), duree: n => clips[n].duration };
}

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _m = new THREE.Matrix4();
function mixPoses(a, b, w) { if (!b || w <= 0) return a; const o = {}; for (const k in a) o[k] = { p: a[k].p.clone().lerp(b[k].p, w), q: a[k].q.clone().slerp(b[k].q, w) }; return o; }

// applique l'anim au perso (après zey.update qui remet le repos). opts : boucle, melange [[nom, poids, t?]], vers (nom, poids) , bassin (0..1)
export function jouer(zey, lib, name, t, opts = {}) {
  let P = lib.pose(name, t, opts.boucle ?? true);
  for (const [n2, w, t2] of (opts.melange || [])) P = mixPoses(P, lib.pose(n2, t2 ?? t, true), w);
  appliquer(zey, lib, P, opts);
}
export function appliquer(zey, lib, P, opts = {}) {
  const B = zey.bones, R = lib.rest, F = lib.F, Fi = F.clone().invert();
  const root = zey.root; root.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const worldQ = b => { _m.multiplyMatrices(rootInv, b.matrixWorld); _m.decompose(_v, _q, _v2); return _q.clone(); };
  const setWorldQ = (b, qw) => { b.parent.updateMatrixWorld(true); const pq = worldQ(b.parent); b.quaternion.copy(pq.invert().multiply(qw)); b.updateMatrixWorld(true); };
  for (const k of ORDER) {
    const b = B[k], sn = MAP[k]; if (!b || !P[sn]) continue;
    if (DIR[k] && P[DIR[k]]) {
      // direction source (espace perso) -> repère cible
      const dS = P[DIR[k]].p.clone().sub(P[sn].p).applyQuaternion(F).normalize();
      // direction cible au repos dans le repère local de l'os (= position de l'enfant, ou du prolongement)
      let child = b.children.find(c => c.isBone && c.name !== 'oldHead');
      const loc = child ? child.position.clone() : b.position.clone();
      if (k.startsWith('foot')) loc.set(0, -.15, 1);        // pied : vers l'avant et un peu vers le bas
      // pied/main source : torsion approx via delta d'orientation
      b.quaternion.identity(); b.updateMatrixWorld(true);
      const qw = worldQ(b), dT = loc.normalize().applyQuaternion(qw);
      const align = new THREE.Quaternion().setFromUnitVectors(dT, dS);
      setWorldQ(b, align.multiply(qw));
    } else {
      // tronc / tête : delta d'orientation monde (anim * repos^-1), exprimé dans le repère cible
      const d = P[sn].q.clone().multiply(R[sn].q.clone().invert());
      const dT = F.clone().multiply(d).multiply(Fi);
      setWorldQ(b, dT);
    }
  }
  // bassin : translation (rebond, accroupi) mise à l'échelle de la hauteur de hanche
  const y0 = B.hips.userData.abs[1], k = (y0 + .5) / lib.hipH * (opts.bassin ?? 1);
  const d = P.pelvis.p.clone().sub(R.pelvis.p).applyQuaternion(F);
  B.hips.position.set(d.x * k * .5, y0 + d.y * k, opts.avance ? d.z * k : 0);
}

// pose les pieds sur le sol (corrige l'effet « flotte ») : le pied le plus bas touche solY
export function ancrer(perso, solY, o = {}) {
  const B = perso.bones, root = perso.root, v = new THREE.Vector3(); root.updateMatrixWorld(true);
  const S = root.children[0].scale.x, ankleH = (B.footL.userData.abs[1] + .5) * S * (o.cheville ?? 1);
  let min = 1e9; for (const f of ['footL', 'footR']) { B[f].getWorldPosition(v); min = Math.min(min, v.y); }
  const g = solY(root.position.x, root.position.z);
  root.position.y += (g + ankleH) - min + (o.leve || 0);
}
// enchaîne des clips avec fondu : seq = [[début, clip, décalage, {boucle}] ...], fondu en s
export function jouerSeq(perso, lib, seq, t, fondu = .18) {
  let i = 0; for (let k = 0; k < seq.length; k++) if (t >= seq[k][0]) i = k;
  const [t0, nom, off = 0, op = {}] = seq[i], lt = (t - t0) * (op.v ?? 1) + off, boucle = op.boucle ?? /Loop/.test(nom);
  const tt = boucle ? lt : Math.min(lt, lib.duree(nom) - .01);
  const w = i > 0 ? Math.min(1, (t - t0) / fondu) : 1;
  const mel = [];
  if (w < 1) { const [p0, n0, o0 = 0, op0 = {}] = seq[i - 1], b0 = op0.boucle ?? /Loop/.test(n0); let pt = (t - p0) * (op0.v ?? 1) + o0; if (!b0) pt = Math.min(pt, lib.duree(n0) - .01); mel.push([n0, 1 - w, pt, b0]); }
  let P = lib.pose(nom, tt, boucle);
  for (const [n2, ww, t2, b2] of mel) { const Q = lib.pose(n2, t2, b2); const o = {}; for (const k in P) o[k] = { p: P[k].p.clone().lerp(Q[k].p, ww), q: P[k].q.clone().slerp(Q[k].q, ww) }; P = o; }
  appliquer(perso, lib, P);
  return { clip: nom, lt };
}
