// =================== STYLE « LENVERS » (référence @lenvers_ : Charro Negro, Hachishakusama, Llorona, Teke Teke, Nahual, Jiangshi) ===================
// Personnages : tête parfaitement ronde, corps long et fin, membres en tubes, yeux ovales blancs + pupille, joues rosées,
// petite bouche, liseré de lumière fin et coloré d'un seul côté + ombrage doux de l'autre, ombre au sol.
// Origine = pieds (sol). Vues : 'front' | '3q' (trois-quarts vers la droite) | 'side' (profil droit) | 'back'. flip:true = vers la gauche.
const LV_RIMS = { warm: '#ffb45e', cool: '#a9c8ff', white: '#ffffff', red: '#ff3b2e', teal: '#8ff5df', moon: '#c9d8ff', green: '#b8ff9a' };
const LENVERS_DEFS = Object.entries(LV_RIMS).map(([n, c]) => ['L', 'R'].map(d => `
<filter id="rim_${n}_${d}" x="-25%" y="-25%" width="150%" height="150%">
  <feOffset in="SourceAlpha" dx="${d === 'L' ? 4 : -4}" dy="1" result="off"/>
  <feComposite in="SourceAlpha" in2="off" operator="out" result="edge"/>
  <feFlood flood-color="${c}"/><feComposite in2="edge" operator="in" result="rim"/>
  <feGaussianBlur in="rim" stdDeviation="1.2" result="rimb"/>
  <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="d"/><feFlood flood-color="${c}" flood-opacity=".18"/><feComposite in2="d" operator="in" result="ol"/>
  <feMerge><feMergeNode in="ol"/><feMergeNode in="SourceGraphic"/><feMergeNode in="rimb"/></feMerge>
</filter>`).join('')).join('') + `
<linearGradient id="lvShadeR" x1="0" y1="0" x2="1" y2="0"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
<linearGradient id="lvShadeL" x1="1" y1="0" x2="0" y2="0"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
<radialGradient id="lvHeadShade" cx="35%" cy="35%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
<radialGradient id="lvDust"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe2b0" stop-opacity="0"/></radialGradient>
<linearGradient id="lvShaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9c0" stop-opacity=".28"/><stop offset="1" stop-color="#ffe9c0" stop-opacity="0"/></linearGradient>
<filter id="lvDof" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="lvDofS" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter>`;

// Tenues prêtes : outfit + couleurs
const LV_OUTFITS = {
  gakuran: { top: '#17181f', pants: '#14151b', shoes: '#0c0c0e', scarf: '#2fb8a6', buttons: '#d9b24a', collar: true },
  sailor: { top: '#1b1d2c', skirt: '#191b26', legs: '#151519', shoes: '#0c0c0e', ribbon: '#8a5ac8', sailorCollar: '#d8d8e8' },
  tshirt: { top: '#2db3a6', pants: '#c9b48a', shorts: true, shoes: '#e8e8e8' },
  shirt: { top: '#eef0f3', pants: '#3a3a3e', shoes: '#2a1d14', collarShirt: true, pocket: true },
  hoodie: { top: '#2a9e98', pants: '#2c3a5a', shoes: '#e8e8e8', hood: '#8a8f98' },
  granny: { top: '#e9dcc6', skirt: '#7a4a32', apron: '#a9a68a', shawl: ['#3a5a8a', '#d9b24a'], shoes: '#2a1d14' },
  robe: { top: '#d9b23a', skirt: '#d9b23a', belt: '#1a1a1a', shoes: '#222' },
  suit: { top: '#26282f', pants: '#1f2026', shoes: '#0c0c0e', collarShirt: true },
  pajama: { top: '#8ab4d8', pants: '#8ab4d8', shoes: '#c9c9c9' },
};
// o: x,y,s, age 'child'|'teen'|'adult'|'elder', view, flip, skin, hair:'bowl'|'messy'|'long'|'bun'|'slick'|'bald'|'short', hairCol,
//    outfit (clé LV_OUTFITS) ou couleurs perso (top, pants…), mustache, beard ('long'), glasses,
//    expr 'neutral'|'surprised'|'scared'|'sleep'|'sad'|'angry'|'smile', look (-1..1), blush,
//    arms 'down'|'wave'|'hold'|'paint'|'point'|'raise'|'cover'|'out'|'cross'|'sit', walk/run phase, sit (bool),
//    rim 'warm'|'cool'|'white'|'red'|'teal'|'moon' , light 'L'|'R' (côté de la lumière), dark (0..1 assombrir), dof (flou)
function perso(o = {}) {
  const age = o.age || 'teen', Ht = { child: 760, teen: 1000, adult: 1090, elder: 980 }[age];
  const R = age === 'child' ? 98 : age === 'teen' ? 94 : 88, view = o.view || 'front';
  const skin = o.skin || '#e9c4a4', skinD = shade(skin, -.2), hairCol = o.hairCol || ({ bowl: '#141418', long: '#141418', slick: '#121214', bun: '#c9c6c0', messy: '#4a2e1c' }[o.hair] || '#2a1d16');
  const OF = Object.assign({}, LV_OUTFITS[o.outfit || 'tshirt'] || {}, o.colors || {});
  const hc = -(Ht - R), sy = -(Ht - 2 * R - 18), hipY = -Ht * .44, shW = age === 'child' ? 58 : age === 'adult' ? 86 : 72;
  const ph = o.run ?? o.walk ?? null, amp = o.run != null ? 1 : .55, sw = ph !== null ? Math.sin(ph) * amp : 0;
  const bob = ph !== null ? Math.abs(Math.sin(ph)) * 8 * amp : 0;
  const side = view === 'side', q = view === '3q', back = view === 'back';
  const legW = age === 'child' ? 26 : 30, armW = age === 'child' ? 22 : 25;
  const shoes = OF.shoes || '#1a1a1a';
  // ---- jambes
  let legs = '';
  const sitDy = o.sit ? Ht * .17 : 0;
  if (o.sit) {
    legs = `<path d="M-30,${hipY} L-30,${hipY + 10} L-20,${hipY + 10} M30,${hipY}" stroke="none"/>
      ${[-1, 1].map(sd => `<path d="M${sd * 26},${hipY + sitDy} L${sd * 36},${hipY + sitDy + 46} L${sd * 38},-6" stroke="${OF.legs || OF.pants || skin}" stroke-width="${legW + 8}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="${sd * 36}" cy="${hipY + sitDy + 40}" r="${legW * .75}" fill="${shade(OF.legs || OF.pants || skin, .08)}"/><path d="M${sd * 38 - 20},0 Q${sd * 38 - 20},-22 ${sd * 38},-22 Q${sd * 38 + 24},-18 ${sd * 38 + 26},0Z" fill="${shoes}"/>`).join('')}`;
  } else {
    const legCol = OF.shorts ? skin : (OF.legs || OF.pants || '#222');
    for (const sd of [-1, 1]) {
      const a = (side || q) ? sd * sw * .9 : sd * sw * .35;
      const hx = side ? sd * 6 : sd * 22, kx = hx + Math.sin(a) * 120, kY = hipY * .5, fx = hx + Math.sin(a) * 210 * (side ? 1 : .5);
      const fy = side && ph !== null ? -Math.max(0, Math.sin(ph * 1 + (sd > 0 ? 0 : Math.PI))) * 30 : 0;
      legs += `<path d="M${hx},${hipY} L${kx},${kY} L${fx},${fy - 8}" stroke="${legCol}" stroke-width="${legW}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
      if (OF.shorts) legs += `<path d="M${hx},${hipY - 4} L${hx + Math.sin(a) * 50},${hipY * .78}" stroke="${OF.pants}" stroke-width="${legW + 14}" stroke-linecap="butt" fill="none"/>`;
      legs += `<path d="M${fx - (side ? 14 : 18)},${fy} Q${fx - 18},${fy - 22} ${fx + 4},${fy - 22} Q${fx + (side ? 34 : 20)},${fy - 18} ${fx + (side ? 38 : 20)},${fy}Z" fill="${shoes}"/>`;
    }
  }
  // ---- torse / vêtements
  const tw = shW + 4, skirt = OF.skirt;
  let torso = `<path d="M${-tw},${sy} Q${-tw - 6},${(sy + hipY) / 2} ${-tw + 8},${hipY} L${tw - 8},${hipY} Q${tw + 6},${(sy + hipY) / 2} ${tw},${sy} Q0,${sy - 16} ${-tw},${sy}Z" fill="${OF.top}"/>`;
  if (skirt) {
    const sl = OF.skirt === OF.top ? 0 : 1, bottom = o.outfit === 'granny' || o.outfit === 'robe' ? -40 : hipY * .55;
    torso += `<path d="M${-tw + 6},${hipY - 10} L${-tw - 22},${bottom} L${tw + 22},${bottom} L${tw - 6},${hipY - 10}Z" fill="${skirt}"/>`;
    if (o.outfit === 'sailor') for (let i = -3; i <= 3; i++) torso += `<path d="M${i * 16},${hipY} L${i * 22},${bottom}" stroke="#000" stroke-opacity=".25" stroke-width="3"/>`;
    if (OF.apron) torso += `<path d="M-40,${hipY - 30} L-52,${bottom + 20} L52,${bottom + 20} L40,${hipY - 30}Z" fill="${OF.apron}"/>`;
    if (OF.belt) torso += `<rect x="${-tw + 4}" y="${hipY - 26}" width="${2 * tw - 8}" height="20" fill="${OF.belt}"/>`;
  }
  if (OF.collar && !back) torso += `<rect x="-26" y="${sy - 12}" width="52" height="22" rx="5" fill="${shade(OF.top, .1)}"/>${OF.buttons ? [0, 1, 2, 3, 4].map(i => `<circle cx="0" cy="${sy + 30 + i * ((hipY - sy - 40) / 4)}" r="5" fill="${OF.buttons}"/>`).join('') : ''}`;
  if (OF.collarShirt && !back) torso += `<path d="M-30,${sy - 8} L0,${sy + 26} L30,${sy - 8} L18,${sy - 14} L0,${sy + 8} L-18,${sy - 14}Z" fill="${shade(OF.top, -.08)}"/><path d="M0,${sy + 20} V${hipY}" stroke="#000" stroke-opacity=".12" stroke-width="3"/>${[1, 2, 3].map(i => `<circle cx="0" cy="${sy + 20 + i * 60}" r="3.5" fill="#ccc"/>`).join('')}${OF.pocket ? `<path d="M22,${sy + 60} h34 v34 h-34z" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="3"/>` : ''}`;
  if (OF.sailorCollar && !back) torso += `<path d="M${-tw + 8},${sy + 4} L0,${sy + 80} L${tw - 8},${sy + 4}" stroke="${OF.sailorCollar}" stroke-width="5" fill="none"/><path d="M-14,${sy + 72} l14,10 14,-10 -6,26 -8,-14 -8,14z" fill="${OF.ribbon}"/>`;
  if (OF.hood) torso += back ? `<path d="M-50,${sy - 10} Q0,${sy + 70} 50,${sy - 10}Z" fill="${OF.hood}"/>` : `<path d="M-46,${sy - 14} Q-60,${sy + 30} -36,${sy + 40} M46,${sy - 14} Q60,${sy + 30} 36,${sy + 40}" stroke="${OF.hood}" stroke-width="18" fill="none" stroke-linecap="round"/>`;
  if (OF.shawl) torso += `<path d="M${-tw - 4},${sy + 6} L${-tw + 10},${hipY + 40} M${-tw + 14},${sy + 2} L${-tw + 24},${hipY + 40}" stroke="${OF.shawl[0]}" stroke-width="14"/><path d="M${-tw + 4},${sy + 6} L${-tw + 18},${hipY + 40}" stroke="${OF.shawl[1]}" stroke-width="5"/><path d="M${-tw},${sy} Q0,${sy + 40} ${tw},${sy}" stroke="${OF.shawl[0]}" stroke-width="16" fill="none"/>`;
  // ombrage du torse (côté opposé à la lumière)
  const lightL = (o.light || 'L') === 'L';
  torso += `<path d="M${-tw},${sy} Q${-tw - 6},${(sy + hipY) / 2} ${-tw + 8},${hipY} L${tw - 8},${hipY} Q${tw + 6},${(sy + hipY) / 2} ${tw},${sy} Q0,${sy - 16} ${-tw},${sy}Z" fill="url(#${lightL ? 'lvShadeR' : 'lvShadeL'})"/>`;
  // écharpe
  let scarf = '';
  if (OF.scarf && !back) scarf = `<path d="M-38,${sy - 14} Q0,${sy + 14} 38,${sy - 14} L40,${sy + 8} Q0,${sy + 34} -40,${sy + 8}Z" fill="${OF.scarf}"/><path d="M-8,${sy + 14} L-12,${sy + 110} L12,${sy + 108} L14,${sy + 14}Z" fill="${shade(OF.scarf, -.1)}"/>`;
  if (OF.scarf && back) scarf = `<path d="M-40,${sy - 14} Q0,${sy + 6} 40,${sy - 14} L40,${sy + 6} Q0,${sy + 26} -40,${sy + 6}Z" fill="${OF.scarf}"/>`;
  // ---- bras
  const sleeve = OF.shorts ? null : OF.top;
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="${age === 'child' ? 14 : 15}" fill="${skin}"/>`;
  const armPath = (sd, pts) => {
    const [s, e, h] = pts;
    const sleevePart = sleeve ? `<path d="M${s[0]},${s[1]} L${e[0]},${e[1]} L${h[0]},${h[1]}" stroke="${sleeve}" stroke-width="${armW + 6}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` :
      `<path d="M${s[0]},${s[1]} L${lerp(s[0], e[0], .6)},${lerp(s[1], e[1], .6)}" stroke="${OF.top}" stroke-width="${armW + 10}" stroke-linecap="round" fill="none"/><path d="M${lerp(s[0], e[0], .6)},${lerp(s[1], e[1], .6)} L${e[0]},${e[1]} L${h[0]},${h[1]}" stroke="${skin}" stroke-width="${armW - 4}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    if (o.arms === 'wave' && sd > 0) return sleevePart + `<g transform="translate(${h[0]},${h[1] - 10})"><ellipse cx="0" cy="0" rx="26" ry="30" fill="${skin}"/>${[-18, -6, 6, 18].map((fx, i) => `<rect x="${fx - 6}" y="${-62 + Math.abs(i - 1.5) * 8}" width="12" height="${46 - Math.abs(i - 1.5) * 6}" rx="6" fill="${skin}"/>`).join('')}<rect x="-40" y="-14" width="12" height="34" rx="6" fill="${skin}" transform="rotate(-35,-34,0)"/><path d="M-12,4 q12,8 24,0" stroke="${skinD}" stroke-width="2.5" fill="none"/></g>` + (sleeve ? `<rect x="${h[0] - 22}" y="${h[1] + 14}" width="44" height="18" rx="4" fill="#fff" stroke="#ccc" stroke-width="2"/>` : '');
    return sleevePart + hand(h[0], h[1] + 6);
  };
  const S = [[-shW, sy + 14], [shW, sy + 14]];
  const lowY = hipY + 40;
  let P;
  switch (o.arms || 'down') {
    case 'wave': P = [[S[0], [-shW - 8, sy + 150], [-shW - 4, lowY + 20]], [S[1], [shW + 90, sy - 20], [shW + 70, sy - 170]]]; break;
    case 'hold': P = [[S[0], [-shW + 6, sy + 150], [-30, sy + 200]], [S[1], [shW - 6, sy + 150], [30, sy + 200]]]; break;
    case 'paint': P = [[S[0], [-shW - 8, sy + 150], [-shW - 2, lowY + 10]], [S[1], [shW + 110, sy + 60], [shW + 200, sy + 30]]]; break;
    case 'point': P = [[S[0], [-shW - 8, sy + 150], [-shW - 4, lowY + 20]], [S[1], [shW + 120, sy + 10], [shW + 240, sy - 10]]]; break;
    case 'raise': P = [[S[0], [-shW - 60, sy - 80], [-shW - 40, sy - 220]], [S[1], [shW + 60, sy - 80], [shW + 40, sy - 220]]]; break;
    case 'out': P = [[S[0], [-shW + 40, sy + 20], [-shW + 120, sy + 30]], [S[1], [shW + 120, sy + 20], [shW + 240, sy + 30]]]; break;
    case 'cover': P = [[S[0], [-shW + 10, sy + 70], [-26, hc + 20]], [S[1], [shW - 10, sy + 70], [26, hc + 20]]]; break;
    case 'cross': P = [[S[0], [-shW + 30, sy + 110], [30, sy + 120]], [S[1], [shW - 30, sy + 110], [-30, sy + 126]]]; break;
    case 'sit': P = [[S[0], [-shW - 4, sy + 140], [-shW + 30, hipY + 20]], [S[1], [shW + 4, sy + 140], [shW - 30, hipY + 20]]]; break;
    default: {
      const k = ph !== null ? sw * (side ? 1 : .4) : 0;
      P = [[S[0], [-shW - 6 + k * 40, sy + 150], [-shW - 2 + k * 90, lowY + 20]], [S[1], [shW + 6 - k * 40, sy + 150], [shW + 2 - k * 90, lowY + 20]]];
    }
  }
  if (side) { P = P.map(p => p.map(([x, y]) => [x * .25, y])); }
  const armsSvg = (back ? [0, 1] : [0, 1]).map(i => armPath(i ? 1 : -1, P[i])).join('');
  // objets tenus
  let held = '';
  if (o.arms === 'hold' && o.item === 'paper') held = `<rect x="-60" y="${sy + 120}" width="120" height="150" fill="#efe4c4"/>${[0, 1, 2, 3].map(i => `<path d="M-44,${sy + 150 + i * 26} q22,-8 44,0 q22,8 44,0" stroke="#7a6a50" stroke-width="3" fill="none"/>`).join('')}`;
  if (o.arms === 'paint') held = `<rect x="${shW + 196}" y="${sy + 18}" width="70" height="12" rx="4" fill="#8a5a34" transform="rotate(-20,${shW + 200},${sy + 24})"/><rect x="${shW + 250}" y="${sy - 6}" width="26" height="30" fill="#f4f4f0" transform="rotate(-20,${shW + 200},${sy + 24})"/>`;
  if (o.arms === 'hold' && o.item === 'lantern') held = `<line x1="0" y1="${sy + 200}" x2="0" y2="${sy + 260}" stroke="#222" stroke-width="4"/><rect x="-26" y="${sy + 256}" width="52" height="70" rx="10" fill="#f2c46a" filter="url(#glowS)"/><circle cx="0" cy="${sy + 290}" r="140" fill="url(#lampGlow)" opacity=".8"/>`;
  if (o.item === 'bucket') held += `<g transform="translate(${-shW - 2},${lowY + 40})"><path d="M-26,0 L26,0 L20,56 L-20,56Z" fill="#b8bcc4"/><path d="M-26,0 Q0,-40 26,0" stroke="#555" stroke-width="3" fill="none"/></g>`;
  // ---- tête
  const e = o.expr || 'neutral', look = o.look || 0;
  let face = '';
  const eye = (cx, cy, sc = 1) => {
    if (e === 'sleep') return `<path d="M${cx - 10 * sc},${cy} q${10 * sc},${7 * sc} ${20 * sc},0" stroke="#1a1410" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    const big = e === 'scared' ? 1.25 : e === 'surprised' ? 1.1 : 1;
    return `<ellipse cx="${cx}" cy="${cy}" rx="${11 * sc * big}" ry="${14 * sc * big}" fill="#fbfaf6"/><ellipse cx="${cx + look * 4 * sc}" cy="${cy + 1}" rx="${(e === 'scared' ? 4.2 : 6) * sc}" ry="${(e === 'scared' ? 4.6 : 7.5) * sc}" fill="#111"/>
      ${o.eyeCol ? `<circle cx="${cx + look * 4 * sc}" cy="${cy + 1}" r="${6.5 * sc}" fill="${o.eyeCol}"/><circle cx="${cx + look * 4 * sc}" cy="${cy + 1}" r="${3 * sc}" fill="#111"/>` : ''}
      <circle cx="${cx + look * 4 * sc + 2}" cy="${cy - 3}" r="${1.8 * sc}" fill="#fff"/>`;
  };
  const mouth = (cx, cy) => {
    if (e === 'surprised' || e === 'scared') return `<ellipse cx="${cx}" cy="${cy}" rx="${e === 'scared' ? 8 : 6}" ry="${e === 'scared' ? 10 : 7}" fill="#3a1a16"/>`;
    if (e === 'sad') return `<path d="M${cx - 9},${cy + 3} Q${cx},${cy - 4} ${cx + 9},${cy + 3}" stroke="#3a1a16" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    if (e === 'smile') return `<path d="M${cx - 12},${cy - 2} Q${cx},${cy + 9} ${cx + 12},${cy - 2}" stroke="#3a1a16" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    if (e === 'angry') return `<path d="M${cx - 10},${cy} h20" stroke="#3a1a16" stroke-width="3.4" stroke-linecap="round"/>`;
    return `<path d="M${cx - 7},${cy} Q${cx},${cy + 3} ${cx + 7},${cy}" stroke="#3a1a16" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  };
  const brows = (cx1, cx2, cy) => e === 'angry' ? `<path d="M${cx1 - 14},${cy - 6} L${cx1 + 10},${cy + 2} M${cx2 + 14},${cy - 6} L${cx2 - 10},${cy + 2}" stroke="${shade(hairCol, -.1)}" stroke-width="5" stroke-linecap="round"/>` :
    (e === 'scared' || e === 'sad') ? `<path d="M${cx1 - 12},${cy + 2} L${cx1 + 10},${cy - 6} M${cx2 + 12},${cy + 2} L${cx2 - 10},${cy - 6}" stroke="${shade(hairCol, -.1)}" stroke-width="4.5" stroke-linecap="round"/>` : '';
  if (!back) {
    const blush = o.blush !== false;
    if (side) {
      face = `${eye(R * .45, hc - 4, .85)}<path d="M${R - 2},${hc + 2} L${R + 16},${hc + 16} L${R - 4},${hc + 20}Z" fill="${skin}"/>${mouth(R * .62, hc + 36)}${blush ? `<circle cx="${R * .4}" cy="${hc + 22}" r="11" fill="#e87a7a" opacity=".35"/>` : ''}`;
    } else if (q) {
      face = `${eye(R * .05, hc - 2, .95)}${eye(R * .58, hc - 2, .85)}${brows(R * .05, R * .58, hc - 26)}<path d="M${R * .38},${hc + 6} Q${R * .52},${hc + 22} ${R * .34},${hc + 24}" stroke="${skinD}" stroke-width="3" fill="none"/>${mouth(R * .3, hc + 42)}
        ${blush ? `<circle cx="${-R * .2}" cy="${hc + 24}" r="12" fill="#e87a7a" opacity=".35"/><circle cx="${R * .72}" cy="${hc + 24}" r="9" fill="#e87a7a" opacity=".3"/>` : ''}`;
    } else {
      face = `${eye(-R * .33, hc - 2)}${eye(R * .33, hc - 2)}${brows(-R * .33, R * .33, hc - 26)}<path d="M-2,${hc + 10} Q2,${hc + 20} 4,${hc + 18}" stroke="${skinD}" stroke-width="3" fill="none"/>${mouth(0, hc + 40)}
        ${blush ? `<circle cx="${-R * .58}" cy="${hc + 22}" r="12" fill="#e87a7a" opacity=".35"/><circle cx="${R * .58}" cy="${hc + 22}" r="12" fill="#e87a7a" opacity=".35"/>` : ''}`;
    }
    if (o.mustache) face += `<path d="M${q ? R * .3 - 34 : -36},${hc + 30} Q${q ? R * .3 : 0},${hc + 14} ${q ? R * .3 + 34 : 36},${hc + 30} Q${q ? R * .3 + 20 : 20},${hc + 22} ${q ? R * .3 : 0},${hc + 26} Q${q ? R * .3 - 20 : -20},${hc + 22} ${q ? R * .3 - 34 : -36},${hc + 30}Z" fill="${o.mustacheCol || '#1a1210'}"/>`;
    if (o.beard === 'long') face += `<path d="M${q ? R * .3 - 40 : -44},${hc + 34} Q${q ? R * .3 : 0},${hc + 220} ${q ? R * .3 + 40 : 44},${hc + 34} Q${q ? R * .3 : 0},${hc + 60} ${q ? R * .3 - 40 : -44},${hc + 34}Z" fill="${o.beardCol || '#f0f0ee'}"/>`;
    if (o.wrinkles) face += `<path d="M${-R * .55},${hc - 40} q${R * .3},-8 ${R * .6},0 M${-R * .4},${hc - 30} q${R * .25},-6 ${R * .5},0" stroke="${skinD}" stroke-width="2.5" fill="none"/>`;
    if (o.glasses) face += `<circle cx="${-R * .33}" cy="${hc - 2}" r="20" fill="none" stroke="#222" stroke-width="4"/><circle cx="${R * .33}" cy="${hc - 2}" r="20" fill="none" stroke="#222" stroke-width="4"/><path d="M-8,${hc - 4} h16" stroke="#222" stroke-width="4"/>`;
  }
  const ear = side ? `<ellipse cx="${-R * .1}" cy="${hc + 6}" rx="12" ry="17" fill="${skinD}"/>` : back ? `<circle cx="${-R + 2}" cy="${hc + 6}" r="15" fill="${skinD}"/><circle cx="${R - 2}" cy="${hc + 6}" r="15" fill="${skinD}"/>`
    : q ? `<circle cx="${-R + 6}" cy="${hc + 6}" r="15" fill="${skinD}"/>` : `<circle cx="${-R + 2}" cy="${hc + 6}" r="15" fill="${skinD}"/><circle cx="${R - 2}" cy="${hc + 6}" r="15" fill="${skinD}"/>`;
  const head = `${ear}<circle cx="0" cy="${hc}" r="${R}" fill="${skin}"/><circle cx="0" cy="${hc}" r="${R}" fill="url(#lvHeadShade)"/>${face}${lvHair(o.hair || 'short', hairCol, R, hc, view)}`;
  const neck = `<rect x="-14" y="${hc + R - 14}" width="28" height="${sy - (hc + R) + 26}" fill="${skinD}"/>`;
  const shadow = `<ellipse cx="0" cy="0" rx="${shW + 60}" ry="16" fill="#000" opacity=".45" filter="url(#b8)"/>`;
  const up = (x) => sitDy ? `<g transform="translate(0,${sitDy})">${x}</g>` : x;
  const body = back ? `${legs}${up(armsSvg + torso + scarf + neck + head)}` : `${legs}${up(neck + torso + scarf + armsSvg + held + head)}`;
  const rim = o.rim ? `filter="url(#rim_${o.rim}_${(o.light || 'L') === 'L' !== !!o.flip ? 'L' : 'R'})"` : '';
  const dark = o.dark ? `<g opacity="${o.dark}" filter="url(#toBlack)">${body}</g>` : '';
  return `<g transform="translate(${o.x || 0},${(o.y || 0) - bob * (o.s || 1)}) scale(${(o.s || 1) * (o.flip ? -1 : 1)},${o.s || 1}) rotate(${o.rot || 0})" ${o.dof ? `filter="url(#${o.dof === 'S' ? 'lvDofS' : 'lvDof'})"` : ''}>
    ${o.noShadow ? '' : shadow}<g ${rim}>${body}${dark}</g></g>`;
}
function lvHair(style, c, R, hc, view) {
  const back = view === 'back', side = view === 'side', q = view === '3q';
  const dx = side ? -R * .25 : q ? -R * .12 : 0;
  switch (style) {
    case 'bowl': // coupe au bol noire + mèches rebelles (ado japonais)
      if (back) return `<path d="M${-R - 4},${hc + 20} C${-R - 8},${hc - R - 30} ${R + 8},${hc - R - 30} ${R + 4},${hc + 20} Q0,${hc + 40} ${-R - 4},${hc + 20}Z" fill="${c}"/>`;
      return `<path d="M${-R - 6 + dx},${hc + 14} C${-R - 10 + dx},${hc - R - 34} ${R + 10 + dx},${hc - R - 34} ${R + 6 + dx * .3},${hc + 4} L${R - 6 + dx * .3},${hc - 22} ${R * .5 + dx},${hc - 30} ${R * .2 + dx},${hc - 22} ${-R * .15 + dx},${hc - 32} ${-R * .5 + dx},${hc - 22} ${-R * .8 + dx},${hc - 28} ${-R - 2 + dx},${hc - 8}Z" fill="${c}"/>
        <path d="M${-6 + dx},${hc - R - 14} q-8,-26 -2,-40 q4,18 14,32 M${10 + dx},${hc - R - 12} q10,-22 26,-28 q-12,18 -12,32" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    case 'messy': // cheveux bruns en bataille (garçon mexicain)
      return `<path d="M${-R - 4 + dx},${hc + 6} C${-R - 14 + dx},${hc - R - 20} ${R + 14 + dx},${hc - R - 26} ${R + 4 + dx * .3},${hc - 6} L${R * .7 + dx},${hc - 26} L${R * .8 + dx},${hc - 4} L${R * .4 + dx},${hc - 30} L${R * .2 + dx},${hc - 14} L${-R * .1 + dx},${hc - 34} L${-R * .4 + dx},${hc - 16} L${-R * .7 + dx},${hc - 30} L${-R * .8 + dx},${hc - 6}Z" fill="${c}"/>
        ${[-40, -10, 20, 45].map((x, i) => `<path d="M${x + dx},${hc - R - 4} l${i % 2 ? 10 : -10},-26 l8,20" fill="${c}"/>`).join('')}`;
    case 'long': // cheveux noirs longs + frange droite (lycéenne)
      if (back) return `<path d="M${-R - 8},${hc + 200} L${-R - 8},${hc - 10} C${-R - 8},${hc - R - 26} ${R + 8},${hc - R - 26} ${R + 8},${hc - 10} L${R + 8},${hc + 200}Z" fill="${c}"/>`;
      return `<path d="M${-R - 10 + dx},${hc + 200} L${-R - 8 + dx},${hc - 10} C${-R - 8 + dx},${hc - R - 28} ${R + 8 + dx},${hc - R - 28} ${R + 8 + dx},${hc - 10} L${R + 10 + dx},${hc + 200} L${R - 18 + dx},${hc + 200} L${R - 14 + dx},${hc - 16} L${-R + 14 + dx},${hc - 16} L${-R + 18 + dx},${hc + 200}Z" fill="${c}"/>`;
    case 'bun': // chignon gris (grand-mère)
      return `<circle cx="${dx - (side ? 40 : 0)}" cy="${hc - R - (side ? 0 : 16)}" r="28" fill="${c}"/><path d="M${-R - 2 + dx},${hc} C${-R - 6 + dx},${hc - R - 24} ${R + 6 + dx},${hc - R - 24} ${R + 2 + dx * .3},${hc - 8} C${R * .5},${hc - 40} ${-R * .4},${hc - 46} ${-R - 2 + dx},${hc}Z" fill="${c}"/>
        <path d="M${-R * .6 + dx},${hc - R * .7} q${R * .5},-14 ${R},-4" stroke="${shade(c, -.2)}" stroke-width="3" fill="none"/>`;
    case 'slick': // cheveux plaqués (adulte)
      return `<path d="M${-R - 2 + dx},${hc + 4} C${-R - 8 + dx},${hc - R - 24} ${R + 8 + dx},${hc - R - 24} ${R + 2 + dx * .3},${hc - 4} C${R * .7},${hc - R * .55} ${-R * .6},${hc - R * .7} ${-R - 2 + dx},${hc + 4}Z" fill="${c}"/>`;
    case 'bald': return '';
    case 'cap': return `<path d="M${-R - 4},${hc - 14} C${-R - 6},${hc - R - 30} ${R + 6},${hc - R - 30} ${R + 4},${hc - 14}Z" fill="${c}"/><path d="M${R * .2},${hc - 18} Q${R + 60},${hc - 22} ${R + 70},${hc - 4} L${R * .2},${hc - 4}Z" fill="${shade(c, -.2)}"/>`;
    default: return `<path d="M${-R - 2 + dx},${hc + 2} C${-R - 8 + dx},${hc - R - 24} ${R + 8 + dx},${hc - R - 24} ${R + 2 + dx * .3},${hc - 4} C${R * .6},${hc - R * .5} ${-R * .5},${hc - R * .6} ${-R - 2 + dx},${hc + 2}Z" fill="${c}"/>`;
  }
}
// ---- Ambiance cinéma ----
function lightShaft(x, y, w, h, angle = 0, op = 1) {
  return `<g transform="translate(${x},${y}) rotate(${angle})" opacity="${op}"><path d="M${-w * .2},0 L${w * .2},0 L${w / 2},${h} L${-w / 2},${h}Z" fill="url(#lvShaft)" filter="url(#b20)"/></g>`;
}
function dust(t, n = 40, seed = 3, area = [0, 0, 1080, 1920]) {
  const r = rng(seed); let g = '';
  for (let i = 0; i < n; i++) {
    const x = area[0] + ((r() * area[2] + t * (8 + r() * 14)) % area[2]), y = area[1] + ((r() * area[3] + Math.sin(t * .6 + i) * 30) % area[3]);
    g += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.5 + r() * 3).toFixed(1)}" fill="#ffe2b0" opacity="${(.15 + r() * .45 * Math.abs(Math.sin(t + i))).toFixed(2)}"/>`;
  }
  return g;
}
// Étalonnage « lenvers » : vignette forte + teinte (warm / cool / red / night) — à mettre en post
function lvGrade(kind = 'night', op = 1) {
  const c = { warm: '#3a1a08', cool: '#08122a', red: '#2a0606', night: '#050a1a', day: '#1a1408' }[kind];
  return `<rect width="1080" height="1920" fill="${c}" opacity="${.18 * op}" style="mix-blend-mode:multiply"/><rect width="1080" height="1920" fill="url(#vig)" opacity="${.9 * op}"/>`;
}
