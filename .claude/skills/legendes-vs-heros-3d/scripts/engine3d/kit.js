// =================== KIT 3D low-poly (style série « NE COURS PAS ») ===================
// Three.js, rendu hors ligne via Playwright (SwiftShader). Unités : 1 = 1 mètre. Origine des objets = au sol.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
export { THREE };

export const W = 1080, H = 1920;
let _seed = 1; export function seed(s) { _seed = s >>> 0; }
export function rnd() { _seed = (_seed * 1664525 + 1013904223) >>> 0; return _seed / 4294967296; }
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, metalness: 0 }, o));
const box = (w, h, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = m.receiveShadow = true; return m; };

// ---------- moteur ----------
export function makeWorld(o = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, canvas: o.canvas });
  renderer.setSize(W, H); renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposure ?? 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(o.sky || '#0d1830');
  scene.fog = new THREE.FogExp2(o.fog || '#14213d', o.fogDensity ?? .028);
  const camera = new THREE.PerspectiveCamera(o.fov || 42, W / H, .05, 300);
  scene.add(new THREE.HemisphereLight(o.hemiSky || '#7f9ad8', o.hemiGround || '#1a1520', o.hemi ?? 1.1));
  const amb = new THREE.AmbientLight('#8090c0', o.ambient ?? .25); scene.add(amb);
  const moon = new THREE.DirectionalLight(o.moonCol || '#a8bfff', o.moon ?? .9);
  moon.position.set(-8, 18, 10); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: .5, far: 60 }); scene.add(moon);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), o.bloom ?? .45, .45, .88); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const updaters = [];
  return {
    renderer, scene, camera, moon, bloom, updaters,
    onUpdate(f) { updaters.push(f); },
    render(t) { for (const f of updaters) f(t); composer.render(); },
  };
}

// ---------- caméra ----------
// keys: [{t, pos:[x,y,z], look:[x,y,z], fov}] ; interpolation douce
export function camPath(camera, keys, t, shake = 0) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const u = b.t === a.t ? 1 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))), e = u * u * (3 - 2 * u);
  const L = (p, q) => p.map((v, k) => v + (q[k] - v) * e);
  const p = L(a.pos, b.pos), l = L(a.look, b.look);
  camera.position.set(p[0] + Math.sin(t * 53) * shake, p[1] + Math.cos(t * 47) * shake, p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  if (a.fov || b.fov) { camera.fov = (a.fov || 42) + ((b.fov || 42) - (a.fov || 42)) * e; camera.updateProjectionMatrix(); }
}

// ---------- textures texte (enseignes) ----------
export function textTexture(text, o = {}) {
  const c = document.createElement('canvas'); c.width = o.w || 1024; c.height = o.h || 256;
  const g = c.getContext('2d'); g.fillStyle = o.bg || '#00000000'; g.fillRect(0, 0, c.width, c.height);
  g.font = `${o.weight || 900} ${o.size || 150}px ${o.font || 'Montserrat, Arial'}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = 30; }
  g.fillStyle = o.color || '#fff'; g.fillText(text, c.width / 2, c.height / 2 + (o.dy || 0));
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
export function sign(text, w, h, o = {}) {
  const tx = textTexture(text, o);
  const mat = new THREE.MeshStandardMaterial({ map: tx, emissive: o.emissive || '#ffffff', emissiveMap: tx, emissiveIntensity: o.intensity ?? 1.6, transparent: true });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); return m;
}

// ---------- sol / rue ----------
// Rue orientée selon Z (vers -Z = au loin). Trottoir gauche x<-3.5, chaussée -3.5..3.5, trottoir droit x>3.5
export function street(world, o = {}) {
  const g = new THREE.Group(), L = o.length || 120;
  const refl = new Reflector(new THREE.PlaneGeometry(40, L), { textureWidth: 540, textureHeight: 960, color: '#7a8090' });
  refl.rotation.x = -Math.PI / 2; refl.position.set(0, 0, -L / 2 + 20); g.add(refl);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(7, L), M('#24272e', { roughness: .25, metalness: .1, transparent: true, opacity: .78 }));
  wet.rotation.x = -Math.PI / 2; wet.position.set(0, .01, -L / 2 + 20); wet.receiveShadow = true; g.add(wet);
  for (const sd of [-1, 1]) {
    const sw = box(4, .16, L, M('#5d5f68', { roughness: .45, metalness: .05, transparent: true, opacity: .9 })); sw.position.set(sd * 5.5, .08, -L / 2 + 20); g.add(sw);
    const curb = box(.2, .18, L, M('#8a8c94')); curb.position.set(sd * 3.55, .09, -L / 2 + 20); g.add(curb);
    for (let z = 18; z > -L + 20; z -= 1.2) { const tile = box(3.9, .005, .02, M('#3c3e46')); tile.position.set(sd * 5.5, .165, z); tile.castShadow = false; g.add(tile); }
  }
  for (let z = 18; z > -L + 20; z -= 6) { const d = box(.15, .005, 2.6, M('#d8d4c8', { emissive: '#222' })); d.position.set(0, .015, z); g.add(d); }
  // flaques
  for (let i = 0; i < 18; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(.4 + rnd() * .9, 20), M('#0a0c12', { roughness: .02, metalness: .6, transparent: true, opacity: .55 })); p.rotation.x = -Math.PI / 2; p.position.set((rnd() - .5) * 14, .17 * (rnd() < .5 ? 1 : 0) + .012, -rnd() * L + 15); g.add(p); }
  world.scene.add(g); return g;
}
// Rangée d'immeubles (façades) côté sd (-1 gauche, +1 droite) de z0 à z1
export function buildings(world, sd, z0, z1, o = {}) {
  const g = new THREE.Group(); let z = z0;
  const cols = o.colors || ['#7a5a48', '#6a6a72', '#8a7a62', '#5a4a44', '#7a6458', '#64646e'];
  while (z > z1) {
    const w = 6 + rnd() * 4, h = 9 + rnd() * 8, col = cols[Math.floor(rnd() * cols.length)];
    const b = box(4, h, w, M(col, { roughness: .9 })); b.position.set(sd * 9.5, h / 2, z - w / 2); g.add(b);
    const trim = box(4.2, .3, w, M(shadeHex(col, .15))); trim.position.set(sd * 9.5, 3.4, z - w / 2); g.add(trim);
    const roof = box(4.4, .4, w + .1, M(shadeHex(col, -.3))); roof.position.set(sd * 9.5, h, z - w / 2); g.add(roof);
    for (let fl = 1; fl < Math.floor(h / 2.8); fl++) for (let k = 0; k < Math.floor(w / 2); k++) {
      const lit = rnd() < (o.lit ?? .3);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4), M(lit ? '#ffcf86' : '#151b28', { emissive: lit ? '#ffb24a' : '#000', emissiveIntensity: lit ? 1.3 : 0, roughness: .2, metalness: .3 }));
      win.position.set(sd * (9.5 - 2.01), 1.6 + fl * 2.8, z - 1 - k * 2); win.rotation.y = -sd * Math.PI / 2; g.add(win);
      const sill = box(.15, .08, 1.2, M('#cfc8bc')); sill.position.set(sd * (9.5 - 2.05), 1.6 + fl * 2.8 - .75, z - 1 - k * 2); g.add(sill);
    }
    // rez-de-chaussée : porte
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.3), M('#2a1d16', { roughness: .6 })); door.position.set(sd * (9.5 - 2.01), 1.15, z - w / 2); door.rotation.y = -sd * Math.PI / 2; g.add(door);
    z -= w + .05;
  }
  world.scene.add(g); return g;
}
export function shadeHex(hex, k) {
  const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + k))); return '#' + c.getHexString();
}
// Lampadaire avec lumière ponctuelle
export function streetLamp(world, x, z, o = {}) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 4.5, 8), M('#1a1c22', { metalness: .6, roughness: .4 })); pole.position.y = 2.25; g.add(pole);
  const arm = box(.08, .08, 1, M('#1a1c22')); arm.position.set(0, 4.4, .45); g.add(arm);
  const head = new THREE.Mesh(new THREE.ConeGeometry(.28, .35, 12, 1, true), M('#22242a', { side: THREE.DoubleSide })); head.position.set(0, 4.3, .9); g.add(head);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), new THREE.MeshBasicMaterial({ color: o.color || '#ffd9a0' })); bulb.position.set(0, 4.18, .9); g.add(bulb);
  const L = new THREE.PointLight(o.color || '#ffb45e', o.intensity ?? 22, o.range ?? 14, 1.7); L.position.set(0, 4.0, .9); L.castShadow = !!o.shadow; g.add(L);
  g.position.set(x, 0, z); world.scene.add(g);
  return { group: g, light: L, bulb, flicker(t, amt = 1) { const k = Math.floor(t * 18 + x * 7 + z); const r = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1; const on = r < .2 * amt ? .1 : 1; L.intensity = (o.intensity ?? 22) * on; bulb.visible = on > .5; } };
}
// Applique murale (lanterne)
export function wallLamp(world, x, y, z, o = {}) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(.25, .35, .25), new THREE.MeshBasicMaterial({ color: '#ffd090' })); b.position.set(x, y, z); world.scene.add(b);
  const L = new THREE.PointLight('#ffb050', o.intensity ?? 8, 7, 1.8); L.position.set(x + (o.dx || 0), y, z); world.scene.add(L); return L;
}
// Devanture de magasin avec rideau métallique (shutter 0 = ouvert, 1 = fermé) et intérieur éclairé
export function shopFront(world, sd, z, o = {}) {
  const g = new THREE.Group(), w = o.w || 5;
  const x = sd * (9.5 - 2.02);
  const interior = new THREE.Mesh(new THREE.PlaneGeometry(w - .4, 2.8), M('#e8dcc0', { emissive: '#ffe0a0', emissiveIntensity: o.lit === false ? 0 : .6 }));
  interior.position.set(x + sd * -.0, 1.5, z); interior.rotation.y = -sd * Math.PI / 2; g.add(interior);
  // rayonnages
  for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) { const p = box(.05, .3, .35, M(['#c0392b', '#2e86de', '#f1c40f', '#27ae60', '#8e44ad'][Math.floor(rnd() * 5)])); p.position.set(x - sd * .03, .7 + r * .7, z - w / 2 + .6 + k * .5); g.add(p); }
  const sh = new THREE.Group(); const slats = 14;
  for (let i = 0; i < slats; i++) { const s = box(.06, .2, w, M('#8a8c92', { metalness: .6, roughness: .45 })); s.position.set(x - sd * .08, 3 - i * .21, z); sh.add(s); }
  g.add(sh);
  const signM = sign(o.label || 'ÉPICERIE DE NUIT', w, .7, { color: '#c0392b', bg: '#f4efe4', size: 120, emissive: '#ffffff', intensity: .6 });
  signM.position.set(x - sd * .1, 3.5, z); signM.rotation.y = -sd * Math.PI / 2; g.add(signM);
  const L = new THREE.PointLight('#ffd9a0', o.lit === false ? 0 : 10, 8, 1.6); L.position.set(x - sd * 1.5, 2, z); g.add(L);
  world.scene.add(g);
  return { group: g, setShutter(p) { sh.children.forEach((s, i) => { s.visible = i / slats < p; }); L.intensity = (o.lit === false ? 0 : 10) * (1 - p * .7); } };
}
// Façade d'hôtel avec enseigne néon + porte vitrée + accueil éclairé
export function hotelFront(world, sd, z, o = {}) {
  const g = new THREE.Group(), x = sd * (9.5 - 2.02);
  const neon = sign(o.label || 'HÔTEL', 2.6, .8, { color: '#ffffff', glow: o.neon || '#3a8cff', emissive: o.neon || '#5aa0ff', intensity: 2.6, size: 170 });
  neon.position.set(x - sd * .6, 4.2, z); neon.rotation.y = -sd * Math.PI / 2 + sd * .0; g.add(neon);
  const neonB = box(.1, .9, 2.8, M('#101420')); neonB.position.set(x - sd * .55, 4.2, z); g.add(neonB);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), M('#1a2436', { roughness: .05, metalness: .8, transparent: true, opacity: .55 }));
  glass.position.set(x - sd * .02, 1.35, z); glass.rotation.y = -sd * Math.PI / 2; g.add(glass);
  const lobby = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.5), M('#efe6d6', { emissive: '#ffe8c0', emissiveIntensity: o.lobbyLight ?? .5 }));
  lobby.position.set(x + sd * .3, 1.3, z); lobby.rotation.y = -sd * Math.PI / 2; g.add(lobby);
  const desk = box(.6, 1.1, 1.8, M('#3a2618')); desk.position.set(x + sd * .1, .55, z); g.add(desk);
  const L = new THREE.PointLight(o.neon || '#3a8cff', 12, 9, 1.5); L.position.set(x - sd * 1.5, 4, z); g.add(L);
  world.scene.add(g);
  return { group: g, lobby, setLobby(v) { lobby.material.emissiveIntensity = v; } };
}
// Abribus
export function busStop(world, x, z, o = {}) {
  const g = new THREE.Group();
  const roof = box(3, .1, 1.3, M('#2a2e38')); roof.position.y = 2.4; g.add(roof);
  for (const dx of [-1.4, 1.4]) { const p = box(.08, 2.4, .08, M('#2a2e38')); p.position.set(dx, 1.2, -.55); g.add(p); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2), M('#9ab4d8', { transparent: true, opacity: .25, roughness: .05 })); back.position.set(0, 1.3, -.6); g.add(back);
  const bench = box(2, .08, .4, M('#3a3e48')); bench.position.set(0, .5, -.35); g.add(bench);
  const ad = sign(o.ad || 'DISPARUS', 1, 1.6, { bg: '#f2f2f2', color: '#c0392b', size: 130, h: 400, w: 256, intensity: .9 }); ad.position.set(1.6, 1.3, -.4); ad.rotation.y = -Math.PI / 2; g.add(ad);
  g.position.set(x, .16, z); g.rotation.y = o.rot || 0; world.scene.add(g); return g;
}

// ---------- véhicules ----------
// Fourgon / ambulance. o: type 'ambulance'|'van', color, stripe, headlights, flashers ('blue'), label
export function van(world, o = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const col = o.color || '#ecedf0';
  const main = box(2.2, 2.2, 3.6, M(col, { roughness: .35, metalness: .15 })); main.position.set(0, 1.45, -.4); body.add(main);
  const cab = box(2.2, 1.6, 1.4, M(col, { roughness: .35, metalness: .15 })); cab.position.set(0, 1.15, 2.1); body.add(cab);
  const hood = box(2.2, .3, .3, M(shadeHex(col, -.1))); hood.position.set(0, .45, 2.85); body.add(hood);
  const wind = new THREE.Mesh(new THREE.PlaneGeometry(2, .85), M('#0c1018', { roughness: .05, metalness: .9 })); wind.position.set(0, 1.55, 2.81); wind.rotation.x = -.25; body.add(wind);
  for (const sd of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(.9, .7), M('#0c1018', { roughness: .05, metalness: .9 })); sw.position.set(sd * 1.105, 1.55, 2.1); sw.rotation.y = sd * Math.PI / 2; body.add(sw); }
  if (o.type === 'ambulance') {
    const st = box(2.22, .22, 5, M(o.stripe || '#2b4fb8')); st.position.set(0, .95, .3); body.add(st);
    const st2 = box(2.22, .1, 5, M('#f2c230')); st2.position.set(0, 1.12, .3); body.add(st2);
    for (const sd of [-1, 1]) { const lb = sign(o.label || 'AMBULANCE', 3, .5, { color: '#2b4fb8', size: 150, intensity: .2 }); lb.position.set(sd * 1.115, 1.9, -.4); lb.rotation.y = sd * Math.PI / 2; body.add(lb); }
  }
  // portière latérale (ouvrable)
  const door = box(.06, 1.9, 1.3, M(shadeHex(col, -.05))); door.position.set(1.12, 1.35, .3); body.add(door);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.9), new THREE.MeshBasicMaterial({ color: '#020203' })); dark.position.set(1.105, 1.35, .3); dark.rotation.y = Math.PI / 2; body.add(dark);
  const wheels = [];
  for (const [x, z] of [[-1.05, 2.1], [1.05, 2.1], [-1.05, -1.4], [1.05, -1.4]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .32, 20), M('#0d0d0f', { roughness: .9 })); w.rotation.z = Math.PI / 2; w.position.set(x, .42, z); w.castShadow = true; g.add(w); wheels.push(w);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .34, 12), M('#9a9ea6', { metalness: .8, roughness: .3 })); rim.rotation.z = Math.PI / 2; rim.position.copy(w.position); g.add(rim);
  }
  const heads = [];
  for (const x of [-.75, .75]) {
    const hl = new THREE.Mesh(new THREE.CircleGeometry(.17, 16), new THREE.MeshBasicMaterial({ color: '#d8d0b8' })); hl.position.set(x, .8, 2.86); body.add(hl);
    const sl = new THREE.SpotLight('#fff3d0', 22, 26, .42, .6, 1.4); sl.position.set(x, .8, 3); sl.target.position.set(x * 1.2, 0, 14); body.add(sl, sl.target); heads.push(sl, hl);
  }
  const flash = [];
  if (o.flashers) for (const x of [-.6, .6]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(.4, .15, .2), new THREE.MeshBasicMaterial({ color: '#3a6bff' })); f.position.set(x, 2.62, 1.6); body.add(f);
    const L = new THREE.PointLight('#2a5cff', 30, 16, 1.4); L.position.set(x, 2.9, 1.6); body.add(L); flash.push([f, L]);
  }
  for (const x of [-.85, .85]) { const tl = new THREE.Mesh(new THREE.PlaneGeometry(.2, .4), new THREE.MeshBasicMaterial({ color: '#ff2a1a' })); tl.position.set(x, 1, -2.21); tl.rotation.y = Math.PI; body.add(tl); }
  world.scene.add(g);
  return {
    group: g, door,
    setLights(on) { heads.forEach(h => { if (h.isLight) h.intensity = on ? 22 : 0; else h.material.color.set(on ? '#d8d0b8' : '#555'); }); },
    setFlashers(t, on = true) { flash.forEach(([f, L], i) => { const ph = (Math.floor(t * 6) + i) % 2; f.material.color.set(on && ph ? '#4a7bff' : '#0a1030'); L.intensity = on && ph ? 40 : 0; }); },
    roll(dist) { wheels.forEach(w => { w.rotation.x = dist / .42; }); },
    openDoor(p) { door.position.z = .3 - p * 1.3; door.position.x = 1.12 + p * .08; },
  };
}
export function car(world, o = {}) {
  const g = new THREE.Group(), col = o.color || '#8a2a2a';
  const b = box(1.8, .7, 4.2, M(col, { roughness: .3, metalness: .4 })); b.position.y = .65; g.add(b);
  const top = box(1.6, .55, 2.2, M(col, { roughness: .3, metalness: .4 })); top.position.set(0, 1.25, -.2); g.add(top);
  for (const [z, w] of [[.92, 1.5], [-1.32, 1.5]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, .45), M('#0c1018', { roughness: .05, metalness: .9 })); gl.position.set(0, 1.27, z); if (z < 0) gl.rotation.y = Math.PI; g.add(gl); }
  for (const [x, z] of [[-.85, 1.3], [.85, 1.3], [-.85, -1.3], [.85, -1.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .25, 16), M('#0d0d0f')); w.rotation.z = Math.PI / 2; w.position.set(x, .34, z); g.add(w); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  world.scene.add(g); return { group: g };
}

// ---------- pluie ----------
export function rain(world, o = {}) {
  const N = o.count || 3000, A = o.area || 30, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), base = [];
  for (let i = 0; i < N; i++) base.push([(rnd() - .5) * A, rnd() * 14, (rnd() - .5) * A, 10 + rnd() * 6]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: o.color || '#a8bfe8', transparent: true, opacity: o.opacity ?? .35 }));
  lines.frustumCulled = false; world.scene.add(lines);
  // anneaux d'impact au sol
  const rings = [];
  for (let i = 0; i < 40; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.03, .06, 16), new THREE.MeshBasicMaterial({ color: '#c8d8ff', transparent: true, opacity: .5 })); r.rotation.x = -Math.PI / 2; world.scene.add(r); rings.push([r, rnd() * 10, (rnd() - .5) * 14, -rnd() * 30 + 6]); }
  world.onUpdate(t => {
    const c = world.camera.position;
    for (let i = 0; i < N; i++) {
      const [x, y0, z, sp] = base[i]; const y = ((y0 - t * sp) % 14 + 14) % 14;
      pos.set([c.x + x, y, c.z + z - 8, c.x + x + .02, y - .35, c.z + z - 8], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
    for (const [r, ph, x, z] of rings) { const u = ((t + ph) % .8) / .8; r.position.set(c.x + x, .18, c.z + z); r.scale.setScalar(1 + u * 5); r.material.opacity = .5 * (1 - u); }
  });
  return lines;
}

// ---------- personnages low-poly ----------
// Grosse tête ronde, petit corps, membres articulés. o: skin, hat:'beanie'|'cap'|null, hatCol, hair:'short'|'bald'|'grey'|null, hairCol,
// top (couleur), pants, shoes, glasses, mustache, apron (couleur), hood (couleur), smile (masque sourire géant), eyes 'dots'|'big', scale
export function person(world, o = {}) {
  const root = new THREE.Group(), s = o.scale || 1;
  const skinM = M(o.skin || '#f2cfa8', { roughness: .65 }), topM = M(o.top || '#1d2546', { roughness: .85 }), pantsM = M(o.pants || '#1a2140', { roughness: .85 });
  const hips = new THREE.Group(); hips.position.y = .78; root.add(hips);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.23, .38, 6, 16), topM); torso.position.y = .32; torso.castShadow = true; hips.add(torso);
  if (o.apron) { const ap = new THREE.Mesh(new THREE.CylinderGeometry(.24, .26, .62, 20, 1, true, -Math.PI * .3, Math.PI * .6), M(o.apron, { side: THREE.DoubleSide })); ap.position.set(0, .2, 0); hips.add(ap); }
  const neck = new THREE.Group(); neck.position.y = .72; hips.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.38, 32, 24), o.hood ? M('#0a0a0e') : skinM); head.position.y = .38; head.castShadow = true; neck.add(head);
  const face = new THREE.Group(); face.position.y = .38; neck.add(face);
  if (o.headScale) { head.scale.set(...o.headScale); face.scale.set(o.headScale[0], o.headScale[1] * .9, 1); }
  if (o.smile) {
    const mask = new THREE.Mesh(new THREE.SphereGeometry(.33, 32, 24, -Math.PI / 2 - .9, 1.8, .5, 2.2), M('#e8ecf6', { roughness: .4, emissive: '#2a3a6a', emissiveIntensity: .3 })); mask.position.z = .08; face.add(mask);
    for (const x of [-.12, .12]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({ color: '#05060a' })); e.position.set(x, .06, .37); e.scale.set(1, 1.3, .4); face.add(e); }
    const grin = new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 8, 24, Math.PI), new THREE.MeshBasicMaterial({ color: '#05060a' })); grin.position.set(0, -.08, .36); grin.rotation.z = Math.PI; face.add(grin);
  } else if (o.faceless) {
    if (o.grin) { const gr = new THREE.Mesh(new THREE.TorusGeometry(.2, .035, 8, 28, Math.PI), new THREE.MeshBasicMaterial({ color: '#050506' })); gr.position.set(0, -.12, .33); gr.rotation.z = Math.PI; gr.scale.set(1.2, .8, 1); face.add(gr); for (let i = 0; i < 9; i++) { const th = new THREE.Mesh(new THREE.ConeGeometry(.018, .05, 4), M('#f2eee4')); th.position.set(-.2 + i * .05, -.16 - Math.sin(i / 8 * Math.PI) * .1, .36); th.rotation.z = Math.PI; face.add(th); } }
    // visage lisse sans traits (créature) ; option yeux lumineux
    if (o.glowEyes) for (const x of [-.12, .12]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), new THREE.MeshBasicMaterial({ color: o.glowEyes })); e.position.set(x, .03, .36); e.scale.set(1.3, .7, .5); face.add(e); }
  } else {
    const eyeM = new THREE.MeshStandardMaterial({ color: '#111', roughness: .3 });
    for (const x of [-.12, .12]) {
      if (o.eyes === 'bored') { const w = new THREE.Mesh(new THREE.SphereGeometry(.085, 16, 12), M('#fff', { roughness: .3 })); w.position.set(x, .0, .33); w.scale.set(1.15, .8, .45); face.add(w); const p = new THREE.Mesh(new THREE.SphereGeometry(.042, 12, 8), eyeM); p.position.set(x + .01, -.015, .37); face.add(p); const lid = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(o.skin || '#f2cfa8')); lid.position.set(x, .0, .35); lid.scale.set(1.22, .95, .62); face.add(lid); const ln = box(.21, .02, .02, new THREE.MeshBasicMaterial({ color: '#1a1210' })); ln.position.set(x, .0, .41); face.add(ln); const br = box(.13, .022, .02, new THREE.MeshBasicMaterial({ color: o.hairCol || '#121214' })); br.position.set(x, .12, .37); br.rotation.z = x > 0 ? -.08 : .08; face.add(br); }
      else if (o.eyes === 'big') { const w = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), M('#fff', { roughness: .3 })); w.position.set(x, .02, .33); w.scale.z = .5; face.add(w); const p = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 8), eyeM); p.position.set(x, .02, .37); face.add(p); }
      else { const e = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 8), eyeM); e.position.set(x, .02, .355); e.scale.set(1, 1.3, .6); face.add(e); }
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(.04, .012, 6, 12, Math.PI), new THREE.MeshBasicMaterial({ color: '#4a2a22' })); mouth.position.set(0, -.14, .35); mouth.rotation.z = Math.PI; face.add(mouth); root.userData.mouth = mouth;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), skinM); nose.position.set(0, -.04, .38); face.add(nose);
    if (o.toothpick) { const tp = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .26, 6), M('#e8c88a')); tp.rotation.z = Math.PI / 2 - .25; tp.position.set(.1, -.15, .37); face.add(tp); }
    if (o.earring) { const er = new THREE.Mesh(new THREE.TorusGeometry(.03, .008, 6, 14), M('#d9b24a', { metalness: .9, roughness: .2 })); er.position.set(-.37, -.05, .02); er.rotation.y = Math.PI / 2; face.add(er); }
    if (o.glasses) for (const x of [-.13, .13]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.075, .012, 6, 20), M('#2a1a10')); r.position.set(x, .02, .37); face.add(r); }
    if (o.mustache) { const mu = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .14, 4, 8), M(o.mustache === true ? '#7a7a7a' : o.mustache)); mu.rotation.z = Math.PI / 2; mu.position.set(0, -.08, .37); face.add(mu); }
  }
  for (const x of [-.37, .37]) { if (o.hood || o.hat === 'beanie' || o.faceless || o.mask || o.helmet || o.hairCurtain || o.hoodUp) break; const ear = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), skinM); ear.position.set(x, .38, 0); neck.add(ear); }
  if (o.hat === 'beanie') {
    const b = new THREE.Mesh(new THREE.SphereGeometry(.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(o.hatCol || '#c4222e', { roughness: 1 })); b.position.y = .44; b.scale.y = 1.15; neck.add(b);
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(.405, .405, .16, 32, 1, true), M(shadeHex(o.hatCol || '#c4222e', -.06), { roughness: 1, side: THREE.DoubleSide })); fold.position.y = .48; neck.add(fold);
    for (let i = 0; i < 24; i++) { const rib = new THREE.Mesh(new THREE.BoxGeometry(.012, .16, .02), M(shadeHex(o.hatCol || '#c4222e', -.15))); const a = i / 24 * Math.PI * 2; rib.position.set(Math.sin(a) * .41, .48, Math.cos(a) * .41); rib.rotation.y = a; neck.add(rib); }
  }
  if (o.hair === 'grey' || o.hair === 'short') { const hc = o.hairCol || (o.hair === 'grey' ? '#c8c8c8' : '#2a1d16'); for (const x of [-.3, .3]) { const h = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 10), M(hc)); h.position.set(x, .44, -.05); neck.add(h); } if (o.hair === 'short') { const c = new THREE.Mesh(new THREE.SphereGeometry(.39, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), M(hc)); c.position.y = .4; neck.add(c); } }
  if (o.hood) { const hd = new THREE.Mesh(new THREE.SphereGeometry(.45, 24, 16, 0, Math.PI * 2, 0, Math.PI * .75), M(o.hood, { roughness: 1 })); hd.position.y = .4; hd.rotation.x = -.3; neck.add(hd); }
  const hairC = o.hairCol || '#2a1d16';
  if (o.hair === 'curly') for (let i = 0; i < 22; i++) { const a2 = i / 22 * Math.PI * 2, r2 = i % 2 ? .3 : .22; const c = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), M(hairC, { roughness: 1 })); c.position.set(Math.cos(a2) * r2, .62 + (i % 3) * .04, Math.sin(a2) * r2 - .06); neck.add(c); }
  if (o.hair === 'spiky') { const c = new THREE.Mesh(new THREE.SphereGeometry(.395, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.3), M(hairC)); c.position.y = .4; neck.add(c); for (let i = 0; i < 9; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 6), M(hairC)); const a2 = i / 9 * Math.PI * 2; sp.position.set(Math.cos(a2) * .2, .74, Math.sin(a2) * .2 - .03); sp.rotation.set(Math.sin(a2) * .5, 0, -Math.cos(a2) * .5); neck.add(sp); } }
  if (o.hair === 'ponytail' || o.hair === 'long' || o.hair === 'bun') {
    const c = new THREE.Mesh(new THREE.SphereGeometry(.4, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2.1), M(hairC)); c.position.y = .39; neck.add(c);
    if (o.hair === 'ponytail') { const pt = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .4, 4, 10), M(hairC)); pt.position.set(0, .45, -.42); pt.rotation.x = .5; neck.add(pt); }
    if (o.hair === 'bun') { const b2 = new THREE.Mesh(new THREE.SphereGeometry(.15, 12, 10), M(hairC)); b2.position.set(0, .8, -.1); neck.add(b2); }
    if (o.hair === 'long') { const bk = new THREE.Mesh(new THREE.CylinderGeometry(.38, .42, .8, 20, 1, true, Math.PI * .25, Math.PI * 1.5), M(hairC, { side: THREE.DoubleSide })); bk.position.y = .1; bk.rotation.y = Math.PI; neck.add(bk); }
  }
  if (o.cap) { const cp = new THREE.Mesh(new THREE.SphereGeometry(.41, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), M(o.cap)); cp.position.y = .42; neck.add(cp); const v = box(.42, .03, .3, M(shadeHex(o.cap, -.2))); v.position.set(0, .52, .4); neck.add(v); }
  if (o.hoodUp) { const hd = new THREE.Mesh(new THREE.SphereGeometry(.44, 24, 16, Math.PI * .15, Math.PI * 1.7, 0, Math.PI * .7), M(o.hoodUp, { roughness: 1, side: THREE.DoubleSide })); hd.position.y = .4; hd.rotation.y = Math.PI; neck.add(hd); }
  if (o.backpack) { const bp = box(.4, .5, .2, M(o.backpack)); bp.position.set(0, .35, -.3); hips.add(bp); const pk = box(.3, .2, .06, M(shadeHex(o.backpack, -.15))); pk.position.set(0, .25, -.42); hips.add(pk); }
  if (o.jacket) { const jm = M(o.jacket, { side: THREE.DoubleSide }); const jk = new THREE.Mesh(new THREE.CylinderGeometry(.255, .25, .62, 24, 1, true, Math.PI * .16, Math.PI * 1.68), jm); jk.position.y = .3; hips.add(jk);
    const sh2 = new THREE.Mesh(new THREE.SphereGeometry(.255, 24, 10, Math.PI * .16, Math.PI * 1.68, 0, Math.PI / 2), jm); sh2.position.y = .61; hips.add(sh2);
    for (const sd of [-1, 1]) { const col2 = box(.05, .5, .03, M(shadeHex(o.jacket, -.15))); col2.position.set(sd * .1, .38, .245); col2.rotation.y = sd * .2; hips.add(col2); } }
  if (o.scarf) { const sc = new THREE.Mesh(new THREE.TorusGeometry(.2, .07, 8, 20), M(o.scarf)); sc.rotation.x = Math.PI / 2; sc.position.y = .68; hips.add(sc); }
  if (o.beard) { const bd = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2.2), M(o.beard)); bd.position.set(0, .3, .1); neck.add(bd); }
  // --- éléments de créatures ---
  if (o.fedora) { const br = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .04, 28), M('#0c0c10')); br.position.y = .66; neck.add(br); const cr = new THREE.Mesh(new THREE.CylinderGeometry(.33, .38, .32, 24), M('#0c0c10')); cr.position.y = .84; neck.add(cr); }
  if (o.coat) { const ct = new THREE.Mesh(new THREE.CylinderGeometry(.28, .48, 1.25, 20, 1, true), M(o.coat, { roughness: .6, side: THREE.DoubleSide })); ct.position.y = .1; hips.add(ct); }
  if (o.dress) { const dr = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.3, 24, 1, true), M(o.dress, { roughness: .9, side: THREE.DoubleSide })); dr.position.y = -.05; hips.add(dr); }
  if (o.hairCurtain) { const hc2 = new THREE.Mesh(o.hairCurtain === 'open' ? new THREE.CylinderGeometry(.42, .55, 1.1, 24, 1, true, Math.PI * .28, Math.PI * 1.44) : new THREE.CylinderGeometry(.4, .5, 1.1, 24, 1, true), M('#060608', { roughness: 1, side: THREE.DoubleSide })); hc2.position.y = .05; neck.add(hc2); const top = new THREE.Mesh(new THREE.SphereGeometry(.41, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#060608')); top.position.y = .4; neck.add(top); for (let i = 0; i < 14; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .015, 1.2, 5), M('#0b0b10')); const a2 = i / 14 * Math.PI * 2; if (o.hairCurtain === 'open' && Math.sin(a2) > .35) continue; st.position.set(Math.cos(a2) * .44, -.1, Math.sin(a2) * .44); neck.add(st); } }
  if (o.mask === 'rabbit') { const mk = new THREE.Mesh(new THREE.SphereGeometry(.4, 24, 18), M('#e9e2d4', { roughness: .5 })); mk.position.y = .38; mk.scale.set(1, 1.08, 1); neck.add(mk); for (const x of [-.14, .14]) { const ear = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .55, 4, 10), M('#e9e2d4')); ear.position.set(x, 1.0, -.02); ear.rotation.z = x > 0 ? -.15 : .25; neck.add(ear); const inr = new THREE.Mesh(new THREE.CapsuleGeometry(.035, .45, 4, 8), M('#c9a0a0')); inr.position.set(x, 1.0, .045); inr.rotation.z = ear.rotation.z; neck.add(inr); const hole = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 8), new THREE.MeshBasicMaterial({ color: '#020203' })); hole.position.set(x * .9, .43, .37); hole.scale.set(1, 1.2, .4); neck.add(hole); } const nose = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), M('#b86a6a')); nose.position.set(0, .32, .4); neck.add(nose); const teeth = box(.12, .07, .02, M('#f4f0e4')); teeth.position.set(0, .22, .38); neck.add(teeth); }
  if (o.helmet) { const hm = new THREE.Mesh(new THREE.SphereGeometry(.44, 28, 20), M(o.helmet, { roughness: .3, metalness: .3 })); hm.position.y = .4; neck.add(hm); const vz = new THREE.Mesh(new THREE.SphereGeometry(.445, 28, 16, -Math.PI * .35, Math.PI * .7, Math.PI * .32, Math.PI * .3), M('#020205', { roughness: .02, metalness: 1, envMapIntensity: 2 })); vz.position.y = .4; neck.add(vz); }
  // bras
  const arms = [];
  for (const sd of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(sd * .27, .58, 0); hips.add(sh);
    const up = new THREE.Mesh(new THREE.CapsuleGeometry(.065, .26, 4, 10), topM); up.position.y = -.17; up.castShadow = true; sh.add(up);
    const el = new THREE.Group(); el.position.y = -.34; sh.add(el);
    const lo = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .22, 4, 10), topM); lo.position.y = -.14; lo.castShadow = true; el.add(lo);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), skinM); hand.position.y = -.3; el.add(hand);
    arms.push({ sh, el, hand });
  }
  // jambes
  const legs = [];
  for (const sd of [-1, 1]) {
    const hp = new THREE.Group(); hp.position.set(sd * .11, 0, 0); hips.add(hp);
    const th = new THREE.Mesh(new THREE.CapsuleGeometry(.085, .26, 4, 10), pantsM); th.position.y = -.19; th.castShadow = true; hp.add(th);
    const kn = new THREE.Group(); kn.position.y = -.38; hp.add(kn);
    const sh = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .24, 4, 10), pantsM); sh.position.y = -.17; sh.castShadow = true; kn.add(sh);
    const shoe = box(.16, .1, .28, M(o.shoes || '#eeeeee', { roughness: .5 })); shoe.position.set(0, -.36, .05); kn.add(shoe);
    legs.push({ hp, kn });
  }
  if (o.stretch) { arms.forEach(A => { A.sh.scale.y = o.stretch; }); legs.forEach(L => { L.hp.scale.y = o.stretch; }); hips.position.y = .78 * o.stretch; torso.scale.y = 1 + (o.stretch - 1) * .6; neck.position.y = .72 + (o.stretch - 1) * .25; }
  if (o.noLegs) { legs.forEach(L => { L.hp.visible = false; }); hips.position.y = .25; }
  if (o.bag) { const bg = new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 12), M(o.bag, { roughness: 1 })); bg.scale.set(1, 1.2, .9); bg.position.set(0, -.35, 0); arms[0].el.add(bg); for (const dx of [-.12, .14]) { const bone = new THREE.Mesh(new THREE.CapsuleGeometry(.04, .3, 4, 8), M('#efe8d8')); bone.position.set(dx, .1, 0); bone.rotation.z = dx * 3; arms[0].el.add(bone); } }
  if (o.surgicalMask) { const mk = new THREE.Mesh(new THREE.SphereGeometry(.385, 24, 12, -Math.PI * .4, Math.PI * .8, Math.PI * .5, Math.PI * .3), M('#f4f4f0', { side: THREE.DoubleSide })); mk.position.y = .38; neck.add(mk); }
  if (o.scissors) { for (const r of [.2, -.2]) { const bl = box(.03, .45, .02, M('#c8ccd4', { metalness: .9, roughness: .2 })); bl.position.set(0, -.5, .05); bl.rotation.z = r; arms[1].el.add(bl); } const ring = new THREE.Mesh(new THREE.TorusGeometry(.06, .015, 6, 14), M('#b3262e')); ring.position.set(0, -.28, .05); arms[1].el.add(ring); }
  root.userData.baseHip = hips.position.y;
  root.scale.setScalar(s); world.scene.add(root);
  const api = {
    stretch: o.stretch || 1,
    group: root, head, neck, arms, legs, hips,
    // pose procédurale : mode 'idle'|'walk'|'run'|'phone'|'point'|'knock'|'fall'|'kneel'|'armsOut'
    pose(t, mode = 'idle', k = {}) {
      const ph = t * (mode === 'run' ? 11 : 6.5), a = mode === 'run' ? .9 : mode === 'walk' ? .5 : 0;
      hips.position.y = (root.userData.baseHip || .78) + (a ? Math.abs(Math.sin(ph)) * .06 * (mode === 'run' ? 1.4 : 1) : Math.sin(t * 2) * .006);
      hips.rotation.x = mode === 'run' ? .18 : 0;
      legs.forEach((L, i) => { const s2 = i ? 1 : -1; L.hp.rotation.x = Math.sin(ph) * a * s2; L.kn.rotation.x = a ? Math.max(0, -Math.sin(ph + (i ? 0 : Math.PI))) * a * 1.4 + .05 : 0; });
      arms.forEach((A, i) => { const s2 = i ? -1 : 1; A.sh.rotation.set(Math.sin(ph) * a * s2 * 1.1, 0, (i ? -1 : 1) * .08); A.el.rotation.x = a ? -.6 - (mode === 'run' ? .5 : 0) : -.1; });
      neck.rotation.set(0, k.lookY || 0, 0);
      if (mode === 'phone') { const A = arms[1]; A.sh.rotation.set(-.4, 0, -.9); A.el.rotation.set(-2.2, 0, 0); }
      if (mode === 'point') { const A = arms[1]; A.sh.rotation.set(-1.5, 0, 0); A.el.rotation.x = 0; }
      if (mode === 'knock') { const A = arms[1]; A.sh.rotation.set(-1.4, 0, 0); A.el.rotation.x = -.6 - Math.abs(Math.sin(t * 9)) * .6; }
      if (mode === 'armsOut') arms.forEach(A => { A.sh.rotation.set(-1.4, 0, 0); A.el.rotation.x = 0; });
      if (mode === 'kneel') { hips.position.y = .45; legs.forEach(L => { L.hp.rotation.x = -1.3; L.kn.rotation.x = 1.6; }); }
      if (mode === 'fall') { root.rotation.x = -Math.min(1.4, (k.p || 1) * 1.4); }
      // créatures : marche raide saccadée, tête penchée qui tressaute, bras qui pendent trop bas
      if (mode === 'creep' || mode === 'stalk') { const st = Math.floor(t * 4) / 4; const ph2 = st * 5; legs.forEach((L, i) => { L.hp.rotation.x = Math.sin(ph2) * .35 * (i ? 1 : -1); L.kn.rotation.x = .05; }); arms.forEach(A => { A.sh.rotation.set(0, 0, 0); A.el.rotation.x = 0; }); neck.rotation.set(.15, 0, (k.tilt ?? .45) + Math.sin(t * 31) * .04); }
      if (mode === 'still') { arms.forEach(A => { A.sh.rotation.set(0, 0, 0); A.el.rotation.x = 0; }); legs.forEach(L => { L.hp.rotation.x = 0; L.kn.rotation.x = 0; }); neck.rotation.set(0, k.lookY || 0, (k.tilt || 0) + (k.twitch ? Math.sin(t * 40) * .05 : 0)); }
      if (mode === 'crawl') { hips.rotation.x = .9; const ph3 = t * 7; arms.forEach((A, i) => { A.sh.rotation.set(-1.6 + Math.sin(ph3 + i * Math.PI) * .5, 0, (i ? -1 : 1) * .3); A.el.rotation.x = .9; }); neck.rotation.set(-.8, 0, Math.sin(t * 23) * .05); }
      if (mode === 'chill') { arms.forEach((A, i) => { A.sh.rotation.set(.15, 0, (i ? -1 : 1) * .12); A.el.rotation.x = -.2; }); neck.rotation.set(-.05, k.lookY || 0, .08); }
      if (mode === 'reach') { arms.forEach(A => { A.sh.rotation.set(-1.3, 0, 0); A.el.rotation.x = -.15; }); neck.rotation.set(.1, 0, k.tilt || .3); }
      if (root.userData.mouth && k.talk) root.userData.mouth.scale.y = 1 + Math.abs(Math.sin(t * 18)) * 2;
    },
    place(x, z, rotY = 0) { root.position.set(x, o.onSidewalk ? .16 : 0, z); root.rotation.y = rotY; },
  };
  return api;
}

// ---------- DISTRIBUTION : héros et créatures prêts à l'emploi ----------
export const HEROS = {
  // ado capuche + sac à dos (héros principal)
  ado: { hair: 'curly', hairCol: '#1e1410', skin: '#c99a76', top: '#2f6f5e', jacket: '#d9a441', pants: '#2b2f3a', shoes: '#f0f0f0', backpack: '#c0392b', eyes: 'big' },
  // lycéenne queue de cheval, doudoune
  lyceenne: { hair: 'ponytail', hairCol: '#5a3420', skin: '#f2cfb0', top: '#e8e2f2', jacket: '#6b4fd8', pants: '#1f2333', shoes: '#ffffff', scarf: '#f2c230', eyes: 'big' },
  // jeune adulte casquette
  livreur: { cap: '#1d6fd8', skin: '#8a5a3c', top: '#ffffff', jacket: '#1d6fd8', pants: '#22252e', shoes: '#111', eyes: 'big' },
  // petit frère / petite sœur (scale .75)
  enfant: { hair: 'spiky', hairCol: '#3a2416', skin: '#f2cfa8', top: '#f2c230', pants: '#3a5aa8', shoes: '#e84a3a', eyes: 'big', scale: .75 },
  // adulte allié (barbe, veste)
  voisin: { hair: 'short', hairCol: '#2a2420', beard: '#3a2e26', skin: '#e0b48c', top: '#5a6a7a', jacket: '#3a2e26', pants: '#2a2a2e', shoes: '#3a2a1a' },
  // grand-mère allié (chignon, lunettes)
  mamie: { hair: 'bun', hairCol: '#d8d8d8', glasses: true, skin: '#f0cfb0', top: '#8a3a5a', pants: '#3a3a44', shoes: '#2a1d16', scarf: '#d8b060' },
};
export const CREATURES = {
  // L'homme sans visage : très grand, chapeau, long manteau, visage lisse
  sansVisage: { faceless: true, skin: '#d9d6cf', fedora: true, coat: '#121216', top: '#121216', pants: '#0c0c10', shoes: '#050505', stretch: 1.35, scale: 1.15 },
  // La femme aux cheveux : robe blanche, cheveux noirs sur le visage, cou penché
  cheveux: { faceless: true, skin: '#cfd2d0', hairCurtain: true, dress: '#e8e8e4', top: '#e8e8e4', pants: '#cfd2d0', shoes: '#cfd2d0', stretch: 1.15 },
  // Le lapin : costume sombre + masque de lapin blanc
  lapin: { mask: 'rabbit', top: '#1a1a22', jacket: '#1a1a22', pants: '#14141a', shoes: '#0a0a0a', skin: '#e9e2d4', scale: 1.05 },
  // Le pâle : maigre, membres trop longs, yeux blancs qui brillent
  pale: { faceless: true, glowEyes: '#ffffff', grin: true, headScale: [.82, 1.3, .9], skin: '#d8dad6', top: '#d8dad6', pants: '#d8dad6', shoes: '#cfd1cc', stretch: 1.6, scale: 1.1 },
  // Le casque : livreur à casque intégral noir, visière miroir
  casque: { helmet: '#0e0e12', top: '#2a2a30', jacket: '#0e0e12', pants: '#14141a', shoes: '#0a0a0a', backpack: '#e8a21a' },
  // L'ombre : silhouette noire, yeux rouges
  ombre: { faceless: true, glowEyes: '#ff2a1a', skin: '#050507', top: '#050507', pants: '#050507', shoes: '#050507', hoodUp: '#050507', stretch: 1.2 },
};
export function hero(world, kind, extra = {}) { return person(world, Object.assign({}, HEROS[kind], extra)); }
export function creature(world, kind, extra = {}) { return person(world, Object.assign({}, CREATURES[kind], extra)); }

// ---------- Format horreur-comédie : héros blasé + légendes ----------
HEROS.blase = { hair: 'spiky', hairCol: '#121214', skin: '#efc9a6', eyes: 'bored', earring: true, toothpick: true, top: '#17181f', jacket: '#17181f', pants: '#17181f', shoes: '#1a1a1a' };
HEROS.blaseCasual = { hair: 'spiky', hairCol: '#121214', skin: '#efc9a6', eyes: 'bored', earring: true, toothpick: true, top: '#1c1c22', jacket: '#7a9a3a', pants: '#26262c', shoes: '#111' };
// Teke Teke : buste seul qui rampe sur les coudes, cheveux noirs, sourire géant
CREATURES.tekeTeke = { faceless: true, grin: true, glowEyes: '#e8e0d0', headScale: [1, 1.05, 1], skin: '#e4e0da', hairCurtain: 'open', top: '#1c1d2c', pants: '#1c1d2c', shoes: '#1c1d2c', noLegs: true };
// Le siffleur : 3 m, chapeau, sac d'os, sourire
CREATURES.siffleur = { faceless: true, grin: true, glowEyes: '#ff3a2a', headScale: [.8, 1.25, .85], skin: '#cfc8bc', fedora: true, top: '#4a4a52', pants: '#3a3a42', shoes: '#222', stretch: 1.9, scale: 1.3, bag: '#8a5a2a' };
// La femme au masque : manteau rouge, masque blanc, longs cheveux, ciseaux
CREATURES.masque = { faceless: true, glowEyes: '#f2e8c0', skin: '#e9e2d8', hair: 'long', hairCol: '#0c0c12', dress: '#b3262e', top: '#b3262e', pants: '#e9e2d8', shoes: '#111', surgicalMask: true, scissors: true, stretch: 1.1 };
// L'auto-stoppeuse : robe blanche, cheveux noirs, visage creusé
CREATURES.autoStoppeuse = { faceless: true, grin: true, glowEyes: '#ffd060', skin: '#d8d6d0', hair: 'long', hairCol: '#08080c', dress: '#ecebe4', top: '#ecebe4', pants: '#d8d6d0', shoes: '#d8d6d0' };

// Quai de gare / station (orienté selon -Z) : sol carrelé, bande podotactile jaune, voie, piliers, néons, panneaux
export function platform(world, o = {}) {
  const g = new THREE.Group(), L = o.length || 40;
  const floor = box(8, .2, L, M('#4a4e58', { roughness: .4, metalness: .1 })); floor.position.set(-2, -.1, -L / 2 + 6); g.add(floor);
  const strip = box(.5, .01, L, M('#e8c230', { roughness: .6 })); strip.position.set(1.6, .005, -L / 2 + 6); g.add(strip);
  const track = box(6, .1, L, M('#141418')); track.position.set(5, -1.2, -L / 2 + 6); g.add(track);
  for (const x of [3.6, 5.6]) { const r = box(.12, .12, L, M('#8a8c94', { metalness: .8, roughness: .3 })); r.position.set(x, -1.05, -L / 2 + 6); g.add(r); }
  const wall = box(.3, 5, L, M('#2a5a6a', { roughness: .8 })); wall.position.set(-6, 2.4, -L / 2 + 6); g.add(wall);
  for (let z = 4; z > -L + 6; z -= 6) {
    const pil = box(.5, 5, .5, M('#cfd4dc')); pil.position.set(-1, 2.5, z); g.add(pil);
    const neon = box(.25, .08, 2.4, new THREE.MeshBasicMaterial({ color: '#e8f4ff' })); neon.position.set(-1, 4.6, z - 3); g.add(neon);
    const Lt = new THREE.PointLight('#cfe6ff', 10, 9, 1.6); Lt.position.set(-1, 4.3, z - 3); g.add(Lt);
  }
  const board = sign(o.board || 'DÉPARTS  23:48', 3, .7, { bg: '#0b0e14', color: '#ffb21a', size: 110, intensity: 1.2 }); board.position.set(-5.84, 3.2, -4); board.rotation.y = Math.PI / 2; g.add(board);
  const exit = sign(o.exit || '← SORTIE OUEST', 2.6, .6, { bg: '#1a2a3a', color: '#ffffff', size: 110, intensity: .9 }); exit.position.set(-1, 3.8, -1.2); g.add(exit);
  // distributeurs
  for (let i = 0; i < 3; i++) { const vm = box(.9, 2, .7, M(['#d8e4f0', '#c8d4e0', '#e0e8f0'][i], { emissive: '#203040', emissiveIntensity: .4 })); vm.position.set(-5.4, 1, 2 - i * 1); g.add(vm); }
  world.scene.add(g); return g;
}

// ---------- Décor : OUED marocain de nuit (rivière, rochers, roseaux, palmiers, ksar au loin, lune) ----------
export function oued(world, o = {}) {
  const g = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), M('#3a3226', { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  // rivière (bande réfléchissante qui serpente selon z)
  const water = new Reflector(new THREE.PlaneGeometry(7, 120), { textureWidth: 540, textureHeight: 960, color: '#4a5a78' }); water.rotation.x = -Math.PI / 2; water.position.set(o.riverX ?? -3, .02, -30); g.add(water);
  const tint = new THREE.Mesh(new THREE.PlaneGeometry(7, 120), M('#0c1a2a', { roughness: .1, metalness: .3, transparent: true, opacity: .55 })); tint.rotation.x = -Math.PI / 2; tint.position.set(o.riverX ?? -3, .03, -30); g.add(tint);
  for (const sd of [-1, 1]) { const bank = new THREE.Mesh(new THREE.PlaneGeometry(.8, 120), M('#2a2418', { roughness: 1 })); bank.rotation.x = -Math.PI / 2; bank.position.set((o.riverX ?? -3) + sd * 3.7, .025, -30); g.add(bank); }
  // rochers
  for (let i = 0; i < 26; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.3 + rnd() * .9, 0), M(['#6a5e4e', '#5a5044', '#7a6c58'][i % 3], { roughness: .95, flatShading: true })); r.position.set((rnd() - .5) * 26, .1, -rnd() * 50 + 8); r.scale.y = .6 + rnd() * .5; r.castShadow = r.receiveShadow = true; g.add(r); }
  const seat = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), M('#7a6c58', { roughness: .95, flatShading: true })); seat.position.set(o.rockX ?? 1.2, .35, o.rockZ ?? 0); seat.scale.set(1.3, .65, 1); seat.castShadow = seat.receiveShadow = true; g.add(seat);
  // roseaux
  const reedM = M('#3a4a2a', { roughness: .9 });
  for (let c = 0; c < 22; c++) { const cx = (o.riverX ?? -3) + (rnd() < .5 ? -1 : 1) * (3.4 + rnd() * 1.4), cz = -rnd() * 45 + 8; for (let k = 0; k < 7; k++) { const h = 1 + rnd() * 1.4; const rd = new THREE.Mesh(new THREE.ConeGeometry(.025, h, 4), reedM); rd.position.set(cx + (rnd() - .5) * .6, h / 2, cz + (rnd() - .5) * .6); rd.rotation.set((rnd() - .5) * .3, 0, (rnd() - .5) * .3); g.add(rd); } }
  // palmiers
  for (let i = 0; i < 9; i++) { const pg = new THREE.Group(), h = 5 + rnd() * 3; for (let k = 0; k < 8; k++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(.16 - k * .008, .19 - k * .008, h / 8, 7), M('#5a4430', { flatShading: true })); seg.position.set(Math.sin(k * .2) * k * .06, h / 16 + k * h / 8, 0); pg.add(seg); }
    for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.PlaneGeometry(.5, 2.6), M('#2a3a22', { side: THREE.DoubleSide })); lf.position.set(Math.cos(k / 7 * Math.PI * 2) * 1.1, h, Math.sin(k / 7 * Math.PI * 2) * 1.1); lf.rotation.set(-1.0, k / 7 * Math.PI * 2, 0); lf.lookAt(0, h - 1.5, 0); pg.add(lf); }
    pg.position.set((rnd() < .5 ? -1 : 1) * (8 + rnd() * 8), 0, -rnd() * 40 - 4); g.add(pg); }
  // ksar au loin (silhouettes) + quelques fenêtres
  for (let i = 0; i < 12; i++) { const w = 3 + rnd() * 4, h = 3 + rnd() * 5; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3), M('#2a2230', { roughness: 1 })); b.position.set(-30 + i * 5.5 + rnd() * 2, h / 2, -55 - rnd() * 6); g.add(b);
    if (rnd() < .6) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(.5, .7), new THREE.MeshBasicMaterial({ color: '#ffb84a' })); wn.position.set(b.position.x + (rnd() - .5) * w * .6, h * .6, b.position.z + 1.51); g.add(wn); } }
  // lune
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#f6f0d8' })); moon.position.set(o.moonX ?? 14, 26, -80); g.add(moon);
  const ml = new THREE.PointLight('#bcd0ff', 40, 120, 1.2); ml.position.set(14, 30, -60); g.add(ml);
  world.scene.add(g); return g;
}
