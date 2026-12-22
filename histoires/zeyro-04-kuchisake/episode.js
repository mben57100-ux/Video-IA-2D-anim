// ZEYRO vs LES LÉGENDES — Ép. 4 : KUCHISAKÉ-ONNA (≈ 75 s, 1080×1920, 30 i/s)
// Le montage suit build/timeline.json (voix ElevenLabs de l'utilisateur) : chaque plan démarre sur une réplique.
// usage : node histoires/zeyro-04-kuchisake/episode.js              → build/video.mp4 (sans son)
//         node histoires/zeyro-04-kuchisake/episode.js 0.3 12 45    → PNG de contrôle build/png/<t>.png
'use strict';
const path = require('path');
const C = require('../../personnages/communs');
const { f, clamp, lerp, easeIn, easeOut, easeInOut, hash } = C;
const D = require('../../decors/decors3d');
const { heros } = require('../../personnages/heros');
const { kuchisake } = require('../../personnages/kuchisake');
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
  const zey = lum(id + 'zl', heros(420, 1200, 1.85, t, { id: 90, vue: 'buste', expr: zPerd ? 'inquiet' : 'narquois', regard: [.4, .1], ...(o.zey || {}) }), { teinte: [1, .92, .86], rim: '#ffd090', dx: 9 });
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
const CLE = /^(zeyro|tokyo|japon|masque|ciseaux|kuchisake-onna|fendue|belle|non|oui|tue|sourire|minuit|shibuya|six|sept|trois|maintenant|reddit|bonbons|bonbon|vide|cours|court|cent|cheveux|coupe|legendes|egalite|erreur)$/;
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
//  ÉLÉMENTS PROPRES À L'ÉP. 4
// =====================================================================
const NEON = { teinte: [.95, .82, 1.02], rim: '#ff5ab0', dx: 8 };
const CYAN = { teinte: [.84, .92, 1.06], rim: '#3ae0ff', dx: -8 };
const ROUGE = { teinte: [1.05, .7, .72], rim: '#ff3030', dx: 8 };
const JOUR = { teinte: [1, .95, .9], rim: '#ffe0b0', dx: 7 };
const zeyB = (id, t, o = {}, L = NEON) => lum(id, heros(o.x ?? 540, o.y ?? 1990, o.s ?? 2.6, t, { id: o.pid ?? 3, vue: 'buste', ...o }), L);
const ksB = (id, t, o = {}, L = NEON) => lum(id, kuchisake(o.x ?? 540, o.y ?? 1700, o.s ?? 2.5, t, { id: o.pid ?? 40, vue: 'buste', ...o }), L);
const fondT = (t, id, cam, o = {}, fl = 8) => flouG(id + 'fl', fl, D.scene('tokyo', t, cam, { id, ...o }));
const KS = o => ({ hauteur: 1.85, refPx: 1297, ...o });
const ZEY = o => ({ hauteur: 1.72, refPx: D.REF.zeyroPied, ...o });
const vignette = (op = .6) => `<defs>${C.radial('vgE', [[0, '#000', 0], [.55, '#000', 0], [1, '#000', op]])}</defs><rect width="1080" height="1920" fill="url(#vgE)"/>`;
const lueur = (x, y, r, col, op) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}" opacity="${f(op)}" filter="url(#lgF)" style="mix-blend-mode:screen"/><defs>${C.flou('lgF', 60)}</defs>`;
const JP = `font-family="Noto Sans CJK JP" font-weight="bold"`;
const pluieT = (t, cam, id, k = .5) => D.pluie(D.camera(cam), t, id, k, .15);
// carte de note façon jury (6/10, 7/10, 3/10)
function note(txt, sous, k, col = '#111', x = 780, y = 520, rot = 8) {
  if (k <= 0) return '';
  const s = lerp(2.4, 1, easeOut(k));
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${f(s)})" opacity="${f(clamp(k * 4, 0, 1))}">
    <rect x="-190" y="-150" width="380" height="300" rx="26" fill="#000" opacity=".4" transform="translate(10,14)"/>
    <rect x="-190" y="-150" width="380" height="300" rx="26" fill="#fff" stroke="#111" stroke-width="8"/>
    <text x="0" y="40" text-anchor="middle" ${FONT} font-size="170" fill="${col}">${txt}</text>
    <text x="0" y="112" text-anchor="middle" ${FONT} font-size="36" fill="#555">${sous}</text></g>`;
}
// lignes de vitesse (manga) autour du centre
function vitesse(t, op, cx = 540, cy = 900) {
  let s = ''; for (let i = 0; i < 46; i++) { const a = hash(i, 3) * Math.PI * 2, r0 = 380 + hash(Math.floor(t * 20), i) * 200, L = 400 + hash(i, 5) * 700;
    s += `<path d="M${f(cx + Math.cos(a) * r0)},${f(cy + Math.sin(a) * r0)} L${f(cx + Math.cos(a) * (r0 + L))},${f(cy + Math.sin(a) * (r0 + L))}" stroke="#fff" stroke-width="${f(3 + hash(i, 6) * 7)}" opacity="${f(op * (.3 + hash(i, 7) * .5))}"/>`; }
  return s;
}
// compteur de vitesse (100 km/h)
function compteur(v, k) {
  if (k <= 0) return '';
  const a = -210 + clamp(v / 120, 0, 1) * 240;
  let g = ''; for (let i = 0; i <= 12; i++) { const aa = (-210 + i * 20) * Math.PI / 180; g += `<path d="M${f(Math.cos(aa) * 150)},${f(Math.sin(aa) * 150)} L${f(Math.cos(aa) * (i % 3 ? 130 : 115))},${f(Math.sin(aa) * (i % 3 ? 130 : 115))}" stroke="${i > 9 ? '#ff3030' : '#fff'}" stroke-width="${i % 3 ? 4 : 8}"/>`; }
  return `<g transform="translate(540,560) scale(${f(easeOut(k))})"><circle r="180" fill="#0a0a10" opacity=".85" stroke="#fff" stroke-width="8"/>${g}
    <path d="M0,0 L${f(Math.cos(a * Math.PI / 180) * 135)},${f(Math.sin(a * Math.PI / 180) * 135)}" stroke="#ff3030" stroke-width="10" stroke-linecap="round"/><circle r="16" fill="#ff3030"/>
    <text x="0" y="95" text-anchor="middle" ${FONT} font-size="64" fill="#fff">${Math.round(v)}</text><text x="0" y="135" text-anchor="middle" ${FONT} font-size="28" fill="#aaa">km/h</text></g>`;
}
// papier de bonbon froissé (vide)
function papier(t, x, y, s, vide) {
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(-12 + Math.sin(t * 9) * 6)}) scale(${f(s)})">
    <path d="M-120,-40 L-190,-90 L-170,0 L-190,90 L-120,40 Z" fill="#ff4a8a" stroke="#7a0a3a" stroke-width="5"/><path d="M120,-40 L190,-90 L170,0 L190,90 L120,40 Z" fill="#ff4a8a" stroke="#7a0a3a" stroke-width="5"/>
    <path d="M-120,-60 Q0,${vide ? -20 : -80} 120,-60 L120,60 Q0,${vide ? 20 : 80} -120,60Z" fill="#ffd23a" stroke="#8a6a00" stroke-width="6"/>
    ${[-80, -30, 20, 70].map(xx => `<path d="M${xx},-50 l${vide ? 20 : 8},${vide ? 100 : 100}" stroke="#ff4a8a" stroke-width="14" opacity=".9"/>`).join('')}
    <path d="M-100,-40 Q-40,-55 20,-38" stroke="#fff" stroke-width="8" opacity=".7" fill="none"/></g>`;
}
// petite carte « astuce lue en ligne »
function astuce(k) {
  if (k <= 0) return '';
  return `<g transform="translate(540,${f(420 - (1 - easeOut(k)) * 400)})"><rect x="-440" y="-110" width="880" height="220" rx="28" fill="#fff"/>
    <circle cx="-370" cy="-50" r="32" fill="#ff5a1a"/><text x="-370" y="-38" text-anchor="middle" ${FONT} font-size="34" fill="#fff">!</text>
    <text x="-320" y="-58" font-family="Inter" font-weight="700" font-size="28" fill="#7a7a82">forum · légendes du Japon · 2 412 votes</text>
    <text x="-400" y="40" ${FONT} font-size="50" fill="#111">« Lance-lui des bonbons. »</text></g>`;
}
// flashback avion : Zeyro qui s'empiffre de bonbons
function avion(t, k) {
  if (k <= 0) return '';
  const bg = `<rect x="-300" y="-220" width="600" height="440" fill="#d8d0c0"/><rect x="40" y="-150" width="200" height="260" rx="90" fill="#7ab0e0" stroke="#a8a090" stroke-width="22"/><rect x="40" y="-150" width="200" height="260" rx="90" fill="url(#avN)" opacity=".7"/>`;
  return `<defs>${C.lineaire('avN', [[0, '#fff', .6], [1, '#fff', 0]])}<clipPath id="avC"><rect x="-300" y="-220" width="600" height="440" rx="18"/></clipPath>${C.flou('avS', 1)}</defs>
    <g transform="translate(720,560) rotate(4) scale(${f(easeOut(k))})"><rect x="-312" y="-232" width="624" height="464" rx="24" fill="#fff"/><g clip-path="url(#avC)" filter="url(#avS)">${bg}
    ${heros(-70, 360, 1.05, t, { id: 120, vue: 'buste', expr: 'soulage', parle: .5 + .5 * Math.sin(t * 14), regard: [.3, -.2] })}
    ${[0, 1, 2].map(i => `<circle cx="${f(-160 + i * 26)}" cy="${f(130 - ((t * 2 + i * .3) % 1) * 80)}" r="12" fill="${['#ff4a8a', '#ffd23a', '#3ac8ff'][i]}"/>`).join('')}
    <rect x="-300" y="-220" width="600" height="440" fill="#c8a060" opacity=".25"/></g>
    <text x="-280" y="-180" ${FONT} font-size="38" fill="#fff" stroke="#000" stroke-width="7" paint-order="stroke">DANS L'AVION…</text></g>`;
}

// =====================================================================
//  PLANS
// =====================================================================
const tS = A('K3') + .02;          // screamer : elle arrache le masque
const PLANS = [
  // ---- K1 : HOOK — très gros plan, elle penche la tête : « Est-ce que je suis belle ? »
  [0, t => {
    const k = k01(t, 0, B('K1'));
    const bg = fondT(t, 'k1', { x: .3, y: 1.6, z: 6, f: 900, cy: 900 }, { pluie: .4 }, 14);
    const ks = ksB('k1k', t, { pid: 10, masque: 1, regard: [0, .1], penche: 6, s: 3.1, y: 2050 });
    return { c: bg + `<rect width="1080" height="1920" fill="#000" opacity=".25"/>` + zoomSur(ks, 540, 900, 1 + k * .1, -4 * easeInOut(k)) + vignette(.65), sousY: 1500 };
  }],
  // ---- Z1 : « Wesh… t'as un masque. Comment tu veux que je sache ? »
  [A('Z1'), t => {
    const ma = W('Z1', 'masque'), k = t > ma ? 1 + .07 * (1 - k01(t, ma, ma + .25)) : 1;
    const bg = fondT(t, 'z1', { x: -.4, y: 1.6, z: 4, f: 850, cy: 880 }, { pluie: .3 }, 10);
    return { c: bg + zoomSur(zeyB('z1z', t, { pid: 11, expr: 'blase', parle: parle(t, 'Z1'), regard: [.5, -.4] }, CYAN), 540, 1200, 1.03 * k) + vignette(.55) };
  }],
  // ---- N1 : Tokyo. Zeyro arrive (de dos) dans la ruelle → « Grosse erreur » : arrêt sur image rouge
  [A('N1'), t => {
    const k = k01(t, A('N1'), A('TITRE')), ge = W('N1', 'grosse');
    const tt = t > ge ? ge : t;
    const cam = D.epaule({ x: .15, y: 1.45, z: lerp(-2, 1.2, easeInOut(k01(tt, A('N1'), ge))), f: 820, cy: 920, focus: 4.5, ouverture: .6 }, tt, .4);
    const acteurs = [ZEY({ X: -.1, Z: lerp(2.2, 4.6, k01(tt, A('N1'), ge)), refPx: D.REF.zeyroDos, rendu: (x, y, s2) => heros(x, y, s2, tt, { id: 12, vue: 'dos', pose: Math.floor(tt * 10) % 8, lampe: false }) })];
    let c = D.scene('tokyo', tt, cam, { id: 'n1', acteurs, pluie: .35 });
    const titre = `<g opacity="${f(easeOut(k01(t, A('N1') + .9, A('N1') + 1.3)) * (t > ge ? 0 : 1))}"><text x="540" y="430" text-anchor="middle" ${JP} font-size="170" fill="#fff" stroke="#ff2d8a" stroke-width="6">東京</text><text x="540" y="510" text-anchor="middle" ${FONT} font-size="54" letter-spacing="22" fill="#fff">TOKYO</text></g>`;
    if (t > ge) c = `<g filter="url(#n1gr)">${c}</g><defs><filter id="n1gr"><feColorMatrix type="saturate" values=".1"/></filter></defs><rect width="1080" height="1920" fill="#c00010" opacity=".35" style="mix-blend-mode:multiply"/>`;
    const err = t > ge ? `<g transform="translate(540,960) rotate(-8) scale(${f(lerp(2, 1, easeOut(k01(t, ge, ge + .15))))})"><rect x="-420" y="-90" width="840" height="180" fill="#e01020"/><text x="0" y="40" text-anchor="middle" ${FONT} font-size="110" fill="#fff">GROSSE ERREUR</text></g>` : '';
    return { c: c + vignette(.5), ui: titre + err, sansSous: t > ge, fx: { secousse: t > ge && t < ge + .2 ? .5 : 0 } };
  }],
  [A('TITRE'), t => ({ c: ecranVS(t, A('TITRE'), { id: 'vt', z: 2, l: 1, ep: 'ÉP. 4', nom: 'KUCHISAKÉ', origine: 'LÉGENDE DU JAPON', monstre: tt => kuchisake(640, 2150, 2.2, tt, { id: 91, vue: 'buste', masque: 0, colere: .9, leve: .6 }) }), fx: { flash: t < A('TITRE') + 2 / 30 ? .9 : 0 }, sansSous: true })],
  // ---- N2 : une femme seule au fond de la ruelle → masque → ciseaux qui sortent de la manche
  [A('N2'), t => {
    const ma = W('N2', 'masque'), ci = W('N2', 'ciseaux');
    if (t < ma) {
      const k = k01(t, A('N2'), ma);
      const cam = D.epaule({ x: 0, y: 1.5, z: lerp(0, 3, easeInOut(k)), f: 900, cy: 920, focus: 9, ouverture: .4 }, t, .3);
      const acteurs = [KS({ X: .3, Z: 10.5, rendu: (x, y, s2) => kuchisake(x, y, s2, t, { id: 13, vue: 'pied', masque: 1 }) })];
      return { c: D.scene('tokyo', t, cam, { id: 'n2', acteurs, pluie: .5 }) + vignette(.55) };
    }
    const bg = fondT(t, 'n2b', { x: .5, y: 1.6, z: 5, f: 850, cy: 900 }, { pluie: .4 }, 12);
    if (t < ci) return { c: bg + zoomSur(ksB('n2k', t, { pid: 14, masque: 1, regard: [.2, .1] }), 540, 900, 1.08 + .08 * k01(t, ma, ci)) + vignette(.6) };
    const kk = k01(t, ci, ci + .4);
    return { c: bg + `<rect width="1080" height="1920" fill="#000" opacity=".35"/>` + zoomSur(ksB('n2c', t, { pid: 15, masque: 1, leve: .3 * easeOut(kk), regard: [.4, .3] }), 760, 1500, 1.9) + (t > ci && t < ci + .3 ? lueur(720, 1100, 200, '#fff', .5 * (1 - k01(t, ci, ci + .3))) : '') + vignette(.6) };
  }],
  // ---- N3 : carton titre néon 口裂け女
  [A('N3'), t => {
    const k = k01(t, A('N3'), B('N3')), on = hash(Math.floor(t * 14), 2) < .12 ? .3 : 1;
    const bg = fondT(t, 'n3', { x: 0, y: 1.6, z: 8, f: 900, cy: 900 }, {}, 16);
    const nom = W('N3', 'kuchisake-onna');
    const silh = `<g opacity=".9">${lum('n3s', kuchisake(540, 1950, 2.3, t, { id: 16, vue: 'buste', masque: 1 }), { teinte: [.15, .05, .1], rim: '#ff2d8a', dx: 10 })}</g>`;
    const txt = `<g opacity="${f(on * easeOut(k01(t, A('N3'), A('N3') + .3)))}">${lueur(540, 520, 360, '#ff2d8a', .45)}
      <text x="540" y="600" text-anchor="middle" ${JP} font-size="230" fill="#ffd6ea" stroke="#ff2d8a" stroke-width="8">口裂け女</text></g>
      <g opacity="${f(easeOut(k01(t, nom, nom + .2)))}"><text x="540" y="760" text-anchor="middle" ${FONT} font-size="92" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke">KUCHISAKÉ-ONNA</text>
      <text x="540" y="840" text-anchor="middle" ${FONT} font-size="40" letter-spacing="6" fill="#ff7ab8">LA FEMME À LA BOUCHE FENDUE</text></g>`;
    return { c: bg + `<rect width="1080" height="1920" fill="#14000a" opacity=".55"/>` + zoomSur(silh, 540, 1500, 1 + k * .06) + vignette(.6), ui: txt, sousY: 1720 };
  }],
  // ---- N4 : la question — 私、きれい？
  [A('N4'), t => {
    const bg = fondT(t, 'n4', { x: -.3, y: 1.6, z: 6, f: 900, cy: 900 }, { pluie: .3 }, 12);
    const q = `<g opacity="${f(easeOut(k01(t, A('N4') + .2, A('N4') + .5)))}"><text x="540" y="380" text-anchor="middle" ${JP} font-size="120" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">私、きれい？</text>
      <text x="540" y="460" text-anchor="middle" ${FONT} font-style="italic" font-size="50" fill="#ffb0d0">« Est-ce que je suis belle ? »</text></g>`;
    return { c: bg + zoomSur(ksB('n4k', t, { pid: 17, masque: 1, penche: 8, regard: [0, .15] }), 540, 1000, 1.05 + .05 * k01(t, A('N4'), B('N4'))) + vignette(.6), ui: q };
  }],
  // ---- N5 → N7 : les 3 réponses possibles
  [A('N5'), t => {
    const tu = W('N5', 'tue');
    const cam = D.epaule({ x: .2, y: 1.5, z: lerp(2, 2.6, k01(t, A('N5'), A('N6'))), f: 820, cy: 920 }, t, .3);
    const acteurs = [KS({ X: .1, Z: 5.5, rendu: (x, y, s2) => kuchisake(x, y, s2, t, { id: 18, vue: 'pied', masque: 1, leve: t > tu ? .5 : 0 }) })];
    return { c: D.scene('tokyo', t, cam, { id: 'n5', acteurs, pluie: .4 }) + (t > tu ? `<rect width="1080" height="1920" fill="#d00010" opacity="${f(.45 * (1 - k01(t, tu, tu + .5)))}"/>` : '') + vignette(.6),
      ui: regle(1, 'SI TU DIS NON…', 'elle te tue.', k01(t, A('N5'), A('N5') + .3)), fx: { secousse: t > tu && t < tu + .25 ? .5 : 0 } };
  }],
  [A('N6'), t => {
    const en = W('N6', 'enleve'), k = k01(t, en, en + .8);
    const bg = fondT(t, 'n6', { x: .3, y: 1.6, z: 5, f: 850, cy: 900 }, { pluie: .3 }, 12);
    // on voit le masque descendre… mais l'ombre cache tout
    return { c: bg + zoomSur(ksB('n6k', t, { pid: 19, masque: 1 - .25 * easeOut(k), regard: [0, 0] }), 540, 1000, 1.08) + `<defs>${C.lineaire('n6o', [[0, '#000', 0], [.4, '#000', 0], [.47, '#000', .97], [1, '#000', .97]])}</defs><rect width="1080" height="1920" fill="url(#n6o)" opacity="${f(easeOut(k))}"/>` + vignette(.6),
      ui: regle(2, 'SI TU DIS OUI…', 'elle enlève son masque.', k01(t, A('N6'), A('N6') + .3)) };
  }],
  [A('N7'), t => {
    const so = W('N7', 'sourire'), flash = t > so && t < so + .22;
    const bg = fondT(t, 'n7', { x: -.2, y: 1.6, z: 5, f: 850, cy: 900 }, { pluie: .3 }, 12);
    const ks = ksB('n7k', t, { pid: 20, masque: flash ? 0 : 1, colere: flash ? 1 : 0, open: flash ? .2 : 0 }, flash ? ROUGE : NEON);
    return { c: bg + (flash ? `<rect width="1080" height="1920" fill="#300" opacity=".6"/>` : '') + zoomSur(ks, 540, 900, flash ? 1.35 : 1.06) + vignette(.6),
      ui: regle(3, 'SI TU DIS ENCORE OUI…', 'elle te fait son sourire.', k01(t, A('N7'), A('N7') + .3)), fx: { chroma: flash ? 14 : 0, secousse: flash ? .6 : 0 } };
  }],
  // ---- N8 : Minuit. Shibuya. Une ruelle vide. — Zeyro marche vers nous, elle apparaît derrière
  [A('N8'), t => {
    const k = k01(t, A('N8'), A('K1b')), vi = W('N8', 'vide');
    const cam = D.epaule({ x: 0, y: 1.4, z: lerp(0, 1.2, k), f: 820, cy: 930, focus: 3.4, ouverture: .5 }, t, .3);
    const acteurs = [ZEY({ X: -.15, Z: lerp(4.6, 3.4, k), rendu: (x, y, s2) => heros(x, y, s2, t, { id: 21, vue: 'pied', expr: 'blase', poches: true, regard: [.2, 0], lampe: false }) })];
    if (t > vi) acteurs.push(KS({ X: .5, Z: 8.5, rendu: (x, y, s2) => kuchisake(x, y, s2, t, { id: 22, vue: 'pied', masque: 1 }), opacite: 1 }));
    const h = `<g transform="translate(540,300)"><rect x="-170" y="-70" width="340" height="120" rx="16" fill="#000" opacity=".6"/><text x="0" y="22" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="84" fill="#ff3a5a">00:00</text></g>`;
    return { c: D.scene('tokyo', t, cam, { id: 'n8', acteurs, pluie: .5 }) + (t > vi && t < vi + .15 ? `<rect width="1080" height="1920" fill="#fff" opacity=".25"/>` : '') + vignette(.6), ui: h, fx: { secousse: t > vi && t < vi + .2 ? .3 : 0 } };
  }],
  // ---- K1b : contrechamp par-dessus l'épaule — « Est-ce que je suis belle ? »
  [A('K1b') - .15, t => {
    const k = k01(t, A('K1b'), A('Z2'));
    const cam = { x: -.55, y: 1.55, z: lerp(.6, .9, k), f: 900, cy: 900, focus: 2.6, ouverture: .7 };
    const acteurs = [KS({ X: .15, Z: 2.6, rendu: (x, y, s2) => kuchisake(x, y, s2, t, { id: 23, vue: 'pied', masque: 1, penche: 7, regard: [-.3, .1] }) }),
      ZEY({ X: -.75, Z: 1.35, refPx: D.REF.zeyroDos, rendu: (x, y, s2) => heros(x, y, s2, t, { id: 24, vue: 'dos', pose: 0, lampe: false }) })];
    return { c: D.scene('tokyo', t, cam, { id: 'kb', acteurs, pluie: .35 }) + vignette(.6) };
  }],
  // ---- Z2 : « Mouais… Six sur dix. Sept avec le masque. » + cartes de note
  [A('Z2'), t => {
    const si = W('Z2', 'six'), se = W('Z2', 'sept');
    const bg = fondT(t, 'z2', { x: -.3, y: 1.6, z: 4, f: 850, cy: 880 }, { pluie: .3 }, 10);
    const ui = t < se ? note('6', 'sur 10', k01(t, si, si + .2)) : note('7', 'avec le masque', k01(t, se, se + .2), '#111', 790, 520, -6);
    return { c: bg + zoomSur(zeyB('z2z', t, { pid: 25, expr: t < si ? 'determine' : 'blase', parle: parle(t, 'Z2'), regard: [.6, -.5] }, CYAN), 500, 1200, 1.05) + vignette(.55), ui };
  }],
  // ---- N9 : elle bugue — personne n'avait jamais répondu ça
  [A('N9'), t => {
    const k = k01(t, A('N9'), B('N9'));
    const bg = fondT(t, 'n9', { x: .3, y: 1.6, z: 5, f: 850, cy: 900 }, { pluie: .3 }, 12);
    const bug = hash(Math.floor(t * 12), 4) < .15;
    return { c: bg + zoomSur(ksB('n9k', t, { pid: 26, masque: 1, confuse: easeOut(k01(t, A('N9') + .3, A('N9') + .9)), regard: [0, 0], tremble: bug ? .4 : 0 }), 540, 900, 1.1 + .15 * easeInOut(k)) + vignette(.65), fx: { chroma: bug ? 6 : 0 } };
  }],
  // ---- K2 : « …Six ?! » — très gros plan sur les yeux, furieuse
  [A('K2'), t => {
    const bg = fondT(t, 'k2', { x: .3, y: 1.6, z: 5, f: 850, cy: 900 }, {}, 14);
    return { c: bg + `<rect width="1080" height="1920" fill="#200008" opacity=".4"/>` + zoomSur(ksB('k2k', t, { pid: 27, masque: 1, colere: .8, tremble: .3 }, ROUGE), 540, 660, 2.1) + vignette(.7), sousY: 1500, fx: { secousse: .25 } };
  }],
  // ---- K3 : SCREAMER — elle arrache le masque : « ET MAINTENANT ?! »
  [A('K3'), t => {
    const d = t - tS, km = easeIn(k01(t, A('K3'), tS + .08));
    let s = `<rect width="1080" height="1920" fill="#0a0002"/>` + lueur(540, 900, 700, '#ff0020', .3 + .2 * Math.sin(t * 30));
    const ks = kuchisake(540, 2080, 2.7, t, { id: 28, vue: 'buste', masque: 1 - km, colere: 1, screamer: tS, leve: .7, tremble: 1 });
    s += lum('k3l', ks, ROUGE);
    if (d > 0 && d < .45) { let g = ''; for (let i = 0; i < 6; i++) { const y0 = hash(Math.floor(t * 30), i + 10) * 1800, h = 30 + hash(Math.floor(t * 30), i + 20) * 120, dx = (hash(Math.floor(t * 30), i + 30) - .5) * 180; g += `<g clip-path="url(#k3g${i})" transform="translate(${f(dx)},0)">${ks}</g><defs><clipPath id="k3g${i}"><rect x="0" y="${f(y0)}" width="1080" height="${f(h)}"/></clipPath></defs>`; } s += g; }
    for (let i = 0; i < 40; i++) { if (d < 0) break; const a = hash(i, 15) * Math.PI * 2, v = 300 + hash(i, 16) * 1300, x = 540 + Math.cos(a) * v * d, y = 1000 + Math.sin(a) * v * d + 900 * d * d; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(5 + hash(i, 17) * 12)}" fill="#8a0010" opacity="${f(1 - k01(d, .4, 1.1))}"/>`; }
    const fl = d > 0 && d < 3 / 30 ? `<rect width="1080" height="1920" fill="#ff0020" opacity=".6"/>` : '';
    return { c: s + fl + vignette(.5), fx: { chroma: d > 0 ? 16 * (1 - k01(d, 0, .9)) : 0, secousse: d > 0 ? 1 - k01(d, 0, 1) : 0 }, sousY: 1680 };
  }],
  // ---- Z3 : « Ah non. Là, c'est trois. » — note 3/10 barrée
  [A('Z3'), t => {
    const tr = W('Z3', 'trois');
    const bg = fondT(t, 'z3', { x: -.3, y: 1.6, z: 4, f: 850, cy: 880 }, { pluie: .3 }, 10);
    return { c: bg + `<rect width="1080" height="1920" fill="#300010" opacity=".2"/>` + zoomSur(zeyB('z3z', t, { pid: 29, expr: 'blase', parle: parle(t, 'Z3'), regard: [.6, -.5] }, ROUGE), 500, 1200, 1.08) + vignette(.55), ui: note('3', 'sur 10', k01(t, tr, tr + .2), '#e01020', 790, 520, 10) };
  }],
  // ---- N10 : les ciseaux s'ouvrent — SHING
  [A('N10'), t => {
    const bg = fondT(t, 'n10', { x: .3, y: 1.6, z: 5, f: 850, cy: 900 }, {}, 14);
    const k = easeOut(k01(t, A('N10'), A('N10') + .3));
    return { c: bg + `<rect width="1080" height="1920" fill="#000" opacity=".4"/>` + zoomSur(ksB('n10k', t, { pid: 30, masque: 0, colere: 1, leve: k, coupe: 1, open: .15 }, ROUGE), 700, 800, 1.35) + lueur(720, 520, 160, '#fff', .5 * (1 - k01(t, A('N10') + .2, A('N10') + .6))) + vignette(.6) };
  }],
  // ---- Z4 : « Attends ! J'ai lu sur Reddit… » — carte astuce
  [A('Z4'), t => {
    const bg = fondT(t, 'z4', { x: -.3, y: 1.6, z: 4, f: 850, cy: 880 }, { pluie: .3 }, 10);
    const re = W('Z4', 'reddit');
    return { c: bg + zoomSur(zeyB('z4z', t, { pid: 31, expr: 'inquiet', parle: parle(t, 'Z4'), regard: [.5, -.3] }, CYAN), 540, 1200, 1.04) + vignette(.55), ui: astuce(k01(t, re, re + .3)) };
  }],
  // ---- N11 : il fouille… un papier de bonbon vide (flashback : il les a mangés dans l'avion)
  [A('N11'), t => {
    const tr = W('N11', 'trouve'), vi = W('N11', 'vide'), av = W('N11', 'il', 1);
    const bg = fondT(t, 'n11', { x: -.3, y: 1.6, z: 4, f: 850, cy: 880 }, { pluie: .3 }, 10);
    const z = zeyB('n11z', t, { pid: 32, expr: t > vi ? 'terrifie' : 'inquiet', regard: [.2, .8] }, CYAN);
    const p = t > tr ? papier(t, 560, lerp(1950, 1470, easeOut(k01(t, tr, tr + .35))), 1.3, t > vi) : '';
    return { c: bg + zoomSur(z, 540, 1200, 1.04) + p + vignette(.55), ui: avion(t, k01(t, av, av + .25)), sousY: 1720 };
  }],
  // ---- Z5 : « …Bon. Ben cours, Zeyro. » — il disparaît du cadre
  [A('Z5'), t => {
    const co = W('Z5', 'cours'), k = easeIn(k01(t, co, co + .3));
    const bg = fondT(t, 'z5', { x: -.3, y: 1.6, z: 4, f: 850, cy: 880 }, { pluie: .3 }, 10);
    const z = zeyB('z5z', t, { pid: 33, expr: 'blase', parle: parle(t, 'Z5'), regard: [.2, -.2] }, CYAN);
    return { c: bg + `<g transform="translate(${f(-k * 1300)},0)">${zoomSur(z, 540, 1200, 1.04)}</g>` + (k > 0 ? `<g opacity="${f(1 - k01(t, co + .3, co + .7))}">${[0, 1, 2, 3, 4].map(i => `<path d="M${f(1080 - k * 900 + i * 40)},${f(900 + i * 120)} l${f(400 * (1 - k * .3))},0" stroke="#fff" stroke-width="10" opacity=".6"/>`).join('')}</g>` : '') + vignette(.55) };
  }],
  // ---- N12 : POURSUITE — caméra basse lancée, elle se rapproche à 100 km/h
  [A('N12'), t => {
    const k = k01(t, A('N12'), B('N12')), ce = W('N12', 'cent');
    const cz = 3 + (t - A('N12')) * 7;
    const cam = { x: Math.sin(t * 9) * .05, y: .9 + Math.abs(Math.sin(t * 9)) * .05, z: cz - 3, f: 760, cy: 980, roll: Math.sin(t * 5) * 3, flouMvt: 3, focus: 3, ouverture: .4 };
    const dz = lerp(5, 1.6, easeIn(k));
    const acteurs = [ZEY({ X: -.3, Z: cz + .3, refPx: D.REF.zeyroDos, rendu: (x, y, s2) => heros(x, y, s2, t, { id: 34, vue: 'dos', pose: Math.floor(t * 16) % 8, lampe: false }) }),
      KS({ X: .3, Z: cz + .3 - dz + 3.2, rendu: (x, y, s2) => kuchisake(x, y, s2, t, { id: 35, vue: 'course', masque: 0, colere: 1 }) })];
    // caméra devant Zeyro qui regarde vers l'arrière : on inverse la scène (miroir) pour la voir arriver
    const sc = D.scene('tokyo', t, { ...cam, z: cz - 3 }, { id: 'ch', acteurs: [acteurs[1], ZEY({ X: -.35, Z: cz - 1.3, refPx: D.REF.zeyroPied, rendu: (x, y, s2) => heros(x, y, s2, t, { id: 36, vue: 'pied', expr: 'terrifie', regard: [.3, -.6], lampe: false }) })], pluie: .5 });
    return { c: sc + vitesse(t, .55) + vignette(.6), ui: compteur(lerp(30, 100, easeInOut(k01(t, A('N12'), ce + .3))), k01(t, ce - .2, ce)), fx: { secousse: .2 } };
  }],
  // ---- N13 : « Le lendemain… » Zeyro rentré, capuche sur la tête
  [A('N13'), t => {
    const k = k01(t, A('N13'), B('N13')), ze = W('N13', 'zeyro');
    if (t < ze - .1) return { c: `<rect width="1080" height="1920" fill="#050505"/><text x="540" y="960" text-anchor="middle" ${FONT} font-size="90" fill="#fff" opacity="${f(easeOut(k01(t, A('N13'), A('N13') + .3)))}">LE LENDEMAIN…</text>`, sansSous: true };
    const bg = flouG('n13fl', 10, I.interieur('lyon', t, { x: 0, y: 1.6, z: .6, f: 700, cy: 820 }, { id: 'n13', lumiere: 1 }));
    const qc = W('N13', 'quelque');
    const z = zeyB('n13z', t, { pid: 37, expr: 'inquiet', regard: [0, .3], rase: true }, JOUR);
    const capuche = `<path d="M${f(540 - 300)},${f(1990 - 2.6 * 170 * 1.6)} C${f(540 - 330)},${f(700)} ${f(540 + 330)},${f(700)} ${f(540 + 300)},${f(1990 - 2.6 * 170 * 1.6)} L${f(540 + 260)},${f(1990 - 2.6 * 170 * 1.2)} C${f(540 + 200)},${f(820)} ${f(540 - 200)},${f(820)} ${f(540 - 260)},${f(1990 - 2.6 * 170 * 1.2)}Z" fill="#1c1d22" stroke="#050506" stroke-width="10"/>`;
    return { c: bg + zoomSur(z + capuche, 540, 1100, 1.02 + .12 * easeInOut(k01(t, qc, B('N13')))) + vignette(.5) };
  }],
  // ---- Z6 : RÉVÉLATION — la capuche tombe : coupe massacrée
  [A('Z6'), t => {
    const k = easeOut(k01(t, A('Z6'), A('Z6') + .3));
    const bg = flouG('z6fl', 10, I.interieur('lyon', t, { x: 0, y: 1.6, z: .6, f: 700, cy: 820 }, { id: 'z6', lumiere: 1 }));
    const z = zeyB('z6z', t, { pid: 38, expr: 'inquiet', parle: parle(t, 'Z6'), regard: [0, -.6], rase: true }, JOUR);
    const meche = `<path d="M${f(380 + Math.sin(t * 2) * 60)},${f(lerp(300, 1500, (t - A('Z6')) / 3.2))} l20,-60 l14,62Z" fill="#0d0b0b" transform="rotate(${f(t * 90)} ${f(390)} ${f(lerp(300, 1500, (t - A('Z6')) / 3.2))})"/>`;
    const pluieT2 = `<g opacity=".5">${[0, 1, 2, 3].map(i => `<path d="M${f(200 + i * 220)},${f(((t * 300 + i * 200) % 2000) - 100)} l0,60" stroke="#8ab0ff" stroke-width="4"/>`).join('')}</g>`;
    return { c: bg + `<rect width="1080" height="1920" fill="#203050" opacity=".25"/>` + zoomSur(z, 540, 1100, 1.12 - .04 * k) + meche + pluieT2 + vignette(.55) };
  }],
  // ---- N14 : écran VS 2 – 2, ÉGALITÉ + bouton commentaire
  [A('N14'), t => {
    const ld = W('N14', 'legendes'), eg = W('N14', 'egalite'), cm = W('N14', 'commente');
    const c = ecranVS(t, A('N14'), { id: 'vf', z: 2, l: t < ld + .5 ? 1 : 2, slam: ld + .5, slamSur: 'l', perdant: 'z', nom: 'KUCHISAKÉ', origine: 'LÉGENDE DU JAPON', zey: { rase: true },
      monstre: tt => kuchisake(640, 2150, 2.2, tt, { id: 93, vue: 'buste', masque: 1, perruque: true, leve: .3 }) });
    const egal = t > eg ? `<g transform="translate(540,1180) rotate(-8) scale(${f(lerp(2.2, 1, easeOut(k01(t, eg, eg + .18))))})"><rect x="-330" y="-80" width="660" height="160" fill="#ffd23a" stroke="#111" stroke-width="8"/><text x="0" y="40" text-anchor="middle" ${FONT} font-size="110" fill="#111">ÉGALITÉ</text></g>` : '';
    return { c, ui: egal + (t > cm ? bouton(t, k01(t, cm, cm + .25), 1430) : ''), sansSous: t > cm, sousY: 1640, fx: { flash: t > ld + .5 && t < ld + .5 + 2 / 30 ? .8 : 0, chroma: t > ld + .5 ? 10 * (1 - k01(t, ld + .5, ld + .9)) : 0 } };
  }],
  // ---- K4 / Z7 : post-générique — elle porte la crête de Zeyro en perruque
  [B('N14') + .25, t => {
    const t0 = B('N14') + .25;
    if (t < A('Z7') - .1) {
      const bg = fondT(t, 'k4', { x: .3, y: 1.6, z: 6, f: 900, cy: 900 }, { pluie: .4 }, 12);
      const lbl = t < t0 + 1.2 ? `<g opacity="${f(1 - k01(t, t0 + .9, t0 + 1.2))}"><text x="540" y="230" text-anchor="middle" ${FONT} font-size="54" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">PENDANT CE TEMPS…</text><text x="540" y="330" text-anchor="middle" ${FONT} font-size="100" fill="#ff2d8a" stroke="#000" stroke-width="12" paint-order="stroke">À TOKYO</text></g>` : '';
      return { c: bg + zoomSur(ksB('k4k', t, { pid: 39, masque: 1, perruque: true, penche: 8, regard: [0, .1], y: 1900 }), 540, 1000, 1.05 + .06 * k01(t, t0, A('Z7'))) + vignette(.6), ui: lbl };
    }
    const bg = flouG('z7fl', 10, I.interieur('lyon', t, { x: 0, y: 1.6, z: .6, f: 700, cy: 820 }, { id: 'z7', lumiere: 1 }));
    return { c: bg + zoomSur(zeyB('z7z', t, { pid: 41, expr: 'blase', parle: parle(t, 'Z7'), regard: [.3, -.1], rase: true }, JOUR), 540, 1200, 1.06) + vignette(.5) };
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
