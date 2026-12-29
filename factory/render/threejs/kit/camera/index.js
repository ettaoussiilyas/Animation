import { MathUtils, PerspectiveCamera, Vector3 } from 'three';

export function createSafeCamera(fov = 40, aspect = 9 / 16, near = 0.1, far = 80) {
  return new PerspectiveCamera(fov, aspect, near, far);
}

// Widths are horizontal world spans at the focus plane. Fixed lens, real dolly.
export function createFocusMove(camera, {
  part, point = new Vector3(), center = new Vector3(), direction = new Vector3(0, 0, 1),
  widths, times
}) {
  if (!camera?.isPerspectiveCamera || camera.parent || !part?.isObject3D ||
      ![center, point, direction].every(v => v?.isVector3 && v.toArray().every(Number.isFinite)) ||
      direction.lengthSq() === 0 || direction.clone().normalize().cross(camera.up).lengthSq() < 1e-8) {
    throw new Error('Use an unparented perspective camera, one part, and a stable viewing direction');
  }
  if (!Array.isArray(widths) || widths.length !== 3 ||
      !widths.every((w, i) => Number.isFinite(w) && w > 0 && (!i || w < widths[i-1])) ||
      !Array.isArray(times) || times.length !== 6 ||
      !times.every((t,i) => Number.isFinite(t) && t >= 0 && (!i || t > times[i-1]))) {
    throw new Error('Expected decreasing whole/macro/micro widths and six increasing times');
  }
  const [start, macro, dive, micro, pull, end] = times;
  const ray = direction.clone().normalize();
  const target = new Vector3();
  const feature = new Vector3();
  const factor = .5 / (camera.aspect * Math.tan(MathUtils.degToRad(camera.getEffectiveFOV()) / 2));
  const [wide, detail, close] = widths.map(w => Math.log(w * factor));
  const near = camera.near;
  camera.far = Math.max(camera.far, widths[0] * factor * 3);
  return time => {
    if (!Number.isFinite(time)) throw new Error('Expected finite seconds');
    const out = MathUtils.smootherstep(time, pull, end);
    const approach = MathUtils.smootherstep(time, start, macro);
    const inspect = MathUtils.smootherstep(time, dive, micro);
    const logDistance = MathUtils.lerp(MathUtils.lerp(wide, detail, approach), close, inspect);
    const distance = Math.exp(MathUtils.lerp(logDistance, wide, out));
    part.localToWorld(feature.copy(point));
    // Interpolate screen displacement so the feature stays visible at intermediate scales.
    const offset = (1 - approach * (1-out)) * distance / (widths[0] * factor);
    target.copy(feature).lerp(center, offset);
    camera.position.copy(target).addScaledVector(ray, distance);
    camera.near = Math.min(near, distance * .04);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
}

/**
 * Multi-shot camera sequencer supporting unlimited cuts/glides across any number
 * of mechanical, civil, or anatomical beats, plus deterministic impact shake.
 * Each shot: { t, pos: [x,y,z], lookAt: [x,y,z], fov?: 35, hold?: 0.5, shake?: 0 }
 */
export function createCameraSequence(camera, shots) {
  if (!camera?.isPerspectiveCamera || !Array.isArray(shots) || shots.length < 1) {
    throw new Error('Provide perspective camera and at least one shot');
  }
  const sorted = [...shots].sort((a, b) => a.t - b.t);
  const pos = new Vector3();
  const target = new Vector3();
  const aPos = new Vector3();
  const bPos = new Vector3();
  const aLook = new Vector3();
  const bLook = new Vector3();
  const baseFov = camera.fov;

  return time => {
    if (!Number.isFinite(time)) throw new Error('Expected finite seconds');
    let cur = sorted[0];
    let next = sorted[0];
    for (let i = 0; i < sorted.length; i++) {
      if (time >= sorted[i].t) {
        cur = sorted[i];
        next = sorted[Math.min(sorted.length - 1, i + 1)];
      }
    }
    const span = next.t - cur.t;
    const hold = cur.hold ?? 0;
    const u = span > hold ? MathUtils.smootherstep(time, cur.t + hold, next.t) : 0;

    aPos.set(...cur.pos);
    bPos.set(...next.pos);
    aLook.set(...cur.lookAt);
    bLook.set(...next.lookAt);
    pos.lerpVectors(aPos, bPos, u);
    target.lerpVectors(aLook, bLook, u);

    // Deterministic impact shake decaying quickly after cur.t
    if (cur.shake && cur.shake > 0) {
      const age = Math.max(0, time - cur.t);
      const decay = Math.exp(-age * 7.0);
      if (decay > 0.01) {
        pos.x += Math.sin(time * 53.0) * cur.shake * decay;
        pos.y += Math.cos(time * 47.0) * cur.shake * decay;
      }
    }

    const fov = MathUtils.lerp(cur.fov ?? baseFov, next.fov ?? baseFov, u);
    if (Math.abs(camera.fov - fov) > 1e-4) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.position.copy(pos);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  };
}
