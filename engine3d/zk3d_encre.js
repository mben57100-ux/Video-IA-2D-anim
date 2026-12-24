// =====================================================================
//  RENDU « DESSIN ANIMÉ » (cel-shading) : aplats, ombre nette en 2 tons, contour à l'encre.
//  encrerPerso(perso, { zeyro, epaisseur })  — perso = objet zeyroGLB / aichaGLB (après visage)
//  encrerDecor(racine)                       — mêmes aplats pour le décor, d'après les vraies lumières de la scène
//  La lumière d'un perso vient d'une direction fixe par rapport à la caméra (KEY) : la frontière ombre/lumière est toujours lisible.
// =====================================================================
import * as THREE from 'three';
export const ENCRE = { key: { value: new THREE.Vector3(-.62, .5, .6).normalize() }, clair: { value: new THREE.Color('#fff0e2') }, ombre: { value: new THREE.Color('#8a5f8c') }, clairD: { value: new THREE.Color('#ffd0a8') }, ombreD: { value: new THREE.Color('#5d3f78') }, bord: { value: new THREE.Color('#ff9a5a') } };
let num = 0;
const patch = (mat, uni, frag, vert) => { const av = mat.onBeforeCompile, cle = mat.customProgramCacheKey ? mat.customProgramCacheKey() : ''; mat.onBeforeCompile = sh => { if (av) av(sh); Object.assign(sh.uniforms, uni); if (vert) sh.vertexShader = vert(sh.vertexShader); sh.fragmentShader = frag(sh.fragmentShader); }; const k = 'encre' + (num++); mat.customProgramCacheKey = () => cle.length + k; mat.needsUpdate = true; };

export function encrerPerso(perso, o = {}) {
  const uni = { uKey: ENCRE.key, uClair: ENCRE.clair, uOmbre: ENCRE.ombre, uBord: ENCRE.bord };
  const recol = o.zeyro ? `{ float lu = dot(diffuseColor.rgb, vec3(.333)); if (vEn.y > .165 && abs(vEn.x) > .088 && diffuseColor.r > diffuseColor.b) { if (lu < .22) { diffuseColor.rgb = vec3(.02); lu = .02; } else diffuseColor.rgb = max(diffuseColor.rgb, vec3(.80, .50, .33)); } if (lu < .1) { if (vEn.y > .165) { float a = atan(vEn.x, vEn.z + .03) * 9. + vEn.y * 5.; float m = abs(fract(a) - .5); diffuseColor.rgb = mix(vec3(.030, .026, .062), vec3(.021, .018, .045), smoothstep(.42, .47, m)); } else diffuseColor.rgb = vec3(.026, .027, .046); } }` : (o.recol || '');
  const fait = m => { if (!m || !m.isMeshStandardMaterial || m.userData.encre) return; m.userData.encre = 1; m.normalMap = o.zeyro ? null : m.normalMap; m.envMapIntensity = 0;
    patch(m, uni, f => 'uniform vec3 uKey, uClair, uOmbre, uBord; varying vec3 vEn;\n' + f.replace('#include <map_fragment>', '#include <map_fragment>\n @@').replace('#include <opaque_fragment>', `
      { vec3 Ne = normalize(vNormal) * (gl_FrontFacing ? 1. : -1.); float l = dot(Ne, uKey), w = fwidth(l) * 1.2 + .004;
        float b = smoothstep(${(o.seuil ?? .12).toFixed(3)} - w, ${(o.seuil ?? .12).toFixed(3)} + w, l), h = smoothstep(.86 - w, .86 + w, l) * step(dot(diffuseColor.rgb, vec3(.333)), .09);
        float r = 1. - max(0., dot(Ne, normalize(vViewPosition))); float rim = smoothstep(.66, .69, r) * step(.15, Ne.x) * smoothstep(-.5, .3, Ne.y)${o.zeyro ? ' * step(vEn.y, .165)' : ''};
        outgoingLight = diffuseColor.rgb * mix(uOmbre, uClair, b) * ${(o.gain ?? 1.22).toFixed(2)} + h * vec3(.035, .036, .07) + rim * uBord * .28 + totalEmissiveRadiance; }
      #include <opaque_fragment>`), v => 'varying vec3 vEn;\n' + v.replace('#include <begin_vertex>', '#include <begin_vertex>\n vEn = position;'));
    const av = m.onBeforeCompile; m.onBeforeCompile = sh => { av(sh); sh.fragmentShader = sh.fragmentShader.replace('@@', m.userData.coque ? '' : recol); }; };
  const tete = []; perso.root.traverse(x => { if (x.isMesh && x !== perso.mesh) tete.push(x); }); tete.forEach(x => { if (x.material && x.material.transparent) x.material.userData.coque = 1; });
  fait(perso.mesh.material); tete.forEach(x => fait(x.material));
  // contour : coque retournée, normales moyennées aux coutures (sinon le trait se casse), épaisseur constante à l'écran
  const g0 = perso.mesh.geometry, p = g0.attributes.position, nn = g0.attributes.normal, S = new Map(), k = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2500)).join(), N = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const a = S.get(k(i)) || [0, 0, 0]; a[0] += nn.getX(i); a[1] += nn.getY(i); a[2] += nn.getZ(i); S.set(k(i), a); }
  for (let i = 0; i < p.count; i++) { const a = S.get(k(i)), l = Math.hypot(...a) || 1; const x = p.getX(i), y = p.getY(i), f = o.zeyro && Math.abs(x) < .1 && y > .165 && y < .325 && p.getZ(i) > .03 ? -.6 : 1; N.set(a.map(v => v / l * f), i * 3); }        // pas de contour DANS le visage (sinon des petits traits parasites autour du nez et des sourcils)
  g0.setAttribute('nLisse', new THREE.BufferAttribute(N, 3));
  const ol = new THREE.MeshBasicMaterial({ color: o.encre || '#0a0714', side: THREE.BackSide, fog: false }); ol.onBeforeCompile = sh => { sh.uniforms.uEp = ep; sh.vertexShader = 'attribute vec3 nLisse; uniform float uEp;\n' + sh.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      { vec3 nl = nLisse;
      #ifdef USE_SKINNING
        nl = (bindMatrixInverse * (skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW) * bindMatrix * vec4(nl, 0.)).xyz;
      #endif
      vec3 ne = normalize(normalMatrix * nl) * length(nLisse) * sign(dot(nLisse, normal)); float d = clamp(-mvPosition.z, .5, 7.); mvPosition.xyz += ne * uEp * (.35 + d * .42); gl_Position = projectionMatrix * mvPosition; }`); };
  const ep = { value: o.epaisseur ?? .0042 }, om = new THREE.SkinnedMesh(g0, ol); om.frustumCulled = false; om.bind(perso.mesh.skeleton, perso.mesh.bindMatrix); om.castShadow = false; perso.mesh.add(om);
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
