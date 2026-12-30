// LÉGENDES vs YANIS — Légende N°01 : Aïcha Kandicha
import * as K from '/engine3d/kit.js';
import { toonCast } from '/engine3d/toon.js';

export async function build({ canvas, timeline: tl }) {
  K.seed(21);
  const W = K.makeWorld({ canvas, exposure: 1.3, hemi: 1.5, ambient: .55, sky: '#0a1226', fog: '#141c34', fogDensity: .022, moon: .7, bloom: .35 });
  K.oued(W, { riverX: -5.6, rockX: 1.3, rockZ: 0 });
  const key = new K.THREE.DirectionalLight('#dfe6ff', 1.2); key.position.set(4, 6, 8); W.scene.add(key);
  const rim = new K.THREE.DirectionalLight('#7fa0ff', .8); rim.position.set(-6, 4, -6); W.scene.add(rim);

  const yanis = toonCast(W, 'yanis');
  const aicha = toonCast(W, 'aicha');
  const monstre = toonCast(W, 'aichaMonstre');
  const aichaShod = toonCast(W, 'aicha', { hooves: true, shod: true, face: { expr: 'sad', iris: '#c48a1a', lips: '#a8283a', lashes: true } });
  // fers à cheval (super)
  const shoes = []; for (let i = 0; i < 4; i++) { const s = new K.THREE.Mesh(new K.THREE.TorusGeometry(.09, .022, 8, 20, Math.PI * 1.5), new K.THREE.MeshToonMaterial({ color: '#cfd4dc', emissive: '#2a2a30' })); W.scene.add(s); shoes.push(s); }

  const C = (k, i = 0) => tl.clips[k][i], B = (k, i = 0) => tl.beats[k][i];
  const word = (clip, w) => { const x = tl.words.find(o => o.clip === clip && o.w.toLowerCase().startsWith(w)); return x ? x.t0 : C(clip); };
  const ROCK_Y = 1.0, YX = 1.3, YZ = 0;
  const AX = -1.4, AZ = -1.4;
  // plans : [début, fin, caméra {pos, look, fov} (début → fin), position sous-titres]
  const P = (pos, look, fov = 40) => ({ pos, look, fov });
  const shots = [
    [0, C('N1'), P([-1.2, 1.9, 1.2], [AX, 1.85, AZ]), P([-1.25, 1.88, .9], [AX, 1.85, AZ], 36), 'bottom'],
    [C('N1'), word('N1', 'mais'), P([4, 2.6, 6], [AX, 1.2, AZ - 2], 44), P([3.4, 2.3, 5], [AX, 1.2, AZ - 2], 42), 'top'],
    [word('N1', 'mais'), word('N1', 'on'), P([AX + .5, .35, AZ + 1.2], [AX, .15, AZ], 34), P([AX + .45, .3, AZ + 1], [AX, .12, AZ], 32), 'top'],
    [word('N1', 'on'), C('S1'), P([-1.2, 1.9, 1], [AX, 1.85, AZ], 34), P([-1.25, 1.88, .8], [AX, 1.85, AZ], 32), 'bottom'],
    [C('S1'), C('N2'), P([0, 2, 6], [0, 1, 0]), P([0, 2, 6], [0, 1, 0]), 'bottom'],
    [C('N2'), C('A2'), P([5, 3, 7], [YX, 2, YZ], 42), P([4.2, 2.8, 6], [YX, 2.2, YZ], 40), 'top'],
    [C('A2'), C('Y1'), P([YX + 1.6, 2.6, YZ + 2.4], [AX, 1.6, AZ], 42), P([YX + 1.4, 2.5, YZ + 2.2], [AX, 1.7, AZ], 40), 'top'],
    [C('Y1'), C('A3'), P([YX + .4, ROCK_Y + 1.95, YZ + 2.9], [YX, ROCK_Y + 1.85, YZ], 30), P([YX + .4, ROCK_Y + 1.95, YZ + 2.7], [YX, ROCK_Y + 1.85, YZ], 30), 'top'],
    [C('A3'), C('N3'), P([AX + .4, 1.95, AZ + 2.1], [AX, 1.85, AZ], 30), P([AX + .35, 1.93, AZ + 1.9], [AX, 1.85, AZ], 30), 'bottom'],
    [C('N3'), C('Y2'), P([AX + .9, 1.6, AZ + 3.2], [AX, 1.5, AZ], 36), P([AX + .9, .45, AZ + 2.6], [AX, .2, AZ], 36), 'top'],
    [C('Y2'), C('A4'), P([YX + .5, ROCK_Y + 1.85, YZ + 3.4], [YX, ROCK_Y + 1.6, YZ], 30), P([YX + .5, ROCK_Y + 1.85, YZ + 3.2], [YX, ROCK_Y + 1.6, YZ], 30), 'top'],
    [C('A4'), C('Y3'), P([AX + .4, 1.95, AZ + 2.0], [AX, 1.85, AZ], 30), P([AX + .4, 1.95, AZ + 1.9], [AX, 1.85, AZ], 30), 'bottom'],
    [C('Y3'), C('N4'), P([YX + .4, ROCK_Y + 1.95, YZ + 2.9], [YX, ROCK_Y + 1.85, YZ], 30), P([YX + .4, ROCK_Y + 1.95, YZ + 2.7], [YX, ROCK_Y + 1.85, YZ], 30), 'top'],
    [C('N4'), C('A5'), P([AX + .6, 2, AZ + 2.2], [AX, 1.7, AZ], 36), P([AX + .6, 2, AZ + 2], [AX, 1.7, AZ], 35), 'bottom'],
    [C('A5'), C('Y4'), P([AX + .3, 1.85, AZ + 1.8], [AX, 1.95, AZ], 32), P([AX + .25, 1.8, AZ + 1.5], [AX, 1.95, AZ], 32), 'bottom'],
    [C('Y4'), C('S2'), P([YX + .4, ROCK_Y + 1.95, YZ + 2.9], [YX, ROCK_Y + 1.85, YZ], 30), P([YX + .4, ROCK_Y + 1.95, YZ + 2.7], [YX, ROCK_Y + 1.85, YZ], 30), 'top'],
    [C('S2'), C('A6'), P([.2, 3.4, 7.5], [-.2, 1.4, -.6], 46), P([-.2, 3.2, 6.8], [-.2, 1.4, -.6], 46), 'bottom'],
    [C('A6'), C('Y5'), P([AX + .3, 1.85, AZ + 1.8], [AX, 1.95, AZ], 32), P([AX + .3, 1.85, AZ + 1.7], [AX, 1.95, AZ], 32), 'bottom'],
    [C('Y5'), C('S3'), P([YX + .5, ROCK_Y + 1.85, YZ + 3.4], [YX, ROCK_Y + 1.6, YZ], 30), P([YX + .5, ROCK_Y + 1.85, YZ + 3.2], [YX, ROCK_Y + 1.6, YZ], 30), 'top'],
    [C('S3'), C('N7'), P([2.5, .6, 4], [AX, 3, AZ], 48), P([2.2, .5, 3.4], [AX, 3.2, AZ], 50), 'bottom'],
    [C('N7'), C('A7'), P([YX + 1.4, ROCK_Y + 1.8, YZ + 2.6], [YX, ROCK_Y + 1.3, YZ], 38), P([YX + 1.2, ROCK_Y + 1.7, YZ + 2.3], [YX, ROCK_Y + 1.2, YZ], 36), 'top'],
    [C('A7'), C('S4'), P([AX + .4, 3, AZ + 2.4], [AX, 3.4, AZ], 40), P([AX + .4, 3, AZ + 2.2], [AX, 3.4, AZ], 38), 'bottom'],
    [C('S4'), C('S5'), P([1.6, 1.3, 6], [AX, .7, AZ], 46), P([1.2, .9, 5], [AX, .4, AZ], 46), 'top'],
    [C('S5'), C('A8'), P([.2, 3.4, 7.5], [-.2, 1.2, -.6], 46), P([.2, 3.6, 8], [-.2, 1.2, -.6], 46), 'bottom'],
    [C('A8'), C('Y7'), P([AX + .5, 1.95, AZ + 2.4], [AX, 1.8, AZ], 34), P([AX + .45, 1.9, AZ + 2.2], [AX, 1.8, AZ], 32), 'top'],
    [C('Y7'), C('A9'), P([YX + 2, 2.4, YZ + 4], [YX, 1.3, YZ - 1], 40), P([YX + 2, 2.4, YZ + 4], [YX + .5, 1.3, YZ - 1], 40), 'top'],
    [C('A9'), C('Y8'), P([AX + .9, .5, AZ + 2.2], [AX, .25, AZ], 36), P([AX + .9, .5, AZ + 1.8], [AX, .25, AZ - .6], 36), 'top'],
    [C('Y8'), C('N8'), P([YX + .3, 1.95, YZ + 2.6], [YX, 1.88, YZ + 1], 30), P([YX + .3, 1.95, YZ + 2.5], [YX, 1.88, YZ + 1], 30), 'top'],
    [C('N8'), B('verdict'), P([6, 4, 9], [AX, 1, AZ - 4], 44), P([5, 3.6, 7], [AX, 1, AZ - 6], 44), 'top'],
    [B('verdict'), 9999, P([3, 2.5, 7], [YX, 1.5, YZ - 2], 42), P([3, 2.5, 6], [YX, 1.5, YZ - 3], 42), 'bottom'],
  ];
  const chunks = buildChunksComedy(tl.words);
  const shotAt = t => shots.find(s => t >= s[0] && t < s[1]) || shots[shots.length - 1];
  const speaking = (clip, t) => { const w = tl.words.find(o => o.clip === clip && t >= o.t0 && t <= o.t1); return !!w; };

  return {
    duration: tl.duration,
    render(t) {
      const sh = shotAt(t), u = Math.min(1, (t - sh[0]) / Math.max(.1, sh[1] - sh[0]));
      // --- Yanis
      const yWalk = t >= C('Y7') && t < C('A9') ? (t - C('Y7')) : (t >= B('verdict') ? (t - B('verdict')) : 0);
      if (t < C('Y7')) { yanis.place(YX, YZ, -.35); yanis.group.position.y = ROCK_Y; }
      else { yanis.place(YX + .4, YZ + .6 - Math.min(yWalk, 3) * .9, Math.PI * .95); yanis.group.position.y = t < C('Y7') + .3 ? ROCK_Y : 0; }
      if (t >= B('verdict')) { yanis.place(YX, YZ - 1 - (t - B('verdict')) * 1.2, Math.PI); yanis.group.position.y = 0; }
      let ym = 'chill';
      if (t < C('Y4') + 1) ym = (t >= C('N2') && t < C('Y4')) ? 'phone' : 'chill';
      if (t >= C('S4') && t < C('S5')) ym = 'punch';
      if ((t >= C('Y7') && t < C('A9')) || t >= B('verdict')) ym = 'walk';
      yanis.pose(t, ym, { p: ((t - C('S4')) * 3) % 1, lookX: (t >= C('Y2') && t < C('A4')) ? .25 : 0, lookY: t >= C('S2') && t < C('S5') ? -.15 : 0 });
      // bulle de chewing-gum : gonfle puis éclate
      const bub = (a, b) => t >= a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) : 0;
      yanis.setBubble(Math.max(bub(C('N2') + 1, C('N2') + 2.6), bub(C('Y5'), C('S3') - .1) * 1.2, t >= B('r1_coup') + .4 && t < B('r1_coup') + 1.6 ? Math.min(2.4, (t - B('r1_coup') - .4) * 2.2) : 0));
      // --- Aïcha (belle / monstre / ferrée)
      const monsterOn = (t >= word('N1', 'on') - .05 && t < word('N1', 'on') + .15) || (t >= B('transfo') && t < C('A8')) || (t >= C('N4') + .3 && t < B('transfo') && Math.floor(t * 12) % 2);
      const shodOn = t >= C('A8');
      aicha.group.visible = !monsterOn && !shodOn; monstre.group.visible = monsterOn && !shodOn; aichaShod.group.visible = shodOn;
      const grow = t >= C('N6') ? Math.min(1, (t - C('N6')) / 1.5) : 0;
      const ko = t >= C('S5') && t < C('A8') ? Math.min(1, (t - C('S5')) * 1.5) : 0;
      aicha.place(AX, AZ, .35); monstre.place(AX, AZ, .35); monstre.group.scale.setScalar(1 + grow * .7);
      monstre.group.rotation.x = -ko * 1.3;
      aicha.pose(t, t < C('A4') ? 'idle' : 'chill', { tilt: -.1 });
      monstre.pose(t, (t >= C('S2') && t < C('S5')) ? 'punch' : 'scream', { p: t >= B('r1_coup') && t < B('r1_coup') + .6 ? (t - B('r1_coup')) * 1.6 : 0 });
      if (shodOn) { const walking = t >= C('A9') - .2 && t < C('Y8'); const wz = walking ? (t - C('A9')) * .5 : (t >= C('N8') ? (t - C('N8')) * 1.2 : 0); aichaShod.place(AX, AZ - wz, t >= C('N8') ? Math.PI : .35); aichaShod.pose(t, walking || t >= C('N8') ? 'walk' : 'chill', { tilt: .15 }); }
      // fers à cheval : sortent de la sacoche puis vont sur les sabots
      shoes.forEach((s, i) => { const on = t >= C('N7') + 2 && t < C('S5'); s.visible = on; const p = t >= C('S4') ? Math.min(1, (t - C('S4') - i * .45) * 2) : 0;
        const from = new K.THREE.Vector3(YX + .2 + i * .08, ROCK_Y + 1.1 + Math.sin(t * 3 + i) * .05, YZ + .3), to = new K.THREE.Vector3(AX + (i % 2 ? .12 : -.12) * (1 + grow * .7), .05, AZ + (i < 2 ? .1 : -.1));
        s.position.lerpVectors(from, to, p); s.rotation.set(t * 2 + i, i, 0); });
      // caméra
      const [, , a, b] = sh; const L = (p, q) => p.map((v, k) => v + (q[k] - v) * (u * u * (3 - 2 * u)));
      W.camera.position.set(...L(a.pos, b.pos)); const lk = L(a.look, b.look); W.camera.lookAt(lk[0], lk[1], lk[2]);
      W.camera.fov = a.fov + (b.fov - a.fov) * u; W.camera.updateProjectionMatrix();
      const shake = (t >= C('A5') && t < C('A5') + 1.2) || (t >= C('S5') && t < C('S5') + .5) ? .05 : 0;
      if (shake) W.camera.position.x += Math.sin(t * 90) * shake;
      W.render(t);
    },
    hud(t) {
      const sh = shotAt(t); let g = '';
      if (t >= C('S1') && t < C('N2')) return hudSting(t - C('S1'), 1, { hero: 'Yanis', dur: C('N2') - C('S1') });
      if (t >= B('verdict') && t < C('Y9')) g += hudVerdict(t, t - B('verdict'), { hero: 'Yanis', legend: 'Aïcha Kandicha', note: 2, comment: 'Bonnes chaussures maintenant.', stamp: 'FERRÉE' });
      // combat
      if (t >= C('S2') && t < C('A8')) {
        let hpA = 1, hpY = 1, sup = 0;
        if (t >= B('r1_coup') + 1.5) { hpA = .9; sup = .3; }
        if (t >= C('N6') + 1.2) { hpY = .7; sup = .6; }
        if (t >= C('N7') + 2) sup = Math.min(1, .6 + (t - C('N7') - 2) * .3);
        if (t >= C('S4')) sup = 1 - Math.min(1, (t - C('S4')) * .4);
        if (t >= B('super')) hpA = Math.max(0, .9 - (t - B('super')) * 1.5);
        g += hudFightSuper(t, t - C('S2'), { left: 'Yanis', right: 'Aïcha Kandicha', hpL: hpY, hpR: hpA, super: sup, timer: Math.max(0, 99 - Math.floor(t - C('S2'))) });
      }
      const ann = (k, txt, o) => { const t0 = typeof k === 'number' ? k : C(k); return t >= t0 && t < t0 + (o?.dur || 1.4) ? hudAnnounce(t - t0, txt, o) : ''; };
      g += ann('S2', 'ROUND 1') + ann(C('S2') + 1.1, 'FIGHT !', { color: '#ff2d3c' }) + ann('S3', 'ROUND 2') + ann(C('S3') + 1.1, 'FIGHT !', { color: '#ff2d3c' });
      g += ann(B('r1_coup') + .3, 'MISS', { size: 120, color: '#fff', y: 700 }) + ann(B('r1_coup') + 1.5, '-10', { size: 140, color: '#ff2d3c', y: 620, x: 760 });
      g += ann(C('N6') + 1.2, '-30', { size: 140, color: '#ff2d3c', y: 620, x: 300 });
      g += ann('S4', 'SUPER : SACOCHE !', { size: 120, color: '#3ab8ff', dur: 1.6 });
      for (let i = 0; i < 4; i++) g += ann(C('Y6') + .2 + i * .55, 'CLANG !', { size: 110, color: '#fff', x: 300 + (i % 2) * 480, y: 560 + i * 120, rot: i % 2 ? 10 : -10, dur: .9 });
      g += ann(B('super') + .4, 'COMBO x4', { size: 110, color: '#ffd02a', y: 1080 }) + ann(B('super') + 1.2, 'CRITIQUE -100', { size: 100, color: '#ff2d3c', y: 1220, dur: 1.6 });
      g += ann('S5', 'K.O.', { size: 260, color: '#ff2d3c', dur: 1.3 }) + ann('S6', 'YANIS WINS', { size: 150, dur: 1.6 });
      if (t >= C('A5') && t < C('Y4')) g += mangaSfx(t, t - C('A5'), 'ゴゴゴ', { x: 930, y: 360, rot: 8 });
      if (t >= C('S4') && t < C('S5')) g += speedLines(t, .8);
      for (let i = 0; i < 3; i++) g += ann(C('A9') + .3 + i * .5, 'CLAC', { size: 90, color: '#fff', x: 380 + i * 160, y: 760 - i * 40, rot: -6 + i * 6, dur: .7 });
      g += subtitlesComedy(t, chunks, sh[4]);
      return g;
    },
  };
}
