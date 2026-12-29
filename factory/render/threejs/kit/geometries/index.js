/**
 * Three.js Kit — Modular Geometries (Mechanical Parts)
 * Each function returns a THREE.Group with named sub-parts for animation.
 */
import * as THREE from 'three';


// --- Primitive Builders ---

function createPistonUnit(materials) {
  const { steel, chrome, darkMetal, glass } = materials;
  const unit = new THREE.Group();

  // Glass Cylinder (stationary) — thick-walled, transparent
  const glassCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.92, 32, 1, true),
    glass
  );
  glassCyl.position.y = 0.46;
  glassCyl.castShadow = true;
  unit.add(glassCyl);

  // Chrome Rings (top/bottom of cylinder)
  const ringGeo = new THREE.TorusGeometry(0.27, 0.022, 12, 32);
  const ringTop = new THREE.Mesh(ringGeo, chrome);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 0.92;
  unit.add(ringTop);

  const ringBot = new THREE.Mesh(ringGeo, chrome);
  ringBot.rotation.x = Math.PI / 2;
  ringBot.position.y = 0.0;
  unit.add(ringBot);

  // Moving Piston (Kolben) with 3 compression rings
  const piston = new THREE.Group();
  const pBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.235, 0.235, 0.28, 28),
    steel
  );
  pBody.castShadow = true;
  piston.add(pBody);

  // Compression ring grooves
  [-0.08, 0.0, 0.08].forEach((ry) => {
    const groove = new THREE.Mesh(
      new THREE.TorusGeometry(0.238, 0.01, 8, 28),
      darkMetal
    );
    groove.rotation.x = Math.PI / 2;
    groove.position.y = ry + 0.04;
    piston.add(groove);
  });
  unit.add(piston);

  // Connecting Rod (Pleuel) — reaches cleanly to crankpin
  const conRod = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.72, 0.045),
    darkMetal
  );
  conRod.castShadow = true;
  unit.add(conRod);

  // Explosion Flash Sphere (inside top of cylinder)
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.20, 16, 16),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.92,
    })
  );
  flash.position.y = 0.78;
  flash.visible = false;
  unit.add(flash);

  return { unit, piston, conRod, flash };
}


function createCrankshaft(materials, config = {}) {
  const { brass, darkMetal } = materials;
  const {
    webWidth = 0.18,
    webHeight = 0.34,
    webDepth = 0.08,
    shaftRadius = 0.065,
    shaftLength = 0.42,
    counterweight = true,
  } = config;

  const crank = new THREE.Group();

  // Crank web
  const web = new THREE.Mesh(
    new THREE.BoxGeometry(webWidth, webHeight, webDepth),
    darkMetal
  );
  web.position.y = -0.08;
  crank.add(web);

  // Crankshaft (main journal)
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftLength, 20),
    brass
  );
  shaft.rotation.x = Math.PI / 2;
  crank.add(shaft);

  if (counterweight) {
    const cw = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.06, 0.20),
      darkMetal
    );
    cw.position.set(0.15, -0.08, 0);
    crank.add(cw);
  }

  return crank;
}


function createCylinderHead(materials, config = {}) {
  const { steel, redCover, chrome } = materials;
  const {
    width = 0.68,
    height = 0.22,
    depth = 0.64,
    coverHeight = 0.14,
    sparkPlugRadius = 0.035,
    sparkPlugHeight = 0.22,
  } = config;

  const head = new THREE.Group();

  const block = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    steel
  );
  block.castShadow = true;
  head.add(block);

  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.82, coverHeight, depth * 0.81),
    redCover
  );
  cover.position.y = height / 2 + coverHeight / 2;
  head.add(cover);

  const sparkPlug = new THREE.Mesh(
    new THREE.CylinderGeometry(sparkPlugRadius, sparkPlugRadius * 1.3, sparkPlugHeight, 14),
    chrome
  );
  sparkPlug.position.y = height / 2 + coverHeight + sparkPlugHeight / 2;
  head.add(sparkPlug);

  return head;
}


function createBicyclePedals(materials) {
  const { steel, chrome, darkMetal } = materials;
  const pedals = new THREE.Group();

  const chainring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.03, 28),
    steel
  );
  chainring.rotation.x = Math.PI / 2;
  pedals.add(chainring);

  const crankArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.05, 0.04),
    chrome
  );
  crankArm.position.x = 0.16;
  pedals.add(crankArm);

  const pedalPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.04, 0.09),
    darkMetal
  );
  pedalPad.position.set(0.30, 0, 0.06);
  pedals.add(pedalPad);

  return pedals;
}


function createFourCylinderEngine(materials, config = {}) {
  const { steel, chrome, darkMetal, glass, redCover, exhaust } = materials;
  const {
    cylinderScale = 0.74,
    xOffsets = [-0.66, -0.22, 0.22, 0.66],
    headHeight = 0.18,
    coverHeight = 0.11,
    sumpHeight = 0.20,
  } = config;

  const engine = new THREE.Group();
  const cylUnits = [];

  // 4 Cylinder Units
  xOffsets.forEach((cx) => {
    const u = createPistonUnit(materials);
    u.unit.scale.setScalar(cylinderScale);
    u.unit.position.x = cx;
    engine.add(u.unit);
    cylUnits.push(u);
  });

  // Cylinder Head Block
  const headWidth = (xOffsets[3] - xOffsets[0]) * cylinderScale + 0.53;
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(headWidth, headHeight, 0.50),
    steel
  );
  head.position.y = 0.77 * cylinderScale;
  head.castShadow = true;
  engine.add(head);

  // Valve Cover
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(headWidth * 0.95, coverHeight, 0.40),
    redCover
  );
  cover.position.y = 0.91 * cylinderScale;
  engine.add(cover);

  // 4 Spark Plugs
  xOffsets.forEach((cx) => {
    const sp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.032, 0.16, 12),
      chrome
    );
    sp.position.set(cx * cylinderScale, 1.03 * cylinderScale, 0);
    engine.add(sp);
  });

  // Oil Sump / Crankcase
  const sump = new THREE.Mesh(
    new THREE.BoxGeometry(headWidth, sumpHeight, 0.54),
    darkMetal
  );
  sump.position.y = -0.34 * cylinderScale;
  sump.castShadow = true;
  engine.add(sump);

  // Exhaust Manifold (4-into-1)
  const exhaustGroup = new THREE.Group();
  engine.add(exhaustGroup);

  xOffsets.forEach((cx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx * cylinderScale, 0.74 * cylinderScale, 0.25),
      new THREE.Vector3(cx * cylinderScale * 0.85, 0.45 * cylinderScale, 0.42),
      new THREE.Vector3(0.45, 0.0, 0.45),
      new THREE.Vector3(1.15, -0.18, 0.30),
    ]);
    const pipe = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.036, 10, false),
      exhaust
    );
    exhaustGroup.add(pipe);
  });

  const muffler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.42, 18),
    chrome
  );
  muffler.rotation.z = Math.PI / 2;
  muffler.position.set(1.32, -0.18, 0.30);
  exhaustGroup.add(muffler);

  // Noise Rings (visualized sound waves)
  const noiseRings = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.018, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.8 })
    );
    ring.rotation.y = Math.PI / 2;
    ring.position.set(1.25, 0.2, 0.3);
    ring.visible = false;
    engine.add(ring);
    noiseRings.push({ mesh: ring, offset: i * 0.25 });
  }

  // Cooling System
  const coolingGroup = new THREE.Group();
  engine.add(coolingGroup);

  // Water bubbles around cylinders
  const waterBubbles = [];
  for (let i = 0; i < 24; i++) {
    const bubble = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.78 })
    );
    coolingGroup.add(bubble);
    waterBubbles.push({ mesh: bubble, cyl: i % 4, offset: i / 24 });
  }

  // Front Radiator
  const radiator = new THREE.Group();
  const radFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.95, 1.05),
    darkMetal
  );
  radFrame.castShadow = true;
  radiator.add(radFrame);

  const radCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.82, 0.92),
    steel
  );
  radiator.add(radCore);
  radiator.position.set(-1.35, 0.28, 0);
  coolingGroup.add(radiator);

  return {
    engine,
    cylUnits,
    head,
    cover,
    exhaustGroup,
    muffler,
    noiseRings,
    coolingGroup,
    waterBubbles,
    radiator,
  };
}


function createChassisWithWheels(materials, config = {}) {
  const { darkMetal, chrome } = materials;
  const {
    railLength = 4.2,
    railHeight = 0.12,
    railDepth = 0.10,
    crossPositions = [-1.35, 0.1, 2.2],
    wheelPositions = [[-1.25, -0.82], [-1.25, 0.82], [2.05, -0.82], [2.05, 0.82]],
    tireRadius = 0.44,
    tireWidth = 0.26,
    rimRadius = 0.28,
    rimWidth = 0.27,
  } = config;

  const chassis = new THREE.Group();

  // Ladder frame rails
  [-0.58, 0.58].forEach((rz) => {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(railLength, railHeight, railDepth),
      darkMetal
    );
    rail.position.set(railLength * 0.1, 0, rz);
    rail.castShadow = true;
    chassis.add(rail);
  });

  // Cross members
  crossPositions.forEach((rx) => {
    const cross = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.10, 1.25),
      darkMetal
    );
    cross.position.set(rx, 0, 0);
    chassis.add(cross);
  });

  // 4 Alloy Wheels
  const wheels = [];
  wheelPositions.forEach(([wx, wz]) => {
    const wheel = new THREE.Group();
    wheel.position.set(wx, 0, wz);

    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(tireRadius, tireRadius, tireWidth, 32),
      darkMetal
    );
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    wheel.add(tire);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(rimRadius, rimRadius, rimWidth, 24),
      chrome
    );
    rim.rotation.x = Math.PI / 2;
    wheel.add(rim);

    chassis.add(wheel);
    wheels.push(wheel);
  });

  return { chassis, wheels };
}


function createHookProps(materials) {
  const { chrome, brass, redCover, darkMetal } = materials;

  // Tin Can (Dose)
  const canGroup = new THREE.Group();
  canGroup.position.set(0, 0.78, 0);

  const canBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.68, 32),
    materials.canLabel
  );
  canBody.castShadow = true;
  canGroup.add(canBody);

  const canRimGeo = new THREE.CylinderGeometry(0.285, 0.285, 0.06, 32);
  const canRimTop = new THREE.Mesh(canRimGeo, chrome);
  canRimTop.position.y = 0.34;
  canGroup.add(canRimTop);

  const canRimBot = new THREE.Mesh(canRimGeo, chrome);
  canRimBot.position.y = -0.34;
  canGroup.add(canRimBot);

  // Firecracker (Böller)
  const firecracker = new THREE.Group();
  firecracker.position.set(0, 0.07, 0.22);
  firecracker.rotation.z = Math.PI / 2;

  const fcBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.34, 18),
    redCover
  );
  fcBody.castShadow = true;
  firecracker.add(fcBody);

  [-0.11, 0.11].forEach((fy) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.03, 18),
      brass
    );
    band.position.y = fy;
    firecracker.add(band);
  });

  const fuse = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.16, 8),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  fuse.position.y = 0.22;
  firecracker.add(fuse);

  // Hook Explosion Flash
  const hookFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.9 })
  );
  hookFlash.position.set(0, 0.22, 0);
  hookFlash.visible = false;

  return { canGroup, firecracker, hookFlash };
}


// --- Main Export ---

export function buildMotorScene(scene, materials) {
  const floorMat = materials.floor;

  // 1. Studio Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // 2. HOOK: Tin Can + Firecracker
  const hookGroup = new THREE.Group();
  scene.add(hookGroup);
  const { canGroup, firecracker, hookFlash } = createHookProps(materials);
  hookGroup.add(canGroup, firecracker, hookFlash);

  // 3. SINGLE PISTON + CRANKSHAFT + HEAD
  const singleGroup = new THREE.Group();
  singleGroup.position.set(0, 0.65, 0);
  scene.add(singleGroup);

  const singleUnit = createPistonUnit(materials);
  singleGroup.add(singleUnit.unit);

  const singleCrank = createCrankshaft(materials);
  singleCrank.position.y = -0.34;
  singleGroup.add(singleCrank);

  const singleHead = createCylinderHead(materials);
  singleHead.position.y = 1.06;
  singleGroup.add(singleHead);

  // 4. BICYCLE PEDALS ANALOGY
  const pedalGroup = new THREE.Group();
  pedalGroup.position.set(0.68, 0.45, 0);
  scene.add(pedalGroup);
  const pedals = createBicyclePedals(materials);
  pedalGroup.add(pedals);

  // 5. FULL 4-CYLINDER ENGINE
  const fourCyl = createFourCylinderEngine(materials);
  fourCyl.engine.position.set(0, 0.62, 0);
  scene.add(fourCyl.engine);

  // 6. CHASSIS + WHEELS
  const chassisData = createChassisWithWheels(materials);
  chassisData.chassis.position.set(0, 0.44, 0);
  scene.add(chassisData.chassis);

  return {
    // Groups for visibility control
    hookGroup,
    canGroup,
    firecracker,
    hookFlash,
    singleGroup,
    singleUnit,
    singleCrank,
    singleHead,
    pedalGroup,
    engine4Group: fourCyl.engine,
    cylUnits: fourCyl.cylUnits,
    head4: fourCyl.head,
    exhaustGroup: fourCyl.exhaustGroup,
    noiseRings: fourCyl.noiseRings,
    coolingGroup: fourCyl.coolingGroup,
    waterBubbles: fourCyl.waterBubbles,
    radiator: fourCyl.radiator,
    chassisGroup: chassisData.chassis,
    wheels: chassisData.wheels,
  };
}