// Démo : recréation du style @lenvers_ (comparaison avec les images de référence)
function buildStory(tl) {
  setTimeline(tl);
  const shots = [], S = (t0, t1, draw, cam, ex = {}) => shots.push(Object.assign({ t0, t1, draw, cam }, ex));
  // 1. Train de nuit : ado + lycéenne assis (Teke Teke)
  S(0, 3, (t) => `${rect('#121a34')}<rect x="-200" y="200" width="1480" height="700" fill="#1d2748"/><rect x="-200" y="320" width="1480" height="30" fill="#c99a5a" opacity=".6"/>
    ${[200, 600, 1000].map(x => `<circle cx="${x}" cy="160" r="70" fill="none" stroke="#a9b4c8" stroke-width="14"/>`).join('')}
    <rect x="-200" y="1050" width="1480" height="420" rx="20" fill="#2a3a7a"/><rect x="-200" y="1050" width="1480" height="40" fill="#3a4a8a"/>
    ${perso({ x: 330, y: 1700, s: 1.05, age: 'teen', outfit: 'sailor', hair: 'long', sit: true, arms: 'sit', expr: 'surprised', rim: 'cool', light: 'L', look: .6 })}
    ${perso({ x: 720, y: 1700, s: 1.05, age: 'teen', outfit: 'gakuran', hair: 'bowl', sit: true, arms: 'sit', expr: 'surprised', rim: 'warm', light: 'R', look: -.6 })}
    ${lvGrade('cool')}`, { s: [1, 1.05] }, { noVig: true });
  // 2. Ado debout qui tient le papier, monstre accroché derrière (Teke Teke)
  S(3, 6, (t) => `${rect('#0b0b0e')}<rect x="680" y="300" width="300" height="700" fill="#2a2420"/>${[0, 1, 2, 3].map(i => `<rect x="${700 + (i % 2) * 140}" y="${340 + Math.floor(i / 2) * 160}" width="110" height="120" fill="${['#c9a24a', '#5a7ab8', '#b8504a', '#4a9a6a'][i]}" opacity=".5" filter="url(#b8)"/>`).join('')}
    ${perso({ x: 540, y: 1800, s: 1.35, age: 'teen', outfit: 'gakuran', hair: 'bowl', arms: 'hold', item: 'paper', expr: 'surprised', rim: 'warm', light: 'R' })}
    <g transform="translate(330,1560)">${ghoulaFace({ s: .75, smile: .9 })}</g>${lvGrade('night')}`, { s: [1, 1.04] }, { noVig: true });
  // 3. Grand-mère qui peint la croix sur la porte jaune (Nahual)
  S(6, 9, (t, lt) => `${rect('#d9c8a8')}<rect x="380" y="200" width="760" height="1500" fill="#e2a64a"/>${[0, 1, 2, 3, 4].map(i => `<line x1="${470 + i * 150}" y1="200" x2="${470 + i * 150}" y2="1700" stroke="#b8822e" stroke-width="6"/>`).join('')}
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${430 + i * 120}" cy="${420 - (i % 2) * 20}" r="8" fill="#5a3a1a"/>`).join('')}<circle cx="850" cy="900" r="22" fill="#2a1a10"/>
    <rect x="740" y="${560}" width="34" height="${E.out(prog(lt, 0, 2)) * 420}" rx="12" fill="#f4f4f0"/><rect x="-200" y="1700" width="1480" height="400" fill="#b08aa0"/>
    ${perso({ x: 360, y: 1760, s: 1.1, age: 'elder', outfit: 'granny', hair: 'bun', view: '3q', arms: 'paint', item: 'bucket', expr: 'neutral', rim: 'warm', light: 'L', wrinkles: true, skin: '#d4a684' })}
    ${lvGrade('warm', .7)}`, { s: [1, 1.05] }, { noVig: true });
  // 4. Oncle qui salue (gros plan) + garçon flou au premier plan (Nahual)
  S(9, 12, (t) => `${rect('#9a6a3a')}<rect x="-200" y="-200" width="420" height="2400" fill="#2a4ab8"/><rect x="220" y="-200" width="1100" height="2400" fill="#b8823e"/>
    ${perso({ x: 600, y: 2500, s: 2.3, age: 'adult', outfit: 'shirt', hair: 'slick', mustache: true, eyeCol: '#6ab84a', arms: 'wave', expr: 'neutral', rim: 'white', light: 'L', skin: '#b07a50' })}
    ${perso({ x: 200, y: 2300, s: 1.5, age: 'child', outfit: 'tshirt', hair: 'messy', view: 'back', dof: true })}${lvGrade('warm', .6)}`, { s: [1, 1.03] }, { noVig: true });
  // 5. Garçon qui marche de profil dans la rue (Nahual)
  S(12, 15, (t) => `${rect('#e8907a')}<circle cx="640" cy="420" r="160" fill="#f7b88a"/><rect x="-200" y="560" width="1480" height="820" fill="#9a6a5a"/><rect x="560" y="780" width="200" height="420" fill="#3a5ab8"/>
    <rect x="-200" y="1380" width="1480" height="700" fill="#a87a8a"/>${perso({ x: 450, y: 1500, s: .75, age: 'child', outfit: 'tshirt', hair: 'messy', view: 'side', walk: t * 7, expr: 'neutral', rim: 'warm', light: 'L' })}${lvGrade('warm', .5)}`, { s: [1, 1.04] }, { noVig: true });
  // 6. Chambre de l'auberge : ado de 3/4 qui relâche son souffle (Jiangshi)
  S(15, 18, (t, lt) => `${rect('#2a1410')}<rect x="-200" y="200" width="1480" height="1150" fill="#3a1d14"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${-60 + i * 260}" y="200" width="36" height="1150" fill="#7a1a12"/>`).join('')}
    <rect x="60" y="420" width="300" height="300" fill="#6a7a7a" opacity=".6"/>${lightShaft(220, 420, 500, 1200, -18, .9)}
    <rect x="-200" y="1350" width="1480" height="800" fill="#2a1a12"/>${breathStream(t, 640, 840, 60, 700, prog(lt, .3, 2))}
    ${perso({ x: 700, y: 1900, s: 1.25, age: 'teen', outfit: 'gakuran', hair: 'bowl', view: '3q', flip: true, expr: 'neutral', rim: 'warm', light: 'L' })}
    <path d="M-200,1500 Q300,1380 800,1460 L1280,1460 L1280,2200 L-200,2200Z" fill="#b89a6a"/>${dust(t, 40)}${lvGrade('warm')}`, { s: [1, 1.04] }, { noVig: true });
  shots.forEach((s, i) => { if (i < shots.length - 1) s.t1 = shots[i + 1].t0; });
  return { defs: PERSO_DEFS + PERSO_POSTER_DEFS + ROUE_DEFS + ROUE2_DEFS + REAL_DEFS + LENVERS_DEFS, shots, shakes: [], flashes: [], chunks: buildChunks(tl.words), cta: null };
}
