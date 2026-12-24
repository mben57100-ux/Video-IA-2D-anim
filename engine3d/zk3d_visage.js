// Visage animé pour un perso Meshy (texture peinte) : on efface les yeux / sourcils / bouche peints
// et on les redessine chaque image sur un canvas (paupières, clignement, sourcils, bouche qui parle, soupir, colère…).
// Le canvas est plaqué en projection frontale (coordonnées de pose de repos) sur les seuls « îlots UV » du visage
// (les mèches de cheveux devant le front sont d'autres îlots → elles restent devant).
import * as THREE from 'three';

// repères du visage de zeyro_v3b (unités normalisées : hauteur du modèle = 1)
export const REP_ZEYRO = { x0: -.125, x1: .125, y0: .135, y1: .315, eyeX: .057, eyeY: .2297, browY: .279, mouthY: .182, eyeW: .066, eyeH: .036 };

const lerp = (a, b, k) => a + (b - a) * k, cl = x => Math.max(0, Math.min(1, x));
export const PRESETS = {
  blase:    { lid: .44, tilt: .05, browY: 0, browAng: .06, browR: 0, open: 0, smile: -.12, asym: 0, teeth: 0, rond: 0, plisse: .1 },
  neutre:   { lid: .25, tilt: 0, browY: 4, browAng: 0, browR: 0, open: 0, smile: 0, asym: 0, teeth: 0, rond: 0, plisse: 0 },
  soupir:   { lid: .93, tilt: -.25, browY: 14, browAng: -.3, browR: 0, open: .38, smile: -.2, asym: 0, teeth: 0, rond: 1, plisse: 0 },
  agace:    { lid: .38, tilt: .22, browY: -8, browAng: .3, browR: 0, open: 0, smile: -.45, asym: -.3, teeth: 0, rond: 0, plisse: .25 },
  enerve:   { lid: .3, tilt: .38, browY: -16, browAng: .5, browR: 0, open: .22, smile: -.5, asym: 0, teeth: 1, rond: 0, plisse: .4 },
  cri:      { lid: .22, tilt: .38, browY: -18, browAng: .55, browR: 0, open: 1, smile: -.25, asym: 0, teeth: 1, rond: 0, plisse: .45 },
  narquois: { lid: .46, tilt: .02, browY: 0, browAng: .04, browR: 22, open: 0, smile: .55, asym: .9, teeth: 0, rond: 0, plisse: .15 },
  degout:   { lid: .5, tilt: .1, browY: 2, browAng: .15, browR: 18, open: .12, smile: -.6, asym: -.7, teeth: 1, rond: 0, plisse: .35 },
  surpris:  { lid: .02, tilt: 0, browY: 18, browAng: -.1, browR: 0, open: .3, smile: 0, asym: 0, teeth: 0, rond: 1, plisse: 0 },
  content:  { lid: .5, tilt: -.05, browY: 6, browAng: -.05, browR: 0, open: 0, smile: .7, asym: .15, teeth: 0, rond: 0, plisse: .5 },
  mache:    { lid: .55, tilt: 0, browY: 2, browAng: 0, browR: 6, open: 0, smile: .1, asym: .3, teeth: 0, rond: 0, plisse: .2 },
};
function melange(a, b, k) { const o = {}; for (const key in a) o[key] = lerp(a[key], b[key] ?? a[key], k); return o; }

// état du visage (mélange des expressions + clignements) à l'instant t ; partagé avec zk3d_zeyro4.js
export function etat(t, { seq = [[0, 'blase']], fondu = .2, ferme = null, vif = false, decal = 0 } = {}) {
      let i = 0; while (i + 1 < seq.length && t >= seq[i + 1][0]) i++;
      let e = PRESETS[seq[i][1]] || PRESETS.blase;
      if (i > 0 && vif) { const x = t - seq[i][0], k = x < .07 ? x / .07 * 1.35 : 1 + .35 * Math.exp(-(x - .07) * 16); e = melange(PRESETS[seq[i - 1][1]] || PRESETS.blase, e, k); for (const c of ['lid', 'open', 'plisse', 'teeth', 'rond']) e[c] = cl(e[c]); }   // l'expression claque, dépasse un peu puis se pose
      else if (i > 0) { const k = cl((t - seq[i][0]) / fondu); e = melange(PRESETS[seq[i - 1][1]] || PRESETS.blase, e, k * k * (3 - 2 * k)); }
      e = Object.assign({}, e);
      const ph = (t + (decal || 0)) % (vif ? 2.3 : 3.9); if (ph < .14) e.lid = Math.max(e.lid, 1 - Math.abs(ph - .07) / .07 * .15 + .1);   // clignement
      if (ferme != null) e.lid = Math.max(e.lid, ferme);
      return e;
}
export function visage(perso, rep = REP_ZEYRO, o = {}) {
  let this_coque = null; const R0 = o.neck ?? .15;
  const mesh = perso.mesh, geo = mesh.geometry, mat = mesh.material;
  const pos = geo.attributes.position, uv = geo.attributes.uv, idx = geo.index.array, n = pos.count;
  // ---- lecture de la texture pour classer les îlots (cheveux = sombres et hauts) + couleur de peau
  const img = mat.map.image, S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g0 = cv.getContext('2d'); g0.drawImage(img, 0, 0, S, S); const px = g0.getImageData(0, 0, S, S).data;
  const col = i => { const u = uv.getX(i), v = uv.getY(i); const x = Math.min(S - 1, Math.max(0, Math.floor(u * S))), y = Math.min(S - 1, Math.max(0, Math.floor((mat.map.flipY ? 1 - v : v) * S))); const k = (y * S + x) * 4; return [px[k], px[k + 1], px[k + 2]]; };
  // îlots UV : cheveux = îlots sombres qui commencent haut ; le reste du devant de la tête = visage
  const par = new Int32Array(n).map((_, i) => i), find = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  for (let f = 0; f < idx.length; f += 3) { const a = find(idx[f]), b = find(idx[f + 1]), c = find(idx[f + 2]); par[a] = b; par[find(c)] = find(b); }
  const st = new Map(), isSkin = c => c[0] > 170 && c[0] - c[2] > 35;
  for (let i = 0; i < n; i++) { const r = find(i), c = col(i), s = st.get(r) || { n: 0, dark: 0, ymin: 9 }; s.n++; if (c[0] + c[1] + c[2] < 200) s.dark++; s.ymin = Math.min(s.ymin, pos.getY(i)); st.set(r, s); }
  const fm = new Float32Array(n), skins = [], nor = geo.attributes.normal, PK = [];
  const nez = (x, y) => Math.abs(x) < .026 && y > rep.mouthY + .01 && y < rep.eyeY;
  const trait = (x, y) => Math.abs(x) > .008 && Math.abs(x) < .13 && ((y > rep.eyeY - .04 && y < rep.eyeY + .034) || (y > rep.browY - .026 && y < rep.browY + .04));
  for (let i = 0; i < n; i++) { const s = st.get(find(i)), x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    fm[i] = (s.dark / s.n > .5 && s.ymin > .27) || z < 0 ? 0 : 1;
    const c = col(i); if (fm[i] && Math.abs(x) < .1 && y > .15 && y < .3 && isSkin(c)) skins.push(c); }
  pos.needsUpdate = nor.needsUpdate = true;
  // boucle d'oreille : petits îlots dans la zone du lobe → écrasés (invisibles)
  if (o.sansBoucle) { mat.side = THREE.DoubleSide; const [bx0, bx1, by0, by1] = o.sansBoucle, cnt = new Map(), ok = new Map(), cs = new Map();
    for (let i = 0; i < n; i++) { const r = find(i), x = pos.getX(i), y = pos.getY(i); cnt.set(r, (cnt.get(r) || 0) + 1); const c = col(i), a = cs.get(r) || [0, 0, 0]; cs.set(r, [a[0] + c[0], a[1] + c[1], a[2] + c[2]]); const dans = x > bx0 && x < bx1 && y > by0 && y < by1; ok.set(r, (ok.get(r) ?? true) && dans); }
    for (let i = 0; i < n; i++) { const r = find(i); const m = cs.get(r), peauI = (m[0] + m[1] + m[2]) < 300 * cnt.get(r); if (ok.get(r) && cnt.get(r) < 120 && !peauI) { pos.setXYZ(i, bx0 - .02, (by0 + by1) / 2, 0); } } }
  // attache de la boucle fondue dans le lobe droit : on retire ces triangles et on pose derrière le lobe gauche (propre) en miroir
  let lobe = null;
  if (o.sansBoucle) { const tri = f => [idx[f], idx[f + 1], idx[f + 2]], P = [], N = [], U = [];
    for (let f = 0; f < idx.length; f += 3) { const T = tri(f); if (T.every(i => pos.getX(i) < -.088 && pos.getX(i) > -.175 && pos.getY(i) > .15 && pos.getY(i) < .235 && pos.getZ(i) > -.03 && pos.getZ(i) < .075) && T.every(i => { const c = col(i); return c[0] + c[1] + c[2] > 380; }))
      for (const i of [T[0], T[2], T[1]]) { P.push(-pos.getX(i), pos.getY(i) - R0, pos.getZ(i)); N.push(-nor.getX(i), nor.getY(i), nor.getZ(i)); U.push(uv.getX(i), uv.getY(i)); } }
    let ote = 0; for (let f = 0; f < idx.length; f += 3) { const T = tri(f); if (T.every(i => pos.getX(i) > .098 && pos.getX(i) < .136 && pos.getY(i) > .166 && pos.getY(i) < .207 && pos.getZ(i) > .004 && pos.getZ(i) < .056) || T.every(i => pos.getX(i) > .102 && pos.getX(i) < .134 && pos.getY(i) > .165 && pos.getY(i) < .1925 && pos.getZ(i) > -.021 && pos.getZ(i) < .056)) { idx[f + 1] = idx[f + 2] = idx[f]; ote++; } }
    geo.index.needsUpdate = true; lobe = new THREE.BufferGeometry(); lobe.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lobe.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); lobe.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    const m = new THREE.Mesh(lobe, mat.clone()); m.castShadow = false; perso.bones.head.add(m); console.log('DBG lobe', ote, 'triangles ôtés,', P.length / 9, 'copiés'); }
  geo.setAttribute('faceMask', new THREE.BufferAttribute(fm, 1));
  const med = k => skins.map(c => c[k]).sort((a, b) => a - b)[skins.length >> 1] | 0;
  const peau = o.peau || `rgb(${med(0)},${med(1)},${med(2)})`;
  // ---- canvas d'expression
  const PX = o.dessin ? 4000 : 4000, Wc = Math.round((rep.x1 - rep.x0) * PX), Hc = Math.round((rep.y1 - rep.y0) * PX);
  const can = document.createElement('canvas'); can.width = Wc; can.height = Hc; const g = can.getContext('2d');
  const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const U = { faceTex: { value: tex }, faceBox: { value: new THREE.Vector4(rep.x0, rep.y0, rep.x1 - rep.x0, rep.y1 - rep.y0) } };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute float faceMask;\nvarying float vFM;\nvarying vec2 vFP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFM = faceMask; vFP = position.xy;');
    sh.fragmentShader = 'uniform sampler2D faceTex;\nuniform vec4 faceBox;\nvarying float vFM;\nvarying vec2 vFP;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 fuv = (vFP - faceBox.xy) / faceBox.zw;
      if (vFM > .5 && fuv.x > 0. && fuv.x < 1. && fuv.y > 0. && fuv.y < 1.) { vec4 fe = texture2D(faceTex, fuv); diffuseColor.rgb = mix(diffuseColor.rgb, fe.rgb, fe.a); }`);
  };
  mat.customProgramCacheKey = () => 'visage';
  mat.needsUpdate = true;

  // ---- « peau » lisse posée sur la bande yeux + sourcils : cache le relief des traits peints du modèle
  {
    const GX = 120, GY = 90, dep = new Float32Array(GX * GY).fill(-1), gx = x => (x - rep.x0) / (rep.x1 - rep.x0) * (GX - 1), gy = y => (y - rep.y0) / (rep.y1 - rep.y0) * (GY - 1);
    for (let f = 0; f < idx.length; f += 3) { const T = [idx[f], idx[f + 1], idx[f + 2]]; if (!T.every(i => fm[i] && pos.getZ(i) > 0)) continue;
      const P = T.map(i => [gx(pos.getX(i)), gy(pos.getY(i)), pos.getZ(i)]);
      const mnx = Math.max(0, Math.floor(Math.min(...P.map(p => p[0])))), mxx = Math.min(GX - 1, Math.ceil(Math.max(...P.map(p => p[0])))), mny = Math.max(0, Math.floor(Math.min(...P.map(p => p[1])))), mxy = Math.min(GY - 1, Math.ceil(Math.max(...P.map(p => p[1]))));
      const d = (P[1][1] - P[2][1]) * (P[0][0] - P[2][0]) + (P[2][0] - P[1][0]) * (P[0][1] - P[2][1]); if (Math.abs(d) < 1e-9) continue;
      for (let yy = mny; yy <= mxy; yy++) for (let xx = mnx; xx <= mxx; xx++) { const l0 = ((P[1][1] - P[2][1]) * (xx - P[2][0]) + (P[2][0] - P[1][0]) * (yy - P[2][1])) / d, l1 = ((P[2][1] - P[0][1]) * (xx - P[2][0]) + (P[0][0] - P[2][0]) * (yy - P[2][1])) / d, l2 = 1 - l0 - l1;
        if (l0 < -.05 || l1 < -.05 || l2 < -.05) continue; const z = l0 * P[0][2] + l1 * P[1][2] + l2 * P[2][2]; const k = yy * GX + xx; if (z > dep[k]) dep[k] = z; } }
    // flou gaussien (ignore les trous)
    const blur = (src, r) => { const out = new Float32Array(src.length).fill(-1), w = []; for (let k = -3 * r; k <= 3 * r; k++) w.push(Math.exp(-k * k / (2 * r * r)));
      const tmp = new Float32Array(src.length).fill(-1);
      for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { let a = 0, b = 0; for (let k = -3 * r; k <= 3 * r; k++) { const xx = x + k; if (xx < 0 || xx >= GX) continue; const v = src[y * GX + xx]; if (v < -.5) continue; a += w[k + 3 * r] * v; b += w[k + 3 * r]; } if (b > 0) tmp[y * GX + x] = a / b; }
      for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { let a = 0, b = 0; for (let k = -3 * r; k <= 3 * r; k++) { const yy = y + k; if (yy < 0 || yy >= GY) continue; const v = tmp[yy * GX + x]; if (v < -.5) continue; a += w[k + 3 * r] * v; b += w[k + 3 * r]; } if (b > 0) out[y * GX + x] = a / b; }
      return out; };
    const zb = blur(dep, 3);
    const lis = (fx, fy) => { fx = Math.min(GX - 1.001, Math.max(0, fx)); fy = Math.min(GY - 1.001, Math.max(0, fy)); const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * GX + i, q = [zb[k], zb[k + 1], zb[k + GX], zb[k + GX + 1]]; if (Math.min(...q) < -.5) return Math.max(...q); return lerp(lerp(q[0], q[1], u), lerp(q[2], q[3], u), v); };   // interpolé (sinon : rayures)
    const yA = rep.eyeY - .036, yB = rep.browY + .036, xr = rep.x1 - (o.large ? .003 : .012);
    const pts = [], uvs = [], al = [], ind = [], NX = 70, NY = 40;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const x = -xr + 2 * xr * i / NX, y = yA + (yB - yA) * j / NY, z = lis(gx(x), gy(y));
      pts.push(x, y - R0, (z < -.5 ? 0 : z) + .0022 + (o.large ? .004 * Math.max(0, Math.min(1, (Math.abs(x) - .07) / .025)) : 0)); uvs.push((x - rep.x0) / (rep.x1 - rep.x0), (y - rep.y0) / (rep.y1 - rep.y0));
      const ex = Math.min(1, (xr - Math.abs(x)) / (o.large ? .011 : .022)), ey = Math.min(1, (y - yA) / .012, (yB - y) / .012), nz = Math.hypot(x / .03, (y - (rep.mouthY + rep.eyeY) / 2 - .008) / .028);
      al.push(z < -.5 ? 0 : Math.max(0, Math.min(ex, ey, Math.min(1, (nz - 1) / .4))) * (o.large ? 1 - Math.min(1, Math.max(0, (Math.abs(x) - .085) / .012)) * Math.min(1, Math.max(0, (rep.eyeY + .018 - y) / .02)) : 1));
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; ind.push(a, a + 1, a + NX + 2, a, a + NX + 2, a + NX + 1); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); sg.setAttribute('alpha', new THREE.Float32BufferAttribute(al, 1)); sg.setIndex(ind); sg.computeVertexNormals();
    const sm = new THREE.MeshStandardMaterial({ map: tex, roughness: mat.roughness, metalness: 0, transparent: true, depthWrite: false });
    sm.onBeforeCompile = sh => { sh.vertexShader = 'attribute float alpha;\nvarying float vAl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAl = alpha;');
      sh.fragmentShader = 'varying float vAl;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a = ' + (o.dessin ? 'smoothstep(.42, .58, vAl)' : 'vAl') + ';'); };
    const coque = new THREE.Mesh(sg, sm); coque.renderOrder = 2; coque.receiveShadow = true; perso.bones.head.add(coque); this_coque = coque;
  }
  const X = x => (x - rep.x0) * PX, Y = y => (rep.y1 - y) * PX;
  const IRIS = o.iris || ['#7fc4ff', '#2f74d8', '#123a7a'], ew = rep.eyeW * PX, eh = rep.eyeH * PX, ENC = '#120c0a', LEVRE = '#4a2420';
  function oeil(cx, cy, s, e, look) {           // s = -1 œil gauche de l'image, +1 droit ; « intérieur » = vers le nez
    const hw = ew / 2, top = cy - eh * .62, bot = cy + eh * .5;
    const almond = () => { g.beginPath(); g.moveTo(cx - hw, cy + eh * .05); g.quadraticCurveTo(cx - hw * .2, top - eh * .25, cx + hw, cy - eh * .02); g.quadraticCurveTo(cx + hw * .1, bot + eh * .3, cx - hw, cy + eh * .05); g.closePath(); };
    const lid = cl(e.lid), inner = -s;            // côté intérieur en x
    const lidY = x => { const u = (x - cx) / hw; const base = lerp(top + eh * .05, bot, lid); return base + e.tilt * eh * .55 * (u * inner) + (1 - u * u) * -eh * .12 * (1 - lid); };
    const lowY = x => { const u = (x - cx) / hw; return bot - e.plisse * eh * .28 * (1 - u * u) - (1 - u * u) * eh * .05; };
    if (lid < .97) {
      g.save(); almond(); g.clip();
      g.fillStyle = '#fbfaf6'; g.fillRect(cx - hw - 4, top - eh, ew + 8, eh * 3);
      const ix = cx + look[0] * hw * .3, iy = cy + eh * .06 + look[1] * eh * .18, r = eh * .5;
      const ir = g.createRadialGradient(ix, iy - r * .3, r * .1, ix, iy, r); ir.addColorStop(0, IRIS[0]); ir.addColorStop(.7, IRIS[1]); ir.addColorStop(1, IRIS[2]);
      g.fillStyle = ir; g.beginPath(); g.arc(ix, iy, r, 0, 7); g.fill();
      g.fillStyle = ENC; g.beginPath(); g.arc(ix, iy, r * .45, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ix + r * .32, iy - r * .38, r * .2, 0, 7); g.fill(); g.beginPath(); g.arc(ix - r * .3, iy + r * .3, r * .08, 0, 7); g.fill();
      // paupière supérieure (couleur peau) + paupière inférieure (plissée)
      g.fillStyle = peau; g.beginPath(); g.moveTo(cx - hw - 6, top - eh); for (let x = cx - hw - 6; x <= cx + hw + 6; x += 4) g.lineTo(x, lidY(x)); g.lineTo(cx + hw + 6, top - eh); g.fill();
      g.beginPath(); g.moveTo(cx - hw - 6, bot + eh); for (let x = cx - hw - 6; x <= cx + hw + 6; x += 4) g.lineTo(x, lowY(x)); g.lineTo(cx + hw + 6, bot + eh); g.fill();
      g.restore();
      // trait de cils épais sur la paupière + petite pointe extérieure
      g.strokeStyle = ENC; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = eh * .2; g.beginPath();
      for (let x = cx - hw * .98, f = 1; x <= cx + hw * .98; x += 4, f = 0) f ? g.moveTo(x, lidY(x)) : g.lineTo(x, lidY(x)); g.stroke();
      const ox = cx - inner * hw * .98; g.lineWidth = eh * .12; g.beginPath(); g.moveTo(ox, lidY(ox)); g.lineTo(ox - inner * eh * .28, lidY(ox) - eh * .14); g.stroke();
      g.strokeStyle = 'rgba(90,50,40,.55)'; g.lineWidth = eh * .06; g.beginPath(); for (let x = cx - hw * .7, f = 1; x <= cx + hw * .7; x += 4, f = 0) f ? g.moveTo(x, lowY(x) + 2) : g.lineTo(x, lowY(x) + 2); g.stroke();
    } else {                                      // œil fermé : arc
      g.strokeStyle = ENC; g.lineCap = 'round'; g.lineWidth = eh * .17; g.beginPath(); g.moveTo(cx - hw * .9, cy - eh * .1); g.quadraticCurveTo(cx, cy + eh * (e.smile > .3 ? -.5 : .25), cx + hw * .9, cy - eh * .1); g.stroke();
    }
  }
  function sourcil(cx, s, e, extra) {
    const L = ew * 1.12, y = Y(rep.browY) - (e.browY + extra) * 1.6, inner = -s, a = e.browAng;
    const xi = cx + inner * L * .46, xo = cx - inner * L * .52, yi = y + a * 85, yo = y - a * 40 + 6;
    const ym = (yi + yo) / 2 - 14 - Math.max(0, -a) * 10;
    g.fillStyle = ENC; g.beginPath();
    g.moveTo(xi, yi - 36); g.quadraticCurveTo((xi + xo) / 2, ym - 36, xo, yo - 16); g.lineTo(xo, yo + 10); g.quadraticCurveTo((xi + xo) / 2, ym + 30, xi, yi + 32); g.closePath(); g.fill();
    g.beginPath(); g.arc(xi, yi - 2, 34, 0, 7); g.fill();
  }
  function bouche(e, parle, t) {
    const cx = X(0) + e.asym * 6, cy = Y(rep.mouthY), w = 66 + e.smile * 10 + e.teeth * 22, op = cl(e.open + parle * .75);
    const hL = -e.smile * 16 + e.asym * 10, hR = -e.smile * 16 - e.asym * 10;   // hauteur des coins (négatif = remonte)
    if (e.rond > .5 && op > .05) {
      const r = 16 + op * 32; g.fillStyle = '#3a1210'; g.beginPath(); g.ellipse(cx, cy + 4, r * .8, r, 0, 0, 7); g.fill(); g.strokeStyle = LEVRE; g.lineWidth = 5; g.stroke(); return;
    }
    if (op < .06) {
      g.strokeStyle = LEVRE; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - w, cy + hL); g.quadraticCurveTo(cx, cy + e.smile * 14, cx + w, cy + hR); g.stroke(); return;
    }
    const h = 12 + op * 80;
    const chemin = () => { g.beginPath(); g.moveTo(cx - w, cy + hL); g.quadraticCurveTo(cx, cy - h * .25 + e.smile * 10, cx + w, cy + hR);
      g.quadraticCurveTo(cx + w * .2, cy + h * (1 + e.smile * .2), cx - w, cy + hL); g.closePath(); };
    g.fillStyle = '#3a1210'; chemin(); g.fill();
    g.save(); g.clip();
    if (e.teeth > .3 || op > .55) { g.fillStyle = '#fbf8f0'; g.fillRect(cx - w, cy - h, w * 2, h * .55 + (e.teeth > .6 && op < .4 ? h * .9 : 0)); if (e.teeth > .6) { g.strokeStyle = '#c9c0b4'; g.lineWidth = 2; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(cx + k * w / 4, cy - h); g.lineTo(cx + k * w / 4, cy + h); g.stroke(); } } }
    g.fillStyle = '#c4545a'; g.beginPath(); g.ellipse(cx, cy + h * .95, w * .55, h * .4, 0, 0, 7); g.fill();
    g.restore(); g.strokeStyle = LEVRE; g.lineWidth = 5; g.lineJoin = 'round'; chemin(); g.stroke();
  }
  // ---- STYLE « DESSIN » : visage minimal (yeux ronds coupés net par la paupière, sourcils fins, toute petite bouche qui s'ouvre en ovale)
  function oeilD(cx, cy, s, e, look) {
    const hw = 92, hh = 116, lid = cl(e.lid), inner = -s, yL = x => cy - hh + 2 * hh * lid * .98 + e.tilt * 60 * ((x - cx) / hw * inner), low = cy + hh - e.plisse * 62;
    if (lid > .86) { g.strokeStyle = ENC; g.lineCap = 'round'; g.lineWidth = 17; g.beginPath(); g.moveTo(cx - hw, cy + 26); g.quadraticCurveTo(cx, cy + (e.smile > .3 ? -20 : 62), cx + hw, cy + 26); g.stroke(); return; }
    g.save(); g.beginPath(); g.ellipse(cx, cy, hw, hh, 0, 0, 7); g.clip(); g.fillStyle = '#fbfaf6'; g.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
    const ix = cx + look[0] * hw * .52 - s * 6, iy = cy + 12 + look[1] * hh * .42 + lid * 14, rx = 53, ry = 70;
    g.fillStyle = IRIS[1]; g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = IRIS[0]; g.beginPath(); g.ellipse(ix, iy + 24, rx * .74, ry * .56, 0, 0, 7); g.fill();
    g.fillStyle = '#0c0a18'; g.beginPath(); g.ellipse(ix, iy - 4, rx * .6, ry * .62, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix + 20, iy - 26, 11, 15, 0, 0, 7); g.fill();
    g.fillStyle = peau; g.beginPath(); g.moveTo(cx - hw - 9, cy - hh - 90); g.lineTo(cx - hw - 9, yL(cx - hw - 9)); g.lineTo(cx + hw + 9, yL(cx + hw + 9)); g.lineTo(cx + hw + 9, cy - hh - 90); g.fill(); if (e.plisse > .05) g.fillRect(cx - hw - 9, low, hw * 2 + 18, hh);
    g.restore(); const ly = x => Math.sqrt(Math.max(0, 1 - ((x - cx) / hw) ** 2)) * hh;
    const y0 = yL(cx), dy = Math.min(1, Math.abs((y0 - cy) / hh)), w = hw * Math.sqrt(1 - dy * dy * .82) + 7; g.strokeStyle = ENC; g.lineCap = 'round'; g.lineWidth = 19; g.beginPath(); g.moveTo(cx - w, yL(cx - w)); g.lineTo(cx + w, yL(cx + w)); g.stroke();
    if (e.plisse > .05) { g.lineWidth = 7; g.strokeStyle = 'rgba(90,40,50,.6)'; g.beginPath(); g.moveTo(cx - hw * .62, low); g.lineTo(cx + hw * .62, low); g.stroke(); }
  }
  function sourcilD(cx, s, e, extra) {
    const inner = -s, y = Y(rep.browY) - 34 - (e.browY * 1.5 + extra * 2.6), a = e.browAng, xi = cx + inner * 82, xo = cx - inner * 96, yi = y + a * 74, yo = y - a * 34 + 16, ym = Math.min(yi, yo) - 22 - extra * .7;
    g.fillStyle = ENC; g.beginPath(); g.moveTo(xi, yi - 18); g.quadraticCurveTo(cx, ym - 21, xo, yo - 5); g.quadraticCurveTo(cx, ym + 24, xi, yi + 19); g.closePath(); g.fill();
  }
  function boucheD(e, parle) {
    const cx = X(0) + e.asym * 16, cy = Y(rep.mouthY) - 14, op = cl(Math.max(e.open * (e.rond > .5 ? 1 : .8), parle)), w = 40 + e.smile * 12;
    if (op < .1) { g.strokeStyle = '#3a1520'; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(cx - w, cy - e.smile * 7 + e.asym * 12); g.quadraticCurveTo(cx, cy + e.smile * 15, cx + w, cy - e.smile * 7 - e.asym * 14); g.stroke(); return; }
    const rx = e.rond > .5 ? 24 + op * 16 : 36 + op * 14, ry = 9 + op * (e.rond > .5 ? 62 : 44); g.save(); g.translate(cx, cy + ry * .35); g.rotate(-e.asym * .16); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fillStyle = '#2c0b14'; g.fill(); g.save(); g.clip();
    if (op > .3) { g.fillStyle = '#b8434f'; g.beginPath(); g.ellipse(0, ry * .95, rx * .8, ry * .5, 0, 0, 7); g.fill(); } if (e.teeth > .8 && op > .5) { g.fillStyle = '#fbf8f0'; g.fillRect(-rx, -ry, rx * 2, ry * .5); } g.restore(); g.restore();
  }
  // ---- API : seq = [[t, 'preset'], …] (fondu .2 s) ; parle 0..1 ; look [x,y] ; clign auto
  return {
    peau, tex,
    draw(t, { seq = [[0, 'blase']], parle = 0, look = [0, 0], fondu = .2, joues = 0, ferme = null, vif = false } = {}) {
      const e = etat(t, { seq, fondu, ferme, vif, decal: o.decal });
      g.clearRect(0, 0, Wc, Hc);
      // fond peau (efface les traits peints) avec bord doux
      const gr = g.createRadialGradient(Wc / 2, Hc * .52, Hc * .38, Wc / 2, Hc * .52, Hc * .62); gr.addColorStop(0, peau); gr.addColorStop(1, peau.replace('rgb', 'rgba').replace(')', ',0)'));
      g.save(); g.scale(Wc / Hc, 1); g.fillStyle = gr; g.fillRect(0, 0, Hc, Hc); g.restore();
      g.fillStyle = peau; if (o.dessin) g.fillRect(0, 0, Wc, Hc); else g.fillRect(Wc * .08, Hc * .08, Wc * .84, Hc * .84);
      if (joues > 0) { g.fillStyle = `rgba(235,120,110,${.25 * joues})`; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X(s * rep.eyeX * 1.15), Y(rep.mouthY + .02), 70, 34, 0, 0, 7); g.fill(); } }
      if (o.dessin) { const pq = parle < .12 ? 0 : parle < .4 ? .32 : parle < .7 ? .6 : .85; for (const s of [-1, 1]) { const cx = X(s * rep.eyeX * .98); oeilD(cx, Y(rep.eyeY), s, e, look); sourcilD(cx, s, e, s > 0 ? e.browR : 0); } boucheD(e, pq); tex.needsUpdate = true; return; }
      for (const s of [-1, 1]) { const cx = X(s * rep.eyeX); oeil(cx, Y(rep.eyeY), s, e, look); sourcil(cx, s, e, s > 0 ? e.browR : 0); }
      bouche(e, parle, t);
      tex.needsUpdate = true;
    },
  };
}
