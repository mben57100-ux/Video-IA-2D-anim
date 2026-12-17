// =================== PERSONNAGES TOON (style anime 3D : visage peint, cheveux en mèches, contour, ombrage en aplats) ===================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// --- matériaux toon (3 tons) + contour « coque inversée »
const grad = (() => { const d = new Uint8Array([70, 150, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const T = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o));
const OUTLINE = new THREE.MeshBasicMaterial({ color: '#0a0a10', side: THREE.BackSide });
function withOutline(mesh, k = 1.035) { const o = new THREE.Mesh(mesh.geometry, OUTLINE); o.scale.setScalar(k); o.raycast = () => {}; mesh.add(o); mesh.castShadow = true; return mesh; }
const mesh = (geo, mat, outline = true, k) => { const m = new THREE.Mesh(geo, mat); return outline ? withOutline(m, k) : m; };

// --- visage peint (CanvasTexture) ---------------------------------------------------------------
// expr : 'bored' | 'neutral' | 'surprised' | 'angry' | 'smirk' | 'scared' | 'closed'
// kind : 'human' | 'tekeTeke' | 'grin' | 'mask' | 'hollow'
export function faceTexture(o = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.clearRect(0, 0, 1024, 512);
  const expr = o.expr || 'neutral', kind = o.kind || 'human', iris = o.iris || '#3a2a20';
  const eye = (cx, cy, flip) => {
    const lidDrop = expr === 'bored' ? .5 : expr === 'angry' ? .32 : expr === 'smirk' ? .4 : 0;
    const w = 92, h = expr === 'surprised' || expr === 'scared' ? 100 : 82;
    if (expr === 'closed') { g.strokeStyle = '#141018'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - w * .9, cy); g.quadraticCurveTo(cx, cy + 26, cx + w * .9, cy); g.stroke(); return; }
    g.save(); g.beginPath(); g.ellipse(cx, cy, w, h, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#ffffff'; g.fillRect(cx - w, cy - h, 2 * w, 2 * h);
    const ir = expr === 'scared' ? 38 : 62; g.fillStyle = iris; g.beginPath(); g.ellipse(cx + (flip ? -8 : 8) * (o.look || 0), cy + 10, ir, ir * 1.12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0a0808'; g.beginPath(); g.ellipse(cx + (flip ? -8 : 8) * (o.look || 0), cy + 12, ir * .55, ir * .62, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + 18, cy - 14, 15, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(cx - 20, cy + 30, 7, 0, Math.PI * 2); g.fill();
    if (lidDrop) { g.fillStyle = o.skin || '#f0c8a8'; g.fillRect(cx - w - 4, cy - h - 4, 2 * w + 8, (2 * h) * lidDrop + 4); }
    g.restore();
    // trait de paupière supérieure épais + cils
    const ly = cy - h + 2 * h * lidDrop;
    g.strokeStyle = '#120e14'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath();
    if (lidDrop) { g.moveTo(cx - w - 6, ly + 6); g.lineTo(cx + w + 8, ly + (flip ? 14 : -2)); }
    else { g.moveTo(cx - w - 4, cy - 6); g.quadraticCurveTo(cx, cy - h - 22, cx + w + 10, cy - 18); }
    g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(cx - w * .7, cy + h * .95); g.quadraticCurveTo(cx, cy + h * 1.08, cx + w * .7, cy + h * .95); g.stroke();
  };
  const brow = (cx, cy, flip) => {
    let a = expr === 'angry' ? .28 : expr === 'bored' ? .08 : expr === 'surprised' || expr === 'scared' ? -.15 : 0; if (flip) a = -a;
    g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = o.browCol || '#14121c'; g.beginPath(); g.ellipse(0, 0, 92, 15, 0, 0, Math.PI * 2); g.fill(); g.restore();
  };
  if (kind === 'human' && o.lips) { /* rouge à lèvres + cils pour un visage féminin */ }
  if (kind === 'human') {
    const L = 512 - 175, Rr = 512 + 175, ey = 250;
    if (o.blush) { g.fillStyle = 'rgba(230,110,110,.35)'; g.beginPath(); g.ellipse(L - 10, ey + 120, 60, 26, 0, 0, Math.PI * 2); g.ellipse(Rr + 10, ey + 120, 60, 26, 0, 0, Math.PI * 2); g.fill(); }
    eye(L, ey, false); eye(Rr, ey, true);
    if (expr !== 'closed') { brow(L, ey - 130 + (expr === 'bored' ? 22 : 0), false); brow(Rr, ey - 130 + (expr === 'bored' ? 22 : 0), true); }
    g.fillStyle = 'rgba(160,90,70,.55)'; g.beginPath(); g.ellipse(512, ey + 110, 14, 10, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3a1a18'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath();
    const my = ey + 190;
    if (expr === 'surprised' || expr === 'scared') { g.fillStyle = '#3a1416'; g.beginPath(); g.ellipse(512, my, 30, 40, 0, 0, Math.PI * 2); g.fill(); }
    else if (expr === 'smirk') { g.moveTo(462, my + 6); g.quadraticCurveTo(520, my + 4, 566, my - 14); g.stroke(); }
    else if (expr === 'angry') { g.moveTo(470, my + 8); g.quadraticCurveTo(512, my - 8, 554, my + 8); g.stroke(); }
    else if (o.lips) { g.fillStyle = o.lips; g.beginPath(); g.moveTo(470, my - 4); g.quadraticCurveTo(512, my - 22, 554, my - 4); g.quadraticCurveTo(512, my + 22, 470, my - 4); g.fill(); }
    else { g.moveTo(474, my); g.lineTo(552, my); g.stroke(); }
    if (o.lashes) { g.strokeStyle = '#120e14'; g.lineWidth = 9; for (const [cx, d] of [[L, -1], [Rr, 1]]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx + d * (70 + k * 10), ey - 60 + k * 14); g.lineTo(cx + d * (104 + k * 12), ey - 86 + k * 16); g.stroke(); } }
  } else {
    // monstres : orbites noires creuses, pupille rouge, cernes, sourire géant plein de dents
    const ey = 210;
    for (const cx of [512 - 190, 512 + 190]) {
      const rg = g.createRadialGradient(cx, ey, 20, cx, ey, 150); rg.addColorStop(0, '#000'); rg.addColorStop(.55, '#0a0608'); rg.addColorStop(1, 'rgba(40,20,40,0)');
      g.fillStyle = rg; g.beginPath(); g.ellipse(cx, ey, 150, 135, 0, 0, Math.PI * 2); g.fill();
      if (o.pupil !== false) { g.fillStyle = o.pupil || '#c0283a'; g.beginPath(); g.arc(cx + 12, ey + 6, 16, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + 18, ey, 5, 0, Math.PI * 2); g.fill(); }
    }
    if (kind === 'tekeTeke' || kind === 'grin') {
      const mw = 330, my = 380;
      g.fillStyle = '#1a0a0e'; g.beginPath(); g.moveTo(512 - mw, my - 60); g.quadraticCurveTo(512, my + 40, 512 + mw, my - 60); g.quadraticCurveTo(512, my + 190, 512 - mw, my - 60); g.fill();
      g.fillStyle = '#efe8da';
      for (let i = 0; i < 18; i++) { const u = i / 17, x = 512 - mw * .92 + u * mw * 1.84, yTop = my - 52 + Math.sin(u * Math.PI) * 50, yBot = my + 40 + Math.sin(u * Math.PI) * 100;
        g.beginPath(); g.moveTo(x - 18, yTop); g.lineTo(x, yTop + 46 + Math.sin(u * Math.PI) * 14); g.lineTo(x + 18, yTop); g.fill();
        g.beginPath(); g.moveTo(x - 16, yBot); g.lineTo(x, yBot - 40 - Math.sin(u * Math.PI) * 10); g.lineTo(x + 16, yBot); g.fill(); }
      g.strokeStyle = '#2a1014'; g.lineWidth = 8; g.beginPath(); g.moveTo(512 - mw, my - 60); g.quadraticCurveTo(512, my + 40, 512 + mw, my - 60); g.stroke();
      // fissures aux coins
      g.lineWidth = 6; g.beginPath(); g.moveTo(512 - mw, my - 60); g.lineTo(512 - mw - 40, my - 100); g.moveTo(512 + mw, my - 60); g.lineTo(512 + mw + 40, my - 100); g.stroke();
    }
    if (kind === 'goat') {
      for (const cx of [512 - 190, 512 + 190]) { g.fillStyle = '#f2c21a'; g.beginPath(); g.ellipse(cx, ey + 4, 70, 56, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#0a0806'; g.fillRect(cx - 58, ey - 6, 116, 20); g.strokeStyle = '#1a0a04'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx - 90, ey - 70); g.lineTo(cx + 80, ey - 40 + (cx < 512 ? 30 : -30) * 0); g.stroke(); }
      const mw = 300, my = 390; g.fillStyle = '#1a0a0e'; g.beginPath(); g.moveTo(512 - mw, my - 50); g.quadraticCurveTo(512, my + 30, 512 + mw, my - 50); g.quadraticCurveTo(512, my + 170, 512 - mw, my - 50); g.fill();
      g.fillStyle = '#efe8da'; for (let i = 0; i < 16; i++) { const u = i / 15, x = 512 - mw * .9 + u * mw * 1.8, yt = my - 44 + Math.sin(u * Math.PI) * 40; g.beginPath(); g.moveTo(x - 18, yt); g.lineTo(x, yt + 44); g.lineTo(x + 18, yt); g.fill(); }
    }
    if (kind === 'mask') { g.fillStyle = '#f4f4f0'; g.fillRect(512 - 260, 300, 520, 200); g.strokeStyle = '#c8c8c4'; g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(512 - 240, 340 + i * 50); g.lineTo(512 + 240, 340 + i * 50); g.stroke(); } }
  }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}

// --- mèches de cheveux ----------------------------------------------------------------------------
function strand(len, w, col, bend = .25) {
  const shape = new THREE.Shape(); shape.moveTo(-w / 2, 0); shape.quadraticCurveTo(-w * .4, -len * .55, bend * len * .15, -len); shape.quadraticCurveTo(w * .3, -len * .5, w / 2, 0); shape.lineTo(-w / 2, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: w * .55, bevelEnabled: true, bevelSize: w * .12, bevelThickness: w * .12, bevelSegments: 2, curveSegments: 8 });
  geo.translate(0, 0, -w * .27); return mesh(geo, col, true, 1.06);
}
function hairStyle(head, R, style, col) {
  const mat = T(col), g = new THREE.Group(); head.add(g);
  const cap = mesh(new THREE.SphereGeometry(R * 1.04, 32, 16, 0, Math.PI * 2, 0, Math.PI * .3), mat, true, 1.03); cap.position.y = R * .05; g.add(cap);
  const back = mesh(new THREE.SphereGeometry(R * 1.045, 32, 16, Math.PI * .9, Math.PI * 1.2, 0, Math.PI * .62), mat, true, 1.03); back.position.y = R * .04; g.add(back);
  const add = (x, y, z, rx, ry, rz, len, w, bend) => { const s = strand(len, w, mat, bend); s.position.set(x, y, z); s.rotation.set(rx, ry, rz); g.add(s); return s; };
  if (style === 'anime' || style === 'cool') {
    // frange en mèches pointues sur le front
    const n = 7; for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5, a = u * 1.9; add(Math.sin(a) * R * .99, R * .72, Math.cos(a) * R * .93, -.62, a, u * .5, R * (.34 + (i % 2) * .1 + (Math.abs(u) < .2 ? .08 : 0)), R * .44, .4 * Math.sign(u || 1)); }
    // mèches latérales
    for (const sd of [-1, 1]) { add(sd * R * .99, R * .35, R * .05, 0, sd * 1.5, sd * .12, R * .62, R * .36, .2); add(sd * R * .9, R * .3, -R * .35, 0, sd * 2.0, sd * .18, R * .8, R * .34, .2); }
    // arrière / épis
    for (let i = 0; i < 6; i++) { const a = Math.PI + (i / 5 - .5) * 2.2; add(Math.sin(a) * R * .9, R * .35, Math.cos(a) * R * .85, .35, a, 0, R * .75, R * .4, .3); }
    for (let i = 0; i < 3; i++) { const sp = add((i - 1) * R * .25, R * 1.05, -R * .1, -.9 + i * .1, 0, (i - 1) * .5, R * .45, R * .28, .6); sp.rotation.x = Math.PI - .5; }
  }
  if (style === 'wild') { // cheveux longs fous (Teke Teke)
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, ca = Math.cos(a); if (ca > .8) continue; const front = ca > .3; add(Math.sin(a) * R * .97, R * (front ? .72 : .5), ca * R * .95, front ? -.5 : .05, a, ((i * 7919) % 100 / 100 - .5) * .3, R * (front ? .55 : 2.3 + ((i * 31) % 10) / 12), R * .34, (((i * 13) % 10) / 10 - .5) * .8); }
    for (let i = 0; i < 5; i++) { const a = (i / 4 - .5) * .9; add(Math.sin(a) * R, R * .82, Math.cos(a) * R * .9, -.75, a, 0, R * .4, R * .3, (i % 2 ? .5 : -.5)); }
  }
  if (style === 'bob') { for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; add(Math.sin(a) * R * .97, R * .45, Math.cos(a) * R * .97, 0, a, 0, R * (Math.cos(a) > .6 ? .7 : 1.25), R * .42, .1); } }
  return g;
}

// --- rig toon (même API de poses que kit.person) -------------------------------------------------
// o: skin, hair:'anime'|'wild'|'bob'|'bald', hairCol, face:{expr,kind,iris,blush}, outfit:'gakuran'|'sailor'|'poncho'|'hoodie'|'dress',
//    colors {top,pants,shoes,accent}, earring, toothpick, earphones, gloves (mains blanches), noLegs, scale, headSize
export function toon(world, o = {}) {
  const root = new THREE.Group(), s = o.scale || 1, R = (o.headSize || 1) * .34;
  const skinM = T(o.skin || '#f2c7a2'), C = Object.assign({ top: '#17171d', pants: '#17171d', shoes: '#101014', accent: '#d9b24a' }, o.colors || {});
  const topM = T(C.top), pantsM = T(C.pants);
  const hips = new THREE.Group(); hips.position.y = .82; root.add(hips);
  // torse : boîte arrondie (veste)
  const torso = mesh(new RoundedBoxGeometry(.52, .62, .3, 4, .09), topM); torso.position.y = .32; hips.add(torso);
  if (o.outfit === 'gakuran') {
    const collar = mesh(new THREE.CylinderGeometry(.14, .16, .1, 20), T(C.top)); collar.position.y = .66; hips.add(collar);
    for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(.022, 10, 8), T(C.accent, { emissive: '#3a2a08' }), false); b.position.set(0, .58 - i * .11, .155); hips.add(b); }
    const line = mesh(new THREE.BoxGeometry(.012, .6, .01), T('#0a0a0e'), false); line.position.set(0, .32, .152); hips.add(line);
  }
  if (o.outfit === 'sailor') { const col = mesh(new THREE.BoxGeometry(.5, .2, .02), T('#1a1a2a'), false); col.position.set(0, .55, -.15); hips.add(col); const tie = mesh(new THREE.ConeGeometry(.06, .2, 4), T('#c0283a'), false); tie.position.set(0, .5, .16); tie.rotation.x = Math.PI; hips.add(tie); for (let i = 0; i < 2; i++) { const st = mesh(new THREE.BoxGeometry(.5, .012, .32), T('#f0f0f0'), false); st.position.y = .6 - i * .03; hips.add(st); } }
  if (o.outfit === 'poncho') { const p = mesh(new THREE.ConeGeometry(.5, .6, 8), T(C.top)); p.position.y = .36; hips.add(p); for (let i = 0; i < 3; i++) { const band = mesh(new THREE.CylinderGeometry(.22 + i * .09, .25 + i * .09, .04, 8, 1, true), T(['#e8742a', '#f2c230', '#c0283a'][i], { side: THREE.DoubleSide }), false); band.position.y = .52 - i * .12; hips.add(band); } }
  if (o.outfit === 'survet') { for (const sd of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(.02, .6, .03), T('#ffffff'), false); st.position.set(sd * .262, .32, 0); hips.add(st); } const zip = mesh(new THREE.BoxGeometry(.015, .58, .01), T('#cfd4dc'), false); zip.position.set(0, .32, .152); hips.add(zip); const col = mesh(new THREE.CylinderGeometry(.13, .15, .08, 18), T(C.top)); col.position.y = .65; hips.add(col); }
  if (o.sacoche) { const strap = mesh(new THREE.TorusGeometry(.33, .014, 6, 30), T('#111'), false); strap.position.set(0, .4, 0); strap.rotation.set(0, Math.PI / 2, .75); hips.add(strap); const bag = mesh(new RoundedBoxGeometry(.2, .16, .07, 3, .03), T(o.sacoche)); bag.position.set(.2, .12, .14); hips.add(bag); const logo = mesh(new THREE.BoxGeometry(.06, .02, .005), T('#e8e8e8'), false); logo.position.set(.2, .15, .177); hips.add(logo); }
  if (o.outfit === 'djellaba') { const dj = mesh(new THREE.CylinderGeometry(.27, .44, .95, 20, 1, true), T(C.top, { side: THREE.DoubleSide })); dj.position.y = -.15; hips.add(dj); const hood = mesh(new THREE.SphereGeometry(.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), T(C.top)); hood.position.set(0, .55, -.14); hood.rotation.x = -1.2; hips.add(hood); const trim = mesh(new THREE.BoxGeometry(.03, .6, .01), T('#d9b24a'), false); trim.position.set(0, .35, .155); hips.add(trim); }
  if (o.outfit === 'dress' || o.skirt) { const sk = mesh(new THREE.CylinderGeometry(.24, .4, .42, 16, 1, true), T(o.skirt || C.top, { side: THREE.DoubleSide })); sk.position.y = -.12; hips.add(sk); }
  // cou + tête
  const neck = new THREE.Group(); neck.position.y = .66; hips.add(neck);
  const neckM = mesh(new THREE.CylinderGeometry(.06, .07, .12, 12), skinM, false); neckM.position.y = .04; neck.add(neckM);
  const head = new THREE.Group(); head.position.y = R + .07; neck.add(head);
  const skull = mesh(new THREE.SphereGeometry(R, 40, 30), skinM, true, 1.025); skull.scale.set(1, .96, .95); head.add(skull);
  const fTex = faceTexture(Object.assign({ skin: o.skin || '#f2c7a2' }, o.face || {}));
  const faceM = new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 48, 32, Math.PI * .5 - .95, 1.9, Math.PI * .22, Math.PI * .5), new THREE.MeshBasicMaterial({ map: fTex, transparent: true }));
  faceM.scale.copy(skull.scale); head.add(faceM);
  if (o.face?.kind && o.face.kind !== 'human') { skull.material = T(o.skin || '#ece8e0'); }
  for (const sd of [-1, 1]) { if (o.hair === 'wild') break; const ear = mesh(new THREE.SphereGeometry(R * .2, 12, 10), skinM, true); ear.position.set(sd * R * .97, -R * .05, 0); ear.scale.set(.5, 1, .8); head.add(ear); if (o.earring && sd < 0) { const er = mesh(new THREE.TorusGeometry(R * .1, R * .025, 8, 16), T('#e8c04a', { emissive: '#4a3a08' }), false); er.position.set(sd * R * 1.02, -R * .25, .02); er.rotation.y = Math.PI / 2; head.add(er); } }
  if (o.hair !== 'bald') hairStyle(head, R, o.hair || 'anime', o.hairCol || '#15161f');
  if (o.toothpick) { const tp = mesh(new THREE.CylinderGeometry(.006, .006, .2, 6), T('#e8c88a'), false); tp.rotation.z = Math.PI / 2 - .3; tp.position.set(R * .32, -R * .5, R * .86); head.add(tp); }
  if (o.hat === 'bob') { const br = mesh(new THREE.CylinderGeometry(R * 1.25, R * 1.55, R * .3, 28, 1, true), T(o.hatCol || '#121216', { side: THREE.DoubleSide })); br.position.y = R * .55; head.add(br); const cr = mesh(new THREE.CylinderGeometry(R * .95, R * 1.14, R * .7, 28), T(o.hatCol || '#121216')); cr.position.y = R * .95; head.add(cr); }
  let bubble = null; if (o.gum) { bubble = mesh(new THREE.SphereGeometry(R * .35, 20, 14), T('#ff8fc8'), true, 1.04); bubble.position.set(0, -R * .5, R * .95); bubble.scale.setScalar(.01); head.add(bubble); }
  if (o.hat === 'sombrero') { const br = mesh(new THREE.CylinderGeometry(R * 2.2, R * 2.2, .03, 32), T('#8a5a2a')); br.position.y = R * .55; head.add(br); const cr = mesh(new THREE.CylinderGeometry(R * .8, R * 1, R * .7, 24), T('#7a4a22')); cr.position.y = R * .9; head.add(cr); }
  // bras
  const arms = [];
  for (const sd of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(sd * .3, .56, 0); hips.add(sh);
    const up = mesh(new THREE.CapsuleGeometry(.065, .22, 4, 12), topM); up.position.y = -.15; sh.add(up);
    const el = new THREE.Group(); el.position.y = -.3; sh.add(el);
    const lo = mesh(new THREE.CapsuleGeometry(.06, .2, 4, 12), topM); lo.position.y = -.12; el.add(lo);
    const hand = mesh(new RoundedBoxGeometry(.11, .12, .08, 3, .035), o.gloves ? T('#f2f2f0') : skinM); hand.position.y = -.3; el.add(hand);
    if (o.claws) for (let f = 0; f < 4; f++) { const fg = mesh(new THREE.CapsuleGeometry(.012, .12, 3, 6), T('#f2f2f0'), false); fg.position.set(-.04 + f * .027, -.4, .02); el.add(fg); }
    arms.push({ sh, el, hand });
  }
  // jambes
  const legs = [];
  for (const sd of [-1, 1]) {
    const hp = new THREE.Group(); hp.position.set(sd * .12, 0, 0); hips.add(hp);
    const th = mesh(new THREE.CapsuleGeometry(.08, .26, 4, 12), pantsM); th.position.y = -.2; hp.add(th);
    const kn = new THREE.Group(); kn.position.y = -.4; hp.add(kn);
    const sn = mesh(new THREE.CapsuleGeometry(.072, .24, 4, 12), o.socks ? T(o.socks) : pantsM); sn.position.y = -.17; kn.add(sn);
    if (o.hooves) { for (const dx of [-.035, .035]) { const hf = mesh(new THREE.CylinderGeometry(.03, .05, .12, 8), T('#2a1a10')); hf.position.set(dx, -.37, .03); kn.add(hf); } const fur = mesh(new THREE.CylinderGeometry(.08, .06, .14, 10), T('#5a3a22')); fur.position.y = -.28; kn.add(fur); if (o.shod) { const sh = mesh(new THREE.TorusGeometry(.065, .014, 6, 16, Math.PI * 1.5), T('#c8ccd4', { emissive: '#3a3a40' }), false); sh.rotation.x = Math.PI / 2; sh.position.set(0, -.43, .03); kn.add(sh); } }
    else { const shoe = mesh(new RoundedBoxGeometry(.15, .1, .27, 3, .04), T(C.shoes)); shoe.position.set(0, -.37, .05); kn.add(shoe); }
    legs.push({ hp, kn });
  }
  if (o.noLegs) { legs.forEach(L => L.hp.visible = false); hips.position.y = .22; }
  // écouteurs filaires blancs
  if (o.earphones) { const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-R * .95, .66 + R * .9, .03), new THREE.Vector3(-.12, .58, .16), new THREE.Vector3(0, .35, .17), new THREE.Vector3(.12, .58, .16), new THREE.Vector3(R * .95, .66 + R * .9, .03)]); const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .008, 6), T('#ffffff')); hips.add(tube); }
  root.userData.baseHip = hips.position.y; root.scale.setScalar(s); world.scene.add(root);
  const api = {
    group: root, head, neck, hips, arms, legs,
    setBubble(k) { if (bubble) { bubble.visible = k > .02; bubble.scale.setScalar(Math.max(.01, k)); } },
    setFace(f) { faceM.material.map = faceTexture(Object.assign({ skin: o.skin || '#f2c7a2' }, o.face || {}, f)); faceM.material.needsUpdate = true; },
    place(x, z, rotY = 0) { root.position.set(x, o.onSidewalk ? .16 : 0, z); root.rotation.y = rotY; },
    pose(t, mode = 'idle', k = {}) {
      const ph = t * (mode === 'run' ? 11 : 6.5), a = mode === 'run' ? .85 : mode === 'walk' ? .45 : 0;
      hips.position.y = root.userData.baseHip + (a ? Math.abs(Math.sin(ph)) * .05 : Math.sin(t * 2) * .005); hips.rotation.set(mode === 'run' ? .15 : 0, 0, 0);
      legs.forEach((L, i) => { const s2 = i ? 1 : -1; L.hp.rotation.x = Math.sin(ph) * a * s2; L.kn.rotation.x = a ? Math.max(0, -Math.sin(ph + (i ? 0 : Math.PI))) * a * 1.4 : 0; });
      arms.forEach((A, i) => { const s2 = i ? -1 : 1; A.sh.rotation.set(Math.sin(ph) * a * s2, 0, (i ? -1 : 1) * .1); A.el.rotation.x = a ? -.7 : -.12; });
      neck.rotation.set(k.lookX || 0, k.lookY || 0, k.tilt || 0);
      if (mode === 'chill') { arms.forEach((A, i) => { A.sh.rotation.set(.05, 0, (i ? -1 : 1) * .14); A.el.rotation.x = -.25; }); neck.rotation.set(.12 + (k.lookX || 0), k.lookY || 0, .1); }
      if (mode === 'pockets') { arms.forEach((A, i) => { A.sh.rotation.set(.2, 0, (i ? -1 : 1) * .25); A.el.rotation.set(-1.2, 0, 0); }); }
      if (mode === 'phone') { const A = arms[1]; A.sh.rotation.set(-.5, 0, -.9); A.el.rotation.set(-2.1, 0, 0); }
      if (mode === 'point') { const A = arms[1]; A.sh.rotation.set(-1.5, 0, 0); A.el.rotation.x = 0; }
      if (mode === 'punch') { const p = Math.min(1, (k.p || 0) * 3); const A = arms[1]; A.sh.rotation.set(-1.5 * p, 0, 0); A.el.rotation.x = -.6 * (1 - p); hips.rotation.y = -.4 * p; }
      if (mode === 'crawl') { hips.rotation.x = 1.05; const ph3 = t * 7; arms.forEach((A, i) => { A.sh.rotation.set(-1.7 + Math.sin(ph3 + i * Math.PI) * .45, 0, (i ? -1 : 1) * .35); A.el.rotation.x = 1.0; }); neck.rotation.set(-1.05 + (k.lookX || 0), 0, Math.sin(t * 23) * .04 + (k.tilt || 0)); }
      if (mode === 'scream') { arms.forEach((A, i) => { A.sh.rotation.set(-.6, 0, (i ? -1 : 1) * .9); A.el.rotation.x = -.6; }); neck.rotation.set(-.2, 0, Math.sin(t * 40) * .05); }
    },
  };
  return api;
}

// --- distribution toon prête à l'emploi ---------------------------------------------------------
export const TOON = {
  // YANIS (identité de notre série) : survêt bleu nuit à bandes blanches, bob noir, sacoche, chewing-gum, yeux blasés
  yanis: { skin: '#e3b08a', hair: 'anime', hairCol: '#16131a', hat: 'bob', hatCol: '#eeeae2', face: { expr: 'bored', iris: '#2a1c14' }, outfit: 'survet', colors: { top: '#1b2554', pants: '#1b2554', shoes: '#f2f2f2' }, sacoche: '#121216', gum: true, earring: true },
  // AÏCHA KANDICHA : belle (djellaba blanche, longs cheveux noirs, sabots) / monstre (visage chèvre)
  aicha: { skin: '#d9a57e', hair: 'wild', hairCol: '#0c0a10', face: { expr: 'smirk', iris: '#c48a1a', lips: '#a8283a', lashes: true }, outfit: 'djellaba', colors: { top: '#f1ede4', pants: '#5a3a22' }, hooves: true },
  aichaMonstre: { skin: '#c9b49e', hair: 'wild', hairCol: '#0c0a10', face: { kind: 'goat' }, outfit: 'djellaba', colors: { top: '#e2ddd2', pants: '#5a3a22' }, hooves: true, claws: true },
  // héros blasé style anime (uniforme gakuran, écouteurs, boucle d'oreille, cure-dent)
  heros: { skin: '#f2c7a2', hair: 'anime', hairCol: '#15161f', face: { expr: 'bored', iris: '#2a1c14' }, outfit: 'gakuran', earring: true, toothpick: true, earphones: true },
  herosPoncho: { skin: '#e8b892', hair: 'anime', hairCol: '#1a1a2e', face: { expr: 'bored', iris: '#2a1c14' }, outfit: 'poncho', colors: { top: '#2a2228', pants: '#e8e0d0', shoes: '#3a2a1a' }, earring: true, toothpick: true },
  lyceenne: { skin: '#f6d2b4', hair: 'bob', hairCol: '#2a1a14', face: { expr: 'neutral', iris: '#5a3a2a', blush: true }, outfit: 'sailor', colors: { top: '#1d2238', pants: '#f2d6c0', shoes: '#2a1a14' }, skirt: '#1d2238', socks: '#f0f0f0' },
  // Teke Teke : buste, uniforme marin, visage blanc sourire géant, cheveux fous, mains gantées
  tekeTeke: { skin: '#eee9e0', hair: 'wild', hairCol: '#0e0c14', face: { kind: 'tekeTeke' }, outfit: 'sailor', colors: { top: '#1d1c2c' }, gloves: true, claws: true, noLegs: true, headSize: 1.15 },
  // Kuchisake-onna : manteau rouge, masque, cheveux longs
  masque: { skin: '#ece6de', hair: 'wild', hairCol: '#0c0c12', face: { kind: 'mask', pupil: '#f2e8c0' }, outfit: 'dress', colors: { top: '#b3262e', pants: '#b3262e', shoes: '#111' }, skirt: '#b3262e', gloves: true },
  // siffleur : très grand, chapeau, sourire
  siffleur: { skin: '#cfc6b8', hair: 'wild', hairCol: '#3a2a20', face: { kind: 'grin' }, hat: 'sombrero', colors: { top: '#5a5a60', pants: '#4a4a50', shoes: '#222' }, scale: 1.8, claws: true },
};
export function toonCast(world, kind, extra = {}) { return toon(world, Object.assign({}, TOON[kind], extra)); }
