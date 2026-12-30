// ZEYRO vs LES LÉGENDES — Ép. 5 : LE WENDIGO (v2, ≈ 86 s, 1080×1920, 30 i/s)
// Forêt canadienne au coucher du soleil, Zeyro au visage animé. v2 : marche calée sur la foulée réelle (pieds qui ne glissent plus),
// démarche du Wendigo saccadée « stop-motion » (avance par à-coups, tête qui tique), combat chorégraphié (esquive, crochet au corps,
// esquive en arrière, direct, uppercut sauté au ralenti, vol plané), ~50 plans courts qui bougent, ombres de contact.
import * as Z from '/engine3d/zk3d.js';
import * as A from '/engine3d/anim.js';
import * as F2 from '/engine3d/zk3d_foret.js';
import * as PR from '/engine3d/zk3d_props.js';
import * as N from '/engine3d/zk3d_neige.js';
import * as J from '/engine3d/zk3d_prise.js';
import * as V from '/engine3d/zk3d_visage.js';
import { ZEYRO3 } from '/histoires/_meshy-zey3/scene3d.js';
import { WENDIGO_CARTOON } from '/histoires/_meshy-wendigo/cartoon.js';
const THREE = Z.THREE, cl = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k;
const k01 = (t, a, b) => cl((t - a) / (b - a)), bump = (t, a, b) => Math.sin(k01(t, a, b) * Math.PI);
const ST = '/histoires/zeyro-05-wendigo';
// démarche « à-coups » : le temps de marche avance vite puis marque une pause à chaque pas (pieds toujours calés : position et anim suivent le même temps)
const acoups = (u, h, part = .56) => { const n = Math.floor(u / h), f = u / h - n; return (n + (f < part ? .5 - .5 * Math.cos(Math.PI * f / part) : 1)) * h; };

export async function build({ canvas, timeline: TL }) {
  // combat joué VF fois plus vite : toute la scène raisonne en temps « long », T2V convertit le temps réel de la vidéo
  const VF = 1.25, FR0 = TL.clips.FIGHT[0], FR1 = TL.clips.FIGHT[1], DEC = (FR1 - FR0) * (VF - 1), DREEL = TL.duration;
  const MINI = +new URLSearchParams(location.search).get('mini') || 0;
  const T2V = t => t < FR0 ? t : t < FR1 ? FR0 + (t - FR0) * VF : t + DEC, V2T = t => t < FR0 ? t : t < FR1 + DEC ? FR0 + (t - FR0) / VF : t - DEC;
  TL = JSON.parse(JSON.stringify(TL)); for (const c in TL.clips) TL.clips[c] = c === 'FIGHT' ? [FR0, FR1 + DEC] : TL.clips[c].map(x => x > FR0 ? x + DEC : x);
  for (const w of TL.words) if (w.t0 > FR0) { w.t0 += DEC; w.t1 += DEC; } TL.duration += DEC;
  const CL = TL.clips, A_ = c => CL[c][0], B_ = c => CL[c][1], DUR = TL.duration;
  const env = await (await fetch(ST + '/build/env.json')).json(), ENV = t => env[Math.round(V2T(t) * 30)] || 0;
  const W_ = (c, s, n = 0) => { const L = TL.words.filter(w => w.clip === c && w.w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z']/g, '').startsWith(s)); return L.length ? L[Math.min(n, L.length - 1)].t0 : A_(c); };

  const W = Z.makeWorld({ canvas, bloom: .03 }); W.bloom.enabled = false;
  // ---------------- décors : forêt (coucher de soleil) + maison (loin, dans un groupe)
  const avant = new Set(W.scene.children);
  const F = F2.foret2(W, { crepuscule: true }); await PR.habiller(W, F, { vide: [[0, 2, 3.4], [-3.5, -5.8, 1.6], [.5, 6.5, 1.4], [-1.2, -4.4, 2.0], [-2.6, -7.2, .6], [.3, 4.6, 2.6]], extra: [
    [-3.9, 5.2, .5], [4.1, 6.0, .45], [-4.4, 1.0, .5], [4.6, .4, .45], [-4.8, -3.2, .5], [5.0, -2.6, .45], [-2.4, -7.6, .5], [2.8, -6.6, .45], [-6.2, -5.0, .55], [1.0, -9.5, .5] ] });
  const foret = W.scene.children.filter(c => !avant.has(c)), fondForet = W.scene.background, brumeForet = W.scene.fog;
  const MX = 500, gM = new THREE.Group(); gM.position.set(MX, 0, 0); W.scene.add(gM);
  const M = N.maison(W, { groupe: gM }); const fondMaison = W.scene.background, brumeMaison = W.scene.fog;
  const lieu = l => { const f = l === 'foret'; foret.forEach(c => c.visible = f); gM.visible = !f; W.scene.background = f ? fondForet : fondMaison; W.scene.fog = f ? brumeForet : brumeMaison; };
  lieu('foret');

  const P = Z.persoLights(W, { key: '#ffc49a', keyI: .45, fill: '#ffb08a', fillI: .5, rimI: 2.6, rim2I: 1.4 });
  const zey = await Z.zeyroGLB(W, '/modeles/zeyro_v3b.glb', ZEYRO3);
  const vis = V.visage(zey, undefined, { large: true, sansBoucle: [.102, .142, .158, .2] });
  const wen = await Z.zeyroGLB(W, '/modeles/wendigo_cartoon.glb', Object.assign({}, WENDIGO_CARTOON, { hauteur: 2.5 }));
  const lib = await A.chargerAnims(['/modeles/anim/UAL1_Standard.glb', '/modeles/anim/UAL2_Standard.glb']);
  // matières mates façon dessin animé (moins « plastique »)
  for (const p of [zey, wen]) p.root.traverse(o => { if (o.isMesh && o.material && 'roughness' in o.material) { o.material.metalness = 0; o.material.roughness = Math.max(o.material.roughness, .78); o.castShadow = true; } });
  // ombres de contact (taches douces sous les pieds)
  const tache = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(20,8,30,.75)'); r.addColorStop(.55, 'rgba(20,8,30,.35)'); r.addColorStop(1, 'rgba(20,8,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const blob = s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: tache, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; W.scene.add(m); return m; };
  const blobZ = blob(.75), blobW = blob(1.35), vB = new THREE.Vector3();
  const poseBlob = (b, perso, s0, solY) => { perso.bones.hips.getWorldPosition(vB); const g = solY(vB.x, vB.z), h = Math.max(0, vB.y - g); b.position.set(vB.x, g + .012, vB.z); b.scale.setScalar(1 + h * .25); b.material.opacity = cl(1.25 - h * .5); };
  // yeux rouges du Wendigo
  const oeilT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(.25, 'rgba(255,60,30,.9)'); r.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const yeuxW = [-1, 1].map(s => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: oeilT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sp.position.set(s * .021, .079, .046); sp.scale.setScalar(.034); wen.bones.head.add(sp); return sp; });
  // buée (soupirs de Zeyro, souffle du Wendigo)
  const bueeT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const buees = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bueeT, transparent: true, depthWrite: false, opacity: 0, color: '#fff4ee' })); W.scene.add(s); return s; });
  const SOUPIRS = [W_('Z1', 'putain') + .05, A_('W1') + .2, A_('M2') + .25, W_('Z5', 'viens') - .25];

  // ---------------- combat : temps et ralentis
  const FT = A_('FIGHT'), FE = B_('FIGHT');
  const I = [FT + .85, FT + 2.25, FT + 3.4];                                   // impacts (temps réel, avant ralenti)
  const RAL = [[I[0], .18, .55], [I[1], .2, .6], [I[2], .7, .78]];               // [instant, durée ralentie, intensité]
  const ralenti = t => { if (t > FE) return RAL.reduce((s, [i, d, k]) => s + d * k, 0) * 0; let s = 0; for (const [i, d, k] of RAL) s += Math.min(Math.max(t - i, 0), d) * k; return s; };
  const aT = t => t - ralenti(t), aI = I.map(i => i - ralenti(i)), FTa = FT;
  // juji-gatame (clé de bras au sol) après la chute : Zeyro lui saute dessus
  const tJ = FT + 5.75, tCr = tJ + J.T_CRAC, tRun = FT + 5.0; let JO = null, JU = null, JL = null;
  const tI = I.map((i, j) => i + RAL[j][1] * RAL[j][2] * 0);                    // l'impact a lieu à l'entrée du ralenti

  // ---------------- marche (vitesses mesurées sur les clips : Walk 0,438 m/s, Crouch_Fwd 0,313 m/s, Walk(Wendigo) 0,703 m/s)
  const RZ = 1.5, VZ = .438 * RZ;                                               // Zeyro : marche nonchalante
  const tW0 = A_('N3'), tW1 = B_('Z1') + .1, ZP = .6, Z0 = ZP + VZ * (tW1 - tW0);
  const tR0 = A_('N10') + .7, tR1 = A_('M2') + .1, tR2 = W_('Z7', 'ma'), tR3 = A_('N11');   // il repart (2 tronçons)
   const ZRJ = .35, tTurn = A_('Z3') - .15;
  // Wendigo : rôde accroupi (N4), approche dans le dos (N7)
  const RWc = 1.75, VWc = .703 * RWc, hWc = .667 / RWc;                          // rôde : Walk lent, à-coups
  const RWw = 2.2, VWw = .703 * RWw, hWw = .667 / RWw;
  const tA0 = A_('N7') - .01, WP = 1.75, WA0 = WP + VWw * acoups(A_('M1b') - .25 - tA0, hWw) * 1.0;
  // rôde : à chaque coupe il repart d'un peu plus loin (il va vite, sinon il sortirait du décor)
  const rode = (t, t0, x0, coupes) => { const c = coupes.filter(x => x <= t).pop() ?? t0, u = acoups(Math.max(0, t - t0), hWc); return [x0 + VWc * (u - acoups(Math.max(0, c - t0), hWc)), u * RWc]; };
  const CI = [A_('M1'), A_('N1'), W_('N1', 'tous'), W_('N1', 'voix')], C4 = [A_('N4'), W_('N4', 'trois')];

  // séquences de clips (temps d'animation a = aT(t))
  const seqZ = [[0, 'Idle_Loop'], [tW0, 'Walk_Loop'], [tW1, 'Idle_Loop'], [A_('N6'), 'Idle_Loop'], [A_('M1b') - .3, 'Idle_FoldArms_Loop', 0, { v: 1.6 }], [tTurn, 'Idle_Loop'],
    [A_('Z3') + .9, 'Idle_Talking_Loop', 0, { v: 1.6 }], [B_('Z4'), 'Idle_Loop'], [W_('Z5', 'viens') + .2, 'Idle_Shield_Loop'],
    [FTa + .2, 'Crouch_Idle_Loop'], [FTa + .6, 'Punch_Jab', .05], [FTa + 1.25, 'Idle_Shield_Loop'], [FTa + 1.95, 'Punch_Cross', .08],
    [FTa + 2.6, 'Jump_Start', 0], [aI[2] - .42, 'Melee_Hook', .05], [aI[2] + .6, 'Jump_Land', .1], [aI[2] + 1.2, 'Idle_Loop'], [aT(tRun), 'Sprint_Loop'], [aT(tJ) - .34, 'Jump_Start', .1], [aT(tJ) + .5, 'Idle_Loop'], [A_('W3') + .4, 'Idle_No_Loop'], [A_('Z6'), 'Idle_Talking_Loop', 0, { v: 1.6 }], [B_('Z6'), 'Idle_Loop'],
    [tR0, 'Walk_Loop'], [tR1, 'Idle_Loop'], [tR2, 'Walk_Loop'], [tR3 - .01, 'Idle_Loop'],
    [A_('N11'), 'Sitting_Idle_Loop', 0, { v: 1.6 }], [A_('M3') + .2, 'Consume', 0, { v: 1.6 }], [A_('M3') + 1.5, 'Sitting_Talking_Loop', 0, { v: 1.6 }], [A_('W4'), 'Sitting_Idle_Loop', 0, { v: 1.6 }]];
  const seqW = [[0, 'Walk_Loop'], [A_('N2'), 'Zombie_Idle_Loop', 0, { v: 1.9 }], [A_('N4'), 'Walk_Loop'], [A_('N5'), 'Zombie_Idle_Loop', 0, { v: 1.9 }], [tA0, 'Walk_Loop'], [A_('M1b') - .25, 'Zombie_Idle_Loop', 0, { v: 1.9 }],
    [A_('W1') - .1, 'Zombie_Scratch', .1, { v: 1.7 }], [A_('W1') + 1.2, 'Zombie_Idle_Loop', 0, { v: 1.9 }], [A_('W2') - .1, 'Zombie_Scratch', 0, { v: 1.7 }], [A_('W2') + 1.2, 'Zombie_Idle_Loop', 0, { v: 1.9 }],
    [FTa - .05, 'Sword_Dash', .1], [aI[0] - .06, 'Hit_Chest', 0], [FTa + 1.25, 'Sword_Regular_A', .1], [aI[1] - .05, 'Hit_Head', 0], [aI[1] + .55, 'Idle_Shield_Break', .2],
    [aI[2] - .03, 'Hit_Knockback', 0],
    [A_('N10') - .3, 'LayToIdle', 0],
    [A_('N11'), 'Interact', 0, { boucle: true, v: 1.7 }], [A_('W4') - .15, 'Yes', 0], [A_('W4') + 1.3, 'Interact', 0, { boucle: true, v: 1.7 }]];

  // écart mini entre les deux corps pendant l'échange de coups (calculé sur la peau : Q=calc=1, gardé dans ecart.json)
  let ECART = await fetch(ST + '/ecart.json').then(r => r.ok ? r.json() : null).catch(() => null), force0 = null;
  const ecart = t => { if (force0 !== null) return force0; if (!ECART) return 0; const x = (t - FT - ECART.t0) / ECART.pas, i = Math.floor(x), v = ECART.v; return x <= 0 ? v[0] : i >= v.length - 1 ? v[v.length - 1] : lerp(v[i], v[i + 1], x - i); };
  let zPos = [0, 0, 0], wPos = [0, 0, 0], walkZ = 0;
  const q = new THREE.Quaternion(), eu = new THREE.Euler();
  const tourne = (b, x, y = 0, z = 0) => { b.quaternion.multiply(q.setFromEuler(eu.set(x, y, z))); };
  const solM = () => 0;
  // tête qui « tique » : petits coups secs à intervalles irréguliers
  const tic = t => { const n = Math.floor(t / .42), f = t / .42 - n, r = Math.sin(n * 12.9898) * 43758.5453 % 1, prev = Math.sin((n - 1) * 12.9898) * 43758.5453 % 1, k = cl(f / .16); return lerp(prev, r, k); };

  // ---------------- expressions du visage de Zeyro : une toutes les ~0,5 s quand il parle ; COUP = coup de tête [avant, côté] de chacune
  const COUP = { agace: [.22, .06], enerve: [.3, .05], cri: [-.3, .04], narquois: [-.14, .2], degout: [-.24, .14], soupir: [-.2, .04], blase: [.08, .08], content: [-.1, .1], neutre: [-.1, .04] };
  const EX = [[0, 'blase'], [W_('N2', 'elle'), 'agace'], [W_('N2', 'mauvaise'), 'narquois'], [W_('N2', 'daronne'), 'degout'], [B_('N2'), 'blase'], [W_('N3', 'pourquoi'), 'agace'], [W_('N3', 'gps') - .1, 'degout'],
    [A_('Z1'), 'agace'], [W_('Z1', 'dit'), 'neutre'], [W_('Z1', 'droit'), 'degout'], [W_('Z1', 'putain') - .05, 'soupir'], [W_('Z1', 'il') - .05, 'agace'], [W_('Z1', 'tout', 1), 'enerve'], [W_('Z1', 'la') - .02, 'degout'], [B_('Z1') + .1, 'blase'],
    [A_('M1b'), 'neutre'], [A_('M1b') + .45, 'blase'], [W_('M1b', 'cheri'), 'degout'], [A_('Z2'), 'blase'], [W_('Z2', 'elle') - .05, 'agace'], [W_('Z2', 'jamais') - .05, 'enerve'], [W_('Z2', 'cheri'), 'degout'], [W_('Z2', 'frere') - .05, 'agace'],
    [W_('Z2', 'elle', 1), 'blase'], [W_('Z2', "l'autre") - .1, 'narquois'], [A_('W1'), 'neutre'], [A_('W1') + .2, 'soupir'], [A_('W1') + .75, 'agace'], [A_('W1') + 1.3, 'degout'],
    [A_('Z3'), 'enerve'], [W_('Z3', 'gros'), 'degout'], [W_('Z3', 'batard'), 'cri'], [W_('Z3', 'il') - .05, 'agace'], [W_('Z3', 'trois'), 'neutre'], [W_('Z3', 'et'), 'agace'], [W_('Z3', 'pue') - .05, 'degout'], [W_('Z3', 'mort'), 'enerve'],
    [A_('Z4'), 'blase'], [W_('Z4', 'faim'), 'neutre'], [W_('Z4', 'moi') - .05, 'narquois'], [W_('Z4', 'et') - .05, 'agace'], [B_('Z4'), 'blase'], [A_('W2'), 'agace'], [A_('W2') + .7, 'degout'],
    [A_('Z5'), 'enerve'], [W_('Z5', 'me'), 'narquois'], [W_('Z5', 'devorer') + .2, 'agace'], [W_('Z5', 'viens') - .05, 'cri'], [W_('Z5', 'j') - .02, 'enerve'], [W_('Z5', 'graille'), 'cri'], [W_('Z5', 'tasty') - .1, 'narquois'], [B_('Z5'), 'enerve'],
    [FT + .1, 'agace'], [I[0] - .3, 'cri'], [I[0] + .35, 'narquois'], [FT + 1.45, 'enerve'], [I[1] - .35, 'cri'], [I[1] + .4, 'enerve'], [I[1] + .75, 'narquois'], [I[2] - .55, 'cri'], [I[2] + 1.0, 'enerve'], [tJ + .3, 'cri'], [tJ + .95, 'enerve'], [tCr - .1, 'cri'], [tCr + .35, 'blase'], [tCr + .85, 'narquois'],
    [A_('Z6'), 'blase'], [W_('Z6', 'c'), 'agace'], [W_('Z6', 'diner') - .05, 'narquois'], [W_('Z6', 'sans') - .1, 'degout'], [W_('Z6', 'sauce'), 'narquois'], [B_('Z6') + .1, 'blase'], [A_('M2'), 'agace'], [A_('M2') + .3, 'soupir'], [A_('M2') + .9, 'blase'],
    [A_('Z7'), 'agace'], [W_('Z7', 'essaye'), 'narquois'], [W_('Z7', 'sale'), 'enerve'], [W_('Z7', 'ma'), 'blase'], [W_('Z7', 'elle'), 'agace'], [W_('Z7', 'rentre'), 'enerve'], [W_('Z7', 'donne'), 'degout'], [W_('Z7', 'chambre'), 'agace'], [W_('Z7', 'chat') - .05, 'narquois'],
    [A_('N11'), 'mache'], [A_('Z8'), 'agace'], [W_('Z8', 'pote'), 'degout'], [W_('Z8', 'c', 1), 'blase'], [W_('Z8', 'stagiaire') - .1, 'narquois'], [A_('W4'), 'content'], [A_('N12'), 'narquois']].sort((a, b) => a[0] - b[0]);

  function poser(t) {
    for (const p of [zey, wen]) p.root.rotation.set(0, 0, 0);
    if (JO && t >= tJ && t < FE) { J.juji(zey, wen, t - tJ, { O: JO, U: JU }); zPos = [zey.root.position.x, zey.root.position.z, 0]; wPos = [wen.root.position.x, wen.root.position.z, 0]; yeuxW.forEach(s => { s.material.opacity = t > tCr ? .4 : 1; s.scale.setScalar(.034); }); poseBlob(blobZ, zey, .9, F.solY); poseBlob(blobW, wen, 1.7, F.solY); return; }
    const a = aT(t), maison = t >= A_('N11'), sol = maison ? solM : F.solY;
    // ================= ZEYRO
    let zx = 0, zz = ZP, zr = Math.PI, leve = 0, aZ = a;
    if (t < tW0) zz = Z0;
    else if (t < tW1) { zz = Z0 - VZ * (t - tW0); aZ = (t - tW0) * RZ + tW0; }
    if (t >= tTurn) zr = lerp(Math.PI, 0, ease(k01(t, tTurn, tTurn + .24)));
    if (t >= FT - .5 && t < A_('N10')) {                       // combat (temps d'animation)
      zx = -bump(a, FTa + .2, FTa + .75) * .14;                                  // esquive sous la griffe (rotation latérale)
      zz = ZP + ease(k01(a, FTa + .6, FTa + .85)) * .18 - bump(a, FTa + 1.3, FTa + 1.9) * .16 + ease(k01(a, FTa + 1.95, aI[1])) * .32
        + ease(k01(a, FTa + 2.6, aI[2] - .1)) * .42;
      zx += bump(a, aI[2] - .6, aI[2] + .5) * -.22; zr += bump(a, aI[2] - .6, aI[2] + .5) * ZRJ;                               // saute en diagonale : ses jambes passent à côté de celles du monstre
      leve = a > aI[2] - .45 && a < aI[2] + .55 ? Math.sin(k01(a, aI[2] - .45, aI[2] + .55) * Math.PI) * .85 : 0;
      if (JO && t > tRun && t < tJ) { const kr = k01(t, tRun, tJ), kk = kr * kr * .5 + kr * .5; const cx = JO.x + JL.x * .75, cz = JO.z + JL.z * .75; zr = Math.atan2(cx - zx, cz - zz); zx = lerp(zx, cx, kk); zz = lerp(zz, cz, kk); leve = Math.sin(k01(t, tJ - .32, tJ + .12) * Math.PI) * .45; }
    }
    const zK = ZP + .92;                                                          // position après le combat
    if (t >= A_('N10')) { zz = zK; zr = 0; }
    if (t >= tR0 - .22) zr = lerp(0, Math.PI, ease(k01(t, tR0 - .22, tR0)));
    if (t >= tR0) { const d = VZ * (Math.min(t, tR1) - tR0) + VZ * Math.max(0, Math.min(t, tR3) - tR2); zz = zK - d; aZ = t * RZ; }
    if (maison) { zx = MX - .55; zz = .62; zr = Math.PI; aZ = a; }
    zPos = [zx, zz, zr]; zey.place(zx, zz, zr); zey.update(1, {}); A.jouerSeq(zey, lib, seqZ.map(e => e), (t >= tW0 && t < tW1) || (t >= tR0 && t < tR3) ? t : a);
    if (t >= tW0 && t < tW1) A.jouer(zey, lib, 'Walk_Loop', (t - tW0) * RZ);
    if ((t >= tR0 && t < tR1) || (t >= tR2 && t < tR3)) A.jouer(zey, lib, 'Walk_Loop', (t - (t < tR1 ? tR0 : tR2)) * RZ);
    A.ancrer(zey, sol, { leve });
    if (maison) zey.root.position.y = 0;
    // ---------- émotions du corps
    const B = zey.bones;
    for (const s of SOUPIRS) { const k = bump(t, s - .06, s + .6); if (k > 0) { tourne(B.head, .3 * k, 0, 0); tourne(B.chest, .1 * k, 0, 0); tourne(B.armL, 0, 0, .12 * k); tourne(B.armR, 0, 0, -.12 * k); } }
    if (t > A_('Z1') && t < B_('Z1')) tourne(B.head, -.05, Math.sign(Math.sin((t - A_('Z1')) * 6)) * Math.pow(Math.abs(Math.sin((t - A_('Z1')) * 6)), .35) * .4, 0);           // il cherche « le tout droit »
    if (t > A_('M1b') && t < B_('Z2')) tourne(B.head, 0, .28, .08);                                              // il ne se retourne pas
    if (t > tTurn + .5 && t < A_('Z3') + 1.6) tourne(B.head, -.38, 0, 0);                                         // il lève les yeux vers le monstre
    if (t > A_('W2') && t < B_('W2')) tourne(B.head, -.2, 0, 0);
    for (const c of [W_('Z5', 'toi') + .05, W_('Z5', 'toi') + .36]) { const k = bump(t, c, c + .24); if (k > 0) tourne(B.head, 0, 0, (c > W_('Z5', 'toi') + .3 ? -1 : 1) * .45 * k); }   // craque la nuque
    if (t > FT - .5 && t < FE) {                                                  // combat : esquives du buste
      const k1 = bump(a, FTa + .2, FTa + .75); tourne(B.chest, .35 * k1, 0, .3 * k1); tourne(B.head, .1 * k1, 0, .2 * k1);
      const k3 = bump(a, aI[2] - .35, aI[2] + .45); tourne(B.spine, -.15 * k3, 0, 0); tourne(B.chest, -.3 * k3, 0, 0); tourne(B.head, -.35 * k3, 0, 0);   // uppercut : il se cambre, regard vers le haut
      const k2 = bump(a, FTa + 1.3, FTa + 1.9); tourne(B.chest, -.42 * k2, 0, 0); tourne(B.head, -.25 * k2, 0, 0);
    }
    // chaque changement d'humeur donne un petit coup de tête sec
    if (t < FT - .1 || t > FE) { let n = 0; while (n + 1 < EX.length && t >= EX[n + 1][0]) n++; const x = t - EX[n][0], w = n ? Math.exp(-x * 11) * Math.sin(Math.min(x * 26, 9.42)) : 0, [px, pz] = COUP[EX[n][1]] || [.1, .05]; if (Math.abs(w) > .003) { tourne(B.head, px * w, 0, pz * w * (n % 2 ? 1 : -1)); tourne(B.chest, px * w * .3, 0, 0); } }
    if (t > W_('Z8', 'c', 1) && t < B_('Z8')) tourne(B.head, -.05, -.25, 0);

    // ================= WENDIGO
    let wx = -2.2, wz = -4.7, wr = Math.PI / 2, aW = a, wl = 0;
    if (t < A_('N2')) [wx, aW] = rode(t, A_('M1'), -3.2, CI);
    else if (t < A_('N4')) [wx] = rode(A_('N2'), A_('M1'), -3.2, CI);
    else if (t < A_('N5')) { [wx, aW] = rode(t, A_('N4'), -4.3, C4); wz = -4.4; }
    else if (t < tA0) { [wx] = rode(A_('N5'), A_('N4'), -4.3, C4); wz = -4.4; wr = Math.PI / 2 - (t > A_('N5') ? .9 * ease(k01(t, A_('N5'), A_('N5') + .22)) : 0); }
    if (t >= tA0) { const u = acoups(Math.max(0, Math.min(t, A_('M1b') - .25) - tA0), hWw); wx = lerp(.9, .12, cl(u / (A_('M1b') - .25 - tA0))); wz = WA0 - VWw * u; wr = Math.PI; aW = u * RWw;
      if (t < A_('M1b') - .25) { /* marche */ } else aW = a; }
    if (t >= A_('M1b') - .25) { wx = .12; wz = WP; }
    if (t >= A_('W2') && t < FT - .5) wz = WP - bump(t, A_('W2'), B_('W2') + .2) * .25;
    if (t >= FT - .5 && t < A_('N11')) {
      wx = .12 - bump(a, FTa + 1.25, FTa + 1.8) * .1 + ease(k01(a, aI[1], aI[1] + .6)) * .18;
      wz = WP - ease(k01(a, FTa - .05, FTa + .5)) * .35 + ease(k01(a, aI[0], aI[0] + .35)) * .22 - bump(a, FTa + 1.25, FTa + 1.8) * .08 + ease(k01(a, aI[1], aI[1] + .45)) * .3;
      wz += ecart(t); const kb = k01(a, aI[2] - .03, aI[2] + .95); wz += (1 - Math.pow(1 - kb, 2)) * 2.3; wl = Math.sin(kb * Math.PI) * .55;   // vol plané
    }
    if (maison) { wx = MX + 2.0; wz = .5; wr = 0; aW = a; }
    wPos = [wx, wz, wr]; wen.place(wx, wz, wr); wen.update(1, {});
    let aw2 = aW; if (t > A_('N8') && t < B_('N8')) aw2 = A_('N8');                // il se fige (incrédule)
    if (t >= A_('N10') - .3 && !maison) { const x = t - A_('N10') + .3, m = .36 * lib.duree('LayToIdle'); aw2 = A_('N10') - .3 + m * (1 - Math.exp(-x * 4 / m)) + .04 * Math.sin(t * 6) * cl(x - 1); }   // il se redresse et reste à genoux
    if (t < A_('N2') || (t >= A_('N4') && t < A_('N5')) || (t >= tA0 && t < A_('M1b') - .25)) {
      A.jouer(wen, lib, 'Walk_Loop', aW);
    } else A.jouerSeq(wen, lib, seqW, aw2);
    A.ancrer(wen, sol, { leve: wl });
    if (maison) wen.root.position.y = 0;
    const WB = wen.bones;
    // démarche creepy : buste voûté, tête penchée qui tique
    const marche = t < A_('N2') || (t >= A_('N4') && t < A_('N5')) || (t >= tA0 && t < A_('M1b') - .25);
    if (marche) { tourne(WB.spine, .18, 0, 0); tourne(WB.chest, .32, 0, 0); tourne(WB.head, .15 + tic(t * 1.3) * .2, (tic(t + 3) - .5) * .5, .35 + (tic(t * 1.7 + 7) - .5) * .5); }
    if (t > A_('N5') && t < tA0) tourne(WB.head, .05, -.4 * ease(k01(t, A_('N5'), A_('N5') + .18)), .45);          // il tourne la tête vers nous
    if (t > A_('M1b') - .25 && t < A_('W1') - .1) { const k = ease(k01(t, A_('M1b') - .25, A_('M1b') + .05)); tourne(WB.chest, .5 * k, 0, 0); tourne(WB.head, .35 * k, -.2 * k, .25 * k); }   // penché sur l'épaule de Zeyro
    if (t > A_('N8') && t < B_('N8')) tourne(WB.head, 0, 0, .3 * ease(k01(t, A_('N8') + .15, A_('N8') + .25)) + .3 * ease(k01(t, A_('N8') + .9, A_('N8') + 1.0)) - .5 * ease(k01(t, A_('N8') + 1.6, A_('N8') + 1.72)));      // tête penchée, incrédule (comme un chien)
    if (t > A_('W2') && t < B_('W2')) { const k = bump(t, A_('W2') - .1, B_('W2') + .2); tourne(WB.chest, .55 * k, 0, 0); tourne(WB.head, .3 * k, 0, 0); }   // il plonge le crâne vers lui
    if (t > A_('W3') - .3 && t < A_('N10')) tourne(WB.head, 0, Math.sin(t * 7) * .3, Math.sin(t * 5.3) * .2);   // sonné
    if (t > A_('M2') && t < B_('M2')) tourne(WB.head, -.2, 0, .3);
    if (maison && t > A_('W4') - .2 && t < A_('W4') + 1.5) tourne(WB.head, .15, -.5, 0);
    if (!marche && !maison && ((t > A_('N5') && t < A_('N8')) || (t > B_('N8') && t < FT - .1) || (t > A_('M2') && t < tR3))) { tourne(WB.head, (tic(t + 2) - .5) * .12, (tic(t * 1.2 + 5) - .5) * .25, (tic(t * .9 + 9) - .5) * .28); tourne(WB.handL, 0, 0, Math.sin(t * 31) * .1); tourne(WB.handR, 0, 0, Math.sin(t * 27) * .1); }   // il ne tient pas en place
    const lueur = t < A_('W3') || maison ? 1 : .35; yeuxW.forEach(s => { s.material.opacity = lueur * (t > A_('W1') && t < B_('W1') ? 1.6 : 1); s.scale.setScalar(t > A_('W1') && t < B_('W1') ? .055 : .034); });
    if (t > FT && t < I[2] + 1.55) frappes(a);
    poseBlob(blobZ, zey, .75, sol); poseBlob(blobW, wen, 1.35, sol);
  }
  // les 3 coups : le poing s'arrête SUR la peau du monstre (point de peau le plus proche de la trajectoire)
  const VISE = [0, .10, .30], PAS = [null, null, null]; let mesure = -1;           // PAS : petit pas en avant de chaque coup (mesuré une fois, à l'impact)
  function frappes(a) { aI.forEach((ti, j) => {
    const wp = ease(k01(a, ti - .32, ti - .01)) * (1 - ease(k01(a, ti + .1, ti + .75))), w = ease(k01(a, ti - .14, ti - .01)) * (1 - ease(k01(a, ti + .06, ti + .24)));
    if (PAS[j] && wp > 0 && force0 === null) { zey.root.position.addScaledVector(PAS[j], wp); zey.root.updateMatrixWorld(true); zPos[0] = zey.root.position.x; zPos[1] = zey.root.position.z; }
    if (w <= 0) return;
    const B = zey.bones, S = new THREE.Vector3(), H = new THREE.Vector3(), T = new THREE.Vector3(), f = new THREE.Vector3(Math.sin(zey.root.rotation.y), 0, Math.cos(zey.root.rotation.y));
    zey.root.updateMatrixWorld(true); wen.root.updateMatrixWorld(true); B.handL.getWorldPosition(H); const zl = H.dot(f); B.handR.getWorldPosition(H); const c = H.dot(f) > zl ? 'R' : 'L';
    B['arm' + c].getWorldPosition(S); const vise = S.clone().addScaledVector(f, .45); vise.y += VISE[j]; vise.x = lerp(vise.x, wPos[0], .5);
    let bd = 9; const pw = J.peau(wen, 3); pw.P0.forEach((v, i) => { if (/head|arm|fore|hand/.test(pw.b[i]) && !(j === 2 && pw.b[i] === 'head')) return; const d = v.distanceTo(vise); if (d < bd) { bd = d; T.copy(v); } });
    T.addScaledVector(T.clone().sub(S).normalize(), -.10);                                   // longueur du poing
    if (mesure === j) { const dh = T.clone().sub(S), man = Math.hypot(dh.x, dh.z) - Math.sqrt(Math.max(.02, .385 * .385 - dh.y * dh.y)); PAS[j] = dh.setY(0).normalize().multiplyScalar(Math.max(0, man)); }
    B['hand' + c].getWorldPosition(H); J.ik2(B['arm' + c], B['fore' + c], B['hand' + c], H.lerp(T, w), new THREE.Vector3(0, -1, 0)); zey.root.updateMatrixWorld(true); }); }
  const mesurePas = () => aI.forEach((_, j) => { PAS[j] = null; mesure = j; poser(I[j]); mesure = -1; console.log('DBG pas', j, PAS[j]?.length().toFixed(2)); });
  if (ECART) mesurePas();
  // impacts : éclats au poing le plus proche du Wendigo + chute dans la neige
  const v = new THREE.Vector3(), w = new THREE.Vector3(), POINGS = [];
  I.forEach((ti, j) => { poser(ti); let best = null, bd = 9;
    for (const h of ['handL', 'handR']) { zey.bones[h].getWorldPosition(v); for (const b of ['chest', 'head', 'spine']) { wen.bones[b].getWorldPosition(w); const d = v.distanceTo(w); if (d < bd) { bd = d; best = v.clone(); } } }
    console.log('DBG impact', j, 'distance poing-cible', bd.toFixed(2)); F.impact(best, ti); POINGS.push(best); });
  { const tc = I[2] + 1.5; poser(tc); wen.bones.hips.getWorldPosition(w); w.y = F.solY(w.x, w.z) + .1; F.impact(w.clone(), tc); }

  if (new URLSearchParams(location.search).get('calc')) { const pas = .06, t0 = -.3, n = Math.ceil((I[2] - FT + 1.2 - t0) / pas), v = []; let d = 0;
    for (let i = 0; i < n; i++) { d = Math.max(0, d - .12); for (let e = 0; e < 14; e++) { force0 = d; poser(FT + t0 + i * pas); const m = Math.max(0, ...Object.values(J.penetration(zey, wen, { pas: 5, seuil: .015 })), ...Object.values(J.penetration(wen, zey, { pas: 5, seuil: .015 }))); if (m < .02) break; d += m * .7 + .015; } v.push(d); }
    for (let i = 1; i < n; i++) v[i] = Math.max(v[i], v[i - 1] - .7 * pas); for (let i = n - 2; i >= 0; i--) v[i] = Math.max(v[i], v[i + 1] - 2.4 * pas);   // recule vite, revient doucement
    const dil = v.map((_, i) => Math.max(...v.slice(Math.max(0, i - 1), i + 2))), lis = dil.map((_, i) => { let s = 0, w = 0; for (let j = -2; j <= 2; j++) if (dil[i + j] !== undefined) { const g = Math.exp(-j * j / 2.5); s += g * dil[i + j]; w += g; } return +(s / w).toFixed(3); });
    force0 = null; ECART = { t0, pas, v: lis }; mesurePas(); console.log('DBG ECART ' + JSON.stringify(ECART)); }
  { poser(FT + 5.0); const h = new THREE.Vector3(), c = new THREE.Vector3(), g = new THREE.Vector3(); wen.bones.hips.getWorldPosition(h); wen.bones.chest.getWorldPosition(c); wen.bones.head.getWorldPosition(g);
    JU = g.clone().sub(h).setY(0).normalize(); JL = JU.clone().cross(new THREE.Vector3(0, 1, 0)); JO = c.clone().addScaledVector(JU, .07); JO.y = F.solY(JO.x, JO.z);
    console.log('DBG juji O', JO.toArray().map(x => x.toFixed(2)).join(','), 'U', JU.toArray().map(x => x.toFixed(2)).join(','), 'hanches', h.toArray().map(x => x.toFixed(2)).join(',')); poser(tCr); wen.bones.foreR.getWorldPosition(w); F.impact(w.clone(), tCr); }
  // contrôle : corps qui se traversent pendant le combat (distance mini entre os du tronc / membres)
  if (new URLSearchParams(location.search).get('sauts')) { const L = [], q1 = new THREE.Vector3(); for (let f = 0; f < TL.duration * 30; f++) { const tt = f / 30; poser(tt); [['Z', zey], ['W', wen]].forEach(([n, p]) => ['hips', 'head', 'handL', 'handR', 'footL', 'footR'].forEach(b => { p.bones[b].getWorldPosition(q1); const k = n + b, o = L[k]; const d = o ? o.distanceTo(q1) : 0; if (d > (/hand|foot/.test(b) ? .42 : .2)) console.log('DBG saut', tt.toFixed(2), 'FT+' + (tt - FT).toFixed(2), k, d.toFixed(2)); L[k] = q1.clone(); })); } }
  if (new URLSearchParams(location.search).get('collide')) for (let tt = FT; tt < FE; tt += .15) { poser(tt); const a = J.penetration(zey, wen, { pas: 3, seuil: .025 }), b = J.penetration(wen, zey, { pas: 3, seuil: .025 }); console.log('DBG pen', (tt - FT).toFixed(2), J.txtPen(a), '|', J.txtPen(b)); }

  const ZCLIPS = Object.keys(CL).filter(c => c[0] === 'Z');
  const parleZ = t => ZCLIPS.some(c => t >= A_(c) - .03 && t <= B_(c) + .05) ? cl(ENV(t) * 1.4) : 0;
  const regard = t => (t > A_('M1b') && t < B_('Z2')) ? [-.75, 0] : (t > tTurn + .5 && t < A_('Z3') + 1.6) ? [0, -.9] : (t > A_('W2') && t < B_('W2')) ? [0, -.5] : (t > A_('Z7') && t < W_('Z7', 'ma')) ? [.7, .1] : [0, 0];

  // ---------------- caméra
  let tCut = 0, fovZ = 1;
  const C = (p, l, f, t, tgt, o) => { Z.cam(W, p, l, f * fovZ, t, Object.assign({ handheld: .012 }, o)); P.aim(tgt || l, p); };
  const net = (cp, tg, ap = .006) => W.focus(Math.hypot(cp[0] - tg[0], cp[1] - tg[1], cp[2] - tg[2]), ap);
  const plan = (t, cp, tg, fov, o = {}, lum) => { C(cp, tg, fov, t, lum || tg, o); if (o.ap === 0) W.focus(0); else net(o.foc || cp, o.fp || tg, o.ap || .006); };
  const L3 = v => [v.x, v.y, v.z], add = (v, x, y, z) => [v.x + x, v.y + y, v.z + z];
  const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const G = (x, z) => F.solY(x, z);
  const pov = (hb, l, fov, t, o) => { zey.bones.head.scale.setScalar(.001); zey.root.updateMatrixWorld(true); C([hb.x, hb.y + .2, hb.z + .05], l, fov, t, l, o); W.focus(0); };

  const PJ = (u, l, y) => [JO.x + JU.x * u + JL.x * l, JO.y + y, JO.z + JU.z * u + JL.z * l];                // repère de la clé de bras
  const duo = (t, ang, dist, y, ly, fov, hh) => { const r = ang * Math.PI / 180, mx = (zPos[0] + wPos[0]) / 2, mz = (zPos[1] + wPos[1]) / 2; plan(t, [mx + Math.sin(r) * dist, y, mz + Math.cos(r) * dist], [mx, ly, mz], fov, Object.assign({ ap: .002 }, hh), [mx, 1, mz]); };   // les 2 persos ensemble (180 = dans le dos de Zeyro)
  const LM = new THREE.PointLight('#ffd9b8', 0, 4, 1.6); const LF = new THREE.PointLight('#fff0e0', 0, 2.2, 1.6); if (MINI) W.scene.add(LM, LF);
  function render(t) {
    zey.bones.head.scale.setScalar(1);
    poser(t);
    if (MINI) {                                                                   // pose d'affiche : le monstre énorme au-dessus de Zeyro, griffes ouvertes
      const B = wen.bones, w0 = zey.root.position; const ec = 1.75; wen.root.scale.setScalar(ec); wen.root.position.set(w0.x, w0.y, w0.z + 1.15);
      B.head.quaternion.identity(); B.chest.quaternion.identity(); tourne(B.chest, .25, 0, 0); tourne(B.head, .3, 0, .12); wen.root.updateMatrixWorld(true); { const h = B.head.getWorldPosition(new THREE.Vector3()); wen.root.position.y += w0.y + 1.84 - h.y; wen.root.position.x += w0.x - h.x; wen.root.updateMatrixWorld(true); }   // le crâne juste au-dessus de ses cheveux
      for (const [c, x] of [['L', 1], ['R', -1]]) { const H = B['hand' + c].getWorldPosition(new THREE.Vector3()), sg = Math.sign(H.x - w0.x) || x; J.ik2(B['arm' + c], B['fore' + c], B['hand' + c], new THREE.Vector3(w0.x + sg * .56, w0.y + 1.25, w0.z + .1), new THREE.Vector3(sg, -.6, .4)); }
      wen.root.updateMatrixWorld(true); wen.bones.head.getWorldPosition(LM.position); LM.position.add(new THREE.Vector3(.5, .1, -1.0)); LM.intensity = 3.2; LF.position.set(w0.x + .5, w0.y + 1.3, w0.z - 1.3); LF.intensity = 1.6; yeuxW.forEach(s => s.scale.setScalar(.019)); }
    const a = aT(t), maison = t >= A_('N11'); lieu(maison ? 'maison' : 'foret');
    vis.draw(MINI ? 1 : t, MINI ? { seq: [[0, MINI > 1 ? 'narquois' : 'blase']], look: [0, 0] } : { vif: true, seq: EX, parle: parleZ(t), look: regard(t) });
    const zh = zey.bones.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .17, 0));     // visage de Zeyro
    const zc = zey.bones.chest.getWorldPosition(new THREE.Vector3());
    const wh = wen.bones.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .15, 0));     // crâne du Wendigo
    const wc = wen.bones.chest.getWorldPosition(new THREE.Vector3());
    const wf = wen.bones.footL.getWorldPosition(new THREE.Vector3());
    const fr = new THREE.Vector3(Math.sin(zPos[2]), 0, Math.cos(zPos[2]));
    const face = (d, cote, h = .02) => [zh.x + fr.x * d + fr.z * cote, zh.y + h, zh.z + fr.z * d - fr.x * cote];
    const fw = new THREE.Vector3(Math.sin(wPos[2]), 0, Math.cos(wPos[2]));
    const faceW = (d, cote, h = 0) => [wh.x + fw.x * d + fw.z * cote, wh.y + h, wh.z + fw.z * d - fw.x * cote];
    F.follow(maison ? 0 : zPos[0], maison ? 0 : zPos[1]);
    // buée
    buees.forEach(s => { s.material.opacity = 0; });
    if (!maison) for (const s0 of SOUPIRS) { const k = (t - s0) / .8; if (k < 0 || k > 1) continue; buees.forEach((s, i) => { const kk = k - i * .035; if (kk < 0) return; const p = zh.clone().add(new THREE.Vector3(0, -.11, 0)).addScaledVector(fr, .14 + kk * .45); p.y -= kk * .05; p.x += Math.sin(i * 2.1) * kk * .08; s.position.copy(p); s.scale.setScalar(.05 + kk * .22); s.material.opacity = .45 * (1 - kk) * Math.min(1, kk * 8); }); }
    // secousses
    let shake = 0;
    for (const i of I) { const d = t - i; if (d > 0 && d < .45) shake = Math.max(shake, .045 * (1 - d / .45)); }
    { const d = t - tCr; if (d > 0 && d < .4) shake = Math.max(shake, .05 * (1 - d / .4)); }
    { const d = t - (I[2] + 1.5); if (d > 0 && d < .5) shake = Math.max(shake, .05 * (1 - d / .5)); }
    if (t > A_('W1') && t < B_('W1')) shake = .022; if (t > A_('W2') && t < B_('W2')) shake = .016;
    const hh = { shake };
    // ======================= PLANS (≈ 1,5 s chacun, toujours en mouvement) =======================
    const SH = [
      [A_('M1'), k => plan(t, [wh.x + 1.7 - k * .5, .8, lerp(-1.3, -2.1, k)], add(wh, 0, -.45, 0), 38, { ap: .003 }, L3(wh))],                                        // on s'avance entre les sapins vers la silhouette
      [A_('N1'), k => plan(t, faceW(lerp(2.2, 1.4, k), .5, -.05), add(wh, 0, -.06, 0), 30, { ap: .008 }, L3(wh))],                                           // crâne, yeux rouges
      [W_('N1', 'tous'), k => plan(t, [wh.x + 2.0, .3, wh.z + 1.7], add(wh, 0, -.7, 0), 46, { ap: .003 }, L3(wh))],                       // ses pattes avancent par à-coups
      [W_('N1', 'voix'), k => plan(t, [wh.x + 1.6 - k * .3, .3, wh.z + 2.2], add(wh, 0, -.4, 0), 46, { ap: .002 }, L3(wh))],                                   // contre-plongée sur le ciel orange
      [A_('N2'), k => plan(t, face(lerp(2.0, 1.6, k), .45), add(zh, 0, -.08, 0), 28, { ap: .008 })],                                                         // Zeyro blasé
      [W_('N2', 'mauvaise'), k => plan(t, face(lerp(1.35, 1.2, k), -.3), add(zh, 0, -.04, 0), 26, { ap: .01 })],                                             // « la mauvaise daronne » (zoom)
      [A_('TITRE'), k => plan(t, [zh.x + 1.2, .3, zh.z - 2.0 + k * .3], [zh.x - .2, 1.2, zh.z + .6], 50, { ap: .002 }, L3(zh))],                             // TITRE
      [A_('N3'), k => plan(t, [zPos[0] + 1.0, 3.4, zPos[1] + 2.6], [zPos[0], .4, zPos[1] - .8], 46, { ap: .002 }, L3(zh))],                                   // drone : il marche dans la neige
      [A_('N3') + 1.7, k => plan(t, [zPos[0] + 2.2, .6, zPos[1] - .3], [zPos[0], .55, zPos[1] - .1], 40, { ap: .003 }, L3(zh))],                               // travelling latéral : la démarche
      [W_('N3', 'pourquoi'), k => plan(t, [zPos[0] - .4, .55, zPos[1] - 2.3], [zPos[0], .75, zPos[1]], 34, { ap: .004 }, L3(zh))],                              // de face, il avance vers nous
      [A_('Z1'), k => plan(t, face(1.5, -.4), add(zh, 0, -.07, 0), 28, { ap: .009 })],                                                                       // « tout droit »
      [W_('Z1', 'putain'), k => plan(t, face(lerp(2.0, 1.7, k), .6, -.3), add(zh, 0, -.2, 0), 32, { ap: .006 })],                                            // soupir + buée
      [A_('N4'), k => plan(t, [zh.x - .4, zh.y + .3, zh.z + 1.75 - k * .15], [zh.x - 2.1, 1.05, zh.z - 3.2], 46, { ap: .004, fp: L3(wc) }, L3(wh))],                            // par-dessus son épaule : la chose rôde au loin
      [W_('N4', 'trois'), k => plan(t, [wf.x + .9, G(wf.x, wf.z) + .15, wf.z + 1.6], add(wh, 0, -.2, 0), 60, { ap: .003 }, L3(wh))],                           // « trois mètres » : contre-plongée
      [W_('N4', 'un'), k => plan(t, [wh.x + .6 - k * .3, wh.y - .1, wh.z + 1.6], L3(wh), 32, { ap: .008 }, L3(wh))],                                                     // crâne de profil
      [A_('N5'), k => plan(t, faceW(lerp(1.8, 1.15, ease(k)), 0, -.05), L3(wh), 30, { ap: .009 }, L3(wh))],                                                   // « le Wendigo »
      [A_('N6'), k => plan(t, [zPos[0] + 1.5, 4.2 - k * .4, zPos[1] + 3.2], [zPos[0] - .8, .5, zPos[1] - 2.2], 40, { ap: .002 }, L3(zh))],                    // règle 1 : plongée, Zeyro seul
      [A_('N7'), k => plan(t, [wf.x - .7, G(wf.x, wf.z) + .14, wf.z - .9], [wf.x, .35, wf.z + .5], 52, { ap: .004 }, L3(wh))],                                // règle 2 : ses pattes dans la neige, derrière Zeyro
      [A_('N7') + .85, k => plan(t, [1.0 - k * .2, .9, zh.z - 2.7], [.15, 1.45, (zPos[1] + wPos[1]) / 2], 40, { ap: .003, fp: L3(zh) }, L3(wh))],                      // profil : il se dresse dans son dos
      [A_('M1b'), k => plan(t, face(lerp(2.1, 1.8, k), .55, .12), [(zh.x + wh.x) / 2, (zh.y + wh.y) / 2, (zh.z + wh.z) / 2], 32, { ap: .008, fp: L3(zh) }, L3(zh))],                             // le crâne à côté de son visage
      [A_('Z2'), k => plan(t, face(1.35, -.4), add(zh, 0, -.03, 0), 30, { ap: .009, fp: L3(zh) })],                                                          // il parle sans se retourner
      [W_('Z2', 'jamais'), k => plan(t, face(lerp(1.15, 1.05, k), .6, -.05), add(zh, 0, -.04, 0), 28, { ap: .01 })],
      [W_('Z2', 'elle', 1), k => plan(t, [zh.x - 1.0, 1.15, zh.z - 2.3 + k * .2], [(zh.x + wh.x) / 2, 1.4, (zh.z + wh.z) / 2], 40, { ap: .004, fp: L3(zh) }, L3(zh))],                  // profil : les deux
      [A_('W1'), k => plan(t, face(lerp(2.8, 2.3, k), .75, -.35), [wh.x, wh.y - .5, wh.z], 44, Object.assign({ ap: .004, fp: L3(wh) }, hh), L3(wh))],          // HURLEMENT derrière lui
      [A_('Z3'), k => plan(t, [zh.x + 2.3, .9, zh.z + .4], [zc.x, zc.y + .1, zc.z + .04], 36, { ap: .004 }, L3(zh))],                                                // il se retourne
      [A_('Z3') + .85, k => { const hb = zey.bones.head.getWorldPosition(new THREE.Vector3()); pov(hb, add(wh, 0, -.3 + k * .15, 0), 72, t, {}); }],           // vue subjective : de bas en haut
      [W_('Z3', 'il'), k => plan(t, face(1.3, -1.0, -.02), add(zh, 0, -.04, 0), 30, { ap: .009 })],                                                           // « il pue la mort »
      [A_('Z4'), k => plan(t, face(lerp(1.4, 1.15, k), 1.0), add(zh, 0, -.05, 0), 30, { ap: .009 })],                                                         // « T'as faim ? Moi aussi. »
      [A_('N8'), k => plan(t, faceW(lerp(2.0, 1.5, k), -.6, -.1), add(wh, 0, -.05, 0), 30, { ap: .008 }, L3(wh))],                                            // incrédule
      [A_('W2'), k => plan(t, [zh.x - 1.25, zh.y + .3, zh.z - 1.35], [(zh.x + wh.x) / 2 + .05, (zh.y + wh.y) / 2 + .1, (zh.z + wh.z) / 2], 50, Object.assign({ ap: .004, roll: -5, fp: L3(wh) }, hh), L3(wh))], // il plonge sur lui
      [A_('Z5'), k => plan(t, face(lerp(1.3, 1.15, k), .9), add(zh, 0, -.05, 0), 30, { ap: .01 })],                                                          // « Toi, me dévorer ? Viens. »
      [W_('Z5', 'j'), k => plan(t, [zh.x - 1.1, .45, zh.z + 1.4], [zh.x, .95, zh.z], 44, { ap: .004 }, L3(zh))],                                              // en garde, contre-plongée
      [A_('N9'), k => duo(t, 128 - k * 10, 3.5, .7, 1.1, 50, {})],                                               // « trois coups » : profil large
      // ---- COMBAT
      [FT, k => plan(t, [zh.x - .75, .75, zh.z - 2.0], add(wh, 0, -.45, 0), 46, Object.assign({ ap: .003 }, hh), L3(wh))],                                    // la griffe fonce vers nous
      [FT + .5, k => duo(t, 132 - k * 8, 3.3, .75, 1.0, 48, hh)],                               // esquive + direct au ventre
      [I[0] + .3, k => plan(t, [wh.x + 1.5, wh.y - .4, wh.z + 1.3], [zh.x, zh.y - .25, zh.z], 38, Object.assign({ ap: .004, fp: L3(zh) }, hh), L3(zh))],         // derrière le monstre : esquive arrière
      [FT + 1.9, k => duo(t, -128 + k * 8, 3.2, .7, 1.05, 48, hh)],                             // il rentre dedans
      [I[1] + .32, k => plan(t, face(1.15, -.7), add(zh, 0, .0, 0), 34, Object.assign({ ap: .008 }, hh))],                                                   // visage : il arme
      [FT + 3.0, k => duo(t, 122 - k * 10, 3.3, .35, 1.25, 50, hh)],                            // uppercut sauté au ralenti (contre-plongée)
      [I[2] + .55, k => plan(t, [lerp(zPos[0], wPos[0], .3) + 1.5, 1.2, zPos[1] - 1.9 + k * .5], [lerp(zPos[0], wPos[0], .7), .75, lerp(zPos[1], wPos[1], .75)], 52, Object.assign({ ap: .002 }, hh), L3(wh))],                                    // vol plané et chute
      [tRun + .1, k => plan(t, PJ(2.3, -.9, .5), PJ(-.5, .25, .62), 52, { ap: .002 }, L3(zh))],   // il court vers nous et lui saute dessus
      [tJ, k => plan(t, PJ(2.75 - k * .2, .1, .85), PJ(0, .48, .42), 44, Object.assign({ ap: .002 }, hh), PJ(0, .4, 1))],                                      // clé de bras : la chute arrière (vue de la vidéo de référence)
      [tJ + .95, k => plan(t, PJ(.95, -1.45 + k * .15, .42), PJ(.12, .1, .3), 44, Object.assign({ ap: .003 }, hh), PJ(.2, -.4, 1))],                           // le crâne hurle, il tape au sol
      [tCr - .08, k => plan(t, PJ(2.0, .75, .75), PJ(-.05, .55, .42), 38, Object.assign({ ap: .003 }, hh), PJ(0, .5, 1))],                                     // CRAC
      [tCr + .5, k => plan(t, PJ(.42, .02, 1.25), PJ(0, 1.0, .5), 38, Object.assign({ ap: .004 }, hh), PJ(.3, .8, 1.5))],                                   // lui, il s'en fout
      [tCr + 1.05, k => plan(t, PJ(2.5, -1.0, 1.7 + k * .15), PJ(-.1, .3, .15), 46, { ap: .002 }, PJ(0, .3, 1))],                                              // K.O.
      [A_('W3'), k => plan(t, [wc.x + .8, 2.6 - k * .3, wc.z + .5], [wc.x, .2, wc.z], 40, { ap: .004 }, L3(wc))],                                              // au tapis, sonné
      [A_('W3') + 1.1, k => plan(t, [wh.x - .9, .35, wh.z + .9], L3(wh), 36, { ap: .006 }, L3(wh))],
      [A_('Z6'), k => plan(t, face(lerp(1.6, 1.35, k), .4), add(zh, 0, -.06, 0), 28, { ap: .009 })],                                                          // « Ça, c'était le dîner »
      [A_('N10'), k => plan(t, [zPos[0] - 1.0, 1.5, zPos[1] - 2.4], [zPos[0] + .15, .75, zPos[1] + .3], 44, { ap: .002 }, L3(zh))],                           // il repart, l'autre à genoux
      [A_('N10') + 1.35, k => plan(t, [zPos[0] + 1.5, .45, zPos[1] + 1.2], [zPos[0], .72, zPos[1] - .25], 42, { ap: .003 }, L3(zh))],                              // on le suit, de dos
      [A_('M2'), k => plan(t, faceW(lerp(1.5, 1.2, k), .3, -.08), add(wh, 0, -.06, 0), 32, { ap: .008 }, L3(wh))],                                             // il imite la mère
      [A_('Z7'), k => plan(t, face(1.5, -.4), add(zh, 0, -.06, 0), 28, { ap: .01 })],                                                                         // « Bien essayé » (sans se retourner)
      [W_('Z7', 'ma'), k => plan(t, [zPos[0] - .3, .55, zPos[1] - 2.4], [zPos[0], .75, zPos[1]], 34, { ap: .004 }, L3(zh))],                                   // il repart, de face
      // ---- MAISON
      [A_('N11'), k => plan(t, [MX - 2.4, 1.6, 2.7], [MX + 1.0, 1.3, .4], 54, { ap: .002 }, [MX, 1.1, .6])],
      [A_('M3') - .05, k => plan(t, [MX - 2.3 + k * .3, 1.5, 2.6], [MX + .9, 1.2, .4], 50, { ap: .002 }, [MX, 1.1, .6])],                                       // plan large : il mange, l'autre fait la vaisselle
      [A_('Z8'), k => plan(t, face(lerp(1.7, 1.5, k), -.45, .62), add(zh, 0, .02, 0), 30, { ap: .009 })],                                                     // « c'est mon stagiaire »
      [A_('W4'), k => plan(t, faceW(1.2, -.5, -.1), add(wh, 0, -.1, 0), 34, { ap: .006 }, L3(wh))],                                                           // « …Oui chef. »
      [A_('N12'), k => plan(t, [MX - 2.4 - k * .4, 1.6, 2.7 + k * .3], [MX + 1.0, 1.3, .4], 54, { ap: .002 }, [MX, 1.1, .6])],
    ];
    let i = 0; for (let j = 0; j < SH.length; j++) if (t >= SH[j][0]) i = j;
    const t0 = SH[i][0], t1 = i + 1 < SH.length ? SH[i + 1][0] : DUR, k = cl((t - t0) / Math.max(.1, t1 - t0));
    fovZ = 1 + .07 * Math.pow(1 - cl((t - t0) / .22), 3);                         // petit « zoom claqué » à chaque coupe
    if (MINI) { fovZ = 1; ({   // cadrages de la miniature (Q=mini=1..4), sans HUD
      1: () => plan(t, face(2.5, .1, -.2), [zh.x, zh.y + .06, zh.z], 47, { ap: 0, handheld: 0 }, L3(zh)),
      2: () => plan(t, face(2.5, .1, -.2), [zh.x, zh.y + .02, zh.z], 47, { ap: 0, handheld: 0 }, L3(zh)) })[MINI](); }
    else SH[i][1](k);
    W.camera.near = .05; W.camera.updateProjectionMatrix();
    // garde-fou : la caméra ne doit pas rentrer dans un perso (hors vues subjectives)
    if (zey.bones.head.scale.x > .5) { const cp = W.camera.position; let dmin = 9; for (const p of [zey, wen]) for (const b of Object.values(p.bones)) { b.getWorldPosition(v); dmin = Math.min(dmin, v.distanceTo(cp)); } if (dmin < .22) console.log('DBG camera-dans-perso', t.toFixed(2), dmin.toFixed(2)); }
    if (!maison && F.arbres) { const cp = W.camera.position; for (const [x, z, s] of F.arbres) if (Math.hypot(cp.x - x, cp.z - z) < .35 * s + .3) { console.log('DBG camera-dans-arbre', t.toFixed(2)); break; } }
    { const dd = new URLSearchParams(location.search).get('off'); if (dd) { W.scene.traverse(o => { if (o.isLight) { o.userData.i ??= o.intensity; o.intensity = dd.includes(o.type[0] + o.type[1]) ? 0 : o.userData.i; } }); if (dd.includes('bloom')) W.bloom.strength = 0; } }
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
    if (MINI) return `<defs><linearGradient id="mb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".3" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient></defs><rect y="1150" width="1080" height="770" fill="url(#mb)"/>
        <g transform="rotate(-4 540 1430)" text-anchor="middle" font-family="AN" paint-order="stroke" stroke="#000" stroke-width="24" stroke-linejoin="round"><text x="540" y="1345" font-size="160" fill="#fff">IL IMITE</text><text x="540" y="1545" font-size="205" fill="#ff2a2a">TA MÈRE…</text></g>
        <g transform="translate(540,1632)"><rect x="-290" y="-42" width="580" height="78" rx="39" fill="#ff7a12"/><text y="12" text-anchor="middle" ${MS} font-size="40" fill="#fff">ZEYRO vs LE WENDIGO</text></g>`;   // tout tient dans la zone visible du profil (y 240 → 1680)
    let g = '';
    { const d = t - A_('M1'); if (d >= 0 && d < .1) g += `<rect width="1080" height="1920" fill="#fff" opacity="${.8 * (1 - d / .1)}"/>`;
      if (d >= 0 && d < 1.5) g += `<g opacity="${cl(d * 12) * cl((1.5 - d) * 6)}"><rect x="250" y="250" width="580" height="104" rx="18" fill="#000" opacity=".75"/><text x="540" y="321" text-anchor="middle" ${MS} font-size="52" letter-spacing="4" fill="#fff">UN PEU PLUS TÔT…</text></g>`; }
    for (const i of I) { const d = t - i; if (d > 0 && d < .08) g += `<rect width="1080" height="1920" fill="#fff" opacity=".35"/>`; }
    if (t > A_('W1') && t < A_('W1') + .12) g += `<rect width="1080" height="1920" fill="#ff1010" opacity=".35"/>`;
    if (t >= A_('TITRE') && t < A_('N3')) g += ecranVS(t - A_('TITRE'));
    if (t >= W_('N3', 'gps') - .1 && t < A_('Z1') + 1.2) g += gps(t - W_('N3', 'gps') + .1);
    if (t >= A_('N5') && t < A_('N6')) g += titreNom(t - A_('N5'));
    if (t >= A_('N6') && t < A_('M1b')) g += t < A_('N7') ? carteRegle(t - A_('N6'), 1, 'Si la forêt dit ton nom…', 'tu réponds pas.') : carteRegle(t - A_('N7'), 1, "S'il imite quelqu'un…", 'tu te retournes pas.');
    if (t >= A_('N8') && t < A_('W2')) g += mangaSfx(t, t - A_('N8'), 'ゴゴゴ', { x: 930, y: 420, rot: 8 });
    if (t >= A_('N9') && t < A_('W3')) { const hpR = 1 - (t > I[0] ? .2 : 0) - (t > I[1] ? .2 : 0) - (t > I[2] ? .3 : 0) - (t > tCr ? .3 : 0);
      g += hudFight(t - A_('N9'), { left: 'Zeyro', right: 'Wendigo', hpL: 1, hpR: Math.max(0, hpR), timer: 3 });
      ['1', '2', '3'].forEach((n, j) => { if (t > I[j]) g += hudImpact(t - I[j], n, { y: 640, x: 300 + j * 240, size: 200, dur: j < 2 ? .9 : 1.1, rot: j % 2 ? 8 : -8 }); });
      if (t > tCr) g += hudImpact(t - tCr, 'CRAC !', { y: 560, x: 540, size: 210, dur: .8, rot: -7 });
      if (t > tCr + .75) g += hudAnnounce(t - tCr - .75, 'K.O.', { y: 900, size: 240, dur: 1.6 }); }
    if (t >= A_('N11') - .1 && t < A_('M3')) { const a = prog(t, A_('N11') - .1, A_('N11') + .15) * (1 - prog(t, A_('M3') - .2, A_('M3')));
      g += `<rect width="1080" height="1920" fill="#000" opacity="${a}"/><text x="540" y="980" text-anchor="middle" font-family="SE" font-size="96" fill="#fff" opacity="${a}">3 JOURS PLUS TARD</text>`; }
    if (t >= A_('N12')) { const sl = W_('N12', 'trois'), k = prog(t, sl, sl + .18); g += scoreBar(t < sl ? 2 : 3, 2, { y: 260, slamZ: t < sl ? 1 : 1 + 1.4 * (1 - k) }); }
    if (t >= A_('N13')) g += bouton(t, prog(t, A_('N13'), A_('N13') + .35));
    const titre = t >= A_('TITRE') && t < A_('N3'), carte = t >= A_('N11') - .1 && t < A_('M3');
    if (!titre && !carte) g += subtitlesComedy(t, chunks, 'bottom');
    return g;
  }
  // accroche (2,35 s) : direct au ventre → sa réplique face caméra → uppercut ; le temps réel est renvoyé vers ces moments de l'épisode
  const TE = CL.T0[1], ZJ = W_('Z5', 'j') - .04, accroche = t => t < .6 ? I[0] + (t - .28) * VF : t < 1.25 ? ZJ + t : I[2] + (t - 1.69) * VF;
  const hudAccroche = t => { let g = ''; for (const i of [.28, 1.69]) { const d = t - i; if (d > 0 && d < .07) g += `<rect width="1080" height="1920" fill="#fff" opacity=".4"/>`; } return g + subtitlesComedy(t, chunks, 'bottom'); };
  return { duration: DREEL, render: t => render(!MINI && t < TE ? accroche(t) : T2V(t)), hud: t => !MINI && t < TE ? hudAccroche(t) : hud(T2V(t)) };
}
