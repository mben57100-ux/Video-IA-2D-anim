function buildStory(tl) {
  setTimeline(tl);
  const shots = [], S = (t0, t1, draw, cam, ex = {}) => shots.push(Object.assign({ t0, t1, draw, cam }, ex));
  const inn = (t) => `${rect('#1a0a0a')}<rect x="-200" y="300" width="1480" height="1100" fill="#3a1410"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${-100 + i * 230}" y="300" width="40" height="1100" fill="#8a1a14"/>`).join('')}<rect x="-200" y="1400" width="1480" height="800" fill="#2a1a12"/>${chineseLantern(200, 420, 1, t)}${chineseLantern(880, 380, .9, t)}`;
  S(0, 3, (t) => `${inn(t)}${jiangshi({ x: 540, y: 900, s: 1.6, paper: 1 }, t)}`, { s: [1.05, 1.12] });
  S(3, 6, (t, lt) => `${inn(t)}${[0, 1, 2, 3, 4, 5].map(i => jiangshi({ x: 120 + i * 170, y: 900, s: .55, robe: ['#25305a', '#5a2a3a', '#2a4a3a', '#3a2a5a', '#5a2a3a', '#25305a'][i], arms: 'out', eyes: lt > 1.5 ? 'white' : 'closed', paper: lt > 1.5 ? 0 : 1 }, t)).join('')}`, { s: [1, 1.06] });
  S(6, 9, (t, lt) => `${inn(t)}${jiangshi({ x: 540, y: 820, s: 1.9, eyes: 'white', fangs: true, arms: 'out', hop: Math.abs(Math.sin(lt * 3)) }, t)}`, { s: [1, 1.1] });
  S(9, 12, (t, lt) => `${inn(t)}${breathStream(t, 300, 1000, 900, 700, prog(lt, 0, 1.5))}${boy({ x: 260, y: 980, s: 1, bust: true, shirt: '#1a1c24', scarf: '#2bb3a0', expr: 'worried' })}`, { s: [1, 1.05] });
  shots.forEach((s, i) => { if (i < shots.length - 1) s.t1 = shots[i + 1].t0; });
  return { defs: PERSO_DEFS + PERSO_POSTER_DEFS + ROUE_DEFS + ROUE2_DEFS + REAL_DEFS, shots, shakes: [], flashes: [], chunks: buildChunks(tl.words), cta: null };
}
