import test from 'node:test';
import assert from 'node:assert/strict';
import { createScene } from '../factory/render/threejs/kit/scene/index.js';

test('scene requires an original builder', async () => {
  await assert.rejects(createScene(), /build/);
});

import * as T from 'three';
import { createFocusMove } from '../factory/render/threejs/kit/camera/index.js';

test('one moving feature stays centred at both scales and returns to the original shot', () => {
  const camera = new T.PerspectiveCamera(35, 9/16, .1, 80);
  const part = new T.Group();
  const point = new T.Vector3(.4, .2, 0);
  const move = createFocusMove(camera, {
    part, point, center: new T.Vector3(), direction: new T.Vector3(0, 0, 1),
    widths: [4, .6, .006], times: [1, 2, 3, 4, 5, 6]
  });
  move(0);
  const initial = camera.position.clone();
  part.position.set(.1, .15, .05);
  for (const [time, width] of [[4.6,.006], [2.5,.6], [4,.006]]) {
    move(time);
    const target = part.localToWorld(point.clone());
    const distance = camera.position.distanceTo(target);
    assert.ok(distance > camera.near && distance < camera.far);
    assert.ok(Math.abs(camera.getViewSize(distance,new T.Vector2()).x-width)<1e-8);
    const ndc = target.project(camera);
    assert.ok(Math.hypot(ndc.x,ndc.y)<1e-8);
  }
  move(6);
  assert.ok(camera.position.distanceTo(initial)<1e-8);
  assert.throws(() => createFocusMove(camera, {part, point, widths:[1,2,3], times:[]}));
});


test('tip remains inside the portrait frame through the entire pullback', () => {
  const camera = new T.PerspectiveCamera(35,9/16,.1,80);
  const part = new T.Group();
  const point = new T.Vector3(1.5,3.6,.04);
  const move = createFocusMove(camera,{part,point,widths:[5.6,1.45,.235],
    times:[.35,1.55,2.1,3,3.75,4.85]});
  for (let i=0;i<120;i++) {
    move(i/24);
    const p=point.clone().project(camera);
    assert.ok(Math.abs(p.x)<.9 && Math.abs(p.y)<.9, 'tip lost at frame '+i);
  }
});

test('assemble one feature per test, preserving earlier parts on seek', async () => {
  const { createAssembly } = await import('../factory/render/threejs/kit/assembly.js');
  const base = new T.Group(), a = new T.Group(), b = new T.Group();
  base.add(a,b);
  a.position.y = 1;
  const steps = [{part:'a', times:[1,2,3]}, {part:'b', times:[4,5,6]}];
  const parts = {a:{node:a, from:[0,2,0]}, b:{node:b, from:[-1,0,0]}};
  const pose = createAssembly(steps, parts);
  pose(0);
  assert.ok(!a.visible && !b.visible);
  pose(2);
  assert.ok(a.visible && a.position.y > 1 && a.position.y < 3 && !b.visible);
  pose(6);
  assert.ok(a.visible && b.visible && a.position.y===1 && b.position.x===0);
  pose(3);
  assert.ok(a.visible && !b.visible && a.position.y===1);
  assert.throws(()=>createAssembly(steps,{a:parts.a}));
  assert.throws(()=>createAssembly(steps,{a:parts.a,b:parts.a}));
});

test('multi-shot camera sequence interpolates cleanly across beats with deterministic shake', async () => {
  const { createCameraSequence } = await import('../factory/render/threejs/kit/camera/index.js');
  const cam = new T.PerspectiveCamera(35, 9/16, 0.1, 80);
  const seq = createCameraSequence(cam, [
    { t: 0, pos: [0, 2, 6], lookAt: [0, 0, 0], fov: 38 },
    { t: 2, pos: [1, 1, 2], lookAt: [0, 0.5, 0], fov: 30, shake: 0.05 },
    { t: 4, pos: [0, 2, 6], lookAt: [0, 0, 0], fov: 38 },
  ]);
  seq(0);
  assert.ok(cam.position.distanceTo(new T.Vector3(0, 2, 6)) < 1e-6);
  seq(1);
  assert.ok(cam.position.z > 2 && cam.position.z < 6);
  seq(4);
  assert.ok(cam.position.distanceTo(new T.Vector3(0, 2, 6)) < 1e-6);
  assert.throws(() => createCameraSequence(cam, []));
});

test('loader X-Ray shell and ocean/particle kits construct cleanly', async () => {
  const { setXRayShell } = await import('../factory/render/threejs/kit/loaders/index.js');
  const { createOceanCutaway, createParticleSystem } = await import('../factory/render/threejs/kit/environments/index.js');
  const grp = new T.Group();
  const body = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial());
  grp.add(body);
  setXRayShell(grp, { opacity: 0.25 });
  assert.equal(body.material.transparent, true);
  assert.equal(body.material.opacity, 0.25);

  const ocean = createOceanCutaway({ width: 10, depth: 6, waterDepth: 2 });
  ocean.update(1.5);
  assert.equal(ocean.waterDepth, 2);

  const fx = createParticleSystem(12);
  fx.updateBurst(1.0, 0.5, 2.0, [0, 1, 0]);
  assert.equal(fx.group.visible, true);
  fx.updateBurst(3.0, 0.5, 2.0);
  assert.equal(fx.group.visible, false);
});

test('Rapier physics simulation is deterministic across forward and reverse seeks', async () => {
  const { createPhysicsSimulation, addStaticBox, addDynamicSphere } = await import('../factory/render/threejs/kit/physics/index.js');
  const ball = new T.Mesh(new T.SphereGeometry(0.25), new T.MeshStandardMaterial());
  const sim = await createPhysicsSimulation(({ RAPIER, world, bind }) => {
    addStaticBox(RAPIER, world, [5, 0.5, 5], [0, -0.5, 0]);
    const rb = addDynamicSphere(RAPIER, world, 0.25, [0, 3, 0], { restitution: 0.4 });
    bind(rb, ball);
  });
  sim.stepTo(0.25);
  const yAtQuarter = ball.position.y;
  assert.ok(yAtQuarter < 3.0 && yAtQuarter > 0.25);
  sim.stepTo(1.2);
  const yLater = ball.position.y;
  assert.ok(yLater < yAtQuarter);
  // Seeking backward must replay identically from t=0
  sim.stepTo(0.25);
  assert.ok(Math.abs(ball.position.y - yAtQuarter) < 1e-6);
});

test('medical materials preset provides physical tissues and translucent skin', async () => {
  const { createMedicalMaterials } = await import('../factory/render/threejs/kit/materials/index.js');
  const med = createMedicalMaterials();
  assert.equal(med.skin.transparent, true);
  assert.equal(med.muscle.isMeshPhysicalMaterial, true);
  assert.equal(med.bone.isMeshPhysicalMaterial, true);
  assert.equal(med.fluid.isMeshPhysicalMaterial, true);
});

test('placeOnSurface snaps vehicle onto sloped ramp with zero clipping and findOverlaps catches penetrations', async () => {
  const { placeOnSurface, findOverlaps } = await import('../factory/render/threejs/kit/physics/index.js');
  const ramp = new T.Mesh(new T.BoxGeometry(10, 0.4, 4), new T.MeshStandardMaterial());
  ramp.rotation.z = -0.5;
  ramp.updateMatrixWorld(true);

  const car = new T.Group();
  const body = new T.Mesh(new T.BoxGeometry(1.4, 0.6, 0.8), new T.MeshStandardMaterial());
  body.position.y = 0.3;
  car.add(body);

  const hit = placeOnSurface(car, [ramp], 0, 0);
  assert.ok(hit && hit.point);
  car.updateMatrixWorld(true);
  // Car wheel-contact origin sits flush on hit surface and tilts along ramp normal
  assert.ok(Math.abs(car.position.y - hit.point.y) < 0.05);
  const up = new T.Vector3(0, 1, 0).applyQuaternion(car.quaternion);
  assert.ok(up.x > 0.4 && up.y > 0.8);

  const overlapMesh = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial());
  overlapMesh.position.copy(car.position);
  assert.ok(findOverlaps({ car, overlapMesh }).length === 1);
});
