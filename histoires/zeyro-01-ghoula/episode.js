// ZEYRO vs LES LÉGENDES — Ép. 1 : LA GHOULA (≈ 84 s, 1080×1920, 30 i/s)
// Le montage suit build/timeline.json (voix ElevenLabs de l'utilisateur) : chaque plan démarre sur une réplique.
// usage : node histoires/zeyro-01-ghoula/episode.js              → build/video.mp4 (sans son)
//         node histoires/zeyro-01-ghoula/episode.js 0.3 12 45    → PNG de contrôle build/png/<t>.png
'use strict';
const path = require('path');
const C = require('../../personnages/communs');
const { f, clamp, lerp, easeIn, easeOut, easeInOut, hash } = C;
const D = require('../../decors/decors3d');
const { heros } = require('../../personnages/heros');
const { ghoula } = require('../../personnages/ghoula');
const { femmeBled, sabot } = require('../../personnages/femmeBled');
const { video, png } = require('../../demo/rendu');
const TL = require('./build/timeline.json');
const ENV = require('./build/env.json');

const CL = TL.clips, DUR = TL.duration;
const A = c => CL[c][0], B = c => CL[c][1];
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z'-]/g, '');
function W(c, s, n = 0) {
  const ws = TL.words.filter(w => w.clip === c && norm(w.w) === norm(s));
  if (!ws.length) throw new Error(`mot introuvable ${c}/${s}`);
  return ws[Math.min(n, ws.length - 1)].t0;
}
const k01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const env = t => ENV[Math.round(t * 30)] || 0;
const parle = (t, c) => (t >= A(c) - .03 && t <= B(c) + .05 ? clamp(env(t) * 1.25, 0, 1) : 0);
const FONT = `font-family="Inter Display, Inter, sans-serif" font-weight="900"`;
const zoomSur = (svg, cx, cy, s, rot = 0) => `<g transform="translate(${f(cx)},${f(cy)}) rotate(${f(rot)}) scale(${f(s)}) translate(${f(-cx)},${f(-cy)})">${svg}</g>`;

// ---------- lumière des persos 2D (teinte de la scène + liseré) ----------
function lum(id, svg, o = {}) {
  const [r, g, b] = o.teinte || [.72, .76, .98], dx = o.dx ?? -7, rim = o.rim || '#c0ccff';
  return `<defs><filter id="${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
    <feColorMatrix in="SourceGraphic" values="${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0" result="c"/>
    <feOffset in="SourceAlpha" dx="${dx}" dy="${f(-Math.abs(dx) * .4)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/>
    <feGaussianBlur in="e" stdDeviation="${f(Math.abs(dx) * .45)}" result="eb"/><feFlood flood-color="${rim}" flood-opacity="${o.op ?? .9}"/>
    <feComposite in2="eb" operator="in" result="ri"/><feComposite in="ri" in2="SourceAlpha" operator="in" result="ri2"/>
    <feMerge><feMergeNode in="c"/><feMergeNode in="ri2"/></feMerge></filter></defs><g filter="url(#${id})">${svg}</g>`;
}
const flouG = (id, s, svg) => `<defs>${C.flou(id, s)}</defs><g filter="url(#${id})">${svg}</g>`;
const NUIT = { teinte: [.7, .76, 1], rim: '#c8d4ff', dx: -8 };
const CHAUD = { teinte: [1.02, .86, .7], rim: '#ffb46a', dx: 8 };

// fonds flous (profondeur de champ très courte) pour les gros plans
const fondDesert = (t, id, x = 0, cy = 1000) => D.scene('desert', t, { x, y: 1.5, z: 0, f: 1100, cy, focus: .6, ouverture: 2.4 }, { id, acteurs: [] });
const fondBledNuit = (t, id, x = .2) => D.scene('bled', t, { x, y: 1.6, z: 0, f: 1100, cy: 950, focus: .6, ouverture: 2.2 }, { id, heure: 'nuit', acteurs: [] });

// =====================================================================
//  ÉLÉMENTS DESSINÉS
// =====================================================================
// téléphone tenu en main (vue 1re personne) ; o.ecran : 'reseau' | 'appel'
function telephone(x, y, s, rot, t, o = {}) {
  const w = 300 * s, h = 620 * s, r = 44 * s, sx = -w / 2, sy = -h / 2, b = o.barres ?? 1;
  let ecran = '';
  if (o.ecran === 'appel') {
    ecran = `<text x="0" y="${f(-120 * s)}" text-anchor="middle" ${FONT} font-size="${f(34 * s)}" fill="#cfd6e6">appel entrant…</text>
      <circle cx="0" cy="${f(-20 * s)}" r="${f(62 * s)}" fill="#3a4466"/><path d="M${f(-30 * s)},${f(20 * s)} q${f(30 * s)},${f(-70 * s)} ${f(60 * s)},0" fill="#9aa6c8"/><circle cx="0" cy="${f(-38 * s)}" r="${f(24 * s)}" fill="#9aa6c8"/>
      <text x="0" y="${f(90 * s)}" text-anchor="middle" ${FONT} font-size="${f(58 * s)}" fill="#fff">MAMAN</text>
      <path d="M${f(14 * s)},${f(100 * s)}" />
      ${Array.from({ length: 13 }, (_, i) => { const a = (14 + 26 * Math.abs(Math.sin(t * 9 + i * 1.3))) * s; return `<rect x="${f((-96 + i * 16) * s)}" y="${f(150 * s - a / 2)}" width="${f(8 * s)}" height="${f(a)}" rx="${f(4 * s)}" fill="#ff4a4a"/>`; }).join('')}
      <circle cx="${f(-80 * s)}" cy="${f(240 * s)}" r="${f(34 * s)}" fill="#e23030"/><circle cx="${f(80 * s)}" cy="${f(240 * s)}" r="${f(34 * s)}" fill="#2ac060"/>`;
  } else {
    ecran = `<text x="0" y="${f(-150 * s)}" text-anchor="middle" ${FONT} font-size="${f(92 * s)}" fill="#fff">00:04</text>
      <text x="0" y="${f(-100 * s)}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="${f(24 * s)}" fill="#c8cfe0">samedi 21 décembre</text>
      <rect x="${f(-118 * s)}" y="${f(40 * s)}" width="${f(236 * s)}" height="${f(86 * s)}" rx="${f(20 * s)}" fill="#ffffff" opacity=".14"/>
      <text x="0" y="${f(78 * s)}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="${f(24 * s)}" fill="#fff">Recherche de réseau…</text>
      <text x="0" y="${f(108 * s)}" text-anchor="middle" font-family="Inter" font-weight="500" font-size="${f(20 * s)}" fill="#c8cfe0">Appels d'urgence uniquement</text>`;
  }
  const barres = [0, 1, 2, 3].map(i => `<rect x="${f(sx + 30 * s + i * 11 * s)}" y="${f(sy + 46 * s - (6 + i * 5) * s)}" width="${f(7 * s)}" height="${f((6 + i * 5) * s)}" rx="${f(1.5 * s)}" fill="#fff" opacity="${i < b ? 1 : .28}"/>`).join('');
  const pid = 'tel' + (o.id || 0);
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})"><defs>
      ${C.lineaire(pid + 'e', [[0, '#1b2a52'], [.55, '#3a2250'], [1, '#0b0d18']])}${C.radial(pid + 'g', [[0, '#9ab8ff', .35], [1, '#9ab8ff', 0]])}</defs>
    <ellipse cx="0" cy="0" rx="${f(w * 1.1)}" ry="${f(h * .8)}" fill="url(#${pid}g)"/>
    <path d="M${f(w * .42)},${f(h * .5)} C${f(w * .9)},${f(h * .55)} ${f(w * 1.1)},${f(h * .9)} ${f(w * 1.2)},${f(h * 1.4)} L${f(-w * .5)},${f(h * 1.4)} C${f(-w * .5)},${f(h * .9)} ${f(-w * .3)},${f(h * .55)} ${f(-w * .2)},${f(h * .45)}Z" fill="#c08a5e" stroke="#3a2010" stroke-width="${f(3 * s)}"/>
    <rect x="${f(sx)}" y="${f(sy)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="#0c0c10" stroke="#3a3c44" stroke-width="${f(4 * s)}"/>
    <rect x="${f(sx + 12 * s)}" y="${f(sy + 12 * s)}" width="${f(w - 24 * s)}" height="${f(h - 24 * s)}" rx="${f(r - 10 * s)}" fill="url(#${pid}e)"/>
    <rect x="${f(-40 * s)}" y="${f(sy + 22 * s)}" width="${f(80 * s)}" height="${f(22 * s)}" rx="${f(11 * s)}" fill="#000"/>
    ${barres}<text x="${f(sx + 82 * s)}" y="${f(sy + 46 * s)}" font-family="Inter" font-weight="700" font-size="${f(18 * s)}" fill="#fff">${b ? 'E' : 'SOS'}</text>
    <rect x="${f(-sx - 66 * s)}" y="${f(sy + 30 * s)}" width="${f(40 * s)}" height="${f(17 * s)}" rx="${f(4 * s)}" fill="none" stroke="#fff" stroke-width="${f(2 * s)}"/><rect x="${f(-sx - 63 * s)}" y="${f(sy + 33 * s)}" width="${f(9 * s)}" height="${f(11 * s)}" fill="#ff4040"/>
    ${ecran}
    <path d="M${f(sx - 18 * s)},${f(h * .05)} q${f(-30 * s)},${f(60 * s)} ${f(-6 * s)},${f(150 * s)} q${f(60 * s)},${f(30 * s)} ${f(70 * s)},${f(-40 * s)} q${f(-14 * s)},${f(-80 * s)} ${f(-64 * s)},${f(-110 * s)}Z" fill="#c99a6a" stroke="#3a2010" stroke-width="${f(3 * s)}"/>
    ${[0, 1, 2].map(i => `<rect x="${f(-sx - 14 * s)}" y="${f(h * (.02 + i * .12))}" width="${f(46 * s)}" height="${f(56 * s)}" rx="${f(22 * s)}" fill="#b9885a" stroke="#3a2010" stroke-width="${f(3 * s)}"/>`).join('')}
    <path d="M${f(-w * .5)},${f(h * 1.4)} L${f(-w * .62)},${f(h * .78)} Q${f(w * .3)},${f(h * .62)} ${f(w * 1.25)},${f(h * .9)} L${f(w * 1.35)},${f(h * 1.4)}Z" fill="#17181d" stroke="#000" stroke-width="${f(3 * s)}"/>
    <path d="M${f(-w * .58)},${f(h * .86)} Q${f(w * .3)},${f(h * .7)} ${f(w * 1.28)},${f(h * .97)}" stroke="#d8641a" stroke-width="${f(16 * s)}" fill="none"/></g>`;
}

// pelle
function pelle(x, y, s, rot, o = {}) {
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})"><defs>${C.lineaire('pl' + (o.id || 0), [[0, '#5a6068'], [.45, '#c8ccd2'], [1, '#3a3e44']], 0, 0, 1, 0)}${C.lineaire('pb' + (o.id || 0), [[0, '#8a5a30'], [.5, '#b07a44'], [1, '#5a3a1e']], 0, 0, 1, 0)}</defs>
    <rect x="${f(-14 * s)}" y="${f(-760 * s)}" width="${f(28 * s)}" height="${f(700 * s)}" rx="${f(12 * s)}" fill="url(#pb${o.id || 0})" stroke="#2a1606" stroke-width="${f(3 * s)}"/>
    <path d="M${f(-50 * s)},${f(-800 * s)} h${f(100 * s)} v${f(24 * s)} h${f(-100 * s)}Z M${f(-34 * s)},${f(-800 * s)} q${f(34 * s)},${f(-60 * s)} ${f(68 * s)},0" fill="#2a2a2e" stroke="#000" stroke-width="${f(4 * s)}"/>
    <path d="M${f(-24 * s)},${f(-80 * s)} L${f(24 * s)},${f(-80 * s)} L${f(26 * s)},${f(-40 * s)} L${f(-26 * s)},${f(-40 * s)}Z" fill="#3a3e44" stroke="#000" stroke-width="${f(3 * s)}"/>
    <path d="M${f(-110 * s)},${f(-40 * s)} L${f(110 * s)},${f(-40 * s)} L${f(100 * s)},${f(170 * s)} Q0,${f(260 * s)} ${f(-100 * s)},${f(170 * s)}Z" fill="url(#pl${o.id || 0})" stroke="#111" stroke-width="${f(4 * s)}"/>
    <path d="M${f(-70 * s)},${f(-20 * s)} L${f(-62 * s)},${f(170 * s)}" stroke="#fff" stroke-width="${f(6 * s)}" opacity=".35"/>
    ${o.sale ? `<path d="M${f(-104 * s)},${f(110 * s)} Q0,${f(140 * s)} ${f(104 * s)},${f(100 * s)} L${f(100 * s)},${f(170 * s)} Q0,${f(260 * s)} ${f(-100 * s)},${f(170 * s)}Z" fill="#7a5a3a" opacity=".7"/>` : ''}</g>`;
}

// main + manche de sweat (vue 1re personne), s = côté (-1 gauche / 1 droite), ang = orientation de l'avant-bras
function bras1P(x, y, s, ang, ech = 1) {
  const u = ech;
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)}) scale(${f(s * u)},${f(u)})">
    <path d="M-95,40 L-120,700 L120,700 L95,40 Q0,0 -95,40Z" fill="#17181d" stroke="#000" stroke-width="4"/>
    <path d="M-104,240 L-112,700" stroke="#d8641a" stroke-width="22"/>
    <path d="M-92,50 Q0,22 92,50 L92,90 Q0,64 -92,90Z" fill="#0e0f12"/>
    <path d="M-62,40 C-80,-40 -70,-130 -30,-160 L40,-170 C75,-150 85,-80 70,40Z" fill="#c08a5e" stroke="#3a2010" stroke-width="4"/>
    ${[-48, -18, 12, 40].map((dx, i) => `<rect x="${dx - 15}" y="${-215 + Math.abs(i - 1.5) * 12}" width="30" height="${70 - Math.abs(i - 1.5) * 8}" rx="15" fill="#b9885a" stroke="#3a2010" stroke-width="4"/>`).join('')}
    <path d="M-62,-40 q-46,-30 -52,-90 q20,-10 36,10 q10,40 30,50Z" fill="#c99a6a" stroke="#3a2010" stroke-width="4"/></g>`;
}

// mur du bled + porte bleue de Mémé (plan par-dessus l'épaule) ; heure 'crepuscule' | 'nuit'
function porteMeme(t, heure, contenuPorte, o = {}) {
  const nuit = heure === 'nuit', id = 'pm' + (o.id || 0);
  const mur = nuit ? [['#2c2e48', 0], ['#191a2c', 1]] : [['#d39a68', 0], ['#9a5c40', 1]];
  let s = `<defs>${C.lineaire(id + 'm', mur.map(([c, k]) => [k, c]))}${C.radial(id + 'in', [[0, '#ffd890'], [.45, '#e08a40'], [1, '#5a2410']], { cx: .5, cy: .35, r: .8 })}
    ${C.radial(id + 'sp', [[0, '#ffb060', nuit ? .55 : .3], [1, '#ffb060', 0]], { cx: .5, cy: 0, r: 1 })}${C.lineaire(id + 'ciel', [[0, '#2a1440'], [.6, '#c0506a'], [1, '#ffb070']])}${C.flou(id + 'f6', 6)}</defs>`;
  s += `<rect width="1080" height="1920" fill="url(#${id}m)"/>`;
  // ciel + acrotère en haut
  s += `<rect width="1080" height="250" fill="${nuit ? '#05060e' : `url(#${id}ciel)`}"/>${nuit ? Array.from({ length: 30 }, (_, i) => `<circle cx="${f(hash(i, 3) * 1080)}" cy="${f(hash(i, 4) * 230)}" r="${f(1 + hash(i, 5) * 2)}" fill="#fff" opacity="${f(.4 + .5 * hash(i, 6))}"/>`).join('') : ''}
    <path d="M-20,250 L1100,250 L1100,200 L760,200 L760,170 L1100,170 L1100,150 L-20,150Z" fill="${nuit ? '#1c1d30' : '#b87a50'}"/><rect x="-20" y="245" width="1120" height="16" fill="#000" opacity=".25"/>
    <path d="M840,150 q20,-80 10,-150 M850,80 q60,-30 110,-10 M850,60 q-40,-40 -100,-30 M852,40 q50,-60 100,-60" stroke="#0a0a10" stroke-width="10" fill="none" opacity="${nuit ? .9 : .7}"/>`;
  // crépi : taches, fissures, soubassement sale
  for (let i = 0; i < 26; i++) s += `<ellipse cx="${f(hash(i, 11) * 1080)}" cy="${f(260 + hash(i, 12) * 1500)}" rx="${f(20 + hash(i, 13) * 90)}" ry="${f(12 + hash(i, 14) * 40)}" fill="#000" opacity="${f(.04 + hash(i, 15) * .06)}"/>`;
  s += `<path d="M90,420 l30,80 l-12,60 l40,90 M980,700 l-26,70 l20,50 l-30,110" stroke="#000" stroke-width="3" fill="none" opacity=".35"/>
    <rect x="0" y="1560" width="1080" height="360" fill="#000" opacity=".22"/>`;
  // embrasure + intérieur
  s += `<rect x="290" y="500" width="500" height="1060" fill="url(#${id}in)"/>${contenuPorte || ''}
    <path d="M290,500 L790,500 L790,1560 L760,1560 L760,530 L320,530 L320,1560 L290,1560Z" fill="#000" opacity=".35"/>
    <path d="M250,460 L830,460 L830,500 L250,500Z" fill="${nuit ? '#2a2c44' : '#c88e5e'}" stroke="#000" stroke-opacity=".4" stroke-width="3"/>
    <path d="M790,500 L900,470 L900,1600 L790,1560Z" fill="#1f5fa8" stroke="#0a1a30" stroke-width="5"/>
    ${[0, 1, 2, 3].map(i => `<path d="M${800 + i * 25},${f(505 - i * 7)} L${800 + i * 25},${f(1562 + i * 9)}" stroke="#0a1a30" stroke-width="3" opacity=".5"/>`).join('')}
    <circle cx="815" cy="1060" r="12" fill="#c8a040" stroke="#000" stroke-width="3"/>
    <rect x="270" y="1556" width="540" height="40" fill="${nuit ? '#3a3c52' : '#d8b08a'}" stroke="#000" stroke-opacity=".4" stroke-width="3"/>
    <path d="M270,1596 L810,1596 L1000,1920 L80,1920Z" fill="url(#${id}sp)"/>`;
  // ampoule au-dessus de la porte (nuit)
  if (nuit) s += `<circle cx="540" cy="430" r="${f(90 + Math.sin(t * 13) * 3)}" fill="#ffcf80" opacity=".18" filter="url(#${id}f6)"/><circle cx="540" cy="430" r="16" fill="#fff2c0"/>`;
  return s;
}

// TGP du verrou (intérieur de la porte bleue) ; tour : 0..2
function verrou(tour) {
  const ang = tour * 360, pene = Math.min(2, tour) * 46;
  let s = `<defs>${C.lineaire('vb', [[0, '#1e5aa0'], [1, '#123a70']], 0, 0, 1, 0)}${C.lineaire('vm', [[0, '#4a4a50'], [.5, '#7a7a82'], [1, '#2a2a2e']])}${C.radial('vl', [[0, '#ffc070', .45], [1, '#ffc070', 0]], { cx: .2, cy: .3, r: .9 })}</defs>
    <rect width="1080" height="1920" fill="url(#vb)"/>`;
  for (let i = 0; i < 7; i++) s += `<rect x="${i * 160}" y="0" width="160" height="1920" fill="#000" opacity="${f(.05 + hash(i, 2) * .08)}"/><path d="M${i * 160},0 L${i * 160},1920" stroke="#06152a" stroke-width="6"/>`;
  for (let i = 0; i < 40; i++) s += `<path d="M${f(hash(i, 7) * 1080)},${f(hash(i, 8) * 1920)} l${f(10 + hash(i, 9) * 40)},${f(-4 + hash(i, 10) * 8)}" stroke="#d8e8ff" stroke-width="3" opacity=".18"/>`;   // peinture écaillée
  s += `<rect x="250" y="700" width="560" height="380" rx="18" fill="url(#vm)" stroke="#0a0a0c" stroke-width="8"/>
    ${[[280, 730], [780, 730], [280, 1050], [780, 1050]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#2a2a2e" stroke="#9a9aa2" stroke-width="3"/>`).join('')}
    <rect x="${810 - 40 + pene}" y="840" width="230" height="90" rx="8" fill="#8a8a92" stroke="#000" stroke-width="6"/>
    <rect x="${f(990)}" y="820" width="90" height="130" fill="#26262a" stroke="#000" stroke-width="6"/>
    <g transform="translate(470,890) rotate(${f(ang)})">
      <circle r="44" fill="#141416"/><rect x="-14" y="-30" width="28" height="70" rx="6" fill="#0a0a0a"/>
      <rect x="-14" y="-260" width="28" height="240" fill="#c8a24a" stroke="#4a3410" stroke-width="4"/>
      <path d="M0,-260 m-80,0 a80,80 0 1,0 160,0 a80,80 0 1,0 -160,0 M0,-260 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" fill="#d8b050" fill-rule="evenodd" stroke="#4a3410" stroke-width="5"/>
      <path d="M-50,-300 q30,-30 70,-10" stroke="#fff6c0" stroke-width="8" fill="none" opacity=".6"/></g>
    <rect width="1080" height="1920" fill="url(#vl)"/>`;
  return s;
}

// carrelage en perspective + bas de robe + sabots qui avancent (clac clac clac)
function carrelage(t, clacs) {
  const cy = 520, fo = 900, h = 1.0;
  let s = `<defs>${C.lineaire('cr0', [[0, '#1a0c06'], [1, '#4a2410']])}${C.radial('crl', [[0, '#ffc070', .55], [1, '#ffc070', 0]], { cx: .5, cy: .1, r: 1 })}${C.flou('crf', 8)}</defs><rect width="1080" height="1920" fill="url(#cr0)"/>`;
  const cols = ['#1d5c8c', '#e6dcc4', '#b0402c', '#e6dcc4'];
  for (let j = 0; j < 22; j++) {
    const z0 = .6 + j * .35, z1 = z0 + .35, y0 = cy + fo * h / z1, y1 = cy + fo * h / z0;
    if (y0 > 1920) continue;
    for (let i = -14; i < 14; i++) {
      const X0 = i * .35, X1 = X0 + .35, p = [[540 + fo * X0 / z0, y1], [540 + fo * X1 / z0, y1], [540 + fo * X1 / z1, y0], [540 + fo * X0 / z1, y0]];
      if (p[1][0] < -100 || p[0][0] > 1180) continue;
      const c = cols[(i + j * 2 + 40) % 4], ins = (i + j) % 2 === 0;
      s += `<path d="${C.poly(p)}" fill="${c}" stroke="#2a1a10" stroke-width="${f(clamp(30 / z0, 2, 12))}"/>`;
      if (ins) { const m = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2], r = (p[1][0] - p[0][0]) * .22; s += `<path d="M${f(m[0])},${f(m[1] - r * .5)} L${f(m[0] + r)},${f(m[1])} L${f(m[0])},${f(m[1] + r * .5)} L${f(m[0] - r)},${f(m[1])}Z" fill="#d8a020" opacity=".85"/>`; }
    }
  }
  s += `<rect width="1080" height="1920" fill="url(#crl)"/><rect width="1080" height="1920" fill="#000" opacity=".15"/>`;
  // pas : chaque clac pose un sabot ; avance de la robe
  const n = clacs.filter(c => t >= c).length, kp = clacs.map(c => k01(t, c - .22, c));
  const av = n * 70 + kp.reduce((a, k, i) => a + (i === n ? easeInOut(k) * 70 : 0), 0);
  const ys = [1330, 1330], xs = [380, 720];
  let sab = '';
  for (const q of [0, 1]) {
    const mien = [0, 1, 2].filter(i => i % 2 === q);
    let lift = 0; for (const i of mien) { const k = kp[i]; if (k > 0 && k < 1) lift = Math.sin(k * Math.PI) * 90; }
    const pos = mien.filter(i => t >= clacs[i]).length;
    const y = ys[q] + 60 + pos * 50 - lift + av * .15, x = xs[q];
    sab += `<ellipse cx="${x}" cy="${f(ys[q] + 64 + pos * 50 + av * .15)}" rx="230" ry="34" fill="#000" opacity="${f(.55 - lift / 300)}" filter="url(#crf)"/>${sabot(x, y, 640, q ? 1 : -1)}`;
  }
  const robeY = 900 + av * .15;
  const robe = `<path d="M180,-50 L900,-50 L960,${f(robeY)} Q540,${f(robeY + 60)} 120,${f(robeY)}Z" fill="#c08a1a" stroke="#1a0c06" stroke-width="6"/>
    <path d="M128,${f(robeY - 90)} Q540,${f(robeY - 30)} 952,${f(robeY - 90)} L960,${f(robeY)} Q540,${f(robeY + 60)} 120,${f(robeY)}Z" fill="#a82a1c"/>
    <path d="M${Array.from({ length: 30 }, (_, i) => `${f(128 + i * 28.5)},${f(robeY - 60 + (i % 2 ? -18 : 18) + Math.sin(i / 29 * Math.PI) * 30)}`).join(' L')}" stroke="#f0e0b0" stroke-width="7" fill="none"/>
    <path d="M300,-50 Q330,${f(robeY * .5)} 280,${f(robeY - 100)} M700,-50 Q680,${f(robeY * .5)} 740,${f(robeY - 100)}" stroke="#000" stroke-width="10" opacity=".25" fill="none"/>`;
  return s + sab + robe;
}

// grotte + cage (post-générique)
function grotte(t, contenu, push) {
  let s = `<defs>${C.radial('gt', [[0, '#ff9a40', .9], [.35, '#8a3a14', .6], [1, '#0a0605', 1]], { cx: .25, cy: .35, r: .9 })}${C.lineaire('bar', [[0, '#1a1210'], [.4, '#6a4a36'], [.6, '#3a2a20'], [1, '#0a0806']], 0, 0, 1, 0)}${C.flou('gtf', 3)}${C.flou('gtf2', 14)}</defs>
    <rect width="1080" height="1920" fill="#0c0806"/><rect width="1080" height="1920" fill="url(#gt)" opacity="${f(.85 + .15 * Math.sin(t * 17) * Math.sin(t * 7))}"/>`;
  for (let i = 0; i < 14; i++) { const pts = Array.from({ length: 7 }, (_, k) => { const a = k / 7 * Math.PI * 2; return [hash(i, 1) * 1080 + Math.cos(a) * (80 + hash(i * 7 + k, 2) * 120), hash(i, 3) * 1920 + Math.sin(a) * (60 + hash(i * 7 + k, 4) * 100)]; }); s += `<path d="${C.lisse(pts)}" fill="#000" opacity="${f(.15 + hash(i, 5) * .25)}"/>`; }
  s += `<path d="M120,1700 q30,-20 60,0 l120,-10 q30,-20 50,10 M700,1760 q20,-40 60,-20 q20,30 -10,40Z" stroke="#d8ccb0" stroke-width="16" fill="none" stroke-linecap="round" opacity=".6"/>`;
  s += contenu;
  // barreaux au premier plan (flous)
  let bars = '';
  for (let i = 0; i < 6; i++) { const x = -40 + i * 230; bars += `<rect x="${x}" y="-50" width="62" height="2020" fill="url(#bar)"/>`; }
  bars += `<rect x="-50" y="260" width="1180" height="56" fill="url(#bar)"/><rect x="-50" y="1640" width="1180" height="56" fill="url(#bar)"/>`;
  return s + zoomSur(`<g filter="url(#gtf)">${bars}</g>`, 540, 960, 1 + push * .9);
}

// fiche RECHERCHÉE الغولة
function affiche(t, k) {
  const ph = [W('N2', 'tous'), W('N2', 'visages'), W('N2', 'trois')];
  const a1 = k01(t, ph[0] - .1, ph[0] + .25), a2 = k01(t, ph[1], ph[1] + .3);
  const port = `<g clip-path="url(#afc)">
      <rect x="-250" y="-290" width="500" height="430" fill="#3a2e22"/>
      <g opacity="${f(1 - a1)}">${femmeBled(0, 210, 1.15, t, { id: 31, age: 'jeune', expr: 'sourire', vent: .3 })}</g>
      <g opacity="${f(a1 * (1 - a2))}">${femmeBled(0, 210, 1.15, t, { id: 32, age: 'vieille', expr: 'douce' })}</g>
      <g opacity="${f(a2)}">${ghoula(0, 220, 1.0, t, { id: 33, vue: 'buste', open: .5, tremble: .2 })}</g></g>`;
  return `<defs>${C.lineaire('afp', [[0, '#e8d6a8'], [1, '#c4a46c']])}<clipPath id="afc"><rect x="-250" y="-290" width="500" height="430"/></clipPath>${C.radial('afv', [[0, '#000', 0], [1, '#3a1e08', .55]])}</defs>
    <g transform="translate(540,${f(960 + (1 - easeOut(k)) * 1400)}) rotate(${f(-3 + (1 - easeOut(k)) * 12)}) scale(1.08)">
      <rect x="-370" y="-560" width="740" height="1080" fill="#000" opacity=".5" transform="translate(16,20)"/>
      <rect x="-370" y="-560" width="740" height="1080" fill="url(#afp)"/><rect x="-370" y="-560" width="740" height="1080" fill="url(#afv)"/>
      <text x="0" y="-440" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="86" fill="#2a1408" letter-spacing="2">RECHERCHÉE</text>
      <rect x="-300" y="-420" width="600" height="8" fill="#2a1408"/>
      <g transform="translate(0,-60)">${port}<rect x="-250" y="-290" width="500" height="430" fill="none" stroke="#2a1408" stroke-width="10"/></g>
      <text x="0" y="230" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="130" fill="#8a1010">الغولة</text>
      <text x="0" y="320" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="66" fill="#2a1408">LA GHOULA</text>
      <text x="0" y="390" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="38" fill="#3a2010">Sahara · Algérie</text>
      <text x="0" y="470" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="30" fill="#8a1010">NE PAS RÉPONDRE · NE PAS REGARDER</text>
      <circle cx="-330" cy="-520" r="14" fill="#8a8a8a" stroke="#333" stroke-width="3"/><circle cx="330" cy="-520" r="14" fill="#8a8a8a" stroke="#333" stroke-width="3"/></g>`;
}

// =====================================================================
//  HUD : cartes RÈGLE, score, titre, bouton commentaire, sous-titres
// =====================================================================
function tampon(ok, k) {
  const s = lerp(2.6, 1, easeOut(k)), c = ok ? '#22d36a' : '#ff2626';
  return `<g transform="translate(840,0) rotate(${ok ? -12 : 12}) scale(${f(s)})" opacity="${f(clamp(k * 3, 0, 1))}">
    <circle r="86" fill="${c}" stroke="#fff" stroke-width="10"/>
    ${ok ? `<path d="M-42,2 L-12,34 L46,-34" stroke="#fff" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M-34,-34 L34,34 M34,-34 L-34,34" stroke="#fff" stroke-width="22" stroke-linecap="round"/>`}</g>`;
}
function regle(n, titre, sous, k, etat, ke = 0) {
  if (k <= 0) return '';
  const y = 150 - (1 - easeOut(k)) * 500, rouge = etat === 'ko';
  const bord = etat === 'ok' && ke > .2 ? '#22d36a' : '#e01a1a';
  return `<g transform="translate(0,${f(y)})">
    <rect x="70" y="0" width="940" height="290" rx="30" fill="#0b0707" opacity=".88" stroke="${bord}" stroke-width="7"/>
    <text x="120" y="70" ${FONT} font-size="44" letter-spacing="6" fill="${bord}">RÈGLE N°${n}</text>
    <text x="120" y="160" ${FONT} font-size="${titre.length > 22 ? 58 : 68}" fill="#fff">${titre}</text>
    <text x="120" y="232" font-family="Inter Display, Inter" font-weight="700" font-size="44" fill="${rouge ? '#ff6a6a' : '#c8c8d0'}">${sous}</text>
    ${etat ? `<g transform="translate(0,150)">${tampon(etat === 'ok', ke)}</g>` : ''}</g>`;
}
// petit HUD de score (barre VS métal) — o: y, s, op, clign
function score(z, l, o = {}) {
  const y = o.y ?? 120, s = o.s ?? 1, cl = o.clign ?? 1;
  return `<g transform="translate(540,${y}) scale(${f(s)})" opacity="${f(o.op ?? 1)}">
    <defs>${C.lineaire('hsO', [[0, '#ffb04a'], [1, '#b8460a']])}${C.lineaire('hsR', [[0, '#ff3a3a'], [1, '#7a0606']])}${C.lineaire('hsM', [[0, '#ffffff'], [.5, '#d6d8de'], [.52, '#9a9ca6'], [1, '#f4f4f8']])}</defs>
    <path d="M-500,-62 L-40,-62 L-80,62 L-500,62Z" fill="#000" opacity=".5" transform="translate(6,10)"/><path d="M40,-62 L500,-62 L500,62 L80,62Z" fill="#000" opacity=".5" transform="translate(6,10)"/>
    <path d="M-500,-62 L-40,-62 L-80,62 L-500,62Z" fill="url(#hsO)" stroke="#fff" stroke-opacity=".55" stroke-width="4"/>
    <path d="M40,-62 L500,-62 L500,62 L80,62Z" fill="url(#hsR)" stroke="#fff" stroke-opacity=".55" stroke-width="4"/>
    <text x="-470" y="20" ${FONT} font-size="52" fill="#fff" letter-spacing="2">ZEYRO</text>
    <text x="470" y="20" text-anchor="end" ${FONT} font-size="46" fill="#fff" letter-spacing="1">LÉGENDES</text>
    <g opacity="${f(cl)}"><text x="-150" y="38" text-anchor="middle" ${FONT} font-size="112" fill="url(#hsM)" stroke="#000" stroke-width="8" paint-order="stroke">${z}</text>
    <text x="150" y="38" text-anchor="middle" ${FONT} font-size="112" fill="url(#hsM)" stroke="#000" stroke-width="8" paint-order="stroke">${l}</text></g>
    <g transform="rotate(45)"><rect x="-46" y="-46" width="92" height="92" fill="#0a0a0e" stroke="#fff" stroke-width="5"/></g>
    <text x="0" y="17" text-anchor="middle" ${FONT} font-style="italic" font-size="50" fill="#fff">VS</text></g>`;
}

// grand écran VS (générique de début et tableau final)
// o: z, l (score affiché), slam (instant où le dernier chiffre tombe), perdant ('z'|'l'|null), id
function ecranVS(t, t0, o = {}) {
  const id = o.id || 'vs', k = easeOut(k01(t, t0, t0 + .32)), q = Math.floor(t * 30);
  const sl = o.slam ?? -1, ds = t - sl, slamK = sl > 0 && ds >= 0 ? easeOut(k01(ds, 0, .16)) : 1;
  const sh = (1 - k01(t, t0 + .28, t0 + .6)) * 16 + (sl > 0 && ds >= 0 ? (1 - k01(ds, 0, .45)) * 26 : 0);
  const jx = (hash(q, 11) * 2 - 1) * sh, jy = (hash(q, 12) * 2 - 1) * sh;
  // couture diagonale : (0,1130) → (1080,790)
  const yS = x => 1130 - x * 340 / 1080;
  const offH = (1 - k) * 1300;
  const defs = `<defs>${C.lineaire(id + 'o', [[0, '#ff9a2a'], [.55, '#c2440a'], [1, '#3a0e02']])}${C.lineaire(id + 'r', [[0, '#3a0000'], [.45, '#a00a0a'], [1, '#ff2a2a']])}
    ${C.lineaire(id + 'm', [[0, '#ffffff'], [.48, '#e2e4ea'], [.5, '#8a8c96'], [.75, '#d0d2da'], [1, '#ffffff']])}
    <clipPath id="${id}cH"><path d="M0,0 H1080 V${yS(1080)} L0,${yS(0)}Z"/></clipPath><clipPath id="${id}cB"><path d="M0,${yS(0)} L1080,${yS(1080)} V1920 H0Z"/></clipPath>
    <filter id="${id}gr" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".12"/><feComponentTransfer><feFuncR type="linear" slope=".7"/><feFuncG type="linear" slope=".7"/><feFuncB type="linear" slope=".8"/></feComponentTransfer></filter>
    ${C.flou(id + 'gl', 14)}</defs>`;
  // rayures de vitesse dans chaque moitié
  const raies = (n, sd, col) => Array.from({ length: n }, (_, i) => { const yy = hash(i, sd) * 1920, w = 2 + hash(i, sd + 1) * 8, xx = ((t * (900 + hash(i, sd + 2) * 900) + hash(i, sd + 3) * 2000) % 2400) - 600; return `<rect x="${f(xx)}" y="${f(yy)}" width="${f(200 + hash(i, sd + 4) * 400)}" height="${f(w)}" fill="${col}" opacity="${f(.06 + hash(i, sd + 5) * .14)}" transform="rotate(-17.5 540 960)"/>`; }).join('');
  const zPerd = o.perdant === 'z' && ds > .1, lPerd = o.perdant === 'l' && ds > .1;
  const zey = lum(id + 'zl', heros(420, 1200, 1.85, t, { id: 90, vue: 'buste', expr: zPerd ? 'inquiet' : 'narquois', regard: [.4, .1] }), { teinte: [1, .92, .86], rim: '#ffd090', dx: 9 });
  const gho = lum(id + 'gl2', ghoula(640, 2240, 2.0, t, { id: 91, vue: 'buste', open: lPerd ? .2 : .55 + .15 * Math.sin(t * 3), tremble: .4, mains: true, clignote: .5 }), { teinte: [.95, .9, .95], rim: '#ff5a5a', dx: -10 });
  const haut = `<g transform="translate(${f(-offH)},0)" clip-path="url(#${id}cH)"><rect width="1080" height="1920" fill="url(#${id}o)"/>${raies(18, 20, '#fff')}
    <text x="1040" y="${f(yS(1040) - 40)}" text-anchor="end" ${FONT} font-size="150" fill="#000" opacity=".18" transform="rotate(-17.5 1040 ${f(yS(1040) - 40)})">ZEYRO</text>
    <g ${zPerd ? `filter="url(#${id}gr)"` : ''}>${zey}</g>
    <text x="60" y="330" ${FONT} font-size="140" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="3" transform="rotate(-6 60 330)">ZEYRO</text>
    <text x="68" y="400" ${FONT} font-size="40" fill="#ffe6c0" letter-spacing="8" transform="rotate(-6 60 330)">LE BLASÉ</text></g>`;
  const bas = `<g transform="translate(${f(offH)},0)" clip-path="url(#${id}cB)"><rect width="1080" height="1920" fill="url(#${id}r)"/>${raies(18, 40, '#000')}
    <g ${lPerd ? `filter="url(#${id}gr)"` : ''}>${gho}</g>
    <text x="1010" y="1870" text-anchor="end" ${FONT} font-size="120" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="2" transform="rotate(-6 1010 1870)">LA GHOULA</text>
    <text x="1010" y="1770" text-anchor="end" ${FONT} font-size="36" fill="#ffc0c0" letter-spacing="8" transform="rotate(-6 1010 1870)">LÉGENDE D'ALGÉRIE</text></g>`;
  // couture lumineuse + braises
  const ok = k01(t, t0 + .2, t0 + .4);
  const couture = `<g opacity="${f(ok)}"><path d="M-20,${f(yS(-20))} L1100,${f(yS(1100))}" stroke="#fff6d0" stroke-width="40" filter="url(#${id}gl)" opacity=".8"/>
    <path d="M-20,${f(yS(-20))} L1100,${f(yS(1100))}" stroke="#fff" stroke-width="9"/></g>`
    + Array.from({ length: 46 }, (_, i) => { const a = hash(i, 61), x = a * 1080, life = ((t * (.5 + hash(i, 62)) + hash(i, 63)) % 1), yy = yS(x) - life * (200 + hash(i, 64) * 500) * (hash(i, 65) > .5 ? 1 : -1); return `<circle cx="${f(x + Math.sin(t * 3 + i) * 12)}" cy="${f(yy)}" r="${f(2 + hash(i, 66) * 5)}" fill="${hash(i, 67) > .5 ? '#ffd27a' : '#ff5a2a'}" opacity="${f(ok * (1 - life))}"/>`; }).join('');
  // bloc central : VS + score métal
  const cy = yS(540), ap = easeOut(k01(t, t0 + .25, t0 + .45));
  const chiffre = (v, x, slam) => { const sc = slam ? lerp(2.6, 1, slamK) : 1; return `<g transform="translate(${x},70) scale(${f(sc)})"><text x="0" y="0" text-anchor="middle" ${FONT} font-size="190" fill="#000" opacity=".55" transform="translate(8,12)">${v}</text><text x="0" y="0" text-anchor="middle" ${FONT} font-size="190" fill="url(#${id}m)" stroke="#111" stroke-width="10" paint-order="stroke">${v}</text></g>`; };
  const centre = `<g transform="translate(540,${f(cy)}) rotate(-17.5) scale(${f(ap)})">
    <path d="M-330,-120 L330,-120 L290,120 L-370,120Z" fill="#07070a" opacity=".92" stroke="#fff" stroke-opacity=".7" stroke-width="5"/>
    ${chiffre(o.z ?? 0, -205, o.slamSur === 'z')}${chiffre(o.l ?? 0, 205, o.slamSur === 'l')}
    <g transform="rotate(17.5)"><circle r="92" fill="#fff"/><circle r="80" fill="#0a0a0e"/><text x="0" y="30" text-anchor="middle" ${FONT} font-style="italic" font-size="92" fill="#fff">VS</text></g></g>`;
  const ep = o.ep ? `<g opacity="${f(k01(t, t0 + .4, t0 + .6))}" transform="translate(540,${f(cy + 250)}) rotate(-6)"><rect x="-260" y="-44" width="520" height="80" rx="8" fill="#fff"/><text x="0" y="16" text-anchor="middle" ${FONT} font-size="48" fill="#000" letter-spacing="2">${o.ep}</text></g>` : '';
  const logo = `<g opacity="${f(k01(t, t0 + .3, t0 + .5))}"><text x="540" y="120" text-anchor="middle" ${FONT} font-size="44" fill="#fff" letter-spacing="4" opacity=".9">ZEYRO <tspan font-style="italic" fill="#ffd27a">vs</tspan> LES LÉGENDES</text></g>`;
  return `${defs}<rect width="1080" height="1920" fill="#000"/><g transform="translate(${f(jx)},${f(jy)})">${haut}${bas}${couture}${centre}${ep}</g>${logo}`;
}
function bouton(t, k, y = 1240) {
  const p = 1 + .06 * Math.sin(t * 9);
  return `<g transform="translate(540,${y}) scale(${f(easeOut(k) * p)})">
    <rect x="-430" y="-80" width="860" height="160" rx="80" fill="#fe2c55"/>
    <path d="M-350,-34 h96 a24,24 0 0 1 24,24 v52 a24,24 0 0 1 -24,24 h-50 l-30,28 v-28 h-16 a24,24 0 0 1 -24,-24 v-52 a24,24 0 0 1 24,-24Z" fill="#fff"/>
    <circle cx="-322" cy="8" r="8" fill="#fe2c55"/><circle cx="-298" cy="8" r="8" fill="#fe2c55"/><circle cx="-274" cy="8" r="8" fill="#fe2c55"/>
    <text x="40" y="-6" text-anchor="middle" ${FONT} font-size="50" fill="#fff">COMMENTE SA</text>
    <text x="40" y="50" text-anchor="middle" ${FONT} font-size="50" fill="#fff">PROCHAINE LÉGENDE</text></g>`;
}

// sous-titres style chaîne Zeyro' : 2 mots, MAJUSCULES très grasses, mot déjà dit blanc, mot à venir gris, ombre douce
const CHUNKS = (() => {
  const out = []; let cur = null;
  for (const w of TL.words) {
    if (!/[a-zA-Z0-9À-ÿ]/.test(w.w)) continue;
    const fin = cur && (cur.mots.length >= 2 || cur.clip !== w.clip || cur.mots.reduce((a, m) => a + m.w.length, 0) + w.w.length > 14 || /[.!?…,]$/.test(cur.mots[cur.mots.length - 1].w));
    if (!cur || fin) { cur = { clip: w.clip, mots: [] }; out.push(cur); }
    cur.mots.push(w);
  }
  out.forEach((c, i) => { const nx = out[i + 1]; c.t0 = c.mots[0].t0 - .04; c.t1 = nx ? Math.min(nx.mots[0].t0 - .04, c.mots[c.mots.length - 1].t1 + .6) : c.mots[c.mots.length - 1].t1 + .6; });
  return out;
})();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function sousTitres(t, y = 1150) {
  const c = CHUNKS.find(c => t >= c.t0 && t < c.t1); if (!c) return '';
  const cri = c.clip === 'G1' || c.clip === 'G7' || c.clip === 'G4';
  const txt = m => esc(m.w.toUpperCase().replace(/[«»"]/g, '').trim());
  const nch = c.mots.reduce((a, m) => a + txt(m).length + 1, 0), fs = Math.min(cri ? 150 : 128, 1700 / Math.max(1, nch));
  const pop = 1 + .07 * (1 - easeOut(k01(t, c.t0, c.t0 + .1)));
  const q = Math.floor(t * 30), sx = cri ? (hash(q, 5) * 2 - 1) * 8 : 0, sy = cri ? (hash(q, 6) * 2 - 1) * 6 : 0;
  const spans = c.mots.map(m => `<tspan fill="url(#${t >= m.t0 - .03 ? 'stB' : 'stG'})">${txt(m)}</tspan>`).join(' ');
  const defs = `<defs><linearGradient id="stB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f4f4f6"/><stop offset="1" stop-color="#c9c9d0"/></linearGradient>
    <linearGradient id="stG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4b4bc"/><stop offset="1" stop-color="#6e6e78"/></linearGradient>
    <filter id="stO" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
  const base = `x="0" y="0" text-anchor="middle" font-family="Inter Display, Inter" font-weight="900" font-size="${f(fs)}" letter-spacing="-1"`;
  return `${defs}<g transform="translate(${f(540 + sx)},${f(y + sy)}) scale(${f(pop)})">
    <text ${base} y="10" fill="#000" opacity=".75" filter="url(#stO)">${c.mots.map(txt).join(' ')}</text>
    <text ${base} fill="none" stroke="#000" stroke-opacity=".55" stroke-width="5" stroke-linejoin="round">${c.mots.map(txt).join(' ')}</text>
    <text ${base}>${spans}</text></g>`;
}

// =====================================================================
//  PLANS
// =====================================================================
const desertCam = o => D.epaule({ x: 0, y: 1.5, z: 0, f: 1100, cy: 1000, focus: 5, ouverture: 1, ...o }, o.t || 0, o.ep ?? .7);
const ZEY = (o) => ({ hauteur: 1.72, refPx: D.REF.zeyroPied, ...o });

const PLANS = [
  // ---- G1 : SCREAMER image 1
  [0, t => {
    const t0 = -.1, e = C.effetsScreamer(t, t0);
    const fond = `<rect width="1080" height="1920" fill="#020204"/>${D.scene('desert', t, { x: 0, y: 1.6, z: 0, f: 1100, cy: 1000, focus: 3, ouverture: 1 }, { id: 'a', acteurs: [] })}`;
    const recul = easeIn(k01(t, 1.2, 1.75)), op = 1 - k01(t, 1.55, 1.75);
    const g = lum('g1l', ghoula(540, 2080, 2.05, t, { id: 1, vue: 'buste', clignote: .6, screamer: t0, open: .7 + parle(t, 'G1') * .3, tremble: .8, mains: true }), { teinte: [.9, .95, 1.1], rim: '#ffffff', dx: -10 });
    return { c: fond + `<rect width="1080" height="1920" fill="#000" opacity=".55"/><g opacity="${f(op)}">${zoomSur(g, 540, 900, 1 - recul * .7)}</g>`, fx: { ...e, chroma: Math.max(e.chroma, 6 * (1 - k01(t, .8, 1.6))) } };
  }],
  // ---- N1 : grue désert → Zeyro de dos sur la crête
  [A('N1'), t => {
    const k = k01(t, A('N1'), A('TITRE')), e = easeInOut(k);
    const cam = D.epaule({ x: lerp(-.6, .1, e), y: lerp(5.5, 1.75, e), z: lerp(-4, -.2, e), f: 1150, cy: lerp(420, 980, e), focus: 5, ouverture: .9 }, t, .5);
    const X = .25, Y = D.hauteurDune(0, X) - .05;
    const acteurs = [ZEY({ X, Z: 5, Y, refPx: D.REF.zeyroDos, souffle: [.05, 1], rendu: (x, y, s) => heros(x, y, s, t, { id: 2, vue: 'dos', lampe: false, pose: 0 }) })];
    return { c: D.scene('desert', t, cam, { id: 'b', acteurs }), zoom: .02 * k };
  }],
  // ---- TITRE : écran VS
  [A('TITRE'), t => ({ c: ecranVS(t, A('TITRE'), { id: 'vt', z: 0, l: 0, ep: 'ÉP. 1' }), fx: { flash: t < A('TITRE') + 2 / 30 ? .9 : 0 }, sansSous: true })],
  // ---- Z1 : zoom lent jusqu'au gros plan, paupières lourdes, sourire en coin
  [A('Z1'), t => {
    const k = k01(t, A('Z1'), A('N2')), tq = W('Z1', 'tranquille');
    const z = lum('z1l', heros(540, 1990, 2.6, t, { id: 3, vue: 'buste', expr: t < tq ? 'blase' : 'narquois', parle: parle(t, 'Z1'), regard: [t < tq ? .3 : 0, 0] }), NUIT);
    return { c: fondDesert(t, 'd', .4) + zoomSur(z, 540, 860, 1 + easeInOut(k) * .32), zoom: 0 };
  }],
  // ---- N2 : fiche RECHERCHÉE (belle femme → maman → monstre)
  [A('N2'), t => {
    const k = k01(t, A('N2'), A('N2') + .45);
    const mur = `<defs>${C.lineaire('mw', [[0, '#2c2e48'], [1, '#121322']])}</defs><rect width="1080" height="1920" fill="url(#mw)"/>` + Array.from({ length: 20 }, (_, i) => `<ellipse cx="${f(hash(i, 1) * 1080)}" cy="${f(hash(i, 2) * 1920)}" rx="${f(40 + hash(i, 3) * 120)}" ry="${f(20 + hash(i, 4) * 50)}" fill="#000" opacity=".12"/>`).join('');
    return { c: mur + affiche(t, k), zoom: .04 * k01(t, A('N2'), A('N3')) };
  }],
  // ---- N3 : RÈGLE 1 la voix (téléphone qui sonne : « MAMAN »)
  [A('N3'), t => {
    const k = k01(t, A('N3'), A('N4')), vib = Math.sin(t * 70) * 4 * (Math.sin(t * 6) > 0 ? 1 : 0);
    const c = fondDesert(t, 'e', -.3, 1100) + `<rect width="1080" height="1920" fill="#000" opacity=".35"/>` + zoomSur(telephone(540 + vib, 1120, 1.45, -4, t, { ecran: 'appel', id: 1 }), 540, 1000, 1 + k * .12);
    return { c, ui: regle(1, 'ELLE IMITE LA VOIX', 'de ceux que tu aimes. Tu réponds jamais.', k01(t, A('N3'), A('N3') + .3)) };
  }],
  // ---- N4 : RÈGLE 2 les sabots (TGP)
  [A('N4'), t => {
    const k = k01(t, A('N4'), A('N5'));
    const cam = desertCam({ t, x: 0, y: .35, z: 0, f: 1200, cy: 640, focus: 2.2, ouverture: 1.6, ep: .4 });
    const pied = lum('n4l', femmeBled(540, 1560, 3.1, t, { id: 4, vue: 'pied', age: 'jeune', vent: .5 }), NUIT);
    const c = D.scene('desert', t, cam, { id: 'f', acteurs: [] }) + `<ellipse cx="540" cy="1575" rx="520" ry="40" fill="#000" opacity=".5"/>` + zoomSur(pied, 540, 1520, 1 + easeInOut(k) * .2);
    return { c, ui: regle(2, 'ELLE CHANGE TOUT…', 'sauf ses pieds : des sabots d\'âne.', k01(t, A('N4'), A('N4') + .3)) };
  }],
  // ---- N5 : RÈGLE 3 un seul coup (la pelle plantée ; au 2e coup, des yeux s'ouvrent)
  [A('N5'), t => {
    const k = k01(t, A('N5'), A('M1')), d2 = W('N5', 'deuxieme');
    const cam = desertCam({ t, x: -.2, y: .9, z: lerp(0, .8, k), f: 1150, cy: 900, focus: 2.6, ouverture: 1.4, ep: .5 });
    let c = D.scene('desert', t, cam, { id: 'g', acteurs: [] }) + lum('n5l', pelle(560, 1420, 1.0, 8, { id: 1, sale: true }), NUIT);
    if (t > d2) { const o = k01(t, d2, d2 + .3); c += `<g opacity="${f(o)}">${[[-1], [1]].map(([s]) => `<ellipse cx="${540 + s * 70}" cy="640" rx="34" ry="${f(14 * o)}" fill="#ffd23a"/><ellipse cx="${540 + s * 70}" cy="640" rx="6" ry="${f(12 * o)}" fill="#000"/>`).join('')}<circle cx="540" cy="640" r="160" fill="#ffd23a" opacity=".08"/></g>`; }
    return { c, ui: regle(3, 'UN SEUL COUP', 'Au deuxième… elle se relève.', k01(t, A('N5'), A('N5') + .3)), fx: { flash: t > d2 && t < d2 + 1 / 30 ? .5 : 0 } };
  }],
  // ---- M1 : bled au crépuscule, par-dessus l'épaule de Zeyro → Mémé sur le pas de la porte bleue ; puis Zeyro bâille
  [A('M1'), t => {
    const bl = B('M1') - .35;
    if (t >= bl) {
      const z = lum('m1z', heros(540, 1990, 2.6, t, { id: 5, vue: 'buste', expr: 'baille', regard: [0, -.2] }), CHAUD);
      return { c: D.scene('bled', t, { x: .5, y: 1.6, z: -2, f: 1100, cy: 950, focus: .6, ouverture: 2.2 }, { id: 'h2', heure: 'crepuscule', acteurs: [] }) + zoomSur(z, 540, 860, 1.12 + k01(t, bl, A('N6')) * .1) };
    }
    const k = k01(t, A('M1'), bl);
    const meme = lum('m1m', femmeBled(540, 1590, 1.3, t, { id: 6, age: 'vieille', expr: 'serieuse', parle: parle(t, 'M1'), regard: [-.3, 0] }), { teinte: [1, .88, .76], rim: '#ffd890', dx: 6, op: .8 });
    const zd = flouG('m1f', 7, lum('m1zl', heros(190, 3150, 1.7, t, { id: 7, vue: 'dos', lampe: false, pose: 0 }), { teinte: [.55, .45, .45], rim: '#ffb070', dx: 9 }));
    return { c: zoomSur(porteMeme(t, 'crepuscule', meme, { id: 1 }) + zd, 540, 1000, 1.02 + k * .06) };
  }],
  // ---- N6 : la dune de nuit → vue 1re personne : le téléphone levé, 1 barre ; G2 : mise au point qui bascule sur la silhouette
  [A('N6'), t => {
    const sw = W('N6', 'dune') + .25;
    if (t < sw) {
      const k = k01(t, A('N6'), sw);
      const cam = D.epaule({ x: lerp(-1.6, -1.1, k), y: 1.1, z: lerp(-.5, .3, k), f: 1100, cy: 1080, focus: 5, ouverture: .9 }, t, .5);
      const X = .25, Y = D.hauteurDune(0, X) - .05;
      return { c: D.scene('desert', t, cam, { id: 'i', acteurs: [ZEY({ X, Z: 5, Y, refPx: D.REF.zeyroDos, rendu: (x, y, s) => heros(x, y, s, t, { id: 8, vue: 'dos', lampe: false, pose: 0 }) })] }) };
    }
    // vue 1re personne (continue pendant G2)
    const fp = k01(t, A('G2') + .2, A('G2') + 1.4), foc = lerp(.5, 9, easeInOut(fp));
    const cam = D.epaule({ x: .2, y: 1.6, z: 0, f: 1100, cy: 980, focus: foc, ouverture: 1.6 }, t, .9);
    const app = k01(t, A('G2') - .4, A('G2') + .6);
    const acteurs = t > A('G2') - .4 ? [{ X: 1.3, Z: 9, hauteur: 1.68, refPx: D.REF.femmePied, net: false, rendu: (x, y, s) => `<g opacity="${f(app)}">${femmeBled(x, y, s, t, { id: 9, vue: 'pied', age: 'jeune', vent: .6 })}</g>` }] : [];
    const lever = easeOut(k01(t, sw, sw + .5));
    const tel = telephone(470 + Math.sin(t * 1.3) * 8, lerp(2300, 1300, lever) + Math.sin(t * 2.1) * 6, 1.3, -6 + Math.sin(t) * 1.5, t, { barres: 1, id: 2 });
    const flouTel = fp * 9;
    return { c: D.scene('desert', t, cam, { id: 'j', acteurs }) + (flouTel > .5 ? flouG('telf', flouTel, tel) : tel) };
  }],
  // ---- Z2 : gros plan, il ne se retourne même pas → RÈGLE 1 ✔
  [A('Z2'), t => {
    const k = k01(t, A('Z2'), A('N7')), ok = W('Z2', 'jamais');
    const z = lum('z2l', heros(540, 1990, 2.7, t, { id: 10, vue: 'buste', expr: 'blase', parle: parle(t, 'Z2'), regard: [.2, .7] }), NUIT);
    const tel = telephone(800, 1750, 1.0, 14, t, { barres: 1, id: 3 });
    return { c: fondDesert(t, 'k', -.5) + zoomSur(z + tel, 540, 860, 1.05 + k * .08), ui: regle(1, 'ELLE IMITE LA VOIX', 'Il a pas répondu.', k01(t, ok - .5, ok - .2), 'ok', k01(t, ok, ok + .25)) };
  }],
  // ---- N7 : contre-jour de lune, la femme sort de l'ombre sur la crête
  [A('N7'), t => {
    const k = k01(t, A('N7'), A('G3'));
    const cam = D.epaule({ x: -.6, y: .55, z: lerp(0, .7, k), f: 1150, cy: 1180, focus: 5, ouverture: .8 }, t, .5);
    const X = -.3, Y = D.hauteurDune(0, X) - .05;
    const acteurs = [{ X, Z: 5, Y, hauteur: 1.68, refPx: D.REF.femmePied, expo: lerp(.25, .6, k), souffle: [.05, 1], rendu: (x, y, s) => femmeBled(x, y, s, t, { id: 11, vue: 'pied', age: 'jeune', vent: .7 }) }];
    return { c: D.scene('desert', t, cam, { id: 'l', acteurs }) };
  }],
  // ---- G3 : gros plan de la femme, cadre penché, sourire trop large
  [A('G3'), t => {
    const k = k01(t, A('G3'), A('N8')), fin = B('G3') - .1;
    const fm = lum('g3l', femmeBled(540, 1960, 2.55, t, { id: 12, age: 'jeune', expr: 'sourire', vent: .55, parle: parle(t, 'G3'), sourire: t > fin ? .55 * k01(t, fin, fin + .3) : 0, regard: [0, 0] }), NUIT);
    return { c: fondDesert(t, 'm', .8, 1050) + zoomSur(fm, 540, 860, 1.05 + k * .1, lerp(-4, -8, k)) };
  }],
  // ---- N8 : vue 1re personne, le regard descend le long de la robe → les sabots
  [A('N8'), t => {
    const k = easeInOut(k01(t, A('N8') + .1, A('Z3') - .1));
    const cam = { x: 0, y: 1.6, z: 0, f: 1100, cy: lerp(1000, 300, k), focus: 1, ouverture: 1.8 };
    const body = lum('n8l', femmeBled(540, 0, 3.2, t, { id: 13, vue: 'pied', age: 'jeune', vent: .5, sourire: .5 }), NUIT);
    // le corps fait ≈ 3400 px : on le fait défiler du visage aux sabots
    const y = lerp(3500, 1800, k);
    return { c: D.scene('desert', t, cam, { id: 'n', acteurs: [] }) + `<g transform="translate(0,${f(y)})">${body}</g>`, fx: { flouMvt: 0 } };
  }],
  // ---- Z3 : zoom comique, sourcil levé → RÈGLE 2 ✔
  [A('Z3'), t => {
    const sn = easeOut(k01(t, A('Z3'), A('Z3') + .14)), ok = W('Z3', 'promo');
    const z = lum('z3l', heros(540, 1990, 2.7, t, { id: 14, vue: 'buste', expr: 'narquois', parle: parle(t, 'Z3'), regard: [t < ok - .3 ? 0 : .2, t < ok - .3 ? .8 : 0] }), NUIT);
    return { c: fondDesert(t, 'o', -.2) + zoomSur(z, 560, 820, 1 + sn * .42), ui: regle(2, 'SES PIEDS = SABOTS', 'Il a regardé en bas.', k01(t, ok - .35, ok - .1), 'ok', k01(t, ok + .1, ok + .3)) };
  }],
  // ---- G4 : transformation plein cadre → screamer n°2
  [A('G4'), t => {
    const t0 = A('G4') + .35, e = C.effetsScreamer(t, t0);
    let c = fondDesert(t, 'p', .8, 1050);
    if (t < t0) {
      const d = easeIn(k01(t, A('G4'), t0));
      c += zoomSur(lum('g4f', femmeBled(540, 1960, 2.55, t, { id: 15, age: 'jeune', vent: 1, dechire: d, tremble: .6 }), NUIT), 540, 860, 1.12 + d * .25, -8);
    } else c += `<rect width="1080" height="1920" fill="#000" opacity=".5"/>` + lum('g4g', ghoula(540, 2080, 2.05, t, { id: 16, vue: 'buste', clignote: .6, screamer: t0, open: .6 + parle(t, 'G4') * .4, tremble: .6, mains: true }), { teinte: [.85, .9, 1.1], rim: '#fff', dx: -10 });
    return { c, fx: e };
  }],
  // ---- N9 : elle fonce / il marche → les mains attrapent la pelle → elle bondit → CLANG
  [A('N9'), t => {
    const tp = W('N9', 'une') - .15, ts = W('N9', 'seul') - .2, ti = W('N9', 'coup');
    if (t < tp) {
      const k = k01(t, A('N9'), tp);
      // caméra basse, la Ghoula est visible dès la 1re image (devant la dune) et avance par à-coups d'araignée
      const cam = D.epaule({ x: .1, y: .7, z: lerp(0, .3, k), f: 1100, cy: 1060, focus: 3.2, ouverture: .9 }, t, 1.1);
      const sacc = x => { const n = 4, i = Math.floor(x * n), r = x * n - i; return (i + easeInOut(clamp(r * 1.8, 0, 1))) / n; };
      const m = sacc(k), Zg = lerp(4.4, 2.9, m), Xg = lerp(.5, -.15, m) + Math.sin(t * 7) * .02;
      const acteurs = [
        { X: Xg, Z: Zg, Y: 0, hauteur: .55, refPx: D.REF.ghoula4, largeur: .7, rendu: (x, y, s) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(160 * s)}" ry="${f(22 * s)}" fill="#000" opacity=".45"/>` + ghoula(x, y, s, t * 1.8, { id: 17, vue: 'quatrePattes', open: .7, tremble: .5, clignote: .7 }) },
        ZEY({ X: -.45, Z: lerp(2.0, 2.4, k), refPx: D.REF.zeyroDos, rendu: (x, y, s) => heros(x, y, s, t, { id: 18, vue: 'dos', pose: Math.floor(t * 10) % 8, lampe: false }) })];
      return { c: D.scene('desert', t, cam, { id: 'q', acteurs }) };
    }
    if (t < ts) {   // vue 1re personne : la pelle
      const k = k01(t, tp, ts), pr = easeOut(k01(k, 0, .55)), up = easeIn(k01(k, .55, 1));
      const cam = { x: 0, y: 1.6, z: 0, f: 1100, cy: lerp(560, 760, up), focus: 1.2, ouverture: 1.4 };
      const g = `<g transform="translate(0,${f(-up * 500)}) rotate(${f(-up * 25)} 540 1300)">${lum('n9p', pelle(600, 1500, 1.25, 12, { id: 2, sale: true }), NUIT)}
        ${bras1P(lerp(330, 560, pr), lerp(2300, 1180, pr), -1, 20, 1)}${bras1P(lerp(820, 640, pr), lerp(2400, 1000, pr), 1, -10, 1)}</g>`;
      return { c: D.scene('desert', t, cam, { id: 'r', acteurs: [] }) + g };
    }
    // elle bondit vers la caméra → impact
    const kb = easeIn(k01(t, ts, ti)), fige = t >= ti, tf = fige ? ti : t;
    let c = fondDesert(tf, 's', 0, 1000) + `<rect width="1080" height="1920" fill="#000" opacity=".3"/>`;
    c += zoomSur(lum('n9g', ghoula(540, 2000, 1.7, tf, { id: 19, vue: 'buste', clignote: .6, open: .9, mains: true, tremble: .6 }), NUIT), 540, 900, lerp(.45, 1.45, kb) * (fige ? 1 + (t - ti) * .15 : 1));
    if (fige) {
      const d = t - ti;
      c += `<g opacity="${f(1 - k01(d, .5, .9))}">${Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2 + hash(i, 3), r0 = 220 + hash(i, 4) * 120; return `<path d="M${f(540 + Math.cos(a) * r0)},${f(820 + Math.sin(a) * r0)} L${f(540 + Math.cos(a) * 1400)},${f(820 + Math.sin(a) * 1400)}" stroke="#fff" stroke-width="${f(4 + hash(i, 5) * 10)}" opacity=".7"/>`; }).join('')}</g>`;
      c += lum('n9s', pelle(lerp(300, 700, easeOut(k01(d, 0, .25))), 1100, 1.6, lerp(-70, 40, easeOut(k01(d, 0, .25))), { id: 3, sale: true }), NUIT);
      c += `<g transform="translate(540,560) rotate(-8) scale(${f(lerp(1.8, 1, easeOut(k01(d, 0, .15))))})"><text x="0" y="0" text-anchor="middle" ${FONT} font-size="180" fill="#ffd400" stroke="#000" stroke-width="18" paint-order="stroke">CLANG !</text></g>`;
    } else c += lum('n9s', pelle(260, 1700, 1.6, -70, { id: 3 }), NUIT);
    const fx = fige ? { flash: t - ti < 2 / 30 ? 1 : 0, chroma: 18 * (1 - k01(t - ti, 0, .5)), secousse: 1 - k01(t - ti, 0, .5) } : { chroma: kb * 6 };
    return { c, fx };
  }],
  // ---- G5 : plongée sur la Ghoula au sol, main tendue
  [A('G5'), t => {
    const k = k01(t, A('G5'), A('Z4'));
    let sol = `<defs>${C.radial('sb', [[0, '#3a4266'], [.6, '#1a1e34'], [1, '#05060c']], { cx: .3, cy: .25, r: 1 })}</defs><rect width="1080" height="1920" fill="url(#sb)"/>`;
    for (let i = 0; i < 26; i++) sol += `<path d="M-50,${f(i * 80 + 20)} ${Array.from({ length: 12 }, (_, j) => `Q${f(j * 100 + 50)},${f(i * 80 + 20 + Math.sin(i + j) * 18)} ${f(j * 100 + 100)},${f(i * 80 + 20 + Math.sin(i * 1.3 + j * .7) * 10)}`).join(' ')}" stroke="#6a78a8" stroke-width="3" fill="none" opacity=".25"/>`;
    const g = lum('g5l', ghoula(540, 2150, 2.2, t, { id: 20, vue: 'buste', clignote: .6, mains: true, open: .25 + parle(t, 'G5') * .55, tremble: .35, penche: -12, regard: [0, -1] }), NUIT);
    return { c: zoomSur(sol + `<ellipse cx="560" cy="1700" rx="520" ry="200" fill="#000" opacity=".4"/>` + lum('g5p', pelle(220, 1250, 1.1, -60, { id: 4, sale: true }), NUIT) + g, 540, 1100, 1.15 - k * .12) };
  }],
  // ---- Z4 : contre-plongée sur Zeyro, il jette la pelle → RÈGLE 3 ✔
  [A('Z4'), t => {
    const k = k01(t, A('Z4'), A('N10')), lance = A('Z4') + .5, ok = W('Z4', 'fois');
    const cam = D.epaule({ x: 0, y: .25, z: lerp(-.2, .2, k), f: 1000, cy: 1560, roll: -5, focus: 2, ouverture: .9 }, t, .4);
    const acteurs = [ZEY({ X: -.05, Z: 1.45, refPx: D.REF.zeyroPied, souffle: [.06, 1], rendu: (x, y, s) => heros(x, y, s, t, { id: 21, vue: 'pied', lampe: false, expr: 'blase', poches: t > lance + .3, parle: parle(t, 'Z4'), regard: [.4, -.3] }) })];
    let c = D.scene('desert', t, cam, { id: 't', acteurs });
    if (t > lance) { const d = t - lance; c += lum('z4p', pelle(600 + d * 700, 900 - d * 900 + d * d * 500, .9, d * 720, { id: 5, sale: true }), NUIT); }
    return { c, ui: regle(3, 'UN SEUL COUP', 'Il a pas frappé deux fois.', k01(t, ok - .2, ok + .05), 'ok', k01(t, ok + .2, ok + .45)) };
  }],
  // ---- N10 : il rentre au bled de nuit ; score 1 – 0 qui clignote… puis s'éteint
  [A('N10'), t => {
    const k = k01(t, A('N10'), A('M2')), cr = W('N10', 'croyait'), en = W('N10', 'enfin');
    const cam = D.epaule({ x: .2, y: 1.55, z: lerp(0, 2.5, k), f: 1100, cy: 950, focus: lerp(3.5, 5.5, k), ouverture: .8 }, t, .5);
    const acteurs = [ZEY({ X: .1, Z: lerp(3.4, 6.6, k), refPx: D.REF.zeyroDos, rendu: (x, y, s) => heros(x, y, s, t, { id: 22, vue: 'dos', lampe: false, pose: Math.floor(t * 9) % 8 }) })];
    const vis = t < en ? 1 : t < cr ? (Math.floor(t * 8) % 2) : 1 - k01(t, cr, cr + .15);
    const sc = t < cr ? score(1, 0, { y: 200, op: k01(t, A('N10') + .2, A('N10') + .4) * vis }) : score(1, 0, { y: 200, op: vis });
    return { c: D.scene('bled', t, cam, { id: 'u', heure: 'nuit', acteurs }), ui: sc };
  }],
  // ---- M2 : par-dessus l'épaule : Mémé souriante sur le pas de la porte, lumière chaude
  [A('M2'), t => {
    const k = k01(t, A('M2'), A('Z5'));
    const meme = lum('m2m', femmeBled(540, 1590, 1.3, t, { id: 23, age: 'vieille', expr: 'douce', parle: parle(t, 'M2'), regard: [-.3, 0] }), { teinte: [.85, .76, .72], rim: '#ffcf80', dx: 7 });
    const zd = flouG('m2f', 7, lum('m2zl', heros(190, 3150, 1.7, t, { id: 24, vue: 'dos', lampe: false, pose: 0 }), { teinte: [.4, .38, .48], rim: '#ffb070', dx: 9 }));
    return { c: zoomSur(porteMeme(t, 'nuit', meme, { id: 2 }) + zd, 540, 1000, 1.03 + k * .05) };
  }],
  // ---- Z5 : gros plan de Zeyro fier, clin d'œil
  [A('Z5'), t => {
    const k = k01(t, A('Z5'), A('M3')), cl = W('Z5', 'rangee');
    const z = lum('z5l', heros(540, 1990, 2.7, t, { id: 25, vue: 'buste', expr: 'narquois', parle: parle(t, 'Z5'), clin: t > cl + .05 && t < cl + .6, regard: [-.4, 0] }), { teinte: [.8, .76, .82], rim: '#ffc070', dx: -9 });
    return { c: fondBledNuit(t, 'v', -.6) + zoomSur(z, 540, 860, 1.05 + k * .1) };
  }],
  // ---- M3 : gros plan de Mémé, sourire un peu trop calme
  [A('M3'), t => {
    const k = k01(t, A('M3'), A('N11'));
    const m = lum('m3l', femmeBled(540, 1960, 2.55, t, { id: 26, age: 'vieille', expr: 'calme', parle: parle(t, 'M3'), sourire: t > B('M3') - .1 ? .12 : 0 }), { teinte: [.95, .82, .72], rim: '#ffcf80', dx: 8 });
    const fond = porteMeme(t, 'nuit', '', { id: 3 });
    return { c: flouG('m3b', 12, zoomSur(fond, 540, 960, 1.6)) + zoomSur(m, 540, 860, 1.05 + k * .12) };
  }],
  // ---- N11 : TGP du verrou (double tour) → au ras du sol : les sabots sur le carrelage → RÈGLE 2 ✘
  [A('N11'), t => {
    const dt = W('N11', 'double'), et = W('N11', 'et');
    const clacs = TL.words.filter(w => w.clip === 'N11' && norm(w.w) === 'clac').map(w => w.t0);
    const tour = 2 * easeInOut(k01(t, dt - .05, et - .1));
    const pan = easeInOut(k01(t, et - .05, et + .55));
    const c = `<g transform="translate(0,${f(-pan * 1920)})">${verrou(tour)}</g><g transform="translate(0,${f((1 - pan) * 1920)})">${pan > 0 ? carrelage(t, clacs) : ''}</g>`;
    const ko = clacs[2] + .1;
    return { c, ui: regle(2, 'SES PIEDS = SABOTS', 'Il a jamais regardé les pieds de Mémé.', k01(t, ko - .15, ko + .1), 'ko', k01(t, ko + .15, ko + .4)) };
  }],
  // ---- G6 : zoom très lent sur Mémé dont le visage se déchire en sourire géant
  [A('G6'), t => {
    const k = k01(t, A('G6'), A('G7')), dch = easeIn(k01(t, A('G6') + .4, B('G6')));
    const m = lum('g6l', femmeBled(540, 1960, 2.55, t, { id: 27, age: 'vieille', expr: 'calme', dechire: dch, parle: dch < .05 ? parle(t, 'G6') : 0, tremble: dch * .3 }), { teinte: lerp(.95, .7, dch) === 0 ? [1, 1, 1] : [lerp(.95, .75, dch), lerp(.82, .8, dch), lerp(.72, .7, dch)], rim: '#ffcf80', dx: 8 });
    const fond = porteMeme(t, 'nuit', '', { id: 4 });
    const q = Math.floor(t * 24), sac = dch > .45 && hash(q, 77) > .78, jr = sac ? (hash(q, 78) * 2 - 1) * 9 : 0, jx = sac ? (hash(q, 79) * 2 - 1) * 40 : 0;
    return { c: flouG('g6b', 12, zoomSur(fond, 540, 960, 1.6)) + `<rect width="1080" height="1920" fill="#000" opacity="${f(dch * .4)}"/>` + `<g transform="translate(${f(jx)},0)">${zoomSur(m, 540, 860, 1.12 + easeIn(k) * .35, jr)}</g>`, fx: { chroma: sac ? 12 : 0 } };
  }],
  // ---- G7 : screamer final → noir
  [A('G7'), t => {
    const t0 = A('G7') - .05, e = C.effetsScreamer(t, t0), s = easeIn(k01(t, t0, t0 + .18));
    const m = lum('g7l', femmeBled(540, 1960, 2.55, t, { id: 28, age: 'vieille', expr: 'calme', dechire: 1, tremble: 1.4 }), { teinte: [.8, .85, .75], rim: '#fff', dx: 10 });
    const noir = k01(t, B('G7') + .15, B('G7') + .35);
    return { c: `<rect width="1080" height="1920" fill="#000"/>` + zoomSur(m, 540, 1150, 1.15 + s * .75) + `<rect width="1080" height="1920" fill="#000" opacity="${f(noir)}"/>`, fx: e };
  }],
  // ---- N12 : écran VS final 0 – 0 → 0 – 1 (le chiffre tombe), Zeyro en gris, bouton commentaire
  [A('N12'), t => {
    const lg = W('N12', 'legendes'), cm = W('N12', 'commente');
    const c = ecranVS(t, A('N12'), { id: 'vf', z: 0, l: t < lg ? 0 : 1, slam: lg, slamSur: 'l', perdant: 'z' });
    const fx = { flash: t > lg && t < lg + 2 / 30 ? .8 : 0, chroma: t > lg ? 10 * (1 - k01(t, lg, lg + .4)) : 0 };
    return { c, ui: t > cm ? bouton(t, k01(t, cm, cm + .25), 1610) : '', sansSous: t > cm, sousY: 1630, fx };
  }],
  // ---- Z6 : post-générique : dans la cage de la grotte, Zeyro blasé, téléphone levé
  [A('N12') + (B('N12') - A('N12')) + .3, t => {
    const t0 = B('N12') + .3, k = k01(t, t0, DUR);
    const z = lum('z6l', heros(540, 1990, 2.5, t, { id: 31, vue: 'buste', expr: 'blase', parle: parle(t, 'Z6'), regard: [.6, -.8] }), { teinte: [1, .8, .66], rim: '#ffa040', dx: 9 });
    const tel = telephone(860, 900 + Math.sin(t * 2) * 6, .75, 10, t, { barres: 0, id: 4 });
    const lbl = t < t0 + 1.2 ? `<g opacity="${f(1 - k01(t, t0 + .9, t0 + 1.2))}"><text x="540" y="300" text-anchor="middle" ${FONT} font-size="64" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">PLUS TARD, DANS UNE GROTTE…</text></g>` : '';
    return { c: grotte(t, zoomSur(z + tel, 540, 860, 1 + k * .1), 1 - easeOut(k01(t, t0, t0 + 2.2)) * .85), ui: lbl };
  }],
];
PLANS.sort((a, b) => a[0] - b[0]);
const COUPES = PLANS.map(p => p[0]).slice(1);

function image(t) {
  let i = 0; while (i + 1 < PLANS.length && t >= PLANS[i + 1][0]) i++;
  const r = PLANS[i][1](t);
  const fx = { chroma: 0, flash: 0, secousse: 0, ...(r.fx || {}) };
  let svg = C.cadre(r.c, t, { id: 0, zoom: r.zoom || 0, chroma: fx.chroma, flash: fx.flash, secousse: fx.secousse });
  const ui = (r.ui || '') + (r.sansSous ? '' : sousTitres(t, r.sousY || 1150));
  const noir = t > DUR - .25 ? `<rect width="1080" height="1920" fill="#000" opacity="${f(k01(t, DUR - .25, DUR))}"/>` : '';
  return svg.replace(/<\/svg>\s*$/, ui + noir + '</svg>');
}

if (require.main === module) {
  const args = process.argv.slice(2).map(Number);
  if (args.length) (async () => { for (const t of args) await png(image(t), path.join(__dirname, 'build', 'png', `${t}.png`)); })();
  else video(image, DUR, path.join(__dirname, 'build', 'video.mp4'), 4);
}
module.exports = { image, COUPES, sousTitres, CHUNKS };
