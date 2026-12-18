import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import * as K from '/engine3d/kit.js';

export async function build({ canvas }) {
  const W = K.makeWorld({ canvas, exposure: 1.0, fogDensity: .02 });
  K.oued(W, { riverX: -5.6, rockX: 1.3, rockZ: 0 });
  const key = new THREE.DirectionalLight('#ffe2c0', 1.6); key.position.set(3, 4, 5); W.scene.add(key);
  const loader = new GLTFLoader(); loader.register(p => new VRMLoaderPlugin(p));
  const g = await loader.loadAsync('/assets3d/vrm/sample.vrm');
  const vrm = g.userData.vrm; VRMUtils.rotateVRM0(vrm);
  W.scene.add(vrm.scene); vrm.scene.position.set(0, 0, 1);
  const h = n => vrm.humanoid.getNormalizedBoneNode(n);
  return {
    duration: 4,
    render(t) {
      vrm.scene.rotation.y = .3;
      h('leftUpperArm').rotation.z = -1.2; h('rightUpperArm').rotation.z = 1.2;
      h('rightLowerArm').rotation.y = 1.2 * Math.sin(t * 2) ** 2;
      h('head').rotation.y = .3 * Math.sin(t); h('spine').rotation.x = .05;
      vrm.expressionManager.setValue('happy', .6); vrm.expressionManager.setValue('blink', 0);
      vrm.update(1 / 30);
      W.camera.position.set(.4, 1.4, 3.2); W.camera.fov = 30; W.camera.updateProjectionMatrix(); W.camera.lookAt(0, 1.2, 1);
      W.render(t);
    },
  };
}
