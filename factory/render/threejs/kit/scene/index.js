import { createAssembly } from '../assembly.js';
import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { loadTextureSet, setupEnvironment } from '../materials/index.js';
import { createStudioLighting } from '../lighting/index.js';
import { createSafeCamera, createFocusMove, createCameraSequence } from '../camera/index.js';

export async function createScene({ build, exposure = 0.96, background = 0x101722,
  fov = 35, light = createStudioLighting, postprocessing = null,
  hdri = '/assets/hdri/studio_small_09_1k.hdr', envIntensity = 1.0, hdriBackground = false } = {}) {
  if (typeof build !== 'function') throw new TypeError('Provide build for this episode');
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(1080, 1920);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  scene.environmentIntensity = envIntensity;
  const camera = createSafeCamera(fov);
  const [env, maps] = await Promise.all([
    new HDRLoader().loadAsync(hdri), loadTextureSet()
  ]);
  setupEnvironment(renderer, scene, env);
  if (hdriBackground) scene.background = scene.environment;
  const parts = Object.create(null);
  const animate = await build({
    scene, camera, parts,
    focus: options => createFocusMove(camera, options),
    sequence: shots => createCameraSequence(camera, shots),
    maps, lights: light(scene), renderer,
  });
  if (typeof animate !== 'function') throw new TypeError('build must return a time function');
  const assemble = window.studioSteps ? createAssembly(window.studioSteps, parts) : null;
  document.body.appendChild(renderer.domElement);
  await renderer.compileAsync(scene, camera);

  let composer = null;
  if (postprocessing) {
    const [
      { EffectComposer },
      { RenderPass },
      { OutputPass },
    ] = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/OutputPass.js'),
    ]);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    if (postprocessing.ssao) {
      const { SSAOPass } = await import('three/addons/postprocessing/SSAOPass.js');
      const ssao = new SSAOPass(scene, camera, 1080, 1920);
      ssao.kernelRadius = postprocessing.ssao.radius ?? 8;
      ssao.minDistance = postprocessing.ssao.minDistance ?? 0.002;
      ssao.maxDistance = postprocessing.ssao.maxDistance ?? 0.12;
      composer.addPass(ssao);
    }
    if (postprocessing.bloom) {
      const { UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js');
      const b = postprocessing.bloom === true ? {} : postprocessing.bloom;
      composer.addPass(new UnrealBloomPass(
        new THREE.Vector2(540, 960),
        b.strength ?? 0.42,
        b.radius ?? 0.35,
        b.threshold ?? 0.88,
      ));
    }
    composer.addPass(new OutputPass());
  }

  const renderAtTime = async seconds => {
    if (assemble) window.studioVisible = assemble(seconds);
    await animate(seconds);
    if (composer) composer.render();
    else renderer.render(scene, camera);
  };
  await renderAtTime(0);
  window.renderAtTime = renderAtTime;
  return { scene, camera, renderer, composer, renderAtTime };
}
