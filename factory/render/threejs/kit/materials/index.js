/**
 * Three.js Kit — Calibrated PBR Materials
 * Extracted from de_automotor, generalized for any mechanical explainer.
 * All materials use ACESFilmicToneMapping, PCFSoftShadowMap.
 */
import * as THREE from 'three';

// --- Texture Creation (Procedural) ---

export function createConcreteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#7b6b59';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = Math.random() > 0.5
      ? 'rgba(255,245,230,0.05)'
      : 'rgba(30,22,15,0.06)';
    ctx.fillStyle = v;
    ctx.fillRect(x, y, 3 + Math.random() * 6, 2 + Math.random() * 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCanLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 56, 512, 144);
  for (let x = 64; x < 512; x += 128) {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(x, 128, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(x + 14, 156, 16, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// --- Load External Textures ---

export async function loadTexture(loader, url) {
  return new Promise((resolve, reject) => {
    loader.load(url, (tex) => {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.colorSpace = THREE.NoColorSpace;
      resolve(tex);
    }, undefined, reject);
  });
}

export async function loadTextureSet(basePath = '/assets/textures/metal') {
  const loader = new THREE.TextureLoader();
  const [rough, normal] = await Promise.all([
    loadTexture(loader, `${basePath}/metal_plate_rough_1k.jpg`),
    loadTexture(loader, `${basePath}/metal_plate_nor_gl_1k.jpg`),
  ]);
  rough.repeat.set(4, 4);
  normal.repeat.set(4, 4);
  return { rough, normal };
}

export async function loadHDRI(loader, url = '/assets/hdri/studio_small_09_1k.hdr') {
  return new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, reject);
  });
}

// --- Material Factory ---

export function createMaterials({ metalRough, metalNorm }) {
  const floorMat = new THREE.MeshStandardMaterial({
    map: createConcreteTexture(),
    roughness: 0.88,
    metalness: 0.04,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee9,
    metalness: 0.85,
    roughness: 0.24,
    roughnessMap: metalRough,
    normalMap: metalNorm,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    metalness: 0.94,
    roughness: 0.14,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    metalness: 0.72,
    roughness: 0.36,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    metalness: 0.88,
    roughness: 0.22,
  });

  const redCoverMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    metalness: 0.35,
    roughness: 0.22,
  });

  const exhaustMat = new THREE.MeshStandardMaterial({
    color: 0x3b251b,
    metalness: 0.75,
    roughness: 0.42,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    transmission: 0.78,
    side: THREE.DoubleSide,
    thickness: 0.5,
    ior: 1.5,
  });

  const canLabelMat = new THREE.MeshStandardMaterial({
    map: createCanLabelTexture(),
    roughness: 0.35,
  });

  return {
    floor: floorMat,
    steel: steelMat,
    chrome: chromeMat,
    darkMetal: darkMetalMat,
    brass: brassMat,
    redCover: redCoverMat,
    exhaust: exhaustMat,
    glass: glassMat,
    canLabel: canLabelMat,
  };
}

// --- Medical & Anatomical Presets (Track B "Medical-Glossy") ---

export function createMedicalMaterials() {
  return {
    skin: new THREE.MeshPhysicalMaterial({
      color: 0xf4c7b8,
      roughness: 0.42,
      metalness: 0.0,
      clearcoat: 0.18,
      clearcoatRoughness: 0.35,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    muscle: new THREE.MeshPhysicalMaterial({
      color: 0xc94a4a,
      roughness: 0.32,
      metalness: 0.02,
      clearcoat: 0.48,
      clearcoatRoughness: 0.22,
    }),
    bone: new THREE.MeshPhysicalMaterial({
      color: 0xf3ecd8,
      roughness: 0.46,
      metalness: 0.0,
      clearcoat: 0.15,
    }),
    cartilage: new THREE.MeshPhysicalMaterial({
      color: 0xcbe7f5,
      roughness: 0.2,
      transmission: 0.45,
      thickness: 0.4,
      ior: 1.4,
      clearcoat: 0.65,
    }),
    organ: new THREE.MeshPhysicalMaterial({
      color: 0xb93b47,
      roughness: 0.22,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
    }),
    vein: new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.26, clearcoat: 0.6 }),
    artery: new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.26, clearcoat: 0.6 }),
    fluid: new THREE.MeshPhysicalMaterial({
      color: 0x991b1b,
      roughness: 0.1,
      transmission: 0.55,
      thickness: 0.6,
      ior: 1.36,
      clearcoat: 0.9,
    }),
  };
}

// --- Environment Setup ---

export function setupEnvironment(renderer, scene, hdrTexture) {
  hdrTexture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdrTexture;
  scene.environmentIntensity = 0.85;
}
