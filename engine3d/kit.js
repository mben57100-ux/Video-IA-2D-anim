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
  if (o.apron) { const ap = new THREE.Mesh(new THREE.CapsuleGeometry(.235, .36, 6, 16, 0, Math.PI), M(o.apron)); ap.position.set(0, .26, .01); ap.rotation.y = -Math.PI / 2; ap.scale.set(1, 1.1, 1); hips.add(ap); }
  const neck = new THREE.Group(); neck.position.y = .72; hips.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.38, 32, 24), o.hood ? M('#0a0a0e') : skinM); head.position.y = .38; head.castShadow = true; neck.add(head);
  const face = new THREE.Group(); face.position.y = .38; neck.add(face);
  if (o.smile) {
    const mask = new THREE.Mesh(new THREE.SphereGeometry(.33, 32, 24, -Math.PI / 2 - .9, 1.8, .5, 2.2), M('#e8ecf6', { roughness: .4, emissive: '#2a3a6a', emissiveIntensity: .3 })); mask.position.z = .08; face.add(mask);
    for (const x of [-.12, .12]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({ color: '#05060a' })); e.position.set(x, .06, .37); e.scale.set(1, 1.3, .4); face.add(e); }
    const grin = new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 8, 24, Math.PI), new THREE.MeshBasicMaterial({ color: '#05060a' })); grin.position.set(0, -.08, .36); grin.rotation.z = Math.PI; face.add(grin);
  } else {
    const eyeM = new THREE.MeshStandardMaterial({ color: '#111', roughness: .3 });
    for (const x of [-.12, .12]) {
      if (o.eyes === 'big') { const w = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), M('#fff', { roughness: .3 })); w.position.set(x, .02, .33); w.scale.z = .5; face.add(w); const p = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 8), eyeM); p.position.set(x, .02, .37); face.add(p); }
      else { const e = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 8), eyeM); e.position.set(x, .02, .355); e.scale.set(1, 1.3, .6); face.add(e); }
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(.04, .012, 6, 12, Math.PI), new THREE.MeshBasicMaterial({ color: '#4a2a22' })); mouth.position.set(0, -.14, .35); mouth.rotation.z = Math.PI; face.add(mouth); root.userData.mouth = mouth;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), skinM); nose.position.set(0, -.04, .38); face.add(nose);
    if (o.glasses) for (const x of [-.13, .13]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.075, .012, 6, 20), M('#2a1a10')); r.position.set(x, .02, .37); face.add(r); }
    if (o.mustache) { const mu = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .14, 4, 8), M(o.mustache === true ? '#7a7a7a' : o.mustache)); mu.rotation.z = Math.PI / 2; mu.position.set(0, -.08, .37); face.add(mu); }
  }
  for (const x of [-.37, .37]) { if (o.hood || o.hat === 'beanie') break; const ear = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), skinM); ear.position.set(x, .38, 0); neck.add(ear); }
  if (o.hat === 'beanie') {
    const b = new THREE.Mesh(new THREE.SphereGeometry(.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(o.hatCol || '#c4222e', { roughness: 1 })); b.position.y = .44; b.scale.y = 1.15; neck.add(b);
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(.405, .405, .16, 32, 1, true), M(shadeHex(o.hatCol || '#c4222e', -.06), { roughness: 1, side: THREE.DoubleSide })); fold.position.y = .48; neck.add(fold);
    for (let i = 0; i < 24; i++) { const rib = new THREE.Mesh(new THREE.BoxGeometry(.012, .16, .02), M(shadeHex(o.hatCol || '#c4222e', -.15))); const a = i / 24 * Math.PI * 2; rib.position.set(Math.sin(a) * .41, .48, Math.cos(a) * .41); rib.rotation.y = a; neck.add(rib); }
  }
  if (o.hair === 'grey' || o.hair === 'short') { const hc = o.hairCol || (o.hair === 'grey' ? '#c8c8c8' : '#2a1d16'); for (const x of [-.3, .3]) { const h = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 10), M(hc)); h.position.set(x, .44, -.05); neck.add(h); } if (o.hair === 'short') { const c = new THREE.Mesh(new THREE.SphereGeometry(.39, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), M(hc)); c.position.y = .4; neck.add(c); } }
  if (o.hood) { const hd = new THREE.Mesh(new THREE.SphereGeometry(.45, 24, 16, 0, Math.PI * 2, 0, Math.PI * .75), M(o.hood, { roughness: 1 })); hd.position.y = .4; hd.rotation.x = -.3; neck.add(hd); }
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
  root.scale.setScalar(s); world.scene.add(root);
  const api = {
    group: root, head, neck, arms, legs, hips,
    // pose procédurale : mode 'idle'|'walk'|'run'|'phone'|'point'|'knock'|'fall'|'kneel'|'armsOut'
    pose(t, mode = 'idle', k = {}) {
      const ph = t * (mode === 'run' ? 11 : 6.5), a = mode === 'run' ? .9 : mode === 'walk' ? .5 : 0;
      hips.position.y = .78 + (a ? Math.abs(Math.sin(ph)) * .06 * (mode === 'run' ? 1.4 : 1) : Math.sin(t * 2) * .006);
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
      if (root.userData.mouth && k.talk) root.userData.mouth.scale.y = 1 + Math.abs(Math.sin(t * 18)) * 2;
    },
    place(x, z, rotY = 0) { root.position.set(x, o.onSidewalk ? .16 : 0, z); root.rotation.y = rotY; },
  };
  return api;
}
