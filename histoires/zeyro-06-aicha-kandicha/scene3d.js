// ZEYRO vs LES LÉGENDES — Ép. 6 : AÏCHA KANDICHA — OUVERTURE (≈ 24 s) : règle dite par la grand-mère (ombre au mur) → qui elle est → Zeyro au bord de l'oued
import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as O from '/engine3d/zk3d_oued.js';
import * as V from '/engine3d/zk3d_visage.js';
import { aicha } from '/engine3d/zk3d_aicha.js';
import { ik2 } from '/engine3d/zk3d_prise.js';
import { kit, poser } from '/engine3d/zk3d_props.js';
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
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', ZEYRO3), vis = V.visage(zey, undefined, { large: true, sansBoucle: [.102, .142, .158, .2] });
  zey.root.traverse(o => { if (o.isMesh && o.material && 'roughness' in o.material) { o.material.metalness = 0; o.material.roughness = Math.max(o.material.roughness, .78); o.castShadow = true; } });
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  const ai = aicha(W);

  // ---------------- chambre : l'ombre de la grand-mère sur le mur (bougie), vraie lanterne au premier plan
  const MX = 500, ch = new THREE.Group(); ch.position.set(MX, 0, 0); W.scene.add(ch);
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280; const g = cv.getContext('2d'), mt = new THREE.CanvasTexture(cv); mt.colorSpace = THREE.SRGBColorSpace;
  const mur = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 4.53), new THREE.MeshBasicMaterial({ map: mt, fog: false })); mur.position.set(0, 1.6, -1.2); ch.add(mur);
  const platre = document.createElement('canvas'); platre.width = 720; platre.height = 1280; { const q = platre.getContext('2d'); q.fillStyle = '#c98a54'; q.fillRect(0, 0, 720, 1280); Z.seed(77); for (let i = 0; i < 2600; i++) { q.fillStyle = Z.rnd() < .5 ? 'rgba(70,30,12,.05)' : 'rgba(255,215,160,.06)'; q.beginPath(); q.ellipse(Z.rnd() * 720, Z.rnd() * 1280, 6 + Z.rnd() * 50, 3 + Z.rnd() * 16, Z.rnd() * 3, 0, 7); q.fill(); }
    q.strokeStyle = 'rgba(60,24,10,.35)'; q.lineWidth = 2; for (const [x, y] of [[90, 200], [610, 420], [640, 900]]) { q.beginPath(); q.moveTo(x, y); let a = x, b = y; for (let i = 0; i < 9; i++) { a += (Z.rnd() - .5) * 46; b += 12 + Z.rnd() * 26; q.lineTo(a, b); } q.stroke(); } }
  const table = new THREE.Mesh(new THREE.BoxGeometry(3, .12, .7), new THREE.MeshStandardMaterial({ color: '#4a2716', roughness: .8 })); table.position.set(0, .2, -.35); ch.add(table);
  poser(ch, (await kit('/modeles/decor/lanterne.glb'))[0], [[-.52, .26, -.35, .52, .5]], { ombre: false }); const bougie = new THREE.PointLight('#ff9a3c', 3, 6, 1.7); bougie.position.set(-.42, .75, -.05); ch.add(bougie);
  function dessineMur(t) {
    const a = t - A_('G1'), fl = .93 + .05 * Math.sin(t * 17) + .04 * Math.sin(t * 29 + 1), tr = Math.sin(t * 11) * 3, parle = ENV(t), kc = vite(k01(t, W_('G1', 'cours') - .06, W_('G1', 'cours') + .1)), kd = ease(k01(t, W_('G1', 't') - .1, W_('G1', 't') + .3));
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
  const pt = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const q = c.getContext('2d'); q.filter = 'blur(3px)'; q.fillStyle = 'rgba(58,24,18,.8)'; q.beginPath(); q.ellipse(32, 42, 19, 30, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(32, 96, 14, 18, 0, 0, 7); q.fill(); return new THREE.CanvasTexture(c); })();
  const trace = new THREE.Group(); W.scene.add(trace); const E0 = [2.1, 2.6], E1 = [-.75, -1.55], dir = Math.atan2(E1[0] - E0[0], E1[1] - E0[1]);
  for (let i = 0; i < 13; i++) { const k = i / 12, s = i % 2 ? 1 : -1, x = lerp(E0[0], E1[0], k) + Math.cos(dir) * .1 * s, z = lerp(E0[1], E1[1], k) - Math.sin(dir) * .1 * s, m = new THREE.Mesh(new THREE.PlaneGeometry(.15, .3), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, dir + Math.PI, 0); m.position.set(x, D.solY(x, z) + .02, z); trace.add(m); }
  const bab = s => { const b = new THREE.Group(), cu = new THREE.MeshStandardMaterial({ color: '#e8b020', roughness: .6 }), se = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .17, 6, 16), new THREE.MeshStandardMaterial({ color: '#8a5a20', roughness: .8 })); se.rotation.x = Math.PI / 2; se.scale.set(1, 1, .3); se.position.y = .015; const h = new THREE.Mesh(new THREE.SphereGeometry(.058, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), cu); h.scale.set(.95, .72, 1.55); h.position.set(0, .012, .075); const p = new THREE.Mesh(new THREE.ConeGeometry(.02, .045, 12), cu); p.rotation.x = .75; p.position.set(0, .045, .165); b.add(se, h, p); b.traverse(o => o.castShadow = true); trace.add(b); return b; };
  [[-.36, -.72, .15, 0], [-.16, -.82, -.55, .0]].forEach(([x, z, r], i) => { const b = bab(); b.position.set(x, D.solY(x, z) + .01, z); b.rotation.y = dir + r; b.scale.setScalar(1.25); if (i) b.rotation.z = 1.2, b.position.y += .05; });

  // ---------------- positions, sabots et ronds dans l'eau
  const AX = -2.5, AZ = -4.6, BX = -1.75, BZ = -3.1, ZX = .4, VZ = .438 * 1.5, tSt = A_('A1') + .25, tSab = W_('N3', 'sabots') - .04, tTour = W_('Z1', 'viens') - .05, tPart = B_('N6') - .15;
  for (let k = 0; k < 7; k++) D.ronds.push({ x: AX + (k % 2 ? .1 : -.1), z: AZ - .1, t0: A_('N2') - .7 + k * .55, f: .28 }); D.ronds.push({ x: AX + .1, z: AZ + .1, t0: tSab + .1, f: 1.5 });
  for (const [d, x, z] of [[.4, -1.7, -2.4], [1.2, -1.9, -2.7], [1.9, -1.6, -2.5], [2.5, -1.8, -2.6]]) D.ronds.push({ x, z, t0: A_('N4') + d, f: .9 });
  for (let k = 0; k < 9; k++) D.ronds.push({ x: BX, z: BZ, t0: A_('N5') + k * .9, f: .4 }); D.ronds.sort((a, b) => a.t0 - b.t0);
  const q = new THREE.Quaternion(), eu = new THREE.Euler(), tourne = (b, x, y = 0, z = 0) => b.quaternion.multiply(q.setFromEuler(eu.set(x, y, z))), v3 = (...a) => new THREE.Vector3(...a);
  const mainsPoches = (k) => { if (k <= 0) return; zey.root.updateMatrixWorld(true); const B = zey.bones, h = B.hips.getWorldPosition(v3()), R = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), zey.root.rotation.y);
    for (const s of ['L', 'R']) { const x = s === 'L' ? -1 : 1, bout = B['hand' + s], cur = bout.getWorldPosition(v3()), T = v3(x * .165, -.085, .045).applyQuaternion(R).add(h); ik2(B['arm' + s], B['fore' + s], bout, cur.lerp(T, k), v3(x * .45, 0, -1).applyQuaternion(R)); } };
  const EX = [[0, 'blase'], [A_('N5'), 'blase'], [W_('N5', 'elle'), 'neutre'], [W_('N5', 'zeyro'), 'narquois'], [A_('A1'), 'blase'], [A_('A1') + .45, 'agace'], [W_('A1', 'approche') + .15, 'soupir'], [A_('Z1') - .12, 'blase'], [A_('Z1') + .02, 'degout'], [W_('Z1', 'viens') - .05, 'agace'], [W_('Z1', 'toi') - .03, 'narquois'], [B_('Z1') + .1, 'blase'], [A_('N6') + .5, 'soupir'], [A_('N6') + 1.1, 'blase']];
  const COUP = { agace: [.2, .06], degout: [-.22, .14], soupir: [-.2, .04], narquois: [-.14, .2], blase: [.08, .08], neutre: [-.1, .04] };
  const tache = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(40,12,20,.75)'); r.addColorStop(1, 'rgba(40,12,20,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 })); tache.rotation.x = -Math.PI / 2; W.scene.add(tache);

  function poserZ(t) {
    const zz = -VZ * Math.max(0, tSt - t), marche = t < tSt; let zr = 0; const versElle = Math.atan2(BX - ZX, BZ);
    zr = lerp(0, versElle, ease(k01(t, tTour - .02, tTour + .24))); const part = t > tPart; let px = ZX, pz = zz; if (part) { zr = lerp(versElle, 0, ease(k01(t, tPart, tPart + .26))); pz = VZ * Math.max(0, t - tPart - .2); }
    zey.place(px, pz, zr); zey.update(1, {}); const cyc = marche ? (t - tSt) * 1.5 + 20 : 0;
    if (marche) A.jouer(zey, lib, 'Walk_Loop', cyc); else A.jouerSeq(zey, lib, [[0, 'Walk_Loop', 0, { v: 1.5 }], [tSt, 'Idle_Loop'], [tTour, 'Idle_Loop'], [tPart + .1, 'Walk_Loop', 0, { v: 1.5 }]], t, .2);
    A.ancrer(zey, D.solY); const B = zey.bones, f = marche || part ? t * Math.PI * 2 * 1.5 / lib.duree('Walk_Loop') : 0, k = marche ? 1 : 1 - k01(t, tSt, tSt + .3);
    // nonchalance : bassin et épaules à contretemps, tête en retard d'un temps, respiration
    tourne(B.chest, -.05 + .02 * Math.sin(t * 2.1), .07 * Math.sin(f) * k, .045 * Math.sin(f + .5) * k); tourne(B.head, .05 * Math.sin(f * 2 + .8) * k + .015 * Math.sin(t * 2.1 - .5), -.06 * Math.sin(f) * k, -.05 * Math.sin(f + .2) * k + .05);
    const tete = ease(k01(t, W_('A1', 'approche') - .05, W_('A1', 'approche') + .15)) * (1 - ease(k01(t, tTour, tTour + .2))); tourne(B.head, 0, -.62 * tete, -.05 * tete);
    for (const s of [W_('A1', 'approche') + .15, A_('N6') + .5]) { const b = bump(t, s, s + .6); tourne(B.head, .22 * b); tourne(B.chest, .08 * b); }
    let n = 0; while (n + 1 < EX.length && t >= EX[n + 1][0]) n++; const x = t - EX[n][0], w = n ? Math.exp(-x * 11) * Math.sin(Math.min(x * 26, 9.42)) : 0, [cx, cz] = COUP[EX[n][1]]; tourne(B.head, cx * w, 0, cz * w * (n % 2 ? 1 : -1));
    const men = bump(t, W_('Z1', 'toi') - .1, W_('Z1', 'toi') + .3); tourne(B.head, -.42 * men, 0, .1 * men);                     // coup de menton « viens, toi »
    mainsPoches(1); tache.position.set(px, D.solY(px, pz) + .015, pz);
    const reg = t > A_('A1') && t < tTour + .15 ? [-.7, 0] : [0, 0]; vis.draw(t, { vif: true, seq: EX, parle: t > A_('Z1') && t < B_('Z1') ? ENV(t) : 0, look: reg });
  }
  const chunks = buildChunksComedy(TL.words);
  const C = (t, p, l, f, o = {}) => { Z.cam(W, p, l, f, t, Object.assign({ handheld: .01 }, o)); P.aim(o.lum || l, p); const fp = o.fp || l; if (o.ap === 0) W.focus(0); else W.focus(Math.hypot(p[0] - fp[0], p[1] - fp[1], p[2] - fp[2]), o.ap ?? .004); };
  const T1 = A_('G1') - .06, T2 = A_('N2') - .12, T2b = W_('N2', 'la') - .05, T3 = A_('N3') - .04, T4 = A_('N4') - .12, T5 = A_('N5') - .1, T6 = A_('A1') - .12, T7 = A_('Z1') - .14, T8 = A_('N6') - .16;
  function render(t) {
    D.maj(t); const piece = t >= T1 && t < T2; ch.visible = piece; D.visible(!piece); if (piece) W.scene.background.set('#1a0a0a'); else W.scene.background = D.fond;
    zey.root.visible = tache.visible = t >= T5; ai.G.visible = (t >= T2 && t < T4) || t >= T6; trace.visible = t >= T4 && t < T5; P.rim.visible = P.rim2.visible = P.key.visible = t >= T5; P.fill.visible = t >= T5;
    if (t >= T5) poserZ(t);
    let fx = {};
    if (t < T1) { const k = t / T1, e = k * k * .55 + k * .45; C(t, [lerp(-3.4, -5.4, e), lerp(.32, 5.4, e * e), lerp(9, -30, e)], [lerp(-4.6, 6.4, e), lerp(1.7, 5.6, e), -58], lerp(48, 30, e), { ap: 0, roll: lerp(-5, 0, k) }); }
    else if (piece) { dessineMur(t); const k = k01(t, T1, T2), kc = vite(k01(t, W_('G1', 'cours') - .06, W_('G1', 'cours') + .08)); C(t, [MX + lerp(.12, -.04, k), lerp(1.45, 1.6, k), lerp(4.0, 3.55, k) - kc * .45], [MX, 1.62 + kc * .1, -1.2], 40, { ap: 0, shake: kc * Math.exp(-(t - W_('G1', 'cours')) * 7) * .02, roll: -1.5 + kc * 3 }); }
    else if (t < T4) {
      const pas = t < T3; ai.G.position.set(AX, D.eauY + .005, AZ + (pas ? -(t - T2) * .12 : 0)); ai.G.rotation.y = pas ? Math.PI - .25 : .55; ai.yeux.forEach(y => y.visible = false);
      const lv = t < tSab ? ease(k01(t, tSab - .35, tSab)) : 1 - vite(k01(t, tSab + .03, tSab + .11)); ai.pose(t, { marche: pas ? .5 : 0, lever: pas ? 0 : lv, penche: pas ? .1 : 0 });
      if (t < T2b) { const k = k01(t, T2, T2b); C(t, [AX + lerp(1.15, .85, k), lerp(.12, .4, k), AZ + lerp(5.2, 4.0, k)], [AX + .1, 1.02, AZ], 33, { fp: [AX, 1, AZ] }); }
      else if (pas) { const k = k01(t, T2b, T3); C(t, [AX + lerp(1.5, .95, k), lerp(1.5, 1.62, k), AZ + lerp(1.5, 1.75, k)], [AX + .16, 1.42, AZ - .2], 34, { ap: .006 }); }
      else { const k = ease(k01(t, T3 + .1, tSab - .45)), z = vite(k01(t, tSab, tSab + .09)), sh = z * Math.exp(-(t - tSab - .09) * 6); C(t, [AX + .75 - z * .1, lerp(.95, .12, k), AZ + 1.75 - z * .25], [AX + .04, lerp(1.12, -.03, k), AZ + .03], lerp(33, 20, z), { ap: .006, shake: Math.max(0, sh) * .012, roll: z * 4 }); if (t > tSab + .1 && t < tSab + .16) fx.flash = .25; }
    }
    else if (t < T5) { const k = ease(k01(t, T4, T5 - .2)); C(t, [lerp(2.1, .75, k), lerp(1.0, .8, k), lerp(3.3, 1.15, k)], [lerp(.9, -1.35, k), lerp(-.1, -.12, k), lerp(.7, -2.2, k)], lerp(42, 36, k), { ap: 0 }); }
    else if (t < T6) { const z = -VZ * (tSt - t), k = k01(t, T5, T6); C(t, [ZX + lerp(.95, .35, k), lerp(.42, .7, k), z + lerp(3.0, 2.2, k)], [ZX - .02, lerp(.92, 1.08, k), z], 34, { ap: .006, roll: lerp(3, -1, k) }); }
    else { ai.G.position.set(BX, D.eauY + .005, BZ); ai.G.rotation.y = Math.atan2(ZX - BX, -BZ); const app = ease(k01(t, T6 - .1, T6 + .35)) * (1 - ease(k01(t, W_('N6', 'flemme') - .1, W_('N6', 'flemme') + .25))); ai.yeux.forEach(y => y.visible = true); ai.pose(t, { appel: app, doigt: 1 - k01(t, A_('Z1') + .3, A_('Z1') + .5), penche: .3 * ease(k01(t, A_('N6') + .3, A_('N6') + .6)) });
      if (t < T7) { const k = k01(t, T6, T7), f = ease(k01(t, T6 + .1, T6 + .5)); C(t, [lerp(.95, .7, k), 1.22, lerp(3.1, 2.7, k)], [lerp(-.3, -.42, k), 1.05, -1.6], 38, { fp: f < .5 ? [ZX, 1.2, 0] : [BX, 1.2, BZ], ap: .0035, lum: [ZX, 1.2, 0] }); }
      else if (t < T8) { const k = k01(t, T7, T8), z = vite(k01(t, tTour - .05, tTour + .06)); if (!z) C(t, [ZX + .3, 1.2, 1.75 - k * .2], [ZX - .1, 1.22, 0], 29, { ap: .007 }); else C(t, [ZX - 1.15, 1.05, -1.05 + k * .1], [ZX - .02, 1.16, 0], 32, { ap: .006, roll: -4 }); }
      else { const k = k01(t, T8, TL.duration); C(t, [BX - lerp(1.25, 1.18, k), lerp(1.58, 1.5, k), BZ - lerp(1.18, 1.06, k)], [lerp(-.85, -.75, k), 1.1, -.9], 38, { fp: [ZX, 1.1, 0], ap: .004, lum: [ZX, 1.2, 0] }); } }
    W.render(t, fx);
  }
  function hud(t) {
    let g = ''; const tk = W_('N2', 'kandicha') - .3; for (const c of [T1, T2, T3, T4, T5]) { const d = t - c; if (d >= 0 && d < .07) g += `<rect width="1080" height="1920" fill="#000" opacity="${.55 * (1 - d / .07)}"/>`; }
    if (t > tk && t < T3) { const k = E.back(prog(t, tk, tk + .16)); g += `<g transform="translate(540,300) scale(${1.5 - .5 * k})" opacity="${prog(t, tk, tk + .08)}" text-anchor="middle"><text font-family="AN" font-size="150" fill="#fff" stroke="#2a0a14" stroke-width="16" paint-order="stroke">AÏCHA</text><text y="150" font-family="AN" font-size="150" fill="#ff3b30" stroke="#2a0a14" stroke-width="16" paint-order="stroke">KANDICHA</text><text y="215" font-family="MS" font-weight="800" font-size="38" letter-spacing="6" fill="#ffd9a0" stroke="#2a0a14" stroke-width="8" paint-order="stroke">LÉGENDE DU MAROC</text></g>`; }
    return g + subtitlesComedy(t, chunks, 'bottom');
  }
  return { duration: TL.duration, render, hud };
}
