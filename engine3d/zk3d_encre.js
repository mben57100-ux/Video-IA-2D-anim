// =====================================================================
//  RENDU « DESSIN ANIMÉ » (cel-shading) : aplats, ombre nette en 2 tons, contour à l'encre.
//  encrerPerso(perso, { zeyro, epaisseur })  — perso = objet zeyroGLB / aichaGLB (après visage)
//  encrerDecor(racine)                       — mêmes aplats pour le décor, d'après les vraies lumières de la scène
//  La lumière d'un perso vient d'une direction fixe par rapport à la caméra (KEY) : la frontière ombre/lumière est toujours lisible.
// =====================================================================
import * as THREE from 'three';
export const ENCRE = { key: { value: new THREE.Vector3(-.62, .5, .6).normalize() }, clair: { value: new THREE.Color('#fff0e2') }, ombre: { value: new THREE.Color('#c08fa6') }, clairD: { value: new THREE.Color('#ffe0c0') }, ombreD: { value: new THREE.Color('#9474a8') }, bord: { value: new THREE.Color('#ff9a5a') } };
let num = 0;
const patch = (mat, uni, frag, vert) => { const av = mat.onBeforeCompile, cle = mat.customProgramCacheKey ? mat.customProgramCacheKey() : ''; mat.onBeforeCompile = sh => { if (av) av(sh); Object.assign(sh.uniforms, uni); if (vert) sh.vertexShader = vert(sh.vertexShader); sh.fragmentShader = frag(sh.fragmentShader); }; const k = 'encre' + (num++); mat.customProgramCacheKey = () => cle.length + k; mat.needsUpdate = true; };

// ombrage commun : frontière douce et propre (pas d'escalier), léger dégradé dans la lumière, liseré chaud, reflet
const OMBRAGE = (k) => `
      { vec3 Ne = normalize(vNormal) * (gl_FrontFacing ? 1. : -1.), Vw = normalize(vViewPosition); float l = dot(Ne, uKey), lum = dot(diffuseColor.rgb, vec3(.333));
        float b = smoothstep(${(k.seuil - .035).toFixed(3)}, ${(k.seuil + .035).toFixed(3)}, l);
        vec3 lit = uClair * (.93 + .12 * smoothstep(.1, .95, l)), omb = mix(uOmbre * .90, uOmbre * 1.08, smoothstep(-.9, .1, l));
        float r = 1. - max(0., dot(Ne, Vw)), rim = smoothstep(.60, .74, r) * smoothstep(.05, .45, Ne.x) * smoothstep(-.6, .3, Ne.y);
        outgoingLight = diffuseColor.rgb * mix(omb, lit, b) * ${k.gain.toFixed(2)}; ${k.plus || ''}
        outgoingLight += rim * uBord * ${(k.rim ?? .26).toFixed(2)} + totalEmissiveRadiance; }
      #include <opaque_fragment>`;
const UNI = () => ({ uKey: ENCRE.key, uClair: ENCRE.clair, uOmbre: ENCRE.ombre, uBord: ENCRE.bord }), DECL = 'uniform vec3 uKey, uClair, uOmbre, uBord; varying vec3 vEn;\n';
const VERT = v => 'varying vec3 vEn;\n' + v.replace('#include <begin_vertex>', '#include <begin_vertex>\n vEn = position;');
const POUSSE = `vec3 ne = normalize(normalMatrix * nl); float d = clamp(-mvPosition.z, .5, 7.); mvPosition.xyz += ne * uEp * (.35 + d * .42); gl_Position = projectionMatrix * mvPosition; }`;
const matContour = (ep, c, skin) => { const ol = new THREE.MeshBasicMaterial({ color: c || '#0d0918', side: THREE.BackSide, fog: false }); ol.onBeforeCompile = sh => { sh.uniforms.uEp = ep; sh.vertexShader = (skin ? 'attribute vec3 nLisse; ' : '') + 'uniform float uEp;\n' + sh.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      { vec3 nl = ${skin ? 'nLisse' : 'normal'};
      #ifdef USE_SKINNING
        nl = (bindMatrixInverse * (skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW) * bindMatrix * vec4(nl, 0.)).xyz;
      #endif
      ${POUSSE}`); }; ol.customProgramCacheKey = () => 'contour' + !!skin; return ol; };
export function encrerPerso(perso, o = {}) {
  const ep = { value: o.epaisseur ?? .0040 }, base = { seuil: o.seuil ?? .1, gain: o.gain ?? 1.22 }, faits = [];
  const fait = (m, k, recol = '') => { if (!m || !m.isMeshStandardMaterial || m.userData.encre) return; m.userData.encre = 1; if (o.zeyro) m.normalMap = null; m.envMapIntensity = 0;
    patch(m, UNI(), f => DECL + f.replace('#include <map_fragment>', '#include <map_fragment>\n' + recol).replace('#include <opaque_fragment>', OMBRAGE(k)), VERT); };
  const autres = []; perso.root.traverse(x => { if (x.isMesh && x !== perso.mesh) autres.push(x); });
  fait(perso.mesh.material, base, o.zeyro ? '{ float lu = dot(diffuseColor.rgb, vec3(.333)); if (lu < .1) diffuseColor.rgb = vec3(.030, .032, .060); else if (lu > .5 && diffuseColor.r - diffuseColor.b < .14) diffuseColor.rgb = vec3(.86); else if (diffuseColor.r > diffuseColor.b * 1.3 && abs(vEn.x) > .2) diffuseColor.rgb = uPeau; }' : '');
  if (o.zeyro) { const m = perso.mesh.material, av = m.onBeforeCompile; m.onBeforeCompile = sh => { av(sh); sh.uniforms.uPeau = { value: new THREE.Color(o.peau || '#f0c3a2') }; sh.fragmentShader = 'uniform vec3 uPeau;\n' + sh.fragmentShader; }; }
  for (const x of autres) { const e = x.userData.encreTete; if (!e) { fait(x.material, base); continue; }
    fait(x.material, { ...base, rim: e.cheveu ? .16 : e.nez ? 0 : .26, plus: e.cheveu ? `{ float hh = normalize(vNormal).y * .8 + normalize(vNormal).x * -.35 + .2 * sin(atan(vEn.x, vEn.z) * 9.) * .16; float band = smoothstep(.50, .56, hh) * (1. - smoothstep(.70, .78, hh)); outgoingLight += band * b * vec3(.050, .055, .125); outgoingLight *= .82 + .30 * smoothstep(.10, .34, vEn.y); }`
      : e.cou ? 'outgoingLight = diffuseColor.rgb * uOmbre * 1.05;' : e.peau ? '{ float jo = exp(-(pow((abs(vEn.x) - .078) / .026, 2.) + pow((vEn.y - .046) / .017, 2.))) * step(.02, vEn.z); outgoingLight = mix(outgoingLight, outgoingLight * vec3(1.05, .80, .78), jo * .55); outgoingLight *= 1. - .13 * smoothstep(.150, .185, vEn.y) * step(0., vEn.z); }' : '' });
    if (e.ep) { const c = new THREE.Mesh(x.geometry, matContour(ep, o.encre, false)); c.castShadow = false; x.add(c); } }
  // contour du corps : coque retournée, normales moyennées aux coutures (sinon le trait se casse)
  const g0 = perso.mesh.geometry, p = g0.attributes.position, nn = g0.attributes.normal, S = new Map(), k = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2500)).join(), N = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const a = S.get(k(i)) || [0, 0, 0]; a[0] += nn.getX(i); a[1] += nn.getY(i); a[2] += nn.getZ(i); S.set(k(i), a); }
  for (let i = 0; i < p.count; i++) { const a = S.get(k(i)), l = Math.hypot(...a) || 1; N.set(a.map(v => v / l), i * 3); }
  g0.setAttribute('nLisse', new THREE.BufferAttribute(N, 3));
  let gc = g0; if (g0.attributes.mou) { gc = new THREE.BufferGeometry(); for (const k of Object.keys(g0.attributes)) gc.setAttribute(k, g0.attributes[k]); const m = g0.attributes.mou, I = g0.index.array, J = []; for (let f = 0; f < I.length; f += 3) if (m.getX(I[f]) < .1 && m.getX(I[f + 1]) < .1 && m.getX(I[f + 2]) < .1) J.push(I[f], I[f + 1], I[f + 2]); gc.setIndex(J); }      // pas de trait sur les cheveux / tissus qui bougent au vent
  const om = new THREE.SkinnedMesh(gc, matContour(ep, o.encre, true)); om.frustumCulled = false; om.bind(perso.mesh.skeleton, perso.mesh.bindMatrix); om.castShadow = false; perso.mesh.add(om);
  return { epaisseur: ep, contour: om };
}
export function encrerDecor(racine, o = {}) {
  const uni = { uClairD: ENCRE.clairD, uOmbreD: ENCRE.ombreD }, vu = new Set();
  racine.traverse(x => { if (!x.isMesh || (o.sauf && o.sauf(x))) return; for (const m of [x.material].flat()) { if (!m || !m.isMeshStandardMaterial || vu.has(m) || m.userData.encre) continue; vu.add(m); m.userData.encre = 1; m.envMapIntensity = 0;
    patch(m, uni, f => 'uniform vec3 uClairD, uOmbreD;\n' + f.replace('#include <opaque_fragment>', `
      { vec3 al = max(diffuseColor.rgb, vec3(.004)); float l = dot(reflectedLight.directDiffuse / al, vec3(.333)) * 3.1416, w = fwidth(l) + .02;
        float b = smoothstep(.55 - w, .55 + w, l) * .72 + smoothstep(1.9 - w, 1.9 + w, l) * .28; outgoingLight = al * mix(uOmbreD, uClairD, b) + totalEmissiveRadiance; }
      #include <opaque_fragment>`)); } });
}
