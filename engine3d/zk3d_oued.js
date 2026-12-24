// =====================================================================
//  ZK3D — L'OUED AU COUCHER DU SOLEIL : rivière à vrais reflets (miroir ondulé, scintillement, écume), berges de sable,
//  palmiers et roseaux qui bougent au vent, rochers, kasbah éclairée sur sa butte, brume, lucioles.
//  oued(world, o) -> { solY(x,z), eauY, riv(z), ronds:[{x,z,t0,f}], lanternes, visible(b) }
// =====================================================================
import { THREE, rnd, seed, clamp, lerp, loadGLB } from './zk3d.js';
import { crepCiel, crepSoleil } from './zk3d_foret.js';
import { kit, poser } from './zk3d_props.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const n2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(n2(xi, yi), n2(xi + 1, yi), u), lerp(n2(xi, yi + 1), n2(xi + 1, yi + 1), u), v); }
const fbm = (x, y) => vn(x, y) * .55 + vn(x * 2.1 + 5, y * 2.1) * .3 + vn(x * 4.3, y * 4.3 + 9) * .15;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const doux = () => tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });

export const uVent = { value: 0 };
// balancement au vent (en coordonnées monde : plus c'est haut au-dessus du sol, plus ça bouge)
function auVent(m0, amp, o = {}) {
  const m = m0.clone(); if (o.teinte) m.color.multiply(new THREE.Color(o.teinte)); if (m.map) { m.alphaTest = .4; m.transparent = false; } m.side = THREE.DoubleSide; m.metalness = 0; m.roughness = Math.max(.8, m.roughness ?? 1);
  m.onBeforeCompile = sh => { sh.uniforms.uVent = uVent;
    sh.vertexShader = 'uniform float uVent;\n' + sh.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelMatrix * mvPosition; float hv = max(0., mvPosition.y); float ph = mvPosition.x * .35 + mvPosition.z * .27;
      float s1 = sin(uVent * 1.35 + ph) + .5 * sin(uVent * 2.9 + ph * 2.3); hv = ${o.haut ? 'pow(hv / ' + o.haut.toFixed(1) + ', 2.)' : 'hv'};
      mvPosition.x += s1 * hv * ${amp.toFixed(3)}; mvPosition.z += cos(uVent * 1.1 + ph * 1.4) * hv * ${(amp * .6).toFixed(3)}; mvPosition.y += sin(uVent * 3.4 + ph * 5.) * hv * ${(amp * .35).toFixed(3)};
      mvPosition = viewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`); };
  m.customProgramCacheKey = () => 'vent' + amp + (o.haut || 0); return m;
}

const EAU = {
  name: 'EauOued',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uSoleil: { value: new THREE.Vector3(-.15, .06, -1).normalize() }, uRonds: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)) } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vP; attribute float rive; varying float vR;
    void main() { vUv = textureMatrix * vec4(position, 1.); vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vR = rive; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; uniform float uT; uniform vec3 uSoleil; uniform vec4 uRonds[6]; varying vec4 vUv; varying vec3 vP; varying float vR;
    float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
    float houle(vec2 p) { float a = 0.; a += ns(p * vec2(1.5, 2.8) + vec2(0., uT * .75)) * .55; a += ns(p * vec2(3.7, 6.5) + vec2(uT * .35, uT * 1.2)) * .28; a += ns(p * vec2(8., 14.) - vec2(uT * .5, -uT * 1.6)) * .13;
      for (int i = 0; i < 6; i++) { float dt = uT - uRonds[i].z; if (dt > 0. && dt < 3.5) { float d = distance(p, uRonds[i].xy); a += sin(d * 17. - dt * 11.) * exp(-abs(d - dt * .62) * 5.) * exp(-dt * 1.1) * uRonds[i].w; } } return a; }
    void main() {
      vec2 p = vP.xz; float e = .035, h0 = houle(p); vec2 gr = vec2(houle(p + vec2(e, 0.)) - h0, houle(p + vec2(0., e)) - h0) / e;
      float dist = distance(cameraPosition, vP); float att = 1. / (1. + dist * .05); vec3 N = normalize(vec3(-gr.x * .16 * att, 1., -gr.y * .16 * att)), Vv = normalize(cameraPosition - vP);
      vec4 u = vUv; u.xy += gr * vec2(.012, .03) * u.w * att; vec3 refl = texture2DProj(tDiffuse, u).rgb;
      float fr = .1 + .9 * pow(1. - max(dot(N, Vv), 0.), 3.); vec3 fond = mix(vec3(.018, .05, .07), vec3(.11, .075, .055), smoothstep(.55, 1., vR));
      vec3 c = mix(fond, refl * vec3(.93, .92, 1.), clamp(fr, 0., 1.));
      vec3 H = normalize(uSoleil + Vv); float sp = pow(max(dot(normalize(vec3(-gr.x * .3, 1., -gr.y * .3)), H), 0.), 420.); c += vec3(1., .62, .3) * sp * 2.6;
      float ec = smoothstep(.80, .97, vR + (ns(p * 5. + uT * .4) - .5) * .14 + sin(uT * 1.3 + p.y * 1.5) * .015) * smoothstep(.45, .75, ns(p * vec2(11., 9.) + vec2(uT * .5, 0.))); c = mix(c, vec3(.95, .74, .66), ec * .5);
      float br = 1. - exp(-pow(dist * .022, 2.)); c = mix(c, vec3(.43, .2, .22), br * .55); gl_FragColor = vec4(c, 1.);
    }` };

export async function oued(world, o = {}) {
  seed(6006); const S0 = world.scene, S = new THREE.Group(), R = world.renderer; S0.add(S);
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = o.exposition ?? .82; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  world.fin.uniforms.grain.value = .01; world.fin.uniforms.vign.value = .38;
  const fond = new THREE.Color('#2a1838'), brume = new THREE.FogExp2('#8a4a56', .017); S0.background = fond; S0.fog = brume;
  const pm = new THREE.PMREMGenerator(R), room = new RoomEnvironment(); S0.environment = pm.fromScene(room, .04).texture; S0.environmentIntensity = .1; pm.dispose();
  const D = '/modeles/decor/';
  S.add(new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(2048, 1024, crepCiel) }))); crepSoleil(S);

  // ---- lumières : soleil rasant (contre-jour), ciel violet, rebond chaud
  S.add(new THREE.HemisphereLight('#9a78c8', '#7a4a3a', 1.35));
  const sol1 = new THREE.DirectionalLight('#ff9a52', 3.4); sol1.position.set(-9, 6.5, -26); sol1.castShadow = true; sol1.shadow.mapSize.set(2048, 2048); Object.assign(sol1.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 }); sol1.shadow.bias = -.0006; sol1.shadow.normalBias = .03; S.add(sol1, sol1.target);
  const face = new THREE.DirectionalLight('#ffb890', .75); face.position.set(6, 7, 12); S.add(face);

  // ---- terrain : la rivière serpente vers le soleil
  const eauY = -.16, riv = z => -3.6 + Math.sin(z * .055) * 2.2 - Math.max(0, -z - 10) * .06, larg = z => 2.7 + Math.sin(z * .13 + 1) * .45 + Math.max(0, -z - 15) * .035;
  const solY = (x, z) => { const d = Math.abs(x - riv(z)), L = larg(z), lit = 1 - sm(L - .9, L + .55, d), loin = sm(L + 2, L + 16, d); return lerp((fbm(x * .3 + 3, z * .3) - .5) * .22 + loin * (fbm(x * .07, z * .07 + 4) * 3.4 + .4), -.75, lit); };
  const g = new THREE.PlaneGeometry(130, 150, 260, 300); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), sable = new THREE.Color('#d79a68'), ocre = new THREE.Color('#a8603f'), mouille = new THREE.Color('#5a3529'), herbe = new THREE.Color('#6d7440');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * (Math.abs(p.getX(i)) < 65 ? .35 + .65 * Math.abs(p.getX(i)) / 65 : 1), z = p.getZ(i) - 50, y = solY(x, z); p.setXYZ(i, x, y, z); const d = Math.abs(x - riv(z)) - larg(z), f = fbm(x * .8, z * .8);
    c.copy(sable).lerp(ocre, clamp((f - .3) * 1.5)); c.lerp(herbe, sm(.1, .5, d) * (1 - sm(1.1, 2.6, d + f * 1.6)) * .75); c.lerp(mouille, 1 - sm(-.25, .35, d + (f - .5) * .3)); c.multiplyScalar(.9 + n2(i, 3) * .16); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const terre = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); terre.receiveShadow = true; S.add(terre);

  // ---- eau : ruban qui suit la rivière (attribut « rive » 0 au centre → 1 au bord), miroir réel
  const NZ = 220, NX = 12, wp = [], wr = [], wi = [];
  for (let j = 0; j <= NZ; j++) { const z = 24 - j / NZ * 140; for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1; wp.push(riv(z) + u * (larg(z) + .5), -z, 0); wr.push(Math.abs(u)); if (i < NX && j < NZ) { const a = j * (NX + 1) + i; wi.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); } } }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('rive', new THREE.Float32BufferAttribute(wr, 1)); wg.setIndex(wi); wg.computeVertexNormals();
  const eau = new Reflector(wg, { textureWidth: 540, textureHeight: 960, clipBias: .003, shader: EAU, multisample: 0 }); eau.rotation.x = -Math.PI / 2; eau.position.y = eauY; eau.frustumCulled = false; S.add(eau);

  // ---- végétation et rochers (vrais modèles)
  const [haut, style, ros, roc, kas] = await Promise.all([kit(D + 'palmier_haut.glb', { matos: m => auVent(m, .32, { haut: 8, teinte: '#b9c49a' }) }), kit(D + 'palmiers.glb', { separer: true, matos: m => auVent(m, .2, { haut: 5, teinte: '#c9c39a' }) }),
    kit(D + 'roseaux.glb', { separer: true, matos: m => auVent(m, .075, { teinte: '#b8b070' }) }), kit(D + 'rochers_desert.glb', { largeur: true, matos: m => { const n = m.clone(); n.metalness = 0; n.roughness = .92; n.color.set('#d8a588'); return n; } }),
    kit(D + 'kasbah.glb', { largeur: true, matos: m => { const n = m.clone(); n.metalness = 0; n.roughness = .95; n.color.set('#e8a27a'); return n; } })]);
  const P = [[2.9, -7.5, 6.6, 1], [4.6, -10.5, 8, 2], [-9.2, -9, 7.4, 3], [-10.6, -5.5, 8.4, .4], [-11.5, -13, 7, 5], [6.4, -3.8, 7.6, 2.2], [5.6, 4.6, 7.2, .8], [-9.4, 3.6, 7.8, 4]];
  for (let i = 0; i < 16; i++) { const z = 9 + rnd() * 14, x = (i % 2 ? 1 : -1) * (3.5 + rnd() * 16); P.push([x, z, 6 + rnd() * 3, rnd() * 6]); }
  for (let i = 0; i < 44; i++) { const z = -14 - rnd() * 62, s = rnd() < .5 ? -1 : 1, x = riv(z) + s * (larg(z) + 2.2 + rnd() * rnd() * 22); P.push([x, z, 6 + rnd() * 4, rnd() * 6.28]); }
  poser(S, haut[0], P.map(([x, z, s, r]) => [x, solY(x, z) - .08, z, s, r]));
  const PS = style.map(() => []); [[3.7, -5.4, 2.4], [-8.2, -2.2, 3], [5.2, .6, 2.6], [-8.8, -11, 3.2], [7.6, -8, 3.2]].forEach(([x, z, s], i) => PS[i % style.length].push([x, solY(x, z) - .05, z, s, i * 1.9])); style.forEach((k, i) => PS[i].length && poser(S, k, PS[i]));
  const RO = ros.map(() => []); for (let i = 0; i < 300; i++) { const z = 9 - rnd() * 46, s = rnd() < .62 ? -1 : 1, tf = vn(z * .55 + s * 9, 2); if (tf < .46) continue; const x = riv(z) + s * (larg(z) + .02 + rnd() * .5); if (s > 0 && z > -3.4 && z < 3.2) continue; RO[i % ros.length].push([x, solY(x, z) - .05, z, .9 + rnd() * .9, rnd() * 6.28]); } ros.forEach((k, i) => RO[i].length && poser(S, k, RO[i], { ombre: false }));
  const RC = [[1.9, -4.6, 1.3], [-7.9, -4.4, 2], [3.4, 2.6, 1.1], [-7.2, 1.4, 1.5], [6.8, -13, 3.6], [-13, -18, 5], [2.4, -14, 1.6], [-6.4, -11.4, 1.2]]; for (let i = 0; i < 26; i++) { const z = 8 - rnd() * 40, s = rnd() < .5 ? -1 : 1, x = riv(z) + s * (larg(z) + .1 + rnd() * 6); if (Math.abs(x) < 1.6 && z > -4) continue; RC.push([x, z, .2 + rnd() * .5]); }
  poser(S, roc[0], RC.map(([x, z, s], i) => [x, solY(x, z) - s * .06, z, s, i * 2.1]));
  // touffes d'herbe
  { const h = new THREE.ConeGeometry(.018, 1, 3); h.translate(0, .5, 0); const L = []; for (let i = 0; i < 2600; i++) { const z = 7 - rnd() * 34, s = rnd() < .5 ? -1 : 1, d = .15 + rnd() * rnd() * 3, x = riv(z) + s * (larg(z) + d); if (vn(x * 1.7, z * 1.7) < .5) continue; L.push([x, solY(x, z) - .02, z, .16 + rnd() * .24]); }
    const im = new THREE.InstancedMesh(h, auVent(new THREE.MeshStandardMaterial({ color: '#8a8748' }), .22), L.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); L.forEach(([x, y, z, s], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set((rnd() - .5) * .8, rnd() * 6, (rnd() - .5) * .8)), new THREE.Vector3(1, s, 1)))); im.receiveShadow = true; S.add(im); }

  // ---- kasbah sur sa butte + fenêtres allumées ; montagnes de l'Atlas
  const KX = 7, KZ = -58; const butte = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16), new THREE.MeshStandardMaterial({ color: '#8a4d3c', roughness: 1 })); butte.scale.set(24, 5.2, 13); butte.position.set(KX, -.4, KZ); S.add(butte);
  poser(S, kas[0], [[KX, 4.0, KZ + 1, 24, .35], [KX - 13, 2.2, KZ + 4, 11, 2], [KX + 15, 2.0, KZ + 3, 12, 4]], { ombre: false });
  const hal = doux(); for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: hal, color: '#ffb04a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(KX - 12 + rnd() * 24, 5.2 + rnd() * 4.5, KZ + 9.5); s.scale.setScalar(.45 + rnd() * .5); s.userData.ph = rnd() * 9; S.add(s); s.onBeforeRender = () => {}; }
  for (const [z, h, coul, k] of [[-190, 30, '#8a3f5e', 1], [-150, 17, '#6d3150', 7]]) { const sh = new THREE.Shape(); sh.moveTo(-190, -10); for (let x = -190; x <= 190; x += 3) { const creux = 1 - .75 * Math.exp(-Math.pow((x + 27) / 34, 2)); sh.lineTo(x, 2 + (fbm(x * .022 + k, k) * 1.25 - .15 + (vn(x * .16, k) - .5) * .16) * h * creux); } sh.lineTo(190, -10); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: coul, fog: false })); m.position.z = z; S.add(m); }

  // ---- brume sur l'eau + lucioles + oiseaux
  const nap = []; for (let i = 0; i < 34; i++) { const z = 6 - rnd() * 50, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: hal, color: '#ffc0a0', transparent: true, opacity: .07, depthWrite: false })); s.position.set(riv(z) + (rnd() - .5) * 5, eauY + .35 + rnd() * .3, z); s.scale.set(4 + rnd() * 4, .9 + rnd() * .5, 1); s.userData = { x: s.position.x, ph: rnd() * 9 }; nap.push(s); S.add(s); }
  const luc = []; for (let i = 0; i < 46; i++) { const z = 4 - rnd() * 20, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: hal, color: '#ffe08a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.userData = { x: riv(z) + (rnd() - .5) * 13, y: .3 + rnd() * 1.7, z, ph: rnd() * 50 }; s.scale.setScalar(.05 + rnd() * .05); luc.push(s); S.add(s); }
  // ---- lanternes en laiton posées le long de la berge
  const lan = await kit(D + 'lanterne.glb'), LP = [[1.15, -2.3, .5], [2.5, -9.6, .6], [.9, -13.2, .6]]; poser(S, lan[0], LP.map(([x, z, s]) => [x, solY(x, z), z, s, .4]), { ombre: false });
  const lanternes = LP.map(([x, z], i) => { const l = new THREE.PointLight('#ff9a3c', 3, 6, 1.8); l.position.set(x, solY(x, z) + .28, z); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: hal, color: '#ff9a3c', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .6 })); h.position.copy(l.position); h.scale.setScalar(1.1); S.add(l, h); return l; });

  const ronds = [];
  const maj = t => { uVent.value = t; const U = eau.material.uniforms; U.uT.value = t; const act = ronds.filter(r => t >= r.t0 && t < r.t0 + 3.5).slice(-6); U.uRonds.value.forEach((v, i) => act[i] ? v.set(act[i].x, act[i].z, act[i].t0, act[i].f ?? .5) : v.set(0, 0, -99, 0));
    nap.forEach(s => { s.position.x = s.userData.x + Math.sin(t * .25 + s.userData.ph) * .9; s.material.opacity = .05 + .035 * Math.sin(t * .5 + s.userData.ph); });
    luc.forEach(s => { const u = s.userData; s.position.set(u.x + Math.sin(t * .7 + u.ph) * .5, u.y + Math.sin(t * 1.1 + u.ph * 2) * .25, u.z + Math.cos(t * .6 + u.ph) * .5); s.material.opacity = Math.max(0, Math.sin(t * 2.2 + u.ph)) * .9; });
    lanternes.forEach((l, i) => l.intensity = 3 + Math.sin(t * 13 + i * 3) * .35 + Math.sin(t * 7.3 + i) * .3); };
  return { groupe: S, solY, eauY, riv, larg, ronds, maj, lanternes, fond, brume, eau, visible(b) { S.visible = b; if (b) { S0.background = fond; S0.fog = brume; } } };
}
