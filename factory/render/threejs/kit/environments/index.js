/**
 * Three.js Kit — Environments: Sky Dome, Ocean Cutaway Box & Deterministic Particles
 */
import * as THREE from 'three';

/**
 * Full-bleed sunlit sky dome with painted cumulus clouds + optional exponential distance fog.
 */
export function createSkyBackdrop(scene, {
  zenith = 0x2563eb,
  horizon = 0xbae6fd,
  fogColor = 0xcfe2f3,
  fogDensity = 0,
  radius = 65,
} = {}) {
  let tex = null;
  if (typeof document !== 'undefined') {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 256;
    const ctx = cv.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#' + new THREE.Color(zenith).getHexString());
    grad.addColorStop(0.50, '#' + new THREE.Color(horizon).getHexString());
    grad.addColorStop(1.0, '#' + new THREE.Color(horizon).getHexString());
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Deterministic sunlit cumulus cloud bands near mid-horizon
    for (let i = 0; i < 18; i++) {
      const cx = ((i * 89) % 480) + 16;
      const cy = 82 + ((i * 23) % 42);
      const rx = 28 + ((i * 17) % 34);
      const ry = 10 + ((i * 11) % 10);
      const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      cg.addColorStop(0.0, 'rgba(255,252,245,0.68)');
      cg.addColorStop(0.55, 'rgba(241,245,249,0.28)');
      cg.addColorStop(1.0, 'rgba(241,245,249,0.0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
  }

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, color: tex ? 0xffffff : horizon, side: THREE.BackSide, depthWrite: false })
  );
  scene.add(dome);
  if (fogDensity > 0) {
    scene.fog = new THREE.FogExp2(fogColor, fogDensity);
  }
  return dome;
}

/**
 * Cross-section ocean aquarium cutaway (water surface + rippled normals + translucent ocean slab + sandy seabed + fish).
 * Ideal for bridges, tunnels, cofferdams, submarines, and marine physics explainers.
 */
export function createOceanCutaway({
  width = 24,
  depth = 14,
  waterDepth = 3.2,
  seabedHeight = 1.4,
  waterColor = 0x055e7b,
  seabedColor = 0xc8a97a,
  fishCount = 12,
} = {}) {
  const group = new THREE.Group();
  const waveNormal = createWaterNormalTexture(10, 8);

  // Seabed ground slab (`y = -seabedHeight .. 0`) with warm sandy tone
  const seabed = new THREE.Mesh(
    new THREE.BoxGeometry(width, seabedHeight, depth),
    new THREE.MeshStandardMaterial({ color: seabedColor, roughness: 0.90, metalness: 0.02 })
  );
  seabed.position.y = -seabedHeight / 2;
  seabed.receiveShadow = true;
  group.add(seabed);

  // Translucent front-clipped water volume (`y = 0 .. waterDepth`, low haze so underwater gear stays sharp)
  const waterVol = new THREE.Mesh(
    new THREE.BoxGeometry(width, waterDepth, depth),
    new THREE.MeshPhysicalMaterial({
      color: waterColor,
      roughness: 0.14,
      metalness: 0.0,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  waterVol.position.y = waterDepth / 2;
  waterVol.renderOrder = 2;
  group.add(waterVol);

  // Animated sparkling wave surface plane on top (`y = waterDepth`)
  const waveGeo = new THREE.PlaneGeometry(width, depth, 48, 28);
  waveGeo.rotateX(-Math.PI / 2);
  const baseY = Float32Array.from(waveGeo.attributes.position.array);
  const waveSurf = new THREE.Mesh(
    waveGeo,
    new THREE.MeshStandardMaterial({
      color: 0x066a88,
      normalMap: waveNormal,
      normalScale: waveNormal ? new THREE.Vector2(0.85, 0.85) : new THREE.Vector2(1, 1),
      roughness: 0.11,
      metalness: 0.25,
      transparent: true,
      opacity: 0.80,
      side: THREE.DoubleSide,
    })
  );
  waveSurf.position.y = waterDepth;
  waveSurf.receiveShadow = true;
  group.add(waveSurf);

  // Simple swimming fish silhouettes inside the cross-section
  const fishes = [];
  const fishMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.55 });
  for (let i = 0; i < fishCount; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 6), fishMat);
    f.rotation.z = i % 2 === 0 ? -Math.PI / 2 : Math.PI / 2;
    const baseX = ((i * 2.3) % (width * 0.75)) - width * 0.375;
    const baseYPos = 0.45 + ((i * 0.67) % Math.max(0.5, waterDepth - 0.8));
    const baseZ = ((i * 1.9) % (depth * 0.6)) - depth * 0.3;
    f.position.set(baseX, baseYPos, baseZ);
    group.add(f);
    fishes.push({ mesh: f, dir: i % 2 === 0 ? 1 : -1, speed: 0.45 + (i % 4) * 0.18, baseX, baseYPos, baseZ });
  }

  function update(time) {
    if (waveNormal) {
      waveNormal.offset.x = -time * 0.04;
      waveNormal.offset.y = time * 0.02;
    }
    const pos = waveGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const ix = i * 3;
      const x = baseY[ix];
      const z = baseY[ix + 2];
      pos.array[ix + 1] = Math.sin(x * 0.9 + time * 2.4) * 0.07 + Math.cos(z * 1.1 + time * 1.8) * 0.05;
    }
    pos.needsUpdate = true;
    waveGeo.computeVertexNormals();

    fishes.forEach((f, idx) => {
      const span = width * 0.42;
      const x = ((f.baseX + f.dir * time * f.speed + span) % (span * 2)) - span;
      f.mesh.position.x = x;
      f.mesh.position.y = f.baseYPos + Math.sin(time * 3.0 + idx) * 0.06;
    });
  }

  return { group, waterDepth, waterVol, seabed, update };
}

/**
 * Deterministic pooled particle emitter for foam splashes, fire smoke, sparks, or dust.
 * Never uses Math.random() per frame so preview/render SSIM verification stays 100% exact.
 */
function makeSoftPuffTexture(colorHex) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  const col = new THREE.Color(colorHex);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0.0, `rgba(${r},${g},${b},0.95)`);
  grad.addColorStop(0.45, `rgba(${r},${g},${b},0.55)`);
  grad.addColorStop(1.0, `rgba(${r},${g},${b},0.0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Deterministic pooled particle emitter for foam splashes, mist clouds, fire smoke, sparks, or dust.
 * Supports style: 'mist' (soft feathered sprites) or 'mesh' (default icosahedra for legacy tests).
 * Never uses Math.random() per frame so preview/render SSIM verification stays 100% exact.
 */
export function createParticleSystem(count = 36, {
  color = 0xf8fafc,
  size = 0.12,
  opacity = 0.82,
  style = 'mesh',
} = {}) {
  const group = new THREE.Group();
  const particles = [];
  const mistTex = style === 'mist' ? makeSoftPuffTexture(color) : null;
  const geo = style === 'mist' ? null : new THREE.IcosahedronGeometry(size, 1);

  for (let i = 0; i < count; i++) {
    let mesh;
    let mat;
    if (style === 'mist' && mistTex) {
      mat = new THREE.SpriteMaterial({
        map: mistTex,
        transparent: true,
        opacity,
        depthWrite: false,
      });
      mesh = new THREE.Sprite(mat);
      mesh.scale.setScalar(size * 3.2);
    } else {
      mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity });
      mesh = new THREE.Mesh(geo, mat);
    }
    mesh.visible = false;
    group.add(mesh);
    // Deterministic pseudo-random offsets per particle slot
    const a = ((i * 137.5) % 360) * (Math.PI / 180);
    const r = 0.35 + ((i * 29) % 100) / 150;
    particles.push({ mesh, mat, angle: a, speed: r, phase: i / count, baseSize: style === 'mist' ? size * 3.2 : 1 });
  }

  function updateBurst(time, start, end, origin = [0, 0, 0], { spread = 0.9, rise = 1.6, gravity = 1.2, grow = 1.8 } = {}) {
    const active = time >= start && time < end;
    group.visible = active;
    if (!active) return;
    const dur = Math.max(0.1, end - start);
    particles.forEach((p) => {
      const life = ((time - start) / dur + p.phase) % 1;
      p.mesh.visible = true;
      p.mesh.position.set(
        origin[0] + Math.cos(p.angle) * spread * life * p.speed,
        origin[1] + rise * life * p.speed - 0.5 * gravity * life * life,
        origin[2] + Math.sin(p.angle) * spread * life * p.speed
      );
      p.mesh.scale.setScalar(p.baseSize * (0.5 + grow * life));
      p.mat.opacity = opacity * (1 - life);
    });
  }

  return { group, updateBurst };
}

/**
 * Procedural fine ocean ripple normal map (creates sunlit sea sparkle instead of flat grey sheets).
 */
export function createWaterNormalTexture(repeatX = 10, repeatY = 8) {
  if (typeof document === 'undefined') return null;
  const n = 256;
  const cv = document.createElement('canvas');
  cv.width = n;
  cv.height = n;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(n, n);
  const d = img.data;
  const h = (x, y) => {
    const u = (x / n) * Math.PI * 2;
    const v = (y / n) * Math.PI * 2;
    return (
      Math.sin(u * 2 + v * 3) * 0.45 +
      Math.cos(u * 5 - v * 2) * 0.28 +
      Math.sin(u * 7 + v * 6) * 0.16 +
      Math.cos(u * 11 - v * 9) * 0.11
    );
  };
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = (h((x + 1) % n, y) - h((x - 1 + n) % n, y)) * 2.4;
      const dy = (h(x, (y + 1) % n) - h(x, (y - 1 + n) % n)) * 2.4;
      const nx = -dx, ny = -dy, nz = 1.0;
      const len = Math.hypot(nx, ny, nz);
      const idx = (y * n + x) * 4;
      d[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/**
 * Dynamic parabolic gravity liquid stream with tapered acceleration, flowing wave ripples,
 * droplets, and surface impact splash ring. Locks directly to any 3D spout world coordinate.
 */
export function createPouringStream({
  color = 0x7dd3fc,
  radius = 0.018,
  opacity = 0.84,
  roughness = 0.06,
  dropletCount = 12,
} = {}) {
  const group = new THREE.Group();
  const segU = 22;
  const segV = 12;
  const vertCount = (segU + 1) * (segV + 1);
  const posArr = new Float32Array(vertCount * 3);
  const normArr = new Float32Array(vertCount * 3);
  const indices = [];
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * (segV + 1) + j;
      const b = (i + 1) * (segV + 1) + j;
      const c = (i + 1) * (segV + 1) + (j + 1);
      const d = i * (segV + 1) + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  geo.setIndex(indices);

  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  group.add(mesh);

  const dropGeo = new THREE.SphereGeometry(radius * 0.55, 8, 8);
  const drops = [];
  for (let i = 0; i < dropletCount; i++) {
    const d = new THREE.Mesh(dropGeo, mat);
    group.add(d);
    drops.push(d);
  }

  const rippleGeo = new THREE.RingGeometry(radius * 1.1, radius * 2.2, 20);
  rippleGeo.rotateX(-Math.PI / 2);
  const rippleMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacity * 0.6, side: THREE.DoubleSide });
  const ripple = new THREE.Mesh(rippleGeo, rippleMat);
  group.add(ripple);

  const _p0 = new THREE.Vector3();
  const _p1 = new THREE.Vector3();
  const _p2 = new THREE.Vector3();
  const _pt = new THREE.Vector3();
  const _tan = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _alt = new THREE.Vector3(1, 0, 0);
  const _n = new THREE.Vector3();
  const _b = new THREE.Vector3();

  function evalBezier(u, out) {
    const inv = 1 - u;
    out.set(
      inv * inv * _p0.x + 2 * inv * u * _p1.x + u * u * _p2.x,
      inv * inv * _p0.y + 2 * inv * u * _p1.y + u * u * _p2.y,
      inv * inv * _p0.z + 2 * inv * u * _p1.z + u * u * _p2.z,
    );
  }

  function update(time, visible, startVec, endVec, spoutDir = null, { streamColor = null } = {}) {
    group.visible = Boolean(visible);
    if (!group.visible) return;
    if (streamColor !== null) {
      mat.color.setHex(streamColor);
      rippleMat.color.setHex(streamColor);
    }

    _p0.copy(startVec);
    _p2.copy(endVec);
    const dx = _p2.x - _p0.x;
    const dz = _p2.z - _p0.z;
    const horiz = Math.hypot(dx, dz);
    if (spoutDir && spoutDir.lengthSq() > 1e-6) {
      const d = spoutDir.clone().normalize();
      _p1.copy(_p0).addScaledVector(d, Math.max(0.08, horiz * 0.62));
      _p1.y = Math.max(_p2.y + 0.05, Math.min(_p0.y + 0.02, _p1.y));
    } else {
      _p1.set(_p0.x + dx * 0.55, _p0.y + 0.02, _p0.z + dz * 0.55);
    }

    for (let i = 0; i <= segU; i++) {
      const u = i / segU;
      evalBezier(u, _pt);
      // Finite-difference tangent
      const uNext = Math.min(1, u + 0.02);
      const uPrev = Math.max(0, u - 0.02);
      evalBezier(uNext, _tan);
      evalBezier(uPrev, _b);
      _tan.sub(_b).normalize();

      const ref = Math.abs(_tan.y) < 0.9 ? _up : _alt;
      _n.crossVectors(_tan, ref).normalize();
      _b.crossVectors(_tan, _n).normalize();

      // Natural gravity thinning + live downward flow ripples
      const wave = 1 + 0.14 * Math.sin(u * 22.0 - time * 26.0);
      const r = radius * (1.08 - 0.34 * Math.sqrt(u)) * wave;
      for (let j = 0; j <= segV; j++) {
        const phi = (j / segV) * Math.PI * 2;
        const cp = Math.cos(phi);
        const sp = Math.sin(phi);
        const nx = _n.x * cp + _b.x * sp;
        const ny = _n.y * cp + _b.y * sp;
        const nz = _n.z * cp + _b.z * sp;
        const idx = (i * (segV + 1) + j) * 3;
        posArr[idx] = _pt.x + nx * r;
        posArr[idx + 1] = _pt.y + ny * r;
        posArr[idx + 2] = _pt.z + nz * r;
        normArr[idx] = nx;
        normArr[idx + 1] = ny;
        normArr[idx + 2] = nz;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;

    for (let k = 0; k < drops.length; k++) {
      const phase = ((time * 2.8 + k / drops.length) % 1);
      evalBezier(phase, _pt);
      const jitter = Math.sin(k * 7.3 + time * 12) * radius * 0.65;
      drops[k].position.set(_pt.x + jitter, _pt.y, _pt.z - jitter * 0.6);
      drops[k].scale.setScalar(0.55 + 0.55 * Math.sin(phase * Math.PI));
    }

    const rPulse = (time * 3.2) % 1;
    ripple.position.set(_p2.x, _p2.y + 0.008, _p2.z);
    ripple.scale.setScalar(0.7 + rPulse * 1.8);
    rippleMat.opacity = opacity * 0.65 * (1 - rPulse);
  }

  return { group, update, material: mat };
}
