// ZEYRO vs LES LÉGENDES — Ép. 5 : LE WENDIGO (≈ 99 s, 1080×1920, 30 i/s)
// Forêt canadienne au coucher du soleil (ciel orange → nuit étoilée), Zeyro au visage animé (soupirs, agacement, colère),
// combat en 3 coups avec ralentis + vue subjective du poing, fin dans la maison (« mon stagiaire »).
// Le montage suit build/timeline.json (voix ElevenLabs) : chaque plan démarre sur une réplique.
import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as F2 from '/engine3d/zk3d_foret.js';
import * as PR from '/engine3d/zk3d_props.js';
import * as N from '/engine3d/zk3d_neige.js';
import * as V from '/engine3d/zk3d_visage.js';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';
import { WENDIGO_CARTOON } from '/histoires/_meshy-wendigo/cartoon.js';
const THREE = Z.THREE, cl = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k;
const k01 = (t, a, b) => cl((t - a) / (b - a)), bump = (t, a, b) => Math.sin(k01(t, a, b) * Math.PI);
const ST = '/histoires/zeyro-05-wendigo';

export async function build({ canvas, timeline: TL }) {
  const CL = TL.clips, A_ = c => CL[c][0], B_ = c => CL[c][1], DUR = TL.duration;
  const env = await (await fetch(ST + '/build/env.json')).json(), ENV = t => env[Math.round(t * 30)] || 0;
  const W_ = (c, s, n = 0) => { const L = TL.words.filter(w => w.clip === c && w.w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z']/g, '').startsWith(s)); return L.length ? L[Math.min(n, L.length - 1)].t0 : A_(c); };

  const W = Z.makeWorld({ canvas, bloom: .22 }); W.bloom.threshold = .95;
  // ---------------- décors : forêt (coucher de soleil) + maison (loin, dans un groupe)
  const avant = new Set(W.scene.children);
  const F = F2.foret2(W, { crepuscule: true }); await PR.habiller(W, F, { extra: [
    [-1.4, 5.0, .42], [1.5, 5.8, .5], [-1.5, 7.2, .38], [1.4, 8.0, .46], [-3.4, 3.6, .55], [3.6, 4.2, .4], [-3.2, -4.3, .5], [-2.8, 8.6, .55] ] });
  const foret = W.scene.children.filter(c => !avant.has(c)), fondForet = W.scene.background, brumeForet = W.scene.fog;
  const MX = 500, gM = new THREE.Group(); gM.position.set(MX, 0, 0); W.scene.add(gM);
  const M = N.maison(W, { groupe: gM }); const fondMaison = W.scene.background, brumeMaison = W.scene.fog;
  const lieu = l => { const f = l === 'foret'; foret.forEach(c => c.visible = f); gM.visible = !f; W.scene.background = f ? fondForet : fondMaison; W.scene.fog = f ? brumeForet : brumeMaison; };
  lieu('foret');

  const P = Z.persoLights(W, { keyI: .55, fillI: .6, rimI: 2.6, rim2I: 1.4 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', ZEYRO3);
  const vis = V.visage(zey, undefined, { sansBoucle: [.108, .142, .158, .2] });
  const wen = await Z.zeyroGLB(W, '/modeles/wendigo_cartoon.glb', Object.assign({}, WENDIGO_CARTOON, { hauteur: 2.5 }));
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  // yeux rouges du Wendigo (petites lueurs dans les orbites)
  const oeilT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(.25, 'rgba(255,60,30,.9)'); r.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const yeuxW = [-1, 1].map(s => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: oeilT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sp.position.set(s * .028, WENDIGO_CARTOON.reperes.neck + .088, .07); sp.scale.setScalar(.05); wen.bones.head.add(sp); return sp; });
  // souffle froid (buée) quand Zeyro soupire
  const bueeT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
  const buees = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bueeT, transparent: true, depthWrite: false, opacity: 0, color: '#fff4ee' })); W.scene.add(s); return s; });
  const SOUPIRS = [W_('Z1', 'putain') + .05, A_('W1') + .15, A_('M2') + .1, A_('Z7') - .1, W_('Z5', 'viens') - .2];

  // ---------------- temps d'animation : ralenti autour des 3 coups
  const I = [A_('FIGHT') + .55, A_('FIGHT') + 1.6, A_('FIGHT') + 2.8], SL = .45, SK = .7;
  const ralenti = t => { if (t > B_('FIGHT')) return 0; let s = 0; for (const i of I) s += Math.min(Math.max(t - i, 0), SL) * SK; return s; };
  const aT = t => t - ralenti(t), aI = I.map(i => i - ralenti(i));          // impacts en temps d'animation

  // ---------------- chorégraphie : positions + clips (temps d'animation)
  const ZP = .6, WP = 1.95, tWalk = A_('N3'), tStop = A_('Z1') - .1, tTurn = A_('Z3') - .25;
  const seqZ = [[0, 'Idle_Loop'], [tWalk, 'Walk_Loop'], [tStop, 'Idle_Loop'], [A_('M1b'), 'Idle_FoldArms_Loop'], [tTurn, 'Idle_Loop'],
    [A_('Z4'), 'Idle_Talking_Loop'], [B_('Z4'), 'Idle_Loop'], [W_('Z5', 'j'), 'Crouch_Idle_Loop'],
    [aI[0] - .3, 'Punch_Jab', 0], [aI[1] - .42, 'Punch_Cross', .05], [aI[2] - .75, 'Melee_Hook', 0], [aI[2] + 1.0, 'Idle_No_Loop'], [A_('W3') + .2, 'Idle_Loop'],
    [A_('N10') + .5, 'Walk_Loop'], [A_('M2') + .1, 'Idle_Loop'], [W_('Z7', 'ma') , 'Walk_Loop'], [B_('Z7') + .2, 'Idle_Loop'],
    [A_('N11'), 'Sitting_Idle_Loop'], [A_('M3') + .2, 'Consume', 0], [A_('M3') + 2.2, 'Sitting_Talking_Loop'], [A_('W4'), 'Sitting_Idle_Loop']];
  const seqW = [[0, 'Zombie_Idle_Loop'], [A_('N4'), 'Zombie_Walk_Fwd_Loop'], [A_('N5'), 'Zombie_Idle_Loop'], [A_('N7'), 'Zombie_Walk_Fwd_Loop'], [A_('M1b'), 'Zombie_Idle_Loop'],
    [A_('W1') - .1, 'Zombie_Scratch', .1], [A_('W1') + 1.6, 'Zombie_Idle_Loop'], [A_('W2') - .1, 'Zombie_Scratch', 0], [B_('W2'), 'Zombie_Idle_Loop'],
    [A_('N9'), 'Zombie_Walk_Fwd_Loop'], [aI[0] - .45, 'Zombie_Scratch', .35], [aI[0] - .05, 'Hit_Chest', 0], [aI[1] - .05, 'Hit_Chest', 0], [aI[2] - .1, 'Hit_Knockback', 0], [aI[2] + .9, 'Death01', 1.2],
    [A_('N10') - .2, 'LayToIdle', 0], [A_('N10') + 1.6, 'Crouch_Idle_Loop'],
    [A_('N11'), 'Push_Loop'], [A_('W4') - .15, 'Yes', 0], [A_('W4') + 1.4, 'Push_Loop']];
  let zPos = [0, 0, 0], wPos = [0, 0, 0];
  const q = new THREE.Quaternion(), eu = new THREE.Euler();
  const tourne = (b, x, y = 0, z = 0) => { b.quaternion.multiply(q.setFromEuler(eu.set(x, y, z))); };
  function poser(t) {
    const a = aT(t), maison = t >= A_('N11');
    // ---------- Zeyro
    let zx = 0, zz = ZP, zr = Math.PI;
    if (t < tWalk) { zx = .1; zz = 6.2; }
    else if (t < tStop) { const k = k01(t, tWalk, tStop); zz = lerp(6.2, ZP, k); zx = Math.sin(zz * .12) * .6; }
    if (t >= tTurn) zr = lerp(Math.PI, 0, ease(k01(t, tTurn, tTurn + .75)));
    if (t >= A_('N9')) {                                       // combat : il avance sur ses coups
      zz = ZP + ease(k01(a, aI[1] - .4, aI[1] - .05)) * .45 + ease(k01(a, aI[2] - .6, aI[2] - .1)) * .3;
    }
    const zFin = ZP + .75;
    if (t >= A_('N10') + .5) { zr = Math.PI; zz = zFin - Math.max(0, Math.min(t, A_('M2') + .1) - (A_('N10') + .5)) * .85 - Math.max(0, Math.min(t, B_('Z7') + .2) - W_('Z7', 'ma')) * .85; }
    if (t >= A_('N10') && t < A_('N10') + .5) zr = lerp(0, Math.PI, ease(k01(t, A_('N10'), A_('N10') + .5)));
    if (maison) { zx = MX - .55; zz = .62; zr = Math.PI; }
    zPos = [zx, zz, zr]; zey.place(zx, zz, zr); zey.update(1, {}); A.jouerSeq(zey, lib, seqZ, a);
    const saut = a > aI[2] - .5 && a < aI[2] + .45 ? Math.sin(k01(a, aI[2] - .5, aI[2] + .45) * Math.PI) * .55 : 0;
    A.ancrer(zey, maison ? (() => 0) : F.solY, { leve: saut });
    if (maison) zey.root.position.y = 0.0;
    // ---------- émotions du corps (par-dessus les clips)
    const B = zey.bones;
    for (const s of SOUPIRS) { const k = bump(t, s - .1, s + 1.3); if (k > 0) { tourne(B.head, .32 * k, 0, 0); tourne(B.chest, .1 * k, 0, 0); tourne(B.armL, 0, 0, .12 * k); tourne(B.armR, 0, 0, -.12 * k); } }
    if (t > A_('Z1') && t < B_('Z1')) tourne(B.head, -.05, Math.sin((t - A_('Z1')) * 2.2) * .45, 0);           // il cherche « le tout droit »
    if (t > A_('M1b') && t < B_('Z2')) tourne(B.head, 0, .25, .1);                                               // il ne se retourne pas
    if (t > tTurn + .7 && t < A_('Z4')) tourne(B.head, -.35, 0, 0);                                               // il lève les yeux vers le monstre
    for (const c of [W_('Z5', 'toi') + .1, W_('Z5', 'toi') + .75]) { const k = bump(t, c, c + .45); if (k > 0) tourne(B.head, 0, 0, (c > W_('Z5', 'toi') + .5 ? -1 : 1) * .45 * k); }   // craque la nuque
    if (t > W_('Z8', 'c', 1) && t < B_('Z8')) tourne(B.head, -.05, -.25, 0);
    // ---------- Wendigo
    let wx = -.9, wz = -6.0, wr = 0;
    if (t >= A_('N4') && t < A_('N5')) { const k = k01(t, A_('N4'), A_('N5')); wx = lerp(-4.6, -2.2, k); wz = lerp(-6.8, -5.6, k); wr = Math.atan2(2.4, 1.2); }
    else if (t >= A_('N5') && t < A_('N7')) { wx = -2.2; wz = -5.6; wr = .6; }
    if (t >= A_('N7')) { const k = k01(t, A_('N7'), A_('M1b') - .2); wx = lerp(1.4, 0, k); wz = lerp(6.8, WP, k); wr = Math.PI + Math.atan2(1.4, 4.85) * (1 - k); }
    if (t >= A_('W2') && t < A_('N9')) wz = WP - bump(t, A_('W2'), A_('W2') + 1.2) * .3 + ease(k01(t, B_('W2') + .3, A_('N9'))) * .65;
    if (t >= A_('N9')) {
      wz = WP + .65 - ease(k01(a, A_('N9'), aI[0] - .5)) * .8;
      wz += ease(k01(a, aI[0], aI[0] + .4)) * .15 + ease(k01(a, aI[1], aI[1] + .5)) * .25 + ease(k01(a, aI[2] - .05, aI[2] + 1.0)) * 1.7;
    }
    if (maison) { wx = MX + 2.0; wz = .9; wr = Math.PI / 2; }
    wPos = [wx, wz, wr]; wen.place(wx, wz, wr); wen.update(1, {});
    let aw = a; if (t > A_('N8') && t < B_('N8')) aw = A_('N8') + (t - A_('N8')) * .05;                    // il bugue
    A.jouerSeq(wen, lib, seqW, aw); A.ancrer(wen, maison ? (() => 0) : F.solY);
    if (maison) wen.root.position.y = 0;
    const WB = wen.bones;
    if (t > A_('M1b') && t < A_('W1') - .1) tourne(WB.chest, .38, 0, 0), tourne(WB.head, .25, -.15, .15);    // il se penche sur l'épaule de Zeyro
    if (t > A_('N8') && t < B_('N8')) tourne(WB.head, 0, 0, .28 + Math.sin(t * 40) * .03 * (Math.floor(t * 6) % 2));
    if (t > A_('W3') - .3 && t < A_('N10')) tourne(WB.head, 0, Math.sin(t * 3.1) * .3, Math.sin(t * 2.3) * .2);   // sonné
    if (t > A_('M2') && t < B_('M2')) tourne(WB.head, -.2, 0, .1);
    if (maison && t > A_('W4') - .2 && t < A_('W4') + 1.5) tourne(WB.head, .15, -.5, 0);
    const lueur = t < A_('W3') || maison ? 1 : .35; yeuxW.forEach(s => { s.material.opacity = lueur * (t > A_('W1') && t < B_('W1') ? 1.6 : 1); s.scale.setScalar(t > A_('W1') && t < B_('W1') ? .08 : .05); });
  }
  // impacts (éclats au poing le plus proche du torse du Wendigo)
  const v = new THREE.Vector3(), w = new THREE.Vector3(), POINGS = [];
  I.forEach((ti, j) => { poser(ti); wen.bones.chest.getWorldPosition(w); let best = null; for (const h of ['handL', 'handR']) { zey.bones[h].getWorldPosition(v); if (!best || v.distanceTo(w) < best.distanceTo(w)) best = v.clone(); } F.impact(best, ti); POINGS.push(best); });

  // ---------------- expressions du visage de Zeyro (temps réels)
  const EX = [[0, 'blase'], [A_('N2'), 'blase'], [W_('N2', 'mauvaise'), 'narquois'], [B_('N2'), 'blase'], [A_('N3'), 'blase'], [W_('N3', 'pourquoi'), 'agace'], [A_('Z1'), 'agace'],
    [W_('Z1', 'putain') - .05, 'soupir'], [W_('Z1', 'il') + .1, 'agace'], [B_('Z1'), 'blase'], [A_('N6'), 'blase'], [A_('M1b'), 'blase'], [A_('Z2'), 'blase'], [W_('Z2', 'frere') - .1, 'agace'],
    [W_('Z2', "l'autre") - .1, 'narquois'], [A_('W1'), 'soupir'], [A_('W1') + 1.2, 'agace'], [A_('Z3'), 'agace'], [W_('Z3', 'gros'), 'degout'], [W_('Z3', 'il') - .05, 'agace'], [W_('Z3', 'pue'), 'degout'],
    [A_('Z4'), 'blase'], [W_('Z4', 'moi'), 'narquois'], [W_('Z4', 'et'), 'blase'], [A_('W2'), 'agace'], [A_('Z5'), 'enerve'], [W_('Z5', 'viens') + .3, 'agace'], [W_('Z5', 'tasty') - .2, 'narquois'], [B_('Z5'), 'enerve'],
    [I[0] - .35, 'cri'], [I[0] + .4, 'enerve'], [I[1] - .4, 'cri'], [I[1] + .4, 'enerve'], [I[2] - .7, 'cri'], [I[2] + .8, 'enerve'], [I[2] + 1.6, 'blase'],
    [A_('Z6'), 'blase'], [W_('Z6', 'sans') - .1, 'narquois'], [B_('Z6'), 'blase'], [A_('M2'), 'soupir'], [A_('M2') + 1.2, 'blase'], [A_('Z7'), 'agace'], [W_('Z7', 'ma'), 'blase'], [W_('Z7', 'chambre'), 'narquois'],
    [A_('N11'), 'mache'], [A_('Z8'), 'mache'], [W_('Z8', 'stagiaire') - .1, 'narquois'], [A_('W4'), 'content'], [A_('N12'), 'narquois']];
  const ZCLIPS = Object.keys(CL).filter(c => c[0] === 'Z');
  const parleZ = t => ZCLIPS.some(c => t >= A_(c) - .03 && t <= B_(c) + .05) ? cl(ENV(t) * 1.3) : 0;
  const regard = t => (t > A_('M1b') && t < B_('Z2')) ? [-.75, 0] : (t > tTurn + .7 && t < A_('Z4')) ? [0, -.9] : (t > A_('Z7') && t < B_('Z7')) ? [.7, .1] : [0, 0];

  const C = (p, l, f, t, tgt, o) => { Z.cam(W, p, l, f, t, o); P.aim(tgt || l, p); };
  const net = (cp, tg, ap = .006) => W.focus(Math.hypot(cp[0] - tg[0], cp[1] - tg[1], cp[2] - tg[2]), ap);
  const plan = (t, cp, tg, fov, o = {}, lum) => { C(cp, tg, fov, t, lum || tg, o); if (o.ap === 0) W.focus(0); else net(o.foc || cp, o.fp || tg, o.ap || .006); };
  const L3 = v => [v.x, v.y, v.z], add = (v, x, y, z) => [v.x + x, v.y + y, v.z + z];
  const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

  function render(t) {
    zey.bones.head.scale.setScalar(1);
    poser(t);
    const maison = t >= A_('N11'); lieu(maison ? 'maison' : 'foret');
    vis.draw(t, { seq: EX, parle: parleZ(t), look: regard(t) });
    const zh = zey.bones.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .17, 0));     // visage de Zeyro
    const wh = wen.bones.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .15, 0));     // crâne du Wendigo
    const wc = wen.bones.chest.getWorldPosition(new THREE.Vector3());
    const fz = new THREE.Vector3(0, 0, 1).applyQuaternion(zey.bones.chest.getWorldQuaternion(new THREE.Quaternion())); fz.y = 0; fz.normalize();
    const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(wen.bones.chest.getWorldQuaternion(new THREE.Quaternion())); fw.y = 0; fw.normalize();
    const fr = new THREE.Vector3(Math.sin(zPos[2]), 0, Math.cos(zPos[2])); const face = (d, cote, h = .02) => [zh.x + fr.x * d + fr.z * cote, zh.y + h, zh.z + fr.z * d - fr.x * cote];
    const faceW = (d, cote, h = 0) => [wh.x + fw.x * d + fw.z * cote, wh.y + h, wh.z + fw.z * d - fw.x * cote];
    F.follow(maison ? 0 : zPos[0], maison ? 0 : zPos[1]);
    // buée
    buees.forEach((s, i) => { s.material.opacity = 0; });
    if (!maison) for (const s0 of SOUPIRS) { const k = (t - s0) / 1.4; if (k < 0 || k > 1) continue; buees.forEach((s, i) => { const kk = k - i * .035; if (kk < 0) return; const p = zh.clone().add(new THREE.Vector3(0, -.11, 0)).addScaledVector(fz, .14 + kk * .45); p.y -= kk * .05; p.x += Math.sin(i * 2.1) * kk * .08; s.position.copy(p); s.scale.setScalar(.05 + kk * .22); s.material.opacity = .45 * (1 - kk) * Math.min(1, kk * 8); }); }
    // secousses / flash
    let shake = .003;
    for (const i of I) { const d = t - i; if (d > 0 && d < .4) shake = .04 * (1 - d / .4); }
    if (t > A_('W1') && t < B_('W1')) shake = .02; if (t > A_('W2') && t < A_('W2') + 1) shake = .015;
    const hh = { shake };
    // ======================= PLANS =======================
    const s = (a, b) => t >= a && t < b;
    if (t < A_('N1')) { const k = k01(t, 0, A_('N1')); plan(t, [lerp(.6, .3, k), 1.3, lerp(4.5, 3.4, k)], [-.8, 1.9, -6.0], 40, { ap: .002 }, [-.9, 1.5, -5.6]); }                                  // forêt, silhouette entre les sapins
    else if (t < W_('N1', 'repondent')) { const k = k01(t, A_('N1'), W_('N1', 'repondent')); plan(t, faceW(lerp(2.0, 1.25, k), .35, -.05), add(wh, 0, -.05, 0), 30, { ap: .008 }, L3(wh)); }      // crâne dans l'ombre, lente approche
    else if (t < A_('N2')) plan(t, [-.3, .25, -2.6], add(wh, 0, -.3, 0), 44, { ap: .002 }, L3(wh));                                                                                                // contre-plongée : silhouette sur le ciel orange
    else if (t < A_('TITRE')) plan(t, face(1.75, .5), add(zh, 0, -.1, 0), 28, { ap: .008 });                                                                                                       // Zeyro blasé (« la mauvaise daronne »)
    else if (t < A_('N3')) plan(t, [zh.x + 1.4, .35, zh.z - 2.2], [zh.x - .2, 1.2, zh.z + 1], 50, { ap: .002 }, L3(zh));                                                                          // TITRE : contre-plongée héroïque
    else if (t < W_('N3', 'pourquoi')) plan(t, [zh.x + 1.6, 4.2, zh.z + 2.6], [zh.x - .2, .3, zh.z - 1.4], 44, { ap: .002 }, L3(zh));                                                             // plongée : il marche dans la neige
    else if (t < A_('Z1')) plan(t, face(2.6, .3, -.25), add(zh, 0, -.45, 0), 34, { ap: .004 });                                                                                                   // de face : il marche, le GPS
    else if (t < W_('Z1', 'putain')) plan(t, face(1.8, -.5), add(zh, 0, -.1, 0), 28, { ap: .008 });                                                                                              // gros plan : « tout droit »
    else if (t < A_('N4')) plan(t, face(2.4, .7, -.35), add(zh, 0, -.25, 0), 32, { ap: .005 });                                                                                                   // soupir + buée
    else if (t < W_('N4', 'trois')) { const k = k01(t, A_('N4'), W_('N4', 'trois')); plan(t, [lerp(1.5, .5, k), 1.6, -.5], [-3, 1.6, -6.2], 46, { ap: .002 }, L3(wh)); }                          // il rôde entre les arbres
    else if (t < W_('N4', 'un')) plan(t, [-.4, .2, -2.9], add(wh, 0, -.2, 0), 58, { ap: .003 }, L3(wh));                                                               // « trois mètres » : contre-plongée
    else if (t < A_('N5')) { const k = k01(t, W_('N4', 'un'), A_('N5')); plan(t, faceW(1.5, lerp(1.1, .5, k), 0), L3(wh), 30, { ap: .008 }, L3(wh)); }                                            // crâne de cerf : profil
    else if (t < A_('N6')) { const k = k01(t, A_('N5'), A_('N6')); plan(t, faceW(lerp(1.7, 1.2, k), 0, -.05), L3(wh), 30, { ap: .009 }, L3(wh)); }                                                // « le Wendigo » : face
    else if (t < A_('N7')) plan(t, [zh.x + .6, 1.4, zh.z + 2.6], [zh.x - .3, 1.0, zh.z - 3], 40, { ap: .003 }, L3(zh));                                                                           // règle 1 : Zeyro de dos, la forêt
    else if (t < A_('M1b')) plan(t, [1.5, .5, -1.3], [.2, 1.4, 3.4], 46, { ap: .002 }, [0, 1.3, 2.5]);                                                                                             // règle 2 : la chose arrive dans son dos
    else if (t < A_('Z2')) plan(t, face(1.5, .28, -.02), add(zh, -.05, -.04, 0), 30, { ap: .01, fp: L3(zh) }, L3(zh));                                                                           // gros plan : la tête du monstre derrière son épaule
    else if (t < W_('Z2', 'elle', 1)) plan(t, face(1.65, -.35), add(zh, 0, -.02, 0), 30, { ap: .009, fp: L3(zh) });                                                                                // il parle sans se retourner
    else if (t < A_('W1')) plan(t, [zh.x + 2.6, 1.3, zh.z + .7], [zh.x, 1.5, zh.z + .7], 42, { ap: .003 }, L3(zh));                                                                               // profil : les deux
    else if (t < A_('Z3')) { const k = k01(t, A_('W1'), A_('Z3')); plan(t, faceW(lerp(1.8, 1.3, k), .2, -.35), add(wh, 0, -.15, 0), 40, Object.assign({ ap: .005 }, hh), L3(wh)); }              // SCREAMER
    else if (t < W_('Z3', 'il')) plan(t, [zh.x + 1.6, .95, zh.z + .4], [zh.x, 1.25, zh.z + .3], 36, { ap: .004 }, L3(zh));                                                                        // il se retourne lentement
    else if (t < W_('Z3', 'pue')) { const hb = zey.bones.head.getWorldPosition(new THREE.Vector3()); zey.bones.head.scale.setScalar(.001); zey.root.updateMatrixWorld(true);
      C([hb.x, hb.y + .2, hb.z + .05], add(wh, 0, -.25, 0), 70, t, L3(wh), {}); W.focus(0); }                                                                                                    // vue subjective : il le regarde de bas en haut
    else if (t < A_('Z4')) plan(t, face(1.2, -1.05, -.02), add(zh, 0, -.04, 0), 30, { ap: .009 });                                                                                                  // « il pue la mort »
    else if (t < A_('N8')) plan(t, face(1.25, -1.0), add(zh, 0, -.06, 0), 30, { ap: .009 });                                                                                                       // « T'as faim ? Moi aussi. »
    else if (t < A_('W2')) { const k = k01(t, A_('N8'), A_('W2')); plan(t, faceW(lerp(1.9, 1.4, k), -.3, -.1), add(wh, 0, -.05, 0), 30, { ap: .008 }, L3(wh)); }                                 // le Wendigo bugue
    else if (t < A_('Z5')) plan(t, [zh.x + .85, .45, zh.z - 1.3], add(wh, 0, -.4, 0), 48, Object.assign({ ap: .004, roll: -6 }, hh), L3(wh));                                                     // contre-plongée derrière Zeyro : il se jette
    else if (t < W_('Z5', 'j')) plan(t, face(1.25, 1.0), add(zh, 0, -.05, 0), 30, { ap: .01 });                                                                                                    // « Toi, me dévorer ? Viens. »
    else if (t < A_('N9')) plan(t, [zh.x - 1.1, .45, zh.z + 1.6], [zh.x, 1.0, zh.z], 44, { ap: .004 }, L3(zh));                                                                                  // « tasty crousty » : contre-plongée en garde
    else if (t < I[0] - .45) plan(t, [3.4, 1.2, 1.3], [0, 1.25, 1.4], 44, Object.assign({ ap: .003 }, hh), [0, 1.2, 1.2]);                                                                        // « trois coups » : profil, il charge
    else if (t < I[1] - .45) plan(t, [-3.3, 1.1, 1.5], [0, 1.25, 1.3], 42, Object.assign({ ap: .004 }, hh), [0, 1.2, 1.0]);                                                                       // coup 1 : jab
    else if (t < I[2] - .9) plan(t, [1.7, .7, zh.z + 2.4], add(zh, 0, -.25, 0), 42, Object.assign({ ap: .004 }, hh), L3(zh));                                                                    // coup 2 : direct, vu de derrière le monstre
    else if (t < I[2] - .35) plan(t, face(1.2, 1.0), add(zh, 0, -.05, 0), 32, Object.assign({ ap: .01 }, hh));                                                                                    // il arme le crochet : visage
    else if (t < I[2] + .45) { const hb = zey.bones.head.getWorldPosition(new THREE.Vector3()); zey.bones.head.scale.setScalar(.001); zey.root.updateMatrixWorld(true);
      C([hb.x, hb.y + .2, hb.z + .05], [wc.x * .5 + wh.x * .5, (wc.y + wh.y) / 2 - .5, wc.z], 100, t, L3(wh), hh); W.focus(0); }                                                               // coup 3 : vue subjective, le poing
    else if (t < A_('W3')) plan(t, [2.7, .5, 1.0], [0, 1.4, 3.0], 52, Object.assign({ ap: .003 }, hh), [0, 1.1, 2.5]);                                                                            // contre-plongée : il vole et tombe
    else if (t < A_('Z6')) plan(t, [wc.x + .9, 2.9, wc.z + .4], [wc.x, .2, wc.z], 40, { ap: .004 }, L3(wc));                                                                                       // au tapis, sonné
    else if (t < A_('N10')) plan(t, face(1.7, .45), add(zh, 0, -.07, 0), 28, { ap: .009 });                                                                                                       // « Ça, c'était le dîner »
    else if (t < A_('M2')) { const k = k01(t, A_('N10'), A_('M2')); plan(t, [wc.x + 1.3, .45, wc.z + 1.9 + k * .3], [zh.x * .5, 1.1, zh.z - 1.5], 40, { ap: .002 }, L3(wc)); }                    // coucher de soleil : il repart, l'autre à genoux
    else if (t < A_('Z7')) plan(t, faceW(1.3, .3, -.08), add(wh, 0, -.06, 0), 32, { ap: .008 }, L3(wh));                                                                                            // il imite la voix de la mère
    else if (t < W_('Z7', 'ma')) plan(t, face(1.6, -.4), add(zh, 0, -.06, 0), 28, { ap: .01 });                                                                                                   // « Bien essayé, sale bâtard » (sans se retourner)
    else if (t < A_('N11')) { const k = k01(t, W_('Z7', 'ma'), A_('N11')); plan(t, face(lerp(3.0, 2.4, k), .3, -.25), add(zh, 0, -.4, 0), 34, { ap: .004 }); }                                   // il repart, de face
    else if (t < A_('Z8')) plan(t, [MX - 2.4, 1.6, 2.7], [MX + 1.0, 1.3, .4], 54, { ap: .002 }, [MX, 1.1, .6]);                                                                                  // MAISON : plan large
    else if (t < A_('W4')) plan(t, face(1.45, -.3, -.03), add(zh, 0, -.06, 0), 30, { ap: .009 });                                                                                                 // « c'est mon stagiaire »
    else if (t < A_('N12')) plan(t, [MX + .6, 1.6, 2.0], add(wh, 0, -.25, 0), 38, { ap: .004 }, L3(wh));                                                                                           // « …Oui chef. »
    else { const k = k01(t, A_('N12'), DUR); plan(t, [MX - 2.4 - k * .3, 1.6, 2.7 + k * .2], [MX + 1.0, 1.3, .4], 54, { ap: .002 }, [MX, 1.1, .6]); }
    W.camera.near = .3; W.camera.updateProjectionMatrix();
    W.render(t);
  }

  // ======================= HUD =======================
  const CLE = /^(wendigo|faim|gps|putain|batard|daronne|trois|tasty|crousty|devorer|mort|chef|stagiaire|deux|cents|mere|cerf|regle|maison|diner|sauce|chat|stagiaire|carte|genoux|jamais|zeyro)/;
  for (const w of TL.words) { const n = w.w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, ''); if (CLE.test(n)) w.color = 'R'; }
  const chunks = buildChunksComedy(TL.words, 26);
  const MS = 'font-family="MS" font-weight="900"';
  const carteRegle = (lt, n, titre, sous) => { const a = E.back(prog(lt, 0, .3)), y = 150 - (1 - a) * 400;
    return `<g transform="translate(0,${y})" opacity="${cl(lt * 4)}"><rect x="70" y="0" width="940" height="270" rx="30" fill="#0b0707" opacity=".86" stroke="#e01a1a" stroke-width="7"/>
      <text x="120" y="66" ${MS} font-size="42" letter-spacing="6" fill="#ff3a3a">RÈGLE N°${n}</text>
      <text x="120" y="150" ${MS} font-size="60" fill="#fff">${titre}</text><text x="120" y="222" ${MS} font-size="42" fill="#ff8a8a">${sous}</text></g>`; };
  const scoreBar = (z, l, o = {}) => `<g transform="translate(540,${o.y ?? 150}) scale(${o.s ?? 1})" opacity="${o.op ?? 1}">
    <path d="M-500,-62 L-40,-62 L-80,62 L-500,62Z" fill="#ff8a1a" stroke="#fff" stroke-opacity=".6" stroke-width="4"/><path d="M40,-62 L500,-62 L500,62 L80,62Z" fill="#c41414" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>
    <text x="-470" y="20" ${MS} font-size="52" fill="#fff">ZEYRO</text><text x="470" y="20" text-anchor="end" ${MS} font-size="46" fill="#fff">LÉGENDES</text>
    <g transform="translate(-150,38) scale(${o.slamZ ?? 1})"><text text-anchor="middle" ${MS} font-size="112" fill="#fff" stroke="#000" stroke-width="8" paint-order="stroke">${z}</text></g>
    <text x="150" y="38" text-anchor="middle" ${MS} font-size="112" fill="#fff" stroke="#000" stroke-width="8" paint-order="stroke">${l}</text>
    <g transform="rotate(45)"><rect x="-46" y="-46" width="92" height="92" fill="#0a0a0e" stroke="#fff" stroke-width="5"/></g><text x="0" y="17" text-anchor="middle" ${MS} font-style="italic" font-size="50" fill="#fff">VS</text></g>`;
  const ecranVS = lt => { const a = E.out(prog(lt, 0, .3)), off = (1 - a) * 1200, sh = (1 - prog(lt, .25, .6)) * 14, jx = Math.sin(lt * 90) * sh;
    return `<g transform="translate(${jx},0)"><g transform="translate(${-off},0)"><path d="M0,0 H1080 V790 L0,1130Z" fill="#ff7a12" opacity=".62"/>
      <text x="60" y="330" ${MS} font-size="150" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" transform="rotate(-6 60 330)">ZEYRO</text>
      <text x="70" y="400" ${MS} font-size="40" fill="#ffe6c0" letter-spacing="8" transform="rotate(-6 60 330)">LE BLASÉ · 2 VICTOIRES</text></g>
      <g transform="translate(${off},0)"><path d="M0,1130 L1080,790 V1920 H0Z" fill="#b30d0d" opacity=".62"/>
      <text x="1020" y="1700" text-anchor="end" ${MS} font-size="120" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" transform="rotate(-6 1020 1700)">LE WENDIGO</text>
      <text x="1020" y="1600" text-anchor="end" ${MS} font-size="38" fill="#ffc0c0" letter-spacing="8" transform="rotate(-6 1020 1700)">FORÊTS DU CANADA · 3 m</text></g>
      <path d="M-20,1136 L1100,784" stroke="#fff" stroke-width="10" opacity="${a}"/>
      <g transform="translate(540,960) scale(${E.back(prog(lt, .15, .4))})"><circle r="110" fill="#fff"/><circle r="96" fill="#0a0a0e"/><text y="36" text-anchor="middle" ${MS} font-style="italic" font-size="110" fill="#fff">VS</text></g>
      <g transform="translate(540,1180)" opacity="${prog(lt, .4, .6)}"><rect x="-230" y="-50" width="460" height="86" rx="10" fill="#fff"/><text y="14" text-anchor="middle" ${MS} font-size="46" fill="#000">ÉPISODE 5 · 2 – 2</text></g>
      <text x="540" y="120" text-anchor="middle" ${MS} font-size="44" fill="#fff" letter-spacing="4">ZEYRO <tspan font-style="italic" fill="#ffd27a">vs</tspan> LES LÉGENDES</text></g>`; };
  const gps = lt => { const a = E.back(prog(lt, 0, .3)), f = 1 - prog(lt, 1.6, 1.9);
    return `<g transform="translate(820,${1000 + (1 - a) * 300}) rotate(6) scale(${.6 + .4 * a})" opacity="${f}"><rect x="-190" y="-330" width="380" height="660" rx="44" fill="#0c0c10" stroke="#3a3a44" stroke-width="8"/>
      <rect x="-170" y="-300" width="340" height="600" rx="24" fill="#e9eef3"/><path d="M-170,140 C-60,120 -20,40 0,-60 L0,-300" stroke="#9fb2c4" stroke-width="40" fill="none"/><path d="M0,140 L0,-300" stroke="#2f7cf6" stroke-width="22" stroke-dasharray="1 0"/>
      <circle cx="0" cy="150" r="22" fill="#2f7cf6" stroke="#fff" stroke-width="7"/><rect x="-170" y="-300" width="340" height="120" rx="24" fill="#1d6b45"/>
      <text x="-140" y="-232" ${MS} font-size="52" fill="#fff">↑ 0 m</text><text x="-140" y="-196" ${MS} font-size="26" fill="#d8ffe8">Continuez tout droit</text>
      <rect x="-150" y="210" width="300" height="70" rx="14" fill="#fff" stroke="#ccd" stroke-width="2"/><text x="0" y="256" text-anchor="middle" ${MS} font-size="28" fill="#e02b2b">Itinéraire introuvable</text></g>`; };
  const titreNom = lt => { const a = E.back(prog(lt, 0, .25)), g = Math.floor(lt * 20) % 7 === 0 ? 8 : 0;
    return `<g transform="translate(540,380) scale(${.6 + .4 * a})" opacity="${prog(lt, 0, .15)}"><text x="${g}" y="0" text-anchor="middle" font-family="AN" font-size="210" fill="#ff1e1e" opacity=".55">WENDIGO</text>
      <text y="0" text-anchor="middle" font-family="AN" font-size="200" fill="#fff" stroke="#3a0000" stroke-width="10" paint-order="stroke" letter-spacing="6">WENDIGO</text>
      <text y="70" text-anchor="middle" ${MS} font-size="36" fill="#ffb0a0" letter-spacing="10">ESPRIT DE LA FAIM · ALGONQUIN</text></g>`; };
  const bouton = (t, k) => { const p = 1 + .05 * Math.sin(t * 9);
    return `<g transform="translate(540,1180) scale(${E.back(k) * p})"><rect x="-430" y="-80" width="860" height="160" rx="80" fill="#fe2c55"/>
      <text x="0" y="-6" text-anchor="middle" ${MS} font-size="50" fill="#fff">COMMENTE LA</text><text x="0" y="50" text-anchor="middle" ${MS} font-size="50" fill="#fff">PROCHAINE LÉGENDE</text></g>`; };
  function hud(t) {
    let g = '';
    const fond = t < .5 ? 1 - t / .5 : 0; if (fond > 0) g += `<rect width="1080" height="1920" fill="#000" opacity="${fond}"/>`;
    for (const i of I) { const d = t - i; if (d > 0 && d < .08) g += `<rect width="1080" height="1920" fill="#fff" opacity=".35"/>`; }
    if (t > A_('W1') && t < A_('W1') + .12) g += `<rect width="1080" height="1920" fill="#ff1010" opacity=".35"/>`;
    if (t >= A_('TITRE') && t < A_('N3')) g += ecranVS(t - A_('TITRE'));
    if (t >= W_('N3', 'gps') - .1 && t < A_('Z1') + 1.2) g += gps(t - W_('N3', 'gps') + .1);
    if (t >= A_('N5') && t < A_('N6')) g += titreNom(t - A_('N5'));
    if (t >= A_('N6') && t < A_('M1b')) g += t < A_('N7') ? carteRegle(t - A_('N6'), 1, 'Si la forêt dit ton nom…', 'tu réponds pas.') : carteRegle(t - A_('N7'), 2, "S'il imite quelqu'un…", 'tu te retournes pas.');
    if (t >= A_('N8') && t < A_('W2')) g += mangaSfx(t, t - A_('N8'), 'ゴゴゴ', { x: 930, y: 420, rot: 8 });
    if (t >= A_('N9') && t < A_('W3')) { const hpR = 1 - (t > I[0] ? .3 : 0) - (t > I[1] ? .3 : 0) - (t > I[2] ? .4 : 0);
      g += hudFight(t - A_('N9'), { left: 'Zeyro', right: 'Wendigo', hpL: 1, hpR: Math.max(0, hpR), timer: 3 });
      ['1', '2', '3'].forEach((n, j) => { if (t > I[j]) g += hudImpact(t - I[j], n, { y: 640, x: 300 + j * 240, size: 200, dur: j < 2 ? .9 : 1.1, rot: j % 2 ? 8 : -8 }); });
      if (t > I[2] + .9) g += hudAnnounce(t - I[2] - .9, 'K.O.', { y: 900, size: 240, dur: 1.6 }); }
    if (t >= A_('N11') - .1 && t < A_('M3')) { const a = prog(t, A_('N11') - .1, A_('N11') + .15) * (1 - prog(t, A_('M3') - .2, A_('M3')));
      g += `<rect width="1080" height="1920" fill="#000" opacity="${a}"/><text x="540" y="980" text-anchor="middle" font-family="SE" font-size="96" fill="#fff" opacity="${a}">3 JOURS PLUS TARD</text>`; }
    if (t >= A_('N12')) { const sl = W_('N12', 'trois'), k = prog(t, sl, sl + .18); g += scoreBar(t < sl ? 2 : 3, 2, { y: 260, slamZ: t < sl ? 1 : 1 + 1.4 * (1 - k) }); }
    if (t >= A_('N13')) g += bouton(t, prog(t, A_('N13'), A_('N13') + .35));
    const titre = t >= A_('TITRE') && t < A_('N3'), carte = t >= A_('N11') - .1 && t < A_('M3');
    if (!titre && !carte) g += subtitlesComedy(t, chunks, 'bottom');
    return g;
  }
  return { duration: DUR, render, hud };
}
