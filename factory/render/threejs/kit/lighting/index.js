/**
 * Three.js Kit — Lighting Presets
 * Studio lighting matching the reference video look.
 */
import * as THREE from 'three';


export function createStudioLighting(scene) {
  // Warm Hemisphere (ambient fill)
  const hemi = new THREE.HemisphereLight(0xfff1dc, 0x4a3d31, 0.55);
  scene.add(hemi);

  // Key Light (main directional — warm studio)
  const key = new THREE.DirectionalLight(0xfff4e2, 1.35);
  key.position.set(4.0, 7.0, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 22;
  key.shadow.camera.left = -4.5;
  key.shadow.camera.right = 4.5;
  key.shadow.camera.top = 4.5;
  key.shadow.camera.bottom = -4.5;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  // Rim Light (edge definition — warm)
  const rim = new THREE.DirectionalLight(0xffe4b5, 0.65);
  rim.position.set(-4.5, 3.5, -4.0);
  scene.add(rim);

  // Optional: Fill Light (softer shadows)
  const fill = new THREE.DirectionalLight(0xfff8f0, 0.35);
  fill.position.set(-2.0, 4.0, -3.0);
  scene.add(fill);

  return { hemi, key, rim, fill };
}


export function createDramaticLighting(scene) {
  // For 2D painterly / dramatic scenes
  const hemi = new THREE.HemisphereLight(0xfff5e6, 0x3d2b1f, 0.4);
  scene.add(hemi);

  const key = new THREE.SpotLight(0xffebcc, 2.0);
  key.position.set(3, 8, 3);
  key.angle = Math.PI / 4;
  key.penumbra = 0.5;
  key.decay = 1.5;
  key.distance = 25;
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xffd9aa, 0.5);
  rim.position.set(-4, 3, -4);
  scene.add(rim);

  return { hemi, key, rim };
}


export function createOutdoorLighting(scene) {
  // For chassis reveal / outdoor feel
  const hemi = new THREE.HemisphereLight(0x87ceeb, 0x4a3d31, 0.6);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff8e7, 2.5);
  sun.position.set(10, 20, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 50;
  sun.shadow.camera.left = -15;
  sun.shadow.camera.right = 15;
  sun.shadow.camera.top = 15;
  sun.shadow.camera.bottom = -15;
  sun.shadow.bias = -0.0003;
  scene.add(sun);

  return { hemi, sun };
}


export function setupSceneEnvironment(scene, fogColor = 0x7d6d5d, fogNear = 7.5, fogFar = 22) {
  scene.background = new THREE.Color(0x8a7968);
  scene.fog = new THREE.Fog(fogColor, fogNear, fogFar);
}

/**
 * High-contrast sunlit outdoor lighting with deep shadow separation (avoids flat washed-out ambient).
 */
export function createCinematicOutdoorLighting(scene) {
  const hemi = new THREE.HemisphereLight(0xa5d8ff, 0x0b293b, 0.34);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff3d6, 2.35);
  sun.position.set(5.5, 8.5, 4.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 26;
  const d = 5.5;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0xffe0a3, 0.72);
  rim.position.set(-5.0, 4.0, -5.5);
  scene.add(rim);

  return { hemi, sun, rim };
}