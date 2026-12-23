// =====================================================================
//  Retarget de vraies animations (Quaternius UAL, CC0) sur les persos auto-riggés (zeyroGLB)
//  lib = await chargerAnims(['/modeles/anim/UAL1_Standard.glb', ...])
//  jouer(zey, lib, 'Walk_Loop', t, { boucle:true, melange:[['Idle_Loop', .3]] })
// =====================================================================
import { THREE, loadGLB } from './zk3d.js';

const MAP = { hips: 'pelvis', spine: 'spine_01', chest: 'spine_03', head: 'Head',
  thighL: 'thigh_l', shinL: 'calf_l', footL: 'foot_l', armL: 'upperarm_l', foreL: 'lowerarm_l', handL: 'hand_l',
  thighR: 'thigh_r', shinR: 'calf_r', footR: 'foot_r', armR: 'upperarm_r', foreR: 'lowerarm_r', handR: 'hand_r' };
// os « membres » : orientés par direction (os -> enfant), indépendant de la pose de repos (T-pose vs bras le long du corps)
const DIR = { thighL: 'calf_l', shinL: 'foot_l', armL: 'lowerarm_l', foreL: 'hand_l', handL: 'middle_01_l', footL: 'ball_l',
  thighR: 'calf_r', shinR: 'foot_r', armR: 'lowerarm_r', foreR: 'hand_r', handR: 'middle_01_r', footR: 'ball_r' };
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
  const fwd = rest.ball_l.p.clone().sub(rest.foot_l.p); fwd.y = 0; fwd.normalize();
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
