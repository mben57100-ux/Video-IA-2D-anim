// AÏCHA KANDICHA (silhouette) : robe et longs cheveux qui flottent au vent, bras animés, pattes et sabots de chèvre. Origine = surface du sol/de l'eau.
import { THREE } from './zk3d.js';
import { uVent } from './zk3d_oued.js';
const lerp = (a, b, k) => a + (b - a) * k;
function souple(mat, corps, cle) { mat.onBeforeCompile = sh => { sh.uniforms.uVent = uVent; sh.vertexShader = 'uniform float uVent;\nattribute float mou;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + corps); }; mat.customProgramCacheKey = () => cle; return mat; }
const V3 = (...a) => new THREE.Vector3(...a);
export function aicha(world, parent = world.scene) {
  const G = new THREE.Group(); parent.add(G); const ombre = m => { m.castShadow = true; m.receiveShadow = true; return m; };
  const peau = new THREE.MeshStandardMaterial({ color: '#d99b78', roughness: .7 }), or = new THREE.MeshStandardMaterial({ color: '#e0a030', roughness: .35, metalness: .7, emissive: '#5a3000' });
  const drap = souple(new THREE.MeshStandardMaterial({ color: '#b98f7c', roughness: .85, side: THREE.DoubleSide, emissive: '#4a1a18', emissiveIntensity: .25 }), `
    float a1 = atan(position.z, position.x); transformed.x += mou * (.07 * sin(uVent * 2.1 + position.y * 3.) + .05) ; transformed.z += mou * .05 * cos(uVent * 1.7 + a1 * 2.);
    transformed.xz += normalize(position.xz + 1e-4) * mou * .045 * sin(a1 * 5. + uVent * 3.2 - position.y * 6.);`, 'drap');
  // robe : profil de révolution + plis
  const pr = [[.33, .42], [.32, .47], [.29, .55], [.24, .72], [.195, .88], [.165, .97], [.118, 1.1], [.128, 1.2], [.158, 1.3], [.165, 1.36], [.13, 1.43], [.06, 1.475], [.045, 1.5]];
  const robe = new THREE.LatheGeometry(new THREE.CatmullRomCurve3(pr.map(([x, y]) => V3(x, y, 0))).getPoints(44).map(p => new THREE.Vector2(p.x, p.y)), 72), P = robe.attributes.position, mou = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)), k = Math.max(0, Math.min(1, (1.0 - y) / .7)), pl = 1 + k * (.09 * Math.sin(a * 11) + .05 * Math.sin(a * 5 + 1)); P.setX(i, P.getX(i) * pl); P.setZ(i, P.getZ(i) * pl * (y > 1 ? .72 : lerp(.72, 1, k))); mou[i] = k * k; }
  robe.setAttribute('mou', new THREE.BufferAttribute(mou, 1)); robe.computeVertexNormals(); G.add(ombre(new THREE.Mesh(robe, drap)));
  const cei = new THREE.Mesh(new THREE.TorusGeometry(.121, .017, 8, 40), or); cei.rotation.x = Math.PI / 2; cei.scale.y = .74; cei.position.y = 1.095; G.add(cei);
  // tête (dans l'ombre des cheveux) + yeux qui luisent
  const tete = new THREE.Group(); tete.position.y = 1.5; G.add(tete);
  const cr = new THREE.Mesh(new THREE.SphereGeometry(.112, 32, 24), peau); cr.scale.set(.92, 1.16, .98); cr.position.y = .125; tete.add(ombre(cr)); const cou = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .12, 16), peau); cou.position.y = 0; tete.add(cou);
  const yeux = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(.0125, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb52a').multiplyScalar(2), toneMapped: false })); m.scale.set(1.5, .55, .5); m.rotation.z = s * .25; m.position.set(s * .04, .135, .118); tete.add(m); return m; });
  // cheveux : rubans effilés, plus le bout est loin plus il flotte
  const pos = [], mo = [], ind = [], NS = 150, NP = 16;
  for (let s = 0; s < NS; s++) { const h = Math.sin(s * 91.7) * 43758.5; const r1 = h - Math.floor(h), r2 = (r1 * 7.13) % 1, a = s / NS * Math.PI * 2, devant = Math.sin(a) > .8, L = (devant ? .5 : .98) + r2 * .22, w = .017 + r1 * .012, cx = Math.cos(a), cz = Math.sin(a);
    for (let j = 0; j <= NP; j++) { const v = j / NP, th = Math.min(1, v * 3.4), R = .118 * Math.sin(th * Math.PI / 2) + .02 * r1 * th + Math.max(0, v - .3) * .10 * (.6 + r2), y = 1.5 + .125 + .137 * Math.cos(th * Math.PI / 2) - Math.max(0, v - .294) / .706 * L; const ec = w * (j === NP ? .1 : 1 - .55 * v), z0 = cz * R * (devant ? 1.02 : 1.1), x0 = cx * R * (devant ? 1.25 : 1);
      for (const q of [-1, 1]) { pos.push(x0 - cz * ec * q, y, z0 + cx * ec * q); mo.push(Math.pow(Math.max(0, v - .25) / .75, 1.5)); } if (j < NP) { const b = s * (NP + 1) * 2 + j * 2; ind.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setAttribute('mou', new THREE.Float32BufferAttribute(mo, 1)); cg.setIndex(ind); cg.computeVertexNormals();
  const cm = souple(new THREE.MeshStandardMaterial({ color: '#120a10', roughness: .95, envMapIntensity: .2, side: THREE.DoubleSide }), `
    float an = atan(position.z, position.x); transformed.x += mou * (.24 + .13 * sin(uVent * 1.6 + position.y * 3.5) + .06 * sin(uVent * 4.3 + an * 6. - position.y * 7.)); transformed.y += mou * (.1 + .07 * sin(uVent * 2.2 + an * 3. + position.y * 4.)); transformed.z += mou * (.09 * sin(uVent * 1.9 + an * 4.));`, 'cheveux');
  const chev = ombre(new THREE.Mesh(cg, cm)); chev.frustumCulled = false; G.add(chev);
  // bras : épaule → coude → main, manches évasées
  const bras = [-1, 1].map(s => { const ep = new THREE.Group(); ep.position.set(s * .15, 1.38, 0); G.add(ep);
    const hb = new THREE.Mesh(new THREE.CapsuleGeometry(.043, .22, 6, 16), drap.clone()); hb.material = new THREE.MeshStandardMaterial({ color: '#b98f7c', roughness: .85, emissive: '#4a1a18', emissiveIntensity: .25 }); hb.position.y = -.14; ep.add(ombre(hb));
    const co = new THREE.Group(); co.position.y = -.28; ep.add(co); const mg = new THREE.CylinderGeometry(.045, .115, .24, 24, 6, true); mg.translate(0, -.11, 0); const m = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ color: '#b98f7c', roughness: .85, side: THREE.DoubleSide, emissive: '#4a1a18', emissiveIntensity: .25 })); m.scale.z = .55; co.add(ombre(m));
    const av = new THREE.Mesh(new THREE.CapsuleGeometry(.024, .22, 6, 12), peau); av.position.y = -.13; co.add(av); for (const y of [-.215, -.235]) { const b = new THREE.Mesh(new THREE.TorusGeometry(.03, .005, 6, 20), or); b.rotation.x = Math.PI / 2; b.position.y = y; co.add(b); }
    const ma = new THREE.Group(); ma.position.y = -.27; co.add(ma); const pa = new THREE.Mesh(new THREE.SphereGeometry(.031, 14, 10), peau); pa.scale.set(.95, 1.2, .5); pa.position.y = -.025; ma.add(pa);
    const doigts = [-1.5, -.5, .5, 1.5].map(k => { const d = new THREE.Group(); d.position.set(k * .0135, -.055, 0); const a = new THREE.Mesh(new THREE.CapsuleGeometry(.0065, .035, 4, 8), peau); a.position.y = -.02; const d2 = new THREE.Group(); d2.position.y = -.042; const b = new THREE.Mesh(new THREE.CapsuleGeometry(.0055, .035, 4, 8), peau); b.position.y = -.018; d2.add(b); d.add(a, d2); d.userData.d2 = d2; ma.add(d); return d; });
    return { ep, co, ma, doigts }; });
  // pattes de chèvre : poils + sabots fendus
  const poil = new THREE.MeshStandardMaterial({ color: '#7a4c30', roughness: 1 }), corne = new THREE.MeshStandardMaterial({ color: '#1a1010', roughness: .7 });
  const pattes = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s * .1, .62, 0); G.add(h); const os = (a, b, r0, r1, m) => { const d = b.clone().sub(a), c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 14, 1), m); c.position.copy(a).addScaledVector(d, .5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); c.castShadow = true; h.add(c); };
    const A = V3(0, 0, .02), J = V3(0, -.3, -.075), C = V3(0, -.54, -.005); os(A, J, .075, .042, poil); os(J, C, .04, .029, poil); const jr = new THREE.Mesh(new THREE.SphereGeometry(.043, 14, 10), poil); jr.position.copy(J); h.add(jr);
    for (let i = 0; i < 620; i++) { const hz = x => { const v = Math.sin(x * 127.1) * 43758.5; return v - Math.floor(v); }, a = hz(i + s) * 6.28, k = hz(i * 3.7 + 9) ** .8, y = -.12 - k * .42, c = k < .43 ? A.clone().lerp(J, (y + 0) / -.3) : J.clone().lerp(C, Math.min(1, (y + .3) / -.24)); const t = new THREE.Mesh(new THREE.ConeGeometry(.0055, .08 + .05 * hz(i * 1.3), 4), poil); t.position.set(c.x + Math.cos(a) * lerp(.052, .027, Math.min(1, k * 1.6)), y - .02, c.z + Math.sin(a) * lerp(.052, .027, Math.min(1, k * 1.6))); t.rotation.set(Math.PI - Math.sin(a) * .16, 0, Math.cos(a) * .16); h.add(t); }
    for (const q of [-1, 1]) { const g = new THREE.CylinderGeometry(.02, .034, .06, 14, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); p.setZ(i, z * 1.75 + (y < 0 ? .03 : 0)); if (p.getX(i) * q < 0) p.setX(i, p.getX(i) * .35); } g.computeVertexNormals(); const m = new THREE.Mesh(g, corne); m.position.set(q * .029, -.586, .012); m.rotation.y = q * .16; m.scale.setScalar(1.15); m.castShadow = true; h.add(m); }
    return h; });
  // appel(k) : bras droit tendu, les doigts font « viens » ; k 0..1, t = temps ; tombe = le bras lâche
  return { G, tete, yeux, bras, pattes, pose(t, { appel = 0, marche = 0, doigt = 1, lever = 0, penche = 0 } = {}) {
    G.children.forEach(() => {}); tete.rotation.set(.04 * Math.sin(t * .9), .08 * Math.sin(t * .6), .06 * Math.sin(t * .8) + penche); chev.rotation.set(0, 0, 0);
    bras.forEach((b, i) => { const s = i ? 1 : -1, k = i ? appel : 0; b.ep.rotation.set(lerp(.05 + Math.sin(t * 2.6 + i * 3) * .2 * marche, -1.42 + .04 * Math.sin(t * 2), k), 0, lerp(s * .16, s * .06, k)); b.co.rotation.x = lerp(-.18, -.12, k); b.ma.rotation.x = lerp(0, -.1, k); b.ma.rotation.y = lerp(0, Math.PI / 2 * .2, k);
      b.doigts.forEach((d, j) => { const c = .12 + k * doigt * (.55 + .55 * Math.sin(t * 5.2 - j * .55)); d.rotation.x = -c; d.userData.d2.rotation.x = -c * 1.1; }); });
    pattes.forEach((h, i) => { h.rotation.x = Math.sin(t * 3.4 + i * Math.PI) * .32 * marche; h.position.y = .62 + (i ? lever : 0) * .13 + Math.max(0, Math.cos(t * 3.4 + i * Math.PI)) * .04 * marche; }); } };
}
