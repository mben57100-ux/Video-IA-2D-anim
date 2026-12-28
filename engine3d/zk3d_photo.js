// =====================================================================
//  MATIÈRES PHOTO : scans réels Poly Haven (CC0, dossier engine3d/photos) : image de couleur, relief (normales), rugosité.
//  await prend('asphalt_02', …) d'abord ; img(n) : image ; tex(n, 'nor_gl', rx, ry) : texture qui se répète ; pave(g, n, L, l, h, mode, a) : carrelle un canvas avec la photo (tuile de L px)
// =====================================================================
import { THREE } from './zk3d.js';
const I = {}; const charge = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('photo ' + f)); i.src = `/engine3d/photos/${f}.jpg`; });
export async function prend(...L) { await Promise.all(L.flatMap(n => (Array.isArray(n) ? n[1] : ['diff', 'nor_gl', 'rough']).map(async k => { const f = (Array.isArray(n) ? n[0] : n) + '_' + k; I[f] ||= await charge(f); }))); }
export const img = (n, k = 'diff') => I[n + '_' + k];
export function tex(n, k = 'nor_gl', rx = 1, ry = rx) { const t = new THREE.Texture(img(n, k)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.colorSpace = k === 'diff' ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; }
export function pave(g, n, L, w, h, mode = 'source-over', a = 1, k = 'diff', x0 = 0, y0 = 0) { const m = img(n, k); g.save(); g.globalCompositeOperation = mode; g.globalAlpha = a; for (let y = y0 - Math.ceil(y0 / L) * L; y < h; y += L) for (let x = x0 - Math.ceil(x0 / L) * L; x < w; x += L) g.drawImage(m, x, y, L + 1, L + 1); g.restore(); }
