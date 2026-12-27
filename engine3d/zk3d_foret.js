// =====================================================================
//  ZK3D — FORÊT ENNEIGÉE « cartoon de luxe » (style film d'animation)
//  sapins en couches avec neige posée sur le dessus (couleurs par sommet), montagnes, cabane éclairée,
//  feu de camp qui vacille (vraie lumière + ombres), lune + rayons, neige qui tombe, étincelles.
//  foret2(world, o) -> { solY(x,z), feu, impact(pos,t0), follow(x,z), lune }
// =====================================================================
import { THREE, rnd, seed, clamp, lerp } from './zk3d.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const n2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(n2(xi, yi), n2(xi + 1, yi), u), lerp(n2(xi, yi + 1), n2(xi + 1, yi + 1), u), v); }
const fbm = (x, y) => vn(x, y) * .55 + vn(x * 2.1 + 5, y * 2.1) * .3 + vn(x * 4.3, y * 4.3 + 9) * .15;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const dot = (n = 64, soft = .45) => tex(n, n, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(soft, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const mat = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .9, metalness: 0 }, o));

// colore une géométrie : neige sur les faces tournées vers le haut, couleur de base ailleurs (avec dégradé et bruit)
function peindre(g, base, o = {}) {
  g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals();
  const p = g.attributes.position, nrm = g.attributes.normal, col = new Float32Array(p.count * 3), c = new THREE.Color(), b0 = new THREE.Color(base[0]), b1 = new THREE.Color(base[1]), sn = new THREE.Color(o.neige || '#a9bbdc'), snS = new THREE.Color('#6f86b2');
  const yMin = o.yMin ?? 0, yMax = o.yMax ?? 1;
  for (let i = 0; i < p.count; i += 3) {     // par face (rendu net, façon cartoon)
    let ny = 0, y = 0, x = 0, z = 0; for (let k = 0; k < 3; k++) { ny += nrm.getY(i + k); y += p.getY(i + k); x += p.getX(i + k); z += p.getZ(i + k); } ny /= 3; y /= 3; x /= 3; z /= 3;
    const k01 = clamp((y - yMin) / (yMax - yMin)), nz = n2(Math.round(x * 40), Math.round(z * 40 + y * 30));
    c.copy(b0).lerp(b1, clamp(k01 * .8 + nz * .25));
    let s = o.neigeSeuil === false ? 0 : sm(o.neigeSeuil ?? .35, (o.neigeSeuil ?? .35) + .2, ny + (nz - .5) * .25);
    if (o.neigeHaut != null) s = ny > .05 ? sm(o.neigeHaut, o.neigeHaut + .12, k01 + (nz - .5) * .3) : 0;
    if (s > 0) c.lerp(sn.clone().lerp(snS, clamp(.35 - ny * .3 + nz * .2)), s);
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = c.r; col[(i + k) * 3 + 1] = c.g; col[(i + k) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}

// sapin stylisé : couches « jupes » tombantes avec bord dentelé, coussin de neige au-dessus
function sapinGeo(v = 0) {
  seed(1000 + v * 77); const parts = [], N = 6 + (v % 3);
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), r = lerp(1.35, .28, Math.pow(k, .9)), h = lerp(1.25, .7, k), y = .55 + i * lerp(.62, .5, k), seg = 14;
    const g = new THREE.ConeGeometry(r, h, seg, 3, true); const p = g.attributes.position;
    for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), yy = p.getY(j), a = Math.atan2(z, x), d = Math.hypot(x, z);
      const tip = sm(-h / 2 + .02, -h / 2 - .01, yy) ; const bottom = yy < -h / 2 + .01;
      let w = 1 + .1 * Math.sin(a * 5 + i * 1.7) * (d / r);
      p.setX(j, x * w); p.setZ(j, z * w);
      if (bottom) p.setY(j, yy - .16 * Math.pow(Math.abs(Math.sin(a * 7 + i)), 3) - .05);     // pointes qui tombent
      if (yy > h / 2 - .01) p.setY(j, yy - .06);
    }
    g.translate(0, y + h / 2, 0); parts.push(peindre(g, ['#0b2229', '#235a56'], { yMin: y - .2, yMax: y + h, neigeHaut: .42 }));
    // dessous des branches (sombre) : cône inversé aplati
    const u = new THREE.ConeGeometry(r * .92, h * .35, seg, 1, true); u.rotateX(Math.PI); u.translate(0, y + h * .06, 0); parts.push(peindre(u, ['#08181d', '#0f2a2e'], { neigeSeuil: false }));
  }
  const all = mergeGeometries(parts);
  const trunk = peindre(new THREE.CylinderGeometry(.09, .17, 1.3, 7).translate(0, .55, 0), ['#3b2618', '#6b4630'], { neigeSeuil: false });
  return mergeGeometries([all, trunk]);
}
function rocherGeo(v) { seed(500 + v); const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = .75 + n2(Math.round(x * 3 + v), Math.round(y * 3 + z * 3)) * .4; p.setXYZ(i, x * d * 1.3, Math.max(y * d * .75, -.2), z * d); }
  return peindre(g, ['#4c5872', '#7d8aa6'], { neigeSeuil: .3 }); }
function buissonGeo(v) { seed(800 + v); const parts = []; for (let i = 0; i < 5; i++) { const s = .3 + rnd() * .25, g = new THREE.IcosahedronGeometry(s, 1); g.translate((rnd() - .5) * .6, s * .6, (rnd() - .5) * .5); parts.push(g.toNonIndexed()); }
  return peindre(mergeGeometries(parts), ['#123334', '#24564f'], { neigeSeuil: .25 }); }

// ---- coucher de soleil (inspiré des Rocheuses en hiver : horizon orange, alpenglow rose, nuit étoilée au zénith)
export function crepCiel(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  [[0, '#0a0820'], [.2, '#1d1440'], [.32, '#3c2160'], [.4, '#7a3468'], [.45, '#c94f56'], [.48, '#f2803c'], [.5, '#ffb35a'], [.515, '#ffd27e'], [.53, '#e8864a'], [.6, '#5a2c48'], [1, '#1c1226']].forEach(([k, c]) => gr.addColorStop(k, c));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const y = Math.pow(rnd(), 1.8) * h * .3, a = (.2 + rnd() * .8) * (1 - y / (h * .3)); g.fillStyle = `rgba(240,235,255,${a})`; g.beginPath(); g.arc(rnd() * w, y, rnd() < .05 ? 2 : 1, 0, 7); g.fill(); }
  // longues bandes de nuages éclairées par dessous
  for (let i = 0; i < 26; i++) { const y = h * (.36 + rnd() * .12), x = rnd() * w, L = 80 + rnd() * 260, hh = 4 + rnd() * 9, k = (y / h - .36) / .12;
    const c1 = k > .6 ? [255, 170, 110] : k > .3 ? [235, 110, 120] : [140, 70, 130]; g.fillStyle = `rgba(${c1},${.35 + rnd() * .35})`;
    g.beginPath(); g.ellipse(x, y, L, hh, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,220,170,${.25 * k})`; g.beginPath(); g.ellipse(x, y + hh * .5, L * .8, hh * .35, 0, 0, 7); g.fill(); }
}
export function crepSoleil(S) {
  const sp = new THREE.Vector3(-35, 7, -230);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2a0').multiplyScalar(2.2), toneMapped: false, fog: false })); disc.position.copy(sp); disc.lookAt(0, 2, 0); S.add(disc);
  for (const [r, o, c] of [[60, .55, '#ffb060'], [150, .35, '#ff7a40'], [320, .22, '#d0506a']]) { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(128, .05), color: c, transparent: true, opacity: o, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); h.scale.set(r, r * .7, 1); h.position.copy(sp).multiplyScalar(.97); S.add(h); }
}
export function foret2(world, o = {}) {
  seed(o.seed || 4242); const C = !!o.crepuscule;
  const S = world.scene, R = world.renderer;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = o.exposition ?? .78;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  world.fin.uniforms.grain.value = .012; world.fin.uniforms.vign.value = .42; world.bloom.strength = .45; world.bloom.threshold = .92; world.bloom.radius = .6;
  S.background = new THREE.Color(C ? '#2a1838' : '#0f1d3a'); S.fog = new THREE.FogExp2(C ? '#6e4462' : '#1b2d55', C ? .036 : .05);
  // éclairage d'ambiance doux (reflets) : environnement « pièce » très atténué, teinté nuit
  const pm = new THREE.PMREMGenerator(R), room = new RoomEnvironment(); S.environment = pm.fromScene(room, .04).texture; S.environmentIntensity = .08; room.dispose?.(); pm.dispose();

  // ---- ciel : dégradé + étoiles + aurore discrète + lune
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(1024, 1024, (g, w, h) => {
    if (C) { crepCiel(g, w, h); return; }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#050c22'); gr.addColorStop(.3, '#0f2149'); gr.addColorStop(.47, '#2b4f86'); gr.addColorStop(.52, '#5b7fb3'); gr.addColorStop(.56, '#2a4675'); gr.addColorStop(1, '#101c36'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const y = Math.pow(rnd(), 1.6) * h * .46, a = .25 + rnd() * .75; g.fillStyle = `rgba(230,238,255,${a})`; const s = rnd() < .06 ? 2.2 : 1.1; g.beginPath(); g.arc(rnd() * w, y, s, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const yy = h * (.2 + i * .05); const ag = g.createLinearGradient(0, yy - 60, 0, yy + 60); ag.addColorStop(0, 'rgba(60,200,170,0)'); ag.addColorStop(.5, 'rgba(70,210,180,.07)'); ag.addColorStop(1, 'rgba(60,200,170,0)'); g.fillStyle = ag;
      g.beginPath(); g.moveTo(0, yy); for (let x = 0; x <= w; x += 16) g.lineTo(x, yy + Math.sin(x / 90 + i) * 30); g.lineTo(w, yy + 80); g.lineTo(0, yy + 80); g.fill(); } }) }));
  S.add(sky);
  const lunePos = new THREE.Vector3(-60, 95, -210);
  const lune = new THREE.Mesh(new THREE.CircleGeometry(11, 64), new THREE.MeshBasicMaterial({ fog: false, toneMapped: false, transparent: true, map: tex(256, 256, (g, w) => { const r = g.createRadialGradient(w * .42, w * .4, 4, w / 2, w / 2, w / 2); r.addColorStop(0, '#ffffff'); r.addColorStop(.8, '#e9eefb'); r.addColorStop(1, '#c9d3ea'); g.fillStyle = r; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 1, 0, 7); g.fill();
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(160,172,205,.28)'; g.beginPath(); g.arc(w * (.25 + rnd() * .5), w * (.25 + rnd() * .5), 8 + rnd() * 20, 0, 7); g.fill(); } }) }));
  lune.material.color.setScalar(1.25); lune.position.copy(lunePos); lune.lookAt(0, 0, 0); S.add(lune);
  if (C) { lune.position.set(70, 120, -150); lune.scale.setScalar(.45); lune.lookAt(0, 0, 0); lune.material.opacity = .8; }
  const halo = C ? new THREE.Object3D() : new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(128, .2), color: '#7fa6ff', transparent: true, opacity: .35, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); if (!C) { halo.scale.set(70, 70, 1); halo.position.copy(lunePos).multiplyScalar(.99); } S.add(halo);
  if (C) crepSoleil(S);

  // ---- sol : dunes de neige douces, chemin tassé, couleurs par sommet (bleu dans les creux)
  const GW = 90, GL = 110, gg = new THREE.PlaneGeometry(GW, GL, 180, 220); gg.rotateX(-Math.PI / 2);
  const hauteur = (x, z) => { const clair = sm(5, 10, Math.hypot(x * .9, z + 1)); const chemin = Math.exp(-Math.pow((x - Math.sin(z * .12) * 1.5) / 1.4, 2)) * sm(-2, 4, -z);
    return (fbm(x * .12 + 3, z * .12) - .5) * 1.4 * clair + Math.max(0, Math.abs(x) - 12) * .12 + Math.max(0, -z - 30) * .03 - chemin * .06; };
  const gp = gg.attributes.position, gc = new Float32Array(gp.count * 3), cA = new THREE.Color(C ? '#e6b9b8' : '#7f95c0'), cB = new THREE.Color(C ? '#6e5f96' : '#41598a'), cT = new THREE.Color(C ? '#b8939f' : '#61769f'), tmp = new THREE.Color();
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i) - 20, y = hauteur(x, z); gp.setY(i, y); gp.setZ(i, z);
    const creux = clamp(.5 - (fbm(x * .25, z * .25) - .5) * 2.2); tmp.copy(cA).lerp(cB, creux * .55);
    const ch = Math.exp(-Math.pow((x - Math.sin(z * .12) * 1.5) / 1.1, 2)) * sm(-2, 4, -z); tmp.lerp(cT, ch * .5); gc.set([tmp.r, tmp.g, tmp.b], i * 3); }
  gg.computeVertexNormals(); gg.setAttribute('color', new THREE.BufferAttribute(gc, 3));
  const sol = new THREE.Mesh(gg, mat({ roughness: .78 })); sol.receiveShadow = true; S.add(sol);
  const solY = (x, z) => hauteur(x, z);
  // traces de pas
  const fpM = new THREE.MeshBasicMaterial({ map: tex(64, 128, (g, w, h) => { g.fillStyle = 'rgba(80,110,170,.45)'; g.beginPath(); g.ellipse(w / 2, h * .36, w * .36, h * .27, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, h * .78, w * .28, h * .15, 0, 0, 7); g.fill(); }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let z = 14, s = 1; z > -1; z -= .42, s = -s) { const x = Math.sin(z * .12) * 1.5 + s * .13; const f = new THREE.Mesh(new THREE.PlaneGeometry(.15, .28), fpM); f.rotation.x = -Math.PI / 2; f.position.set(x, solY(x, z) + .01, z); S.add(f); }

  // ---- montagnes lointaines
  for (let i = 0; i < 9; i++) { const g = new THREE.ConeGeometry(18 + rnd() * 16, 22 + rnd() * 20, 7, 4); const p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setX(j, p.getX(j) * (1 + (n2(j, i) - .5) * .25));
    const m = new THREE.Mesh(peindre(g, C ? ['#3b2550', '#5e3466'] : ['#22385e', '#3d5a8a'], { neigeSeuil: .1, neige: C ? '#ffc3a6' : '#dfe8fb' }), mat({ fog: !C })); m.position.set(-110 + i * 28 + rnd() * 10, 4, -95 - rnd() * 30); if (C) { m.position.z -= 40; if (Math.abs(m.position.x + 28) < 24) continue; } S.add(m); }

  // ---- sapins (instanciés, 3 variantes) — clairière autour de (0,0), allée du chemin libre
  const V = [0, 1, 2].map(sapinGeo), Tm = mat({ roughness: .85 }), places = [[], [], []];
  const libre = (x, z) => Math.hypot(x * .85, z + 1) < 6.5 || (Math.abs(x - Math.sin(z * .12) * 1.5) < 2.6 && z > -2);
  for (let i = 0; i < 900; i++) { const x = (rnd() - .5) * 80, z = 18 - rnd() * 95; if (libre(x, z)) continue; if (Math.hypot(x + 9, z + 13) < 5) continue;
    const s = .85 + rnd() * 1.1 + Math.max(0, -z - 20) * .02; places[i % 3].push([x, z, s, rnd() * 6.28]); }
  // gros sapins en avant-plan pour la profondeur
  places[0].push([-4.2, 7.5, 1.6, 1], [5.4, 5.2, 1.8, 2], [-7.5, 1.5, 2.1, .3], [7.8, -4, 2.2, 1.2], [-8.5, -8, 2.3, 3]);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), eu = new THREE.Euler();
  const sapins = [];
  V.forEach((g, v) => { const L = places[v], im = new THREE.InstancedMesh(g, Tm, L.length); sapins.push(im);
    L.forEach(([x, z, s, r], i) => { q.setFromEuler(eu.set(0, r, 0)); sc.set(s, s * (.9 + n2(i, v) * .3), s); ps.set(x, solY(x, z) - .12, z); m4.compose(ps, q, sc); im.setMatrixAt(i, m4); });
    im.castShadow = im.receiveShadow = true; S.add(im); });
  // rochers + buissons enneigés
  const Rg = [0, 1, 2].map(rocherGeo), Bg = [0, 1].map(buissonGeo);
  const rochers = [], buissons = [], deco = (geo, x, z, s, ry = rnd() * 6) => { const m = new THREE.Mesh(geo, Tm); if (Rg.includes(geo)) rochers.push([m, x, z, s, ry]); else buissons.push([m, x, z, s, ry]); m.position.set(x, solY(x, z) - .05, z); m.scale.setScalar(s); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; S.add(m); return m; };
  [[-5.2, -2.5, .7], [4.6, -3.8, .9], [-3.2, 3.6, .45], [6, 1.5, .5], [2.8, -7.5, 1.1], [-6, -6.8, .8], [-2.2, -8.8, .5]].forEach(([x, z, s], i) => deco(Rg[i % 3], x, z, s));
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, d = 6.5 + rnd() * 4, x = Math.cos(a) * d / .85, z = Math.sin(a) * d - 1; if (Math.abs(x - Math.sin(z * .12) * 1.5) < 2.2 && z > -2) continue; deco(Bg[i % 2], x, z, .7 + rnd() * .7); }

  // ---- cabane au fond, fenêtres chaudes, fumée
  const cab = new THREE.Group(), wood = mat({ vertexColors: false, color: '#6a4127', roughness: .9 });
  const logs = []; for (let i = 0; i < 9; i++) { const l = new THREE.CylinderGeometry(.13, .13, 4.2, 8); l.rotateZ(Math.PI / 2); l.translate(0, .13 + i * .24, 0); logs.push(l.toNonIndexed()); }
  const wallF = mergeGeometries(logs); const w1 = new THREE.Mesh(wallF, wood); w1.position.z = 1.5; const w2 = w1.clone(); w2.position.z = -1.5;
  const w3 = new THREE.Mesh(wallF, wood); w3.rotation.y = Math.PI / 2; w3.scale.set(.75, 1, 1); w3.position.x = -2; const w4 = w3.clone(); w4.position.x = 2; cab.add(w1, w2, w3, w4);
  const roofG = new THREE.ConeGeometry(3.4, 1.9, 4, 1); roofG.rotateY(Math.PI / 4); roofG.scale(1.3, 1, .95);
  const roof = new THREE.Mesh(peindre(roofG, ['#3a2a24', '#4a342a'], { neigeSeuil: .05 }), Tm); roof.position.y = 3.1; cab.add(roof);
  const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb860').multiplyScalar(2.2), toneMapped: false });
  for (const x of [-1, 1]) { const wdw = new THREE.Mesh(new THREE.PlaneGeometry(.7, .6), winM); wdw.position.set(x, 1.2, 1.64); cab.add(wdw);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(.8, .08, .1), wood); fr.position.set(x, .88, 1.66); cab.add(fr); }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(.7, 1.4), mat({ vertexColors: false, color: '#3d2416' })); door.position.set(0, .7, 1.645); cab.add(door);
  const chim = new THREE.Mesh(new THREE.BoxGeometry(.45, 1.6, .45), mat({ vertexColors: false, color: '#555d70' })); chim.position.set(1.2, 3.4, -.4); cab.add(chim);
  cab.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); winM && cab.children.forEach(c => { if (c.material === winM) c.castShadow = false; });
  cab.position.set(-9, solY(-9, -13) - .1, -13); cab.rotation.y = .55; S.add(cab);
  const cabL = new THREE.PointLight('#ffad55', 14, 9, 1.8); cabL.position.set(-8.1, 1.4, -11.4); S.add(cabL);
  const smokeT = dot(64, .35), smoke = []; for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: '#9aaccc', transparent: true, depthWrite: false, opacity: .2 })); s.userData.p = i / 18; S.add(s); smoke.push(s); }
  const chimTop = new THREE.Vector3(); cab.updateMatrixWorld(true); chim.localToWorld(chimTop.set(0, .85, 0));

  // ---- feu de camp dans la clairière : bûches, pierres, flammes, braises, lumière qui vacille
  const FX = o.feu || [2.6, -3.2], feu = new THREE.Group(); feu.position.set(FX[0], solY(FX[0], FX[1]), FX[1]); S.add(feu);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, st = new THREE.Mesh(Rg[i % 3], Tm); st.scale.setScalar(.14 + n2(i, 3) * .05); st.position.set(Math.cos(a) * .55, .02, Math.sin(a) * .55); st.castShadow = true; feu.add(st); }
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .8, 7), mat({ vertexColors: false, color: '#4a2b1a' })); l.rotation.set(1.05, i * 1.57 + .3, 0); l.position.y = .2; l.castShadow = true; feu.add(l); }
  const flTex = tex(64, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h * .72, 2, w / 2, h * .6, h * .55); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(.25, 'rgba(255,200,90,.95)'); r.addColorStop(.6, 'rgba(255,110,30,.6)'); r.addColorStop(1, 'rgba(200,40,10,0)'); g.fillStyle = r;
    g.beginPath(); g.moveTo(w / 2, 0); g.bezierCurveTo(w * .95, h * .5, w, h, w / 2, h); g.bezierCurveTo(0, h, w * .05, h * .5, w / 2, 0); g.fill(); });
  const flames = []; for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(1.6, 1.3, 1.1) })); s.userData.p = rnd() * 6; s.userData.x = (rnd() - .5) * .3; feu.add(s); flames.push(s); }
  const embT = dot(16, .2), embN = 60, embP = new Float32Array(embN * 3), embG = new THREE.BufferGeometry(); embG.setAttribute('position', new THREE.BufferAttribute(embP, 3));
  const embers = new THREE.Points(embG, new THREE.PointsMaterial({ map: embT, size: .05, color: '#ffb050', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); embers.frustumCulled = false; feu.add(embers);
  const feuL = new THREE.PointLight('#ff9a3c', 16, 12, 1.6); feuL.position.set(0, .7, 0); feuL.castShadow = !C; feuL.shadow.mapSize.set(1024, 1024); feuL.shadow.bias = -.002; feuL.shadow.radius = 4; feu.add(feuL);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({ map: dot(128, .1), color: '#ff8a30', transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending })); glow.rotation.x = -Math.PI / 2; glow.position.y = .04; feu.add(glow);

  // ---- lumières principales
  const hemi = C ? new THREE.HemisphereLight('#9a86d8', '#3a2638', .55) : new THREE.HemisphereLight('#7f9fe0', '#1c2a48', .38); S.add(hemi);
  const moon = C ? new THREE.DirectionalLight('#ffa35c', 2.1) : new THREE.DirectionalLight('#b9ccff', .9); moon.position.set(-9, 16, -12); moon.castShadow = true; moon.shadow.mapSize.set(4096, 4096);
  Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 }); moon.shadow.camera.updateProjectionMatrix(); moon.shadow.bias = -.0004; moon.shadow.normalBias = .03; moon.shadow.radius = 3; S.add(moon, moon.target);
  // rayons de lune entre les arbres
  const rayT = tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(190,210,255,.0)'); gr.addColorStop(.2, C ? 'rgba(255,190,130,.5)' : 'rgba(190,210,255,.5)'); gr.addColorStop(1, 'rgba(190,210,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); });
  const rays = []; for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + rnd() * 1.6, 16), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, opacity: .02 + rnd() * .025, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    r.position.set(-8 + i * 2.8 + rnd(), 6, -6 - rnd() * 10); r.rotation.set(0, rnd() * .6 - .3, .45); if (!C) S.add(r); rays.push(r); }

  // ---- neige qui tombe (deux couches : fine + gros flocons proches)
  const mkSnow = (N, size, box, op) => { const pos = new Float32Array(N * 3), base = []; for (let i = 0; i < N; i++) base.push([(rnd() - .5) * box[0], rnd() * box[1], (rnd() - .5) * box[2], .3 + rnd() * .5, rnd() * 6.3]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dot(32, .5), size, transparent: true, depthWrite: false, opacity: op, color: '#f2f6ff' })); p.frustumCulled = false; S.add(p); return { g, pos, base, box, N }; };
  const snows = C ? [mkSnow(1500, .03, [30, 12, 34], .6), mkSnow(150, .05, [10, 6, 10], .5)] : [mkSnow(4000, .035, [30, 12, 34], .8), mkSnow(400, .06, [10, 6, 10], .6)];
  const centre = new THREE.Vector3();

  // ---- éclats d'impact (neige + étincelles) déclenchés par impact()
  const hits = []; const hitT = dot(32, .3);
  const burstN = 70; function mkBurst() { const p = new Float32Array(burstN * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: hitT, size: .035, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); pts.frustumCulled = false; pts.visible = false; S.add(pts);
    const v = []; for (let i = 0; i < burstN; i++) v.push([(rnd() - .5) * 2, rnd() * 1.6, (rnd() - .5) * 2]); const ring = new THREE.Mesh(new THREE.RingGeometry(.05, .12, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); ring.visible = false; S.add(ring); return { pts, g, p, v, ring }; }
  for (let i = 0; i < 4; i++) hits.push(mkBurst());
  const impacts = [];

  world.onUpdate(t => {
    // feu
    const fl = .75 + .25 * (Math.sin(t * 13) * .5 + Math.sin(t * 23.7 + 1) * .3 + Math.sin(t * 7.1) * .2);
    feuL.intensity = (feuL.userData.base || 16) * fl; glow.material.opacity = .14 + .06 * fl;
    flames.forEach((s, i) => { const k = (t * 1.6 + s.userData.p) % 1; s.position.set(s.userData.x + Math.sin(t * 6 + i) * .04, .15 + k * .55, Math.cos(t * 5 + i) * .03); const sz = (1 - k) * .32 + .08; s.scale.set(sz * .6, sz, 1); s.material.opacity = Math.sin(k * Math.PI) * .7; });
    for (let i = 0; i < embN; i++) { const k = (t * .45 + n2(i, 7)) % 1; embP[i * 3] = (n2(i, 1) - .5) * .4 + Math.sin(t * 2 + i) * .15 * k; embP[i * 3 + 1] = .2 + k * 2.6; embP[i * 3 + 2] = (n2(i, 2) - .5) * .4 + Math.cos(t * 1.7 + i) * .15 * k; } embG.attributes.position.needsUpdate = true;
    smoke.forEach((s, i) => { const k = (t * .12 + s.userData.p) % 1; s.position.set(chimTop.x + k * 1.6 + Math.sin(t + i) * .2, chimTop.y + k * 4, chimTop.z - k * .6); s.scale.setScalar(.4 + k * 2.2); s.material.opacity = .22 * Math.sin(k * Math.PI); });
    for (const sn of snows) { for (let i = 0; i < sn.N; i++) { const b = sn.base[i], y = ((b[1] - t * b[3]) % sn.box[1] + sn.box[1]) % sn.box[1];
      sn.pos[i * 3] = centre.x + b[0] + Math.sin(t * .6 + b[4]) * .3 + t * .15; sn.pos[i * 3 + 1] = centre.y + y - 1; sn.pos[i * 3 + 2] = centre.z + b[2]; } sn.g.attributes.position.needsUpdate = true; }
    // impacts
    hits.forEach(h => { h.pts.visible = false; h.ring.visible = false; });
    impacts.forEach((im, j) => { const h = hits[j % hits.length], k = t - im.t0; if (k < 0 || k > .6) return; h.pts.visible = true; h.ring.visible = k < .18;
      for (let i = 0; i < burstN; i++) { const v = h.v[i]; h.p[i * 3] = im.pos.x + v[0] * k * 1.6; h.p[i * 3 + 1] = im.pos.y + v[1] * k * 1.4 - 4.9 * k * k; h.p[i * 3 + 2] = im.pos.z + v[2] * k * 1.6; } h.g.attributes.position.needsUpdate = true;
      h.pts.material.opacity = 1 - k / .6; h.ring.position.copy(im.pos); h.ring.quaternion.copy(world.camera.quaternion); h.ring.scale.setScalar(1 + k * 9); h.ring.material.opacity = .4 * (1 - k / .18); });
  });
  return {
    solY, lune: moon, feu: feuL, feuPos: feu.position, feuG: feu, cabane: cab, sapins, places, rochers, buissons,
    follow(x, z) { centre.set(x, solY(x, z), z); moon.target.position.set(x, 0, z); if (C) moon.position.set(x - 7, 6.5, z - 16); else moon.position.set(x - 9, 16, z - 12); },
    impact(pos, t0) { impacts.push({ pos: pos.clone(), t0 }); },
  };
}
