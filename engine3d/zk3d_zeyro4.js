// =====================================================================
//  ZEYRO v4 — même perso (cheveux en pics, uniforme noir, yeux bleus) mais plus « jouet » du tout :
//  - proportions d'ado (tête réduite, jambes et cou plus longs)
//  - vrai visage sculpté (orbites, arcade, arête du nez, narines, lèvres, menton) sur une coque dense
//  - peau avec pores / rougeurs, mèches striées, tissu tissé avec plis
//  const { zey, vis } = await zeyro4(W);  vis.draw(t, { seq, parle, look, vif })  — mêmes expressions que zk3d_visage.js
// =====================================================================
import * as THREE from 'three';
import * as Z from './zk3d.js';
import * as V from './zk3d_visage.js';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, sst = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const G = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
const RAD = Math.PI / 180, R0 = .15;
const BRUIT = `float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`;

export async function zeyro4(world, o = {}) {
  const JB = o.jambes ?? 1.2, conf = Object.assign({}, ZEYRO3, { tete: o.tete ?? .7, hauteur: (ZEYRO3.hauteur || 1.6) * (o.k ?? 1.0),
    deformer(geo, R) {                                                          // jambes plus longues (étirées sous les hanches)
      const p = geo.attributes.position, y0 = R.crotch, f = y => y < y0 ? y0 + (y - y0) * JB : y; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < .17) p.setY(i, f(p.getY(i)));
      R.knee = f(R.knee); R.ankle = f(R.ankle); } });
  const zey = await Z.zeyroGLB(world, o.url || '/modeles/zeyro_v3b.glb', conf), v0 = V.visage(zey, undefined, { large: true, sansBoucle: [.102, .142, .158, .2] });
  const head = zey.bones.head, coqueV = head.children.find(c => c.isMesh && c.renderOrder === 2); if (coqueV) coqueV.visible = false;
  const mesh = zey.mesh, geo = mesh.geometry, pos = geo.attributes.position, fm = geo.attributes.faceMask.array, idx = geo.index.array, n = pos.count;

  // ---------- 1. relevé du visage : rayons depuis le centre de la tête sur les triangles de peau
  const C = [0, .232, .01], TH = 74, P0 = -66, P1 = 52, NX = 150, NY = 150, T = [];
  for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], c = idx[f + 2]; if (a === b || !(fm[a] && fm[b] && fm[c])) continue; const q = [a, b, c].map(i => [pos.getX(i) - C[0], pos.getY(i) - C[1], pos.getZ(i) - C[2]]); if (q.some(v => v[1] < -.16 || v[1] > .2)) continue; T.push(q); }
  const NA = 50, NB = 50, dep = new Float32Array(NA * NB).fill(-1), dir = (th, ph) => [Math.sin(th * RAD) * Math.cos(ph * RAD), Math.sin(ph * RAD), Math.cos(th * RAD) * Math.cos(ph * RAD)];
  for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) { const d = dir(lerp(-TH, TH, i / (NA - 1)), lerp(P0, P1, j / (NB - 1))); let best = -1;
    for (const [A, B, D] of T) { const e1x = B[0] - A[0], e1y = B[1] - A[1], e1z = B[2] - A[2], e2x = D[0] - A[0], e2y = D[1] - A[1], e2z = D[2] - A[2], px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue;
      const u = -(A[0] * px + A[1] * py + A[2] * pz) / det; if (u < 0 || u > 1) continue; const qx = -A[1] * e1z + A[2] * e1y, qy = -A[2] * e1x + A[0] * e1z, qz = -A[0] * e1y + A[1] * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (v < 0 || u + v > 1) continue; const r = (e2x * qx + e2y * qy + e2z * qz) / det; if (r > .03 && r < .2 && r > best) best = r; }
    dep[j * NA + i] = best; }
  // le nez-bouton est retiré du relevé, les trous bouchés, puis lissage
  for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) { const th = lerp(-TH, TH, i / (NA - 1)), ph = lerp(P0, P1, j / (NB - 1)); if (Math.abs(th) < 13 && ph > -20 && ph < 6) dep[j * NA + i] = -1; }
  const flou = (src, r, garde) => { const out = new Float32Array(src.length); for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) { let a = 0, b = 0; for (let y = -r * 2; y <= r * 2; y++) for (let x = -r * 2; x <= r * 2; x++) { const I = i + x, J = j + y; if (I < 0 || J < 0 || I >= NA || J >= NB) continue; const v = src[J * NA + I]; if (v < 0) continue; const w = Math.exp(-(x * x + y * y) / (r * r)); a += w * v; b += w; } out[j * NA + i] = garde && src[j * NA + i] > 0 ? src[j * NA + i] : b > 0 ? a / b : -1; } return out; };
  let D0 = dep; for (let k = 0; k < 4; k++) D0 = flou(D0, 3, true); D0 = flou(D0, 2);
  const lit = (th, ph) => { const x = cl((th + TH) / (2 * TH)) * (NA - 1.001), y = cl((ph - P0) / (P1 - P0)) * (NB - 1.001), i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * NA + i; return lerp(lerp(D0[k], D0[k + 1], u), lerp(D0[k + NA], D0[k + NA + 1], u), v); };

  // ---------- 2. nouvelle forme de tête : plus étroite, mâchoire affinée, menton marqué (appliquée au modèle ET à la coque)
  const forme = (x, y, z) => { const yy = y - C[1], bas = sst(.0, -.085, yy), kx = .9 - .13 * bas * sst(-.05, .04, z); return [x * kx, C[1] + yy * (yy < 0 ? 1.19 : .97), z * (1 + .0 * bas)]; };
  const EX = 21.5, EY = 0, NEZ = -14, BY = -27.5;                               // yeux, bout du nez, bouche (en degrés depuis le centre de la tête)
  const relief = (th, ph) => { const a = Math.abs(th); let h = 0;
    h -= .0072 * G(a, ph, EX - 1, EY + 2, 14, 10);                              // orbites
    h += .0066 * G(a, ph, EX, EY - .5, 9.5, 7);                                // globe
    h += .0042 * G(a, ph, 17, 17, 16, 5);                                      // arcade
    h -= .0016 * G(a, ph, 0, 10, 6, 6);
    const k = sst(8, NEZ, ph), av = ph > NEZ ? 1 : Math.exp(-(((ph - NEZ) / 3.2) ** 2)); h += (.0022 + .0155 * Math.pow(k, 1.5)) * Math.exp(-((a / (3.4 + 2. * k)) ** 2)) * av * sst(17, 4, ph);  // arête et bout du nez
    h += .0056 * G(a, ph, 4.9, NEZ - 1, 2.5, 2.5) - .0022 * G(a, ph, 8.2, NEZ + .3, 1.8, 3.5);   // ailes + sillon
    h += .0036 * G(a, ph, 3.2, BY + 2.4, 5.5, 1.7) + .0046 * G(a, ph, 0, BY - 2.8, 7.5, 2.1) - .003 * G(a, ph, 0, BY, 9, .9) - .003 * G(a, ph, 0, BY - 7, 7, 2);   // lèvres
    h -= .0016 * G(a, ph, 0, -23.5, 1.4, 2.6); h -= .003 * G(a, ph, 12.5, BY, 2.5, 3);
    h += .0075 * G(a, ph, 0, -46, 12, 8);                                        // menton
    h += .0045 * G(a, ph, 36, -13, 13, 8) - .006 * G(a, ph, 35, -33, 12, 10);    // pommettes / joues creusées
    return h; };
  const pts = [], uvs = [], al = [], ind = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const th = lerp(-TH, TH, i / NX), ph = lerp(P0, P1, j / NY), d = dir(th, ph), b = cl(Math.min((TH - Math.abs(th)) / 16, (ph - P0) / 12, (P1 - ph) / 10)), r = lit(th, ph) + .0016 + relief(th, ph) * sst(0, 1, b), q = forme(C[0] + d[0] * r, C[1] + d[1] * r, C[2] + d[2] * r);
    pts.push(q[0], q[1] - R0, q[2]); uvs.push(i / NX, j / NY); al.push(sst(0, .55, Math.min((TH - Math.abs(th)) / 16, (P1 - ph) / 10))); }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; ind.push(a, a + 1, a + NX + 2, a, a + NX + 2, a + NX + 1); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); sg.setAttribute('alpha', new THREE.Float32BufferAttribute(al, 1)); sg.setIndex(ind); sg.computeVertexNormals();
  // peau d'origine entièrement recouverte par la coque : marquée, puis non dessinée (sinon elle dépasse au menton)
  const cache = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = pos.getX(i) - C[0], y = pos.getY(i) - C[1], z = pos.getZ(i) - C[2], r = Math.hypot(x, y, z), th = Math.atan2(x, z) / RAD, ph = Math.asin(y / r) / RAD; if (pos.getY(i) > R0 - .012 && Math.abs(th) < TH - 15 && ph > (Math.abs(th) < 30 ? P0 - 6 : P0 + 10) && ph < P1 - 6 && (fm[i] || pos.getY(i) < .19) && Math.abs(r - lit(th, ph)) < .045 && Math.hypot(pos.getX(i), pos.getZ(i)) > .05) cache[i] = 1; }
  geo.setAttribute('cache', new THREE.BufferAttribute(cache, 1));
  // modèle d'origine : sous la coque, la peau rentre légèrement ; puis même nouvelle forme pour toute la tête
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const gc = cv.getContext('2d'); gc.drawImage(mesh.material.map.image, 0, 0, S, S); const px = gc.getImageData(0, 0, S, S).data, uvA = geo.attributes.uv, fl = mesh.material.map.flipY;
  const estPeau = i => { const u = cl(uvA.getX(i), 0, .999), v = cl(fl ? 1 - uvA.getY(i) : uvA.getY(i), 0, .999), k = ((v * S | 0) * S + (u * S | 0)) * 4; return px[k] > 110; };
  for (let i = 0; i < n; i++) { let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const hd = sst(R0 - .02, R0 + .02, y); if (hd <= 0) continue;
    if (fm[i] || (y < .175 && z > .0)) { const dx = x - C[0], dy = y - C[1], dz = z - C[2], r = Math.hypot(dx, dy, dz), ph = Math.asin(dy / r) / RAD, th = Math.atan2(dx, dz) / RAD, b = Math.min((TH - Math.abs(th)) / 16, (ph - P0) / 12, (P1 - ph) / 10); if (b > 0) { const c = lit(th, ph), cible = c - .0075 * cl(b * 1.4); if (r < c + .05 && r > cible) { const k = cible / r; x = C[0] + dx * k; y = C[1] + dy * k; z = C[2] + dz * k; } } }
    const q = forme(x, y, z), ox = fm[i] || Math.abs(x) > .125 ? sst(.1, .125, Math.abs(x)) * sst(.29, .26, y) * sst(.12, .06, z) : 0;   // oreilles : rapetissées vers leur attache
    if (ox > 0 && estPeau(i)) { const s = Math.sign(x), a = [s * .105, C[1] - .02, .0]; q[0] = lerp(q[0], a[0] + (q[0] - a[0]) * .7, ox); q[1] = lerp(q[1], a[1] + (q[1] - a[1]) * .86, ox); q[2] = lerp(q[2], a[2] + (q[2] - a[2]) * .86, ox); }
    pos.setXYZ(i, lerp(x, q[0], hd), lerp(y, q[1], hd), lerp(z, q[2], hd)); }
  pos.needsUpdate = true; geo.computeVertexNormals(); geo.attributes.normal.needsUpdate = true;
  const lobeM = new THREE.MeshStandardMaterial({ roughness: .56, side: THREE.DoubleSide }), teinteLobe = c => lobeM.color.set(v0.peau).multiply(new THREE.Color(c)).multiply(new THREE.Color().setRGB(.98, .9, .84)); teinteLobe('#fff');
  for (const m of head.children) if (m.isMesh && m !== coqueV) { m.material = lobeM; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const q = forme(p.getX(i), p.getY(i) + R0, p.getZ(i)); const a = [.105, C[1] - .02, 0]; p.setXYZ(i, a[0] + (q[0] - a[0]) * .7, a[1] + (q[1] - a[1]) * .86 - R0, q[2] * .86); } p.needsUpdate = true; }

  // ---------- 3. matières du modèle : mèches striées, tissu tissé + plis, peau vivante
  const rest = new Float32Array(pos.array); geo.setAttribute('repos', new THREE.BufferAttribute(rest, 3)); const mat = mesh.material, avant = mat.onBeforeCompile; mat.normalMap = null;
  const uPeau = { value: new THREE.Color('#fff') }, matiere = sh => { sh.uniforms.uPeau = uPeau; sh.vertexShader = 'attribute vec3 repos; attribute float cache; varying vec3 vRep; varying float vCa;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRep = repos; vCa = cache;');
    const pc = new THREE.Color(v0.peau); sh.fragmentShader = `#define PEAU vec3(${pc.r.toFixed(3)}, ${pc.g.toFixed(3)}, ${pc.b.toFixed(3)})\nuniform vec3 uPeau; varying vec3 vRep; varying float vCa;\n` + BRUIT + `
      vec3 bosse(vec3 N, float h, float k, vec3 vp){ vec3 sx = dFdx(vp), sy = dFdy(vp), r1 = cross(sy, N), r2 = cross(N, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * N - k * g); }
      float gMat, gH;\n` + sh.fragmentShader.replace('#include <map_fragment>', `if (vCa > .3) discard;
#include <map_fragment>
      { float lum = dot(diffuseColor.rgb, vec3(.333)); bool peau = diffuseColor.r > diffuseColor.b * 1.35 && diffuseColor.r > .3; if (vRep.y > .172 && lum >= .16) { peau = true; diffuseColor.rgb = PEAU; } gMat = peau ? 0. : (lum < .16 ? (vRep.y > ${(R0 + .012).toFixed(3)} ? 1. : 2.) : 3.); gH = 0.;
        if (gMat < .5) { float q = n3(vRep * 40.) * .6 + n3(vRep * 110.) * .4; diffuseColor.rgb *= mix(vec3(.93, .84, .8), vec3(1.05, 1.02, 1.), q); gH = 0.; diffuseColor.rgb *= vec3(1., .93, .87) * uPeau; }
        else if (gMat < 1.5) { vec3 d = vRep - vec3(0., .40, -.03); float a = atan(d.x, d.z), e = atan(length(d.xz), d.y + .05); float s = n3(vec3(a * 22., e * 3.2, 3.)) * .62 + n3(vec3(a * 58., e * 5., 9.)) * .38; diffuseColor.rgb = mix(vec3(.006, .005, .007), vec3(.036, .027, .027), smoothstep(.3, .85, s)); gH = s * .0024; }
        else if (gMat < 2.5) { float w = sin(vRep.x * 900. + vRep.y * 900.) * .5 + .5; float pli = n3(vRep * vec3(16., 9., 16.) + 4.) * .65 + n3(vRep * vec3(38., 17., 38.)) * .35; pli = abs(pli - .5) * 2.; diffuseColor.rgb = mix(vec3(.011, .012, .018), vec3(.03, .031, .042), n3(vRep * 230.) * .55 + w * .2 + pli * .25); gH = pli * .009 + n3(vRep * 380.) * .0004; } }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = gMat < .5 ? .56 : gMat < 1.5 ? .55 : gMat < 2.5 ? .88 : .5;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = bosse(normal, gH, 1., -vViewPosition);'); };
  mat.onBeforeCompile = sh => { avant(sh); sh.uniforms.faceBox = { value: new THREE.Vector4(9, 9, 1, 1) }; matiere(sh); }; mat.customProgramCacheKey = () => 'zeyro4'; mat.needsUpdate = true;

  // ---------- 4. peau et traits peints sur la coque
  const Q = 2048, can = document.createElement('canvas'); can.width = can.height = Q; const g = can.getContext('2d'), X = th => (th + TH) / (2 * TH) * Q, Y = ph => (P1 - ph) / (P1 - P0) * Q, kx = Q / (2 * TH), ky = Q / (P1 - P0);
  const [pr, pg, pb] = v0.peau.match(/\d+/g).map(Number), rgb = (m, a = 1) => `rgba(${pr * m[0] | 0},${pg * m[1] | 0},${pb * m[2] | 0},${a})`;
  const base = document.createElement('canvas'), bump = document.createElement('canvas'); base.width = base.height = bump.width = bump.height = Q; const b0 = base.getContext('2d'), h0 = bump.getContext('2d'); let sd = 7; const al_ = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  b0.fillStyle = rgb([1, .97, .94]); b0.fillRect(0, 0, Q, Q);
  const tache = (th, ph, rx, ry, col, a) => { b0.save(); b0.translate(X(th), Y(ph)); b0.scale(rx * kx, ry * ky); const gr = b0.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(.5, col.replace('A', a * .45)); gr.addColorStop(1, col.replace('A', 0)); b0.fillStyle = gr; b0.fillRect(-1, -1, 2, 2); b0.restore(); };
  for (const s of [-1, 1]) { tache(s * 33, -14, 20, 15, 'rgba(214,92,70,A)', .3); tache(s * EX, EY + 4, 15, 10, 'rgba(120,58,48,A)', .34); tache(s * (EX - 9), EY - 1, 7, 8, 'rgba(110,50,45,A)', .36); tache(s * EX, EY - 9, 13, 5, 'rgba(120,60,75,A)', .24); tache(s * 40, -40, 20, 20, 'rgba(120,66,46,A)', .28); tache(s * 5.5, NEZ - 1, 5, 4, 'rgba(190,70,55,A)', .3); }
  tache(0, NEZ + 1, 9, 6, 'rgba(214,80,62,A)', .34); tache(0, NEZ + 9, 2.6, 12, 'rgba(255,236,214,A)', .3); tache(0, 26, 40, 16, 'rgba(255,226,196,A)', .2); tache(0, -36.5, 12, 3, 'rgba(120,60,45,A)', .3); tache(0, -56, 45, 12, 'rgba(105,56,42,A)', .42);
  for (let i = 0; i < 9000; i++) { const x = al_() * Q, y = al_() * Q, r = 1 + al_() * 3; b0.fillStyle = al_() < .5 ? `rgba(120,55,40,${.02 + al_() * .05})` : `rgba(255,235,215,${.02 + al_() * .05})`; b0.beginPath(); b0.arc(x, y, r * 2, 0, 7); b0.fill(); }
  for (let i = 0; i < 46; i++) { const s = al_() < .5 ? -1 : 1, th = s * (8 + al_() * 26), ph = -9 - al_() * 11; b0.fillStyle = `rgba(140,72,46,${.14 + al_() * .2})`; b0.beginPath(); b0.ellipse(X(th), Y(ph), 3 + al_() * 4, 3 + al_() * 3.5, 0, 0, 7); b0.fill(); }   // quelques taches de rousseur
  h0.fillStyle = '#808080'; h0.fillRect(0, 0, Q, Q); for (let i = 0; i < 26000; i++) { const v = al_() < .7 ? 60 : 190; h0.fillStyle = `rgba(${v},${v},${v},${.1 + al_() * .2})`; h0.beginPath(); h0.arc(al_() * Q, al_() * Q, 1 + al_() * 2.4, 0, 7); h0.fill(); }
  const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const tb = new THREE.CanvasTexture(bump); tb.anisotropy = 4;
  const sm = new THREE.MeshPhysicalMaterial({ map: tex, bumpMap: tb, bumpScale: .5, roughness: .52, metalness: 0, transparent: true, sheen: .25, sheenRoughness: .5, sheenColor: new THREE.Color('#ff7a5a') });
  sm.onBeforeCompile = sh => { sh.vertexShader = 'attribute float alpha;\nvarying float vAl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAl = alpha;'); sh.fragmentShader = 'varying float vAl;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a = vAl;'); };
  const coque = new THREE.Mesh(sg, sm); coque.renderOrder = 2; coque.receiveShadow = true; head.add(coque);

  const poils = []; for (let i = 0; i < 150; i++) poils.push([al_(), al_(), al_(), al_()]);
  function oeil(s, e, look) { const cx = X(s * EX), cy = Y(EY), hw = 12.8 * kx, eh = 9 * ky, inn = -s, lid = cl(e.lid * 1.16), top = cy - eh * .66, bot = cy + eh * .52, U = x => (x - cx) / hw;
    const hautO = x => { const u = U(x); return lerp(top + eh * .02, bot - eh * .04, lid) + (u * u) * eh * .5 * (1 - lid * .75) + e.tilt * eh * .5 * u * inn - u * inn * -eh * .08; }, basO = x => { const u = U(x); return bot - u * u * eh * .42 - e.plisse * eh * .3 * (1 - u * u) + u * inn * eh * .06; };
    const trace = (f, a, b) => { for (let x = a, k = 0; x <= b; x += 4, k++) k ? g.lineTo(x, f(x)) : g.moveTo(x, f(x)); };
    if (lid < .95) { g.save(); g.beginPath(); trace(hautO, cx - hw, cx + hw); for (let x = cx + hw; x >= cx - hw; x -= 4) g.lineTo(x, Math.max(basO(x), hautO(x))); g.closePath(); g.clip();
      const bl = g.createRadialGradient(cx, cy, 0, cx, cy, hw); bl.addColorStop(0, '#f1ece6'); bl.addColorStop(.7, '#ddd2cb'); bl.addColorStop(1, '#b08f86'); g.fillStyle = bl; g.fillRect(cx - hw, top - eh, hw * 2, eh * 3);
      const r = eh * .6, ix = cx + look[0] * hw * .34, iy = cy + eh * .02 + look[1] * eh * .25, ir = g.createRadialGradient(ix, iy + r * .25, r * .15, ix, iy, r); ir.addColorStop(0, '#a9dcff'); ir.addColorStop(.45, '#3f8fe0'); ir.addColorStop(.82, '#1d4f9c'); ir.addColorStop(1, '#0b1c3c'); g.fillStyle = ir; g.beginPath(); g.arc(ix, iy, r, 0, 7); g.fill();
      g.lineWidth = 2; for (let k = 0; k < 44; k++) { const a = k / 44 * 6.283 + poils[k][0] * .1; g.strokeStyle = k % 3 ? 'rgba(190,230,255,.3)' : 'rgba(8,26,66,.4)'; g.beginPath(); g.moveTo(ix + Math.cos(a) * r * .46, iy + Math.sin(a) * r * .46); g.lineTo(ix + Math.cos(a) * r * (.72 + poils[k][1] * .2), iy + Math.sin(a) * r * (.72 + poils[k][1] * .2)); g.stroke(); }
      g.fillStyle = '#05060a'; g.beginPath(); g.arc(ix, iy, r * .42, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(ix + r * .3, iy - r * .34, r * .17, r * .2, .4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(ix - r * .3, iy + r * .36, r * .1, 0, 7); g.fill();
      g.strokeStyle = 'rgba(30,8,10,.34)'; g.lineWidth = eh * .5; g.beginPath(); trace(x => hautO(x) + eh * .08, cx - hw, cx + hw); g.stroke();   // ombre de la paupière sur l'œil
      g.fillStyle = 'rgba(200,110,100,.8)'; g.beginPath(); g.arc(cx + inn * hw * .95, cy + eh * .08, eh * .16, 0, 7); g.fill(); g.restore();
      g.strokeStyle = 'rgba(226,150,130,.75)'; g.lineWidth = eh * .07; g.beginPath(); trace(x => Math.max(basO(x), hautO(x)) + eh * .03, cx - hw * .9, cx + hw * .9); g.stroke(); }
    g.lineCap = 'round'; g.strokeStyle = '#150b0a'; const L = lid < .95 ? hautO : x => bot - eh * .12 + (1 - U(x) ** 2) * eh * .12;
    for (let x = cx - hw; x < cx + hw; x += 4) { const u = U(x) * -inn; g.lineWidth = eh * lerp(.07, .19, sst(-1, .7, u)); g.beginPath(); g.moveTo(x, L(x)); g.lineTo(x + 5, L(x + 5)); g.stroke(); }
    for (let k = 0; k < 11; k++) { const u = lerp(-.1, 1, k / 10), x = cx - inn * hw * u; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, L(x)); g.quadraticCurveTo(x - inn * eh * .1, L(x) - eh * .12, x - inn * eh * (.12 + .18 * u), L(x) - eh * (.14 + .12 * poils[k][2])); g.stroke(); }
    g.filter = 'blur(3px)'; g.strokeStyle = rgb([.5, .34, .3], .75); g.lineWidth = eh * .07; g.beginPath(); trace(x => L(x) - eh * (.3 + .22 * (1 - lid)) + U(x) ** 2 * eh * .12, cx - hw * .84, cx + hw * .92); g.stroke();                    // pli de la paupière
    g.strokeStyle = rgb([.6, .4, .36], .45 + .4 * e.plisse); g.lineWidth = eh * .1; g.beginPath(); trace(x => basO(x) + eh * (.36 - .1 * U(x) * inn), cx - hw * .6, cx + hw * .6); g.stroke(); g.filter = 'none';                                   // cerne
  }
  function sourcil(s, e, extra) { const inn = -s, x0 = X(s * (EX - 13)), x1 = X(s * (EX + 14)), y = Y(16) - (e.browY + extra) * 1.9, a = e.browAng, P = u => { const x = lerp(x0, x1, u); return [x, y + lerp(a * 105, -a * 34 + 16, u) - Math.sin(Math.min(1, u * 1.25) * Math.PI * .8) * 30]; }, ep = u => lerp(47, 11, u ** 1.4) * (u < .08 ? .55 + u * 5.6 : 1);
    g.fillStyle = 'rgba(24,14,12,.8)'; g.beginPath(); for (let k = 0; k <= 30; k++) { const [x, yy] = P(k / 30); k ? g.lineTo(x, yy - ep(k / 30) * .8) : g.moveTo(x, yy - ep(0) * .8); } for (let k = 30; k >= 0; k--) { const [x, yy] = P(k / 30); g.lineTo(x, yy + ep(k / 30) * .8); } g.fill();
    g.lineCap = 'round'; for (const q of poils) { const u = q[0], [x, yy] = P(u), v = (q[1] - .5) * 2 * ep(u); g.strokeStyle = q[2] < .5 ? 'rgba(12,7,7,.9)' : 'rgba(52,32,26,.8)'; g.lineWidth = 3 + q[3] * 2; const l = 26 + q[2] * 18; g.beginPath(); g.moveTo(x, yy + v); g.lineTo(x - inn * l * (.55 + u * .4), yy + v - l * (.62 - u * .55) - 3); g.stroke(); } }
  function bouche(e, parle) { const op = cl(e.open + parle * .75), cx = X(e.asym * .9), cy = Y(BY), w = (11 + e.smile * 1.3 + e.teeth * 1.8 - e.rond * op * 4.4) * kx, c = -e.smile * 26, hL = c + e.asym * 15, hR = c - e.asym * 15, h = op * 9.5 * ky * (e.rond > .5 ? 1.1 : 1), sup = 2.1 * ky, inf = 3 * ky;
    const haut = d => { g.moveTo(cx - w, cy + hL); g.bezierCurveTo(cx - w * .5, cy - d * .9 - h * .22, cx - w * .2, cy - d * 1.05 - h * .25, cx, cy - d * .78 - h * .25); g.bezierCurveTo(cx + w * .2, cy - d * 1.05 - h * .25, cx + w * .5, cy - d * .9 - h * .22, cx + w, cy + hR); }, bas = d => { g.bezierCurveTo(cx + w * .55, cy + h + d, cx - w * .55, cy + h + d, cx - w, cy + hL); };
    g.beginPath(); haut(sup); bas(inf); g.closePath(); const lv = g.createLinearGradient(0, cy - sup, 0, cy + h + inf); lv.addColorStop(0, 'rgba(176,96,78,.6)'); lv.addColorStop(.5, 'rgba(176,92,78,.75)'); lv.addColorStop(1, 'rgba(214,136,114,.5)'); g.fillStyle = lv; g.fill();
    if (op > .05) { g.save(); g.beginPath(); haut(4); bas(2); g.closePath(); g.fillStyle = '#25090a'; g.fill(); g.clip(); g.fillStyle = '#a5454a'; g.beginPath(); g.ellipse(cx, cy + h * .95, w * .55, h * .42, 0, 0, 7); g.fill();
        if (e.teeth > .3 || op > .3) { const dy = cy - h * .3, dh = Math.min(h * .55, 3 * ky) + e.teeth * h * .22; g.fillStyle = '#eee6d8'; g.fillRect(cx - w * .86, dy, w * 1.72, dh); g.strokeStyle = 'rgba(120,90,80,.55)'; g.lineWidth = 2.5; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(cx + k * w * .19, dy); g.lineTo(cx + k * w * .19, dy + dh); g.stroke(); } if (e.teeth > .6) { g.fillStyle = '#d9cfc0'; g.fillRect(cx - w * .7, cy + h * .62, w * 1.4, h * .3); } const om = g.createLinearGradient(0, dy, 0, dy + dh); om.addColorStop(0, 'rgba(40,8,10,.6)'); om.addColorStop(.6, 'rgba(40,8,10,0)'); g.fillStyle = om; g.fillRect(cx - w, dy, w * 2, dh); } g.restore(); }
    else { g.strokeStyle = 'rgba(62,20,20,.95)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - w, cy + hL); g.bezierCurveTo(cx - w * .4, cy + 4 + e.smile * 12, cx + w * .4, cy + 4 + e.smile * 12, cx + w, cy + hR); g.stroke(); }
    for (const [sx, hy] of [[-1, hL], [1, hR]]) { g.fillStyle = 'rgba(90,36,30,.35)'; g.beginPath(); g.ellipse(cx + sx * w * 1.03, cy + hy, 15, 11, 0, 0, 7); g.fill(); }
    const pl = Math.max(0, e.smile * .5 + e.plisse * .7); if (pl > .05) { g.filter = 'blur(12px)'; g.strokeStyle = rgb([.62, .42, .36], Math.min(.4, pl)); g.lineWidth = 24; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(X(sx * 9.5), Y(NEZ + 1)); g.quadraticCurveTo(X(sx * 15), Y(NEZ - 5), X(sx * 15.5), Y(BY + 1)); g.stroke(); } g.filter = 'none'; } }
  let cle = '';
  function draw(t, st = {}) { const e = V.etat(t, st), look = st.look || [0, 0], k = JSON.stringify([e, look, st.parle]); if (k === cle) return; cle = k; g.drawImage(base, 0, 0);
    for (const s of [-1, 1]) { g.fillStyle = 'rgba(52,16,14,.8)'; g.beginPath(); g.ellipse(X(s * 3.1), Y(NEZ - 3.3), 1.7 * kx, .8 * ky, s * -.35, 0, 7); g.fill(); oeil(s, e, look); sourcil(s, e, s > 0 ? e.browR : 0); }
    if (e.plisse > .2) { g.strokeStyle = rgb([.55, .38, .33], e.plisse); g.lineWidth = 12; g.filter = 'blur(5px)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(s * 2.6), Y(9)); g.lineTo(X(s * 2), Y(14)); g.stroke(); } g.filter = 'none'; }
    bouche(e, st.parle || 0); tex.needsUpdate = true; }
  v0.draw(0, {}); draw(0, {});
  return { zey, vis: { draw, teinte(c) { uPeau.value.set(c); sm.color.set(c); teinteLobe(c); }, peau: v0.peau, tex } };
}
