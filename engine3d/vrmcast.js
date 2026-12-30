// Personnages anime à partir du modèle VRM d'exemple (assets3d/vrm/sample.vrm, licence VRM 1.0 pixiv).
// Chaque perso = le même modèle, recoloré + accessoires 3D attachés aux os + poses/expressions.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

const loader = new GLTFLoader(); loader.register(p => new VRMLoaderPlugin(p));
const toonGrad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const tm = (col, o = {}) => new THREE.MeshToonMaterial({ color: col, gradientMap: toonGrad, ...o });
const outlineMat = new THREE.MeshBasicMaterial({ color: '#111', side: THREE.BackSide });
// mesh + contour (coque inversée)
export function ol(geo, mat, w = 1.06) { const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m); const o = new THREE.Mesh(geo, outlineMat); o.scale.setScalar(w); g.add(o); g.mesh = m; return g; }

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t; }

// teinte d'une texture : on garde la luminance, on applique une couleur (pour éclaircir/assombrir librement)
function tintTex(src, col, { gain = 1.0, lift = 0 } = {}) {
  const img = src.image; const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  const k = new THREE.Color(col); const r = k.r * 255, g = k.g * 255, b = k.b * 255;
  let mx = 1; for (let i = 0; i < p.length; i += 4) { const l = .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]; if (p[i + 3] > 10 && l > mx) mx = l; }
  for (let i = 0; i < p.length; i += 4) { const l = Math.min(1, lift + gain * (.3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]) / mx); p[i] = r * l; p[i + 1] = g * l; p[i + 2] = b * l; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = src.flipY; t.wrapS = src.wrapS; t.wrapT = src.wrapT; return t;
}

function matsByName(vrm) { const m = {}; vrm.scene.traverse(o => { if (o.isMesh) for (const mat of [].concat(o.material)) { const k = mat.name.replace(/ \(Outline\)$/, ''); (m[k] = m[k] || []).push(mat); } }); return m; }
function setTex(mats, name, fn) { for (const mt of mats[name] || []) { if (mt.map) { mt.map = fn(mt.map); } if (mt.shadeMultiplyTexture) mt.shadeMultiplyTexture = mt.map; mt.needsUpdate = true; } }
function setShade(mats, name, col) { for (const mt of mats[name] || []) if (mt.shadeColorFactor) mt.shadeColorFactor.set(col); }
function noEmis(mats, name) { for (const mt of mats[name] || []) if (mt.emissive) mt.emissive.set('#000'); }
function hide(mats, name) { for (const mt of mats[name] || []) mt.visible = false; }

// ---------- iris de chèvre (pupille horizontale) ----------
const goatIris = () => canvasTex(512, 512, (x, w, h) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  for (const cx of [w * .252, w * .748]) {
    x.save(); x.translate(cx, h * .51); x.scale(1, 2.35);
    const g = x.createRadialGradient(0, 0, 3, 0, 0, w * .105); g.addColorStop(0, '#fff6b0'); g.addColorStop(.55, '#ffd21a'); g.addColorStop(1, '#a86a00');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, w * .105, 0, 7); x.fill(); x.restore();
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(cx, h * .51, w * .085, h * .028, 0, 0, 7); x.fill();
  }
});

// ---------- accessoires ----------
function bobHat(col) {
  const g = new THREE.Group(), m = tm(col);
  const crown = ol(new THREE.CylinderGeometry(.098, .112, .085, 28), m); crown.position.y = .045; g.add(crown);
  const top = ol(new THREE.SphereGeometry(.098, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); top.position.y = .087; top.scale.y = .35; g.add(top);
  const brim = ol(new THREE.CylinderGeometry(.12, .165, .035, 32, 1, true), tm(col, { side: THREE.DoubleSide }), 1.03); brim.position.y = -.005; g.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.1125, .113, .018, 28), tm('#c9c2b4')); band.position.y = .012; g.add(band);
  return g;
}
function limbTube(r0, r1, len, mat) { const geo = new THREE.CylinderGeometry(r0, r1, len, 18); geo.translate(0, -len / 2, 0); return ol(geo, mat, 1.07); }

export async function vrmChar(world, kind, o = {}) {
  const gltf = await loader.loadAsync(o.url || '/assets3d/vrm/sample.vrm');
  const vrm = gltf.userData.vrm; VRMUtils.rotateVRM0(vrm);
  vrm.scene.traverse(x => { if (x.isMesh) { x.castShadow = true; x.frustumCulled = false; } });
  const root = new THREE.Group(); root.add(vrm.scene); world.scene.add(root);
  const mats = matsByName(vrm), N = n => vrm.humanoid.getNormalizedBoneNode(n), H = N;
  const att = (bone, obj, p = [0, 0, 0], r = [0, 0, 0]) => { obj.position.set(...p); obj.rotation.set(...r); H(bone).add(obj); return obj; };
  const extra = {};
  if (o.debug) for (const [k, v] of Object.entries(mats)) { const m = v[0]; console.log('DBG', k, v.length, m.type, Object.keys(m).filter(x => /Texture$|^map$/.test(x) && m[x]).join(','), m.matcapFactor && m.matcapFactor.getHexString(), m.emissive && m.emissive.getHexString()); }

  if (kind === 'yanis') {
    setTex(mats, 'Hair_00_HAIR', t => tintTex(t, '#2a2030', { gain: .9 })); setShade(mats, 'Hair_00_HAIR', '#120c18'); noEmis(mats, 'Hair_00_HAIR');
    hide(mats, 'HairBack_00_HAIR');
    // cheveux courts : on écrase les longues mèches (chaînes 05→12) au 2e os
    vrm.scene.traverse(n => { const m = /^J_Sec_Hair1_(\d+)$/.exec(n.name); if (m && +m[1] >= 5) { n.scale.setScalar(.55); if (n.children[0]) n.children[0].scale.setScalar(.3); } });
    vrm.springBoneManager?.setInitState?.();
    setTex(mats, 'Tops_01_CLOTH', t => tintTex(t, '#3448a8', { gain: 1.0, lift: .15 })); setShade(mats, 'Tops_01_CLOTH', '#141c55');
    setTex(mats, 'Bottoms_01_CLOTH', t => tintTex(t, '#22306e', { lift: .55, gain: .6 }));
    setTex(mats, 'EyeIris_00_EYE', t => tintTex(t, '#5a3a22', { gain: 1.1 }));
    const navy = tm('#22306e'), white = tm('#f2f2f2');
    // pantalon de survêt (cuisses + tibias) avec bandes blanches
    for (const s of ['left', 'right']) {
      const sg = s === 'left' ? 1 : -1;
      att(s + 'UpperLeg', limbTube(.082, .066, .43, navy), [0, .02, 0]);
      att(s + 'LowerLeg', limbTube(.064, .058, .38, navy), [0, .01, 0]);
      const st = new THREE.Mesh(new THREE.BoxGeometry(.012, .42, .02), white); st.position.set(sg * .078, -.2, 0); H(s + 'UpperLeg').add(st);
      const st2 = new THREE.Mesh(new THREE.BoxGeometry(.012, .36, .02), white); st2.position.set(sg * .062, -.18, 0); H(s + 'LowerLeg').add(st2);
      // manches longues
      att(s + 'LowerArm', limbTube(.036, .034, .17, navy), [0, 0, 0], [0, 0, sg * Math.PI / 2]);
      const as = new THREE.Mesh(new THREE.BoxGeometry(.19, .01, .01), white); as.position.set(sg * .1, .042, 0); H(s + 'LowerArm').add(as);
    }
    // bandes blanches sur la veste + col
    const ch = H('upperChest') || H('chest');
    const zip = new THREE.Mesh(new THREE.BoxGeometry(.008, .3, .006), tm('#c9c9c9')); zip.position.set(0, -.05, .125); ch.add(zip);
    // bob blanc
    extra.hat = att('head', bobHat('#eeeae2'), [0, .155, .005], [-.06, 0, 0]);
    // sacoche en bandoulière
    const strap = new THREE.Mesh(new THREE.BoxGeometry(.018, .5, .008), tm('#111')); strap.position.set(-.02, -.08, .128); strap.rotation.z = -.72; ch.add(strap);
    const sac = ol(new THREE.BoxGeometry(.15, .1, .045), tm('#141414')); sac.position.set(-.1, -.27, .12); ch.add(sac);
    const logo = new THREE.Mesh(new THREE.BoxGeometry(.05, .012, .003), tm('#ddd')); logo.position.set(-.1, -.25, .145); ch.add(logo);
    extra.sac = sac;
    // boucle d'oreille
    const ear = new THREE.Mesh(new THREE.TorusGeometry(.012, .003, 6, 16), new THREE.MeshStandardMaterial({ color: '#e8e8e8', metalness: 1, roughness: .2 })); ear.position.set(.071, .035, -.005); ear.rotation.y = Math.PI / 2; H('head').add(ear);
    // bulle de chewing-gum
    const bub = new THREE.Mesh(new THREE.SphereGeometry(.05, 20, 14), tm('#ff8fc8', { transparent: true, opacity: .92 })); bub.position.set(0, .03, .12); bub.visible = false; H('head').add(bub); extra.bubble = bub;
  }

  if (kind === 'aicha' || kind === 'aichaMonstre') {
    const monster = kind === 'aichaMonstre';
    setTex(mats, 'Hair_00_HAIR', t => tintTex(t, monster ? '#1a1418' : '#1c1218', { gain: .85 })); setShade(mats, 'Hair_00_HAIR', '#070407'); noEmis(mats, 'Hair_00_HAIR');
    setTex(mats, 'HairBack_00_HAIR', t => tintTex(t, '#1c1218', { gain: .85 }));
    setTex(mats, 'Tops_01_CLOTH', t => tintTex(t, '#f3eee2', { lift: .2 })); setShade(mats, 'Tops_01_CLOTH', '#a9a08e');
    hide(mats, 'Shoes_01_CLOTH');
    if (monster) {
      for (const n of ['Body_00_SKIN', 'Face_00_SKIN']) { setTex(mats, n, t => tintTex(t, '#a8b8a6', { gain: .95 })); setShade(mats, n, '#3c4a42'); }
      for (const mt of mats['EyeIris_00_EYE'] || []) { mt.map = goatIris(); if (mt.emissive) mt.emissive.set('#ffcc22'); if (mt.emissiveMap !== undefined) mt.emissiveMap = mt.map; mt.needsUpdate = true; }
      // cernes noires + veines sur le visage
      for (const mt of mats['Face_00_SKIN'] || []) { const src = mt.map; const im = src.image; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const W = c.width;
        for (const cx of [.335, .665]) { const g = x.createRadialGradient(cx * W, .545 * W, W * .01, cx * W, .545 * W, W * .11); g.addColorStop(0, 'rgba(10,0,10,.95)'); g.addColorStop(.6, 'rgba(20,5,20,.7)'); g.addColorStop(1, 'rgba(20,5,20,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(cx * W, .56 * W, W * .11, W * .085, 0, 0, 7); x.fill(); }
        let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        x.strokeStyle = 'rgba(40,10,40,.6)'; x.lineWidth = W * .004; for (let i = 0; i < 14; i++) { const sx = (i % 2 ? .3 : .7) * W + (rnd() - .5) * W * .1, sy = .62 * W; x.beginPath(); x.moveTo(sx, sy); let px = sx, py = sy; for (let k = 0; k < 5; k++) { px += (rnd() - .5) * W * .03; py += W * .022; x.lineTo(px, py); } x.stroke(); }
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = src.flipY; mt.map = t; if (mt.shadeMultiplyTexture) mt.shadeMultiplyTexture = t; mt.needsUpdate = true; }
    } else {
      setTex(mats, 'EyeIris_00_EYE', t => tintTex(t, '#d79a1c', { gain: 1.2 }));
      for (const mt of mats['FaceMouth_00_FACE'] || []) { mt.color && mt.color.set('#ffb3b8'); }
    }
    // longue chevelure noire (mèches qui tombent dans le dos)
    const hm = tm('#120a10');
    for (let i = 0; i < 9; i++) {
      const a = -1.1 + i * .275, len = .55 + (i % 3) * .06;
      const geo = new THREE.CylinderGeometry(.03, .006, len, 8); geo.translate(0, -len / 2, 0);
      const s = ol(geo, hm, 1.1); s.position.set(Math.sin(a) * .085, .05, -Math.cos(a) * .07 - .01); s.rotation.set(-.22, 0, -Math.sin(a) * .12); H('head').add(s);
    }
    // djellaba : robe longue évasée + manches + bordure dorée
    const dj = tm('#f3eee2'), gold = tm('#c9a227');
    const robe = new THREE.CylinderGeometry(.15, .3, .82, 32, 1, true); robe.translate(0, -.41, 0);
    extra.robe = att('hips', ol(robe, tm('#f3eee2', { side: THREE.DoubleSide }), 1.025), [0, .02, 0]);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(.3, .012, 6, 40), gold); hem.rotation.x = Math.PI / 2; hem.position.y = -.8; extra.robe.add(hem);
    const line = new THREE.Mesh(new THREE.BoxGeometry(.018, .8, .01), gold); line.position.set(0, -.4, .22); line.rotation.x = -.18; extra.robe.add(line);
    const ch = H('upperChest') || H('chest');
    const cl = new THREE.Mesh(new THREE.BoxGeometry(.016, .25, .01), gold); cl.position.set(0, -.02, .125); ch.add(cl);
    for (const s of ['left', 'right']) { const sg = s === 'left' ? 1 : -1; att(s + 'LowerArm', limbTube(.038, .062, .19, dj), [0, 0, 0], [0, 0, sg * Math.PI / 2]); }
    // sabots de chèvre à la place des chaussures
    const hoofM = tm('#3a2a1c');
    extra.hooves = [];
    for (const s of ['left', 'right']) {
      const hf = new THREE.Group();
      for (const dx of [-.022, .022]) { const toe = ol(new THREE.CylinderGeometry(.03, .04, .07, 10), hoofM); toe.position.set(dx, -.04, .03); toe.scale.z = 1.4; hf.add(toe); }
      const fur = ol(new THREE.CylinderGeometry(.055, .045, .1, 12), tm(monster ? '#5a4a3a' : '#6b5440')); fur.position.y = .02; hf.add(fur);
      att(s + 'Foot', hf, [0, 0, 0]); extra.hooves.push(hf);
    }
    if (monster) {
      // cornes
      for (const sg of [1, -1]) {
        const c = new THREE.Group(); let r = .04, px = 0, py = 0, pz = 0;
        for (let i = 0; i < 10; i++) { const a = i * .3; const seg = ol(new THREE.CylinderGeometry(r * .85, r, .05, 10), tm(i % 2 ? '#cbbd98' : '#ddd2b4'), 1.08); px += sg * Math.sin(a) * .03; py += Math.cos(a) * .04; pz -= .018; seg.position.set(px, py, pz); seg.rotation.set(-.4, 0, -sg * a); c.add(seg); r *= .86; }
        c.position.set(sg * .06, .13, 0); H('head').add(c);
      }
    }
  }

  // ---------- poses ----------
  const BONES = ['hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'leftUpperArm', 'leftLowerArm', 'leftHand', 'rightUpperArm', 'rightLowerArm', 'rightHand', 'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'rightUpperLeg', 'rightLowerLeg', 'rightFoot', 'leftShoulder', 'rightShoulder'];
  const rest = N('hips').position.clone();
  const reset = () => { for (const b of BONES) { const n = N(b); if (n) n.rotation.set(0, 0, 0); } N('hips').position.copy(rest); };
  const R = (b, x = 0, y = 0, z = 0) => { const n = N(b); if (n) { n.rotation.x += x; n.rotation.y += y; n.rotation.z += z; } };
  const expr = {};
  const ch = {
    vrm, root, extra, kind,
    place(x, z, ry = 0, y = 0) { root.position.set(x, y, z); root.rotation.y = ry; },
    // f = {happy, angry, sad, surprised, relaxed, blink, aa, oh, ee, lookDown...}
    face(f) { Object.assign(expr, f); },
    pose(t, name, p = {}) {
      reset();
      const br = Math.sin(t * 2.1) * .02; // respiration
      const w = p.w ?? 1;
      // bras le long du corps par défaut
      R('leftUpperArm', 0, 0, -1.42); R('rightUpperArm', 0, 0, 1.42); R('leftLowerArm', 0, -.12, 0); R('rightLowerArm', 0, .12, 0);
      R('spine', br, 0, 0); R('leftUpperArm', 0, 0, br); R('rightUpperArm', 0, 0, -br);
      if (name === 'idle') { R('hips', 0, Math.sin(t * .7) * .03, 0); }
      if (name === 'bored') { // déhanché, mains dans les poches
        R('hips', 0, .1, .05); R('spine', -.05, 0, -.05); R('head', .05, -.08, .08);
        R('leftUpperArm', .25, 0, .12); R('leftLowerArm', 0, -.9, 0); R('rightUpperArm', .25, 0, -.12); R('rightLowerArm', 0, .9, 0);
        R('leftUpperLeg', 0, 0, .06); R('rightUpperLeg', -.05, 0, -.03); R('rightLowerLeg', .1, 0, 0);
      }
      if (name === 'phone') { // téléphone en l'air, cherche du réseau
        R('rightUpperArm', -.3, 0, -1.6 * w); R('rightLowerArm', 0, 1.4 * w, 0); R('head', -.25 * w, -.15, 0);
        R('leftUpperArm', .25, 0, .12); R('leftLowerArm', 0, -.9, 0); R('hips', 0, .08, 0);
      }
      if (name === 'sit') { // assis sur un rocher
        R('leftUpperLeg', -1.45, .15, .05); R('rightUpperLeg', -1.45, -.15, -.05); R('leftLowerLeg', 1.4, 0, 0); R('rightLowerLeg', 1.4, 0, 0);
        R('spine', .12, 0, 0); R('leftUpperArm', .55, 0, .35); R('leftLowerArm', 0, -.6, 0); R('rightUpperArm', .55, 0, -.35); R('rightLowerArm', 0, .6, 0);
        N('hips').position.y = rest.y - .43;
      }
      if (name === 'point') { // pointe du doigt devant lui
        R('rightUpperArm', -1.2 * w, -.2, -1.0 * w); R('rightLowerArm', 0, .15, 0); R('head', 0, -.1, 0);
        R('leftUpperArm', .25, 0, .12); R('leftLowerArm', 0, -.9, 0);
      }
      if (name === 'beckon') { // Aïcha : main tendue, viens…
        const k = Math.sin(t * 3) * .5 + .5;
        R('rightUpperArm', -.9, -.3, -.75); R('rightLowerArm', 0, .6 + k * .5, 0); R('rightHand', 0, 0, .3 + k * .5);
        R('hips', 0, -.1, .06); R('head', .05, .15, -.12); R('leftUpperArm', .1, 0, .08);
      }
      if (name === 'hairflip') { R('leftUpperArm', -.2, 0, 1.1); R('leftLowerArm', 0, -2.2, 0); R('head', -.08, .2, -.15); R('hips', 0, -.12, .07); }
      if (name === 'walk' || name === 'run') {
        const sp = name === 'run' ? 9 : 5.5, a = name === 'run' ? .85 : .5, ph = t * sp;
        R('leftUpperLeg', -Math.sin(ph) * a, 0, 0); R('rightUpperLeg', Math.sin(ph) * a, 0, 0);
        R('leftLowerLeg', Math.max(0, Math.sin(ph + 1.6)) * a * 1.3, 0, 0); R('rightLowerLeg', Math.max(0, Math.sin(ph + 1.6 + Math.PI)) * a * 1.3, 0, 0);
        R('leftUpperArm', Math.sin(ph) * a * .8, 0, .1); R('rightUpperArm', -Math.sin(ph) * a * .8, 0, -.1);
        R('leftLowerArm', 0, -(name === 'run' ? 1.3 : .3), 0); R('rightLowerArm', 0, name === 'run' ? 1.3 : .3, 0);
        R('spine', name === 'run' ? .25 : .03, Math.sin(ph) * .08, 0); N('hips').position.y = rest.y + Math.abs(Math.cos(ph)) * .03;
      }
      if (name === 'guard') { // garde de combat
        const b = Math.sin(t * 6) * .03;
        R('leftUpperArm', -.9, -.4, .7); R('leftLowerArm', 0, -2.0, 0); R('rightUpperArm', -.7, .4, -.8); R('rightLowerArm', 0, 2.1, 0);
        R('leftUpperLeg', -.35, 0, .12); R('leftLowerLeg', .4, 0, 0); R('rightUpperLeg', .2, 0, -.12); R('rightLowerLeg', .3, 0, 0);
        R('spine', .12, -.25, 0); R('head', -.05, .25, 0); N('hips').position.y = rest.y - .06 + b;
      }
      if (name === 'punch') { // p: 0→1 (armé → frappe → retour)
        const k = p.p ?? 0, e = k < .35 ? -k / .35 * .4 : k < .55 ? -.4 + (k - .35) / .2 * 1.4 : 1 - (k - .55) / .45;
        R('rightUpperArm', -1.45 * Math.max(0, e), .2 + e * .3, -.35 - Math.max(0, -e) * .3); R('rightLowerArm', 0, 2.0 * (1 - Math.max(0, e)), 0);
        R('leftUpperArm', -.9, -.4, .7); R('leftLowerArm', 0, -2.0, 0);
        R('spine', .12, .35 * e, 0); R('hips', 0, .25 * e, 0); R('leftUpperLeg', -.35, 0, .12); R('leftLowerLeg', .4, 0, 0); R('rightUpperLeg', .25, 0, -.1);
        N('hips').position.z = rest.z + e * .06;
      }
      if (name === 'claw') { // monstre : griffes levées, penchée en avant
        const k = Math.sin(t * 7) * .1;
        R('leftUpperArm', -1.0, 0, .9 + k); R('leftLowerArm', 0, -1.2, 0); R('rightUpperArm', -1.0, 0, -.9 - k); R('rightLowerArm', 0, 1.2, 0);
        R('leftHand', 0, 0, .6); R('rightHand', 0, 0, -.6);
        R('spine', .35, 0, 0); R('head', -.3, Math.sin(t * 13) * .05, 0); R('leftUpperLeg', -.3, 0, .15); R('rightUpperLeg', .1, 0, -.15); R('leftLowerLeg', .4, 0, 0);
        N('hips').position.y = rest.y - .05;
      }
      if (name === 'lunge') { // monstre fonce, k 0→1
        const k = p.p ?? 0;
        R('spine', .5, 0, 0); R('head', -.5, 0, 0); R('leftUpperArm', -1.4, 0, .4); R('rightUpperArm', -1.4, 0, -.4); R('leftLowerArm', 0, -.3, 0); R('rightLowerArm', 0, .3, 0);
        R('leftUpperLeg', -.9 * k, 0, 0); R('leftLowerLeg', .5, 0, 0); R('rightUpperLeg', .5 * k, 0, 0); N('hips').position.y = rest.y - .1;
      }
      if (name === 'hit') { // encaisse un coup, k 0→1
        const k = Math.sin(Math.min(1, p.p ?? 0) * Math.PI);
        R('spine', -.4 * k, 0, .15 * k); R('head', -.5 * k, .3 * k, 0); R('leftUpperArm', -.4 * k, 0, .8 * k); R('rightUpperArm', -.4 * k, 0, -.8 * k);
        N('hips').position.z = rest.z + -.15 * k;
      }
      if (name === 'ko') { // tombe en arrière, k 0→1
        const k = Math.min(1, p.p ?? 0), e = 1 - (1 - k) ** 3;
        root.rotation.x = -1.45 * e; N('hips').position.y = rest.y - .1 * e;
        R('leftUpperArm', -.3, 0, 1.0 * e); R('rightUpperArm', -.3, 0, -1.0 * e); R('head', .3 * e, .4 * e, 0);
        R('leftUpperLeg', -.3 * e, 0, .1); R('rightUpperLeg', -.6 * e, 0, -.1); R('rightLowerLeg', .8 * e, 0, 0);
      } else if (!p.keepTilt) root.rotation.x = 0;
      if (name === 'crossed') { // bras croisés
        R('leftUpperArm', -.6, -.7, .95); R('leftLowerArm', 0, -2.0, 0); R('rightUpperArm', -.65, .7, -.95); R('rightLowerArm', 0, 2.0, 0); R('head', .05, 0, .06); R('hips', 0, .1, 0);
      }
      if (name === 'shrug') { R('leftUpperArm', 0, 0, .7); R('rightUpperArm', 0, 0, -.7); R('leftLowerArm', 0, -1.2, 0); R('rightLowerArm', 0, 1.2, 0); R('head', 0, 0, .15); R('leftShoulder', 0, 0, .2); R('rightShoulder', 0, 0, -.2); }
      if (name === 'kneel') { // Yanis pose les fers : à genoux
        R('leftUpperLeg', -1.5, 0, 0); R('leftLowerLeg', 1.5, 0, 0); R('rightUpperLeg', .1, 0, 0); R('rightLowerLeg', 2.3, 0, 0); R('rightFoot', -.6, 0, 0);
        R('spine', .55, 0, 0); R('head', .3, 0, 0); N('hips').position.y = rest.y - .45;
        const k = Math.sin(t * 14); R('rightUpperArm', -1.1 + k * .25, 0, -.4); R('rightLowerArm', 0, .5, 0); R('leftUpperArm', -1.0, 0, .4); R('leftLowerArm', 0, -.4, 0);
      }
      if (name === 'scared') { R('leftUpperArm', -1.1, -.3, .6); R('leftLowerArm', 0, -1.9, 0); R('rightUpperArm', -1.1, .3, -.6); R('rightLowerArm', 0, 1.9, 0); R('spine', -.15, 0, 0); R('head', .15, 0, 0); N('hips').position.z = rest.z + -.05 + Math.sin(t * 40) * .01; }
      if (p.lookY) R('head', p.lookY, 0, 0);
      if (p.lookX) R('head', 0, p.lookX, 0);
      if (p.lean) R('spine', 0, 0, p.lean);
    },
    update(t, dt = 1 / 30) {
      const em = vrm.expressionManager;
      const jump = ch._lt == null || Math.abs(t - ch._lt - dt) > .05; ch._lt = t;
      for (const k of Object.keys(em.expressionMap || {})) em.setValue(k, 0);
      const f = { ...expr };
      // clignement automatique
      if (f.blink == null) { const c = (t + (kind.length * .37)) % 3.7; f.blink = c < .12 ? Math.sin(c / .12 * Math.PI) : 0; }
      for (const [k, v] of Object.entries(f)) if (em.getExpression(k)) em.setValue(k, v);
      if (jump) { vrm.update(0); vrm.springBoneManager?.reset(); for (let i = 0; i < 40; i++) vrm.update(1 / 30); }
      else vrm.update(dt);
    },
  };
  return ch;
}
