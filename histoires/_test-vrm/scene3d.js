import * as THREE from 'three';
import * as K from '/engine3d/kit.js';
import { vrmChar } from '/engine3d/vrmcast.js';

export async function build({ canvas }) {
  const W = K.makeWorld({ canvas, exposure: 1.0, fogDensity: .02 });
  K.oued(W, { riverX: -5.6, rockX: 4, rockZ: -3 });
  const key = new THREE.DirectionalLight('#ffe2c0', 1.5); key.position.set(3, 4, 6); W.scene.add(key);
  const Y = await vrmChar(W, 'yanis'), A = await vrmChar(W, 'aicha'), M = await vrmChar(W, 'aichaMonstre');
  const q = new URLSearchParams(location.search);
  return {
    duration: 4,
    render(t) {
      const mode = Math.floor(t);
      Y.place(-.75, 1, .15); A.place(0, 1, 0); M.place(.75, 1, -.15);
      const poses = [['bored', 'beckon', 'claw'], ['phone', 'hairflip', 'lunge'], ['guard', 'idle', 'hit'], ['point', 'walk', 'claw']][mode];
      if (mode === 2) { Y.place(-.55, 1.3, .5); A.place(.05, .9, 0); M.place(.7, 1.3, -.5); }
      Y.pose(t, poses[0], { p: .5 }); A.pose(t, poses[1], { p: .5 }); M.pose(t, poses[2], { p: .5 }); if (mode === 2) { Y.pose(t, 'crossed'); M.pose(t, 'claw'); A.pose(t, 'hairflip'); }
      Y.face({ relaxed: .6, blink: .45 }); A.face({ happy: .5, blink: 0 }); M.face({ angry: 1, aa: .8, blink: 0 });
      Y.update(t); A.update(t); M.update(t);
      const close = q.get('close');
      W.camera.fov = 30; W.camera.updateProjectionMatrix();
      if (mode === 3) { W.camera.position.set(-.75, 1.45, 2.0); W.camera.lookAt(-.75, 1.35, 1); }
      else if (mode === 2) { W.camera.position.set(0, 1.0, 4.9); W.camera.lookAt(0, .95, 1); }
      else { W.camera.position.set(0, 1.2, 6.4); W.camera.lookAt(0, .85, 1); }
      if (mode === 1) { W.camera.position.set(.75, 1.5, 2.1); W.camera.lookAt(.75, 1.38, 1); }
      W.render(t);
    },
  };
}
