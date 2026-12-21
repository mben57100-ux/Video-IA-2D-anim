// ZEYRO vs LES LÉGENDES — Ép. 2 : TEKE TEKE (≈ 87 s, 1080×1920, 30 i/s)
// Le montage suit build/timeline.json (voix ElevenLabs de l'utilisateur) : chaque plan démarre sur une réplique.
// usage : node histoires/zeyro-02-teke-teke/episode.js              → build/video.mp4 (sans son)
//         node histoires/zeyro-02-teke-teke/episode.js 0.3 12 45    → PNG de contrôle build/png/<t>.png
'use strict';
const path = require('path');
const C = require('../../personnages/communs');
const { f, clamp, lerp, easeIn, easeOut, easeInOut, hash } = C;
const D = require('../../decors/decors3d');
const { heros } = require('../../personnages/heros');
const { tekeTeke, faux } = require('../../personnages/tekeTeke');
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
  } else if (o.ecran === 'tiktok') {
    ecran = `<rect x="${f(-138 * s)}" y="${f(-290 * s)}" width="${f(276 * s)}" height="${f(580 * s)}" rx="${f(30 * s)}" fill="#050505"/>
      <g transform="translate(0,${f(-20 * s)}) scale(${f(s * 2.2)})"><path d="M8,-40 v52 a14,14 0 1 1 -10,-13 v-14 a26,26 0 1 0 22,25 v-30 a30,30 0 0 0 18,6 v-14 a18,18 0 0 1 -18,-18Z" fill="#25f4ee" transform="translate(-3,-2)"/><path d="M8,-40 v52 a14,14 0 1 1 -10,-13 v-14 a26,26 0 1 0 22,25 v-30 a30,30 0 0 0 18,6 v-14 a18,18 0 0 1 -18,-18Z" fill="#fe2c55" transform="translate(3,2)"/><path d="M8,-40 v52 a14,14 0 1 1 -10,-13 v-14 a26,26 0 1 0 22,25 v-30 a30,30 0 0 0 18,6 v-14 a18,18 0 0 1 -18,-18Z" fill="#fff"/></g>
      <text x="0" y="${f(170 * s)}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${f(34 * s)}" fill="#fff">« légende teke teke »</text>`;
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
  const gho = lum(id + 'gl2', o.monstre(t, lPerd), { teinte: [.95, .9, .95], rim: '#ff5a5a', dx: -10 });
  const haut = `<g transform="translate(${f(-offH)},0)" clip-path="url(#${id}cH)"><rect width="1080" height="1920" fill="url(#${id}o)"/>${raies(18, 20, '#fff')}
    <text x="1040" y="${f(yS(1040) - 40)}" text-anchor="end" ${FONT} font-size="150" fill="#000" opacity=".18" transform="rotate(-17.5 1040 ${f(yS(1040) - 40)})">ZEYRO</text>
    <g ${zPerd ? `filter="url(#${id}gr)"` : ''}>${zey}</g>
    <text x="60" y="330" ${FONT} font-size="140" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="3" transform="rotate(-6 60 330)">ZEYRO</text>
    <text x="68" y="400" ${FONT} font-size="40" fill="#ffe6c0" letter-spacing="8" transform="rotate(-6 60 330)">LE BLASÉ</text></g>`;
  const bas = `<g transform="translate(${f(offH)},0)" clip-path="url(#${id}cB)"><rect width="1080" height="1920" fill="url(#${id}r)"/>${raies(18, 40, '#000')}
    <g ${lPerd ? `filter="url(#${id}gr)"` : ''}>${gho}</g>
    <text x="1010" y="1870" text-anchor="end" ${FONT} font-size="120" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="2" transform="rotate(-6 1010 1870)">${o.nom}</text>
    <text x="1010" y="1770" text-anchor="end" ${FONT} font-size="36" fill="#ffc0c0" letter-spacing="8" transform="rotate(-6 1010 1870)">${o.origine}</text></g>`;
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

// sous-titres façon vidéos de référence : petite phrase (1–2 lignes), casse normale, gras italique,
// blanc contour noir fin + ombre, mots-clés en rouge
const CLE = /^(teke|zeyro|meishin|kashima|reiko|jambes|nom|train|coudes|morceaux|legendes|tranquille|erreur|jamais|tiktok|enchante|skate|japon|hokkaido|cours|rails)$/;
const CHUNKS = (() => {
  const out = []; let cur = null;
  for (const w of TL.words) {
    if (!/[a-zA-Z0-9À-ÿ]/.test(w.w)) continue;
    const len = cur ? cur.mots.reduce((a, m) => a + m.w.length + 1, 0) : 0;
    if (!cur || cur.clip !== w.clip || len + w.w.length > 26 || cur.fin) { cur = { clip: w.clip, mots: [] }; out.push(cur); }
    cur.mots.push(w); if (/[.!?…]$/.test(w.w)) cur.fin = true;
  }
  out.forEach((c, i) => { const nx = out[i + 1]; c.t0 = c.mots[0].t0 - .04; c.t1 = nx ? Math.min(nx.mots[0].t0 - .04, c.mots[c.mots.length - 1].t1 + .5) : c.mots[c.mots.length - 1].t1 + .6; });
  return out;
})();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function sousTitres(t, y = 1400) {
  const c = CHUNKS.find(c => t >= c.t0 && t < c.t1); if (!c) return '';
  const L = m => m.reduce((a, x) => a + x.w.length + 1, -1);
  let lignes = [c.mots];
  if (L(c.mots) > 15 && c.mots.length > 1) { let best = 1, bv = 1e9; for (let i = 1; i < c.mots.length; i++) { const v = Math.max(L(c.mots.slice(0, i)), L(c.mots.slice(i))); if (v < bv) { bv = v; best = i; } } lignes = [c.mots.slice(0, best), c.mots.slice(best)]; }
  const pop = 1 + .08 * (1 - easeOut(k01(t, c.t0, c.t0 + .1)));
  const y0 = y - (lignes.length - 1) * 40;
  const ln = lignes.map((L, i) => `<text x="0" y="${i * 80}" text-anchor="middle" font-family="Inter Display, Inter" font-weight="900" font-style="italic" font-size="70" letter-spacing="-1" stroke="#000" stroke-width="9" stroke-linejoin="round" paint-order="stroke">${L.map(m => `<tspan fill="${CLE.test(norm(m.w)) ? '#ff2d3c' : '#fff'}">${esc(m.w.replace(/[«»]/g, '').trim())}</tspan>`).join(' ')}</text>`).join('');
  return `<defs><filter id="stO" x="-20%" y="-40%" width="140%" height="180%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".7"/></filter></defs>
    <g transform="translate(540,${f(y0)}) scale(${f(pop)})" filter="url(#stO)">${ln}</g>`;
}

// =====================================================================
//  PLANS
// =====================================================================

// =====================================================================
//  PLANS
// =====================================================================
const GARE = { teinte: [.8, .86, 1], rim: '#dfe8ff', dx: -8 };
const fondGare = (t, id, x = -.6, cy = 980, o = {}) => D.scene('gare', t, { x, y: 1.55, z: 0, f: 1000, cy, focus: .6, ouverture: 2.4 }, { id, acteurs: [], ...o });
const ZEY = o => ({ hauteur: 1.72, refPx: D.REF.zeyroPied, ...o });
const TK4 = o => ({ hauteur: .9, refPx: 300, largeur: 1, expo: 1.35, ...o });
const zeyB = (id, t, o = {}, L = GARE) => lum(id, heros(o.x ?? 540, o.y ?? 1990, o.s ?? 2.6, t, { id: o.pid ?? 3, vue: 'buste', ...o }), L);
const tkB = (id, t, o = {}, L = GARE) => lum(id, tekeTeke(o.x ?? 540, o.y ?? 2050, o.s ?? 2.6, t, { id: o.pid ?? 40, vue: 'buste', ...o }), L);

// composition du début (et de T3) : Zeyro au téléphone, Teke Teke penchée derrière lui, faux levée
function scenePiege(t, k, id) {
  const tk = tkB(id + 'k', t, { pid: 41, x: 760, y: 1880, s: 2.15, faux: true, sourire: 1, sang: .4, open: .25 + parle(t, 'T1') * .5 + parle(t, 'T3') * .5, penche: -16, regard: [-1, .4], tremble: .15 }, { teinte: [.85, .9, 1.05], rim: '#e6f0ff', dx: -9 });
  const z = zeyB(id + 'z', t, { pid: 42, x: 380, y: 2010, s: 2.35, expr: 'blase', regard: [.5, .9] });
  const tel = telephone(250, 1560, .82, -10, t, { ecran: 'tiktok', id: 9 });
  return fondGare(t, id + 'f', -1.2, 1000) + `<rect width="1080" height="1920" fill="#000" opacity=".25"/>` + zoomSur(tk + z + tel, 560, 900, 1 + k * .12);
}
// panneau lumineux des départs (LED orange)
function panneauDeparts(t, etat) {
  const cl = etat === 'parti' ? (Math.floor(t * 3) % 2) : 1;
  return `<g transform="translate(540,300)"><rect x="-430" y="-110" width="860" height="220" rx="12" fill="#07080a" stroke="#3a3c44" stroke-width="8"/>
    <text x="-390" y="-30" font-family="DejaVu Sans Mono" font-weight="bold" font-size="56" fill="#ff9a1a">終電  23:58</text>
    <text x="-390" y="60" font-family="DejaVu Sans Mono" font-weight="bold" font-size="50" fill="${etat === 'parti' ? '#ff3a2a' : '#ff9a1a'}" opacity="${cl}">${etat === 'parti' ? 'DERNIER TRAIN : PARTI' : 'SAPPORO ▸ 1'}</text></g>`;
}
function affiche(t, k) {
  const port = `<g clip-path="url(#afc)"><rect x="-250" y="-290" width="500" height="430" fill="#2a3040"/>${tekeTeke(0, 300, 1.15, t, { id: 44, vue: 'buste', sourire: .35, open: .1 })}</g>`;
  return `<defs>${C.lineaire('afp', [[0, '#ece4d0'], [1, '#c8bc9c']])}<clipPath id="afc"><rect x="-250" y="-290" width="500" height="430"/></clipPath>${C.radial('afv', [[0, '#000', 0], [1, '#2a1e08', .5]])}</defs>
    <g transform="translate(540,${f(960 + (1 - easeOut(k)) * 1400)}) rotate(${f(3 - (1 - easeOut(k)) * 12)}) scale(1.08)">
      <rect x="-370" y="-560" width="740" height="1080" fill="#000" opacity=".5" transform="translate(16,20)"/>
      <rect x="-370" y="-560" width="740" height="1080" fill="url(#afp)"/><rect x="-370" y="-560" width="740" height="1080" fill="url(#afv)"/>
      <text x="0" y="-440" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="86" fill="#1a1008">RECHERCHÉE</text>
      <rect x="-300" y="-420" width="600" height="8" fill="#1a1008"/>
      <g transform="translate(0,-60)">${port}<rect x="-250" y="-290" width="500" height="430" fill="none" stroke="#1a1008" stroke-width="10"/></g>
      <text x="0" y="230" text-anchor="middle" font-family="Noto Sans CJK JP, Noto Sans JP, sans-serif" font-weight="900" font-size="120" fill="#a01010">テケテケ</text>
      <text x="0" y="320" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="66" fill="#1a1008">TEKE TEKE</text>
      <text x="0" y="390" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="38" fill="#3a2010">Hokkaido · Japon</text>
      <text x="0" y="470" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="30" fill="#a01010">SI TU L'ENTENDS, NE COURS PAS</text>
      <circle cx="-330" cy="-520" r="14" fill="#8a8a8a" stroke="#333" stroke-width="3"/><circle cx="330" cy="-520" r="14" fill="#8a8a8a" stroke="#333" stroke-width="3"/></g>`;
}
const vitesse = (t, n = 30, op = .5) => Array.from({ length: n }, (_, i) => { const y = hash(i, 3) * 1920, x = ((t * 3000 + hash(i, 4) * 2400) % 2400) - 600; return `<rect x="${f(x)}" y="${f(y)}" width="${f(200 + hash(i, 5) * 500)}" height="${f(2 + hash(i, 6) * 6)}" fill="#fff" opacity="${f(op * hash(i, 7))}"/>`; }).join('');
const MS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const parleTk = t => MS.reduce((a, c) => Math.max(a, parle(t, c)), 0);

const PLANS = [
  // ---- T1 : la fin d'abord. Noir + « teke teke », puis le piège : elle penchée sur lui, faux levée
  [0, t => {
    if (t < A('T1') - .1) return { c: `<rect width="1080" height="1920" fill="#000"/>`, sansSous: true };
    const k = k01(t, A('T1') - .1, A('N1')), ap = k01(t, A('T1') - .1, A('T1') + .3);
    return { c: `<g opacity="${f(ap)}">${scenePiege(t, k, 'a')}</g>`, zoom: .02 * k };
  }],
  // ---- N1 : image figée qui se fissure puis se coupe en deux → « TROIS MINUTES PLUS TÔT »
  [A('N1'), t => {
    const tf = A('N1') - .05, dx = W('N1', 'deux'), mc = W('N1', 'morceaux') + .4;
    if (t >= mc) {
      const k = k01(t, mc, mc + .2), q = Math.floor(t * 12);
      return { c: `<rect width="1080" height="1920" fill="#000"/><g opacity="${f(k)}"><text x="540" y="930" text-anchor="middle" ${FONT} font-size="92" fill="#fff" letter-spacing="3">TROIS MINUTES</text><text x="540" y="1040" text-anchor="middle" ${FONT} font-size="92" fill="#ff2d3c" letter-spacing="3">PLUS TÔT…</text></g><rect x="0" y="0" width="1080" height="1920" fill="#fff" opacity="${f(hash(q, 4) * .04)}"/>`, sansSous: false, sousY: 1400 };
    }
    const img = `<g filter="url(#gris)">${scenePiege(tf, 1, 'b')}</g>`;
    const kc = k01(t, A('N1') + .3, dx);
    let fiss = ''; const r = C.rng(5);
    let x = 560, y = 0; const pts = [[x, y]]; while (y < 1920) { y += 60 + r() * 80; x += (r() - .5) * 120; pts.push([x, y]); }
    const n = Math.floor(pts.length * kc);
    if (n > 1) fiss = `<path d="M${pts.slice(0, n).map(p => `${f(p[0])},${f(p[1])}`).join('L')}" stroke="#fff" stroke-width="5" fill="none"/>`;
    const sp = easeOut(k01(t, dx, dx + .35)) * 90;
    const moit = (side) => `<g clip-path="url(#cp${side})" transform="translate(${side * sp},${Math.abs(side) * sp * .3}) rotate(${f(side * sp * .03)} 540 960)">${img}${fiss}</g>`;
    const clip = `<defs><filter id="gris" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".15"/></filter>
      <clipPath id="cp-1"><path d="M-200,-200 L${pts.map(p => `${f(p[0])},${f(p[1])}`).join('L')} L560,2200 L-200,2200Z"/></clipPath><clipPath id="cp1"><path d="M1300,-200 L${pts.map(p => `${f(p[0])},${f(p[1])}`).join('L')} L560,2200 L1300,2200Z"/></clipPath></defs>`;
    return { c: `<rect width="1080" height="1920" fill="#000"/>` + clip + (sp > 0 ? moit(-1) + moit(1) : img + fiss), fx: { flash: t > dx && t < dx + 2 / 30 ? .7 : 0, secousse: t > dx ? 1 - k01(t, dx, dx + .4) : 0 } };
  }],
  // ---- TITRE : écran VS ép.2 (score 0 – 1)
  [A('TITRE'), t => ({ c: ecranVS(t, A('TITRE'), { id: 'vt', z: 0, l: 1, ep: 'ÉP. 2', nom: 'TEKE TEKE', origine: 'LÉGENDE DU JAPON', monstre: (tt, perd) => lum('vtm', tekeTeke(640, 2190, 2.25, tt, { id: 92, vue: 'buste', sourire: 1, open: .3 + .1 * Math.sin(tt * 3), mains: 'griffes', tremble: .3 }), { teinte: [.95, .92, .98], rim: '#ff6a6a', dx: -10 }) }), fx: { flash: t < A('TITRE') + 2 / 30 ? .9 : 0 }, sansSous: true })],
  // ---- N2 : affiche → flash-back rails (le train) → elle rampe sous le néon
  [A('N2'), t => {
    const le = W('N2', 'le'), deux = W('N2', 'deux'), dep = W('N2', 'depuis');
    if (t < le - .05) return { c: `<rect width="1080" height="1920" fill="#1a1c24"/>` + affiche(t, k01(t, A('N2'), A('N2') + .45)), zoom: .03 * k01(t, A('N2'), le), sousY: 1660 };
    if (t < dep - .05) {
      const k = k01(t, le - .05, deux), Zt = lerp(70, 1.2, easeIn(k));
      const cam = D.epaule({ x: 4, y: -.45, z: 0, f: 1000, cy: 1000, focus: 8, ouverture: .6 }, t, .6 + k * 2);
      const fl = t > deux ? Math.max(0, 1 - (t - deux) * 2.5) : k * .3;
      return { c: `<g filter="url(#sepia)">${D.scene('gare', t, cam, { id: 'c', train: t < deux ? Zt : null, flash: fl, pasDeLune: true })}</g><defs><filter id="sepia" color-interpolation-filters="sRGB"><feColorMatrix values=".5 .4 .2 0 0  .4 .4 .2 0 0  .3 .3 .2 0 0  0 0 0 1 0"/></filter></defs>`
        + (t > deux ? `<rect width="1080" height="1920" fill="#a00010" opacity="${f(.35 * (1 - k01(t, deux, deux + .6)))}"/>` : ''), fx: { flash: t > deux && t < deux + 2 / 30 ? 1 : 0, secousse: t > deux ? 1 - k01(t, deux, deux + .5) : k * .4 } };
    }
    const k = k01(t, dep, A('N3')), tekes = TL.words.filter(w => w.clip === 'N2' && norm(w.w) === 'teke').map(w => w.t0);
    const coup = tekes.some(x => t > x && t < x + .12);
    const cam = D.epaule({ x: -.3, y: .45, z: 0, f: 1000, cy: 1150, focus: 4, ouverture: 1 }, t, .5);
    const acteurs = [TK4({ X: .2, Z: lerp(10, 3.2, easeInOut(k)), rendu: (x, y, s2) => tekeTeke(x, y, s2, t, { id: 45, vue: 'rampe', open: .3, cadence: 1.6 }) })];
    return { c: D.scene('gare', t, cam, { id: 'd', acteurs }), fx: { secousse: coup ? .5 : 0 } };
  }],
  // ---- N3 / N4 / N5 : les 3 règles
  [A('N3'), t => {
    const k = k01(t, A('N3'), A('N4'));
    const cam = D.epaule({ x: -1, y: 1.6, z: 0, f: 1000, cy: 960, focus: 12, ouverture: .6 }, t, .5);
    const acteurs = [TK4({ X: .5, Z: lerp(12, 5, k), rendu: (x, y, s2) => tekeTeke(x, y, s2, t, { id: 46, vue: 'rampe', open: .3, cadence: 4.5 }) })];
    return { c: D.scene('gare', t, cam, { id: 'e', acteurs }) + `<rect width="1080" height="1920" fill="#000" opacity=".3"/>`, ui: regle(1, 'NE COURS JAMAIS', 'Elle est plus rapide qu\'un train.', k01(t, A('N3'), A('N3') + .3)) };
  }],
  [A('N4'), t => {
    const k = k01(t, A('N4'), A('N5'));
    const cam = D.epaule({ x: 4, y: -.5, z: lerp(0, 3, k), f: 1000, cy: 1000, focus: 8, ouverture: .6 }, t, .4);
    return { c: D.scene('gare', t, cam, { id: 'f', acteurs: [] }) + `<rect width="1080" height="1920" fill="#000" opacity=".3"/>`, ui: regle(2, 'OÙ SONT MES JAMBES ?', 'Réponds : « Sur la ligne Meishin. »', k01(t, A('N4'), A('N4') + .3)) };
  }],
  [A('N5'), t => {
    const k = k01(t, A('N5'), A('N6')), gl = (t * .5) % 1;
    const fond = `<defs>${C.radial('n5r', [[0, '#2a3248'], [1, '#020306']], { cx: .5, cy: .6, r: .8 })}${C.lineaire('n5g', [[0, '#fff', 0], [.5, '#fff', .8], [1, '#fff', 0]], 0, 0, 1, 0)}</defs><rect width="1080" height="1920" fill="url(#n5r)"/>`;
    const fx = faux('n5', 760, 1900, 330, lerp(-30, -18, k));
    return { c: fond + zoomSur(fx, 540, 1000, 1 + k * .15) + `<rect x="${f(-300 + gl * 1800)}" y="0" width="160" height="1920" fill="url(#n5g)" opacity=".25" transform="rotate(20 540 960)" style="mix-blend-mode:screen"/>`, ui: regle(3, 'SON NOM ?', 'Réponds : « Kashima Reiko. »', k01(t, A('N5'), A('N5') + .3)) };
  }],
  // ---- N6 : quai vide, le dernier train est parti ; Zeyro de dos
  [A('N6'), t => {
    const k = k01(t, A('N6'), A('Z1')), dt = W('N6', 'dernier');
    const cam = D.epaule({ x: -.9, y: 1.7, z: lerp(-1, .2, k), f: 1000, cy: 960, focus: 5, ouverture: .8 }, t, .5);
    const acteurs = [ZEY({ X: .1, Z: 4.6, refPx: D.REF.zeyroDos, souffle: [.05, 1], rendu: (x, y, s2) => heros(x, y, s2, t, { id: 50, vue: 'dos', pose: 0, lampe: false }) })];
    return { c: D.scene('gare', t, cam, { id: 'g', acteurs, train: null }), ui: panneauDeparts(t, t > dt ? 'parti' : 'ok') };
  }],
  // ---- Z1 : GP, paupières lourdes
  [A('Z1'), t => {
    const k = k01(t, A('Z1'), A('T2'));
    return { c: fondGare(t, 'h', -.4) + zoomSur(zeyB('z1', t, { pid: 51, expr: 'blase', parle: parle(t, 'Z1'), regard: [.3, .4] }), 540, 860, 1 + easeInOut(k) * .25) };
  }],
  // ---- T2 : au ras du sol, elle approche par à-coups dans le noir
  [A('T2'), t => {
    const k = k01(t, A('T2') - .2, A('Z2')), sacc = x => { const n = 3, i = Math.floor(x * n), r = x * n - i; return (i + easeInOut(clamp(r * 2, 0, 1))) / n; };
    const cam = D.epaule({ x: -.4, y: .3, z: 0, f: 1000, cy: 1200, focus: 4, ouverture: 1 }, t, .6);
    const acteurs = [TK4({ X: .15, Z: lerp(9, 2.6, sacc(k)), rendu: (x, y, s2) => tekeTeke(x, y, s2, t, { id: 52, vue: 'rampe', open: .4 + parle(t, 'T2') * .4, cadence: 2.4 }) })];
    return { c: D.scene('gare', t, cam, { id: 'i', acteurs, neonsOff: .25 }) };
  }],
  // ---- Z2 : il ne se retourne même pas → RÈGLE 1 ✔
  [A('Z2'), t => {
    const k = k01(t, A('Z2'), A('T3')), ok = W('Z2', 'jamais');
    return { c: fondGare(t, 'j', -.2) + zoomSur(zeyB('z2', t, { pid: 53, expr: 'blase', parle: parle(t, 'Z2'), regard: [.3, .8] }) + telephone(820, 1760, .95, 12, t, { ecran: 'tiktok', id: 3 }), 540, 860, 1.05 + k * .08),
      ui: regle(1, 'NE COURS JAMAIS', 'Il a même pas bougé.', k01(t, ok - .4, ok - .1), 'ok', k01(t, ok + .1, ok + .35)) };
  }],
  // ---- T3 : le piège du début, en mouvement
  [A('T3'), t => ({ c: scenePiege(t, k01(t, A('T3'), A('Z3')), 'k'), fx: { chroma: 3 } })],
  // ---- Z3 : zoom comique → RÈGLE 2 ✔
  [A('Z3'), t => {
    const sn = easeOut(k01(t, A('Z3'), A('Z3') + .14)), ok = W('Z3', 'franchement');
    return { c: fondGare(t, 'l', .2) + zoomSur(zeyB('z3', t, { pid: 54, expr: 'narquois', parle: parle(t, 'Z3'), regard: [-.6, 0] }), 560, 820, 1 + sn * .4),
      ui: regle(2, 'LIGNE MEISHIN', 'Bonne réponse.', k01(t, ok - .5, ok - .2), 'ok', k01(t, ok, ok + .25)) };
  }],
  // ---- T4 : SCREAMER « COMMENT TU SAIS ÇA ?! » — subliminal négatif, sang, éclaboussures sur l'objectif, glitch
  [A('T4'), t => {
    const t0 = A('T4') + .12, e = C.effetsScreamer(t, t0), q = Math.floor(t * 30);
    const tete = to => tkB('t4', t, { pid: 55, y: 2120, s: 2.3, screamer: t0, sourire: 1, mains: 'griffes', tremble: 1.3, sang: 1, ...to }, { teinte: [.95, .9, .95], rim: '#ff5050', dx: -10 });
    if (t < t0) {   // noir, puis 2 images subliminales en négatif
      const sub = t > t0 - .1 && t < t0 - .03;
      return { c: `<rect width="1080" height="1920" fill="#000"/>` + (sub ? `<defs><filter id="neg" color-interpolation-filters="sRGB"><feColorMatrix values="-1 0 0 0 1  0 -1 0 0 1  0 0 -1 0 1  0 0 0 1 0"/></filter></defs><g filter="url(#neg)">${zoomSur(tete({ screamer: undefined, open: 1 }), 540, 1350, 1.25)}</g>` : ''), sansSous: true };
    }
    let c = fondGare(t, 'm', 1, 1000) + `<rect width="1080" height="1920" fill="#200004" opacity=".6"/>` + tete({});
    const d = t - t0;
    if (d < .5 && hash(q, 31) < .6) {   // glitch : bandes horizontales décalées
      let g = ''; for (let i = 0; i < 6; i++) { const y = hash(q * 7 + i, 32) * 1920, h = 30 + hash(q * 7 + i, 33) * 160, dx = (hash(q * 7 + i, 34) - .5) * 160;
        g += `<defs><clipPath id="gl${i}"><rect x="0" y="${f(y)}" width="1080" height="${f(h)}"/></clipPath></defs><g clip-path="url(#gl${i})" transform="translate(${f(dx)},0)">${c}</g>`; }
      c += g;
    }
    // éclaboussures de sang sur l'objectif, qui coulent
    let sp = '';
    if (d > .17) for (let i = 0; i < 16; i++) {
      const x = hash(i, 41) * 1080, y = hash(i, 42) * 1500, rr = 20 + hash(i, 43) * 90, k = easeOut(k01(d, .17, .25)), L = (d - .2) * (120 + hash(i, 44) * 380);
      sp += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * k)}" fill="url(#spg)"/>` + (L > 0 ? `<path d="M${f(x - rr * .25)},${f(y)} L${f(x - rr * .12)},${f(y + L)} Q${f(x)},${f(y + L + rr * .3)} ${f(x + rr * .12)},${f(y + L)} L${f(x + rr * .25)},${f(y)}Z" fill="#8a0012" opacity=".9"/>` : '');
      for (let j = 0; j < 5; j++) sp += `<circle cx="${f(x + (hash(i * 5 + j, 45) - .5) * rr * 4)}" cy="${f(y + (hash(i * 5 + j, 46) - .5) * rr * 4)}" r="${f(rr * .15 * k)}" fill="#7a0010"/>`;
    }
    const defs = `<defs>${C.radial('spg', [[0, '#b0001c', .95], [.7, '#7a0010', .9], [1, '#4a0008', 0]])}</defs>`;
    const rouge = d > .17 && d < .17 + 3 / 30 ? `<rect width="1080" height="1920" fill="#ff0018" opacity=".55" style="mix-blend-mode:screen"/>` : '';
    return { c: c + defs + sp + rouge, fx: { ...e, chroma: Math.max(e.chroma, 10) } };
  }],
  // ---- Z4 : « TikTok. » (il montre son écran)
  [A('Z4'), t => ({ c: fondGare(t, 'n', -.3) + zoomSur(zeyB('z4', t, { pid: 56, expr: 'blase', parle: parle(t, 'Z4'), regard: [-.2, 0] }) + telephone(810, 1250, 1.1, 8, t, { ecran: 'tiktok', id: 4 }), 540, 900, 1.08) })],
  // ---- T5 : contre-plongée, elle lève la faux
  [A('T5'), t => {
    const k = k01(t, A('T5'), A('N7'));
    return { c: fondGare(t, 'o', .5, 1450) + `<rect width="1080" height="1920" fill="#000" opacity=".35"/>` + zoomSur(tkB('t5', t, { pid: 57, y: 2100, s: 2.4, faux: easeInOut(k), sourire: 1, sang: .5, open: .2 + parle(t, 'T5') * .7, tremble: .5, regard: [0, .6] }), 540, 1000, 1.05 + k * .15, lerp(4, 10, k)), fx: { chroma: 4 + k * 6 } };
  }],
  // ---- N7 : la lame, au ralenti, battement de cœur
  [A('N7'), t => {
    const k = k01(t, A('N7'), A('Z5')), bt = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.2)), 8);
    const fond = `<defs>${C.radial('n7r', [[0, '#1a1e2c'], [1, '#000']], { cx: .5, cy: .5, r: .8 })}${C.radial('n7v', [[0, '#000', 0], [.6, '#000', 0], [1, '#a00010', .8]])}</defs><rect width="1080" height="1920" fill="url(#n7r)"/>`;
    return { c: fond + zoomSur(faux('n7', 800, 1950, 360, lerp(-28, -18, k)), 540, 900, 1.1 + k * .2) + `<rect width="1080" height="1920" fill="url(#n7v)" opacity="${f(.5 + bt * .5)}"/>`, ui: regle(3, 'SON NOM ?', 'Une seule erreur…', 1) };
  }],
  // ---- Z5 : « Kashi… Kashi… » (il cherche)
  [A('Z5'), t => {
    const k = k01(t, A('Z5'), A('T6'));
    return { c: fondGare(t, 'p', -.1) + zoomSur(zeyB('z5', t, { pid: 58, expr: 'neutre', parle: parle(t, 'Z5'), regard: [-.5, -.8] }), 540, 860, 1.05 + k * .2), ui: regle(3, 'SON NOM ?', 'Une seule erreur…', 1) };
  }],
  // ---- T6 : TGP du sourire, la lame descend
  [A('T6'), t => {
    const k = k01(t, A('T6'), A('Z6'));
    return { c: fondGare(t, 'q', .6) + zoomSur(tkB('t6', t, { pid: 59, faux: 1 - k * .6, sourire: 1, sang: .7, open: .15 + parle(t, 'T6') * .5, tremble: .3, regard: [0, .3] }), 540, 760, 1.7 + k * .3), fx: { chroma: 6 } };
  }],
  // ---- Z6 : la lame s'arrête à 1 cm → RÈGLE 3 ✔
  [A('Z6'), t => {
    const km = W('Z6', 'kashima'), ok = W('Z6', 'reiko'), d = easeIn(k01(t, A('Z6'), km + .1)), st = t > km + .1;
    const lame = faux('z6', 980 - d * 60, lerp(-200, 520, d), 300, -95 + d * 10);
    const sh = st ? Math.max(0, 1 - (t - km - .1) * 4) : 0;
    return { c: fondGare(t, 'r', -.3) + zoomSur(zeyB('z6', t, { pid: 60, expr: t > W('Z6', 'enchante') - .1 ? 'narquois' : 'blase', parle: parle(t, 'Z6'), regard: [.1, -.3] }), 540, 860, 1.05) + `<g transform="translate(${f(Math.sin(t * 90) * sh * 8)},0)">${lame}</g>`,
      ui: regle(3, 'SON NOM ?', 'Kashima Reiko. Enchanté.', k01(t, ok - .3, ok), 'ok', k01(t, ok + .2, ok + .45)), fx: { secousse: sh * .4 } };
  }],
  // ---- N8 : elle s'effondre, assise sur le quai, et pleure
  [A('N8'), t => {
    const k = k01(t, A('N8'), A('T7'));
    const cam = D.epaule({ x: -.6, y: 1.3, z: lerp(0, .5, k), f: 1000, cy: 1020, focus: 3.6, ouverture: 1 }, t, .4);
    const acteurs = [
      TK4({ X: .55, Z: 3.7, rendu: (x, y, s2) => tekeTeke(x, y, s2, t, { id: 61, vue: 'rampe', pleure: t > W('N8', 'pleurer') - .2, sourire: .2, open: .1, cadence: 0 }) }),
      ZEY({ X: -.45, Z: 3.4, rendu: (x, y, s2) => heros(x, y, s2, t, { id: 62, vue: 'pied', expr: 'blase', poches: true, regard: [.6, .4], lampe: false }) })];
    return { c: D.scene('gare', t, cam, { id: 's', acteurs }) };
  }],
  // ---- T7 : GP Teke Teke qui pleure
  [A('T7'), t => {
    const k = k01(t, A('T7'), A('Z7'));
    return { c: fondGare(t, 't', .4) + zoomSur(tkB('t7', t, { pid: 63, pleure: true, sourire: .2, open: .1 + parle(t, 'T7') * .5, mains: k < .45 ? 'visage' : false, regard: [-.3, .2] }), 540, 860, 1.15 + k * .1) };
  }],
  // ---- Z7 : « Tiens. Mon skate. » → le skate roule jusqu'à elle
  [A('Z7'), t => {
    const sk = W('Z7', 'skate') - .1;
    if (t < sk) return { c: fondGare(t, 'u', -.2) + zoomSur(zeyB('z7', t, { pid: 64, expr: 'blase', parle: parle(t, 'Z7'), regard: [.5, .5] }), 540, 860, 1.08) };
    const k = easeOut(k01(t, sk, sk + 1.2));
    const cam = D.epaule({ x: -.2, y: .35, z: 0, f: 1000, cy: 1200, focus: 2.5, ouverture: 1 }, t, .3);
    const acteurs = [TK4({ X: .35, Z: 3.2, rendu: (x, y, s2) => tekeTeke(x, y, s2, t, { id: 65, vue: 'rampe', pleure: k < .9, sourire: k > .9 ? 1 : .2, open: .1, cadence: 0 }) })];
    const bx = lerp(-300, 470, k), roue = t * 900;
    const skate = `<g transform="translate(${f(bx)},1500) rotate(-4)"><rect x="-190" y="-26" width="380" height="34" rx="17" fill="#c8402a" stroke="#1a0a06" stroke-width="5"/><rect x="-180" y="-30" width="360" height="10" rx="5" fill="#1a1a1a"/>${[-120, 120].map(xx => `<circle cx="${xx}" cy="26" r="22" fill="#f0e8c0" stroke="#3a3420" stroke-width="5"/><path d="M${xx},6 L${xx},46" stroke="#3a3420" stroke-width="4" transform="rotate(${f(roue)} ${xx} 26)"/>`).join('')}</g>`;
    return { c: D.scene('gare', t, cam, { id: 'v', acteurs }) + skate };
  }],
  // ---- N9 : elle file en skate plus vite que le train → écran VS 1 – 1
  [A('N9'), t => {
    const z2 = W('N9', 'zeyro', 1) - .15, un = W('N9', 'un'), cm = W('N9', 'commente');
    if (t < z2) {
      const k = k01(t, A('N9'), z2);
      const cam = D.epaule({ x: -.8, y: .5, z: 0, f: 1000, cy: 1150, focus: 3, ouverture: .8 }, t, 1.5);
      const acteurs = [TK4({ X: lerp(.4, -.2, k), Z: lerp(8, 1.2, easeInOut(k)), rendu: (x, y, s2) => tekeTeke(x, y, s2, t, { id: 66, vue: 'skate', sourire: 1, open: .5 }) })];
      return { c: D.scene('gare', t, cam, { id: 'w', acteurs, train: lerp(80, 30, k) }) + vitesse(t, 30, .35), fx: { chroma: 4 * k } };
    }
    const c = ecranVS(t, z2, { id: 'vf', z: t < un ? 0 : 1, l: 1, slam: un, slamSur: 'z', perdant: 'l', nom: 'TEKE TEKE', origine: 'LÉGENDE DU JAPON',
      monstre: (tt, perd) => lum('vfm', tekeTeke(640, 2190, 2.25, tt, { id: 93, vue: 'buste', sourire: perd ? .2 : 1, pleure: perd, open: .2, mains: perd ? false : 'griffes' }), { teinte: [.95, .92, .98], rim: '#ff6a6a', dx: -10 }) });
    return { c, ui: t > cm ? bouton(t, k01(t, cm, cm + .25), 1610) : '', sansSous: t > cm, sousY: 1630, fx: { flash: t > un && t < un + 2 / 30 ? .8 : 0, chroma: t > un ? 10 * (1 - k01(t, un, un + .4)) : 0 } };
  }],
  // ---- Z8 : post-générique : quai vide, le dernier néon s'éteint
  [B('N9') + .3, t => {
    const t0 = B('N9') + .3, k = k01(t, t0, DUR);
    const cam = D.epaule({ x: -.7, y: 1.6, z: 0, f: 1000, cy: 960, focus: 4, ouverture: .8 }, t, .4);
    const acteurs = [ZEY({ X: .1, Z: 4.2, refPx: D.REF.zeyroDos, souffle: [.05, 1], rendu: (x, y, s2) => heros(x, y, s2, t, { id: 67, vue: 'dos', pose: 0, lampe: false }) })];
    const lbl = t < t0 + 1.2 ? `<g opacity="${f(1 - k01(t, t0 + .9, t0 + 1.2))}"><text x="540" y="300" text-anchor="middle" ${FONT} font-size="60" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">PENDANT CE TEMPS…</text></g>` : '';
    return { c: D.scene('gare', t, cam, { id: 'x', acteurs, neonsOff: k01(t, B('Z8') - .2, DUR - .1) }), ui: lbl };
  }],
];

PLANS.sort((a, b) => a[0] - b[0]);
const COUPES = PLANS.map(p => p[0]).slice(1);

function image(t) {
  let i = 0; while (i + 1 < PLANS.length && t >= PLANS[i + 1][0]) i++;
  const r = PLANS[i][1](t);
  const fx = { chroma: 0, flash: 0, secousse: 0, ...(r.fx || {}) };
  let svg = C.cadre(r.c, t, { id: 0, zoom: r.zoom || 0, chroma: fx.chroma, flash: fx.flash, secousse: fx.secousse });
  const ui = (r.ui || '') + (r.sansSous ? '' : sousTitres(t, r.sousY || 1400));
  const noir = t > DUR - .25 ? `<rect width="1080" height="1920" fill="#000" opacity="${f(k01(t, DUR - .25, DUR))}"/>` : '';
  return svg.replace(/<\/svg>\s*$/, ui + noir + '</svg>');
}

if (require.main === module) {
  const args = process.argv.slice(2).map(Number);
  if (args.length) (async () => { for (const t of args) await png(image(t), path.join(__dirname, 'build', 'png', `${t}.png`)); })();
  else video(image, DUR, path.join(__dirname, 'build', 'video.mp4'), 4);
}
module.exports = { image, COUPES, sousTitres, CHUNKS };

