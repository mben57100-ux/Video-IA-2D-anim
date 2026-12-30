// ZEYRO vs LES LÉGENDES — Ép. 6 : AÏCHA KANDICHA — (≈ 62 s) : règle dite par la grand-mère (ombre au mur) → qui elle est → « Flemme » → vrai visage → combat → la règle change
import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as O from '/engine3d/zk3d_oued.js';
import * as V from '/engine3d/zk3d_visage.js';
import { aichaGLB } from '/engine3d/zk3d_aicha2.js';
import { ik2 } from '/engine3d/zk3d_prise.js';
import { kit, poser } from '/engine3d/zk3d_props.js';
import { tete } from '/engine3d/zk3d_tete.js'; import { lisser } from '/engine3d/zk3d_lisse.js';
import { comedien } from '/engine3d/zk3d_jeu.js';
import { encrerPerso, encrerDecor, ENCRE } from '/engine3d/zk3d_encre.js';
import { zeyro4 } from '/engine3d/zk3d_zeyro4.js';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';
const THREE = Z.THREE, { clamp: cl, lerp, k01, ease } = Z, bump = (t, a, b) => Math.sin(k01(t, a, b) * Math.PI), vite = k => 1 - Math.pow(1 - k, 3);
const ST = '/histoires/zeyro-06-aicha-kandicha';
export async function build({ canvas, timeline: TL }) {
  const CL = TL.clips, A_ = c => CL[c][0], B_ = c => CL[c][1];
  const env = await (await fetch(ST + '/build/env.json')).json(), ENV = t => env[Math.round(t * 30)] || 0;
  const W_ = (c, s) => { const w = TL.words.find(w => w.clip === c && w.w.toLowerCase().normalize('NFD').replace(/[^a-z']/g, '').startsWith(s)); return w ? w.t0 : A_(c); };
  const W = Z.makeWorld({ canvas, bloom: .28 }); const D = await O.oued(W); W.bloom.strength = .26; W.bloom.threshold = .9;
  const P = Z.persoLights(W, { key: '#ffc49a', keyI: .5, fill: '#ffb08a', fillI: .55, rim: '#ff8a4a', rimI: 3.4, rim2: '#ff5a8a', rim2I: 1.8 });
  // ---------------- acteurs
  const STYLE = new URLSearchParams(location.search).get('style') || 'encre', V3 = STYLE !== 'v4';                      // Q=style=encre (dessin animé) | v3 (rendu posté) | v4 (visage sculpté)
  const { zey, vis } = V3 ? await (async () => { const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', STYLE === 'encre' ? { ...ZEYRO3, lisser: g => lisser(g) } : ZEYRO3), vis = V.visage(zey, undefined, { large: true, sansBoucle: [.102, .142, .158, .2], ...(STYLE === 'encre' ? { dessin: true, peau: 'rgb(240,195,162)' } : {}) }); if (STYLE === 'encre') tete(zey, vis); return { zey, vis }; })() : await zeyro4(W);
  zey.root.traverse(o => { if (o.isMesh && o.material && 'roughness' in o.material) { o.material.metalness = 0; o.material.roughness = Math.max(o.material.roughness, .78); o.castShadow = true; } });
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  const ai = await aichaGLB(W, STYLE === 'encre' ? { lisser: g => lisser(g) } : {}), EAUY = D.eauY + .01;

  // ---------------- chambre : l'ombre de la grand-mère sur le mur (bougie), vraie lanterne au premier plan
  const MX = 500, ch = new THREE.Group(); ch.position.set(MX, 0, 0); W.scene.add(ch);
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280; const g = cv.getContext('2d'), mt = new THREE.CanvasTexture(cv); mt.colorSpace = THREE.SRGBColorSpace;
  const mur = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 4.53), new THREE.MeshBasicMaterial({ map: mt, fog: false })); mur.position.set(0, 1.6, -1.2); ch.add(mur);
  const platre = document.createElement('canvas'); platre.width = 720; platre.height = 1280; { const q = platre.getContext('2d'); q.fillStyle = '#c98a54'; q.fillRect(0, 0, 720, 1280); Z.seed(77); for (let i = 0; i < 2600; i++) { q.fillStyle = Z.rnd() < .5 ? 'rgba(70,30,12,.05)' : 'rgba(255,215,160,.06)'; q.beginPath(); q.ellipse(Z.rnd() * 720, Z.rnd() * 1280, 6 + Z.rnd() * 50, 3 + Z.rnd() * 16, Z.rnd() * 3, 0, 7); q.fill(); }
    q.strokeStyle = 'rgba(60,24,10,.35)'; q.lineWidth = 2; for (const [x, y] of [[90, 200], [610, 420], [640, 900]]) { q.beginPath(); q.moveTo(x, y); let a = x, b = y; for (let i = 0; i < 9; i++) { a += (Z.rnd() - .5) * 46; b += 12 + Z.rnd() * 26; q.lineTo(a, b); } q.stroke(); } }
  const table = new THREE.Mesh(new THREE.BoxGeometry(3, .12, .7), new THREE.MeshStandardMaterial({ color: '#4a2716', roughness: .8 })); table.position.set(0, .2, -.35); ch.add(table);
  poser(ch, (await kit('/modeles/decor/lanterne.glb'))[0], [[-.52, .26, -.35, .52, .5]], { ombre: false }); const bougie = new THREE.PointLight('#ff9a3c', 3, 6, 1.7); bougie.position.set(-.42, .75, -.05); ch.add(bougie);
  const a_doigt = c => W_(c, 't');
  function dessineMur(t) {
    const GG = t > A_('G2') - .3 ? 'G2' : 'G1', a = t - A_(GG), fl = .93 + .05 * Math.sin(t * 17) + .04 * Math.sin(t * 29 + 1), tr = Math.sin(t * 11) * 3, parle = ENV(t), tC = GG === 'G2' ? W_('G2', 'elle') : W_('G1', 'cours'), kc = vite(k01(t, tC - .06, tC + .1)), kd = ease(k01(t, a_doigt(GG) - .1, a_doigt(GG) + .3));
    g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.drawImage(platre, 0, 0);
    g.save(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(24,8,8,.93)'; g.translate(tr, 0);
    const s = .98 + a * .03 + kc * .14; g.translate(262, 800); g.scale(s, s); g.rotate(-.02 + .03 * Math.sin(t * 3) + kc * .07);
    // buste voûté + foulard noué + profil (nez crochu, menton) ; la mâchoire suit la voix
    g.beginPath(); g.moveTo(-250, 420); g.bezierCurveTo(-240, 120, -210, -20, -110, -90); g.bezierCurveTo(-60, -110, 20, -90, 60, -40); g.bezierCurveTo(130, 60, 150, 220, 165, 420); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-70, -60); g.bezierCurveTo(-190, -130, -190, -360, -30, -385); g.bezierCurveTo(60, -395, 105, -340, 112, -285); g.lineTo(108, -262); g.bezierCurveTo(140, -235, 172, -205, 160, -184); g.bezierCurveTo(150, -172, 128, -178, 122, -172); g.lineTo(130, -158); g.lineTo(118, -150);
    const j = parle * 20; g.lineTo(106, -146); g.lineTo(126, -138 + j); g.bezierCurveTo(140, -120 + j, 142, -92 + j, 112, -84 + j); g.bezierCurveTo(70, -76, 50, -60, 40, -30); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-140, -190); g.bezierCurveTo(-200, -170, -235, -120, -215, -70); g.bezierCurveTo(-190, -100, -160, -110, -120, -120); g.closePath(); g.fill();
    // bras + index levé
    const m = [lerp(150, 232, kd), lerp(60, -120, kd) - kc * 90]; g.strokeStyle = g.fillStyle; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 74; g.beginPath(); g.moveTo(20, 60); g.lineTo(lerp(110, 190, kd), 130); g.lineTo(m[0], m[1] + 40); g.stroke();
    g.beginPath(); g.ellipse(m[0], m[1], 40, 46, 0, 0, 7); g.fill(); const bd = Math.sin(t * 9) * 7 * kd * (1 - kc); g.lineWidth = 20; g.beginPath(); g.moveTo(m[0] + 6, m[1] - 20); g.lineTo(m[0] + 14 + bd, m[1] - 78 - kc * 14); g.lineTo(m[0] + 8 + bd * 1.6, m[1] - 128 - kc * 24); g.stroke(); g.lineWidth = 22; g.beginPath(); g.moveTo(m[0] - 20, m[1] + 8); g.lineTo(m[0] - 50, m[1] - 26); g.stroke();
    g.restore();
    // l'enfant, en bas à droite, qui se tasse sur « cours ! »
    g.save(); g.filter = 'blur(4px)'; g.fillStyle = 'rgba(24,8,8,.93)'; g.translate(548 + tr * .5 + kc * Math.sin(t * 60) * 5, 985 + kc * 34); g.beginPath(); g.ellipse(0, -150, 62, 66, 0, 0, 7); g.fill(); for (const q of [-46, -18, 14, 42]) { g.beginPath(); g.moveTo(q - 18, -196); g.lineTo(q - 4, -240 - kc * 16); g.lineTo(q + 16, -196); g.fill(); } g.beginPath(); g.moveTo(-95, 200); g.quadraticCurveTo(-90, -80, 0, -96); g.quadraticCurveTo(90, -80, 95, 200); g.fill(); g.restore();
    // halo de la bougie et coins sombres
    g.globalCompositeOperation = 'multiply'; const r = g.createRadialGradient(330, 800, 60, 330, 720, 820); r.addColorStop(0, `rgb(${255 * fl | 0},${236 * fl | 0},${190 * fl | 0})`); r.addColorStop(.45, `rgb(${226 * fl | 0},${150 * fl | 0},${96 * fl | 0})`); r.addColorStop(1, 'rgb(34,12,16)'); g.fillStyle = r; g.fillRect(0, 0, 720, 1280); g.globalCompositeOperation = 'source-over'; mt.needsUpdate = true; bougie.intensity = 3 * fl;
  }

  // ---------------- traces de pas vers l'eau + babouches abandonnées
  const pasT = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const q = c.getContext('2d'); q.filter = 'blur(3px)'; q.fillStyle = 'rgba(58,24,18,.8)'; q.beginPath(); q.ellipse(32, 42, 19, 30, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(32, 96, 14, 18, 0, 0, 7); q.fill(); return new THREE.CanvasTexture(c); })();
  const trace = new THREE.Group(); W.scene.add(trace); const E0 = [2.1, 2.6], E1 = [-.75, -1.55], dir = Math.atan2(E1[0] - E0[0], E1[1] - E0[1]);
  for (let i = 0; i < 13; i++) { const k = i / 12, s = i % 2 ? 1 : -1, x = lerp(E0[0], E1[0], k) + Math.cos(dir) * .1 * s, z = lerp(E0[1], E1[1], k) - Math.sin(dir) * .1 * s, m = new THREE.Mesh(new THREE.PlaneGeometry(.15, .3), new THREE.MeshBasicMaterial({ map: pasT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, dir + Math.PI, 0); m.position.set(x, D.solY(x, z) + .02, z); trace.add(m); }
  const bab = () => { const b = new THREE.Group(), cu = new THREE.MeshStandardMaterial({ color: '#f0b414', roughness: .55, side: THREE.DoubleSide }), se = new THREE.MeshStandardMaterial({ color: '#7a4a1c', roughness: .8 }), larg = u => .052 * Math.pow(Math.sin(Math.PI * Math.min(1, .12 + u * .86)), .6) * (u > .82 ? 1 - (u - .82) * 3.6 : 1);
    const geo = (f, NU, NV) => { const P = [], I = []; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) P.push(...f(i / NU, j / NV)); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j; I.push(a, a + 1, a + NV + 1, a + 1, a + NV + 2, a + NV + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const bout = u => u > .85 ? (u - .85) * (u - .85) * 2.4 : 0; b.add(new THREE.Mesh(geo((u, v) => [(v * 2 - 1) * larg(u) * 1.08, .012 + bout(u), u * .27 - .13], 30, 6), Object.assign(se, { side: THREE.DoubleSide })));                    // semelle, bout relevé
    b.add(new THREE.Mesh(geo((u0, v) => { const u = .42 + u0 * .58, a = v * Math.PI; return [Math.cos(a) * larg(u), .012 + bout(u) + Math.sin(a) * .062 * Math.pow(Math.sin(Math.PI * (.32 + u0 * .62)), .8), u * .27 - .13]; }, 26, 14), cu)); b.add(new THREE.Mesh(geo((u0, v) => { const a = Math.PI + v * Math.PI; return [Math.cos(a) * .043, .012 + u0 * .026, -.075 + Math.sin(a) * .05]; }, 3, 14), cu));      // empeigne + talon rabattu
    b.traverse(o => o.castShadow = true); trace.add(b); return b; };
  [[-.36, -.72, .15, 0], [-.16, -.82, -.55, .0]].forEach(([x, z, r], i) => { const b = bab(); b.position.set(x, D.solY(x, z) + .01, z); b.rotation.y = dir + r; b.scale.setScalar(1.45); if (i) b.rotation.z = .5, b.position.y += .035; });

  // ---------------- positions, sabots et ronds dans l'eau
  const AX = -2.5, AZ = -4.6, BX = -1.75, BZ = -3.1, ZX = .4, VZ = .438 * 1.5, tSt = A_('A1') + .25, tSab = W_('N3', 'sabots') - .04, tTour = W_('Z1', 'viens') - .05, tPart = 1e9;
  for (let k = 0; k < 7; k++) D.ronds.push({ x: AX + (k % 2 ? .1 : -.1), z: AZ - .1, t0: A_('N2') - .7 + k * .55, f: .28 }); D.ronds.push({ x: AX + .1, z: AZ + .1, t0: tSab + .1, f: 1.5 });
  for (const [d, x, z] of [[.4, -1.7, -2.4], [1.2, -1.9, -2.7], [1.9, -1.6, -2.5], [2.5, -1.8, -2.6]]) D.ronds.push({ x, z, t0: A_('N4') + d, f: .9 });
  for (let k = 0; k < 9; k++) D.ronds.push({ x: BX, z: BZ, t0: A_('N5') + k * .9, f: .4 }); D.ronds.sort((a, b) => a.t0 - b.t0);
  const DU = Math.hypot(BX - ZX, BZ), UX = (BX - ZX) / DU, UZ = BZ / DU, SX = UZ, SZ = -UX;                 // u : de Zeyro vers la rivière ; s : côté (vers la caméra du combat)
  const pt = (a, b, y) => [ZX + UX * a + SX * b, y, UZ * a + SZ * b], VE = A_('VENUE'), FT = A_('FIGHT'), FE = B_('FIGHT'), AX_ = 1.12;
  const IMP = [FT + 1.75, FT + 3.15, FT + 4.55], tVol = IMP[2], tPlouf = tVol + 1.05;                                   // coup au ventre, crochet, uppercut ; elle finit dans l'oued
  const RAL = [[IMP[0], .16, .7], [IMP[1], .16, .7], [IMP[2], .3, .75]], aT = t => t - RAL.reduce((s, [i, d, k]) => s + Math.min(Math.max(t - i, 0), d) * k, 0) * (t < FE ? 1 : 0);
  D.ronds.push({ ...(([x, , z]) => ({ x, z }))(pt(3.15, 0)), t0: tPlouf, f: 2.2 }, { ...(([x, , z]) => ({ x, z }))(pt(3.15, 0)), t0: tPlouf + .3, f: 1.8 }, { ...(([x, , z]) => ({ x, z }))(pt(3.0, 0)), t0: tPlouf + .9, f: 1.2 });
  for (let k = 0; k < 4; k++) { const [x, , z] = pt(3.1 - k * .55, 0); D.ronds.push({ x, z, t0: VE + k * .16, f: 1 }); }
  for (let k = 0; k < 6; k++) { const [x, , z] = pt(3.15, 0); D.ronds.push({ x, z, t0: A_('Z6') + .4 + k * .8, f: .5 }); }
  D.ronds.sort((a, b) => a.t0 - b.t0);
  // gouttes : grande gerbe quand elle tombe, petites gerbes sous ses sabots quand elle court sur l'eau
  const gt = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,225,215,.75)'); r.addColorStop(1, 'rgba(255,200,190,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const gouttes = []; const gerbe = (x, z, t0, n, f, ec) => { for (let i = 0; i < n; i++) { const a = Z.rnd() * 6.28, r = Z.rnd(), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, color: '#ffd9cc', transparent: true, depthWrite: false })); s.userData = { x: x + Math.cos(a) * ec * .3, z: z + Math.sin(a) * ec * .3, t0: t0 + Z.rnd() * .06, vx: Math.cos(a) * ec * (.4 + r), vz: Math.sin(a) * ec * (.4 + r), vy: f * (.35 + .75 * Z.rnd()) * (1.15 - r * .5), k: (.03 + Z.rnd() * .07) * (n > 60 ? 1.5 : 1) }; W.scene.add(s); gouttes.push(s); } };
  Z.seed(99); { const [x, , z] = pt(3.15, 0); gerbe(x, z, tPlouf, 260, 7.4, 1.25); gerbe(x, z, tPlouf + .12, 120, 8.6, .45); for (let k = 0; k < 4; k++) { const [a, , b] = pt(3.1 - k * .55, 0); gerbe(a, b, VE + k * .16, 14, 2.2, .7); } }
  const majGouttes = t => gouttes.forEach(s => { const u = s.userData, d = t - u.t0, y = EAUY + u.vy * d - 4.9 * d * d; s.visible = d > 0 && d < 2 && !(t >= tPlouf + .95 && t < T21) && y > EAUY - .05; if (s.visible) { s.position.set(u.x + u.vx * d, y, u.z + u.vz * d); s.scale.set(u.k, u.k * (1 + Math.abs(u.vy - 9.8 * d) * .16), 1); s.material.opacity = .9; } });
  const eclat = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, color: '#ffe0a0', transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); s.visible = false; W.scene.add(s); return s; });
  const q = new THREE.Quaternion(), eu = new THREE.Euler(), tourne = (b, x, y = 0, z = 0) => b.quaternion.multiply(q.setFromEuler(eu.set(x, y, z))), v3 = (...a) => new THREE.Vector3(...a);
  const mainsPoches = (k) => { if (k <= 0) return; zey.root.updateMatrixWorld(true); const B = zey.bones, h = B.hips.getWorldPosition(v3()), R = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), zey.root.rotation.y);
    for (const s of ['L', 'R']) { const x = s === 'L' ? -1 : 1, bout = B['hand' + s], cur = bout.getWorldPosition(v3()), T = v3(x * .165, -.085, .045).applyQuaternion(R).add(h); ik2(B['arm' + s], B['fore' + s], bout, cur.lerp(T, k), v3(x * .45, 0, -1).applyQuaternion(R)); } };
  const EX = [[0, 'blase'], [A_('N5'), 'blase'], [W_('N5', 'elle'), 'neutre'], [W_('N5', 'zeyro'), 'narquois'], [A_('A1'), 'blase'], [A_('A1') + .45, 'agace'], [W_('A1', 'approche') + .15, 'soupir'], [A_('Z1') - .12, 'blase'], [A_('Z1') + .02, 'degout'], [W_('Z1', 'viens') - .05, 'agace'], [W_('Z1', 'toi') - .03, 'narquois'], [B_('Z1') + .1, 'blase'], [A_('N6') + .5, 'soupir'], [A_('N6') + 1.1, 'blase'],
    [A_('Z2'), 'agace'], [W_('Z2', "m'appelles") - .1, 'degout'], [W_('Z2', 'toi') + .5, 'agace'], [B_('Z2') - .35, 'narquois'], [B_('Z2') + .2, 'blase'], [VE + .65, 'neutre'], [VE + .95, 'blase'], [A_('Z3'), 'agace'], [W_('Z3', "c'est") - .03, 'degout'], [W_('Z3', 'pieds'), 'narquois'], [A_('A3'), 'soupir'], [A_('Z4'), 'blase'], [W_('Z4', "t'as") - .05, 'degout'], [W_('Z4', 'chevre') - .05, 'narquois'], [W_('Z4', 'oncle') - .05, 'agace'],
    [A_('A4'), 'neutre'], [A_('A4') + .5, 'blase'], [A_('Z5') - .1, 'agace'], [A_('Z5') + .02, 'cri'], [W_('Z5', "j'vais") - .05, 'enerve'], [W_('Z5', 'mechoui') - .08, 'narquois'], [FT + .1, 'enerve'], [FT + .85, 'agace'], [IMP[0] - .3, 'cri'], [IMP[0] + .35, 'narquois'], [IMP[1] - .6, 'enerve'], [IMP[1] - .2, 'cri'], [IMP[1] + .35, 'enerve'], [IMP[2] - .4, 'cri'], [IMP[2] + .7, 'enerve'], [IMP[2] + 1.3, 'blase'], [A_('Z6'), 'agace'], [W_('Z6', 'riviere') - .1, 'degout'], [W_('Z6', 'bah') - .05, 'soupir'], [W_('Z6', 'voila'), 'narquois'], [B_('Z6') + .1, 'blase'], [A_('N11'), 'blase'], [W_('N11', 'quatre'), 'narquois'], [A_('N12'), 'agace'], [A_('N12') + .5, 'narquois'], [A_('N12') + 1.4, 'blase']].sort((a, b) => a[0] - b[0]);
  const COUP = { agace: [.2, .06], degout: [-.22, .14], soupir: [-.2, .04], narquois: [-.14, .2], blase: [.08, .08], neutre: [-.1, .04], enerve: [.3, .05], cri: [-.3, .04] };
  const seqF = [[0, 'Idle_Loop'], [A_('Z2') - .1, 'Idle_FoldArms_Loop', 0, { v: 1.3 }], [A_('A3') - .1, 'Idle_Loop'], [A_('Z5') + .05, 'Idle_Shield_Loop'], [FT + .85, 'Crouch_Idle_Loop'], [FT + 1.32, 'Punch_Cross', .1], [aT(IMP[0]) + .55, 'Idle_Shield_Loop'], [aT(IMP[1]) - .27, 'Melee_Hook', .02], [aT(IMP[1]) + .4, 'Idle_Shield_Loop'], [aT(IMP[2]) - .3, 'Melee_Hook', .0], [aT(IMP[2]) + .45, 'Jump_Land', .1], [aT(IMP[2]) + 1.1, 'Idle_Loop']];
  const tache = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(40,12,20,.75)'); r.addColorStop(1, 'rgba(40,12,20,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 })); tache.rotation.x = -Math.PI / 2; W.scene.add(tache);

  // ---- jeu d'acteur (style dessin animé) : il scrolle, bâille, se cure l'oreille… pendant qu'elle le menace ; visage de marbre
  const jeu = STYLE === 'encre' ? comedien(zey) : null;
  const JEU = [[0, 'tel'], [W_('A1', 'approche') - .1, 'coin'], [A_('Z1') - .15, 'flemme'], [tTour - .02, 'appel'], [A_('N6') + .35, 'poches'], [A_('N6') + .75, 'baille'], [A_('A2') - .1, 'oreille'], [A_('Z2') - .08, 'pointe'], [W_('Z2', "m'appelles") + .3, 'epaules'], [W_('Z2', 'toi') + .5, 'appel'], [B_('Z2') + .15, 'poches'], [VE + .1, 'nuque'], [A_('Z3') - .1, 'poches'], [W_('Z3', "c'est") - .05, 'penche'], [A_('A3') + .02, 'souffle'], [B_('A3') + .02, 'essuie'], [W_('Z4', "t'as") - .06, 'epaules'], [W_('Z4', 'chevre') - .08, 'pointe'], [W_('Z4', 'oncle') - .05, 'poches'], [A_('A4') + .1, 'baille'], [A_('A4') + 1.15, 'oreille'], [A_('Z5') - .32, 'craque'], [W_('Z5', "j'vais") - .06, 'pointe'], [W_('Z5', 'mechoui') - .06, 'poches'], [FT + .62, 'esquive'], [FT + 1.22, 'poches'], [IMP[2] + .7, 'epoussette'], [A_('Z6') - .1, 'poches'], [W_('Z6', 'riviere') - .08, 'pointe'], [W_('Z6', 'bah') - .05, 'epaules'], [B_('Z6') + .1, 'poches'], [A_('N11') - .3, 'tel'], [A_('N12') - .1, 'salut']].sort((a, b) => a[0] - b[0]);
  const REGZ = [[0, [0, .55]], [W_('A1', 'approche') - .16, [-1, -.1]], [A_('Z1') - .2, [0, .55]], [tTour - .1, [0, 0]], [A_('N6') + .3, [.8, 0]], [A_('A2') - .15, [-.8, -.3]], [A_('Z2') - .12, [0, 0]], [VE + .05, [.8, -.4]], [A_('Z3') - .15, [0, .1]], [W_('Z3', "c'est") - .1, [0, .8]], [A_('A3'), [.4, -.2]], [B_('A3'), [-.7, .3]], [W_('Z4', "t'as") - .1, [0, 0]], [A_('A4') + 1.1, [-.9, -.3]], [A_('Z5') - .1, [0, 0]], [IMP[2] + .65, [-.7, .4]], [A_('Z6') - .1, [0, .1]], [A_('N11') - .3, [0, .55]], [A_('N12') - .16, [0, 0]]];
  const regZ = t => { let i = 0; while (i + 1 < REGZ.length && t >= REGZ[i + 1][0]) i++; const k = i ? Math.min(1, (t - REGZ[i][0]) / .07) : 1, a = REGZ[Math.max(0, i - 1)][1], b = REGZ[i][1]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
  const EXD = [[0, 'blase'], [tTour - .05, 'neutre'], [W_('Z1', 'toi') + .1, 'blase'], [A_('N6') + .8, 'soupir'], [A_('N6') + 1.55, 'blase'], [A_('Z2') - .05, 'degout'], [W_('Z2', 'toi') + .5, 'narquois'], [B_('Z2') + .2, 'blase'], [A_('Z3') - .05, 'neutre'], [W_('Z3', "c'est"), 'degout'], [A_('A3') + .02, 'mache'], [B_('A3'), 'agace'], [W_('Z4', "t'as") - .05, 'neutre'], [W_('Z4', 'chevre') - .05, 'narquois'], [A_('A4') + .15, 'soupir'], [A_('A4') + 1.05, 'blase'], [A_('Z5') - .2, 'agace'], [W_('Z5', 'mechoui') - .06, 'narquois'], [FT + .2, 'blase'], [FT + .7, 'soupir'], [FT + 1.2, 'blase'], [IMP[1] - .3, 'agace'], [IMP[1] + .3, 'blase'], [IMP[2] - .3, 'agace'], [IMP[2] + .6, 'blase'], [A_('Z6'), 'neutre'], [W_('Z6', 'bah') - .05, 'degout'], [W_('Z6', 'voila'), 'narquois'], [B_('Z6') + .2, 'blase'], [A_('N12'), 'narquois']].sort((a, b) => a[0] - b[0]);
  function poserZ(t) {
    const zz = -VZ * Math.max(0, tSt - t), marche = t < tSt; let zr = 0; const versElle = Math.atan2(BX - ZX, BZ);
    zr = lerp(0, versElle, ease(k01(t, tTour - .02, tTour + .24))); const part = t > tPart; let px = ZX, pz = zz; if (part) { zr = lerp(versElle, 0, ease(k01(t, tPart, tPart + .26))); pz = VZ * Math.max(0, t - tPart - .2); }
    // combat (positions le long de l'axe u) puis marche de fin
    const a = aT(t), fin = t >= A_('N11') - .3; let leve = 0; const fight = t >= FT && t < FE;
    if (fight) { const av = bump(a, FT + .8, FT + 1.35) * -.12 + ease(k01(a, FT + 1.35, aT(IMP[0]))) * .16 + ease(k01(a, aT(IMP[1]) - .35, aT(IMP[1]))) * .2 + ease(k01(a, aT(IMP[2]) - .35, aT(IMP[2]))) * .22, c = bump(a, FT + .82, FT + 1.4) * .22; [px, , pz] = pt(av, c, 0); if (a > aT(IMP[1]) - .25 && a < aT(IMP[1]) + .4) leve = Math.sin(k01(a, aT(IMP[1]) - .25, aT(IMP[1]) + .4) * Math.PI) * .3; else leve = a > aT(IMP[2]) - .3 && a < aT(IMP[2]) + .6 ? Math.sin(k01(a, aT(IMP[2]) - .3, aT(IMP[2]) + .6) * Math.PI) * .62 : 0; }
    else if (t >= FE) [px, , pz] = pt(.58, 0, 0);
    if (fin) { zr = 0; px = .5; pz = -2.6 + VZ * 1.25 * (t - A_('N11') + .3); }
    zey.place(px, pz, zr); zey.update(1, {}); const cyc = marche ? (t - tSt) * 1.5 + 20 : 0;
    if (marche) A.jouer(zey, lib, 'Walk_Loop', cyc); else if (fin) A.jouer(zey, lib, 'Walk_Loop', (t - A_('N11')) * 1.875 + 5); else if (t < A_('Z2') - .2) A.jouerSeq(zey, lib, [[0, 'Walk_Loop', 0, { v: 1.5 }], [tSt, 'Idle_Loop']], t, .2); else A.jouerSeq(zey, lib, seqF, fight ? a : t, fight ? .1 : .16);
    A.ancrer(zey, D.solY, { leve }); const B = zey.bones, f = marche || fin ? t * Math.PI * 2 * 1.5 / lib.duree('Walk_Loop') : 0, k = marche || fin ? 1 : fight ? 0 : 1 - k01(t, tSt, tSt + .3);
    // nonchalance : bassin et épaules à contretemps, tête en retard d'un temps, respiration
    if (jeu) { joue(t, { marche, fin, fight, f, B }); tache.position.set(px, D.solY(px, pz) + .015, pz); return; }
    tourne(B.chest, -.05 + .02 * Math.sin(t * 2.1), .07 * Math.sin(f) * k, .045 * Math.sin(f + .5) * k); tourne(B.head, .05 * Math.sin(f * 2 + .8) * k + .015 * Math.sin(t * 2.1 - .5), -.06 * Math.sin(f) * k, -.05 * Math.sin(f + .2) * k + .05);
    const tete = ease(k01(t, W_('A1', 'approche') - .05, W_('A1', 'approche') + .15)) * (1 - ease(k01(t, tTour, tTour + .2))); tourne(B.head, 0, -.62 * tete, -.05 * tete);
    for (const s of [W_('A1', 'approche') + .15, A_('N6') + .5]) { const b = bump(t, s, s + .6); tourne(B.head, .22 * b); tourne(B.chest, .08 * b); }
    let n = 0; while (n + 1 < EX.length && t >= EX[n + 1][0]) n++; const x = t - EX[n][0], w = n ? Math.exp(-x * 11) * Math.sin(Math.min(x * 26, 9.42)) : 0, [cx, cz] = COUP[EX[n][1]]; tourne(B.head, cx * w, 0, cz * w * (n % 2 ? 1 : -1));
    const men = bump(t, W_('Z1', 'toi') - .1, W_('Z1', 'toi') + .3); tourne(B.head, -.42 * men, 0, .1 * men);                     // coup de menton « viens, toi »
    for (const c of [A_('Z5') - .28, A_('Z5') + .1]) tourne(B.head, 0, 0, (c > A_('Z5') ? -1 : 1) * .45 * bump(t, c, c + .26));                    // craque la nuque
    if (t > A_('Z3') - .1 && t < A_('A3')) tourne(B.head, .5 * ease(k01(t, A_('Z3') - .05, A_('Z3') + .15)));                                     // regarde ses sabots
    if (t > A_('A3') && t < A_('A3') + 1.3) { const w = ease(k01(t, A_('A3'), A_('A3') + .08)) * (1 - ease(k01(t, B_('A3') - .1, B_('A3') + .1))); tourne(B.head, -.28 * w, .1 * w, .16 * w); tourne(B.chest, -.18 * w); }     // le cri lui souffle dessus
    if (t > A_('A4') && t < A_('Z5')) tourne(B.head, -.3 * ease(k01(t, A_('A4') + .2, A_('A4') + .5)));
    if (fight) { const e1 = bump(a, FT + .82, FT + 1.4); tourne(B.chest, .3 * e1, 0, .28 * e1); const e2 = bump(a, aT(IMP[1]) - .85, aT(IMP[1]) - .25); tourne(B.chest, -.4 * e2); tourne(B.head, -.2 * e2); const e3 = bump(a, aT(IMP[2]) - .25, aT(IMP[2]) + .5); tourne(B.chest, -.28 * e3); tourne(B.head, -.3 * e3); }
    if (t < A_('Z2') - .15 || fin) mainsPoches(1); else if (t >= FE - .9 && !fin) mainsPoches(ease(k01(t, FE - .9, FE - .5))); tache.position.set(px, D.solY(px, pz) + .015, pz);
    const reg = t > A_('A1') && t < tTour + .15 ? [-.7, 0] : [0, 0]; vis.draw(t, { vif: true, seq: EX, parle: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6'].some(c => t > A_(c) && t < B_(c)) ? ENV(t) : 0, look: reg });
  }
  function joue(t, { marche, fin, fight, f, B }) {
    const parle = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6'].some(c => t > A_(c) && t < B_(c)) ? ENV(t) : 0;
    if (marche || fin) { tourne(B.chest, .02, .09 * Math.sin(f), .05 * Math.sin(f + .5)); jeu.jouer(t, JEU, { jambes: false }); tourne(B.head, .05 * Math.sin(f * 2 + .8), 0, -.05 * Math.sin(f + .2)); }
    else if (t < tSt + .25) { jeu.jouer(t, JEU, { jambes: false }); jeu.jouer(t, JEU, { k: ease(k01(t, tSt, tSt + .22)), solY: D.solY }); }
    else if (fight) { // mocap seulement pour les frappes ; entre deux coups il reprend sa pose, mains dans les poches
      const fr = [[FT + 1.28, IMP[0] + .4], [IMP[1] - .3, IMP[1] + .42], [IMP[2] - .34, IMP[2] + .78]], m = fr.reduce((s, [p, q]) => Math.max(s, ease(k01(t, p, p + .1)) * (1 - ease(k01(t, q, q + .16)))), 0);
      jeu.jouer(t, JEU, { k: 1 - m, solY: D.solY }); }
    else jeu.jouer(t, JEU, { solY: D.solY });
    let ac = 0; for (const w of TL.words) if (w.clip[0] === 'Z' && t > w.t0 - .04 && t < w.t0 + .2) ac = Math.max(ac, Math.sin((t - w.t0 + .04) / .24 * Math.PI)); tourne(B.head, .07 * ac, 0, 0);                     // petit coup de tête sur chaque mot
    if (t > tSt && t < tTour) tourne(B.head, 0, -.32 * ease(k01(t, W_('A1', 'approche') + .12, W_('A1', 'approche') + .3)) * (1 - ease(k01(t, A_('Z1') - .16, A_('Z1')))), 0);
    if (t > A_('A4') && t < A_('Z5') - .3) tourne(B.head, -.16);
    zey.root.updateMatrixWorld(true); vis.draw(t, { vif: true, seq: EXD, parle, look: regZ(t) });
  }
  // ---------------- AÏCHA : position a le long de l'axe (devant Zeyro), animations, rage
  const seqA = [[0, 'Idle_Loop'], [A_('N7') - .1, 'Walk_Loop', 0, { v: 1.2 }], [VE - .02, 'Sprint_Loop', 0, { v: 1.5 }], [VE + .64, 'Idle_Loop'], [A_('A3') - .1, 'Idle_Talking_Loop', 0, { v: 2 }], [B_('A3'), 'Idle_Loop'], [A_('A4') + .1, 'Zombie_Idle_Loop', 0, { v: 2.2 }],
    [FT + .45, 'Zombie_Scratch', .1, { v: 1.9 }], [aT(IMP[0]) - .04, 'Hit_Chest'], [aT(IMP[0]) + .3, 'Zombie_Idle_Loop', 0, { v: 2 }], [aT(IMP[1]) - .85, 'Zombie_Scratch', .2, { v: 2 }], [aT(IMP[1]) - .04, 'Hit_Head'], [aT(IMP[1]) + .4, 'Zombie_Idle_Loop', 0, { v: 2 }], [aT(IMP[2]) - .6, 'Sprint_Loop', 0, { v: 1.6 }], [aT(IMP[2]) - .03, 'Hit_Knockback', 0, { v: .8 }]];
  let E3 = [.80, .78, .74], calc = false;                                                    // écarts des corps au moment des impacts (calculés sur la position réelle du poing, voir plus bas)
  const zA = t => { const a = aT(t); return bump(a, FT + .8, FT + 1.35) * -.12 + ease(k01(a, FT + 1.35, aT(IMP[0]))) * .16 + ease(k01(a, aT(IMP[1]) - .35, aT(IMP[1]))) * .2 + ease(k01(a, aT(IMP[2]) - .35, aT(IMP[2]))) * .22; };
  function poserA(t) {
    let a = DU, y = EAUY, r = Math.atan2(-UX, -UZ), rx = 0, at = t; const c = aT(t);
    if (t >= A_('N7') - .1) a = DU - .55 * (t - A_('N7') + .1);
    if (t >= VE) { const a0 = DU - .55 * (VE - A_('N7') + .1); a = lerp(a0, AX_, Math.pow(k01(t, VE, VE + .66), 1.15)); }
    if (t >= FT) { at = c; const g1 = FT + .45; a = lerp(AX_ + .25 * ease(k01(c, FT, g1)), AX_ - .02, ease(k01(c, g1, g1 + .4)));
      const z0 = .16 + E3[0], z1 = .36 + E3[1], z2 = .58 + E3[2]; if (c > FT + 1.3) a = lerp(a, z0, ease(k01(c, FT + 1.3, aT(IMP[0]) - .02))); if (t > IMP[0]) a = lerp(z0, z0 + .5, vite(k01(c, aT(IMP[0]), aT(IMP[0]) + .3))); if (c > aT(IMP[1]) - .8) a = lerp(z0 + .5, z1, ease(k01(c, aT(IMP[1]) - .8, aT(IMP[1]) - .15))); if (t > IMP[1]) a = lerp(z1, z1 + .9, vite(k01(c, aT(IMP[1]), aT(IMP[1]) + .4))); if (c > aT(IMP[2]) - .6) a = lerp(z1 + .9, z2, k01(c, aT(IMP[2]) - .6, aT(IMP[2]) - .02)); }
    let [x, , z] = pt(a, 0, 0), sol = Math.max(D.solY(x, z), EAUY), vol = 0;
    if (t >= tVol) { const T = aT(tPlouf) - aT(tVol), k = k01(c, aT(tVol), aT(tPlouf)); [x, , z] = pt(lerp(.58 + E3[2], 3.15, k), 0, 0); vol = 1; y = lerp(sol, EAUY - .2, k) + 4 * 1.05 * k * (1 - k); rx = -k * 4.2; }
    const apres = t >= tPlouf; if (apres) { ai.root.visible = false; if (t > A_('N10') - .1 && t < B_('N10') + .1) { ai.root.visible = true; } }
    const court = t > W_('G2', 'court') - .55 && t < A_('N11') - .15 && t >= TG; if (court) { ai.root.visible = true; const d = t - TG; [x, , z] = [-3.4 + d * .25, 0, -7 + d * 4.6]; r = .06; }
    ai.root.scale.setScalar(1 + .3 * RAGE(t) * (t < FT ? 1 : lerp(1, 0, ease(k01(t, FT, FT + .3)))) * (t < A_('A4') ? 0 : 1)); ai.place(x, z, r); ai.update(1, {});
    if (court) A.jouer(ai, lib, 'Sprint_Loop', t * 1.7); else if (apres) A.jouer(ai, lib, 'Idle_Loop', t); else if (t < A_('N7') - .1) A.jouer(ai, lib, 'Idle_Loop', t * 1.1); else A.jouerSeq(ai, lib, seqA, at, .1);
    if (vol && !apres) { ai.root.position.y = y; ai.root.rotation.order = 'YXZ'; ai.root.rotation.x = 0; const h = 1.0; ai.root.rotation.set(rx * .42, r, 0); } else A.ancrer(ai, (X, Z_) => Math.max(D.solY(X, Z_), EAUY), {});
    if (apres && !court) { ai.root.position.set(...(([X, , Z_]) => [X, EAUY - 1.44 + .04 * Math.sin(t * 2.4), Z_])(pt(3.15, 0, 0))); ai.root.rotation.y = r + Math.PI; }
    const B = ai.bones, app = ease(k01(t, T6 - .1, T6 + .35)) * (1 - ease(k01(t, W_('N6', 'flemme') - .1, W_('N6', 'flemme') + .25)));
    if (app > .01) { ai.root.updateMatrixWorld(true); const S0 = B.armR.getWorldPosition(v3()), cur = B.handR.getWorldPosition(v3()), dv = v3(-UX, .12 + .1 * Math.sin(t * 5), -UZ).normalize(); ik2(B.armR, B.foreR, B.handR, cur.lerp(S0.clone().addScaledVector(dv, .33 + .05 * Math.sin(t * 5)), app), v3(0, -1, 0)); tourne(B.handR, 0, 0, -.5 * Math.sin(t * 5) * app); }
    tourne(B.head, .03 * Math.sin(t * 1.3), .05 * Math.sin(t * .9), .07 * Math.sin(t * .8)); const p6 = ease(k01(t, A_('N6') + .3, A_('N6') + .55)) * (1 - ease(k01(t, A_('A2') - .1, A_('A2') + .05))); tourne(B.head, 0, 0, .32 * p6);
    const p2 = bump(t, A_('A2') - .05, A_('A2') + .8); tourne(B.head, -.25 * p2, 0, 0); if (t > VE + .6 && t < FT) tourne(B.head, .12, 0, 0); if (t > A_('A3') && t < B_('A3')) { tourne(B.chest, .25); tourne(B.head, -.1 + .03 * Math.sin(t * 70), 0, 0); }
    if (t > A_('N8') - .1 && t < A_('A4')) { const w = k01(t, A_('N8'), A_('A4')); tourne(B.head, .28 * w, .05 * Math.sin(t * 55) * w, .04 * Math.sin(t * 47) * w); } if (t > A_('A4') && t < FT) tourne(B.head, -.15, 0, .05 * Math.sin(t * 40));
    if (court) tourne(B.head, 0, .55 * bump(t, TG + .35, TG + .95), 0);
    const parle = ['A1', 'A2', 'A3', 'A4'].some(c => t > A_(c) && t < B_(c)) ? ENV(t) : 0; ai.visage(Math.max(parle, court ? .75 + .25 * Math.sin(t * 31) : 0, t > FT && t < tPlouf ? .7 : 0), RAGE(t), t < T5 ? .18 : .3, t >= VE && t < VE + .66 ? 2 : 1);
  }
  const poing = () => { const z = ['handL', 'handR'].map(k => zey.bones[k].getWorldPosition(new THREE.Vector3())); return z.sort((p, q) => (q.x - p.x) * UX + (q.z - p.z) * UZ)[0]; };
  const TG = W_('G2', 'elle') + .42, RAGE = t => t < A_('A3') ? 0 : t < A_('Z4') - .1 ? .35 * ease(k01(t, A_('A3'), A_('A3') + .1)) : t < A_('A4') ? 0 : t < tPlouf ? vite(k01(t, A_('A4') + .02, A_('A4') + .4)) : 0;
  const chunks = buildChunksComedy(TL.words);
  const C = (t, p, l, f, o = {}) => { Z.cam(W, p, l, f, t, Object.assign({ handheld: .01 }, o)); P.aim(o.lum || l, p); const fp = o.fp || l; if (o.ap === 0) W.focus(0); else W.focus(Math.hypot(p[0] - fp[0], p[1] - fp[1], p[2] - fp[2]), o.ap ?? .004); };
  const T1 = A_('G1') - .06, T2 = A_('N2') - .12, T2b = W_('N2', 'la') - .05, T3 = A_('N3') - .04, T4 = A_('N4') - .12, T5 = A_('N5') - .1, T6 = A_('A1') - .12, T7 = A_('Z1') - .14, T8 = A_('N6') - .16, T9 = A_('A2') - .12, T10 = A_('Z2') - .12, T11 = A_('N7') - .12, T12 = VE, T13 = A_('Z3') - .08, T14 = A_('A3') - .06, T15 = A_('Z4') - .12, T16 = A_('N8') - .15, T17 = A_('A4') - .1, T18 = A_('Z5') - .3, T20 = A_('Z6') - .12, T21 = A_('N10') - .14, T22 = A_('G2') - .1, T24 = A_('N11') - .15;
  // écart exact à chaque impact : le poing arrive au contact du ventre / de la mâchoire
  E3 = E3.map((e, i) => { poserZ(IMP[i] + .012); zey.root.updateMatrixWorld(true); const h = poing(), a = (h.x - ZX) * UX + h.z * UZ, b = [.16, .36, .58][i]; console.log('DBG impact', i, 'poing à', a.toFixed(2), 'hauteur', h.y.toFixed(2)); return a - b + [.13, .17, .17][i]; });
  // miniature (Q=mini=1|2) : le monstre énorme, bras ouverts, au-dessus de Zeyro blasé ; hors HUD
  const MINI = +new URLSearchParams(location.search).get('mini') || 0;
  function affiche() {
    const tz = A_('N6') + 1.3; D.maj(tz); majGouttes(-1); ch.visible = false; D.visible(true); W.scene.background = D.fond; zey.root.visible = tache.visible = ai.root.visible = true; trace.visible = false; eclat.forEach(e => e.visible = false); P.rim.visible = P.rim2.visible = P.key.visible = P.fill.visible = true;
    poserZ(tz); zey.root.rotation.set(0, .12, 0); zey.root.position.x = .35; zey.root.position.z = .3; zey.root.updateMatrixWorld(true);
    ai.root.rotation.set(0, 0, 0); ai.root.scale.setScalar(1.34); ai.place(.24, -.42, .05); ai.update(1, {}); A.jouer(ai, lib, 'Idle_Loop', .4); A.ancrer(ai, D.solY, {}); ai.root.updateMatrixWorld(true); const B = ai.bones;
    for (const [c, sg] of [['R', 1], ['L', -1]]) { const S = B['arm' + c].getWorldPosition(v3()); ik2(B['arm' + c], B['fore' + c], B['hand' + c], S.clone().add(MINI > 1 ? v3(sg * .34, -.1, .62) : v3(sg * .3, .1, .6)), v3(sg, -.3, 0)); tourne(B['hand' + c], MINI > 1 ? .5 : -.3, 0, 0); }
    tourne(B.chest, .16); tourne(B.head, .12, 0, -.1); ai.visage(0, .5, .15, 0, 0); for (const l of [P.rim, P.rim2]) l.intensity *= .8; ai.root.updateMatrixWorld(true);
    const h = zey.bones.head.getWorldPosition(v3()); C(tz, [h.x - .12, 1.12, h.z + 2.1], [h.x - .08, 1.32, h.z - .4], 50, { ap: 0, lum: [h.x - 1, 1.7, -2.4] }); for (const b of [D.brume].flat()) if (b) b.visible = false; if (MINI > 1) { P.key.intensity = 7; P.key.position.set(h.x - 1.6, 2.1, h.z + 2.2); P.key.target.position.set(h.x - .1, 1.7, h.z - .3); } if (MINI === 3) { D.visible(false); ai.root.visible = tache.visible = false; W.scene.background = new THREE.Color('#000'); W.scene.fog = null; W.scene.traverse(o => { if (o.isPoints || o.isSprite) o.visible = false; }); zey.root.traverse(o => { if (o.isMesh) o.material = new THREE.MeshBasicMaterial({ color: '#fff' }); }); }   // Q=mini=3 : silhouette de Zeyro (masque)
    W.render(tz, {});
  }
  const hudMini = () => MINI === 3 ? '' : `<defs><linearGradient id="mb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".35" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient></defs><rect y="1130" width="1080" height="790" fill="url(#mb)"/><g transform="rotate(-4 540 1430)" text-anchor="middle" font-family="AN" paint-order="stroke" stroke="#000" stroke-width="24" stroke-linejoin="round"><text x="540" y="1345" font-size="160" fill="#fff">ELLE L'APPELLE</text><text x="540" y="1545" font-size="205" fill="#ff2a2a">« FLEMME »</text></g><g transform="translate(540,1632)"><rect x="-330" y="-42" width="660" height="78" rx="39" fill="#ff7a12"/><text y="12" text-anchor="middle" ${MS} font-size="40" fill="#fff">ZEYRO vs AÏCHA KANDICHA</text></g>`;
  if (STYLE === 'encre') { encrerPerso(zey, { zeyro: true }); encrerPerso(ai, { seuil: .05 }); encrerDecor(W.scene); W.fin.uniforms.grain.value = 0; W.fin.uniforms.vign.value = .3; }
  const KI = P.key.intensity, FI = P.fill.intensity;
  function render(t) {
    if (MINI) return affiche();
    D.maj(t); const piece = (t >= T1 && t < T2) || (t >= T22 && t < TG); majGouttes(t); ch.visible = piece; D.visible(!piece); if (piece) W.scene.background.set('#1a0a0a'); else W.scene.background = D.fond;
    zey.root.visible = tache.visible = t >= T5 && !piece && !(t >= TG && t < T24); ai.root.visible = (t >= T2 && t < T4) || (t >= T6 && t < T24); trace.visible = t >= T4 && t < T5; P.rim.visible = P.rim2.visible = P.key.visible = t >= T5; P.fill.visible = t >= T5;
    if (t >= T5) poserZ(t); if (!V3) { const f = (t >= T5 && t < T8) || t >= T24 ? .38 : .8; P.key.intensity = KI * f; P.fill.intensity = FI * f; vis.teinte(f < .5 ? '#efc3aa' : '#fff4ee'); }        // face au soleil couchant : moins de lumière d'appoint, la peau garde sa couleur
    let fx = {};
    if (t < T1) { const k = t / T1, e = k * k * .55 + k * .45; C(t, [lerp(-3.4, -5.4, e), lerp(.32, 5.4, e * e), lerp(9, -30, e)], [lerp(-4.6, 6.4, e), lerp(1.7, 5.6, e), -58], lerp(48, 30, e), { ap: 0, roll: lerp(-5, 0, k) }); }
    else if (piece) { dessineMur(t); const g2 = t > T22, tC = g2 ? W_('G2', 'elle') : W_('G1', 'cours'), k = g2 ? k01(t, T22, TG) : k01(t, T1, T2), kc = vite(k01(t, tC - .06, tC + .08)); C(t, [MX + lerp(.12, -.04, k), lerp(1.45, 1.6, k), lerp(4.0, 3.55, k) - kc * .45], [MX, 1.62 + kc * .1, -1.2], 40, { ap: 0, shake: kc * Math.exp(-(t - tC) * 7) * .02, roll: -1.5 + kc * 3 }); }
    else if (t < T4) {
      const pas = t < T3, dos = t < T2b, d = t - T2; ai.root.scale.setScalar(1); ai.place(AX, AZ - (dos ? d * .5 : .3), dos ? Math.PI - .2 : .32); ai.update(1, {}); if (dos) A.jouer(ai, lib, 'Walk_Loop', d * 1.15); else A.jouer(ai, lib, 'Idle_Loop', t);
      const lv = t < tSab ? ease(k01(t, tSab - .35, tSab)) : 1 - vite(k01(t, tSab + .03, tSab + .11)); if (!pas && lv > 0) { tourne(ai.bones.thighR, -.55 * lv); tourne(ai.bones.shinR, .8 * lv); }
      ai.root.position.y = 0; ai.root.updateMatrixWorld(true); { const v = v3(); ai.bones.footL.getWorldPosition(v); ai.root.position.y = EAUY + .13 - v.y; if (dos) A.ancrer(ai, () => EAUY); }
      if (!dos) { tourne(ai.bones.head, .04, .1 * Math.sin(t * 1.4) - .1, .1); } ai.visage(0, 0, .18, 1.2); const cx = ai.root.position.x, cz = ai.root.position.z;
      if (dos) { const k = k01(t, T2, T2b); C(t, [cx + lerp(1.25, .95, k), lerp(.1, .45, k), cz + lerp(5.0, 3.6, k)], [cx + .05, 1.05, cz], 34, { lum: [cx, 1.2, cz] }); }
      else if (pas) { const k = k01(t, T2b, T3); C(t, [cx + lerp(.75, .5, k), lerp(1.52, 1.5, k), cz + lerp(1.75, 1.45, k)], [cx + .03, 1.43, cz], 32, { ap: .006 }); }
      else { const k = ease(k01(t, T3 + .1, tSab - .45)), z = vite(k01(t, tSab, tSab + .09)), sh = z * Math.exp(-(t - tSab - .09) * 6); C(t, [cx + .7 - z * .08, lerp(1.35, .2, k), cz + lerp(1.75, 2.1, k) - z * .2], [cx + .02, lerp(1.35, .02, k), cz], lerp(34, 30, z), { ap: .006, shake: Math.max(0, sh) * .012, roll: z * 4 }); if (t > tSab + .1 && t < tSab + .16) fx.flash = .25; }
    }
    else if (t < T5) { const k = ease(k01(t, T4, T5 - .2)); C(t, [lerp(2.1, .75, k), lerp(1.0, .8, k), lerp(3.3, 1.15, k)], [lerp(.9, -1.35, k), lerp(-.1, -.12, k), lerp(.7, -2.2, k)], lerp(42, 36, k), { ap: 0 }); }
    else if (t < T6) { const z = -VZ * (tSt - t), k = k01(t, T5, T6); C(t, [ZX + lerp(.95, .35, k), lerp(.42, .7, k), z + lerp(3.0, 2.2, k)], [ZX - .02, lerp(.92, 1.08, k), z], 34, { ap: .006, roll: lerp(3, -1, k) }); }
    else { if (!piece && t < T24) poserA(t); const tA = ai.bones.head.getWorldPosition(v3()), hA = [tA.x, tA.y + .16, tA.z], tZ = zey.bones.head.getWorldPosition(v3()), hZ = [tZ.x, tZ.y + .2, tZ.z], pl = (a, b, c) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], ax = (a, b, y) => [UX * a + SX * b, y, UZ * a + SZ * b];
      if (t < T7) { const k = k01(t, T6, T7), f = ease(k01(t, T6 + .1, T6 + .5)); C(t, [lerp(.95, .7, k), 1.22, lerp(3.1, 2.7, k)], [lerp(-.3, -.42, k), 1.05, -1.6], 38, { fp: f < .5 ? [ZX, 1.2, 0] : [BX, 1.2, BZ], ap: .0035, lum: [ZX, 1.2, 0] }); }
      else if (t < T8) { const k = k01(t, T7, T8), z = vite(k01(t, tTour - .05, tTour + .06)); if (!z) C(t, [ZX + .3, 1.2, 1.75 - k * .2], [ZX - .1, 1.22, 0], 29, { ap: .007 }); else C(t, [ZX - 1.15, 1.05, -1.05 + k * .1], [ZX - .02, 1.16, 0], 32, { ap: .006, roll: -4 }); }
      else if (t < T9) { const k = k01(t, T8, T9); C(t, pt(DU + lerp(1.45, 1.3, k), .62, lerp(1.72, 1.6, k)), pt(1.4, -.1, 1.12), 36, { fp: hZ, ap: .004, lum: hZ }); }
      else if (t < T10) { const z = vite(k01(t, A_('A2') - .02, A_('A2') + .08)); C(t, pl(hA, ax(-1.35 + z * .35, .22, -.08)), pl(hA, [0, -.04, 0]), 32, { ap: .007, shake: z * Math.exp(-(t - A_('A2')) * 6) * .01 }); }
      else if (t < T11) { const k = k01(t, T10, T11), z = vite(k01(t, W_('Z2', 'toi') + .55, W_('Z2', 'toi') + .63)); C(t, pt(2.0 - k * .15 - z * .45, .55, .62 + z * .3), pt(0, 0, 1.02 + z * .16), 36, { ap: .005, roll: lerp(3, -3, z) }); }
      else if (t < T12) { const k = k01(t, T11, T12); C(t, pl(hA, ax(lerp(-2.6, -1.9, k), .3, -1.15)), pl(hA, [0, -.42, 0]), 38, { ap: .005 }); }
      else if (t < T13) { const d = t - VE; if (d < .52) C(t, pl(hA, ax(-1.9, .75, -1.2)), pl(hA, [0, -.55, 0]), 46, { ap: 0, shake: .012, roll: -7 }); else { const z = vite(k01(d, .58, .7)); C(t, pt(.56, 3.9 - z * .3, 1.2), pt(.56, 0, 1.12), 38, { ap: 0, shake: Math.max(0, d > .62 ? Math.exp(-(d - .62) * 8) : 0) * .014 }); } }
      else if (t < T14) { const c1 = W_('Z3', "c'est") + .1; if (t < c1) C(t, pt(1.45, .6, 1.1), pl(hZ, [0, -.09, 0]), 36, { ap: .006 }); else { const k = vite(k01(t, c1, c1 + .3)); const f = pt(AX_, 0, 0); C(t, pt(-.45, .1, lerp(1.35, 1.1, k)), [f[0], lerp(.8, .2, k), f[2]], lerp(44, 34, k), { ap: 0, roll: 4 }); } }
      else if (t < T15) { const d = t - A_('A3'); C(t, pl(hA, ax(-.85 + Math.min(1, d * 3) * .12, .1, -.1)), pl(hA, [0, -.07, 0]), 36, { ap: .006, shake: ENV(t) * .012, roll: 5 }); }
      else if (t < T16) { const z = vite(k01(t, W_('Z4', 'chevre') - .06, W_('Z4', 'chevre') + .04)); C(t, pl(pt(1.5 - z * .15, .55 - z * .25, 0), [0, 1.12, 0]), pl(hZ, [0, -.07, 0]), lerp(37, 34, z), { ap: .006, roll: -3 + z * 6 }); }
      else if (t < T17) { const k = k01(t, T16, T17); C(t, pl(hA, ax(lerp(-1.05, -.8, k), -.12, -.05)), pl(hA, [0, -.03, 0]), lerp(33, 27, k), { ap: .007 }); }
      else if (t < T18) { const k = vite(k01(t, A_('A4'), A_('A4') + .45)); C(t, pt(-.5 - k * .5, 1.25, lerp(1.0, .5, k)), pt(AX_ - .12, .05, lerp(1.4, 1.42, k)), lerp(38, 46, k), { ap: 0, shake: .006 + ENV(t) * .014, roll: Math.sin(t * 9) * 2 }); if (t < A_('A4') + .08) fx.flash = .35; }
      else if (t < FT) { const c1 = W_('Z5', "j'vais") - .1, z = vite(k01(t, W_('Z5', 'mechoui') - .06, W_('Z5', 'mechoui') + .04)); if (t < c1) C(t, pt(1.7, .8, .55), pl(hZ, [0, -.2, 0]), 36, { ap: .005, roll: 5 }); else C(t, pl(pt(1.4 - z * .2, .25, 0), [0, 1.14, 0]), pl(hZ, [0, -.07, 0]), 35, { ap: .006, roll: -4 }); }
      else if (t < T20) { const d = t - FT, choc = IMP.reduce((m, i) => Math.max(m, t > i ? Math.exp(-(t - i) * 7) : 0), 0) * .022, m = .55 + (hA[0] - ZX) * UX * .0; // caméra de côté, au ras de l'eau, qui suit
        if (d < .45) C(t, pt(.62, 4.4 - d * 1.2, .7), pt(.62, 0, 1.05), 38, { ap: 0 });
        else if (t < IMP[0] + .42) C(t, pt(jeu ? .4 : .75 + d * .05, jeu ? 3.7 : 3.4, .85), pt(jeu ? lerp(.06, .5, ease(k01(t, FT + 1.2, FT + 1.6))) : .6, 0, 1.0), 40, { ap: 0, shake: choc, roll: 3 });
        else if (t < IMP[1] + .42) C(t, pt(.1, 3.1 - (t - IMP[0]) * .2, 1.25), pt(.72, 0, 1.06), 45, { ap: 0, shake: choc, roll: -4 });
        else if (t < IMP[2] + .5) C(t, pt(1.0, 3.2, .3), pt(1.0, 0, 1.2), 44, { ap: 0, shake: choc, roll: 5 });
        else if (t < tPlouf + .95) C(t, pt(lerp(1.4, 2.5, ease(k01(t, tVol, tPlouf))), 4.9, .75), pt(lerp(1.5, 2.75, ease(k01(t, tVol, tPlouf))), 0, 1.15), 44, { ap: 0, shake: t > tPlouf ? Math.exp(-(t - tPlouf) * 5) * .02 : 0 });
        else { const k = k01(t, tPlouf + .95, T20); C(t, pt(2.35 - k * .2, .6, .6), pt(.58, 0, 1.05), 36, { ap: .004, fp: hZ }); } }
      else if (t < T21) { const c1 = W_('Z6', 'bah') - .12, k = k01(t, T20, T21); if (t < c1) C(t, pl(pt(2.2, .35, 0), [0, .95, 0]), pl(hZ, [0, -.1, 0]), 34, { ap: .006, roll: -3 }); else C(t, pl(pt(1.95, -.3, 0), [0, 1.08, 0]), pl(hZ, [0, -.08, 0]), 33, { ap: .006, roll: 3 }); }
      else if (t < T22) { const k = k01(t, T21, T22), e = pt(3.15, 0, 0); C(t, pt(lerp(4.9, 4.6, k), .55, .32), [e[0], -.1, e[2]], 36, { ap: .005, fp: [e[0], .05, e[2]], lum: [e[0], .2, e[2]] }); }
      else if (t < T24) { C(t, [tA.x + .55, .55, tA.z + 2.7], [tA.x, 1.0, tA.z], 42, { ap: 0, shake: .01, roll: 4 }); }
      else { const k = k01(t, T24, TL.duration); C(t, [hZ[0] + lerp(.9, .35, k), lerp(.55, .85, k), hZ[2] + lerp(2.9, 2.35, k)], [hZ[0], 1.02, hZ[2]], 36, { ap: .005, roll: lerp(3, 0, k) }); }
      eclat.forEach((s, i) => { const d = t - IMP[i]; s.visible = d >= 0 && d < .14; if (s.visible) { const h = poing(); s.position.copy(h); s.scale.setScalar(.5 + d * 9); s.material.opacity = 1 - d / .14; } }); }
    if ((t >= T13 && t < W_('Z3', "c'est") + .1) || (t >= T15 && t < T16) || (t >= T18 && t < FT)) ai.root.visible = false; if (t >= W_('Z3', "c'est") + .1 && t < T14) zey.root.visible = tache.visible = false;
    W.render(t, fx);
  }
  const MS = 'font-family="MS" font-weight="900"';
  const scoreBar = (z, l, o = {}) => `<g transform="translate(540,${o.y ?? 150}) scale(${o.s ?? 1})" opacity="${o.op ?? 1}">
    <path d="M-500,-62 L-40,-62 L-80,62 L-500,62Z" fill="#ff8a1a" stroke="#fff" stroke-opacity=".6" stroke-width="4"/><path d="M40,-62 L500,-62 L500,62 L80,62Z" fill="#c41414" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>
    <text x="-470" y="20" ${MS} font-size="52" fill="#fff">ZEYRO</text><text x="470" y="20" text-anchor="end" ${MS} font-size="46" fill="#fff">LÉGENDES</text>
    <g transform="translate(-150,38) scale(${o.slamZ ?? 1})"><text text-anchor="middle" ${MS} font-size="112" fill="#fff" stroke="#000" stroke-width="8" paint-order="stroke">${z}</text></g>
    <text x="150" y="38" text-anchor="middle" ${MS} font-size="112" fill="#fff" stroke="#000" stroke-width="8" paint-order="stroke">${l}</text>
    <g transform="rotate(45)"><rect x="-46" y="-46" width="92" height="92" fill="#0a0a0e" stroke="#fff" stroke-width="5"/></g><text x="0" y="17" text-anchor="middle" ${MS} font-style="italic" font-size="50" fill="#fff">VS</text></g>`;
  const bouton = (t, k) => { const p = 1 + .05 * Math.sin(t * 9);
    return `<g transform="translate(540,1180) scale(${E.back(k) * p})"><rect x="-430" y="-80" width="860" height="160" rx="80" fill="#fe2c55"/>
      <text x="0" y="-6" text-anchor="middle" ${MS} font-size="50" fill="#fff">COMMENTE LA</text><text x="0" y="50" text-anchor="middle" ${MS} font-size="50" fill="#fff">PROCHAINE LÉGENDE</text></g>`; };
  function hud(t) {
    if (MINI) return hudMini();
    let g = ''; const tk = W_('N2', 'kandicha') - .3; for (const c of [T1, T2, T4, T5, T22, TG, T24]) { const d = t - c; if (d >= 0 && d < .07) g += `<rect width="1080" height="1920" fill="#000" opacity="${.55 * (1 - d / .07)}"/>`; }
    if (t > tk && t < T3) { const k = E.back(prog(t, tk, tk + .16)); g += `<g transform="translate(540,300) scale(${1.5 - .5 * k})" opacity="${prog(t, tk, tk + .08)}" text-anchor="middle"><text font-family="AN" font-size="150" fill="#fff" stroke="#2a0a14" stroke-width="16" paint-order="stroke">AÏCHA</text><text y="150" font-family="AN" font-size="150" fill="#ff3b30" stroke="#2a0a14" stroke-width="16" paint-order="stroke">KANDICHA</text><text y="215" font-family="MS" font-weight="800" font-size="38" letter-spacing="6" fill="#ffd9a0" stroke="#2a0a14" stroke-width="8" paint-order="stroke">LÉGENDE DU MAROC</text></g>`; }
    if (t > FT && t < tPlouf + .95) { const pv = [1, .66, .34, 0], n = IMP.filter(i => t > i).length, hp = n ? lerp(pv[n - 1], pv[n], prog(t, IMP[n - 1], IMP[n - 1] + .25)) : 1; g += hudFight(t - FT, { left: 'AÏCHA', right: 'ZEYRO', hpL: hp, hpR: 1, timer: 6 }); if (t < FT + .75) g += hudImpact(t - FT, 'FIGHT !', { dur: .75, size: 210, y: 760 });
      const e = FT + 1.0; if (t > e && t < e + .6) g += hudImpact(t - e, 'RATÉ', { dur: .6, size: 120, color: '#ffffff', x: 330, y: 520 }); IMP.forEach((i, k) => { const d = t - i; if (d > 0 && d < .06) g += `<rect width="1080" height="1920" fill="#fff" opacity=".55"/>`; if (d > 0 && d < .7) g += hudImpact(d, ['BIM !', 'BAM !', 'MÉCHOUI !'][k], { dur: .7, size: k === 2 ? 190 : 150, x: k === 1 ? 700 : 400, y: k === 2 ? 480 : 560, rot: k === 1 ? 8 : -8 }); }); if (t > tPlouf + .15) g += hudImpact(t - tPlouf - .15, 'K.O.', { dur: .8, size: 260, y: 760, color: '#ff3b30' }); }
    if (t > A_('A4') + .05 && t < T18) g += speedLines(t, .7);
    if (t >= A_('N11')) { const sl = W_('N11', 'quatre'), k = prog(t, sl, sl + .18); g += scoreBar(t < sl ? 3 : 4, 2, { y: 260, slamZ: t < sl ? 1 : 1 + 1.4 * (1 - k) }); }
    if (t >= A_('N12')) g += bouton(t, prog(t, A_('N12'), A_('N12') + .35));
    return g + subtitlesComedy(t, chunks, (t > FT && t < T20) || (t > T14 && t < T15) || (t > T9 && t < T10) ? 'top' : 'bottom');
  }
  return { duration: TL.duration, render, hud };
}
