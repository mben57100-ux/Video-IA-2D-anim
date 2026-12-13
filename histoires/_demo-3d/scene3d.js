// Démo « NE COURS PAS »-like en 3D low-poly
import * as K from '/engine3d/kit.js';
export async function build({ canvas }) {
  K.seed(7);
  const W = K.makeWorld({ canvas, exposure: 1.35, hemi: 1.4 });
  K.street(W, { length: 120 });
  K.buildings(W, -1, 20, -100); K.buildings(W, 1, 20, -100, { colors: ['#6a5a50', '#7a6a5a', '#5a5660', '#8a7060'] });
  const lamps = [[-3.9, 6], [-3.9, -10], [-3.9, -26], [3.9, -2], [3.9, -18], [3.9, -34]].map(([x, z]) => K.streetLamp(W, x, z, { shadow: z === 6 }));
  const hotel = K.hotelFront(W, 1, -14, { label: 'HÔTEL', neon: '#3a8cff' });
  const shop = K.shopFront(W, -1, -6, { label: 'ÉPICERIE DE NUIT' });
  K.wallLamp(W, 7.3, 3, -10, { dx: -.5 });
  K.busStop(W, -6.2, 9, { rot: Math.PI / 2 });
  const amb = K.van(W, { type: 'ambulance', flashers: true }); amb.group.position.set(1.8, 0, -40);
  const parked = K.car(W, { color: '#2a3a6a' }); parked.group.position.set(-2.4, 0, -20);
  K.rain(W, { count: 3500 });
  const boy = K.person(W, { hat: 'beanie', hatCol: '#c4222e', top: '#1d2546', pants: '#1a2140', eyes: 'dots', onSidewalk: true });
  const stranger = K.person(W, { hood: '#0e1626', smile: true, top: '#0e1626', pants: '#0a0e18', shoes: '#111', scale: 1.15, onSidewalk: true });
  const vendor = K.person(W, { hair: 'grey', glasses: true, mustache: true, top: '#d8901a', apron: '#2e7a3a', pants: '#5a4a3a', shoes: '#3a2a1a', onSidewalk: true });
  vendor.place(-6.4, -6.5, Math.PI / 2);
  const shots = [
    { t0: 0, t1: 3, keys: [{ t: 0, pos: [3, 7, 14], look: [0, 1, -10] }, { t: 3, pos: [2.5, 5.5, 10], look: [0, 1, -12] }] },
    { t0: 3, t1: 6, keys: [{ t: 3, pos: [-4.4, 1.7, 1.2], look: [-5.4, 1.3, -4.7] }, { t: 6, pos: [-4.5, 1.6, 2.2], look: [-5.4, 1.3, -1.4] }] },
    { t0: 6, t1: 9, keys: [{ t: 6, pos: [-2.8, 1.5, 4.5], look: [1, 1.2, -20] }, { t: 9, pos: [-3, 1.5, 3.5], look: [1, 1.4, -14] }] },
    { t0: 9, t1: 12, keys: [{ t: 9, pos: [3, 2.1, -9], look: [7, 1.4, -14.5] }, { t: 12, pos: [4.2, 1.9, -11], look: [7.3, 1.4, -14.5] }] },
  ];
  return {
    duration: 12,
    render(t) {
      const sh = shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];
      lamps.forEach((L, i) => i === 1 && L.flicker(t, 1.2));
      amb.setFlashers(t, true); amb.setLights(true);
      const az = -40 + Math.min(t, 9) * 3.6; amb.group.position.z = az; amb.roll(az);
      // garçon : marche vers la caméra sur le trottoir gauche, puis frappe à la vitre de l'hôtel
      if (t < 9) { boy.place(-5.4, -8 + t * 1.1, 0); boy.pose(t, t > 6 ? 'run' : 'walk'); }
      else { boy.place(6.6, -14, Math.PI / 2); boy.pose(t, 'knock'); }
      stranger.place(4.6, -24 + Math.min(t, 9) * .4, 0); stranger.pose(t, 'walk');
      vendor.pose(t, 'phone');
      shop.setShutter(.55); hotel.setLobby(.35 + .3 * (Math.floor(t * 3) % 5 === 0 ? 0 : 1));
      K.camPath(W.camera, sh.keys, t, t > 6 && t < 9 ? .02 : 0);
      W.render(t);
    },
    hud(t) {
      let g = '';
      if (t < 3) g += hudPoll(t, { part: 4, items: [{ k: 'B', label: 'JE COURS', pct: 88 }, { k: 'A', label: 'JE TAPE SUR LA VITRE', pct: 12 }] }) + (t > 1.4 ? hudTitle(t - 1.4, { part: 5, y: 900 }) : '');
      else {
        const bpm = 150 + Math.min(t - 3, 9) * 3;
        g += hudClock('00:04') + hudBpm(t, bpm) + hudStress(t, Math.min(1, (t - 3) / 6), bpm);
        if (t > 3.5 && t < 6) g += hudCall(t, (Math.floor(t * 2) % 2) ? .8 : 0);
        if (t >= 6 && t < 9) g += hudDistance(t - 6, 'IL EST À', `${Math.max(10, 20 - Math.floor((t - 6) * 4))} m`);
        if (t >= 9 && t < 10.6) g += hudRule(t - 9, 7, 'Fais demi-tour');
        if (t >= 10.6) g += hudVote(t, t - 10.6, { question: 'TU FAIS QUOI ?', A: 'Je tape', B: 'Je cours', hints: ['Quelqu\'un était là.', 'Les vrais ?'] });
      }
      const caps = [[3.2, 'UN INCONNU'], [4.2, 'TE SUIT'], [6.2, 'VERS LES'], [7, 'GYROPHARES'], [9.1, 'TU SONNES']];
      const c = caps.filter(([a]) => t >= a && t < 10.6).pop();
      if (c) g += `<g transform="translate(540,1420)" filter="url(#subsh)"><text text-anchor="middle" font-family="MS" font-weight="900" font-size="76" fill="${c[1] === 'GYROPHARES' ? '#ff3b30' : '#fff'}" stroke="#000" stroke-width="12" paint-order="stroke">${c[1]}</text></g>`;
      return g;
    },
  };
}
