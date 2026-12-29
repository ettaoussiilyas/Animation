/**
 * Three.js Kit — Model Loaders, X-Ray Shells & Clipping Cutaways
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

let _sharedLoader = null;
function getLoader() {
  if (_sharedLoader) return _sharedLoader;
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('/node_modules/three/examples/jsm/libs/draco/');
  loader.setDRACOLoader(draco);
  _sharedLoader = loader;
  return loader;
}

/**
 * Load a .glb/.gltf asset, normalize scale by targetHeight or targetWidth,
 * and seat bottom-center cleanly at groundY (if specified).
 */
export async function loadModel(url, {
  targetHeight = null,
  targetWidth = null,
  center = true,
  groundY = null,
  castShadow = true,
  receiveShadow = true,
} = {}) {
  const gltf = await getLoader().loadAsync(url);
  const root = gltf.scene || gltf.scenes?.[0];
  if (!root) throw new Error(`Empty glTF scene: ${url}`);

  const wrap = new THREE.Group();
  wrap.add(root);

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = castShadow;
      obj.receiveShadow = receiveShadow;
    }
  });

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);

  let scale = 1;
  if (Number.isFinite(targetHeight) && size.y > 1e-6) {
    scale = targetHeight / size.y;
  } else if (Number.isFinite(targetWidth) && size.x > 1e-6) {
    scale = targetWidth / size.x;
  }
  root.scale.multiplyScalar(scale);
  root.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(root);
  const c = new THREE.Vector3();
  scaledBox.getCenter(c);
  if (center) {
    root.position.x -= c.x;
    root.position.z -= c.z;
    if (groundY === null) root.position.y -= c.y;
  }
  if (groundY !== null) {
    root.position.y += groundY - scaledBox.min.y;
  }
  wrap.updateMatrixWorld(true);

  return { group: wrap, model: root, animations: gltf.animations || [], size: scaledBox.getSize(new THREE.Vector3()) };
}

/**
 * Turn an outer skin, body, or casing into a clean translucent X-Ray shell
 * so internal mechanisms, bones, or fluid lines read through it.
 */
export function setXRayShell(object3D, {
  opacity = 0.28,
  color = 0x9bd6ff,
  roughness = 0.15,
  doubleSided = false,
} = {}) {
  object3D.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = false;
    obj.receiveShadow = false;
    obj.renderOrder = 4;
    obj.material = new THREE.MeshPhysicalMaterial({
      color,
      roughness,
      metalness: 0.05,
      transparent: true,
      opacity,
      depthWrite: false,
      side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    });
  });
  return object3D;
}

/**
 * Attach a crisp local clipping plane to slice open any mesh/model cleanly.
 */
export function applyClipCutaway(renderer, object3D, normal = [0, 0, -1], constant = 0) {
  renderer.localClippingEnabled = true;
  const plane = new THREE.Plane(new THREE.Vector3(...normal).normalize(), constant);
  object3D.traverse((obj) => {
    if (!obj.isMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!m) return;
      m.clippingPlanes = [...(m.clippingPlanes || []), plane];
      m.clipShadows = true;
      m.side = THREE.DoubleSide;
    });
  });
  return plane;
}
