// ZEYRO vs LES LÉGENDES — Ép. 3 : LES JNOUN (≈ 75 s, 1080×1920, 30 i/s)
// Le montage suit build/timeline.json (voix ElevenLabs de l'utilisateur) : chaque plan démarre sur une réplique.
// usage : node histoires/zeyro-03-jnoun/episode.js              → build/video.mp4 (sans son)
//         node histoires/zeyro-03-jnoun/episode.js 0.3 12 45    → PNG de contrôle build/png/<t>.png
'use strict';
const path = require('path');
const C = require('../../personnages/communs');
const { f, clamp, lerp, easeIn, easeOut, easeInOut, hash } = C;
const D = require('../../decors/decors3d');
const { heros } = require('../../personnages/heros');
const { djinniya } = require('../../personnages/djinniya');
const { femmeBled } = require('../../personnages/femmeBled');
const I = require('../../decors/interieurs3d');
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
//  HUD : cartes RÈGLE, score, titre, bouton commentaire, sous-titres
// =====================================================================
function tampon(ok, k) {
  const s = lerp(2.6, 1, easeOut(k)), c = ok ? '#22d36a' : '#ff2626';
  return `<g transform="translate(975,-105) rotate(${ok ? -12 : 12}) scale(${f(s * .8)})" opacity="${f(clamp(k * 3, 0, 1))}">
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
    <text x="1010" y="1750" text-anchor="end" ${FONT} font-size="120" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="2" transform="rotate(-6 1010 1750)">${o.nom}</text>
    <text x="1010" y="1650" text-anchor="end" ${FONT} font-size="36" fill="#ffc0c0" letter-spacing="8" transform="rotate(-6 1010 1750)">${o.origine}</text></g>`;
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
const CLE = /^(jnoun|zeyro|bismillah|siphon|djinniya|miroir|biafine|lyon|famille|prenom|mere|couvres|jamais|creme|legendes|homme|hurle|fils|bled|bouillante|promis|minuit|masques|souris|arrives)$/;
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
//  ÉLÉMENTS PROPRES À L'ÉP. 3
// =====================================================================
const CHAUDI = { teinte: [1.05, .86, .68], rim: '#ffc27a', dx: 8 };
const LUNE = { teinte: [.62, .7, .98], rim: '#a8bcff', dx: -8 };
const SDB = { teinte: [.84, .94, .9], rim: '#e0fff0', dx: -6 };
const FEU = { teinte: [1.1, .78, .6], rim: '#ff8a3a', dx: 9 };
const zeyB = (id, t, o = {}, L = CHAUDI) => lum(id, heros(o.x ?? 540, o.y ?? 1990, o.s ?? 2.6, t, { id: o.pid ?? 3, vue: 'buste', ...o }), L);
const djB = (id, t, o = {}) => djinniya(o.x ?? 540, o.y ?? 2000, o.s ?? 2.5, t, { id: o.pid ?? 40, vue: 'buste', ...o });
const fond = (nom, t, id, cam, o = {}, flou = 7) => flouG(id + 'fl', flou, I.interieur(nom, t, cam, { id, ...o }));
const ZEY = o => ({ hauteur: 1.72, refPx: D.REF.zeyroPied, ...o });
const vignette = (op = .6) => `<defs>${C.radial('vgE', [[0, '#000', 0], [.55, '#000', 0], [1, '#000', op]])}</defs><rect width="1080" height="1920" fill="url(#vgE)"/>`;
const lueur = (x, y, r, col, op) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}" opacity="${f(op)}" filter="url(#lgF)" style="mix-blend-mode:screen"/><defs>${C.flou('lgF', 60)}</defs>`;
// paires d'yeux de feu dans le noir (silhouette cachée, famille de djinns…)
function yeux(x, y, s, op, t, seed = 0) {
  if (op <= 0) return '';
  const cl = Math.abs(Math.sin(t * 1.7 + seed * 3)) > .97 ? .15 : 1;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})" opacity="${f(op)}">${[-1, 1].map(sd => `<ellipse cx="${sd * 22}" cy="0" rx="26" ry="${f(14 * cl)}" fill="#ff7010" opacity=".45" filter="url(#ygF)"/><ellipse cx="${sd * 22}" cy="0" rx="11" ry="${f(6 * cl)}" fill="#ffc040"/><ellipse cx="${sd * 22}" cy="0" rx="2" ry="${f(6 * cl)}" fill="#200800"/>`).join('')}</g><defs>${C.flou('ygF', 10)}</defs>`;
}
const silhouette = (x, y, s, op, t) => op <= 0 ? '' : `<g opacity="${f(op)}"><path d="M${f(x - 60 * s)},${f(y + 260 * s)} C${f(x - 70 * s)},${f(y + 80 * s)} ${f(x - 55 * s)},${f(y - 40 * s)} ${f(x)},${f(y - 60 * s)} C${f(x + 55 * s)},${f(y - 40 * s)} ${f(x + 70 * s)},${f(y + 80 * s)} ${f(x + 60 * s)},${f(y + 260 * s)}Z" fill="#000"/>${yeux(x, y, s * .9, 1, t, 3)}</g>`;

// bulle « réponse au commentaire » (format natif TikTok)
function bulle(t, k) {
  if (k <= 0) return '';
  const s = easeOut(k) * (1 + .04 * Math.sin(t * 6) * (1 - k01(t, 0, 2)));
  return `<g transform="translate(540,430) scale(${f(s)}) rotate(-2)">
    <rect x="-440" y="-120" width="880" height="240" rx="34" fill="#000" opacity=".35" transform="translate(8,12)"/>
    <rect x="-440" y="-120" width="880" height="240" rx="34" fill="#fff"/>
    <defs>${C.lineaire('avB', [[0, '#ff9a3a'], [1, '#c0306a']])}</defs>
    <circle cx="-360" cy="-46" r="40" fill="url(#avB)"/><text x="-360" y="-32" text-anchor="middle" ${FONT} font-size="40" fill="#fff">N</text>
    <text x="-300" y="-58" font-family="Inter" font-weight="600" font-size="30" fill="#8a8a92">Réponse au commentaire de nour_213</text>
    <text x="-300" y="-12" font-family="Inter" font-weight="600" font-size="26" fill="#b0b0b8">il y a 2 h · ♥ 14,2 k</text>
    <text x="-400" y="72" ${FONT} font-size="54" fill="#111">fais les jnoun si t'es un homme</text></g>`;
}
const SLEEVE = '<path d="M-55,-40 L55,-40 L70,620 L-70,620Z" fill="#141418"/><path d="M-62,-60 L62,-60 L60,-10 L-60,-10Z" fill="#e8742a"/><ellipse cx="0" cy="-95" rx="88" ry="72" fill="#b98258" stroke="#3a2010" stroke-width="5"/><path d="M-60,-120 Q0,-140 60,-120 M-64,-95 Q0,-112 64,-95 M-60,-70 Q0,-86 60,-70" stroke="#7a4a2a" stroke-width="5" fill="none"/>';
// gros plan versement : casserole qui verse l'eau bouillante dans le siphon (ou le tube de crème)
function versement(t, k, mode) {
  const creme = mode === 'creme';
  let s = `<defs>${C.radial('bacR', [[0, '#3a3e44'], [.7, '#8a9098'], [1, '#c8ccd2']])}${C.radial('trouR', [[0, '#000'], [.7, '#050505'], [1, '#2a2a2e']])}${C.lineaire('casL', [[0, '#c8ccd4'], [.5, '#7a7e88'], [1, '#3a3c42']], 0, 0, 1, 0)}${C.flou('vpF', 30)}${C.flou('eaF', 4)}</defs>`;
  s += `<ellipse cx="540" cy="1330" rx="560" ry="260" fill="url(#bacR)"/><ellipse cx="540" cy="1330" rx="470" ry="200" fill="#4a4e56"/><ellipse cx="540" cy="1360" rx="470" ry="180" fill="#2a2e34" opacity=".6"/>`;
  s += `<ellipse cx="540" cy="1360" rx="70" ry="30" fill="url(#trouR)"/>${[-1, 0, 1].map(i => `<path d="M${470 + 0},${1360 + i * 10} L610,${1360 + i * 10}" stroke="#6a6e76" stroke-width="5"/>`).join('')}`;
  if (!creme) {
    const ang = -(38 + 4 * Math.sin(t * 2)), ra = ang * Math.PI / 180;
    s += `<g transform="translate(700,600) rotate(${f(ang)})"><rect x="-210" y="-120" width="420" height="230" rx="30" fill="url(#casL)" stroke="#1a1a1e" stroke-width="6"/><rect x="-230" y="-140" width="460" height="40" rx="18" fill="#9aa0a8" stroke="#1a1a1e" stroke-width="5"/><rect x="200" y="-30" width="300" height="44" rx="20" fill="#1a1410"/><g transform="translate(520,-8) rotate(-90)">${SLEEVE}</g></g>`;
    const lip = [700 + (-232) * Math.cos(ra) - (-128) * Math.sin(ra), 600 + (-232) * Math.sin(ra) + (-128) * Math.cos(ra)];
    const wob = i => Math.sin(t * 13 + i * 1.7) * 6 * i / 8;
    const gauche = Array.from({ length: 9 }, (_, i) => `${f(lip[0] - 22 + (545 - lip[0]) * (i / 8) ** 1.6 + wob(i) + 12 * i / 8)},${f(lip[1] + (1350 - lip[1]) * i / 8)}`);
    const droite = Array.from({ length: 9 }, (_, i) => `${f(lip[0] + 22 + (545 - lip[0]) * (i / 8) ** 1.6 + wob(i) - 12 * i / 8)},${f(lip[1] + (1350 - lip[1]) * i / 8)}`).reverse();
    s += `<path d="M${gauche.join('L')}L${droite.join('L')}Z" fill="#cfe6f4" opacity=".85" filter="url(#eaF)"/><path d="M${gauche.join('L')}L${droite.join('L')}Z" fill="#ffffff" opacity=".35"/>`;
    for (let i = 0; i < 6; i++) { const ph = (t * 2.2 + i / 6) % 1, yy = lip[1] + (1350 - lip[1]) * ph, xx = lip[0] + (545 - lip[0]) * ph ** 1.6 + wob(ph * 8) - 4; s += `<path d="M${f(xx)},${f(yy)} l2,${f(50 + 60 * ph)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`; }
    for (let i = 0; i < 12; i++) { const ph = (t * 1.6 + i / 12) % 1; s += `<circle cx="${f(540 + Math.cos(i * 2.4) * ph * 160)}" cy="${f(1350 - Math.sin(ph * Math.PI) * 90)}" r="${f(6 + 6 * (1 - ph))}" fill="#e8f4ff" opacity="${f(.8 * (1 - ph))}"/>`; }
    for (let i = 0; i < 9; i++) { const ph = (t * .5 + i / 9) % 1; s += `<ellipse cx="${f(540 + Math.sin(i * 1.7 + t) * 120 * ph)}" cy="${f(1300 - ph * 900)}" rx="${f(120 + ph * 220)}" ry="${f(90 + ph * 150)}" fill="#eef2f8" opacity="${f(.32 * Math.sin(ph * Math.PI))}" filter="url(#vpF)"/>`; }
  } else {
    s += `<rect x="478" y="200" width="140" height="300" rx="20" fill="#f4f6f8" stroke="#1a1a1e" stroke-width="5"/><rect x="478" y="330" width="140" height="64" fill="#e8622a"/><rect x="478" y="394" width="140" height="22" fill="#2a6ab8"/><text x="548" y="374" text-anchor="middle" ${FONT} font-size="30" fill="#fff">CRÈME</text><path d="M518,500 L578,500 L564,550 L532,550Z" fill="#d8dadc" stroke="#1a1a1e" stroke-width="4"/><g transform="translate(548,170) rotate(180)">${SLEEVE}</g>`;
    const L = 800 * easeOut(k), y0 = 550;
    s += `<path d="M545,${y0} C${f(545 + 10 * Math.sin(t * 5))},${f(y0 + L * .4)} ${f(540 - 8 * Math.sin(t * 4))},${f(y0 + L * .8)} 543,${f(y0 + L)}" stroke="#f6f4ee" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M537,${y0} L537,${f(y0 + L * .95)}" stroke="#ffffff" stroke-width="7" opacity=".9"/><path d="M553,${y0} L553,${f(y0 + L * .95)}" stroke="#d6d2c6" stroke-width="5" opacity=".8"/>`;
    if (k > .85) { const q = k01(k, .85, 1); s += `<ellipse cx="540" cy="1360" rx="${f(95 * q)}" ry="${f(32 * q)}" fill="#f4f2ec"/><ellipse cx="540" cy="1345" rx="${f(60 * q)}" ry="${f(22 * q)}" fill="#fff"/><ellipse cx="545" cy="1330" rx="${f(30 * q)}" ry="${f(14 * q)}" fill="#fff"/>`; }
  }
  return s;
}
// Zeyro couché (gros plan lit) : tête sur l'oreiller, couverture kabyle
function litGP(t, id, o = {}) {
  const u = 170 * 2.1, PX = 430, PY = 1000;
  let s = fond('chambre', t, id + 'c', { x: .4, y: .9, z: .6, f: 760, cy: 1000 }, { porteOuverte: o.porte ?? .3, silhouettePorte: o.silP }, 5);
  s += `<rect width="1080" height="1920" fill="#000" opacity=".25"/>`;
  s += `<ellipse cx="${PX + 20}" cy="${PY + 40}" rx="380" ry="170" fill="#c8c0b0"/><ellipse cx="${PX + 20}" cy="${PY + 10}" rx="340" ry="130" fill="#dcd4c4"/>`;
  s += lum(id + 'zl', `<g transform="translate(${PX},${PY}) rotate(-78) translate(-540,${f(-(1990 - 2.13 * u))})">${heros(540, 1990, 2.1, t, { id: 61, vue: 'buste', expr: o.expr || 'dort', parle: o.parle || 0, regard: [0, 0] })}</g>`, o.L || LUNE);
  const bl = `M${PX + 270},${PY - 360} C700,${PY - 380} 1000,${PY - 260} 1200,${PY - 220} L1200,2000 L-100,2000 L-100,${PY + 430} C${PX + 20},${PY + 400} ${PX + 250},${PY + 220} ${PX + 270},${PY - 360}Z`;
  s += `<defs><clipPath id="${id}bk"><path d="${bl}"/></clipPath></defs><path d="${bl}" fill="#7a2222"/><g clip-path="url(#${id}bk)">${[0, 1, 2, 3, 4].map(i => `<path d="M-100,${PY + 260 + i * 150} C300,${PY + 100 + i * 150} 700,${PY - 60 + i * 150} 1200,${PY - 120 + i * 150}" stroke="${['#c8a030', '#1e5a3a', '#e0d4b8', '#c8a030', '#1e5a3a'][i]}" stroke-width="26" fill="none"/>`).join('')}<rect width="1080" height="1920" fill="url(#${id}bs)"/></g>`;
  s += `<defs>${C.lineaire(id + 'bs', [[0, '#000', .2], [1, '#000', .75]])}</defs>`;
  return s;
}

// =====================================================================
//  PLANS
// =====================================================================
const t3 = A('D4') + .06;          // instant du screamer
const PLANS = [
  // ---- Z1 : hook — bulle de commentaire + Zeyro qui la lit (silhouette cachée à la fenêtre derrière lui, 1,3 s → 1,7 s)
  [0, t => {
    const k = k01(t, A('Z1'), A('Z1') + .25), ok = W('Z1', "d'accord");
    const bg = fond('cuisine', t, 'a', { x: .55, y: 1.6, z: .2, f: 700, cy: 900 }, { silhouetteFenetre: fp => silhouette(lerp(fp[0].x, fp[1].x, .45), lerp(fp[3].y, fp[0].y, .45), .5, t > 1.3 && t < 1.7 ? 1 : 0, t) }, 6);
    const z = zeyB('z1', t, { pid: 11, expr: 'blase', parle: parle(t, 'Z1'), regard: [.2, -.8] });
    const punch = t > ok ? 1 + .08 * (1 - k01(t, ok, ok + .25)) : 1;
    return { c: bg + zoomSur(z, 640, 1300, 1.02 * punch) + vignette(.5), ui: bulle(t, k), sousY: 1560 };
  }],
  // ---- N1 : travelling dans la rue du bled, de nuit
  [A('N1'), t => {
    const k = k01(t, A('N1'), A('TITRE'));
    const cam = D.epaule({ x: lerp(.4, -.2, k), y: 1.65, z: lerp(0, 16, easeInOut(k)), f: 1000, cy: 980, focus: 10, ouverture: .6 }, t, .5);
    return { c: D.scene('bled', t, cam, { id: 'b', heure: 'nuit' }) + vignette(.55) };
  }],
  [A('TITRE'), t => ({ c: ecranVS(t, A('TITRE'), { id: 'vt', z: 1, l: 1, ep: 'ÉP. 3', nom: 'LES JNOUN', origine: 'LÉGENDE DU MAGHREB', monstre: tt => djinniya(640, 2150, 2.2, tt, { id: 91, vue: 'buste', mains: 'griffes', open: .3, colere: .8 }) }), fx: { flash: t < A('TITRE') + 2 / 30 ? .9 : 0 }, sansSous: true })],
  // ---- N2 : la cuisine de mémé, vapeur → gros plan : il verse dans le siphon… sans dire Bismillah
  [A('N2'), t => {
    const sp = W('N2', 'siphon') - .5, sans = W('N2', 'sans');
    if (t < sp) {
      const k = k01(t, A('N2'), sp);
      const cam = D.epaule({ x: lerp(-.3, .5, k), y: 1.6, z: lerp(-.2, 1.1, easeInOut(k)), f: 720, cy: 920 }, t, .4);
      return { c: I.interieur('cuisine', t, cam, { id: 'c', vapeur: 1.2, clignote: .05 }) + vignette(.5) };
    }
    const k = k01(t, sp, B('N2'));
    const bg = fond('cuisine', t, 'c2', { x: 1.0, y: 1.6, z: 1.4, f: 700, cy: 1100 }, { vapeur: 1 }, 10);
    const rouge = t > sans ? .3 * (1 - k01(t, sans + .6, B('N2'))) : 0;
    return { c: bg + `<rect width="1080" height="1920" fill="#000" opacity=".35"/>` + zoomSur(versement(t, k, 'eau'), 540, 1100, 1 + k * .12) + `<rect width="1080" height="1920" fill="#a00808" opacity="${f(rouge)}"/>` + vignette(.6), fx: { secousse: t > sans && t < sans + .3 ? .3 : 0 } };
  }],
  // ---- N3 : plongée dans le tuyau — des yeux s'allument au fond, un cri d'enfant
  [A('N3'), t => {
    const k = k01(t, A('N3'), B('N3')), hu = W('N3', 'hurle');
    const c = I.interieur('tuyau', t, { z: lerp(0, 7, easeIn(k)), f: 900, roll: Math.sin(t * 1.3) * 6 }, { id: 'p', yeux: k01(t, hu - .5, hu) });
    return { c: c + (t > hu ? `<rect width="1080" height="1920" fill="#ff3010" opacity="${f(.25 * (1 - k01(t, hu, hu + .5)))}"/>` : ''), fx: { secousse: t > hu ? .8 * (1 - k01(t, hu, hu + .8)) : 0, chroma: t > hu ? 6 * (1 - k01(t, hu, hu + .6)) : 0 } };
  }],
  // ---- M1 : mémé, paniquée, sous l'ampoule qui grésille
  [A('M1'), t => {
    const k = k01(t, A('M1'), B('M1')), dj = W('M1', 'djinniya');
    const bg = fond('cuisine', t, 'm', { x: .3, y: 1.4, z: .4, f: 680, cy: 860 }, { clignote: .25 }, 7);
    const m = lum('m1m', femmeBled(540, 1980, 2.3, t, { id: 6, age: 'vieille', expr: 'inquiete', parle: parle(t, 'M1'), regard: [-.2, .1] }), CHAUDI);
    const z = t > dj ? 1.14 + .04 * k01(t, dj, B('M1')) : 1.02 + k * .1;
    return { c: bg + zoomSur(m, 540, 1000, z) + vignette(.55), sousY: 1720, fx: { secousse: t > dj && t < dj + .25 ? .35 : 0 } };
  }],
  // ---- N4 → N7 : les 3 règles (chambre de nuit, salle de bain, la porte entrouverte)
  [A('N4'), t => {
    const k = k01(t, A('N4'), A('N5'));
    const cam = D.epaule({ x: .2, y: 1.5, z: lerp(-.3, .2, k), f: 720, cy: 900 }, t, .3);
    const titre = `<g opacity="${f(easeOut(k01(t, A('N4') + .1, A('N4') + .4)))}" transform="translate(540,760)"><text x="0" y="0" text-anchor="middle" ${FONT} font-size="120" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke">3 RÈGLES</text><text x="0" y="80" text-anchor="middle" ${FONT} font-size="44" letter-spacing="8" fill="#ff9a3a">À NE JAMAIS BRISER</text></g>`;
    return { c: I.interieur('chambre', t, cam, { id: 'r', porteOuverte: .2 }) + vignette(.6), ui: titre };
  }],
  [A('N5'), t => {
    const k = k01(t, A('N5'), A('N6'));
    const cam = D.epaule({ x: .1, y: 1.4, z: lerp(.2, .8, k), f: 720, cy: 900 }, t, .3);
    return { c: I.interieur('chambre', t, cam, { id: 'r1', porteOuverte: .3 }) + vignette(.6), ui: regle(1, "NE RÉPONDS JAMAIS", "s'ils t'appellent 3 fois.", k01(t, A('N5'), A('N5') + .3)) };
  }],
  [A('N6'), t => {
    const k = k01(t, A('N6'), A('N7'));
    const cam = D.epaule({ x: 0, y: 1.6, z: lerp(.1, 1.1, easeInOut(k)), f: 720, cy: 860 }, t, .3);
    const miroir = m => `<path d="M${m.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="#0c1214"/><path d="M${f(m[0].x)},${f(m[0].y)} L${f(lerp(m[0].x, m[1].x, .3))},${f(m[0].y)} L${f(m[3].x)},${f(lerp(m[0].y, m[3].y, .6))}Z" fill="#fff" opacity=".07"/>`;
    return { c: I.interieur('sdb', t, cam, { id: 's1', miroir, clignote: .1 }) + vignette(.6), ui: regle(2, 'COUVRE LE MIROIR', 'après minuit.', k01(t, A('N6'), A('N6') + .3)) };
  }],
  [A('N7'), t => {
    const k = k01(t, A('N7'), A('N8'));
    const cam = D.epaule({ x: 1.25, y: 1.5, z: lerp(.6, 1.0, k), f: 760, cy: 900 }, t, .3);
    const silP = fe => yeux(lerp(fe[0].x, fe[3].x, .5), lerp(fe[0].y, fe[1].y, .55), 1.9, k01(t, A('N7') + .6, A('N7') + 1.1), t, 7) + lueur(lerp(fe[0].x, fe[3].x, .5), lerp(fe[0].y, fe[1].y, .55), 120, '#ff6a10', .4 * k01(t, A('N7') + .6, A('N7') + 1.1));
    return { c: I.interieur('chambre', t, cam, { id: 'r3', porteOuverte: .3, silhouettePorte: silP }) + vignette(.65), ui: regle(3, 'LA MÈRE SE VENGE', 'toujours.', k01(t, A('N7'), A('N7') + .3)) };
  }],
  // ---- N8 : 03:00
  [A('N8'), t => {
    const cl = hash(Math.floor(t * 8), 3) < .15 ? .4 : 1;
    return { c: `<rect width="1080" height="1920" fill="#030304"/>` + lueur(540, 900, 300, '#ff2020', .35 * cl) + `<text x="540" y="980" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="260" fill="#ff3030" opacity="${f(cl)}">03:00</text>`, sousY: 1400 };
  }],
  // ---- D1 → D3 : trois appels. Zeyro dort. La porte s'ouvre un peu plus à chaque fois.
  [A('D1') - .1, t => {
    const ouv = t < A('D2') ? .3 : t < A('D3') ? .5 : .75, d3 = t > A('D3');
    const silP = fe => yeux(lerp(fe[0].x, fe[3].x, .5), lerp(fe[0].y, fe[1].y, .5), d3 ? 1.9 : 1.5, d3 ? 1 : .8, t, 2);
    if (t > A('D2') - .1 && t < A('D3') - .1) {          // contrechamp : la porte
      const cam = D.epaule({ x: 1.25, y: 1.5, z: .9, f: 760, cy: 900 }, t, .2);
      return { c: I.interieur('chambre', t, cam, { id: 'pd', porteOuverte: ouv, silhouettePorte: silP }) + vignette(.7) };
    }
    const fum = d3 ? `<g opacity="${f(k01(t, A('D3'), B('D3')))}">${lueur(980, 900, 380, '#ff6a10', .35)}</g>` : '';
    return { c: zoomSur(litGP(t, 'l1', { porte: ouv, silP }), 540, 1000, 1.05 + (t - A('D1')) * .03) + fum + vignette(.7), fx: { secousse: d3 ? .15 : 0 } };
  }],
  // ---- Z2 : « Je réponds pas aux numéros masqués. » — RÈGLE 1 ✔
  [A('Z2'), t => {
    const k = k01(t, A('Z2'), B('Z2'));
    return { c: zoomSur(litGP(t, 'l2', { porte: .75, expr: 'dort', parle: parle(t, 'Z2') }), 520, 1000, 1.18 + k * .05) + vignette(.65), ui: regle(1, "NE RÉPONDS JAMAIS", "Il dort. Il s'en fout.", 1, 'ok', k01(t, B('Z2') - .5, B('Z2') - .1)) };
  }],
  // ---- N9 : salle de bain, Zeyro de dos face au miroir non couvert (son reflet le regarde)
  [A('N9'), t => {
    const k = k01(t, A('N9'), B('N9')), mi = W('N9', 'miroir');
    const cam = D.epaule({ x: .22, y: 1.65, z: lerp(-.4, .15, k), f: 760, cy: 860 }, t, .3);
    const miroir = (m, kk, id) => { const cx = (m[0].x + m[1].x) / 2, cy = (m[0].y + m[2].y) / 2, w = m[1].x - m[0].x;
      return `<defs><clipPath id="${id}mr"><path d="M${m.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z"/></clipPath></defs><g clip-path="url(#${id}mr)"><rect x="${f(m[0].x)}" y="${f(m[0].y)}" width="${f(w)}" height="${f(m[2].y - m[0].y)}" fill="#1a2224"/>${lum(id + 'rf', heros(cx + w * .12, cy + w * 1.05, w / 330, t, { id: 70, vue: 'buste', expr: 'blase', regard: [0, 0] }), SDB)}<rect x="${f(m[0].x)}" y="${f(m[0].y)}" width="${f(w)}" height="${f(m[2].y - m[0].y)}" fill="#8ab0b8" opacity=".08"/></g>`; };
    const acteurs = [ZEY({ X: -.3, Z: lerp(1.0, 1.75, easeOut(k)), refPx: D.REF.zeyroDos, rendu: (x, y, s2) => heros(x, y, s2, t, { id: 71, vue: 'dos', pose: 0, lampe: false }) })];
    return { c: zoomSur(I.interieur('sdb', t, cam, { id: 's2', miroir, acteurs, clignote: .08 }), 540, 760, t > mi ? 1 + .12 * easeOut(k01(t, mi, B('N9'))) : 1) + vignette(.6) };
  }],
  // ---- Z3 : le reflet sourit… pas lui. Derrière le reflet, deux yeux s'allument.
  [A('Z3'), t => {
    const k = k01(t, A('Z3'), t3);
    const sour = k > .25;
    let s = `<rect width="1080" height="1920" fill="#0a0e10"/><rect x="60" y="120" width="960" height="1500" fill="#1a2224" stroke="#2a2420" stroke-width="40"/>`;
    s += `<defs><clipPath id="z3c"><rect x="80" y="140" width="920" height="1460"/></clipPath></defs><g clip-path="url(#z3c)">`;
    s += djinniya(800, 1500, 1.9, t, { id: 72, vue: 'buste', apparition: k01(k, .55, 1) * .9, opacite: k01(k, .5, .9) * .9, colere: .7 });
    s += yeux(800, 640, 1.5, k01(k, .4, .55) * (1 - k01(k, .7, .8)), t, 5);
    s += lum('z3r', heros(500, 1820, 2.5, t, { id: 73, vue: 'buste', expr: sour ? 'soulage' : 'blase', regard: [0, 0] }), { ...SDB, teinte: [.8, .9, .88] });
    s += `<rect x="0" y="0" width="1080" height="1920" fill="#8ab0b8" opacity=".07"/><path d="M80,140 L380,140 L80,700Z" fill="#fff" opacity=".05"/></g>`;
    s += flouG('z3d', 14, lum('z3z', heros(-230, 3000, 2.6, t, { id: 74, vue: 'dos', pose: 0, lampe: false }), { teinte: [.22, .25, .25], rim: '#c8e0d8', dx: -6 }));
    return { c: zoomSur(s, 540, 900, 1 + k * .1) + vignette(.6), sousY: 1500 };
  }],
  // ---- D4 : SCREAMER — elle jaillit du miroir
  [t3, t => {
    const d = t - t3;
    let s = `<rect width="1080" height="1920" fill="#0a0402"/>` + lueur(540, 900, 700, '#ff4a00', .35 + .2 * Math.sin(t * 30));
    const dj = djB('d4', t, { pid: 75, x: 540, y: 2050, s: 2.6, screamer: t3, mains: 'griffes', colere: 1, tremble: 1.2 });
    s += dj;
    // morceaux de verre du miroir qui éclatent vers la caméra
    for (let i = 0; i < 26; i++) { const a = hash(i, 5) * Math.PI * 2, v = 300 + hash(i, 6) * 1400, x = 540 + Math.cos(a) * v * Math.min(d, 1.2), y = 900 + Math.sin(a) * v * Math.min(d, 1.2) + 600 * d * d, r = 20 + hash(i, 7) * 60;
      s += `<path d="M${f(x)},${f(y - r)} L${f(x + r * .7)},${f(y + r * .3)} L${f(x - r * .5)},${f(y + r * .6)}Z" fill="#cfe0e4" opacity="${f(.55 * (1 - k01(d, .6, 1.4)))}" transform="rotate(${f(d * 400 * (hash(i, 8) - .5))} ${f(x)} ${f(y)})"/>`; }
    // tranches de glitch les 0,5 premières secondes
    if (d < .5) { let g = ''; for (let i = 0; i < 6; i++) { const y0 = hash(Math.floor(t * 30), i + 10) * 1800, h = 30 + hash(Math.floor(t * 30), i + 20) * 120, dx = (hash(Math.floor(t * 30), i + 30) - .5) * 160; g += `<g clip-path="url(#gl${i})" transform="translate(${f(dx)},0)">${dj}</g><defs><clipPath id="gl${i}"><rect x="0" y="${f(y0)}" width="1080" height="${f(h)}"/></clipPath></defs>`; } s += g; }
    // braises qui explosent
    for (let i = 0; i < 50; i++) { const a = hash(i, 15) * Math.PI * 2, v = 200 + hash(i, 16) * 1200, x = 540 + Math.cos(a) * v * d, y = 900 + Math.sin(a) * v * d - 200 * d; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + hash(i, 17) * 6)}" fill="${hash(i, 18) > .5 ? '#ffc040' : '#ff5a10'}" opacity="${f(1 - k01(d, .3, 1.5))}"/>`; }
    const fl = d < 3 / 30 ? `<rect width="1080" height="1920" fill="#ff6a10" opacity=".7"/>` : '';
    return { c: s + fl + vignette(.5), fx: { chroma: 14 * (1 - k01(d, 0, 1)), secousse: 1 - k01(d, 0, 1.2) }, sousY: 1650 };
  }],
  // ---- Z4 : « Attends. » — main levée, calme
  [A('Z4'), t => {
    const bg = fond('sdb', t, 'z4', { x: 0, y: 1.6, z: .6, f: 700, cy: 800 }, { clignote: .3 }, 9);
    const z = zeyB('z4', t, { pid: 76, expr: 'blase', parle: parle(t, 'Z4'), regard: [.4, -.3] }, FEU);
    const main = C.main('z4h', 860, 1280, 230, -12, { peau: '#c99a6a', bord: '#3a2010', t, pli: .05, cote: 1 });
    return { c: bg + `<rect width="1080" height="1920" fill="#ff5010" opacity=".12"/>` + lueur(900, 500, 300, '#ff6a10', .3) + z + vignette(.6) };
  }],
  // ---- N10 : il ouvre l'armoire-miroir (la porte pivote en 3D) → les étagères
  [A('N10'), t => {
    const k = easeInOut(k01(t, A('N10'), B('N10') - .3));
    const camO = { x: 0, y: 1.7, z: 1.25, f: 760, cy: 900 }, c = D.camera(camO);
    const etag = m => { const x0 = m[0].x, y0 = m[0].y, w = m[1].x - x0, h = m[3].y - y0; let s = `<path d="M${m.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="#e8e4d8"/>`;
      for (let i = 1; i < 3; i++) s += `<rect x="${f(x0)}" y="${f(y0 + h * i / 3)}" width="${f(w)}" height="${f(h * .03)}" fill="#8a8478"/>`;
      const objs = [[.1, 1, .12, .2, '#c8302a'], [.27, 1, .1, .25, '#f0f0f0'], [.42, 1, .14, .15, '#3a7ac8'], [.6, 2, .1, .22, '#e8a030'], [.75, 2, .12, .18, '#6ab040'], [.15, 2, .2, .12, '#f4f4f4'], [.5, 3, .08, .26, '#a83a8a'], [.7, 3, .16, .14, '#f4f6f8']];
      for (const [px, sh, ow, oh, col] of objs) s += `<rect x="${f(x0 + w * px)}" y="${f(y0 + h * sh / 3 - h * oh)}" width="${f(w * ow)}" height="${f(h * oh)}" fill="${col}" stroke="#2a2420" stroke-width="2"/>`;
      return s + `<rect x="${f(x0 + w * .5)}" y="${f(y0 + h * 3 / 3 - h * .26)}" width="${f(w * .08)}" height="${f(h * .26)}" fill="none" stroke="#ffd040" stroke-width="${f(4 * k)}" opacity="${f(k01(k, .7, 1))}"/>`; };
    let s = I.interieur('sdb', t, camO, { id: 's3', miroir: etag });
    // porte-miroir qui pivote sur la charnière gauche
    const X0 = -.44, X1 = .44, Y0 = 1.31, Y1 = 2.09, Zp = 2.85, th = k * 1.7, w = X1 - X0;
    const P = [[X0, Y1, Zp], [X0 + w * Math.cos(th), Y1, Zp - w * Math.sin(th)], [X0 + w * Math.cos(th), Y0, Zp - w * Math.sin(th)], [X0, Y0, Zp]].map(p => D.proj(c, ...p));
    if (P.every(Boolean)) s += `<path d="M${P.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="#4a5a60" stroke="#2a2420" stroke-width="14"/><path d="M${P.map(p => `${f(p.x)},${f(p.y)}`).join('L')}Z" fill="#cfe4ea" opacity="${f(.25 + .2 * Math.sin(th))}"/>`;
    return { c: s + vignette(.55) };
  }],
  // ---- Z5 : « Biafine. Ma mère en met sur tout. » — tube en main, zoom comique
  [A('Z5'), t => {
    const bi = W('Z5', 'biafine'), k = k01(t, bi, bi + .2);
    const bg = fond('sdb', t, 'z5', { x: .1, y: 1.5, z: .5, f: 700, cy: 800 }, {}, 9);
    const z = zeyB('z5', t, { pid: 77, expr: 'determine', parle: parle(t, 'Z5'), regard: [.6, -.2] }, SDB);
    const tube = `<g transform="translate(880,1430) rotate(-14) scale(${f(1 + .25 * (1 - easeOut(k)))})"><rect x="-70" y="-260" width="140" height="300" rx="20" fill="#f4f6f8" stroke="#1a1a1e" stroke-width="6"/><rect x="-70" y="-150" width="140" height="64" fill="#e8622a"/><rect x="-70" y="-86" width="140" height="22" fill="#2a6ab8"/><text x="0" y="-106" text-anchor="middle" ${FONT} font-size="30" fill="#fff">CRÈME</text><path d="M-30,40 L30,40 L16,90 L-16,90Z" fill="#d8dadc" stroke="#1a1a1e" stroke-width="4"/><g transform="translate(0,75)">${SLEEVE}</g></g>`;
    const etinc = t > bi ? [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2, r = 160 + 60 * k; return `<path d="M${f(840 + Math.cos(a) * r)},${f(1080 + Math.sin(a) * r)} l${f(Math.cos(a) * 50)},${f(Math.sin(a) * 50)}" stroke="#ffd040" stroke-width="10" stroke-linecap="round" opacity="${f(1 - k01(t, bi + .3, bi + .8))}"/>`; }).join('') : '';
    const main = C.main('z5h', 760, 1330, 210, 30, { peau: '#c99a6a', bord: '#3a2010', t, pli: .9, cote: -1 });
    return { c: zoomSur(bg + z + tube + etinc, 640, 1100, t > bi ? 1.12 : 1) + vignette(.5) };
  }],
  // ---- N11 : la crème dans le siphon → dans le tuyau, les yeux se ferment, le cri s'arrête
  [A('N11'), t => {
    const hu = W('N11', 'hurlement');
    if (t < hu - .2) {
      const k = k01(t, A('N11'), hu - .3);
      return { c: fond('sdb', t, 'n11', { x: 0, y: 1.3, z: 1.6, f: 700, cy: 1100 }, {}, 10) + `<rect width="1080" height="1920" fill="#000" opacity=".3"/>` + versement(t, k, 'creme') + vignette(.6) };
    }
    const k = k01(t, hu - .2, B('N11'));
    return { c: I.interieur('tuyau', t, { z: 2 + k * 1.5, f: 900, roll: 0 }, { id: 'p2', yeux: 1 - k01(k, .2, .8) }) + `<rect width="1080" height="1920" fill="#fff" opacity="${f(.05 * k)}"/>` };
  }],
  // ---- D5 : « … Il ne pleure plus. »
  [A('D5'), t => {
    const bg = fond('sdb', t, 'd5', { x: 0, y: 1.6, z: .4, f: 700, cy: 820 }, {}, 9);
    return { c: bg + `<rect width="1080" height="1920" fill="#200800" opacity=".35"/>` + zoomSur(djB('d5', t, { pid: 78, doux: 1, colere: .15, open: 0, regard: [0, .3] }), 540, 1000, 1.05) + vignette(.6) };
  }],
  // ---- Z6 : « … je dis Bismillah. Promis. » — RÈGLE 3 ✔
  [A('Z6'), t => {
    const k = k01(t, A('Z6'), B('Z6')), pr = W('Z6', 'promis');
    const bg = fond('sdb', t, 'z6', { x: .1, y: 1.5, z: .5, f: 700, cy: 800 }, {}, 9);
    return { c: bg + zoomSur(zeyB('z6', t, { pid: 79, expr: 'neutre', parle: parle(t, 'Z6'), regard: [-.3, -.2] }, SDB), 540, 1200, 1.02 + k * .05) + vignette(.5), ui: regle(3, 'LA MÈRE SE VENGE', 'sauf avec de la crème.', 1, 'ok', k01(t, pr, pr + .35)) };
  }],
  // ---- N12 : ralenti héroïque : Zeyro et la djinniya calmée, la lumière revient
  [A('N12'), t => {
    const k = k01(t, A('N12'), B('N12'));
    const cam = { x: lerp(.35, .1, k), y: 1.3, z: lerp(.3, .55, k), f: 720, cy: 900, focus: 1.7, ouverture: .25 };
    const acteurs = [ZEY({ X: -.45, Z: 1.9, rendu: (x, y, s2) => heros(x, y, s2, t, { id: 80, vue: 'pied', expr: 'blase', poches: true, regard: [.6, -.3], lampe: false }) }),
      { X: .45, Z: 2.3, hauteur: 1.85, refPx: 884, eclairage: false, rendu: (x, y, s2) => djinniya(x, y, s2, t, { id: 81, vue: 'pied', doux: 1, colere: .1 }) }];
    return { c: I.interieur('sdb', t, cam, { id: 's4', acteurs, lumiere: lerp(.4, 1.1, k) }) + lueur(540, 700, 500, '#ffd8a0', .2 * k) + vignette(.55) };
  }],
  // ---- D6 : « Merci, Zeyro… » (douce) « … On viendra te voir à Lyon. » (sinistre)
  [A('D6'), t => {
    const on = W('D6', 'on'), mal = t > on, k = k01(t, on, on + .4);
    const bg = fond('sdb', t, 'd6', { x: 0, y: 1.6, z: .4, f: 700, cy: 820 }, { clignote: mal ? .3 : 0 }, 9);
    return { c: bg + `<rect width="1080" height="1920" fill="#200800" opacity="${f(.3 + .25 * k)}"/>` + zoomSur(djB('d6', t, { pid: 82, doux: mal ? 0 : 1, colere: lerp(.15, .9, k), open: mal ? .15 : 0, regard: [0, .2] }), 540, 900, 1.05 + .15 * easeOut(k)) + vignette(.6) };
  }],
  // ---- Z7 : « … Ramène pas toute la famille. »
  [A('Z7'), t => {
    const bg = fond('sdb', t, 'z7', { x: .1, y: 1.5, z: .5, f: 700, cy: 800 }, {}, 9);
    return { c: bg + zoomSur(zeyB('z7', t, { pid: 83, expr: 'blase', parle: parle(t, 'Z7'), regard: [.3, -.1] }, SDB), 540, 1200, 1.04) + vignette(.5) };
  }],
  // ---- N13 : écran VS 2 – 1 + bouton commentaire
  [A('N13'), t => {
    const dx = W('N13', 'deux'), cm = W('N13', 'commente');
    const c = ecranVS(t, A('N13'), { id: 'vf', z: t < dx ? 1 : 2, l: 1, slam: dx, slamSur: 'z', perdant: 'l', nom: 'LES JNOUN', origine: 'LÉGENDE DU MAGHREB',
      monstre: (tt, perd) => djinniya(640, 2150, 2.2, tt, { id: 93, vue: 'buste', doux: perd ? 1 : 0, colere: perd ? .1 : .8, mains: perd ? false : 'griffes', open: perd ? 0 : .3 }) });
    return { c, ui: t > cm ? bouton(t, k01(t, cm, cm + .25), 1430) : '', sansSous: t > cm, sousY: 1630, fx: { flash: t > dx && t < dx + 2 / 30 ? .8 : 0, chroma: t > dx ? 10 * (1 - k01(t, dx, dx + .4)) : 0 } };
  }],
  // ---- D7 / Z8 : post-générique — Lyon, le robinet s'ouvre tout seul, des yeux partout
  [B('N13') + .3, t => {
    const t0 = B('N13') + .3, k = k01(t, t0, DUR);
    const lbl = t < t0 + 1.4 ? `<g opacity="${f(1 - k01(t, t0 + 1.1, t0 + 1.4))}"><text x="540" y="330" text-anchor="middle" ${FONT} font-size="54" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">PENDANT CE TEMPS…</text><text x="540" y="430" text-anchor="middle" ${FONT} font-size="110" fill="#ff3030" stroke="#000" stroke-width="12" paint-order="stroke">À LYON</text></g>` : '';
    const famille = Array.from({ length: 9 }, (_, i) => yeux(120 + hash(i, 41) * 840, 520 + hash(i, 42) * 1000, .8 + hash(i, 43) * .7, k01(t, A('D7') + i * .25, A('D7') + i * .25 + .3), t, i)).join('');
    if (t < A('Z8') - .1) {
      const cam = D.epaule({ x: -.6, y: 1.5, z: lerp(.2, 1.2, easeInOut(k01(t, t0, A('Z8')))), f: 720, cy: 900 }, t, .3);
      return { c: I.interieur('lyon', t, cam, { id: 'ly', lumiere: .55, robinet: k01(t, t0 + .8, t0 + 1.2) }) + famille + vignette(.5), ui: lbl };
    }
    const bg = fond('lyon', t, 'ly2', { x: 0, y: 1.6, z: .6, f: 700, cy: 800 }, { robinet: 1, lumiere: .55 }, 8);
    return { c: bg + famille + zeyB('z8', t, { pid: 84, expr: 'blase', parle: parle(t, 'Z8'), regard: [-.4, -.2] }, { teinte: [.9, .86, .9], rim: '#ffb070', dx: 8 }) + vignette(.55) };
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
