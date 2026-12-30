// =====================================================================
//  ZK3D — moteur Three.js « ZEYRO vs LES LÉGENDES » (vraie 3D, style film d'animation)
//  - monde : rendu ACES, ombres douces, brouillard, bloom, grain/vignette
//  - personnages en vrais volumes (sphères, capsules, tours) + visage peint sur un patch sphérique
//    (expressions et bouche animées par CanvasTexture), squelette simple (groupes pivot) + poses
//  - décor : ruelle de Tokyo (néons japonais émissifs, lanternes, reflets mouillés, pluie, câbles)
//  Unités : 1 = 1 m. Les personnages regardent vers +Z.
// =====================================================================
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

export const W = 1080, H = 1920;
let _s = 1; export const seed = s => { _s = s >>> 0; };
export const rnd = () => { _s = (_s * 1664525 + 1013904223) >>> 0; return _s / 4294967296; };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const k01 = (t, a, b) => clamp((t - a) / (b - a));
export const ease = k => k * k * (3 - 2 * k);
const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .7, metalness: 0 }, o));
const shadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };

// ---------------------------------------------------------------- monde
const FinalShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vign: { value: .55 }, grain: { value: .045 }, chroma: { value: 0 }, flash: { value: 0 }, flashCol: { value: new THREE.Color('#ffffff') }, etal: { value: 0 }, nb: { value: 0 }, seuil: { value: .42 }, flouR: { value: 0 }, flouC: { value: new THREE.Vector2(.5, .5) }, flouD: { value: new THREE.Vector2() }, vhs: { value: 0 }, vieux: { value: 0 }, lent: { value: new THREE.Vector4(.5, .5, 0, .3) }, gele: { value: new THREE.Vector4(.5, .5, 0, 0) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, vign, grain, chroma, flash, nb, seuil, etal; uniform vec3 flashCol; uniform float flouR, vhs, vieux; uniform vec2 flouC, flouD; uniform vec4 lent, gele; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){ vec2 d = vUv - .5; vec2 o = d * chroma * .012, uv = vUv;
      if (lent.z != 0.) { vec2 q = (uv - lent.xy) * vec2(1., 1.7778); float r = length(q) / lent.w; uv += (lent.xy - uv) * lent.z * exp(-r * r) ; }                      // lentille : l'image est aspirée (+) ou soufflée (-)
      if (vhs > 0.) { float l = floor(uv.y * 480.), b = fract(uv.y * 1.3 - time * 1.9), ba = smoothstep(.10, .0, abs(b - .5) - .02), f = floor(time * 30.); uv.x += vhs * ((h(vec2(l, f)) - .5) * (.006 + .10 * ba) + .02 * sin(uv.y * 9. + time * 40.) * ba); uv.y = fract(uv.y + vhs * .012 * sin(time * 63.)); o += vec2(.006, 0.) * vhs; }
      vec3 c;
      if (flouR > 0. || dot(flouD, flouD) > 0.) { c = vec3(0.); float j = h(vUv * 713.) - .5; for (int i = 0; i < 14; i++) { float k = (float(i) + .5 + j) / 14. - .5; vec2 q = uv + flouD * k + (flouC - uv) * flouR * (k + .5); c += texture2D(tDiffuse, clamp(q, .001, .999)).rgb; } c /= 14.; }
      else c = vec3(texture2D(tDiffuse, uv + o).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - o).b);
      if (vieux > 0.) { float l = dot(c, vec3(.30, .58, .12)); vec3 v = mix(vec3(.05, .055, .10), vec3(.98, .93, .80), smoothstep(-.05, .95, l)) * vec3(1., .985, .95); c = mix(c, mix(v, c, .30), vieux); c *= 1. - vieux * .10 * step(.985, h(vec2(floor(vUv.x * 540.), floor(time * 12.)))) ; c += vieux * (h(vUv * 900. + time * 3.) - .5) * .10; }
      if (vhs > 0.) { c = mix(c, vec3(dot(c, vec3(.33))), .35 * vhs); c *= 1. - vhs * .16 * step(.5, fract(vUv.y * 240.)); float b = fract(vUv.y * 1.3 - time * 1.9), ba = smoothstep(.10, .0, abs(b - .5) - .02); c = mix(c, vec3(.92, .95, 1.), vhs * ba * step(.80, h(vec2(floor(vUv.x * 90.), floor(vUv.y * 480.) + floor(time * 30.))))); }
      if (gele.w > 0.) { float r = length((vUv - gele.xy) * vec2(1., 1.7778)), k = smoothstep(gele.z, gele.z - .03, r), l = dot(c, vec3(.30, .58, .12)), b = smoothstep(.09, .0, abs(r - gele.z)); vec3 v = mix(vec3(.02, .05, .11), vec3(.86, .95, 1.), smoothstep(.02, .80, l)); c = mix(c, mix(c, v, .94), k * gele.w); c = mix(c, 1. - c, b * gele.w); }   // temps arrêté : le monde perd ses couleurs dans un cercle qui grandit, négatif sur le bord
      if (etal > 0. && nb < .5) { c = mix(c, .70 + .30 * (1. - exp(-(c - .70) / .30)), step(.70, c)); float l = dot(c, vec3(.30, .58, .12)); vec3 v = mix(vec3(l), c, mix(.55, .94, smoothstep(.04, .48, l))); v *= mix(vec3(.74, .98, 1.16), vec3(1.02, 1., .96), smoothstep(.04, .50, l)); v = clamp(v, 0., 1.); v = mix(pow(v, vec3(1.22)), v * v * (3. - 2. * v), .55); v *= 1. - .06 * smoothstep(.62, .98, l); c = mix(c, v, etal); }   // étalonnage nuit : noirs profonds et froids, lumières chaudes
      c *= 1. - vign * smoothstep(.25, .85, length(d * vec2(1., .62)) * 1.25);
      c += (h(vUv * 1000. + time) - .5) * grain;
      if (nb > .5) { float l = dot(c, vec3(.32, .58, .10)), k = smoothstep(seuil - .03, seuil + .03, l), rg = step(.62, c.r) * step(c.g, .16) * step(c.b, .24); if (nb > 1.5) k = 1. - k; c = mix(vec3(k), vec3(.93, .03, .10), rg); }   // planche manga : noir, blanc, rouge pur
      c = mix(c, flashCol, flash);
      gl_FragColor = vec4(c, 1.); }`,
};
// ombres de contact (occlusion ambiante) : 14 échantillons demi-définition, flou qui respecte les bords, teinte violette
class ContactPass extends Pass { constructor(cam, w, h, o) { super(); this.cam = cam; this.rt = new THREE.WebGLRenderTarget(w / 2, h / 2, { depthBuffer: false }); const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', u = { tD: { value: null }, iP: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2(2 / w, 2 / h) }, P0: { value: new THREE.Vector2() }, R: { value: o.rayon ?? .20 } }, z = `uniform sampler2D tD; uniform mat4 iP; varying vec2 vUv; vec3 pos(vec2 q) { vec4 c = iP * vec4(vec3(q, texture2D(tD, q).x) * 2. - 1., 1.); return c.xyz / c.w; }`;
    this.a = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: z + `uniform vec2 px, P0; uniform float R; void main() { vec3 p = pos(vUv); if (-p.z > 12.) { gl_FragColor = vec4(1.); return; } vec3 r = pos(vUv + vec2(px.x, 0.)), l = pos(vUv - vec2(px.x, 0.)), t = pos(vUv + vec2(0., px.y)), b = pos(vUv - vec2(0., px.y)); vec3 dx = abs(r.z - p.z) < abs(l.z - p.z) ? r - p : p - l, dy = abs(t.z - p.z) < abs(b.z - p.z) ? t - p : p - b, n = normalize(cross(dx, dy));
      vec2 f = mod(gl_FragCoord.xy, 4.); float a0 = (f.x + f.y * 4.) * 2.399, oc = 0.; for (int i = 0; i < 14; i++) { float k = (float(i) + .5) / 14., a = a0 + float(i) * 2.399, ra = R * sqrt(k) * (.75 + .5 * fract((f.x * 5. + f.y * 3.) / 16.)); vec2 q = vUv + vec2(cos(a), sin(a)) * ra * P0 / -p.z; vec3 v = pos(q) - p; float d = length(v); oc += max(0., dot(n, v) / (d + 1e-4) - .10) * smoothstep(R * 1.6, R * .5, d); } gl_FragColor = vec4(vec3(1. - oc / 14.), 1.); }` });
    this.b = new THREE.ShaderMaterial({ uniforms: { tA: { value: null }, tC: { value: null }, tD: u.tD, iP: u.iP, px: u.px, F: { value: o.force ?? 1.5 }, teinte: { value: new THREE.Color(o.teinte || '#2a1650') }, P0: u.P0, lis: { value: 0 }, lisC: { value: new THREE.Color('#ffffff') }, lisD: { value: new THREE.Vector2(.6, .8) }, nuit: { value: 0 }, nuitC: { value: new THREE.Color('#0a0e24') }, sol: { value: 0 }, haut: { value: new THREE.Vector4(0, 1, 0, 0) } }, vertexShader: vs, fragmentShader: z + `uniform sampler2D tA, tC; uniform vec2 px, P0, lisD; uniform float F, lis, nuit, sol; uniform vec3 teinte, lisC, nuitC; uniform vec4 haut; void main() { vec4 c = texture2D(tC, vUv); float z0 = pos(vUv).z, s = 0., w = 0.; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec2 q = vUv + (vec2(float(i), float(j)) - 1.5) * px; float k = step(abs(pos(q).z - z0), .10) + .001; s += texture2D(tA, q).x * k; w += k; } float a = clamp(1. - (1. - s / w) * F, .0, 1.), lu = smoothstep(.75, 1.15, max(c.r, max(c.g, c.b))); a = mix(a, 1., lu); c.rgb *= mix(teinte * .9 + .08, vec3(1.), a);
      if (sol > 0. && -z0 < 14.) { vec3 p = pos(vUv); float y = dot(p, haut.xyz) + haut.w; if (abs(y) < .025) { vec3 n = normalize(haut.xyz + .012 * vec3(sin(p.x * 31. + p.z * 17.), 0., cos(p.z * 27.))), d = reflect(normalize(p), n), rf = vec3(0.); float ok = 0.; for (int i = 1; i < 34; i++) { float t = .05 + 3.6 * pow(float(i) / 33., 1.7); vec3 q = p + d * t; if (q.z > -.1) break; vec2 k = .5 + q.xy / -q.z * P0; if (k.x < 0. || k.x > 1. || k.y < 0. || k.y > 1.) break; float e = pos(k).z - q.z; if (e > 0. && e < .10 + .16 * t) { rf = texture2D(tC, k).rgb; ok = 1. - t / 4.; break; } } float fr = .35 + .65 * pow(1. - max(0., dot(normalize(-p), haut.xyz)), 2.); c.rgb = mix(c.rgb * (1. - .30 * sol), rf, ok * fr * .72 * sol); } }   // sol mouillé : reflet calculé dans l'image
      if (nuit > 0.) { float l = max(c.r, max(c.g, c.b)), f = smoothstep(2.6, mix(7., 5.2, step(.95, nuit)), -z0), em = smoothstep(.80, 1.05, l); vec3 g = mix(nuitC * .5, c.rgb, smoothstep(0., .42, l)) * mix(1., .24, f); g = mix(g, c.rgb, em); c.rgb = mix(c.rgb, g, nuit); }   // nuit : ombres écrasées, fond qui s'éteint
      if (lis > 0.) { float w1 = clamp(.0068 / -z0, .0011, .0052), e = 0.; for (int i = 1; i < 4; i++) { float zz = pos(vUv + lisD * vec2(1.7778, 1.) * w1 * float(i) / 3.).z; e = max(e, smoothstep(.05 - .02 * z0, .12 - .05 * z0, z0 - zz)); } c.rgb = mix(c.rgb, lisC, e * lis * smoothstep(13., 6., -z0)); }   // liseré de contre-jour sur les silhouettes
      gl_FragColor = c; }` });
    this.q = new FullScreenQuad(this.a); }
  render(r, wb, rb) { const c = this.cam, u = this.a.uniforms; u.tD.value = rb.depthTexture; u.iP.value.copy(c.projectionMatrixInverse); u.P0.value.set(c.projectionMatrix.elements[0] / 2, c.projectionMatrix.elements[5] / 2); this.b.uniforms.tC.value = rb.texture; this.b.uniforms.tA.value = this.rt.texture; r.setRenderTarget(this.rt); this.q.material = this.a; this.q.render(r); r.setRenderTarget(this.renderToScreen ? null : wb); this.q.material = this.b; this.q.render(r); } }
export function makeWorld(o = {}) {
  const QP = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''), MS = QP.has('ms') ? +QP.get('ms') : 4;   // ms : échantillons par pixel (0 en 4K suffit presque)
  const renderer = new THREE.WebGLRenderer({ antialias: !QP.has('ms'), preserveDrawingBuffer: true, canvas: o.canvas });
  const LR = typeof location !== 'undefined' && new URLSearchParams(location.search).get('lr') ? .5 : +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('ss') || 1); renderer.setSize(W, H); renderer.setPixelRatio(LR);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposure ?? 1.35;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(o.sky || '#120a1c');
  scene.fog = new THREE.FogExp2(o.fog || '#1c1026', o.fogDensity ?? .035);
  const camera = new THREE.PerspectiveCamera(o.fov || 35, W / H, .03, 400);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W * LR, H * LR, { type: THREE.HalfFloatType, samples: MS, ...(o.ao ? { depthTexture: new THREE.DepthTexture(W * LR, H * LR, THREE.UnsignedIntType) } : {}) })); composer.setPixelRatio(LR); composer.setSize(W, H);   // samples : bords lissés
  // une seule cible suréchantillonnée (celle de la scène) : moitié moins de mémoire, passes plus rapides
  { const g = composer.renderTarget1; composer.renderTarget2.dispose(); composer.renderTarget2 = g; composer.renderTarget1 = new THREE.WebGLRenderTarget(W * LR, H * LR, { type: THREE.HalfFloatType, depthBuffer: false }); }
  composer.addPass(new RenderPass(scene, camera));
  const ao = o.ao ? new ContactPass(camera, W * LR, H * LR, o.ao) : null; if (ao) composer.addPass(ao);
  const dof = new BokehPass(scene, camera, { focus: 3, aperture: .004, maxblur: .012 }); dof.enabled = false; composer.addPass(dof);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), o.bloom ?? .9, .55, .72); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const fin = new ShaderPass(FinalShader); composer.addPass(fin);
  const updaters = [];
  return {
    renderer, scene, camera, bloom, fin, updaters, dof, ao,
    // flou d'arrière-plan : distance de mise au point (m), ouverture
    focus(d, ap = .006, mx = .014) { dof.enabled = d > 0; dof.uniforms.focus.value = d; dof.uniforms.aperture.value = ap; dof.uniforms.maxblur.value = mx; },
    onUpdate(f) { updaters.push(f); },
    render(t, fx = {}) {
      for (const f of updaters) f(t);
      fin.uniforms.time.value = t % 10; fin.uniforms.chroma.value = fx.chroma || 0; fin.uniforms.flash.value = fx.flash || 0;
      if (fx.flashCol) fin.uniforms.flashCol.value.set(fx.flashCol);
      composer.writeBuffer = composer.renderTarget1; composer.readBuffer = composer.renderTarget2; composer.render();
    },
  };
}
// éclairage « studio » des personnages : lumière clé douce + contre-jour coloré, attachés à la caméra
export function persoLights(world, o = {}) {
  const key = new THREE.SpotLight(o.key || '#ffe2d0', o.keyI ?? 11, 12, .55, .9, 1.5); const keyT = new THREE.Object3D();
  const rim = new THREE.SpotLight(o.rim || '#ff4aa8', o.rimI ?? 3.2, 14, .6, .8, 1.5); const rimT = new THREE.Object3D();
  const rim2 = new THREE.SpotLight(o.rim2 || '#3ad8ff', o.rim2I ?? 2.4, 14, .6, .8, 1.5);
  const fill = new THREE.PointLight(o.fill || '#ffd9c4', o.fillI ?? 2.2, 4, 2);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .01; key.shadow.camera.near = .3; key.shadow.camera.far = 8;
  world.scene.add(key, keyT, rim, rimT, rim2, fill); key.target = keyT; rim.target = rimT; rim2.target = rimT;
  return { key, rim, rim2, fill, aim(target, camPos) {
    const tv = new THREE.Vector3(...target), cv = new THREE.Vector3(...camPos), d = cv.clone().sub(tv); d.y = 0; d.normalize();
    const side = new THREE.Vector3(d.z, 0, -d.x);
    key.position.copy(tv).addScaledVector(d, 2.4).addScaledVector(side, -1.2).add(new THREE.Vector3(0, .7, 0)); keyT.position.copy(tv);
    rim.position.copy(tv).addScaledVector(d, -2).addScaledVector(side, 1.6).add(new THREE.Vector3(0, 1, 0));
    rim2.position.copy(tv).addScaledVector(d, -2).addScaledVector(side, -1.6).add(new THREE.Vector3(0, .8, 0)); rimT.position.copy(tv);
    fill.position.copy(tv).addScaledVector(d, 1.3).addScaledVector(side, .5).add(new THREE.Vector3(0, -.1, 0));
  } };
}
// caméra : position, cible, focale (fov vertical), tremblement, roulis
export function cam(world, p, l, fov = 35, t = 0, o = {}) {
  const c = world.camera, sh = o.shake || 0, hb = o.handheld ?? .006;
  c.position.set(p[0] + Math.sin(t * 1.3) * hb + Math.sin(t * 53) * sh, p[1] + Math.sin(t * 1.7 + 1) * hb + Math.cos(t * 47) * sh, p[2]);
  c.up.set(Math.sin((o.roll || 0) * Math.PI / 180), Math.cos((o.roll || 0) * Math.PI / 180), 0);
  c.lookAt(l[0], l[1], l[2]); c.fov = fov; c.updateProjectionMatrix();
}

// ---------------------------------------------------------------- textures
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
const JP = '"Noto Sans CJK JP", "Noto Sans JP", sans-serif';
export function neonTex(txt, col, o = {}) {
  const vert = o.vert, n = [...txt].length;
  const w = vert ? 256 : Math.max(512, n * 200), h = vert ? Math.max(512, n * 210) : 256;
  return canvasTex(w, h, (g) => {
    g.fillStyle = o.bg || '#0a0610'; g.fillRect(0, 0, w, h);
    g.strokeStyle = col; g.lineWidth = 10; g.shadowColor = col; g.shadowBlur = 24; g.strokeRect(14, 14, w - 28, h - 28);
    g.font = `bold ${vert ? 170 : 160}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowBlur = 30; g.fillStyle = '#ffffff';
    if (vert) [...txt].forEach((ch, i) => g.fillText(ch, w / 2, (i + .5) * (h / n)));
    else g.fillText(txt, w / 2, h / 2 + 8);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.globalAlpha = .55; g.fillRect(0, 0, w, h);
  });
}
function facadeTex(r, warm) {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#1a1620'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) { g.fillStyle = '#100c14'; g.fillRect(0, y * 64 + 58, w, 6); }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 3; x++) {
      const on = r() < .38; g.fillStyle = on ? (warm && r() < .6 ? '#ffcf8a' : r() < .5 ? '#d8e6ff' : '#ffb0d8') : '#0c0a12';
      g.fillRect(18 + x * 80, y * 64 + 12, 56, 36);
      if (on) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(18 + x * 80, y * 64 + 12, 56, 8); }
    }
  });
}

// ---------------------------------------------------------------- visage peint
// patch sphérique devant la tête ; o : { skin, iris, kind:'zeyro'|'kuchi', expr, mouth (0..1), look:[x,y], blink, fente(0..1) }
const EXPR = {
  neutre: { lid: .15, brow: 0, browIn: 0, mouth: 'flat' },
  blase: { lid: .48, brow: -.02, browIn: -.04, mouth: 'coin' },
  narquois: { lid: .38, brow: .05, browIn: -.02, mouth: 'coin' },
  inquiet: { lid: .05, brow: .1, browIn: .16, mouth: 'down' },
  terrifie: { lid: 0, brow: .16, browIn: .2, mouth: 'cri', pupil: .55 },
  colere: { lid: .25, brow: -.1, browIn: -.22, mouth: 'flat' },
  belle: { lid: .25, brow: .03, browIn: .02, mouth: 'flat' },
  confuse: { lid: .1, brow: .12, browIn: -.1, mouth: 'flat', asym: true },
  soulage: { lid: .5, brow: .05, browIn: .05, mouth: 'smile' },
};
export function makeFace(o) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const g = c.getContext('2d');
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  let last = '';
  function draw(st) {
    const key = JSON.stringify(st); if (key === last) return; last = key;
    const e = Object.assign({}, EXPR[st.expr] || EXPR.neutre), W2 = 1024, H2 = 768;
    g.clearRect(0, 0, W2, H2);
    const kuchi = o.kind === 'kuchi';
    // joues
    const blush = (x) => { const gr = g.createRadialGradient(x, 470, 0, x, 470, 80); gr.addColorStop(0, kuchi ? 'rgba(255,120,150,.35)' : 'rgba(180,80,50,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 90, 380, 180, 180); };
    blush(330); blush(694);
    const lid = clamp(e.lid + (st.blink ? 1 : 0)), lx = (st.look || [0, 0])[0], ly = (st.look || [0, 0])[1];
    const eye = (cx, side) => {
      const cy = 330, ew = kuchi ? 74 : 70, eh = kuchi ? 50 : 56;
      g.save(); g.beginPath(); g.ellipse(cx, cy, ew, eh, 0, 0, Math.PI * 2); g.clip();
      g.fillStyle = kuchi && st.rouge ? '#f4dada' : '#f6f2ee'; g.fillRect(cx - ew, cy - eh, 2 * ew, 2 * eh);
      const ir = (kuchi ? 40 : 38) * (e.pupil || 1) ** .3, ix = cx + lx * 26, iy = cy + 6 + ly * 18;
      const gi = g.createRadialGradient(ix, iy, 2, ix, iy, ir); gi.addColorStop(0, st.rouge ? '#ff3030' : o.iris || '#6a4026'); gi.addColorStop(1, st.rouge ? '#4a0000' : '#1a0e08');
      g.fillStyle = gi; g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#050304'; g.beginPath(); if (st.rouge) g.ellipse(ix, iy, 6, ir * .8, 0, 0, Math.PI * 2); else g.arc(ix, iy, ir * .48 * (e.pupil || 1), 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(ix + 12, iy - 14, 10, 0, Math.PI * 2); g.fill();
      // paupière (couleur peau) + ombre
      const ld = lid * (e.asym && side > 0 ? .3 : 1);
      g.fillStyle = o.skin; g.fillRect(cx - ew - 2, cy - eh - 2, 2 * ew + 4, 2 * eh * ld + 2);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(cx - ew, cy - eh + 2 * eh * ld, 2 * ew, 8);
      g.restore();
      // trait de cils
      g.strokeStyle = '#120a0a'; g.lineCap = 'round'; g.lineWidth = kuchi ? 11 : 9;
      g.beginPath(); const ty = cy - eh + 2 * eh * ld;
      if (ld > .05) { g.moveTo(cx - ew - 4, ty + 4); g.lineTo(cx + ew + 4, ty + (side > 0 ? 2 : 2)); }
      else { g.ellipse(cx, cy, ew + 2, eh + 2, 0, Math.PI * 1.08, Math.PI * 1.92); }
      g.stroke();
      if (kuchi) { g.lineWidth = 6; g.beginPath(); g.moveTo(cx + side * (ew - 6), ty + 6); g.lineTo(cx + side * (ew + 22), ty - 10); g.stroke(); }
      // sourcil
      const by = 228 - e.brow * 200, inn = e.browIn * 200 * (e.asym && side > 0 ? -1 : 1);
      g.strokeStyle = kuchi ? '#0e0a10' : '#1a120c'; g.lineWidth = kuchi ? 12 : 20;
      g.beginPath(); g.moveTo(cx - side * 70, by + inn * .1); g.quadraticCurveTo(cx, by - 18 - inn * .3, cx + side * 76, by - inn); g.stroke();
      if (st.cerne) { g.strokeStyle = 'rgba(70,30,60,.35)'; g.lineWidth = 10; g.beginPath(); g.ellipse(cx, cy + 14, ew, eh + 10, 0, Math.PI * .15, Math.PI * .85); g.stroke(); }
    };
    eye(372, -1); eye(652, 1);
    // bouche
    const my = 590, op = clamp(st.mouth || 0);
    if (st.fente > 0) {                                   // Kuchisaké : sourire fendu jusqu'aux oreilles
      const k = st.fente, wdt = 420 * k + 90 * (1 - k), up = 150 * k, oy = 40 + 60 * op;
      g.fillStyle = '#2a0006'; g.beginPath(); g.moveTo(512 - wdt, my - up); g.quadraticCurveTo(512, my + 80 + oy, 512 + wdt, my - up); g.quadraticCurveTo(512, my + 30, 512 - wdt, my - up); g.fill();
      g.fillStyle = '#f4ecd8';
      for (let i = -10; i <= 10; i++) { const x = 512 + i * wdt / 11, yy = my - up * (Math.abs(i) / 10) ** 2 + 18; g.beginPath(); g.moveTo(x - 14, yy - 4); g.lineTo(x + 14, yy - 4); g.lineTo(x, yy + 30 + oy * .2); g.fill(); }
      for (let i = -9; i <= 9; i++) { const x = 512 + i * wdt / 10.5, yy = my + 70 + oy - up * (Math.abs(i) / 9) ** 2 * .9 - 10; g.beginPath(); g.moveTo(x - 12, yy + 4); g.lineTo(x + 12, yy + 4); g.lineTo(x, yy - 26); g.fill(); }
      g.strokeStyle = '#6a0010'; g.lineWidth = 10; g.beginPath(); g.moveTo(512 - wdt, my - up); g.quadraticCurveTo(512, my + 80 + oy, 512 + wdt, my - up); g.stroke();
      g.strokeStyle = '#8a0a14'; g.lineWidth = 6;
      for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const q = .45 + i * .1, x = 512 + sd * wdt * q, yy = my - up * q * q + 22; g.beginPath(); g.moveTo(x - 10, yy - 14); g.lineTo(x + 10, yy + 14); g.stroke(); }
      g.fillStyle = '#8a0a14'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(512 + sd * wdt * .8, my - up * .6 + 30); g.quadraticCurveTo(512 + sd * wdt * .82, my + 120, 512 + sd * wdt * .78, my + 170); g.lineTo(512 + sd * wdt * .76, my - up * .6 + 30); g.fill(); }
    } else {
      g.strokeStyle = kuchi ? '#b0101e' : '#3a1a10'; g.lineCap = 'round'; g.lineWidth = kuchi ? 14 : 12; g.beginPath();
      const m = st.mouthShape || e.mouth;
      if (op > .08 || m === 'cri') {
        const oh = m === 'cri' ? 70 + op * 30 : 14 + op * 50, ow = m === 'cri' ? 60 : 46 + op * 10;
        g.fillStyle = '#2a0c0a'; g.beginPath(); g.ellipse(512, my + oh * .3, ow, oh, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#c0504a'; g.beginPath(); g.ellipse(512, my + oh * .9, ow * .6, oh * .3, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#f4f0e8'; g.fillRect(512 - ow * .6, my + oh * .3 - oh + 4, ow * 1.2, oh * .22);
      } else if (m === 'coin') { g.moveTo(452, my + 6); g.quadraticCurveTo(520, my + 14, 572, my - 12); g.stroke(); }
      else if (m === 'down') { g.moveTo(462, my + 10); g.quadraticCurveTo(512, my - 12, 562, my + 10); g.stroke(); }
      else if (m === 'smile') { g.moveTo(452, my - 6); g.quadraticCurveTo(512, my + 34, 572, my - 6); g.stroke(); }
      else { g.moveTo(462, my); g.quadraticCurveTo(512, my + 6, 562, my); g.stroke(); }
    }
    if (st.sueur) { g.fillStyle = 'rgba(200,230,255,.85)'; g.beginPath(); g.ellipse(760, 250, 14, 24, 0, 0, Math.PI * 2); g.fill(); }
    tx.needsUpdate = true;
  }
  return { tex: tx, draw };
}
// patch sphérique (UV linéaires) : phi autour de Y centré sur +Z, theta depuis le sommet
function patch(r, phiW, th0, thW) { return new THREE.SphereGeometry(r, 64, 48, Math.PI / 2 - phiW / 2, phiW, th0, thW); }

// ---------------------------------------------------------------- squelette commun
function limb(len, r0, r1, mat) {          // segment qui pend vers -Y depuis son pivot
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(r1, r0, len, 20, 1); geo.translate(0, -len / 2, 0);
  const m = new THREE.Mesh(geo, mat); g.add(m);
  const j = new THREE.Mesh(new THREE.SphereGeometry(r1, 20, 14), mat); j.position.y = -len; g.add(j);
  const s = new THREE.Mesh(new THREE.SphereGeometry(r0, 20, 14), mat); g.add(s);
  return g;
}
function rig(o) {
  // o : { hip, thigh, shin, upper, fore, legR, armR, shoulderW, hipW, mats:{leg, arm, hand, shoe} }
  const root = new THREE.Group(), hips = new THREE.Group(); hips.position.y = o.hip; root.add(hips);
  const spine = new THREE.Group(); hips.add(spine);
  const legs = [], arms = [];
  for (const sd of [-1, 1]) {
    const th = limb(o.thigh, o.legR, o.legR * .82, o.mats.leg); th.position.set(sd * o.hipW, 0, 0); hips.add(th);
    const sh = limb(o.shin, o.legR * .82, o.legR * .62, o.mats.leg); sh.position.y = -o.thigh; th.add(sh);
    const foot = o.mats.footMesh(sd); foot.position.y = -o.shin; sh.add(foot);
    legs.push({ th, sh, foot });
    const up = limb(o.upper, o.armR, o.armR * .85, o.mats.arm); up.position.set(sd * o.shoulderW, o.chest, 0); spine.add(up);
    const fo = limb(o.fore, o.armR * .85, o.armR * .7, o.mats.fore || o.mats.arm); fo.position.y = -o.upper; up.add(fo);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(o.armR * 1.05, 20, 14), o.mats.hand); hand.scale.set(.9, 1.25, .7); hand.position.y = -o.fore - o.armR * .9; fo.add(hand);
    arms.push({ up, fo, hand });
  }
  return { root, hips, spine, legs, arms };
}
// poses : idle | marche | course | courseFace (même chose, c'est la caméra qui change) | bras croisés...
function poser(R, t, mode, o = {}) {
  const [L, Rr] = [R.legs[0], R.legs[1]], [AL, AR] = [R.arms[0], R.arms[1]];
  const set = (g, x, z = 0) => { g.rotation.x = x; g.rotation.z = z; };
  R.hips.position.y = R.hipY; R.spine.rotation.set(0, 0, 0); R.hips.rotation.set(0, 0, 0);
  if (mode === 'course' || mode === 'marche') {
    const run = mode === 'course', f = run ? 9.5 : 5.6, a = run ? .95 : .45, ph = t * f;
    for (const [k, leg] of [[0, L], [1, Rr]]) { const p = ph + k * Math.PI; set(leg.th, Math.sin(p) * a); set(leg.sh, Math.max(0, -Math.cos(p)) * (run ? 1.6 : .7) + .05); }
    for (const [k, arm] of [[0, AL], [1, AR]]) { const p = ph + k * Math.PI; set(arm.up, -Math.sin(p) * a * .9, (k ? -1 : 1) * .1); set(arm.fo, -(run ? 1.4 : .4)); }
    R.hips.position.y = R.hipY + Math.abs(Math.sin(ph)) * (run ? .06 : .02);
    R.spine.rotation.x = run ? .22 : .04; R.spine.rotation.y = Math.sin(ph) * .08;
  } else {
    const br = Math.sin(t * 1.6) * .015;
    set(L.th, .02, .03); set(Rr.th, -.02, -.03); set(L.sh, .04); set(Rr.sh, .04);
    set(AL.up, .05 + br, .14); set(AR.up, .05 - br, -.14); set(AL.fo, -.18); set(AR.fo, -.18);
    R.spine.rotation.x = br;
  }
}

// ---------------------------------------------------------------- ZEYRO
export function zeyro(world, o = {}) {
  const SK = '#c8946a', mats = {
    skin: std(SK, { roughness: .55 }), hood: std('#1c1d23', { roughness: .9 }), jean: std('#24345a', { roughness: .85 }),
    shoe: std('#f2f2ee', { roughness: .5 }), sole: std('#c8c8c2'), orange: std('#e06a18', { roughness: .6 }), hair: std('#0e0b0a', { roughness: .45 }), white: std('#f4f4f4'),
  };
  const R = rig({ hip: .82, thigh: .39, shin: .38, upper: .27, fore: .24, legR: .075, armR: .062, shoulderW: .23, hipW: .1, chest: .46,
    mats: { leg: mats.jean, arm: mats.hood, hand: mats.skin, footMesh: () => { const g = new THREE.Group(); const s = new THREE.Mesh(new RoundedBoxGeometry(.12, .1, .27, 4, .04), mats.shoe); s.position.set(0, -.03, .06); g.add(s); const so = new THREE.Mesh(new RoundedBoxGeometry(.13, .035, .28, 2, .015), mats.sole); so.position.set(0, -.08, .06); g.add(so); return g; } } });
  R.hipY = .82;
  // torse : sweat à capuche (tour) + bord-côte + poche kangourou
  const prof = [[.001, -.04], [.2, -.04], [.22, .05], [.25, .3], [.27, .46], [.22, .56], [.1, .6], [.001, .6]].map(p => new THREE.Vector2(p[0], p[1]));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), mats.hood); torso.scale.set(1, 1, .72); R.spine.add(torso);
  const poche = new THREE.Mesh(new RoundedBoxGeometry(.3, .14, .04, 3, .02), std('#23242b')); poche.position.set(0, .12, .17); R.spine.add(poche);
  const capuche = new THREE.Mesh(new THREE.TorusGeometry(.13, .06, 14, 30), mats.hood); capuche.rotation.x = Math.PI / 2 + .3; capuche.position.set(0, .6, -.03); R.spine.add(capuche);
  for (const sd of [-1, 1]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .18, 6), mats.white); cord.position.set(sd * .05, .48, .2); R.spine.add(cord);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(.2, .022, 8, 24, Math.PI * .9), mats.orange); strap.rotation.set(0, Math.PI / 2, Math.PI / 2 + .05); strap.position.set(sd * .14, .33, .0); strap.scale.set(1.25, 1, .9); R.spine.add(strap);
  }
  const sac = new THREE.Mesh(new RoundedBoxGeometry(.34, .4, .16, 4, .05), mats.orange); sac.position.set(0, .3, -.24); R.spine.add(sac);
  // tête
  const head = new THREE.Group(); head.position.y = .62; R.spine.add(head);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.055, .06, .14, 16), mats.skin); neck.position.y = -.07; head.add(neck);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(.15, 48, 36), mats.skin); skull.scale.set(1, 1.12, 1); skull.position.y = .13; head.add(skull);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(.118, 40, 30), mats.skin); jaw.scale.set(1, .85, .97); jaw.position.set(0, .07, 0); head.add(jaw);
  for (const sd of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), mats.skin); ear.scale.set(.5, 1, .8); ear.position.set(sd * .148, .12, 0); head.add(ear); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.016, 16, 12), mats.skin); nose.scale.set(1.1, .9, 1); nose.position.set(0, .1, .153); head.add(nose);
  const face = makeFace({ skin: SK, iris: '#5a3420', kind: 'zeyro' });
  const fm = new THREE.Mesh(patch(.1535, 1.9, 1.05, 1.25), new THREE.MeshStandardMaterial({ map: face.tex, transparent: true, roughness: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  fm.scale.set(1, 1.12, 1); fm.position.y = .13; head.add(fm);
  // cheveux : calotte + épis
  const hairG = new THREE.Group(); head.add(hairG);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.158, 40, 24, 0, Math.PI * 2, 0, Math.PI * .42), mats.hair); cap.scale.set(1.02, 1.12, 1.04); cap.position.y = .135; cap.rotation.x = -.18; hairG.add(cap);
  seed(77);
  const spikes = [];
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, el = .15 + rnd() * .75; const L = .07 + rnd() * .07;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(.04, L, 8), mats.hair);
    const dir = new THREE.Vector3(Math.sin(a) * Math.sin(el), Math.cos(el), Math.cos(a) * Math.sin(el)); if (dir.z > .5 && el > .7) continue;
    sp.position.copy(dir.clone().multiplyScalar(.155)).add(new THREE.Vector3(0, .15, -.01)); sp.position.y *= 1.05;
    sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().add(new THREE.Vector3(0, .5, -.25)).normalize()); hairG.add(sp); spikes.push(sp);
  }
  const fringe = new THREE.Mesh(new THREE.SphereGeometry(.16, 30, 12, Math.PI * .2, Math.PI * .6, Math.PI * .22, Math.PI * .14), mats.hair); fringe.position.y = .135; fringe.scale.set(1.02, 1.12, 1.05); hairG.add(fringe);
  // coupe rasée (option)
  const buzz = new THREE.Mesh(new THREE.SphereGeometry(.153, 40, 24, 0, Math.PI * 2, 0, Math.PI * .4), std('#2a221e', { roughness: 1 })); buzz.scale.set(1.01, 1.12, 1.02); buzz.position.y = .135; buzz.visible = false; head.add(buzz);
  const scar = new THREE.Mesh(new THREE.TorusGeometry(.152, .012, 6, 30, 1.2), mats.skin); scar.rotation.set(-.3, .5, 0); scar.position.y = .16; scar.visible = false; head.add(scar);
  const bonnet = new THREE.Mesh(new THREE.SphereGeometry(.17, 40, 24, 0, Math.PI * 2, 0, Math.PI * .5), std('#191a1f', { roughness: 1 })); bonnet.scale.set(1, 1.05, 1.02); bonnet.position.y = .14; bonnet.visible = false; head.add(bonnet);
  const revers = new THREE.Mesh(new THREE.TorusGeometry(.168, .03, 10, 40), std('#23242a', { roughness: 1 })); revers.rotation.x = Math.PI / 2; revers.position.y = .145; bonnet.add(revers); revers.position.y = 0;
  shadow(R.root); fm.castShadow = false;
  world.scene.add(R.root);
  return {
    root: R.root, head,
    place(x, z, ry = 0) { R.root.position.set(x, 0, z); R.root.rotation.y = ry; },
    update(t, st = {}) {
      poser(R, t, st.pose || 'idle', st);
      head.rotation.set((st.tilt || 0) + (st.pose === 'course' ? -.15 : 0), st.turn || 0, st.roll || 0);
      const blink = (t % 3.7) < .12;
      face.draw({ expr: st.expr || 'blase', mouth: st.parle || 0, look: st.look, blink, sueur: st.expr === 'terrifie' });
      const rase = !!st.rase; hairG.visible = !rase; buzz.visible = rase; scar.visible = rase;
      const b = st.bonnet ?? 0; bonnet.visible = b > .01; bonnet.position.y = .14 + (1 - b) * .4; bonnet.rotation.z = (1 - b) * .6;
    },
  };
}

// ---------------------------------------------------------------- KUCHISAKÉ-ONNA
export function kuchisake(world, o = {}) {
  const SK = '#f2e2da', mats = {
    skin: std(SK, { roughness: .45 }), coat: std('#bfa27a', { roughness: .8 }), coatD: std('#9c825c', { roughness: .8 }), hair: std('#07060a', { roughness: .35, metalness: .1 }),
    stock: std('#121016', { roughness: .6 }), shoe: std('#b0101e', { roughness: .25, metalness: .1 }), mask: std('#f4f4f6', { roughness: .9 }), metal: std('#d8dce4', { roughness: .18, metalness: 1 }), noir: std('#141418', { roughness: .5 }),
  };
  const R = rig({ hip: .92, thigh: .44, shin: .44, upper: .3, fore: .27, legR: .06, armR: .055, shoulderW: .2, hipW: .085, chest: .5,
    mats: { leg: mats.stock, arm: mats.coat, hand: mats.skin, footMesh: () => { const g = new THREE.Group(); const s = new THREE.Mesh(new RoundedBoxGeometry(.08, .07, .2, 3, .03), mats.shoe); s.position.set(0, -.02, .05); g.add(s); const h = new THREE.Mesh(new THREE.CylinderGeometry(.01, .012, .07, 8), mats.shoe); h.position.set(0, -.06, -.03); g.add(h); return g; } } });
  R.hipY = .92;
  // trench : buste + jupe évasée jusqu'aux genoux
  const prof = [[.001, -.5], [.27, -.5], [.24, -.2], [.2, .05], [.2, .25], [.23, .4], [.23, .5], [.15, .56], [.06, .6], [.001, .6]].map(p => new THREE.Vector2(p[0], p[1]));
  const coat = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), mats.coat); coat.scale.set(1, 1, .7); R.spine.add(coat);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(.205, .02, 8, 40), mats.coatD); belt.rotation.x = Math.PI / 2; belt.scale.set(1, .7, 1); belt.position.y = .12; R.spine.add(belt);
  const boucle = new THREE.Mesh(new RoundedBoxGeometry(.06, .05, .02, 2, .008), mats.noir); boucle.position.set(0, .12, .148); R.spine.add(boucle);
  for (const sd of [-1, 1]) {
    const lap = new THREE.Mesh(new THREE.BoxGeometry(.1, .26, .02), mats.coatD); lap.position.set(sd * .07, .5, .15); lap.rotation.set(-.15, 0, sd * .35); R.spine.add(lap);
    for (let i = 0; i < 3; i++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .01, 10), mats.noir); bt.rotation.x = Math.PI / 2; bt.position.set(sd * .07, .32 - i * .14 - (i > 0 ? .1 : 0), .158 - i * .01); R.spine.add(bt); }
  }
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.1, .13, .1, 24, 1, true), mats.coat); col.material.side = THREE.DoubleSide; col.position.y = .6; R.spine.add(col);
  // tête
  const head = new THREE.Group(); head.position.y = .68; R.spine.add(head);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .16, 16), mats.skin); neck.position.y = -.05; head.add(neck);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(.135, 48, 36), mats.skin); skull.scale.set(.95, 1.15, 1); skull.position.y = .14; head.add(skull);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(.104, 40, 30), mats.skin); jaw.scale.set(.93, .88, .97); jaw.position.set(0, .075, 0); head.add(jaw);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.012, 16, 12), mats.skin); nose.scale.set(1.1, .9, 1); nose.position.set(0, .11, .136); head.add(nose);
  const face = makeFace({ skin: SK, iris: '#3a1414', kind: 'kuchi' });
  const fm = new THREE.Mesh(patch(.1385, 1.9, 1.05, 1.3), new THREE.MeshStandardMaterial({ map: face.tex, transparent: true, roughness: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  fm.scale.set(.95, 1.15, 1); fm.position.y = .14; head.add(fm);
  // masque chirurgical : patch bas du visage, élastiques
  const maskTex = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#f6f6f8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c4c4cc'; g.lineWidth = 6; for (const y of [110, 190, 270]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(w / 2, y + 26, w, y); g.stroke(); } const gr = g.createRadialGradient(w * .86, h * .55, 0, w * .86, h * .55, 40); gr.addColorStop(0, 'rgba(140,10,20,.6)'); gr.addColorStop(1, 'rgba(140,10,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const mask = new THREE.Group(); head.add(mask);
  const mm = new THREE.Mesh(patch(.146, 2.1, 1.72, .9), std('#ffffff', { map: maskTex, roughness: .9, side: THREE.DoubleSide })); mm.scale.set(.97, 1.15, 1.05); mm.position.y = .14; mask.add(mm);
  for (const sd of [-1, 1]) { const el = new THREE.Mesh(new THREE.TorusGeometry(.04, .004, 6, 16, Math.PI), mats.mask); el.position.set(sd * .13, .12, -.01); el.rotation.set(0, sd * Math.PI / 2, Math.PI / 2); mask.add(el); }
  // cheveux : calotte, frange droite, rideaux latéraux, grande masse dans le dos
  const hair = new THREE.Group(); head.add(hair);
  const hcap = new THREE.Mesh(new THREE.SphereGeometry(.145, 48, 30, 0, Math.PI * 2, 0, Math.PI * .34), mats.hair); hcap.scale.set(1, 1.15, 1.04); hcap.position.y = .145; hair.add(hcap);
  const frange = new THREE.Mesh(new THREE.CylinderGeometry(.148, .148, .075, 40, 1, true, -Math.PI * .32, Math.PI * .64), mats.hair); frange.material = mats.hair; frange.position.set(0, .225, .012); frange.scale.set(.98, 1, 1.02); hair.add(frange);
  const fr2 = frange.clone(); fr2.scale.set(.96, 1, 1); fr2.material = std('#07060a', { side: THREE.BackSide, roughness: .4 }); hair.add(fr2);
  for (const sd of [-1, 1]) {
    const rid = new THREE.Mesh(new RoundedBoxGeometry(.06, .5, .1, 3, .025), mats.hair); rid.position.set(sd * .135, -.06, .03); rid.rotation.z = sd * .05; hair.add(rid);
  }
  const back = new THREE.Mesh(new RoundedBoxGeometry(.32, .78, .09, 4, .04), mats.hair); back.position.set(0, -.2, -.1); hair.add(back);
  const backTop = new THREE.Mesh(new THREE.SphereGeometry(.15, 30, 20), mats.hair); backTop.scale.set(1.05, 1.1, .9); backTop.position.set(0, .13, -.03); hair.add(backTop);
  // ciseaux (main droite = arms[1])
  const sc = new THREE.Group();
  for (const sd of [-1, 1]) {
    const blade = new THREE.Group(); blade.rotation.z = sd * .14;
    const b = new THREE.Mesh(new THREE.ConeGeometry(.018, .3, 4), mats.metal); b.scale.set(1, 1, .25); b.position.y = .17; blade.add(b);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.03, .008, 8, 20), mats.noir); ring.position.set(sd * .03, -.05, 0); blade.add(ring);
    sc.add(blade);
  }
  const pivot = new THREE.Mesh(new THREE.SphereGeometry(.01, 8, 8), mats.metal); sc.add(pivot);
  sc.position.set(0, -.03, .02); R.arms[1].hand.add(sc);
  shadow(R.root); fm.castShadow = false;
  world.scene.add(R.root);
  return {
    root: R.root, head, scissors: sc,
    place(x, z, ry = 0) { R.root.position.set(x, 0, z); R.root.rotation.y = ry; },
    update(t, st = {}) {
      poser(R, t, st.pose || 'idle', st);
      if (st.leve) { const A = R.arms[1]; A.up.rotation.x = -lerp(.1, 1.3, st.leve); A.up.rotation.z = -lerp(.15, 1.1, st.leve); A.fo.rotation.x = -lerp(.2, 1.2, st.leve); }
      sc.visible = st.ciseaux !== false;
      const op = (st.coupe ? Math.max(0, Math.sin(t * 16)) * .5 : .1); sc.children[0].rotation.z = -.14 - op; sc.children[1].rotation.z = .14 + op;
      head.rotation.set(st.tilt || 0, st.turn || 0, (st.penche || 0) + (st.tremble ? Math.sin(t * 60) * .03 * st.tremble : 0));
      const m = st.masque ?? 1; mask.visible = m > .02; mask.position.set(0, -(1 - m) * .14, (1 - m) * .02); mask.rotation.x = (1 - m) * .5;
      const blink = (t % 4.3) < .1;
      face.draw({ expr: st.expr || 'belle', mouth: st.parle || 0, look: st.look, blink: blink && !st.rouge, rouge: !!st.rouge, fente: m < .98 ? (st.fente ?? 1) : 0, cerne: true });
      back.rotation.x = st.pose === 'course' ? -.5 : Math.sin(t * .8) * .02; back.position.z = st.pose === 'course' ? -.2 : -.1;
    },
  };
}

// ---------------------------------------------------------------- DÉCOR : ruelle de Tokyo
const MOTS = ['ラーメン', '居酒屋', 'カラオケ', '焼鳥', '酒場', '営業中', 'スナック', '占い', '喫茶', '寿司', '餃子', 'バー', '麻雀', '薬局'];
const NEONS = ['#ff2d8a', '#3ae0ff', '#ffd23a', '#ff5a2a', '#9a5aff', '#5aff9a', '#ff3a3a'];
export function tokyo(world, o = {}) {
  seed(o.seed || 4242);
  const S = world.scene, L = o.length || 80, Wd = o.width || 3.6, x0 = Wd / 2;
  S.background = new THREE.Color('#150b20'); S.fog = new THREE.FogExp2('#1e1030', o.fog ?? .03);
  // ciel en dégradé (grande sphère) + tours lointaines
  const skyTex = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05030a'); gr.addColorStop(.55, '#2a1240'); gr.addColorStop(.8, '#6a2050'); gr.addColorStop(1, '#2a1030'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })); S.add(sky);
  // sol mouillé
  const asph = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1a1820'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${rnd() * .06})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
  asph.wrapS = asph.wrapT = THREE.RepeatWrapping; asph.repeat.set(2, 30);
  const rough = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const r = 10 + rnd() * 40; const gr = g.createRadialGradient(rnd() * w, rnd() * h, 0, 0, 0, 0); g.fillStyle = '#202020'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * .5, 0, 0, Math.PI * 2); g.fill(); } });
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(2, 30);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(Wd + 8, L), new THREE.MeshStandardMaterial({ map: asph, roughnessMap: rough, roughness: .55, metalness: .35, color: '#ffffff' }));
  ground.rotation.x = -Math.PI / 2; ground.position.z = -L / 2 + 6; ground.receiveShadow = true; S.add(ground);
  // lumières
  S.add(new THREE.HemisphereLight('#8a6ac0', '#2a1830', 1.0));
  const moon = new THREE.DirectionalLight('#b0a0ff', .5); moon.position.set(-3, 12, 6); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); moon.shadow.bias = -.0004; S.add(moon); S.add(moon.target);
  const lights = [];
  const reflets = [];          // traînées de reflets au sol (quads additifs)
  const reflMat = col => new THREE.MeshBasicMaterial({ map: streakTex, color: col, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false });
  const streakTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const im = g.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = Math.exp(-(((x - w / 2) / (w * .22)) ** 2)); im.data[(y * w + x) * 4 + 3] *= k; } g.putImageData(im, 0, 0); });
  function reflet(x, z, col, w = .5, len = 2.5) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), reflMat(col)); m.rotation.x = -Math.PI / 2; m.position.set(x, .005, z + len / 2); S.add(m); reflets.push(m); }
  // bâtiments
  const flicker = [];
  for (const sd of [-1, 1]) {
    let z = 8;
    while (z > -L + 8) {
      const len = 3 + rnd() * 3.5, hgt = 6 + rnd() * 8, xb = sd * (x0 + rnd() * .15), warm = rnd() < .5;
      const fTex = facadeTex(rnd, warm); fTex.wrapS = fTex.wrapT = THREE.RepeatWrapping; fTex.repeat.set(len / 2.5, hgt / 5);
      const tint = new THREE.Color().setHSL(.7 + rnd() * .2, .15, .12 + rnd() * .06);
      const b = new THREE.Mesh(new THREE.BoxGeometry(4, hgt, len), new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(4), map: fTex, emissiveMap: fTex, emissive: '#ffffff', emissiveIntensity: .25, roughness: .9 }));
      b.position.set(xb + sd * 2, hgt / 2, z - len / 2); b.receiveShadow = true; S.add(b);
      // vitrine éclairée (rez-de-chaussée)
      const shopCol = new THREE.Color(warm ? '#ffb070' : '#ff90c0');
      const vit = new THREE.Mesh(new THREE.PlaneGeometry(len * .75, 2.2), new THREE.MeshBasicMaterial({ map: shopTex(rnd, warm), color: '#ffffff', fog: true }));
      vit.position.set(xb + sd * -.01, 1.15, z - len / 2); vit.rotation.y = -sd * Math.PI / 2; S.add(vit);
      reflet(xb - sd * .6, z - len / 2 - .6, shopCol, .9, 1.6);
      // auvent / noren
      const aw = new THREE.Mesh(new THREE.BoxGeometry(.6, .06, len * .8), std(NEONS[Math.floor(rnd() * 4)], { roughness: .8 })); aw.position.set(xb - sd * .3, 2.45, z - len / 2); aw.rotation.z = sd * .2; aw.castShadow = true; S.add(aw);
      // enseigne horizontale au-dessus de la vitrine
      const col = NEONS[Math.floor(rnd() * NEONS.length)], mot = MOTS[Math.floor(rnd() * MOTS.length)];
      const hs = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(len * .7, [...mot].length * .55), .55), new THREE.MeshBasicMaterial({ map: neonTex(mot, col), color: '#ffffff', toneMapped: false }));
      hs.material.color.setScalar(1.6); hs.position.set(xb - sd * .02, 2.9, z - len / 2); hs.rotation.y = -sd * Math.PI / 2; S.add(hs);
      // enseigne verticale (perpendiculaire à la rue, face caméra)
      if (rnd() < .9) {
        const vc = NEONS[Math.floor(rnd() * NEONS.length)], vm = MOTS[Math.floor(rnd() * MOTS.length)], n = [...vm].length, hh = .5 * n + .2;
        const vs = new THREE.Group();
        const bx = new THREE.Mesh(new THREE.BoxGeometry(.14, hh, .55), std('#0a0810')); vs.add(bx);
        for (const f of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.55, hh), new THREE.MeshBasicMaterial({ map: neonTex(vm, vc, { vert: true }), toneMapped: false })); p.material.color.setScalar(1.8); p.position.x = f * .075; p.rotation.y = f * Math.PI / 2; vs.add(p); }
        vs.rotation.y = Math.PI / 2; vs.position.set(xb - sd * .4, 3.4 + rnd() * 1.2 + hh / 2, z - len * (.2 + rnd() * .3)); S.add(vs);
        if (rnd() < .2) flicker.push(vs);
        reflet(vs.position.x, vs.position.z - .3, vc, .45, 3.2);
        if (lights.length < 7 && rnd() < .55) { const pl = new THREE.PointLight(vc, 2.2, 7, 1.6); pl.position.set(vs.position.x - sd * .3, 3.2, vs.position.z); S.add(pl); lights.push(pl); }
      }
      // lanternes rouges
      if (rnd() < .5) for (let i = 0; i < 2; i++) {
        const lan = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), new THREE.MeshStandardMaterial({ color: '#ff3020', emissive: '#ff2a10', emissiveIntensity: 2.2, roughness: .6 }));
        lan.scale.set(1, 1.35, 1); lan.position.set(xb - sd * .35, 2.7, z - len * (.25 + i * .5)); S.add(lan);
        for (const yy of [.23, -.23]) { const cp = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .04, 12), std('#111')); cp.position.copy(lan.position); cp.position.y += yy; S.add(cp); }
        reflet(lan.position.x, lan.position.z - .2, '#ff3a20', .35, 1.4);
      }
      // distributeur automatique
      if (rnd() < .3) {
        const vm = new THREE.Group(), body = new THREE.Mesh(new RoundedBoxGeometry(.7, 1.8, .7, 3, .03), std(rnd() < .5 ? '#e8e8ec' : '#2a5ad0', { roughness: .4 })); body.position.y = .9; vm.add(body);
        const fc = new THREE.Mesh(new THREE.PlaneGeometry(.58, 1.1), new THREE.MeshBasicMaterial({ map: vendTex(rnd) })); fc.material.color.setScalar(.8); fc.position.set(0, 1.15, .356); vm.add(fc);
        vm.position.set(xb - sd * .42, 0, z - len * .6); vm.rotation.y = -sd * Math.PI / 2; shadow(vm); S.add(vm);
        reflet(vm.position.x, vm.position.z - .2, '#d8f0ff', .6, 1.4);
      }
      // climatiseurs
      for (let i = 0; i < 2; i++) if (rnd() < .5) { const ac = new THREE.Mesh(new RoundedBoxGeometry(.4, .5, .7, 2, .03), std('#8a8a90', { roughness: .6 })); ac.position.set(xb - sd * .2, 4 + rnd() * 4, z - rnd() * len); S.add(ac); }
      z -= len + .05;
    }
  }
  // câbles électriques
  for (let i = 0; i < 18; i++) {
    const zz = 4 - rnd() * (L - 20), y1 = 5 + rnd() * 3, y2 = 5 + rnd() * 3;
    const cv = new THREE.CatmullRomCurve3([new THREE.Vector3(-x0, y1, zz), new THREE.Vector3(0, Math.min(y1, y2) - .6 - rnd() * .5, zz - rnd() * .8), new THREE.Vector3(x0, y2, zz - rnd() * 1.6)]);
    S.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 20, .012, 5), std('#050508')));
  }
  // tours lointaines au bout de la rue
  for (let i = 0; i < 14; i++) {
    const hgt = 25 + rnd() * 40, tw = 4 + rnd() * 6, ft = facadeTex(rnd, rnd() < .4); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(tw / 3, hgt / 4);
    const tw2 = new THREE.Mesh(new THREE.BoxGeometry(tw, hgt, tw), new THREE.MeshBasicMaterial({ map: ft, color: '#8a7aa0', fog: true }));
    tw2.position.set((rnd() - .5) * 30, hgt / 2, -L + 4 - rnd() * 20); S.add(tw2);
  }
  // pluie
  const N = o.pluie ?? 1400, pos = new Float32Array(N * 6), base = [];
  for (let i = 0; i < N; i++) base.push([(rnd() - .5) * 7, rnd() * 9, 6 - rnd() * 30, .5 + rnd() * .5]);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#b8c0ff', transparent: true, opacity: .35 })); rain.frustumCulled = false; S.add(rain);
  world.onUpdate(t => {
    for (let i = 0; i < N; i++) { const b = base[i], y = ((b[1] - t * 9 * b[3]) % 9 + 9) % 9; pos.set([b[0], y, b[2], b[0] + .04, y + .3, b[2]], i * 6); }
    rg.attributes.position.needsUpdate = true;
    for (let k = 0; k < flicker.length; k++) flicker[k].visible = Math.sin(t * 23 + k * 7) + Math.sin(t * 7.1 + k) > -1.3;
  });
  return { moon, lights, rainObj: rain, setRain(v) { rain.visible = v; }, followShadow(z) { moon.position.set(-3, 12, z + 6); moon.target.position.set(0, 0, z); } };
}
function shopTex(r, warm) {
  return canvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, warm ? '#ffcf90' : '#ffc0e0'); gr.addColorStop(1, warm ? '#a0502a' : '#803060'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = .55; g.fillStyle = '#2a1410';
    for (let i = 0; i < 3; i++) { const x = 60 + r() * 380; g.beginPath(); g.arc(x, 120, 22, 0, Math.PI * 2); g.fill(); g.fillRect(x - 28, 140, 56, 120); }
    g.globalAlpha = 1; g.fillStyle = '#100808'; g.fillRect(0, 0, w, 10); for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 8, h);
    for (let x = 0; x < w; x += 64) { g.fillStyle = warm ? 'rgba(40,20,60,.85)' : 'rgba(20,30,70,.85)'; g.fillRect(x + 4, 10, 56, 70); }
  });
}
function vendTex(r) {
  return canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#e8f4ff'; g.fillRect(0, 0, w, h); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { g.fillStyle = ['#ff3040', '#30a0ff', '#ffc020', '#20c060', '#ff80c0'][Math.floor(r() * 5)]; g.fillRect(8 + x * 19, 12 + y * 44, 12, 30); } });
}

// =====================================================================
//  MODÈLES GLB (Meshy…) sans squelette → auto-rig + animations procédurales
//  Le modèle est normalisé (hauteur 1, centré). On pose des os, on calcule les poids par régions
//  (tête / buste / bras / jambes) puis on anime en tournant les os.
// =====================================================================
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export async function loadGLB(url) { return await new Promise((ok, ko) => new GLTFLoader().load(url, ok, undefined, ko)); }
// squelette : repères en unités du modèle (y de -0.5 à 0.5)
const ZR = { neck: .285, chest: .22, spine: .08, hips: -.07, crotch: -.09, knee: -.29, ankle: -.455, legX: .047, shoulderY: .215, shoulderX: .112, elbowY: .075, wristY: -.035, armX: .088 };
// visage « chibi » façon séries 3D TikTok : grands yeux en amande, paupière lourde épaisse, gros sourcils, petite bouche
// st : { expr, parle (0..1), look [x,y], blink }  — dessiné dans un canvas projeté (décalque) sur la tête
export function chibiFace(o = {}) {
  const CW = 1024, CH = Math.round(1024 * (o.h || .13) / (o.w || .15));
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const skin = o.skin || '#dab38c', L = { eyeY: .46, eyeX: .235, browY: .3, mouthY: .85 };
  let last = '';
  function draw(st = {}) {
    const key = JSON.stringify(st); if (key === last) return; last = key;
    const e = Object.assign({ lid: .45, brow: 0, browIn: 0, mouth: 'flat', pupil: 1 }, ({
      blase: { lid: .5, browIn: -.02, mouth: 'flat' }, narquois: { lid: .42, brow: .02, mouth: 'coin' }, neutre: { lid: .22, mouth: 'flat' },
      inquiet: { lid: .05, brow: .06, browIn: .12, mouth: 'down' }, terrifie: { lid: 0, brow: .1, browIn: .16, mouth: 'cri', pupil: .55 },
      determine: { lid: .35, brow: -.04, browIn: -.12, mouth: 'flat' }, soulage: { lid: .62, mouth: 'smile' }, dort: { lid: 1, mouth: 'flat' } })[st.expr || 'blase'] || {});
    g.clearRect(0, 0, CW, CH);
    // fond peau (cache le visage d'origine), bord adouci
    const gr = g.createRadialGradient(CW / 2, CH * .55, CH * .2, CW / 2, CH * .55, CH * .62); gr.addColorStop(0, skin); gr.addColorStop(.78, skin); gr.addColorStop(1, skin + '00');
    g.fillStyle = gr; g.beginPath(); g.ellipse(CW / 2, CH * .56, CW * .5, CH * .5, 0, 0, Math.PI * 2); g.fill();
    const lid = clamp(e.lid + (st.blink ? 1 : 0)), lx = (st.look || [0, 0])[0], ly = (st.look || [0, 0])[1];
    for (const sd of [-1, 1]) {
      const cx = CW * (.5 + sd * L.eyeX), cy = CH * L.eyeY, ew = CW * .105, eh = CH * .13;
      // œil en amande
      g.save(); g.beginPath(); g.moveTo(cx - ew, cy + eh * .1); g.quadraticCurveTo(cx - ew * .2, cy - eh * 1.25, cx + ew, cy - eh * .1); g.quadraticCurveTo(cx + ew * .1, cy + eh * 1.15, cx - ew, cy + eh * .1); g.closePath(); g.clip();
      g.fillStyle = '#fbf8f4'; g.fillRect(cx - ew, cy - eh * 1.4, ew * 2, eh * 2.8);
      const ir = eh * .95 * (e.pupil < 1 ? .7 : 1), ix = cx + lx * ew * .35, iy = cy + ly * eh * .25 + eh * .05;
      const gi = g.createRadialGradient(ix, iy - ir * .3, ir * .1, ix, iy, ir); gi.addColorStop(0, o.iris || '#5a3a24'); gi.addColorStop(.7, '#2a1a10'); gi.addColorStop(1, '#100806');
      g.fillStyle = gi; g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#050304'; g.beginPath(); g.arc(ix, iy, ir * .5 * e.pupil, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ix + ir * .35, iy - ir * .38, ir * .2, 0, Math.PI * 2); g.fill();
      // paupière supérieure (couleur peau) qui descend
      const ty = cy - eh * 1.25 + eh * 2.4 * lid; g.fillStyle = skin; g.fillRect(cx - ew - 2, cy - eh * 1.5, ew * 2 + 4, ty - (cy - eh * 1.5));
      g.fillStyle = 'rgba(80,40,20,.22)'; g.fillRect(cx - ew, ty, ew * 2, eh * .14);
      g.restore();
      // trait de paupière épais qui déborde vers l'extérieur
      g.strokeStyle = '#120a08'; g.lineCap = 'round'; g.lineWidth = CH * .035;
      g.beginPath();
      if (lid > .06) { const ty = cy - eh * 1.25 + eh * 2.4 * lid; g.moveTo(cx - sd * ew * 1.02, ty + eh * .12); g.quadraticCurveTo(cx, ty - eh * .1, cx + sd * ew * 1.12, ty - eh * .08); }
      else { g.moveTo(cx - sd * ew, cy + eh * .1 * 0); g.quadraticCurveTo(cx - sd * ew * .1, cy - eh * 1.3, cx + sd * ew * 1.12, cy - eh * .2); }
      g.stroke();
      g.lineWidth = CH * .012; g.strokeStyle = 'rgba(40,20,14,.6)'; g.beginPath(); g.moveTo(cx - sd * ew * .7, cy + eh * .85); g.quadraticCurveTo(cx, cy + eh * 1.05, cx + sd * ew * .75, cy + eh * .7); g.stroke();
      // sourcil épais
      const by = CH * (L.browY - e.brow), inn = CH * e.browIn;
      g.fillStyle = '#140c08'; g.beginPath();
      g.moveTo(cx - sd * ew * 1.05, by + CH * .03 + inn * .6); g.quadraticCurveTo(cx - sd * ew * .1, by - CH * .05 - inn * .2, cx + sd * ew * 1.15, by + CH * .02 - inn);
      g.quadraticCurveTo(cx - sd * ew * .05, by - CH * .005 - inn * .2, cx - sd * ew * 1.05, by + CH * .07 + inn * .6); g.fill();
    }
    // bouche
    const mx = CW / 2, my = CH * L.mouthY, op = clamp(st.parle || 0), m = e.mouth;
    g.strokeStyle = '#3a160e'; g.lineCap = 'round'; g.lineWidth = CH * .022;
    if (op > .1 || m === 'cri') {
      const oh = m === 'cri' ? CH * .09 : CH * (.02 + op * .05), ow = m === 'cri' ? CW * .055 : CW * (.04 + op * .01);
      g.fillStyle = '#3a0e0a'; g.beginPath(); g.ellipse(mx, my + oh * .3, ow, oh, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c0605a'; g.beginPath(); g.ellipse(mx, my + oh * .85, ow * .6, oh * .3, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.beginPath();
      if (m === 'coin') { g.moveTo(mx - CW * .04, my + CH * .01); g.quadraticCurveTo(mx + CW * .01, my + CH * .02, mx + CW * .05, my - CH * .02); }
      else if (m === 'down') { g.moveTo(mx - CW * .04, my + CH * .015); g.quadraticCurveTo(mx, my - CH * .015, mx + CW * .04, my + CH * .015); }
      else if (m === 'smile') { g.moveTo(mx - CW * .045, my - CH * .01); g.quadraticCurveTo(mx, my + CH * .04, mx + CW * .045, my - CH * .01); }
      else { g.moveTo(mx - CW * .035, my); g.lineTo(mx + CW * .035, my); }
      g.stroke();
    }
    if (st.sueur) { g.fillStyle = 'rgba(200,230,255,.9)'; g.beginPath(); g.ellipse(CW * .82, CH * .3, CW * .012, CH * .04, 0, 0, Math.PI * 2); g.fill(); }
    tx.needsUpdate = true;
  }
  return { tex: tx, draw };
}
// Tête chibi façon séries 3D TikTok : grosse tête ronde, casque de cheveux en mèches, petit nez 3D,
// yeux peints (gros trait de paupière noir), cure-dent, boucle d'oreille. Unités : celles du modèle (rayon r).
export function chibiHead(o = {}) {
  const r = o.r || .15, G = new THREE.Group(), skin = o.peau || '#f1c6a2', hairC = o.cheveux || '#221a17';
  const CW = 2048, CH = 1024, c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const cy = r * 1.12;                                    // centre de la tête au-dessus du cou
  const headM = new THREE.MeshPhysicalMaterial({ map: tx, roughness: .5, sheen: .6, sheenColor: new THREE.Color('#ff9a8a'), sheenRoughness: .6, clearcoat: .08 });
  const hg = new THREE.SphereGeometry(r, 96, 64); hg.scale(1.04, .97, .98);
  const head = new THREE.Mesh(hg, headM); head.position.y = cy; head.castShadow = head.receiveShadow = true; G.add(head);
  const skinM = new THREE.MeshPhysicalMaterial({ color: skin, roughness: .5, sheen: .6, sheenColor: new THREE.Color('#ff9a8a') });
  // cou bien visible (sort du col du sweat), avec ombre sous le menton
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(r * .3, r * .34, r * .75, 32), skinM); neck.position.set(0, r * .12, -r * .05); neck.castShadow = neck.receiveShadow = true; G.add(neck);
  const neckSh = new THREE.Mesh(new THREE.CylinderGeometry(r * .305, r * .305, r * .12, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .18, depthWrite: false })); neckSh.position.set(0, r * .38, -r * .05); G.add(neckSh);
  // joues / mâchoire légèrement plus larges en bas
  const P = (lon, lat, rr = r) => new THREE.Vector3(Math.sin(lon) * Math.cos(lat) * rr * 1.04, cy + Math.sin(lat) * rr * .97, Math.cos(lon) * Math.cos(lat) * rr * .98);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(r * .068, 24, 16), skinM);
  nose.scale.set(1.0, .85, 1.05); nose.position.copy(P(0, -.25, r * .985)); nose.castShadow = true; G.add(nose);
  const ear = new THREE.SphereGeometry(r * .22, 24, 16), earIn = new THREE.SphereGeometry(r * .13, 16, 12), earInM = new THREE.MeshStandardMaterial({ color: '#d99a84', roughness: .7 });
  for (const sd of [-1, 1]) { const e = new THREE.Mesh(ear, skinM); e.scale.set(.42, 1, .78); e.position.copy(P(sd * 1.5, -.08, r * .99)); e.rotation.y = sd * .35; e.castShadow = true; G.add(e);
    const ei = new THREE.Mesh(earIn, earInM); ei.scale.set(.3, .95, .7); ei.position.set(sd * .35 * r * .22, 0, r * .05); e.add(ei); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * .085, r * .022, 10, 28), new THREE.MeshStandardMaterial({ color: '#f2c230', metalness: 1, roughness: .2, emissive: '#3a2a00' }));
  ring.position.copy(P(1.52, -.36, r * 1.08)); ring.rotation.y = Math.PI / 2; G.add(ring);
  // cure-dent
  const pick = new THREE.Mesh(new THREE.CylinderGeometry(r * .011, r * .006, r * .5, 8), new THREE.MeshStandardMaterial({ color: '#e6c27a', roughness: .5 }));
  pick.geometry.translate(0, r * .25, 0); const pickG = new THREE.Group(); pickG.position.copy(P(.22, -.5, r * .97)); pick.rotation.set(1.0, 0, -1.9); pickG.add(pick); G.add(pickG);
  // ---------- cheveux : calotte + mèches ----------
  const hm = new THREE.MeshPhysicalMaterial({ color: hairC, roughness: .48, clearcoat: .25, clearcoatRoughness: .45, sheen: .35, sheenColor: new THREE.Color('#6a5a66'), sheenRoughness: .5 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 1.045, 64, 32, 0, Math.PI * 2, 0, Math.PI * .6), hm);
  cap.scale.set(1.04, .98, 1.0); cap.rotation.x = -.7; cap.position.set(0, cy + r * .03, -r * .03); cap.castShadow = true; G.add(cap);
  // mèche = goutte allongée (arrondie à la racine, pointue au bout), orientée le long du crâne
  const lockGeo = (() => { const gg = new THREE.SphereGeometry(1, 18, 14), pp = gg.attributes.position;
    for (let k = 0; k < pp.count; k++) { const y = pp.getY(k); if (y < 0) { const f = Math.pow(1 + y, .55); pp.setX(k, pp.getX(k) * f); pp.setZ(k, pp.getZ(k) * (.35 + .65 * f)); } }
    gg.translate(0, -.55, 0); gg.computeVertexNormals(); return gg; })();
  const nrm = (lon, lat) => new THREE.Vector3(Math.sin(lon) * Math.cos(lat) / 1.04, Math.sin(lat) / .97, Math.cos(lon) * Math.cos(lat) / .98).normalize();
  const lock = (lon, lat, len, wid, sweep = 0, up = false, out = 1.0, th = .5) => {
    const p0 = P(lon, lat, r * out), z = nrm(lon, lat), south = P(lon, lat - .01, r).sub(P(lon, lat, r)).normalize();
    let yv = up ? south.clone() : south.clone().negate();          // +y vers la racine, la pointe va vers -y
    yv.applyAxisAngle(z, sweep); const x = new THREE.Vector3().crossVectors(yv, z).normalize(); const zz = new THREE.Vector3().crossVectors(x, yv);
    const m = new THREE.Mesh(lockGeo, hm); m.matrixAutoUpdate = false;
    const M = new THREE.Matrix4().makeBasis(x, yv, zz); M.multiply(new THREE.Matrix4().makeRotationX(up ? -.35 : .22)).multiply(new THREE.Matrix4().makeScale(wid, len, wid * th));
    M.setPosition(p0); m.matrix.copy(M); m.castShadow = true; G.add(m); return m;
  };
  // frange : 5 grosses mèches arrondies qui balaient vers la droite de l'écran (style chibi des références)
  [[-.85, .76, .5, .4, -.2], [-.45, .84, .56, .42, -.3], [-.02, .86, .58, .44, -.38], [.42, .82, .52, .42, -.42], [.85, .7, .46, .38, -.35]]
    .forEach(([lon, lat, l, w, sw]) => lock(lon, lat, r * l, r * w, sw, false, 1.0, .34));
  [[-.6, 1.02, .62, .48, -.2], [0, 1.08, .66, .5, -.3], [.6, 1.0, .6, .46, -.35]].forEach(([lon, lat, l, w, sw]) => lock(lon, lat, r * l, r * w, sw, false, 1.01, .34));
  // côtés derrière les oreilles + nuque
  for (const sd of [-1, 1]) { lock(sd * 1.15, .5, r * .5, r * .32, sd * .05, false, 1.0, .38); lock(sd * 2.05, .5, r * .6, r * .4, sd * -.12, false, 1.0, .38); }
  for (let k = 0; k < 5; k++) lock(Math.PI + (k - 2) * .5, .6, r * .8, r * .45, (k - 2) * .05, false, 1.0, .38);
  // crête : 2 mèches dressées vers l'arrière
  [[-.15, 1.2, .5, -.2], [.25, 1.22, .55, .2]].forEach(([lon, lat, l, sw]) => lock(lon, lat, r * l, r * .36, sw, true, .97, .5));
  const top = cy + r * 1.25;
  // ---------- visage peint sur la sphère (équirectangulaire, face = u .25) ----------
  const X = lon => (.25 + lon / (Math.PI * 2)) * CW, Y = lat => (.5 - lat / Math.PI) * CH, PX = CW / (Math.PI * 2);
  let last = '';
  function draw(st = {}) {
    const key = JSON.stringify(st); if (key === last) return; last = key;
    const E = Object.assign({ lid: .5, brow: 0, browIn: 0, mouth: 'flat', pupil: 1, eyeOpen: 1 }, ({
      // Zeyro est NONCHALANT À MORT : même ses émotions fortes restent molles
      blase: { lid: .32, lidD: .05, slant: .45, brow: 0, browIn: .03 }, narquois: { lid: .3, lidD: -.08, slant: .4, browUp: .04, mouth: 'coin' }, neutre: { lid: .2, slant: .3 },
      ennuye: { lid: .45, lidD: .04, slant: .3, brow: -.005, mouth: 'down' }, inquiet: { lid: .12, slant: .15, browIn: -.02, mouth: 'flat' }, terrifie: { lid: .05, slant: .1, browIn: -.03, mouth: 'oh', pupil: .85 },
      determine: { lid: .28, slant: .6, browIn: .07 }, soulage: { lid: .55, slant: .2, mouth: 'smile' }, colere: { lid: .25, slant: .7, browIn: .1, mouth: 'down' } })[st.expr || 'blase'] || {});
    g.fillStyle = skin; g.fillRect(0, 0, CW, CH);
    { const gs = g.createLinearGradient(0, Y(.5), 0, Y(.12)); gs.addColorStop(0, 'rgba(120,60,50,.35)'); gs.addColorStop(1, 'rgba(120,60,50,0)'); g.fillStyle = gs; g.fillRect(0, Y(.6), CW, Y(.12) - Y(.6));
      const gc = g.createLinearGradient(0, Y(-.55), 0, Y(-.95)); gc.addColorStop(0, 'rgba(150,70,60,0)'); gc.addColorStop(1, 'rgba(150,70,60,.35)'); g.fillStyle = gc; g.fillRect(0, Y(-.55), CW, Y(-1.2) - Y(-.55)); }
    // blush
    for (const sd of [-1, 1]) { const gr = g.createRadialGradient(X(sd * .5), Y(-.33), 0, X(sd * .5), Y(-.33), PX * .22); gr.addColorStop(0, 'rgba(240,120,110,.38)'); gr.addColorStop(1, 'rgba(240,120,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH); }
    const lid = clamp(E.lid + (st.blink ? 1 : 0)), [lx, ly] = st.look || [0, 0];
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const sd of [-1, 1]) {
      // œil « demi-lune » des séries chibi : dessus plat penché vers l'intérieur, dessous arrondi, iris presque noir
      const lid = clamp(E.lid + (sd > 0 ? (E.lidD || 0) : 0) + (st.blink ? 1 : 0));
      const ex = X(sd * .33), ey = Y(-.13), ew = PX * .175, eh = PX * .16, sl = E.slant ?? .4;
      const xi = ex - sd * ew, xo = ex + sd * ew;
      const tO = ey - eh * .85 + eh * 1.75 * lid, tI = tO + eh * sl * (1 - lid * .5);
      const bot = (k) => { g.moveTo(xi, tI); g.lineTo(xi, ey + eh * .15); g.quadraticCurveTo(ex - sd * ew * .1, ey + eh * 1.15, xo, ey + eh * .05); g.lineTo(xo, tO); };
      if (lid < .97) {
        g.save(); g.beginPath(); g.moveTo(xi, tI); g.quadraticCurveTo(ex, (tI + tO) / 2 - eh * .06, xo, tO); g.lineTo(xo, ey + eh * .05);
        g.quadraticCurveTo(ex - sd * ew * .1, ey + eh * 1.15, xi, ey + eh * .15); g.closePath(); g.clip();
        g.fillStyle = '#fbf6f0'; g.fillRect(ex - ew * 1.2, ey - eh * 1.5, ew * 2.4, eh * 3);
        const ir = eh * .86 * (E.pupil || 1), ix = ex + lx * ew * .38 + sd * ew * .02, iy = ey + eh * .28 + ly * eh * .35;
        const gi = g.createRadialGradient(ix, iy + ir * .35, ir * .05, ix, iy, ir); gi.addColorStop(0, '#4a2c1e'); gi.addColorStop(.6, '#1a0f0b'); gi.addColorStop(1, '#070404');
        g.fillStyle = gi; g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ix + sd * ir * .3, Math.max(iy - ir * .45, (tI + tO) / 2 + ir * .25), ir * .2, 0, Math.PI * 2); g.fill();
        // ombre de la paupière
        const gsh = g.createLinearGradient(0, Math.min(tI, tO), 0, Math.min(tI, tO) + eh * .45); gsh.addColorStop(0, 'rgba(50,25,20,.5)'); gsh.addColorStop(1, 'rgba(50,25,20,0)'); g.fillStyle = gsh; g.fillRect(ex - ew * 1.2, Math.min(tI, tO), ew * 2.4, eh * .5);
        g.restore();
      }
      // gros trait de paupière (épais, déborde un peu à l'extérieur avec un petit cil)
      g.strokeStyle = '#0b0706'; g.lineCap = 'round'; g.lineWidth = PX * (lid > .97 ? .045 : .075);
      g.beginPath(); g.moveTo(xi - sd * ew * .05, tI + eh * .04); g.quadraticCurveTo(ex, (tI + tO) / 2 - eh * .06, xo + sd * ew * .12, tO - eh * .02); g.stroke();
      g.lineWidth = PX * .03; g.beginPath(); g.moveTo(xo + sd * ew * .05, tO); g.lineTo(xo + sd * ew * .3, tO - eh * .22); g.stroke();
      // trait du bas fin
      if (lid < .97) { g.strokeStyle = 'rgba(70,35,25,.55)'; g.lineWidth = PX * .013; g.beginPath(); g.moveTo(xi + sd * ew * .15, ey + eh * .55); g.quadraticCurveTo(ex - sd * ew * .1, ey + eh * 1.12, xo - sd * ew * .1, ey + eh * .4); g.stroke(); }
      // sourcil épais en V, collé au-dessus de l'œil (pointe intérieure plus basse)
      const bo = Math.min(tO, ey - eh * .85) - PX * (.06 - E.brow * 2) - (sd > 0 ? PX * (E.browUp || 0) : 0), bi = bo + PX * (.035 + (E.browIn || 0) * .5);
      g.fillStyle = '#100a08'; g.beginPath();
      g.moveTo(ex - sd * ew * .95, bi + PX * .04); g.lineTo(ex - sd * ew * 1.0, bi - PX * .035);
      g.quadraticCurveTo(ex, (bi + bo) / 2 - PX * .06, ex + sd * ew * 1.05, bo - PX * .015);
      g.quadraticCurveTo(ex + sd * ew * .2, (bi + bo) / 2 + PX * .01, ex - sd * ew * .95, bi + PX * .04); g.fill();
    }
    // bouche
    const mx = X(.02), my = Y(-.45), op = clamp(st.parle || 0);
    g.strokeStyle = '#4a1f16'; g.lineWidth = PX * .022;
    if (E.mouth === 'oh' && op < .12) { g.fillStyle = '#3c100c'; g.beginPath(); g.ellipse(mx, my, PX * .03, PX * .035, 0, 0, Math.PI * 2); g.fill(); }
    else if (op > .12 || E.mouth === 'cri') {
      const oh = E.mouth === 'cri' ? PX * .11 : PX * (.03 + op * .05), ow = E.mouth === 'cri' ? PX * .085 : PX * .065;
      g.fillStyle = '#3c100c'; g.beginPath(); g.ellipse(mx, my + oh * .3, ow, oh, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d0706a'; g.beginPath(); g.ellipse(mx, my + oh * .85, ow * .65, oh * .32, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.beginPath(); const w = PX * .07;
      if (E.mouth === 'coin') { g.moveTo(mx - w, my + PX * .01); g.quadraticCurveTo(mx + w * .2, my + PX * .02, mx + w * 1.1, my - PX * .03); }
      else if (E.mouth === 'down') { g.moveTo(mx - w, my + PX * .02); g.quadraticCurveTo(mx, my - PX * .02, mx + w, my + PX * .02); }
      else if (E.mouth === 'smile') { g.moveTo(mx - w, my - PX * .01); g.quadraticCurveTo(mx, my + PX * .05, mx + w, my - PX * .01); }
      else { g.moveTo(mx - w * .8, my); g.quadraticCurveTo(mx, my + PX * .008, mx + w * .8, my - PX * .004); }
      g.stroke();
    }
    if (st.sueur) { g.fillStyle = 'rgba(190,225,255,.95)'; g.beginPath(); g.ellipse(X(.62), Y(.2), PX * .03, PX * .055, 0, 0, Math.PI * 2); g.fill(); }
    tx.needsUpdate = true;
  }
  return { group: G, draw(st, t = 0) { draw(st); pickG.rotation.z = Math.sin(t * 2.1) * .12 + (st.parle ? Math.sin(t * 13) * .1 * st.parle : 0); pickG.visible = st.curedent !== false; }, top, tex: tx };
}
export async function zeyroGLB(world, url, o = {}) {
  const g = await loadGLB(url); let src = null; g.scene.traverse(m => { if (m.isMesh && !src) src = m; });
  const geo = src.geometry.clone();
  if (o.normaliser) { geo.computeBoundingBox(); const bb = geo.boundingBox, h = bb.max.y - bb.min.y; geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2); geo.scale(1 / h, 1 / h, 1 / h); }
  if (o.lisser) o.lisser(geo);                                                 // subdivision / lissage (zk3d_lisse.js) avant tout calcul
  const pos = geo.attributes.position, n = pos.count, R = Object.assign({ sacZ: -.11 }, ZR, o.reperes || {});
  if (o.deformer) o.deformer(geo, R);                                          // proportions (allonger les jambes, affiner…) avant de poser les os
  // os
  const B = {}, mk = (name, parent, x, y, z = 0) => { const b = new THREE.Bone(); b.name = name; B[name] = b; b.userData.abs = [x, y, z]; if (parent) { const p = B[parent].userData.abs; b.position.set(x - p[0], y - p[1], z - p[2]); B[parent].add(b); } else b.position.set(x, y, z); return b; };
  mk('hips', null, 0, R.hips); mk('spine', 'hips', 0, R.spine); mk('chest', 'spine', 0, R.chest); mk('head', 'chest', 0, R.neck); mk('oldHead', 'head', 0, R.neck);
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) {
    mk('thigh' + k, 'hips', s * R.legX, R.crotch); mk('shin' + k, 'thigh' + k, s * R.legX, R.knee); mk('foot' + k, 'shin' + k, s * R.legX, R.ankle);
    if (R.tpose) { mk('arm' + k, 'chest', s * R.shoulderX, R.armY); mk('fore' + k, 'arm' + k, s * R.elbowX, R.armY); mk('hand' + k, 'fore' + k, s * R.wristX, R.armY); }
    else { mk('arm' + k, 'chest', s * R.shoulderX, R.shoulderY); mk('fore' + k, 'arm' + k, s * (R.shoulderX + .006), R.elbowY); mk('hand' + k, 'fore' + k, s * (R.shoulderX + .008), R.wristY); }
  }
  const order = Object.keys(B), idx = Object.fromEntries(order.map((k, i) => [k, i]));
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ax = Math.abs(x), k = x < 0 ? 'L' : 'R';
    const W = {};
    const add = (b, w) => { if (w > 1e-3) W[b] = (W[b] || 0) + w; };
    const hd = sstep(R.neck - .015, R.neck + .015, y);                                   // tête
    // bras : |x| au-delà du flanc, entre poignet-bas et épaule ; pas le sac à dos (z très négatif)
    let arm = 0;
    if (R.tpose) { arm = Math.abs(y - R.armY) < (ax > R.shoulderX + .08 ? R.armBand * 2 : R.armBand) ? sstep(R.shoulderX - .025, R.shoulderX + .01, ax) : 0; }
    else {
    if (y < R.shoulderY + .05 && y > (R.armMinY ?? R.hips - .02) && z > R.sacZ) arm = sstep(R.armX - .006, R.armX + .008, ax) * (1 - sstep(R.shoulderY - .03, R.shoulderY + .04, y) * sstep(R.armX + .02, R.armX + .04, ax) * 0) ;
    if (y > R.shoulderY - .02) arm *= sstep(R.armX + .01, R.armX + .045, ax);         // épaule : seulement le bout
    }
    const leg = y < R.hips ? sstep(R.hips, R.crotch - .02, y) : 0;
    const legPart = Math.max(0, 1 - hd - arm);
    add(o.tete3d === false ? 'head' : 'oldHead', hd);
    if (arm > 0) { const fo = R.tpose ? sstep(R.elbowX - .02, R.elbowX + .02, ax) : sstep(R.elbowY + .02, R.elbowY - .02, y), ha = R.tpose ? sstep(R.wristX - .01, R.wristX + .015, ax) : sstep(R.wristY + .01, R.wristY - .015, y); add('arm' + k, arm * (1 - fo)); add('fore' + k, arm * fo * (1 - ha)); add('hand' + k, arm * fo * ha); }
    const body = Math.max(0, 1 - hd - arm);
    if (body > 0) {
      if (leg > 0) { const sh = sstep(R.knee + .03, R.knee - .03, y), ft = sstep(R.ankle + .01, R.ankle - .01, y); add('thigh' + k, body * leg * (1 - sh)); add('shin' + k, body * leg * sh * (1 - ft)); add('foot' + k, body * leg * sh * ft); }
      const tr = body * (1 - leg), ch = sstep(R.spine, R.chest - .02, y), sp = sstep(R.hips, R.spine, y);
      add('chest', tr * ch); add('spine', tr * (1 - ch) * sp); add('hips', tr * (1 - ch) * (1 - sp));
    }
    const top = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = top.reduce((a, b) => a + b[1], 0) || 1;
    top.forEach(([b, w], j) => { si[i * 4 + j] = idx[b]; sw[i * 4 + j] = w / tot; });
    if (!top.length) { si[i * 4] = idx.chest; sw[i * 4] = 1; }
  }
  // recolore les cheveux (la texture Meshy laisse des plaques claires sur le crâne)
  if (o.cheveux !== false) {
    const col = new Float32Array(n * 3).fill(1), hc = o.cheveuxCouleur || [.1, .09, .09];
    for (let i = 0; i < n; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (y < .33) continue;
      const oreille = Math.abs(x) > .062 && y < .425 && y > .345 && z > -.005 && z < .1;
      let h = Math.max(sstep(.432, .448, y), sstep(.07, .05, z) * sstep(.335, .35, y), sstep(.095, .08, z) * sstep(.405, .42, y));
      if (oreille) h = 0;
      if (h > 0) for (let c = 0; c < 3; c++) col[i * 3 + c] = lerp(1, hc[c], h);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const mat = src.material.clone(); mat.vertexColors = o.cheveux !== false; if (o.teinte) mat.color.set(o.teinte); mat.metalness = 0; mat.metalnessMap = null; mat.roughness = .75; mat.side = THREE.FrontSide;
  let matF = mat;
  if (o.toon) { // rendu « animé » : ombrage en paliers, couleurs plus franches
    const n = o.toonPaliers ?? 4, d = new Uint8Array(n); for (let i = 0; i < n; i++) d[i] = Math.round(60 + 195 * i / (n - 1));
    const gm = new THREE.DataTexture(d, n, 1, THREE.RedFormat); gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true;
    matF = new THREE.MeshToonMaterial({ map: mat.map, color: o.teinte || '#ffffff', gradientMap: gm, vertexColors: mat.vertexColors });
    if (o.toonContour !== false) { const ol = new THREE.MeshBasicMaterial({ color: o.contour || '#0b0710', side: THREE.BackSide });
      ol.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(objectNormal) * ' + (o.epaisseur ?? .004).toFixed(4) + ';'); };
      o._contour = ol; }
  }
  const mesh = new THREE.SkinnedMesh(geo, matF); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const sk = new THREE.Skeleton(order.map(k => B[k])); mesh.add(B.hips); mesh.bind(sk);
  if (o._contour) { const om = new THREE.SkinnedMesh(geo, o._contour); om.frustumCulled = false; om.bind(sk); mesh.add(om); }
  let face = null, head3d = null;
  if (o.tete3d !== false) { head3d = chibiHead(Object.assign({ r: .15 }, o.teteOpts || {})); head3d.group.position.set(0, 0, .035); head3d.group.scale.set(1 / 1.1, 1 / .82, 1 / 1.1); B.head.add(head3d.group); face = head3d; }
  // proportions chibi : grosse tête, jambes plus courtes
  const headS = o.tete3d === false ? (o.tete ?? 1.32) : 1, legS = o.jambes ?? .56;
  const H = o.hauteur ?? 1.6, root = new THREE.Group(), inner = new THREE.Group(); root.add(inner); inner.add(mesh);
  const legLen = (R.crotch - (-.5)), footLift = legLen * (1 - legS);
  const totalH = o.tete3d === false ? 1 - footLift + (headS - 1) * (.5 - R.neck) : (R.spine + .5 - footLift + (R.neck - R.spine) * .82 + (head3d ? head3d.top : 0)); const S = H / totalH;
  inner.scale.setScalar(S); inner.position.y = (.5 - footLift) * S - (.5 - R.crotch - legLen) * 0;   // pieds au sol
  inner.position.y = (-(-.5) - footLift) * S;
  world.scene.add(root);
  const rest = {}; for (const k of order) rest[k] = B[k].quaternion.clone();
  const e = new THREE.Euler();
  const rot = (b, x = 0, y = 0, z = 0) => { e.set(x, y, z); B[b].quaternion.copy(rest[b]).multiply(new THREE.Quaternion().setFromEuler(e)); };
  return {
    root, mesh, bones: B,
    place(x, z, ry = 0) { root.position.set(x, 0, z); root.rotation.y = ry; },
    update(t, st = {}) {
      for (const k of order) B[k].quaternion.copy(rest[k]);
      B.head.scale.setScalar(headS); if (B.oldHead) B.oldHead.scale.setScalar(o.tete3d === false ? 1 : .001); if (o.tete3d !== false) { B.spine.scale.set(1.1, .82, 1.1); for (const k of ['L', 'R']) { B['arm' + k].scale.set(1.18, 1, 1.18); B['hand' + k].scale.setScalar(1.35); B['shin' + k].scale.set(1.1, 1, 1.1); } } { const tw = o.tete3d === false ? 1 : 1.2; B.thighL.scale.set(tw, legS, tw); B.thighR.scale.set(tw, legS, tw); }
      B.hips.position.y = R.hips;
      const mode = st.pose || 'idle';
      if (mode === 'course' || mode === 'marche') {
        const run = mode === 'course', f = run ? 9.5 : 5.8, a = run ? .9 : .42, ph = t * f;
        for (const [s, k] of [[0, 'L'], [1, 'R']]) { const p = ph + s * Math.PI; rot('thigh' + k, -Math.sin(p) * a); rot('shin' + k, Math.max(0, Math.cos(p)) * (run ? 1.5 : .6)); rot('arm' + k, Math.sin(p) * a * .9, 0, (k === 'L' ? -1 : 1) * .08); rot('fore' + k, run ? -1.3 : -.3); }
        B.hips.position.y = R.hips + Math.abs(Math.sin(ph)) * (run ? .025 : .008);
        rot('spine', run ? .18 : .03, Math.sin(ph) * .07); rot('head', run ? -.12 : 0);
      } else if (mode === 'frime') {           // démarche de caïd : lent, épaules qui roulent, mains dans les poches, buste en arrière
        const ph = t * 4.2;
        for (const [s, k] of [[0, 'L'], [1, 'R']]) { const p = ph + s * Math.PI; rot('thigh' + k, -Math.sin(p) * .36, 0, (k === 'L' ? -1 : 1) * .05); rot('shin' + k, Math.max(0, Math.cos(p)) * .55); rot('foot' + k, 0, (k === 'L' ? -1 : 1) * .2); }
        B.hips.position.y = R.hips + Math.abs(Math.sin(ph)) * .012;
        rot('spine', -.06, Math.sin(ph) * .12, Math.sin(ph) * .05); rot('chest', -.04, Math.sin(ph) * .1, -Math.sin(ph) * .06);
        rot('armL', .3, 0, -.22); rot('armR', .3, 0, .22); rot('foreL', -1.05, .4); rot('foreR', -1.05, -.4);
      } else if (mode === 'garde' || mode === 'coup' || mode === 'crochet' || mode === 'pied' || mode === 'uppercut') {
        // garde de combat décontractée (main gauche basse, droite près du menton) + attaques ; st.k = avancement 0..1 de l'attaque
        const k = clamp(st.k ?? 0), hit = Math.sin(Math.min(1, k * 1.6) * Math.PI) , bob = Math.sin(t * 5) * .5 + .5;
        B.hips.position.y = R.hips - .012 - bob * .006;
        rot('thighL', -.28, 0, -.08); rot('shinL', .3); rot('thighR', .2, 0, .08); rot('shinR', .3); rot('footL', .05, .3); rot('footR', -.1, -.3);
        rot('spine', .08, -.35, 0); rot('chest', .04, -.1, 0);
        rot('armL', -.9, 0, -.25); rot('foreL', -1.6, .3); rot('armR', -.5, 0, .35); rot('foreR', -2.1, -.5);
        if (mode === 'coup') { rot('spine', .1, -.35 + hit * .75, 0); rot('armR', -1.45 * hit - .5 * (1 - hit), 0, .35 - hit * .3); rot('foreR', -2.1 * (1 - hit) - .05 * hit, -.5 * (1 - hit)); rot('thighR', .2 + hit * .15); }
        if (mode === 'crochet') { rot('spine', .1, -.35 + hit * 1.0, 0); rot('armR', -.5 - hit * .9, 0, .35 + hit * 1.0); rot('foreR', -2.1 + hit * .6, -.5 - hit * 1.0); }
        if (mode === 'uppercut') { rot('spine', .1 - hit * .25, -.35 + hit * .6, 0); rot('armR', -.5 - hit * 2.2, 0, .3); rot('foreR', -2.1 + hit * .9, -.3); B.hips.position.y += hit * .04; rot('shinL', .3 - hit * .3); rot('shinR', .3 - hit * .3); }
        if (mode === 'pied') { rot('spine', .05 - hit * .35, -.2, 0); rot('thighR', .2 - hit * 1.9, 0, .08); rot('shinR', .3 + (1 - hit) * .9 - hit * .2); rot('footR', hit * .5); rot('armL', -.6, 0, -.5 - hit * .3); rot('armR', -.2 + hit * .3, 0, .6); }
      } else if (mode === 'craque') {          // se craque la nuque / les doigts avant le combat
        rot('chest', .05); rot('spine', -.05); rot('armL', -.95, 0, -.1); rot('armR', -.95, 0, .1); rot('foreL', -1.5, .9); rot('foreR', -1.5, -.9);
        rot('handL', 0, 0, .4); rot('handR', 0, 0, -.4);
      } else {
        const br = Math.sin(t * 1.6);
        rot('chest', br * .012 + .05); rot('spine', .04, 0, -.03); rot('armL', .03, 0, -.03 - br * .01); rot('armR', .03, 0, .03 + br * .01); rot('foreL', -.12); rot('foreR', -.12);
        if (st.poches) { rot('armL', .25, 0, -.2); rot('armR', .25, 0, .2); rot('foreL', -1.1, .4); rot('foreR', -1.1, -.4); }
        if (st.apose) { rot('armL', 0, 0, -.5); rot('armR', 0, 0, .5); rot('foreL', -.05); rot('foreR', -.05); }
        if (st.peur) { rot('armL', -.6, 0, -.5); rot('armR', -.6, 0, .5); rot('foreL', -1.8); rot('foreR', -1.8); }
      }
      rot('head', (st.tilt ?? .0) + (mode === 'course' ? -.12 : mode === 'frime' ? .08 : 0) + (st.fixe ? 0 : Math.sin(t * .7) * .015), (st.turn || 0) + (mode === 'garde' || mode === 'coup' || mode === 'crochet' || mode === 'uppercut' || mode === 'pied' ? .3 : 0) + (st.fixe ? 0 : Math.sin(t * .45) * .03), (st.roll ?? .09) + (mode === 'craque' ? Math.sin(t * 3) * .35 : 0));
      if (st.parle) B.head.rotation.x += Math.sin(t * 17) * .02 * st.parle;
      if (face) face.draw({ expr: st.expr || 'blase', parle: st.parle ? clamp(st.parle * (.5 + .5 * Math.abs(Math.sin(t * 15)))) : 0, curedent: st.curedent, look: st.look || [.2, .3], blink: (t % 4.6) < .16, sueur: false }, t);
    },
  };
}
