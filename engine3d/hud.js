// =================== HUD série interactive (SVG 1080×1920 par-dessus la 3D) ===================
// Dépend de engine/lib.js (E, prog, clamp, lerp, subtitles, buildChunks) — script classique.
const HUD = {
  red: '#e8202a', green: '#2ee06a', yellow: '#ffb21a', panel: 'rgba(12,14,22,.88)',
};
const hEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Titre d'épisode : « NE COURS / PAS » + pastille « PARTIE N »
function hudTitle(lt, o = {}) {
  const a = E.back(prog(lt, 0, .3));
  const [l1, l2] = o.title || ['NE COURS', 'PAS'];
  return `<g transform="translate(540,${o.y || 230}) scale(${.8 + .2 * a})" opacity="${a}">
    <text y="0" text-anchor="middle" font-family="MS" font-weight="900" font-size="92" fill="#fff" stroke="#000" stroke-width="8" paint-order="stroke">${hEsc(l1)}</text>
    <text y="120" text-anchor="middle" font-family="MS" font-weight="900" font-size="150" fill="${HUD.red}" stroke="#000" stroke-width="10" paint-order="stroke">${hEsc(l2)}</text>
    <rect x="-110" y="150" width="220" height="56" rx="28" fill="#0b0c12" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
    <text y="188" text-anchor="middle" font-family="MS" font-weight="900" font-size="30" fill="#fff">PARTIE ${o.part || 1}</text></g>`;
}
// Résultats du vote précédent : items [{k:'B', label:'JE COURS', pct:88}] (le gagnant en rouge)
function hudPoll(lt, o = {}) {
  const a = E.out(prog(lt, 0, .35));
  let rows = '';
  (o.items || []).forEach((it, i) => {
    const win = it.pct === Math.max(...o.items.map(x => x.pct)), w = 760 * clamp((lt - .3) / .8) * it.pct / 100;
    rows += `<g transform="translate(-400,${60 + i * 96})"><rect width="800" height="76" rx="16" fill="#1a1c26" stroke="${win ? HUD.red : '#3a3d4a'}" stroke-width="${win ? 4 : 2}"/>
      <rect x="4" y="4" width="${Math.max(0, w)}" height="68" rx="13" fill="${win ? HUD.red : '#3a3d4a'}" opacity=".85"/>
      <text x="28" y="50" font-family="MS" font-weight="900" font-size="32" fill="#fff">${hEsc(it.k)} · ${hEsc(it.label)}</text>
      <text x="776" y="50" text-anchor="end" font-family="MS" font-weight="900" font-size="34" fill="#fff">${Math.round(it.pct * clamp((lt - .3) / .8))} %</text></g>`;
  });
  return `<g transform="translate(540,${o.y || 130})" opacity="${a}"><rect x="-430" y="-20" width="860" height="${90 + (o.items || []).length * 96}" rx="26" fill="${HUD.panel}" stroke="#fff" stroke-opacity=".15"/>
    <text y="34" text-anchor="middle" font-family="MS" font-weight="900" font-size="32" fill="#fff" letter-spacing="2">PARTIE ${o.part || 1} · VOS VOTES</text>${rows}</g>`;
}
// Chrono (haut gauche)
function hudClock(txt) {
  return `<g transform="translate(40,60)"><rect width="170" height="64" rx="14" fill="#08090d" opacity=".85"/><text x="85" y="45" text-anchor="middle" font-family="MS" font-weight="900" font-size="38" fill="#fff" letter-spacing="2">${hEsc(txt)}</text></g>`;
}
// Rythme cardiaque (haut droite) — le cœur bat au tempo
function hudBpm(t, bpm) {
  const beat = 1 + .18 * Math.max(0, Math.sin(t * bpm / 60 * Math.PI * 2)) ** 8;
  return `<g transform="translate(800,60)"><rect width="240" height="64" rx="14" fill="#08090d" opacity=".85" stroke="${HUD.red}" stroke-opacity=".6" stroke-width="2"/>
    <g transform="translate(46,32) scale(${beat})"><path d="M0,14 C-22,-2 -18,-20 -6,-20 C-1,-20 0,-15 0,-13 C0,-15 1,-20 6,-20 C18,-20 22,-2 0,14Z" fill="${HUD.red}"/></g>
    <text x="150" y="46" text-anchor="middle" font-family="MS" font-weight="900" font-size="40" fill="#fff">${Math.round(bpm)}</text><text x="214" y="46" text-anchor="middle" font-family="MS" font-weight="900" font-size="18" fill="#fff" opacity=".8">BPM</text></g>`;
}
// Appel 112 : talking 0..1 (onde verte quand quelqu'un parle, pointillés sinon)
function hudCall(t, talking = 0, o = {}) {
  let wave = '';
  for (let i = 0; i < 26; i++) { const h = talking > 0 ? 6 + Math.abs(Math.sin(t * 13 + i * 1.7) * Math.sin(t * 5 + i)) * 30 * talking : 3; wave += `<rect x="${110 + i * 9}" y="${40 - h / 2}" width="5" height="${h}" rx="2" fill="${talking > 0 ? HUD.green : '#8a8f9a'}"/>`; }
  return `<g transform="translate(${o.x ?? 760},${o.y ?? 150})"><rect width="380" height="80" rx="40" fill="#08090d" opacity=".9" stroke="${talking > 0 ? HUD.green : '#3a3d4a'}" stroke-width="3"/>
    <rect x="14" y="16" width="80" height="48" rx="24" fill="${HUD.red}"/><text x="54" y="50" text-anchor="middle" font-family="MS" font-weight="900" font-size="28" fill="#fff">112</text>${wave}</g>`;
}
// Badge distance : « IL EST À / 20 m » ou « GYROPHARES / 200 m »
function hudDistance(lt, label, value, o = {}) {
  const a = E.back(prog(lt, 0, .25)), danger = o.danger ?? true;
  return `<g transform="translate(540,${o.y || 300}) scale(${.85 + .15 * a})" opacity="${a}"><rect x="-150" y="-60" width="300" height="130" rx="22" fill="#0a0b10" stroke="${danger ? HUD.red : '#3a6bff'}" stroke-width="4"/>
    <text y="-20" text-anchor="middle" font-family="MS" font-weight="900" font-size="26" fill="#fff" opacity=".85" letter-spacing="2">${hEsc(label)}</text>
    <text y="48" text-anchor="middle" font-family="MS" font-weight="900" font-size="72" fill="#fff">${hEsc(value)}</text></g>`;
}
// Carte de règle : « RÈGLE N°7 » + sous-titre
function hudRule(lt, n, sub = '', o = {}) {
  const a = E.back(prog(lt, 0, .3));
  return `<g transform="translate(540,${o.y || 420}) scale(${.7 + .3 * a})" opacity="${a}">
    <text text-anchor="middle" font-family="MS" font-weight="900" font-size="104" fill="${HUD.yellow}" stroke="#000" stroke-width="10" paint-order="stroke">RÈGLE N°${n}</text>
    ${sub ? `<rect x="-${sub.length * 14 + 40}" y="28" width="${sub.length * 28 + 80}" height="64" rx="32" fill="${HUD.yellow}"/><text y="72" text-anchor="middle" font-family="MS" font-weight="900" font-size="32" fill="#111">${hEsc(sub.toUpperCase())}</text>` : ''}</g>`;
}
// Barre « position envoyée au 112 » : p = progression du point
function hudMap(lt, o = {}) {
  const a = E.out(prog(lt, 0, .3)), p = clamp((lt - .3) / 1.5);
  return `<g transform="translate(540,${o.y || 200})" opacity="${a}"><rect x="-400" y="-60" width="800" height="150" rx="24" fill="${HUD.panel}" stroke="#fff" stroke-opacity=".15"/>
    <text y="-12" text-anchor="middle" font-family="MS" font-weight="900" font-size="26" fill="#fff" letter-spacing="2">${hEsc(o.title || 'POSITION ENVOYÉE AU 112')}</text>
    <line x1="-320" y1="30" x2="320" y2="30" stroke="#3a3d4a" stroke-width="8" stroke-linecap="round"/><line x1="-320" y1="30" x2="${-320 + 640 * p}" y2="30" stroke="#3a8cff" stroke-width="8" stroke-linecap="round"/>
    <circle cx="-320" cy="30" r="14" fill="#3a8cff"/><path d="M320,40 c-18,-20 -18,-46 0,-46 c18,0 18,26 0,46z" fill="${HUD.red}"/>
    <text x="-320" y="76" text-anchor="middle" font-family="MS" font-weight="800" font-size="22" fill="#fff">${hEsc(o.from || 'TOI')}</text><text x="320" y="76" text-anchor="middle" font-family="MS" font-weight="800" font-size="22" fill="#fff">${hEsc(o.to || 'ABRIBUS')}</text></g>`;
}
// Bandeau de choix (affiché pendant que le narrateur décrit l'option) : k 'A'|'B'
function hudChoice(lt, k, label, o = {}) {
  const a = E.out(prog(lt, 0, .25)), col = k === 'A' ? HUD.red : '#d8263a';
  return `<g transform="translate(540,${o.y || 140})" opacity="${a}"><rect x="-460" y="-46" width="920" height="92" rx="10" fill="#0b0b10" stroke="${col}" stroke-width="5"/>
    <circle cx="-404" cy="0" r="30" fill="${col}"/><text x="-404" y="12" text-anchor="middle" font-family="MS" font-weight="900" font-size="34" fill="#fff">${k}</text>
    <text x="30" y="16" text-anchor="middle" font-family="AN" font-size="52" fill="#fff" letter-spacing="1">${hEsc(label.toUpperCase())}</text></g>`;
}
// Écran de vote final : deux gros boutons + rappels (indices) + incitation à commenter
function hudVote(t, lt, o = {}) {
  const a = E.back(prog(lt, 0, .35)), pulse = 1 + .03 * Math.sin(t * 6);
  const btn = (x, k, label, col) => `<g transform="translate(${x},0) scale(${pulse})"><rect x="-230" y="-90" width="460" height="180" rx="30" fill="${col}"/><text y="-22" text-anchor="middle" font-family="MS" font-weight="900" font-size="40" fill="#fff" opacity=".85">${k}</text>
    <text y="46" text-anchor="middle" font-family="MS" font-weight="900" font-size="56" fill="#fff">${hEsc(label.toUpperCase())}</text></g>`;
  const hints = (o.hints || []).map((h, i) => `<text x="${i % 2 ? 540 + 220 : 540 - 220}" y="${1300 + Math.floor(i / 2) * 60}" text-anchor="middle" font-family="SE" font-size="38" fill="#fff" opacity=".85">${hEsc(h)}</text>`).join('');
  return `<rect width="1080" height="1920" fill="#000" opacity="${.55 * a}"/><g transform="translate(540,960) scale(${.8 + .2 * a})" opacity="${a}">
    <text y="-260" text-anchor="middle" font-family="MS" font-weight="900" font-size="58" fill="#fff">${hEsc(o.question || 'TU FAIS QUOI ?')}</text>
    ${btn(-250, 'A', o.A || 'Option A', '#c8202a')}${btn(250, 'B', o.B || 'Option B', '#1d2a6a')}
    <text y="210" text-anchor="middle" font-family="MS" font-weight="900" font-size="40" fill="${HUD.yellow}">COMMENTE A OU B</text></g>${hints}`;
}
// Vignette pulsée rouge (stress / produit)
function hudStress(t, k = 1, bpm = 140) {
  const beat = Math.max(0, Math.sin(t * bpm / 60 * Math.PI * 2)) ** 6;
  return `<rect width="1080" height="1920" fill="url(#vigRed)" opacity="${(.25 + .35 * beat) * k}"/>`;
}

// =================== Format horreur-comédie ===================
// Sous-titres « phrase » : casse normale, Montserrat ExtraBold, blanc contour noir épais, [mot]R en rouge italique,
// 1–2 lignes (≤ 22 car./ligne), en HAUT ou en BAS selon le plan (shot.subPos 'top'|'bottom') pour ne pas cacher les visages.
function buildChunksComedy(words, maxC = 30) {
  const chunks = []; let cur = null;
  for (const w of words) {
    const len = cur ? cur.words.reduce((a, x) => a + x.w.length + 1, 0) : 0;
    if (!cur || cur.clip !== w.clip || len + w.w.length > maxC || cur.end) { cur = { clip: w.clip, words: [] }; chunks.push(cur); }
    cur.words.push(w); if (/[.!?…]$/.test(w.w)) cur.end = true;
  }
  chunks.forEach(c => { c.t0 = c.words[0].t0 - .04; });
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.t1 = nx ? Math.min(nx.t0, c.words[c.words.length - 1].t1 + .5) : c.words[c.words.length - 1].t1 + .6; });
  return chunks;
}
function subtitlesComedy(t, chunks, pos = 'bottom') {
  const c = chunks.find(c => t >= c.t0 && t < c.t1); if (!c) return '';
  const lines = [[]]; let n = 0;
  for (const w of c.words) { if (n + w.w.length > 18 && lines[lines.length - 1].length) { lines.push([]); n = 0; } lines[lines.length - 1].push(w); n += w.w.length + 1; }
  const y0 = pos === 'top' ? 260 : 1380, pop = E.back(prog(t, c.t0, c.t0 + .1));
  const ln = lines.map((L, i) => `<text x="0" y="${i * 84}" text-anchor="middle" font-family="MS" font-weight="900" font-size="72" stroke="#000" stroke-width="13" stroke-linejoin="round" paint-order="stroke">${L.map(w => `<tspan fill="${w.color === 'R' ? '#ff2d3c' : w.color === 'J' ? '#ffd02a' : '#fff'}" ${w.color ? 'font-style="italic"' : ''}>${hEsc(w.w)} </tspan>`).join('')}</text>`).join('');
  return `<g transform="translate(540,${y0}) scale(${.88 + .12 * pop})" filter="url(#subsh)">${ln}</g>`;
}
// Barres de vie façon jeu de combat (haut) : hpL/hpR 0..1, timer au centre
function hudFight(lt, o = {}) {
  const a = E.out(prog(lt, 0, .25)), bar = (x, w, hp, col, flip) => `<g transform="translate(${x},120)"><rect width="${w}" height="44" rx="6" fill="#1a1a22" stroke="#fff" stroke-width="3"/>
    <rect x="${flip ? 4 + (w - 8) * (1 - hp) : 4}" y="4" width="${(w - 8) * hp}" height="36" rx="4" fill="${col}"/></g>`;
  return `<g opacity="${a}">${bar(40, 400, o.hpL ?? 1, '#3ad06a', false)}${bar(640, 400, o.hpR ?? 1, '#ffb21a', true)}
    <text x="40" y="100" font-family="AN" font-size="40" fill="#fff" stroke="#000" stroke-width="6" paint-order="stroke">${hEsc((o.left || 'HÉROS').toUpperCase())}</text>
    <text x="1040" y="100" text-anchor="end" font-family="AN" font-size="40" fill="#fff" stroke="#000" stroke-width="6" paint-order="stroke">${hEsc((o.right || 'LÉGENDE').toUpperCase())}</text>
    <g transform="translate(540,142)"><circle r="54" fill="#0b0b10" stroke="#ffb21a" stroke-width="5"/><text y="20" text-anchor="middle" font-family="AN" font-size="58" fill="#ffb21a">${o.timer ?? 99}</text></g></g>`;
}
// Gros chiffre de dégâts / texte d'impact (« 9999 », « 1 SEUL COUP », « K.O. »)
function hudImpact(lt, text, o = {}) {
  const a = E.back(prog(lt, 0, .18)), fade = 1 - prog(lt, (o.dur || 1.2) - .3, o.dur || 1.2), sh = (1 - prog(lt, 0, .3)) * 14;
  return `<g transform="translate(${(o.x || 540) + Math.sin(lt * 90) * sh},${o.y || 700}) rotate(${o.rot ?? -8}) scale(${.4 + .6 * a})" opacity="${fade}">
    <text text-anchor="middle" font-family="AN" font-size="${o.size || 170}" fill="${o.color || '#ffd02a'}" stroke="#000" stroke-width="14" paint-order="stroke">${hEsc(text)}</text></g>`;
}
// Onomatopée manga (ゴゴゴ violet par défaut) qui tremble sur un côté
function mangaSfx(t, lt, text = 'ゴゴゴ', o = {}) {
  const a = E.out(prog(lt, 0, .2)); let g = '';
  [...text].forEach((ch, i) => { const jx = Math.sin(t * 60 + i) * 4, jy = Math.cos(t * 50 + i) * 4; g += `<text x="${jx}" y="${i * 130 + jy}" text-anchor="middle" font-family="AR, MS" font-weight="900" font-size="130" fill="${o.color || '#b45cff'}" stroke="#2a0a4a" stroke-width="8" paint-order="stroke">${hEsc(ch)}</text>`; });
  return `<g transform="translate(${o.x || 120},${o.y || 420}) rotate(${o.rot ?? -10})" opacity="${a}">${g}</g>`;
}
// Lignes de vitesse (drift, charge) — radiales depuis le centre
function speedLines(t, k = 1, cx = 540, cy = 960) {
  let g = ''; for (let i = 0; i < 46; i++) { const ang = (i * 137.5 + Math.floor(t * 20) * 31) % 360 * Math.PI / 180, r0 = 520 + ((i * 53) % 200), r1 = r0 + 500; g += `<line x1="${cx + Math.cos(ang) * r0}" y1="${cy + Math.sin(ang) * r0}" x2="${cx + Math.cos(ang) * r1}" y2="${cy + Math.sin(ang) * r1}" stroke="#fff" stroke-width="${3 + (i % 3) * 2}" opacity="${.35 * k}"/>`; }
  return g;
}
// Compteur de vitesse (scène de voiture)
function hudSpeed(kmh, o = {}) {
  return `<g transform="translate(${o.x || 860},${o.y || 1650})"><circle r="120" fill="#0b0b10" opacity=".85" stroke="#ff2d3c" stroke-width="5"/>
    <text y="18" text-anchor="middle" font-family="AN" font-size="86" fill="#fff">${Math.round(kmh)}</text><text y="64" text-anchor="middle" font-family="MS" font-weight="900" font-size="26" fill="#ff2d3c">km/h</text></g>`;
}

// =================== Identité « LÉGENDES vs YANIS » ===================
// Générique-éclair (logo qui claque)
function hudSting(lt, n = 1, o = {}) {
  const a = E.back(prog(lt, 0, .22)), sh = (1 - prog(lt, 0, .35)) * 18, fade = 1 - prog(lt, (o.dur || 1.6) - .25, o.dur || 1.6);
  return `<rect width="1080" height="1920" fill="#07070c" opacity="${.92 * fade}"/>${speedLines(lt, .6 * fade)}
   <g transform="translate(${540 + Math.sin(lt * 80) * sh},900) scale(${.6 + .4 * a}) rotate(-4)" opacity="${fade}">
    <text y="-40" text-anchor="middle" font-family="AN" font-size="150" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke" letter-spacing="4">LÉGENDES</text>
    <g transform="translate(0,40)"><circle r="62" fill="#ff2d3c" stroke="#000" stroke-width="8"/><text y="26" text-anchor="middle" font-family="AN" font-size="74" fill="#fff">VS</text></g>
    <text y="220" text-anchor="middle" font-family="AN" font-size="170" fill="#ffd02a" stroke="#000" stroke-width="14" paint-order="stroke" letter-spacing="6">${hEsc((o.hero || 'YANIS').toUpperCase())}</text>
    <rect x="-210" y="262" width="420" height="64" rx="32" fill="#fff"/><text y="306" text-anchor="middle" font-family="MS" font-weight="900" font-size="36" fill="#111">LÉGENDE N°${String(n).padStart(2, '0')}</text></g>`;
}
// Barres de combat + jauge SUPER « SACOCHE » sous la barre du héros
function hudFightSuper(t, lt, o = {}) {
  const sup = clamp(o.super ?? 0), full = sup >= 1, blink = full && Math.floor(t * 8) % 2;
  return hudFight(lt, o) + `<g transform="translate(40,178)"><rect width="330" height="26" rx="13" fill="#14141c" stroke="#fff" stroke-width="2"/>
    <rect x="3" y="3" width="${324 * sup}" height="20" rx="10" fill="${blink ? '#ffffff' : '#3ab8ff'}"/>
    <text x="338" y="22" font-family="AN" font-size="26" fill="${full ? '#ffd02a' : '#cfe8ff'}" stroke="#000" stroke-width="5" paint-order="stroke">SUPER : SACOCHE${full ? ' !' : ''}</text></g>`;
}
// Annonce d'arcade centrale (ROUND 1, FIGHT!, K.O., YANIS WINS, PERFECT, SUPER…)
function hudAnnounce(lt, text, o = {}) {
  return hudImpact(lt, text, Object.assign({ y: 900, size: 190, color: '#ffd02a', rot: -6, dur: 1.4 }, o));
}
// Carte finale « VERDICT DE YANIS »
function hudVerdict(t, lt, o = {}) {
  const a = E.back(prog(lt, 0, .35)), note = o.note ?? 2;
  let stars = ''; for (let i = 0; i < 10; i++) stars += `<rect x="${-330 + i * 68}" y="40" width="54" height="54" rx="10" fill="${i < note ? '#ff2d3c' : '#2a2a34'}" stroke="#000" stroke-width="3"/>`;
  return `<rect width="1080" height="1920" fill="#000" opacity="${.55 * a}"/><g transform="translate(540,880) scale(${.7 + .3 * a}) rotate(-2)" opacity="${a}">
    <rect x="-400" y="-260" width="800" height="620" rx="34" fill="#f4efe2" stroke="#111" stroke-width="10"/>
    <text y="-170" text-anchor="middle" font-family="AN" font-size="76" fill="#111">VERDICT DE ${hEsc((o.hero || 'YANIS').toUpperCase())}</text>
    <text y="-90" text-anchor="middle" font-family="MS" font-weight="900" font-size="42" fill="#ff2d3c">${hEsc((o.legend || '').toUpperCase())}</text>
    <text y="10" text-anchor="middle" font-family="MS" font-weight="900" font-size="36" fill="#111">NIVEAU DE PEUR : ${note}/10</text>${stars}
    <text y="190" text-anchor="middle" font-family="SE" font-size="42" fill="#222">« ${hEsc(o.comment || '')} »</text>
    <g transform="translate(260,150) rotate(-14)"><rect x="-120" y="-40" width="240" height="80" rx="10" fill="none" stroke="#ff2d3c" stroke-width="7"/><text y="20" text-anchor="middle" font-family="AN" font-size="52" fill="#ff2d3c">${hEsc(o.stamp || 'VALIDÉ')}</text></g>
    <text y="300" text-anchor="middle" font-family="MS" font-weight="900" font-size="34" fill="#111">COMMENTE LA PROCHAINE LÉGENDE</text></g>`;
}
