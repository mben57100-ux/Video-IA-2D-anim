// =====================================================================
//  ZK3D — décors « neige » pour l'épisode Wendigo
//  - foret(world)  : forêt de sapins enneigés la nuit (lune, brume au sol, neige qui tombe, traces de pas)
//  - maison(world) : cuisine/salle à manger chaude, fenêtre sur la nuit enneigée (Zeyro dehors)
//  - wendigo(world): créature procédurale (crâne de cerf, bois, côtes, bras interminables)
//  Unités : 1 = 1 m. Les personnages regardent vers +Z.
// =====================================================================
import { THREE, rnd, seed, clamp, lerp } from './zk3d.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .75, metalness: 0 }, o));
const shadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  if (rep) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rep[0], rep[1]); }
  return tx;
}
function dataTex(w, h, draw, rep) { const t = canvasTex(w, h, draw, rep); t.colorSpace = THREE.NoColorSpace; return t; }
const noise2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(noise2(xi, yi), noise2(xi + 1, yi), u), lerp(noise2(xi, yi + 1), noise2(xi + 1, yi + 1), u), v); }
const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.1, y * 2.1) * .3 + vnoise(x * 4.3, y * 4.3) * .15;
const softDot = (n = 64) => canvasTex(n, n, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });

// ----------------------------------------------------------------- neige qui tombe
export function neigeQuiTombe(world, o = {}) {
  const N = o.n ?? 2600, box = o.box || [14, 9, 30], z0 = o.z0 ?? 6, base = [];
  const pos = new Float32Array(N * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  for (let i = 0; i < N; i++) base.push([(rnd() - .5) * box[0], rnd() * box[1], z0 - rnd() * box[2], .35 + rnd() * .5, rnd() * 6.28]);
  const m = new THREE.PointsMaterial({ map: softDot(), size: o.size ?? .045, transparent: true, depthWrite: false, opacity: o.opacity ?? .95, color: o.color || '#eef4ff', sizeAttenuation: true });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; (o.parent || world.scene).add(pts);
  const off = new THREE.Vector3();
  world.onUpdate(t => {
    for (let i = 0; i < N; i++) { const b = base[i], y = ((b[1] - t * b[3]) % box[1] + box[1]) % box[1];
      pos[i * 3] = b[0] + Math.sin(t * .7 + b[4]) * .35 + t * (o.vent ?? .25) % box[0] + off.x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = b[2] + off.z; }
    g.attributes.position.needsUpdate = true;
  });
  return { points: pts, follow(x, z) { off.set(x, 0, z); } };
}

// ----------------------------------------------------------------- sapin enneigé (géométries fusionnées)
function sapinGeos() {
  const tiers = [], snows = [];
  const N = 6;
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), r = lerp(1.25, .32, k), h = lerp(1.35, .75, k), y = .7 + i * .62;
    const c = new THREE.ConeGeometry(r, h, 9, 3); const p = c.attributes.position;
    for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), d = Math.hypot(p.getX(j), p.getZ(j)); const w = 1 + .16 * Math.sin(a * 9 + i) * (d / r); p.setX(j, p.getX(j) * w); p.setZ(j, p.getZ(j) * w); if (p.getY(j) < -h / 2 + .01) p.setY(j, p.getY(j) - .12 * Math.abs(Math.sin(a * 9 + i))); }
    c.translate(0, y + h / 2, 0); c.computeVertexNormals(); tiers.push(c);
    const s = new THREE.ConeGeometry(r * .82, h * .55, 9, 2); const q = s.attributes.position;
    for (let j = 0; j < q.count; j++) { const a = Math.atan2(q.getZ(j), q.getX(j)); if (q.getY(j) < -h * .27) q.setY(j, q.getY(j) + .06 * Math.sin(a * 5 + i * 2)); }
    s.translate(0, y + h * .74, 0); s.computeVertexNormals(); snows.push(s);
  }
  const trunk = new THREE.CylinderGeometry(.09, .16, 1.2, 8); trunk.translate(0, .6, 0);
  return { leaf: mergeGeometries(tiers), snow: mergeGeometries(snows), trunk };
}

// ----------------------------------------------------------------- forêt enneigée
export function foret(world, o = {}) {
  seed(o.seed || 777);
  const toon = o.style !== 'realiste';
  if (toon) { o = Object.assign({ ciel: '#1d3557', brumeCol: '#2f5379', brume: .016 }, o); world.fin.uniforms.grain.value = 0; world.fin.uniforms.vign.value = .32; world.bloom.strength = .35; world.renderer.toneMappingExposure = 1.15; }
  const scene = world.scene, S = o.groupe || scene, L = o.length || 70, clearW = o.clairiere ?? 2.4;
  const ambiance = () => { scene.background = new THREE.Color(o.ciel || '#0b1630'); scene.fog = new THREE.FogExp2(o.brumeCol || '#1b2c4c', o.brume ?? .055); }; ambiance();
  // ciel : dégradé + étoiles + lune
  const skyTex = canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); if (toon) { gr.addColorStop(0, '#0e1d3a'); gr.addColorStop(.5, '#24497a'); gr.addColorStop(.66, '#4f7fae'); gr.addColorStop(1, '#2f5379'); } else { gr.addColorStop(0, '#03060f'); gr.addColorStop(.45, '#0c1a36'); gr.addColorStop(.62, '#2a4470'); gr.addColorStop(1, '#16243e'); } g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { const y = rnd() * h * .55; g.fillStyle = `rgba(220,230,255,${.2 + rnd() * .7 * (1 - y / h)})`; g.fillRect(rnd() * w, y, rnd() < .1 ? 2 : 1, rnd() < .1 ? 2 : 1); }
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })); S.add(sky);
  const moonPos = new THREE.Vector3(-30, 48, -120);
  const moonM = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w * .45, w * .45, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, '#fbfcff'); gr.addColorStop(.85, '#dfe6f5'); gr.addColorStop(1, '#c0cae0'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 1, 0, 7); g.fill();
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(150,160,190,${.15 + rnd() * .2})`; g.beginPath(); g.arc(w * (.2 + rnd() * .6), w * (.2 + rnd() * .6), 6 + rnd() * 22, 0, 7); g.fill(); } }), transparent: true, fog: false, toneMapped: false }));
  moonM.material.color.setScalar(1.6); moonM.position.copy(moonPos); moonM.lookAt(0, 0, 0); S.add(moonM);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot(128), color: '#8fb0ff', transparent: true, opacity: .45, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(32, 32, 1); halo.material.opacity = .3; halo.position.copy(moonPos).multiplyScalar(.995); S.add(halo);

  // sol enneigé (bosses + trace piétinée au centre)
  const snowCol = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e8eef8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < .5 ? `rgba(255,255,255,${rnd() * .5})` : `rgba(150,170,210,${rnd() * .12})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [10, 14]);
  const snowN = dataTex(256, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = fbm(x / 18, y / 18), b = fbm((x + 1) / 18, y / 18), c = fbm(x / 18, (y + 1) / 18), i = (y * w + x) * 4;
    im.data[i] = 128 + (a - b) * 900; im.data[i + 1] = 128 + (a - c) * 900; im.data[i + 2] = 255; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }, [14, 20]);
  const gw = 60, gl = L + 30, gg = new THREE.PlaneGeometry(gw, gl, 150, 220); gg.rotateX(-Math.PI / 2);
  const gp = gg.attributes.position;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i);
    let y = (fbm(x * .25 + 10, z * .25) - .5) * .9 + Math.max(0, Math.abs(x) - 6) * .06;
    const path = Math.exp(-Math.pow(x / 1.1, 2)); y -= path * .07; gp.setY(i, Math.max(y, -.4)); }
  gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, toon ? new THREE.MeshStandardMaterial({ color: '#dfeaf8', roughness: .95, flatShading: true }) : new THREE.MeshStandardMaterial({ map: snowCol, normalMap: snowN, normalScale: new THREE.Vector2(.6, .6), roughness: .88, color: '#f4f8ff' }));
  ground.position.z = -L / 2 + 8; ground.receiveShadow = true; S.add(ground);
  const solY = (x, z) => { const zz = z - ground.position.z; let y = (fbm(x * .25 + 10, zz * .25) - .5) * .9 + Math.max(0, Math.abs(x) - 6) * .06; y -= Math.exp(-Math.pow(x / 1.1, 2)) * .07; return Math.max(y, -.4); };

  // traces de pas dans la neige
  const fpTex = canvasTex(64, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .38, 2, w / 2, h * .38, w * .5); gr.addColorStop(0, 'rgba(70,90,140,.55)'); gr.addColorStop(1, 'rgba(70,90,140,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, h * .38, w * .42, h * .3, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, h * .78, w * .32, h * .17, 0, 0, 7); g.fill(); });
  const fpM = new THREE.MeshBasicMaterial({ map: fpTex, transparent: true, depthWrite: false, color: '#ffffff' });
  for (let z = 6; z > -L + 10; z -= .42) for (const sd of [-1, 1]) { if ((Math.round(z / .42) % 2 === 0) !== (sd > 0)) continue;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.16, .3), fpM); f.rotation.x = -Math.PI / 2; f.rotation.z = (rnd() - .5) * .25; f.position.set(sd * .14 + Math.sin(z * .3) * .2, solY(0, z) + .012, z); S.add(f); }

  // sapins (instanciés)
  const G = sapinGeos();
  const leafM = std(toon ? '#2c6b68' : '#1d3a32', { roughness: .85, flatShading: toon }), snowM = std('#eef3fb', { roughness: .8, flatShading: toon }), trunkM = std(toon ? '#5a3b2a' : '#3a2a20', { roughness: .95, flatShading: toon });
  const spots = [];
  for (let z = 10; z > -L - 10; z -= .9) for (let k = 0; k < 7; k++) {
    const sd = rnd() < .5 ? -1 : 1, x = sd * (clearW + .6 + Math.pow(rnd(), 1.4) * 18);
    if (rnd() < .45) spots.push([x, z + (rnd() - .5) * .8, .75 + rnd() * .9, rnd() * 6.28]);
  }
  const n = spots.length, I = [new THREE.InstancedMesh(G.leaf, leafM, n), new THREE.InstancedMesh(G.snow, snowM, n), new THREE.InstancedMesh(G.trunk, trunkM, n)];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color();
  spots.forEach(([x, z, s, r], i) => { q.setFromEuler(new THREE.Euler((rnd() - .5) * .04, r, (rnd() - .5) * .04)); sc.set(s, s * (1 + (rnd() - .5) * .3), s); ps.set(x, solY(x, z) - .15, z); m4.compose(ps, q, sc);
    for (const im of I) im.setMatrixAt(i, m4); I[0].setColorAt(i, toon ? col.setHSL(.46 + rnd() * .05, .35 + rnd() * .15, .5 + rnd() * .15) : col.setHSL(.42 + rnd() * .06, .3 + rnd() * .15, .28 + rnd() * .1)); });
  for (const im of I) { im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; S.add(im); }

  // arbres morts (branches tordues) près du chemin
  const deadM = std('#2a2622', { roughness: 1 });
  function deadTree(x, z, h) {
    const grp = new THREE.Group();
    const branch = (p0, dir, len, r, depth) => {
      const p1 = p0.clone().addScaledVector(dir, len), mid = p0.clone().lerp(p1, .5).add(new THREE.Vector3((rnd() - .5) * .3 * len, 0, (rnd() - .5) * .3 * len));
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, mid, p1), 6, r, 5), deadM));
      if (depth > 0) for (let i = 0; i < 2 + (rnd() < .5); i++) { const d = dir.clone().add(new THREE.Vector3((rnd() - .5) * 1.4, rnd() * .5, (rnd() - .5) * 1.4)).normalize(); branch(p1, d, len * (.5 + rnd() * .2), r * .62, depth - 1); }
    };
    branch(new THREE.Vector3(0, -.2, 0), new THREE.Vector3(0, 1, 0), h * .5, .1, 3);
    grp.position.set(x, solY(x, z), z); grp.rotation.y = rnd() * 6; shadow(grp); S.add(grp); return grp;
  }
  for (let i = 0; i < 9; i++) { const sd = i % 2 ? 1 : -1; deadTree(sd * (clearW + .3 + rnd() * 2.5), 2 - i * 6 - rnd() * 3, 3.5 + rnd() * 2.5); }
  // rochers enneigés
  for (let i = 0; i < 24; i++) { const sd = rnd() < .5 ? -1 : 1, x = sd * (1.6 + rnd() * 6), z = 6 - rnd() * (L - 10), s = .2 + rnd() * .5;
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, toon ? 0 : 1), std(toon ? '#5d6a80' : '#4a4e58', { roughness: .95, flatShading: toon })); r.scale.set(1.3, .7, 1); r.position.set(x, solY(x, z) + s * .2, z); r.rotation.y = rnd() * 6; shadow(r); S.add(r);
    const c = new THREE.Mesh(new THREE.SphereGeometry(s * 1.02, 16, 8, 0, 6.29, 0, 1.1), snowM); c.scale.set(1.3, .55, 1); c.position.copy(r.position); c.position.y += s * .12; S.add(c); }

  // lumières
  const hemi = toon ? new THREE.HemisphereLight('#9cc4f0', '#3a5378', 1.7) : new THREE.HemisphereLight('#7f9cd8', '#1a2236', .9); S.add(hemi);
  const moon = new THREE.DirectionalLight(toon ? '#d6e4ff' : '#b8ccff', toon ? 1.7 : 1.4); moon.position.set(-6, 14, -10); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); moon.shadow.bias = -.0005; moon.shadow.normalBias = .02; S.add(moon, moon.target);

  // brume au sol (plans additifs qui dérivent)
  const mistTex = softDot(256), mists = [];
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshBasicMaterial({ map: mistTex, color: '#9fb6e0', transparent: true, opacity: (.12 + rnd() * .1) * (toon ? .35 : 1), depthWrite: false }));
    m.position.set((rnd() - .5) * 16, .35 + rnd() * .6, 8 - rnd() * (L + 10)); m.userData.v = (rnd() - .5) * .25; S.add(m); mists.push(m); }
  if (toon) {
    const postM = std('#4a3222', { flatShading: true }), glowM = new THREE.MeshBasicMaterial({ color: '#ffc477', toneMapped: false });
    for (let i = 0; i < 6; i++) { const z = 3 - i * 9, x = (i % 2 ? 1 : -1) * 1.9, g = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 1.9, 6), postM); post.position.y = .95; g.add(post);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.4, .05, .05), postM); arm.position.set(-Math.sign(x) * .17, 1.85, 0); g.add(arm);
      const lan = new THREE.Mesh(new THREE.BoxGeometry(.16, .22, .16), glowM); lan.material.color.setScalar(1).multiply(new THREE.Color('#ffc477')); lan.position.set(-Math.sign(x) * .33, 1.7, 0); g.add(lan);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(.15, .1, 4), postM); cap.rotation.y = Math.PI / 4; cap.position.set(-Math.sign(x) * .33, 1.86, 0); g.add(cap);
      if (i < 3) { const L2 = new THREE.PointLight('#ffb760', 5, 7, 1.6); L2.position.set(-Math.sign(x) * .33, 1.6, 0); g.add(L2); }
      g.position.set(x, solY(x, z) - .05, z); shadow(g); S.add(g); }
  }
  const snow = neigeQuiTombe(world, { n: o.neige ?? 2600, parent: S });
  mists.forEach(m => m.userData.o = m.material.opacity * .55);
  const wp = new THREE.Vector3();
  world.onUpdate(t => { for (const m of mists) { m.position.x = ((m.userData.x0 ??= m.position.x) + t * m.userData.v + 30) % 20 - 10; m.quaternion.copy(world.camera.quaternion);
    m.getWorldPosition(wp); const d = wp.distanceTo(world.camera.position); m.material.opacity = m.userData.o * clamp((d - 3) / 5); } });
  return { moon, solY, snow, hemi, ambiance, follow(x, z) { moon.position.set(x - 6, 14, z - 10); moon.target.position.set(x, 0, z); snow.follow(x, z); } };
}

// ----------------------------------------------------------------- maison (cuisine chaude + fenêtre sur la neige)
export function maison(world, o = {}) {
  seed(o.seed || 99);
  const scene = world.scene, S = o.groupe || scene;
  const ambiance = () => { scene.background = new THREE.Color('#0b1426'); scene.fog = new THREE.FogExp2('#14223c', .035); }; ambiance();
  const RW = 6, RD = 6, RH = 2.8, zWin = -RD / 2;
  // textures
  const wallTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d9b98c'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(160,110,60,.25)'; g.fillRect(x, 0, 6, h); g.fillStyle = 'rgba(255,240,210,.18)'; g.fillRect(x + 30, 0, 3, h); }
    for (let y = 20; y < h; y += 64) for (let x = 32; x < w; x += 64) { g.fillStyle = 'rgba(150,80,50,.35)'; g.beginPath(); g.arc(x, y + (x % 128 ? 32 : 0), 5, 0, 7); g.fill(); } }, [5, 2]);
  const woodTex = canvasTex(512, 512, (g, w, h) => { for (let y = 0; y < h; y += 32) { const c = 90 + rnd() * 40; g.fillStyle = `rgb(${c + 50},${c},${c * .55})`; g.fillRect(0, y, w, 32); g.fillStyle = 'rgba(40,20,10,.5)'; g.fillRect(0, y, w, 2);
    for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(60,30,15,${rnd() * .25})`; g.beginPath(); const yy = y + rnd() * 30; g.moveTo(rnd() * w, yy); g.lineTo(rnd() * w, yy + (rnd() - .5) * 4); g.stroke(); } const off = rnd() * w; g.fillStyle = 'rgba(40,20,10,.5)'; g.fillRect(off, y, 2, 32); } }, [4, 4]);
  const tileTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#eae4d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9c0ac'; for (let i = 0; i <= 4; i++) { g.fillRect(i * 64 - 1, 0, 3, h); g.fillRect(0, i * 64 - 1, w, 3); } }, [6, 2]);
  const clothTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f3ede2'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(190,40,40,.55)'; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 32, 0, 32, h); g.fillRect(0, i * 32, w, 32); } }, [3, 3]);
  const sidingTex = canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) { g.fillStyle = y % 64 ? '#6a3428' : '#5e2e24'; g.fillRect(0, y, w, 32); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, y + 29, w, 3); } }, [6, 9]);
  const wallM = std('#ffffff', { map: wallTex, roughness: .9 });
  // sol + plafond + murs (le mur du fond a un trou pour la fenêtre)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), std('#ffffff', { map: woodTex, roughness: .6 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), std('#e8dcc8')); ceil.rotation.x = Math.PI / 2; ceil.position.y = RH; S.add(ceil);
  const wall = (w, h, x, y, z, ry, m = wallM) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; S.add(p); return p; };
  wall(RD, RH, -RW / 2, RH / 2, 0, Math.PI / 2); wall(RD, RH, RW / 2, RH / 2, 0, -Math.PI / 2); wall(RW, RH, 0, RH / 2, RD / 2, Math.PI);
  const wx = [-.85, .85], wy = [.95, 2.15];
  wall((RW / 2 + wx[0]), RH, (-RW / 2 + wx[0]) / 2, RH / 2, zWin, 0); wall((RW / 2 - wx[1]), RH, (RW / 2 + wx[1]) / 2, RH / 2, zWin, 0);
  wall(wx[1] - wx[0], wy[0], 0, wy[0] / 2, zWin, 0); wall(wx[1] - wx[0], RH - wy[1], 0, (RH + wy[1]) / 2, zWin, 0);
  // façade extérieure (bardage) + neige sur le rebord
  const sidM = std('#ffffff', { map: sidingTex, roughness: .9 }), outer = new THREE.Group();
  const ow = (w, h, x, y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sidM); p.position.set(x, y, zWin - .2); p.rotation.y = Math.PI; outer.add(p); };
  ow(4, 4, -2.85, 2); ow(4, 4, 2.85, 2); ow(1.7, .95, 0, .475); ow(1.7, 1.85, 0, 3.075); S.add(outer);
  const sideW = new THREE.Mesh(new THREE.BoxGeometry(.2, 4, .2), sidM); for (const sx of [-4.85, 4.85]) { const s2 = sideW.clone(); s2.position.set(sx, 2, zWin - .1); S.add(s2); }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(10, .25, 2.4), std('#2b1f1c')); roof.position.set(0, 4.1, zWin - .9); roof.rotation.x = .25; S.add(roof);
  const roofSnow = new THREE.Mesh(new RoundedBoxGeometry(10.1, .3, 2.45, 3, .12), std('#f2f6fd')); roofSnow.position.set(0, 4.3, zWin - .85); roofSnow.rotation.x = .25; S.add(roofSnow);
  // cadre de fenêtre + vitre + croisillon + neige sur le rebord
  const frameM = std('#f4efe6', { roughness: .5 });
  const fr = (w, h, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .28), frameM); b.position.set(x, y, zWin - .1); b.castShadow = true; S.add(b); };
  fr(1.86, .1, 0, wy[0]); fr(1.86, .1, 0, wy[1]); fr(.1, 1.3, wx[0], 1.55); fr(.1, 1.3, wx[1], 1.55); fr(.06, 1.2, 0, 1.55); fr(1.7, .06, 0, 1.55);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(2.1, .06, .45), frameM); sill.position.set(0, wy[0] - .03, zWin + .12); S.add(sill);
  const sillSnow = new THREE.Mesh(new RoundedBoxGeometry(1.9, .14, .3, 3, .06), std('#f2f6fd')); sillSnow.position.set(0, wy[0] - .02, zWin - .36); S.add(sillSnow);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.2), new THREE.MeshPhysicalMaterial({ color: '#9fb8d8', transparent: true, opacity: .14, roughness: .05, metalness: 0, depthWrite: false }));
  glass.position.set(0, 1.55, zWin - .1); S.add(glass);
  // givre dans les coins de la vitre
  const frost = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 360, (g, w, h) => { for (let i = 0; i < 1400; i++) { const cx = rnd() < .5 ? 0 : w, cy = rnd() < .5 ? 0 : h, a = rnd() * 6.28, r = Math.pow(rnd(), 2) * 150; g.fillStyle = `rgba(230,240,255,${.25 * (1 - r / 150)})`; g.fillRect(cx + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r, 2, 2); } }), transparent: true, depthWrite: false }));
  frost.position.set(0, 1.55, zWin - .09); S.add(frost);
  // rideaux
  const curtTex = canvasTex(128, 256, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 150 + Math.sin(x / 6) * 40; g.fillStyle = `rgb(${v + 40},${v * .45},${v * .35})`; g.fillRect(x, 0, 1, h); } });
  for (const sd of [-1, 1]) { const cg = new THREE.PlaneGeometry(.55, 1.9, 12, 1), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 22) * .04); cg.computeVertexNormals();
    const c = new THREE.Mesh(cg, std('#ffffff', { map: curtTex, side: THREE.DoubleSide, roughness: .95 })); c.position.set(sd * 1.15, 1.5, zWin + .1); shadow(c); S.add(c); }
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 2.8, 8), std('#4a3020', { metalness: .4 })); rod.rotation.z = Math.PI / 2; rod.position.set(0, 2.42, zWin + .12); S.add(rod);

  // table + nappe + chaises + vaisselle + plat qui fume
  const table = new THREE.Group(), tw = 1.6, td = 1, th = .76;
  const top = new THREE.Mesh(new RoundedBoxGeometry(tw, .06, td, 3, .02), std('#6b4428', { roughness: .5 })); top.position.y = th; table.add(top);
  const nappe = new THREE.Mesh(new RoundedBoxGeometry(tw + .2, .02, td + .2, 2, .01), std('#ffffff', { map: clothTex, roughness: .9 })); nappe.position.y = th + .04; table.add(nappe);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.035, .03, th, 10), std('#5a3820')); l.position.set(sx * (tw / 2 - .1), th / 2, sz * (td / 2 - .1)); table.add(l); }
  const plate = (x, z) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.13, .1, .025, 28), std('#f7f5f0', { roughness: .25 })); p.position.set(x, th + .065, z); table.add(p);
    const fk = new THREE.Mesh(new THREE.BoxGeometry(.015, .006, .17), std('#c8ccd2', { metalness: .9, roughness: .25 })); fk.position.set(x + .17, th + .055, z); table.add(fk);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(.035, .03, .11, 16, 1, true), new THREE.MeshPhysicalMaterial({ color: '#dfefff', transparent: true, opacity: .35, roughness: .05 })); gl.position.set(x + .1, th + .11, z - .18 * Math.sign(z || 1)); table.add(gl); };
  plate(-.45, .3); plate(.45, .3); plate(-.45, -.3); plate(.45, -.3);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.2, .16, .16, 28), std('#b0402a', { roughness: .35 })); pot.position.set(0, th + .13, 0); table.add(pot);
  const food = new THREE.Mesh(new THREE.SphereGeometry(.19, 24, 12, 0, 6.29, 0, 1.2), std('#e2b45a', { roughness: .9 })); food.scale.y = .45; food.position.set(0, th + .2, 0); table.add(food);
  const bread = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .22, 6, 12), std('#c88a40')); bread.rotation.z = Math.PI / 2; bread.position.set(.3, th + .1, .02); table.add(bread);
  shadow(table); S.add(table);
  const steamTex = softDot(64), steams = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, color: '#ffffff', transparent: true, opacity: .2, depthWrite: false })); s.userData.p = rnd(); S.add(s); steams.push(s); }
  const chairs = [];
  const chair = (x, z, ry) => { const c = new THREE.Group(), m = std('#7a5030', { roughness: .6 });
    const seat = new THREE.Mesh(new RoundedBoxGeometry(.45, .05, .45, 2, .015), m); seat.position.y = .46; c.add(seat);
    const back = new THREE.Mesh(new RoundedBoxGeometry(.45, .55, .04, 2, .015), m); back.position.set(0, .74, -.21); c.add(back);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .46, 8), m); l.position.set(sx * .19, .23, sz * .19); c.add(l); }
    c.position.set(x, 0, z); c.rotation.y = ry; shadow(c); S.add(c); chairs.push(c); return c; };
  chair(0, -.85, 0); chair(-.55, .85, Math.PI); chair(.55, .85, Math.PI); chair(-1.15, 0, Math.PI / 2);
  // cuisine : plan de travail + placards + frigo (sans marque) + horloge + cadres
  const kM = std('#e9e2d2', { roughness: .45 }), ctM = std('#5c4a3a', { roughness: .4 });
  const counter = new THREE.Mesh(new RoundedBoxGeometry(.65, .9, 3.4, 2, .02), kM); counter.position.set(RW / 2 - .33, .45, .6); S.add(counter);
  const ctop = new THREE.Mesh(new RoundedBoxGeometry(.7, .05, 3.45, 2, .015), ctM); ctop.position.set(RW / 2 - .35, .92, .6); S.add(ctop);
  const backsplash = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .7), std('#ffffff', { map: tileTex, roughness: .3 })); backsplash.position.set(RW / 2 - .01, 1.3, .6); backsplash.rotation.y = -Math.PI / 2; S.add(backsplash);
  const upper = new THREE.Mesh(new RoundedBoxGeometry(.38, .7, 3.4, 2, .02), kM); upper.position.set(RW / 2 - .2, 2.1, .6); S.add(upper);
  for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.BoxGeometry(.02, .02, .14), std('#8a8a8a', { metalness: .8, roughness: .3 })); h.position.set(RW / 2 - .66, .78, -.8 + i * .7); S.add(h); }
  const fridge = new THREE.Mesh(new RoundedBoxGeometry(.75, 1.85, .7, 3, .05), std('#f2f2ee', { roughness: .3 })); fridge.position.set(RW / 2 - .4, .925, -2.4); S.add(fridge);
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14), std('#2f5a8a', { roughness: .3, metalness: .2 })); kettle.scale.y = .9; kettle.position.set(RW / 2 - .35, 1.05, 1.4); S.add(kettle);
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .04, 32), std('#ffffff', { map: canvasTex(128, 128, (g, w) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, w); g.strokeStyle = '#222'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(92, 70); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; g.fillStyle = '#222'; g.fillRect(64 + Math.cos(a) * 48 - 2, 64 + Math.sin(a) * 48 - 2, 4, 4); } }) }));
  clock.rotation.set(0, 0, -Math.PI / 2); clock.position.set(-RW / 2 + .03, 2.1, -.6); S.add(clock);
  const frame = (x, z, w, h, col) => { const f = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .03), std('#3a2414')); f.add(b);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w * .8, h * .8), std('#ffffff', { map: canvasTex(128, 128, (g, ww) => { const gr = g.createLinearGradient(0, 0, 0, ww); gr.addColorStop(0, col); gr.addColorStop(1, '#2a3a2a'); g.fillStyle = gr; g.fillRect(0, 0, ww, ww); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(64, 70, 22, 0, 7); g.fill(); g.fillRect(44, 88, 40, 40); }) })); pic.position.z = .02; f.add(pic);
    f.position.set(x, 1.7, z); f.rotation.y = Math.PI / 2; S.add(f); };
  frame(-RW / 2 + .02, .8, .5, .6, '#c8a070'); frame(-RW / 2 + .02, 1.6, .4, .5, '#8ab0d0');
  // suspension au-dessus de la table
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.32, .26, 32, 1, true), std('#2c4a3a', { side: THREE.DoubleSide, roughness: .5 })); shade.position.set(0, 1.95, 0); S.add(shade);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .7, 6), std('#111')); cord.position.set(0, 2.43, 0); S.add(cord);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff2cc', toneMapped: false })); bulb.material.color.setScalar(1.0); bulb.position.set(0, 1.85, 0); S.add(bulb);
  const lamp = new THREE.SpotLight('#ffcf8a', 2.2, 7, .95, .6, 1.6); lamp.position.set(0, 1.86, 0); lamp.target.position.set(0, 0, 0); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -.0005; S.add(lamp, lamp.target);
  const roomFill = new THREE.PointLight('#ffb070', .9, 8, 1.6); roomFill.position.set(1.5, 2.3, 1.5); S.add(roomFill);
  S.add(new THREE.HemisphereLight('#ffd9b0', '#3a2418', .25));
  const sideL = new THREE.PointLight('#ffc890', 2.2, 4, 1.5); sideL.position.set(-.4, 1.9, .9); S.add(sideL);

  // extérieur : sol enneigé, sapins, lune bleue, neige qui tombe, lumière chaude qui sort de la fenêtre
  const outG = new THREE.PlaneGeometry(40, 30, 80, 60); outG.rotateX(-Math.PI / 2); const op = outG.attributes.position;
  for (let i = 0; i < op.count; i++) op.setY(i, (fbm(op.getX(i) * .3, op.getZ(i) * .3) - .5) * .5 - .02);
  outG.computeVertexNormals();
  const outside = new THREE.Mesh(outG, std('#eef3fb', { roughness: .9 })); outside.position.set(0, 0, zWin - 15.2); outside.receiveShadow = true; S.add(outside);
  const SG = sapinGeos(), sapM = [std('#1d3a32', { roughness: .85 }), std('#eef3fb'), std('#3a2a20')];
  for (let i = 0; i < 26; i++) { const t = new THREE.Group(); [SG.leaf, SG.snow, SG.trunk].forEach((g, k) => t.add(new THREE.Mesh(g, sapM[k])));
    const x = (rnd() - .5) * 26, z = zWin - 4 - rnd() * 22; if (Math.abs(x) < 2 && z > zWin - 7) continue; t.position.set(x, -.1, z); t.scale.setScalar(.9 + rnd()); shadow(t); S.add(t); }
  const moonOut = new THREE.DirectionalLight('#9ab4ff', 1.1); moonOut.position.set(-4, 9, zWin - 12); moonOut.target.position.set(0, 0, zWin - 2); moonOut.castShadow = true; moonOut.shadow.mapSize.set(1024, 1024);
  Object.assign(moonOut.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); S.add(moonOut, moonOut.target);
  const outHemi = new THREE.PointLight('#5a7ac0', 3, 14, 1.2); outHemi.position.set(0, 3, zWin - 5); S.add(outHemi);
  const winGlow = new THREE.SpotLight('#ffb86a', 3, 7, .7, .7, 1.5); winGlow.position.set(0, 1.7, zWin + 1.2); winGlow.target.position.set(0, .6, zWin - 3); S.add(winGlow, winGlow.target);
  const winRect = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), new THREE.MeshBasicMaterial({ map: softDot(128), color: '#ffb060', transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending }));
  winRect.rotation.x = -Math.PI / 2; winRect.position.set(0, .03, zWin - 1.5); S.add(winRect);
  const snowOut = neigeQuiTombe(world, { n: 1400, box: [12, 6, 14], z0: zWin - .5, parent: S });
  world.onUpdate(t => { steams.forEach((s, i) => { const k = ((t * .35 + s.userData.p) % 1); s.position.set(Math.sin(t * 1.3 + i) * .05 * k, .98 + k * .7, Math.cos(t + i) * .04); s.scale.setScalar(.08 + k * .22); s.material.opacity = .03 * Math.sin(k * Math.PI); }); });
  return { zWin, fenetre: new THREE.Vector3(0, 1.55, zWin), table, chairs, lamp, bulb, glass, ambiance };
}

// ----------------------------------------------------------------- WENDIGO procédural (provisoire, remplaçable par un GLB Meshy)
export function wendigo(world, o = {}) {
  seed(o.seed || 31);
  const S = world.scene, root = new THREE.Group(), body = new THREE.Group(); root.add(body); S.add(root);
  const skinTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b9b3a8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = rnd(); g.fillStyle = v < .5 ? `rgba(70,60,60,${rnd() * .12})` : `rgba(230,225,215,${rnd() * .12})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 7, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(60,40,60,.35)'; g.lineWidth = 1.2; for (let i = 0; i < 70; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (rnd() - .5) * 26; y += rnd() * 22; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(120,20,20,.25)'; for (let i = 0; i < 20; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 4 + rnd() * 14, 2 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); } }, [2, 2]);
  const skin = std('#d4cec2', { map: skinTex, roughness: .82 }), bone = std('#ffffff', { roughness: .7, map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#cbbf9f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { g.fillStyle = rnd() < .6 ? `rgba(90,70,50,${rnd() * .15})` : `rgba(255,250,235,${rnd() * .15})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 6, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(40,25,15,.7)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 40; y += (rnd() - .5) * 40; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(90,10,10,.35)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 10, 8 + rnd() * 30, 0, 0, 7); g.fill(); } }) }), dark = std('#0a0606', { roughness: .9 }), fur = std('#2b2320', { roughness: 1 });
  const blood = new THREE.MeshPhysicalMaterial({ color: '#4a0606', roughness: .25, clearcoat: .8 });
  const capsule = (r0, len, m, r1 = r0 * .8) => { const g = new THREE.CylinderGeometry(r1, r0, len, 14, 4); g.translate(0, -len / 2, 0); const mesh = new THREE.Mesh(g, m); const k1 = new THREE.Mesh(new THREE.SphereGeometry(r0 * 1.12, 14, 10), m); mesh.add(k1); return mesh; };
  const P = {}; const piv = (name, parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); (parent ? P[parent] : body).add(g); P[name] = g; return g; };
  // bassin / colonne / thorax
  piv('hips', null, 0, 1.5, 0);
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(.17, 18, 12), skin); pelvis.scale.set(1.25, .7, .8); P.hips.add(pelvis);
  piv('spine', 'hips', 0, .05, 0);
  const waist = capsule(.085, .45, skin, .11); waist.rotation.x = Math.PI; waist.position.y = 0; P.spine.add(waist);
  piv('chest', 'spine', 0, .45, 0);
  const torso = new THREE.Mesh(new THREE.SphereGeometry(.22, 24, 18), skin); torso.scale.set(1.15, 1.35, .75); torso.position.y = .17; P.chest.add(torso);
  // côtes saillantes
  for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { const rib = new THREE.Mesh(new THREE.TorusGeometry(.2 - i * .008, .012, 6, 18, Math.PI * .55), bone);
    rib.position.set(0, .3 - i * .055, .015); rib.rotation.set(0, sd > 0 ? -.15 : Math.PI + .15, -.35 * sd); rib.scale.set(1.15, .55, 1); P.chest.add(rib); }
  const sternum = new THREE.Mesh(new THREE.CapsuleGeometry(.018, .26, 4, 8), bone); sternum.position.set(0, .18, .16); P.chest.add(sternum);
  // colonne vertébrale dans le dos
  for (let i = 0; i < 12; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), bone); v.position.set(0, -.4 + i * .07, -.13 - Math.sin(i / 11 * Math.PI) * .05); P.chest.add(v); }
  // fourrure sale sur les épaules
  for (let i = 0; i < 40; i++) { const a = rnd() * Math.PI * 2, c = new THREE.Mesh(new THREE.ConeGeometry(.035 + rnd() * .03, .18 + rnd() * .2, 5), fur);
    c.position.set(Math.cos(a) * (.18 + rnd() * .12), .36 + rnd() * .1, Math.sin(a) * .14); c.rotation.set((rnd() - .5) * 1.2 + Math.PI, 0, Math.cos(a) * -.8); P.chest.add(c); }
  // cou + tête crâne de cerf
  piv('neck', 'chest', 0, .4, .02);
  const neckM = capsule(.045, .3, skin, .06); neckM.rotation.x = Math.PI; neckM.position.y = 0; P.neck.add(neckM);
  piv('head', 'neck', 0, .3, .04);
  const cran = new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 18), bone); cran.scale.set(.95, .9, 1.05); cran.position.set(0, .06, 0); P.head.add(cran);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(.1, 24, 16), bone); snout.scale.set(.62, .55, 1.75); snout.position.set(0, -.005, .19); P.head.add(snout);
  for (const sd of [-1, 1]) { const nc = new THREE.Mesh(new THREE.ConeGeometry(.018, .07, 3), dark); nc.rotation.set(-1.25, 0, sd * .3); nc.position.set(sd * .022, .035, .3); P.head.add(nc);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), dark); cheek.scale.set(.5, .8, 1.6); cheek.position.set(sd * .062, -.02, .16); P.head.add(cheek); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), dark); nose.scale.set(1.2, .7, .6); nose.position.set(0, .01, .36); P.head.add(nose);
  const eyes = [];
  for (const sd of [-1, 1]) {
    const sock = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), dark); sock.scale.set(1, 1.15, .6); sock.position.set(sd * .072, .07, .095); P.head.add(sock);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); pup.material.color.setScalar(o.yeux ?? 2.2); pup.position.set(sd * .072, .07, .118); P.head.add(pup); eyes.push(pup);
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(.05, .012, 6, 14, Math.PI), bone); ridge.position.set(sd * .072, .085, .1); ridge.rotation.z = sd * .2; P.head.add(ridge);
  }
  // fissures / sang qui coule des orbites
  for (const sd of [-1, 1]) { const tr = new THREE.Mesh(new THREE.CapsuleGeometry(.006, .09, 4, 6), blood); tr.position.set(sd * .075, .0, .115); P.head.add(tr); }
  // mâchoire (s'ouvre) + dents
  piv('jaw', 'head', 0, -.04, .05);
  const jawG = new THREE.CylinderGeometry(.04, .075, .3, 12, 2, false, 0, Math.PI); jawG.rotateX(Math.PI / 2); jawG.rotateZ(Math.PI); const jaw = new THREE.Mesh(jawG, bone); jaw.position.set(0, -.02, .13); P.jaw.add(jaw);
  const mouthIn = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), new THREE.MeshStandardMaterial({ color: '#1a0204', roughness: .6 })); mouthIn.scale.set(.8, .5, 2); mouthIn.position.set(0, -.02, .16); P.head.add(mouthIn);
  const toothM = std('#d8cc98', { roughness: .4 });
  for (let i = 0; i < 9; i++) { const zz = .07 + i * .03; for (const sd of [-1, 1]) {
    const up = new THREE.Mesh(new THREE.ConeGeometry(.011, .05 + rnd() * .04, 5), toothM); up.rotation.x = Math.PI; up.position.set(sd * lerp(.055, .03, i / 8), -.035, zz); P.head.add(up);
    const dn = new THREE.Mesh(new THREE.ConeGeometry(.011, .045 + rnd() * .035, 5), toothM); dn.position.set(sd * lerp(.05, .028, i / 8), .005, zz + .02); P.jaw.add(dn); } }
  const drool = new THREE.Mesh(new THREE.CapsuleGeometry(.007, .12, 4, 6), blood); drool.position.set(.02, -.06, .3); P.jaw.add(drool);
  // bois de cerf (branches récursives)
  const antM = std('#3b2c22', { roughness: .8 });
  function antler(p0, dir, len, r, depth, grp) {
    const p1 = p0.clone().addScaledVector(dir, len), mid = p0.clone().lerp(p1, .5).add(new THREE.Vector3(0, len * .12, 0));
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, mid, p1), 8, r, 6), antM));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 4), antM); tip.position.copy(p1); grp.add(tip);
    if (depth > 0) { antler(p1, dir.clone().add(new THREE.Vector3(0, .5, -.1)).normalize(), len * .78, r * .75, depth - 1, grp);
      antler(p0.clone().lerp(p1, .6), dir.clone().add(new THREE.Vector3(dir.x > 0 ? .6 : -.6, .7, .45)).normalize(), len * .55, r * .65, depth - 1, grp); }
  }
  for (const sd of [-1, 1]) { const ag = new THREE.Group(); antler(new THREE.Vector3(sd * .07, .15, -.02), new THREE.Vector3(sd * .8, .7, -.2).normalize(), .32, .022, 3, ag); P.head.add(ag); }
  // bras interminables + mains griffues
  for (const [sd, k] of [[-1, 'L'], [1, 'R']]) {
    piv('arm' + k, 'chest', sd * .27, .33, 0);
    const up = capsule(.045, .72, skin, .035); P['arm' + k].add(up);
    piv('fore' + k, 'arm' + k, 0, -.72, 0); const fo = capsule(.038, .7, skin, .026); P['fore' + k].add(fo);
    piv('hand' + k, 'fore' + k, 0, -.7, 0);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), skin); palm.scale.set(.8, 1.2, .5); P['hand' + k].add(palm);
    for (let f = 0; f < 4; f++) { const fg = new THREE.Group(); fg.position.set((f - 1.5) * .025, -.04, .01); fg.rotation.z = (f - 1.5) * .12; P['hand' + k].add(fg);
      const ph = capsule(.011, .2, skin, .008); fg.add(ph); const cl = new THREE.Mesh(new THREE.ConeGeometry(.01, .09, 6), dark); cl.position.y = -.24; cl.rotation.x = Math.PI + .3; fg.add(cl); }
    // jambes maigres (genou haut, cheville très haute = démarche d'animal)
    piv('thigh' + k, 'hips', sd * .1, -.04, 0); const th = capsule(.055, .72, skin, .04); P['thigh' + k].add(th);
    piv('shin' + k, 'thigh' + k, 0, -.72, 0); const sh = capsule(.04, .62, skin, .028); P['shin' + k].add(sh);
    piv('foot' + k, 'shin' + k, 0, -.62, 0); const ft = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .16, 4, 8), skin); ft.rotation.x = Math.PI / 2; ft.position.set(0, -.02, .08); P['foot' + k].add(ft);
    for (let f = 0; f < 3; f++) { const cl = new THREE.Mesh(new THREE.ConeGeometry(.008, .06, 5), dark); cl.rotation.x = Math.PI / 2; cl.position.set((f - 1) * .02, -.03, .2); P['foot' + k].add(cl); }
  }
  shadow(root);
  // souffle (buée) devant le museau
  const breath = []; const btex = softDot(64);
  for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: btex, color: '#dfe8ff', transparent: true, opacity: 0, depthWrite: false })); S.add(s); s.userData.p = i / 10; breath.push(s); }
  const H0 = 2.95, tmpV = new THREE.Vector3(), fwd = new THREE.Vector3();
  const R = (n, x = 0, y = 0, z = 0) => P[n].rotation.set(x, y, z);
  return {
    root, parts: P, hauteur: H0,
    place(x, z, ry = 0, y = 0) { root.position.set(x, y, z); root.rotation.y = ry; },
    // st : { pose:'idle'|'marche'|'quatre'|'assis'|'penche', gueule 0..1, tete [tilt, turn, roll], grandir (échelle), tremble, yeux }
    update(t, st = {}) {
      for (const k in P) P[k].rotation.set(0, 0, 0);
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); P.hips.position.set(0, 1.5, 0);
      const pose = st.pose || 'idle', sway = Math.sin(t * .9);
      if (pose === 'idle' || pose === 'penche') {
        R('spine', .22 + sway * .02, 0, sway * .03); R('chest', .18, 0, 0); R('neck', .45, 0, 0); R('head', -.55 + Math.sin(t * .6) * .04, 0, 0);
        R('armL', .1, 0, -.12 - sway * .02); R('armR', .1, 0, .12 + sway * .02); R('foreL', -.15); R('foreR', -.15); R('handL', -.2); R('handR', -.2);
        R('thighL', -.12); R('thighR', -.12); R('shinL', .25); R('shinR', .25); R('footL', -.12); R('footR', -.12); P.hips.position.y = 1.47;
        if (pose === 'penche') { R('spine', .55, 0, .1); R('chest', .45, 0, 0); R('neck', .2, 0, 0); R('head', -.7, 0, .5); R('armR', -.9, 0, .2); R('foreR', -.6); }
      } else if (pose === 'marche') {
        const ph = t * 3.2; for (const [s, k] of [[0, 'L'], [1, 'R']]) { const p = ph + s * Math.PI; R('thigh' + k, -Math.sin(p) * .45 - .1); R('shin' + k, Math.max(0, Math.cos(p)) * .8 + .2); R('arm' + k, Math.sin(p) * .4, 0, (k === 'L' ? -1 : 1) * .1); R('fore' + k, -.3); }
        R('spine', .3); R('chest', .2); R('neck', .35); R('head', -.5 + Math.sin(ph * 2) * .05); P.hips.position.y = 1.47 + Math.abs(Math.sin(ph)) * .04;
      } else if (pose === 'quatre') {          // course à quatre pattes, désarticulée
        const ph = t * 7.5; body.rotation.x = 0; P.hips.position.y = 1.05 + Math.abs(Math.sin(ph)) * .08;
        R('spine', 1.15, 0, Math.sin(ph) * .08); R('chest', .25); R('neck', -.5); R('head', -.85 + Math.sin(ph * 2) * .06, 0, Math.sin(ph) * .15);
        for (const [s, k] of [[0, 'L'], [1, 'R']]) { const p = ph + s * Math.PI; R('arm' + k, -1.25 + Math.sin(p) * .75, 0, (k === 'L' ? -1 : 1) * .15); R('fore' + k, -.35 - Math.max(0, Math.cos(p)) * .6); R('hand' + k, .7);
          R('thigh' + k, -.55 - Math.sin(p + 1) * .6); R('shin' + k, .9 + Math.max(0, Math.cos(p + 1)) * .7); R('foot' + k, -.5); }
      } else if (pose === 'assis') {          // assis à table, serviette autour du cou
        P.hips.position.y = .62; R('spine', .1); R('chest', .15); R('neck', .35); R('head', -.4 + Math.sin(t * 1.2) * .03, Math.sin(t * .5) * .1, 0);
        for (const k of ['L', 'R']) { R('thigh' + k, -1.5); R('shin' + k, 1.45); R('foot' + k, 0); }
        R('armL', -.7, 0, -.15); R('foreL', -1.3); R('armR', -.7, 0, .15); R('foreR', -1.35 + Math.sin(t * 2.5) * .15);
      }
      if (pose === 'touche' || pose === 'ko') {   // encaisse un coup (st.k 0..1) / K.O. au sol
        const k = clamp(st.k ?? 0), r = Math.sin(Math.min(1, k * 2) * Math.PI / 2);
        if (pose === 'touche') {   // part d'une posture penchée (tête à hauteur de Zeyro) puis la tête part en arrière
          const sw = Math.sin(t * 1.3) * .04;
          R('spine', .75 - r * .7, .3 * r * (st.cote ?? 1), .12 * r); R('chest', .5 - r * .45, 0, 0); R('neck', .1 + r * .2, 0, 0); R('head', -.45 - r * .9 + sw, .5 * r * (st.cote ?? 1), .45 * r * (st.cote ?? 1));
          R('armL', -.7 + r * .2, 0, -.5 - r * .6); R('armR', -.7 + r * .2, 0, .5 + r * .6); R('foreL', -.9 + r * .5); R('foreR', -.9 + r * .5); R('handL', .4); R('handR', .4);
          R('thighL', -.55 + r * .4); R('thighR', -.55 + r * .1); R('shinL', .9 - r * .3); R('shinR', .9); R('footL', -.35); R('footR', -.35); P.hips.position.y = 1.25 + r * .08; body.position.z = -.45 * r; }
        else { body.rotation.x = -Math.PI / 2 * .96; body.position.set(0, .2, -1.55); R('neck', .3); R('head', .2, .9, 0); R('armL', -.3, 0, -1.2); R('armR', .4, 0, 1.4); R('foreL', -.8); R('foreR', -.2);
          R('thighL', .2, 0, -.3); R('thighR', -.4, 0, .2); R('shinL', .9); R('shinR', .3); }
      }
      if (st.tete) { P.head.rotation.x += st.tete[0] || 0; P.head.rotation.y += st.tete[1] || 0; P.head.rotation.z += st.tete[2] || 0; }
      // tête qui bugge (à-coups)
      if (st.saccade) { const s = Math.floor(t * 7); P.head.rotation.z += (noise2(s, 3) - .5) * st.saccade; P.head.rotation.y += (noise2(s, 9) - .5) * st.saccade; }
      R('jaw', clamp(st.gueule || 0) * .9 + (st.mache ? Math.abs(Math.sin(t * 9)) * .25 : 0));
      if (st.tremble) { body.position.x = Math.sin(t * 61) * .01 * st.tremble; body.position.z = Math.cos(t * 53) * .01 * st.tremble; }
      const g = st.grandir ?? 1; body.scale.setScalar(g);
      for (const e of eyes) e.material.color.setScalar(st.yeux ?? 2.2);
      // buée
      root.updateMatrixWorld(true); P.head.localToWorld(tmpV.set(0, 0, .38)); P.head.getWorldDirection(fwd);
      breath.forEach((s, i) => { const k = ((t * .8 + s.userData.p) % 1); s.position.copy(tmpV).addScaledVector(fwd, k * .35); s.position.y += k * .12; s.scale.setScalar((.06 + k * .3) * g); s.material.opacity = (st.buee ?? .3) * Math.sin(k * Math.PI) * (Math.sin(t * 1.4) > -.2 ? 1 : 0); });
    },
  };
}
