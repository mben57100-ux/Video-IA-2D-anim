// =====================================================================
//  TÊTE DE ZEYRO sculptée par le code (surfaces lisses haute définition) : crâne, oreilles, nez, calotte + vraies mèches en pointe.
//  tete(zey, vis) après V.visage(..., { dessin: true }) : remplace la tête low-poly ; le visage reste dessiné sur le canvas animé `vis.tex`.
//  Matières et contour : `encre` de zk3d_encre.js (encrerPerso les prend en charge via userData.encreTete).
// =====================================================================
import { THREE } from './zk3d.js';
import { REP_ZEYRO as R } from './zk3d_visage.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = x => Math.max(0, Math.min(1, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180;
const NECK = .15, C = V(0, .252, .002), RX = .138, RY = .117, RZ = .122;
// surface du crâne dans la direction (az : 0 = face, + = côté R ; el : hauteur) ; joues un peu plus pleines en bas, front un peu plus étroit
const dir = (az, el) => V(Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), Math.cos(az * RAD) * Math.cos(el * RAD));
const crane = d => { const q = 2.35, r = Math.pow(Math.pow(Math.abs(d.x) / RX, q) + Math.pow(Math.abs(d.y) / RY, q) + Math.pow(Math.abs(d.z) / RZ, q), -1 / q); return r * (1 + .035 * sm(.1, -.55, d.y) * (1 - sm(-.75, -1, d.y)) - .03 * sm(.3, .9, d.y)); };
const pt = (az, el, k = 1) => { const d = dir(az, el); return d.clone().multiplyScalar(crane(d) * k).add(C); };
const surface = (f, NU, NV) => { const P = [], I = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const p = f(i / NU, j / NV); P.push(p.x, p.y - NECK, p.z); } for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i; I.push(a, a + 1, a + NU + 2, a, a + NU + 2, a + NU + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const n = g.attributes.normal; for (let j = 0; j <= NV; j++) { const a = j * (NU + 1), b = a + NU, v = V().fromBufferAttribute(n, a).add(V().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } return g; };      // couture sans trait
const joindre = L => { const P = [], N = [], I = []; let o = 0; for (const g of L) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + o); o += g.attributes.position.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
// mèche : de la racine (az, el, k) à la pointe, bombée, aplatie, qui finit en pointe fine ; gonfle = hauteur du bombé
function meche([a1, e1, k1], [a2, e2, k2], large, o = {}) {
  const A = pt(a1, e1, k1), B = pt(a2, e2, k2), M = pt((a1 + a2) / 2 + (o.da || 0), (e1 + e2) / 2 + (o.de || 0), (k1 + k2) / 2 + (o.gonfle ?? .09)), ep = o.ep ?? .5, NU = 20, NV = 26;
  const c = u => A.clone().multiplyScalar((1 - u) ** 2).addScaledVector(M, 2 * u * (1 - u)).addScaledVector(B, u * u), t = u => M.clone().sub(A).multiplyScalar(2 * (1 - u)).addScaledVector(B.clone().sub(M), 2 * u).normalize();
  return surface((i, j) => { const u = j, p = c(u), T = t(u), out = p.clone().sub(C).normalize(), X = T.clone().cross(out).normalize(), Y = X.clone().cross(T).normalize(), w = large * Math.pow(1 - u, .8) * (.72 + .75 * u * (1 - u) * 2) , a = i * Math.PI * 2; return p.addScaledVector(X, -Math.cos(a) * w).addScaledVector(Y, Math.sin(a) * w * ep); }, NU, NV);
}
const MECHES = [
  // frange balayée : part du haut à gauche de l'image et tombe vers la droite, pointes inégales
  [[-40, 58, .98], [-62, 5, 1.12], .050, { gonfle: .20 }], [[-26, 62, .98], [-42, 13, 1.14], .054, { gonfle: .22 }], [[-14, 64, .98], [-20, 20, 1.16], .054, { gonfle: .24 }], [[-4, 64, .98], [4, 13, 1.17], .056, { gonfle: .25, da: -6 }], [[12, 62, .98], [30, 19, 1.15], .052, { gonfle: .23 }], [[28, 58, .98], [54, 9, 1.13], .050, { gonfle: .20 }],
  // tempes
  [[-66, 44, .98], [-77, -9, 1.09], .040, { gonfle: .14 }], [[66, 44, .98], [77, -9, 1.09], .040, { gonfle: .14 }], [[-86, 48, .98], [-100, 12, 1.2], .044, { gonfle: .14 }], [[86, 48, .98], [100, 12, 1.2], .044, { gonfle: .14 }],
  // dessus : les grands pics de Zeyro
  [[-30, 66, .95], [-38, 72, 1.98], .066, { gonfle: .10, ep: .62, da: -22 }], [[18, 72, .95], [50, 70, 1.74], .058, { gonfle: .10, ep: .62 }], [[-70, 62, .95], [-84, 49, 1.62], .052, { gonfle: .08, ep: .6 }], [[66, 60, .95], [84, 45, 1.56], .050, { gonfle: .08, ep: .6 }],
  [[-130, 72, .95], [-122, 66, 1.60], .056, { gonfle: .08, ep: .62 }], [[140, 68, .95], [128, 58, 1.54], .054, { gonfle: .08, ep: .62 }], [[180, 58, .95], [178, 46, 1.56], .056, { gonfle: .08, ep: .62 }],
  // arrière et nuque
  [[-122, 40, .96], [-116, 18, 1.42], .050, { gonfle: .08 }], [[122, 40, .96], [116, 18, 1.42], .050, { gonfle: .08 }], [[-158, 34, .96], [-152, 12, 1.42], .050, { gonfle: .08 }], [[158, 34, .96], [152, 12, 1.42], .050, { gonfle: .08 }],
  [[-112, 8, .96], [-112, -24, 1.16], .044, { gonfle: .08 }], [[112, 8, .96], [112, -24, 1.16], .044, { gonfle: .08 }], [[-140, 4, .96], [-138, -34, 1.18], .046, { gonfle: .09 }], [[140, 4, .96], [138, -34, 1.18], .046, { gonfle: .09 }], [[-166, 2, .96], [-164, -38, 1.18], .046, { gonfle: .09 }], [[166, 2, .96], [164, -38, 1.18], .046, { gonfle: .09 }],
];
export function tete(perso, vis, o = {}) {
  const B = perso.bones, mesh = perso.mesh, geo = mesh.geometry, p = geo.attributes.position, idx = geo.index.array, nor = geo.attributes.normal;
  B.head.children.slice().forEach(c => { if (c.isMesh) B.head.remove(c); });                                    // anciennes rustines du visage
  const garde = []; const seuil = o.coupe ?? .158; for (let f = 0; f < idx.length; f += 3) { const T = [idx[f], idx[f + 1], idx[f + 2]]; if (!T.every(i => p.getY(i) > seuil) && !T.some(i => p.getY(i) > .135 && (Math.abs(p.getX(i)) > .066 || p.getZ(i) > .060 || p.getZ(i) < -.045))) garde.push(...T); } geo.setIndex(garde);
  const G = new THREE.Group(); B.head.add(G);
  const add = (g, m, enc, ombre = true) => { const x = new THREE.Mesh(g, m); x.castShadow = ombre; x.receiveShadow = false; x.userData.encreTete = enc; G.add(x); return x; };
  // crâne : le canvas du visage est projeté de face
  const cr = surface((u, v) => { const az = u * 360 - 180, el = v * 180 - 90, d = dir(az, el); return d.multiplyScalar(crane(d)).add(C); }, 128, 88), P = cr.attributes.position, uv = [];
  for (let i = 0; i < P.count; i++) { const z = P.getZ(i), x = P.getX(i), y = P.getY(i) + NECK; if (z > -.01) uv.push(Math.max(.012, Math.min(.988, (x - R.x0) / (R.x1 - R.x0))), Math.max(.012, Math.min(.988, (y - R.y0) / (R.y1 - R.y0)))); else uv.push(.012, .012); } cr.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const peauM = () => new THREE.MeshStandardMaterial({ color: vis.peau });
  add(cr, new THREE.MeshStandardMaterial({ map: vis.tex }), { peau: 1, ep: 1 });
  // cou
  add(surface((u, v) => { const a = u * Math.PI * 2; return V(Math.sin(a) * .038, .10 + v * .085, Math.cos(a) * .034 + .010); }, 40, 6), peauM(), { peau: 1, ep: .6, cou: 1 });
  // col : l'arrière du col du modèle est ouvert, on le referme
  if (!o.sansCol) for (const [r, y0, y1, c] of [[.050, .098, .150, '#1f2136'], [.0465, .12, .1545, '#e9e6ea']]) add(surface((u, v) => { const a = (62 + u * 236) * RAD; return V(Math.sin(a) * r, y0 + v * (y1 - y0), Math.cos(a) * r * .95 + .008); }, 48, 4), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide }), { ep: 0 });
  // nez : petite bosse ronde
  { const n = pt(0, -8.5, 1); add(surface((u, v) => { const a = u * Math.PI * 2, e = (v - .5) * Math.PI; return V(Math.cos(e) * Math.sin(a) * .0118, Math.sin(e) * .0105, Math.cos(e) * Math.cos(a) * .0125).add(n); }, 32, 24), peauM(), { peau: 1, ep: 0, nez: 1 }, false); }
  // oreilles : pavillon + creux
  for (const s of [-1, 1]) { const c0 = pt(s * 92, -9, 1.02), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * -.42, s * -.16));
    add(surface((u, v) => { const a = u * Math.PI * 2, e = (v - .5) * Math.PI; return V(Math.cos(e) * Math.sin(a) * .030, Math.sin(e) * .035 * (1 + .08 * Math.sin(e)), Math.cos(e) * Math.cos(a) * .013).applyQuaternion(q).add(c0); }, 40, 28), peauM(), { peau: 1, ep: .8 });
    add(surface((u, v) => { const a = u * Math.PI * 2, e = (v - .5) * Math.PI; return V(Math.cos(e) * Math.sin(a) * .0175 + s * .002, Math.sin(e) * .021, Math.cos(e) * Math.cos(a) * .006 + .0098).applyQuaternion(q).add(c0); }, 32, 20), new THREE.MeshStandardMaterial({ color: '#c9806c' }), { peau: 1, ep: 0 }, false); }
  // cheveux : calotte qui se fond dans le crâne sur la ligne d'implantation, puis les mèches
  const implant = o.implant || (az => { const a = Math.abs(az); return a < 62 ? 33 - a * .05 : a < 100 ? 30 - (a - 62) * .7 : Math.max(-34, 3 - (a - 100) * .75); });
  const cal = surface((u, v) => { const az = u * 360 - 180, el = v * 180 - 90, d = dir(az, el), h = sm(implant(az) - 3, implant(az) + 9, el); return d.multiplyScalar(crane(d) * (.955 + .135 * h)).add(C); }, 144, 100);
  const chev = joindre([cal, ...(o.meches || MECHES).map(m => meche(m[0], m[1], m[2], m[3]))]);
  add(chev, new THREE.MeshStandardMaterial({ color: o.cheveux || '#211e3d' }), { cheveu: 1, ep: 1 });
  return G;
}
