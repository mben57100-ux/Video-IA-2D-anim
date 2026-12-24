// Lissage d'un modèle low-poly : normales adoucies + subdivision courbe (« Phong tessellation ») → ombres et silhouettes sans facettes.
// S'utilise avec zeyroGLB(W, url, { ..., lisser: g => lisser(g) })
import { THREE } from './zk3d.js';
export function lisser(geo, o = {}) { for (let k = 0; k < (o.niveaux ?? 1); k++) passe(geo, o); }
function passe(geo, { galbe = .62, iter = 2, pli = .45 } = {}) {
  const P = geo.attributes.position, U = geo.attributes.uv, I = geo.index.array, n = P.count, cle = new Map(), id = new Int32Array(n); let m = 0;
  for (let i = 0; i < n; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 20000)).join(); if (!cle.has(k)) cle.set(k, m++); id[i] = cle.get(k); }
  let N = new Float32Array(m * 3); const vois = Array.from({ length: m }, () => new Set()), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let f = 0; f < I.length; f += 3) { a.fromBufferAttribute(P, I[f]); b.fromBufferAttribute(P, I[f + 1]).sub(a); c.fromBufferAttribute(P, I[f + 2]).sub(a); b.cross(c); const T = [id[I[f]], id[I[f + 1]], id[I[f + 2]]]; for (const t of T) { N[t * 3] += b.x; N[t * 3 + 1] += b.y; N[t * 3 + 2] += b.z; for (const u of T) if (u !== t) vois[t].add(u); } }
  const norme = A => { for (let i = 0; i < m; i++) { const l = Math.hypot(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]) || 1; A[i * 3] /= l; A[i * 3 + 1] /= l; A[i * 3 + 2] /= l; } return A; }; norme(N);
  for (let k = 0; k < iter; k++) { const M = N.slice(); for (let i = 0; i < m; i++) for (const j of vois[i]) if (N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] > pli) for (let q = 0; q < 3; q++) M[i * 3 + q] += N[j * 3 + q] * .6; N = norme(M); }
  const np = Array.from(P.array), nu = Array.from(U.array), nn = []; for (let i = 0; i < n; i++) nn.push(N[id[i] * 3], N[id[i] * 3 + 1], N[id[i] * 3 + 2]);
  const mil = new Map(), ind = []; const milieu = (i, j) => { const k = i < j ? i + '_' + j : j + '_' + i; if (mil.has(k)) return mil.get(k); const r = np.length / 3, p = [0, 1, 2].map(q => (np[i * 3 + q] + np[j * 3 + q]) / 2), pr = v => { const d = [0, 1, 2].reduce((s, q) => s + (p[q] - np[v * 3 + q]) * nn[v * 3 + q], 0); return [0, 1, 2].map(q => p[q] - d * nn[v * 3 + q]); }, A = pr(i), B = pr(j), pl = nn[i * 3] * nn[j * 3] + nn[i * 3 + 1] * nn[j * 3 + 1] + nn[i * 3 + 2] * nn[j * 3 + 2] > pli ? galbe : 0;
    np.push(...[0, 1, 2].map(q => p[q] + ((A[q] + B[q]) / 2 - p[q]) * pl)); nu.push((nu[i * 2] + nu[j * 2]) / 2, (nu[i * 2 + 1] + nu[j * 2 + 1]) / 2); const w = [0, 1, 2].map(q => nn[i * 3 + q] + nn[j * 3 + q]), l = Math.hypot(...w) || 1; nn.push(...w.map(v => v / l)); mil.set(k, r); return r; };
  for (let f = 0; f < I.length; f += 3) { const [x, y, z] = [I[f], I[f + 1], I[f + 2]], xy = milieu(x, y), yz = milieu(y, z), zx = milieu(z, x); ind.push(x, xy, zx, xy, y, yz, zx, yz, z, xy, yz, zx); }
  for (const k of Object.keys(geo.attributes)) geo.deleteAttribute(k);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(np, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(nu, 2)); geo.setIndex(ind);
}
