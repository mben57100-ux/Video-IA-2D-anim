// Vrais modèles 3D (Objaverse, CC-BY — voir modeles/decor/CREDITS.txt) pour habiller la forêt : sapins texturés
// avec neige sur les branches, feu de camp, bûches, souche, rochers enneigés.
import * as THREE from 'three';
import { loadGLB } from './zk3d.js';
// neige posée sur le dessus des surfaces (selon la normale monde) + teinte
export function enneiger(mat, o = {}) {
  const m = mat.clone(), qte = (o.neige ?? .8).toFixed(3), col = new THREE.Color(o.couleur || '#dfe8f8'), tint = new THREE.Color(o.teinte || '#ffffff');
  m.color = (m.color ? m.color.clone() : new THREE.Color(1, 1, 1)).multiply(tint);
  m.onBeforeCompile = sh => {
    sh.uniforms.snowCol = { value: col };
    sh.vertexShader = 'varying vec3 vSnowN;\nvarying vec3 vSnowP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      mat4 sM = modelMatrix;
      #ifdef USE_INSTANCING
        sM = modelMatrix * instanceMatrix;
      #endif
      vSnowN = normalize(mat3(sM) * objectNormal); vSnowP = (sM * vec4(position, 1.)).xyz;`);
    sh.fragmentShader = 'uniform vec3 snowCol;\nvarying vec3 vSnowN;\nvarying vec3 vSnowP;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float nz = sin(vSnowP.x * 3.1 + sin(vSnowP.z * 2.3)) * sin(vSnowP.z * 2.7 + vSnowP.y * 1.9);
      float sk = smoothstep(.45, .9, vSnowN.y + nz * .12) * ${qte};
      diffuseColor.rgb = mix(diffuseColor.rgb, snowCol, sk);`);
  };
  m.customProgramCacheKey = () => 'neige' + qte + col.getHexString();
  return m;
}
// charge un GLB en « kit » : morceaux (géométrie, matériau, matrice) posés au sol, hauteur 1 ; separer = un kit par objet le long de x
export async function kit(url, o = {}) {
  const g = (await loadGLB(url)).scene; g.updateMatrixWorld(true);
  const parts = []; g.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(m.matrixWorld); parts.push({ geo: m.geometry, mat: m.material, mtx: m.matrixWorld.clone(), cx: c.x }); } });
  let groupes = [parts];
  if (o.separer) { const xs = [...new Set(parts.map(p => Math.round(p.cx * 10) / 10))].sort((a, b) => a - b); groupes = []; for (const x of xs) { const gr = parts.filter(p => Math.abs(Math.round(p.cx * 10) / 10 - x) < .01); if (gr.length) groupes.push(gr); } }
  return groupes.map(gr => {
    const bb = new THREE.Box3(); for (const p of gr) { p.geo.computeBoundingBox(); bb.union(p.geo.boundingBox.clone().applyMatrix4(p.mtx)); }
    const sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3()), h = o.largeur ? Math.max(sz.x, sz.z) : sz.y;
    const T = new THREE.Matrix4().makeScale(1 / h, 1 / h, 1 / h).multiply(new THREE.Matrix4().makeTranslation(-c.x, -bb.min.y, -c.z));
    return gr.map(p => ({ geo: p.geo, mat: o.matos ? o.matos(p.mat) : p.mat, mtx: T.clone().multiply(p.mtx) }));
  });
}
// instancie un kit à des places [x, y, z, échelle, rotY, (échelleY)]
export function poser(S, k, places, o = {}) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), out = [];
  for (const p of k) {
    const im = new THREE.InstancedMesh(p.geo, p.mat, places.length);
    places.forEach(([x, y, z, s, r, sy], i) => { m4.compose(ps.set(x, y, z), q.setFromEuler(e.set(0, r || 0, 0)), sc.set(s, s * (sy || 1), s)); im.setMatrixAt(i, m4.multiply(p.mtx)); });
    im.castShadow = o.ombre ?? true; im.receiveShadow = true; im.frustumCulled = false;
    const mp = p.mat.map; if (im.castShadow && (p.mat.alphaTest > 0 || p.mat.transparent) && mp) im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mp, alphaTest: Math.max(.4, p.mat.alphaTest) });
    S.add(im); out.push(im);
  }
  return out;
}
// remplace les sapins et rochers procéduraux de foret2 par de vrais modèles
export async function habiller(world, F, o = {}) {
  const S = world.scene, D = '/modeles/decor/';
  const sap = o => m => { const n = enneiger(m, o); if (n.map) n.alphaTest = Math.max(n.alphaTest || 0, .45); n.transparent = false; n.side = THREE.DoubleSide; return n; };
  const trio = await kit(D + 'sapin_trio.glb', { separer: true, matos: sap({ neige: .55, teinte: '#9fb5a8', couleur: '#c9d6ee' }) });
  const epicea = (await kit(D + 'epicea.glb', { matos: sap({ neige: .5, teinte: '#a9bdb0', couleur: '#c9d6ee' }) }))[0];
  const variantes = [...trio, epicea];
  F.sapins.forEach(s => s.visible = false);
  const tous = []; F.places.forEach(L => L.forEach(p => tous.push(p)));
  const lots = variantes.map(() => []);
  for (const [x, z, sc] of (o.extra || [])) tous.push([x, z, sc || 1.1, x * 7.3 + z]);
  if (o.vide) for (let i = tous.length - 1; i >= 0; i--) { const [x, z] = tous[i]; if (o.vide.some(([vx, vz, vr]) => Math.hypot(x - vx, z - vz) < vr)) tous.splice(i, 1); }
  F.arbres = tous.map(([x, z, s]) => [x, z, s]);
  tous.forEach(([x, z, s, r], i) => lots[i % variantes.length].push([x, F.solY(x, z) - .05, z, s * (3.6 + (i % 7) * .3), r, .95 + (i % 5) * .06]));
  variantes.forEach((v, i) => poser(S, v, lots[i]));
  // rochers enneigés
  const roc = (await kit(D + 'rocher_neige.glb', { largeur: true, matos: m => enneiger(m, { neige: .35 }) }))[0];
  F.rochers.forEach(([m]) => m.visible = false);
  poser(S, roc, F.rochers.map(([m, x, z, s, r]) => [x, F.solY(x, z) - .08, z, s * 1.6, r]));
  // jeunes sapins à la place des buissons
  F.buissons.forEach(([m]) => m.visible = false);
  poser(S, epicea, F.buissons.map(([m, x, z, s, r]) => [x, F.solY(x, z) - .05, z, s * 1.3, r]));
  F.feu.intensity = 10; F.feu.userData.base = 10;
  // feu de camp (bûches, pierres, marmite)
  F.feuG.children.forEach(c => { if (c.isMesh && c.material.blending !== THREE.AdditiveBlending) c.visible = false; });
  const fp = F.feuPos; poser(S, (await kit(D + 'feu_camp.glb', { largeur: true, matos: m => enneiger(m, { neige: .15 }) }))[0], [[fp.x, F.solY(fp.x, fp.z) - .02, fp.z, 1.05, .6]]);
  // souche enneigée et tas de bûches
  const sx = o.souche || [-3.4, -4.6]; poser(S, (await kit(D + 'souche_neige.glb', { largeur: true }))[0], [[sx[0], F.solY(sx[0], sx[1]) - .05, sx[1], 1.1, 1]]);
  poser(S, (await kit(D + 'buches.glb', { largeur: true, matos: m => enneiger(m, { neige: .6 }) }))[0], [[-6.3, F.solY(-6.3, -10.6) - .02, -10.6, 1.5, .3]]);
}
