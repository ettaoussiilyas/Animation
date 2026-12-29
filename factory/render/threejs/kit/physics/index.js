/**
 * Three.js Kit — Deterministic & Scrubbable Physics (Rapier3D WASM)
 * Steps at fixed dt so frame-by-frame capture and random seeks stay 100% reproducible.
 */
import * as THREE from 'three';

let _rapierPromise = null;

export async function loadRapier() {
  if (!_rapierPromise) {
    _rapierPromise = (async () => {
      const mod = typeof window !== 'undefined'
        ? await import('/node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs')
        : await import('@dimforge/rapier3d-compat');
      const RAPIER = mod.default || mod;
      await RAPIER.init();
      return RAPIER;
    })();
  }
  return _rapierPromise;
}

export function addStaticBox(RAPIER, world, [hx, hy, hz], [x, y, z], opts = {}) {
  const rb = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z));
  const col = RAPIER.ColliderDesc.cuboid(hx, hy, hz)
    .setFriction(opts.friction ?? 0.6)
    .setRestitution(opts.restitution ?? 0.15);
  world.createCollider(col, rb);
  return rb;
}

export function addDynamicBox(RAPIER, world, [hx, hy, hz], [x, y, z], opts = {}) {
  const rb = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z));
  const col = RAPIER.ColliderDesc.cuboid(hx, hy, hz)
    .setDensity(opts.density ?? 1.0)
    .setFriction(opts.friction ?? 0.5)
    .setRestitution(opts.restitution ?? 0.25);
  world.createCollider(col, rb);
  return rb;
}

export function addDynamicSphere(RAPIER, world, radius, [x, y, z], opts = {}) {
  const rb = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z));
  const col = RAPIER.ColliderDesc.ball(radius)
    .setDensity(opts.density ?? 1.0)
    .setFriction(opts.friction ?? 0.4)
    .setRestitution(opts.restitution ?? 0.35);
  world.createCollider(col, rb);
  return rb;
}

/**
 * Create a deterministic, scrub-safe Rapier simulation.
 * setupFn receives ({ RAPIER, world, bind }) and may optionally return a step callback
 * (t, world) => void invoked before each fixed step.
 */
export async function createPhysicsSimulation(setupFn, {
  gravity = [0, -9.81, 0],
  fixedDt = 1 / 60,
} = {}) {
  const RAPIER = await loadRapier();
  let world = null;
  let bindings = [];
  let onStep = null;
  let simTime = 0;
  let stepsDone = 0;

  function reset() {
    if (world) world.free();
    world = new RAPIER.World({ x: gravity[0], y: gravity[1], z: gravity[2] });
    world.timestep = fixedDt;
    bindings = [];
    simTime = 0;
    stepsDone = 0;
    const bind = (body, object) => {
      if (body && object) bindings.push({ body, object });
      return body;
    };
    const res = setupFn({ RAPIER, world, bind });
    onStep = typeof res === 'function' ? res : null;
    syncAll();
  }

  function syncAll() {
    for (const { body, object } of bindings) {
      const t = body.translation();
      const r = body.rotation();
      object.position.set(t.x, t.y, t.z);
      object.quaternion.set(r.x, r.y, r.z, r.w);
    }
  }

  reset();

  return {
    RAPIER,
    get world() { return world; },
    reset,
    stepTo(targetSeconds) {
      const target = Math.max(0, Number(targetSeconds) || 0);
      if (target < simTime - 1e-6) reset();
      const targetSteps = Math.round(target / fixedDt);
      while (stepsDone < targetSteps) {
        if (onStep) onStep(stepsDone * fixedDt, world);
        world.step();
        stepsDone += 1;
        simTime = stepsDone * fixedDt;
      }
      syncAll();
    },
  };
}

const _raycaster = new THREE.Raycaster();
const _down = new THREE.Vector3(0, -1, 0);
const _up = new THREE.Vector3(0, 1, 0);

/**
 * Snap an object's bottom cleanly onto the exact top triangle of ground/ramp meshes
 * using THREE.Raycaster, optionally tilting it along the surface slope normal.
 * Prevents vehicles or props from sinking into sloped ramps or floating above terrain.
 */
export function placeOnSurface(object, surfaceMeshes, x, z, {
  yOffset = 0,
  alignSlope = true,
  headingAxis = new THREE.Vector3(1, 0, 0),
  yaw = 0,
  castHeight = 40,
} = {}) {
  const surfaces = Array.isArray(surfaceMeshes) ? surfaceMeshes : [surfaceMeshes];
  surfaces.forEach((s) => s.updateMatrixWorld(true));
  _raycaster.set(new THREE.Vector3(x, castHeight, z), _down);
  const hits = _raycaster.intersectObjects(surfaces, true);
  if (!hits.length) {
    object.position.set(x, yOffset, z);
    return null;
  }
  const hit = hits[0];
  object.position.set(x, hit.point.y + yOffset, z);

  let sloped = false;
  if (alignSlope && hit.face) {
    const worldNormal = hit.face.normal.clone()
      .transformDirection(hit.object.matrixWorld)
      .normalize();
    if (worldNormal.y < 0) worldNormal.negate();
    sloped = worldNormal.y < 0.995;
    const fwd = headingAxis.clone().applyAxisAngle(_up, yaw).normalize();
    const right = new THREE.Vector3().crossVectors(worldNormal, fwd).normalize();
    const alignedFwd = new THREE.Vector3().crossVectors(right, worldNormal).normalize();
    const zAxis = new THREE.Vector3().crossVectors(alignedFwd, worldNormal).normalize();
    const basis = new THREE.Matrix4().makeBasis(alignedFwd, worldNormal, zAxis);
    object.quaternion.setFromRotationMatrix(basis);
  } else if (yaw) {
    object.rotation.set(0, yaw, 0);
  }

  // On flat surfaces, snap world AABB bottom to surface. On sloped ramps, origin (groundY=0) IS the wheel contact plane!
  object.updateMatrixWorld(true);
  if (!sloped) {
    const box = new THREE.Box3().setFromObject(object);
    if (!box.isEmpty()) {
      object.position.y += (hit.point.y + yOffset) - box.min.y;
    }
  }
  return hit;
}

/**
 * Detect unintended AABB Box3 intersections between named active meshes/groups.
 * Returns list of colliding pairs with overlap volume so scenes can assert zero clipping.
 */
export function findOverlaps(namedObjects, minPenetration = 0.03) {
  const entries = Object.entries(namedObjects)
    .filter(([, obj]) => obj && obj.visible)
    .map(([name, obj]) => {
      obj.updateMatrixWorld(true);
      return { name, box: new THREE.Box3().setFromObject(obj) };
    })
    .filter(({ box }) => !box.isEmpty());

  const overlaps = [];
  const inter = new THREE.Box3();
  const size = new THREE.Vector3();
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i], b = entries[j];
      if (!a.box.intersectsBox(b.box)) continue;
      inter.copy(a.box).intersect(b.box).getSize(size);
      if (size.x > minPenetration && size.y > minPenetration && size.z > minPenetration) {
        overlaps.push({ a: a.name, b: b.name, size: [size.x, size.y, size.z] });
      }
    }
  }
  return overlaps;
}
