/**
 * Replicad CAD builder for episodes/draisienne (Bicycle Evolution)
 * Outputs UV-mapped multi-material GLBs (Y-up in Three.js units):
 *   walking_figure.glb, draisienne.glb, velocipede.glb,
 *   safety_bicycle.glb, diamond_frame.glb, chain_mechanism.glb, derailleur_mech.glb
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox, makeHollowCylinder } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

function makeSpokes(r, count, radius, length, yOffset, namePrefix) {
  const spokes = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const spoke = makeChamferedBox(r, 0.01, 0.01, length, 0.001)
      .translate([radius * Math.cos(angle), yOffset, radius * Math.sin(angle)])
      .rotate(angle, [0, 0, 0], [0, 1, 0]);
    spokes.push({ name: `${namePrefix}_${i}`, shape: toYUp(spoke), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.6, roughness: 0.4 });
  }
  return spokes;
}

function freshTire(r) { return makeHollowCylinder(r, 0.37, 0.35, 0.03, 0.003); }
function freshRim(r) { return makeHollowCylinder(r, 0.35, 0.30, 0.03, 0.003); }
function freshBigTire(r) { return makeHollowCylinder(r, 0.67, 0.64, 0.04, 0.003); }
function freshBigRim(r) { return makeHollowCylinder(r, 0.64, 0.58, 0.04, 0.003); }
function freshSmallTire(r) { return makeHollowCylinder(r, 0.27, 0.25, 0.03, 0.003); }
function freshSmallRim(r) { return makeHollowCylinder(r, 0.25, 0.20, 0.03, 0.003); }
function freshChainring(r) { return makeHollowCylinder(r, 0.12, 0.08, 0.02, 0.005).rotate(-90, [0, 0, 0], [0, 1, 0]).translate([0.35, -0.35, 0.45]); }
function freshSprocket(r) { return makeHollowCylinder(r, 0.06, 0.03, 0.02, 0.005).rotate(-90, [0, 0, 0], [0, 1, 0]).translate([0.95, -0.35, 0.45]); }
function freshCrankAssembly(r) {
  const crank = makeChamferedBox(r, 0.17, 0.02, 0.02, 0.002).translate([0.35, -0.35, 0.45]);
  const pedal = makeChamferedBox(r, 0.08, 0.04, 0.015, 0.002).translate([0.52, -0.35, 0.45]);
  return crank.fuse(pedal);
}

function freshFrameTop(r) { return makeChamferedBox(r, 0.55, 0.035, 0.035, 0.004).translate([0.25, -0.35, 0.7]); }
function freshFrameDown(r) { return makeChamferedBox(r, 0.65, 0.04, 0.04, 0.005).translate([0.1, -0.35, 0.35]); }
function freshFrameSeat(r) { return makeChamferedBox(r, 0.035, 0.035, 0.4, 0.003).translate([0.55, -0.35, 0.35]); }
function freshFrameSeatStay(r) { return makeChamferedBox(r, 0.4, 0.03, 0.03, 0.003).translate([0.55, -0.35, 0.75]).rotate(-25, [0, 0, 0], [0, 0, 1]); }
function freshFrameChainStay(r) { return makeChamferedBox(r, 0.42, 0.03, 0.03, 0.003).translate([0.55, -0.35, 0.35]); }
function freshFrameHead(r) { return makeChamferedBox(r, 0.04, 0.04, 0.12, 0.003).translate([0.1, -0.35, 0.7]); }
function freshVPedalAssembly(r) {
  const pedalArm = makeChamferedBox(r, 0.15, 0.02, 0.02, 0.002).translate([0, 0, 0]);
  const pedal = makeChamferedBox(r, 0.08, 0.04, 0.015, 0.002).translate([0.15, 0, 0]);
  return pedalArm.fuse(pedal);
}

async function main() {
  const r = await initCAD();

  // 1. Walking Figure (silhouette for firstTest)
  const leg = makeChamferedBox(r, 0.08, 0.08, 0.9, 0.005).translate([0.08, 0, 0]);
  const leg2 = makeChamferedBox(r, 0.08, 0.08, 0.9, 0.005).translate([-0.08, 0, 0]);
  const torso = makeChamferedBox(r, 0.25, 0.12, 0.55, 0.01).translate([0, 0, 0.9]);
  const head = r.makeSphere(0.08).translate([0, 0, 1.55]);
  const arm = makeChamferedBox(r, 0.07, 0.07, 0.6, 0.005).translate([0.18, 0, 1.1]);
  const arm2 = makeChamferedBox(r, 0.07, 0.07, 0.6, 0.005).translate([-0.18, 0, 1.1]);
  await exportShapesToGLB(
    [
      { name: 'leg_r', shape: toYUp(leg), color: [0.2, 0.2, 0.3, 1.0], metalness: 0.0, roughness: 0.9 },
      { name: 'leg_l', shape: toYUp(leg2), color: [0.2, 0.2, 0.3, 1.0], metalness: 0.0, roughness: 0.9 },
      { name: 'torso', shape: toYUp(torso), color: [0.4, 0.3, 0.6, 1.0], metalness: 0.0, roughness: 0.8 },
      { name: 'head', shape: toYUp(head), color: [0.9, 0.7, 0.6, 1.0], metalness: 0.0, roughness: 0.7 },
      { name: 'arm_r', shape: toYUp(arm), color: [0.9, 0.7, 0.6, 1.0], metalness: 0.0, roughness: 0.7 },
      { name: 'arm_l', shape: toYUp(arm2), color: [0.9, 0.7, 0.6, 1.0], metalness: 0.0, roughness: 0.7 },
    ],
    path.join(OUT_DIR, 'walking_figure.glb'),
  );

  // 2. Draisienne (Laufmaschine, 1817) - two equal wheels, no pedals
  const dFrame = makeChamferedBox(r, 1.1, 0.04, 0.04, 0.005).translate([0, -0.34, 0.38]);
  const dSeatPost = makeChamferedBox(r, 0.03, 0.03, 0.4, 0.003).translate([0.35, -0.34, 0.42]);
  const dSaddle = makeChamferedBox(r, 0.22, 0.12, 0.03, 0.005).translate([0.3, -0.34, 0.8]);
  const dHandlebar = makeChamferedBox(r, 0.5, 0.03, 0.03, 0.003).translate([0.25, -0.34, 0.95]);
  const dSteerTube = makeChamferedBox(r, 0.03, 0.03, 0.5, 0.003).translate([0.5, -0.34, 0.45]);
  const dSpokesF = makeSpokes(r, 12, 0.325, 0.05, -0.37, 'spoke_f');
  const dSpokesR = makeSpokes(r, 12, 0.325, 0.05, -0.37, 'spoke_r');
  await exportShapesToGLB(
    [
      { name: 'wheel_f_tire', shape: toYUp(freshTire(r).translate([0, -0.37, 0])), color: [0.08, 0.08, 0.08, 1.0], metalness: 0.1, roughness: 0.9 },
      { name: 'wheel_f_rim', shape: toYUp(freshRim(r).translate([0, -0.37, 0])), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.6, roughness: 0.4 },
      ...dSpokesF,
      { name: 'wheel_r_tire', shape: toYUp(freshTire(r).translate([1.1, -0.37, 0])), color: [0.08, 0.08, 0.08, 1.0], metalness: 0.1, roughness: 0.9 },
      { name: 'wheel_r_rim', shape: toYUp(freshRim(r).translate([1.1, -0.37, 0])), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.6, roughness: 0.4 },
      ...dSpokesR,
      { name: 'frame', shape: toYUp(dFrame), color: [0.25, 0.2, 0.15, 1.0], metalness: 0.3, roughness: 0.6 },
      { name: 'seat_post', shape: toYUp(dSeatPost), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.5, roughness: 0.4 },
      { name: 'saddle', shape: toYUp(dSaddle), color: [0.12, 0.08, 0.05, 1.0], metalness: 0.0, roughness: 0.85 },
      { name: 'handlebar', shape: toYUp(dHandlebar), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.5, roughness: 0.4 },
      { name: 'steer_tube', shape: toYUp(dSteerTube), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.5, roughness: 0.4 },
    ],
    path.join(OUT_DIR, 'draisienne.glb'),
  );

  // 3. Velocipede / Penny Farthing (1870s) - large front wheel with pedals
  const vFrame = makeChamferedBox(r, 1.4, 0.05, 0.05, 0.006).translate([0, -0.6, 0.65]);
  const vSeatPost = makeChamferedBox(r, 0.035, 0.035, 0.3, 0.003).translate([0.3, -0.6, 0.95]);
  const vSaddle = makeChamferedBox(r, 0.2, 0.1, 0.03, 0.005).translate([0.25, -0.6, 1.22]);
  const vHandlebar = makeChamferedBox(r, 0.4, 0.03, 0.03, 0.003).translate([0.2, -0.6, 1.3]);
  const vPedalAssembly = freshVPedalAssembly(r);
  const vBigSpokes = makeSpokes(r, 16, 0.61, 0.06, -0.67, 'big_spoke');
  await exportShapesToGLB(
    [
      { name: 'big_wheel_tire', shape: toYUp(freshBigTire(r).translate([0, -0.67, 0])), color: [0.08, 0.08, 0.08, 1.0], metalness: 0.1, roughness: 0.9 },
      { name: 'big_wheel_rim', shape: toYUp(freshBigRim(r).translate([0, -0.67, 0])), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.6, roughness: 0.4 },
      ...vBigSpokes,
      { name: 'small_wheel_tire', shape: toYUp(freshSmallTire(r).translate([1.4, -0.27, 0])), color: [0.08, 0.08, 0.08, 1.0], metalness: 0.1, roughness: 0.9 },
      { name: 'small_wheel_rim', shape: toYUp(freshSmallRim(r).translate([1.4, -0.27, 0])), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.6, roughness: 0.4 },
      { name: 'frame', shape: toYUp(vFrame), color: [0.25, 0.2, 0.15, 1.0], metalness: 0.3, roughness: 0.6 },
      { name: 'seat_post', shape: toYUp(vSeatPost), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.5, roughness: 0.4 },
      { name: 'saddle', shape: toYUp(vSaddle), color: [0.12, 0.08, 0.05, 1.0], metalness: 0.0, roughness: 0.85 },
      { name: 'handlebar', shape: toYUp(vHandlebar), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.5, roughness: 0.4 },
      { name: 'pedal_l', shape: toYUp(vPedalAssembly.translate([0, 0, 0.67]).rotate(-90, [0, 0, 0], [0, 1, 0])), color: [0.3, 0.3, 0.3, 1.0], metalness: 0.7, roughness: 0.3 },
      { name: 'pedal_r', shape: toYUp(freshVPedalAssembly(r).translate([0, 0, -0.67]).rotate(-90, [0, 0, 0], [0, 1, 0]).rotate(180, [0, 0, 0], [1, 0, 0])), color: [0.3, 0.3, 0.3, 1.0], metalness: 0.7, roughness: 0.3 },
    ],
    path.join(OUT_DIR, 'velocipede.glb'),
  );

  // 4. Safety Bicycle (1885) - Diamond frame, chain drive, equal wheels
  const sFrameTop = makeChamferedBox(r, 0.55, 0.035, 0.035, 0.004).translate([0.25, -0.35, 0.7]);
  const sFrameDown = makeChamferedBox(r, 0.65, 0.04, 0.04, 0.005).translate([0.1, -0.35, 0.35]);
  const sFrameSeat = makeChamferedBox(r, 0.035, 0.035, 0.4, 0.003).translate([0.55, -0.35, 0.35]);
  const sFrameSeatStay = makeChamferedBox(r, 0.4, 0.03, 0.03, 0.003).translate([0.55, -0.35, 0.75]).rotate(-25, [0, 0, 0], [0, 0, 1]);
  const sFrameChainStay = makeChamferedBox(r, 0.42, 0.03, 0.03, 0.003).translate([0.55, -0.35, 0.35]);
  const sFrameHead = makeChamferedBox(r, 0.04, 0.04, 0.12, 0.003).translate([0.1, -0.35, 0.7]);
  const sFork = makeChamferedBox(r, 0.03, 0.03, 0.35, 0.003).translate([0.1, -0.35, 0.35]);
  const sHandlebar = makeChamferedBox(r, 0.45, 0.03, 0.03, 0.003).translate([0.1, -0.35, 1.0]);
  const sSaddle = makeChamferedBox(r, 0.22, 0.12, 0.03, 0.005).translate([0.5, -0.35, 0.85]);
  const sChainring = freshChainring(r).translate([0.35, -0.35, 0.45]);
  const sSprocket = freshSprocket(r).translate([0.95, -0.35, 0.45]);
  const sSpokesF = makeSpokes(r, 12, 0.325, 0.05, -0.37, 'sw_spoke_f');
  const sSpokesR = makeSpokes(r, 12, 0.325, 0.05, -0.37, 'sw_spoke_r');
  await exportShapesToGLB(
    [
      { name: 'wheel_f_tire', shape: toYUp(freshTire(r).translate([0, -0.37, 0])), color: [0.08, 0.08, 0.08, 1.0], metalness: 0.1, roughness: 0.9 },
      { name: 'wheel_f_rim', shape: toYUp(freshRim(r).translate([0, -0.37, 0])), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.6, roughness: 0.4 },
      ...sSpokesF,
      { name: 'wheel_r_tire', shape: toYUp(freshTire(r).translate([1.0, -0.37, 0])), color: [0.08, 0.08, 0.08, 1.0], metalness: 0.1, roughness: 0.9 },
      { name: 'wheel_r_rim', shape: toYUp(freshRim(r).translate([1.0, -0.37, 0])), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.6, roughness: 0.4 },
      ...sSpokesR,
      { name: 'top_tube', shape: toYUp(sFrameTop), color: [0.2, 0.15, 0.1, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'down_tube', shape: toYUp(sFrameDown), color: [0.2, 0.15, 0.1, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'seat_tube', shape: toYUp(sFrameSeat), color: [0.2, 0.15, 0.1, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'seat_stay', shape: toYUp(sFrameSeatStay), color: [0.2, 0.15, 0.1, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'chain_stay', shape: toYUp(sFrameChainStay), color: [0.2, 0.15, 0.1, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'head_tube', shape: toYUp(sFrameHead), color: [0.2, 0.15, 0.1, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'fork', shape: toYUp(sFork), color: [0.2, 0.15, 0.1, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'handlebar', shape: toYUp(sHandlebar), color: [0.2, 0.2, 0.2, 1.0], metalness: 0.5, roughness: 0.4 },
      { name: 'saddle', shape: toYUp(sSaddle), color: [0.12, 0.08, 0.05, 1.0], metalness: 0.0, roughness: 0.85 },
      { name: 'chainring', shape: toYUp(freshChainring(r)), color: [0.35, 0.35, 0.35, 1.0], metalness: 0.8, roughness: 0.25 },
      { name: 'sprocket', shape: toYUp(freshSprocket(r)), color: [0.35, 0.35, 0.35, 1.0], metalness: 0.8, roughness: 0.25 },
      { name: 'crank_l', shape: toYUp(freshCrankAssembly(r).translate([0.35, -0.35, 0.45])), color: [0.3, 0.3, 0.3, 1.0], metalness: 0.7, roughness: 0.3 },
      { name: 'crank_r', shape: toYUp(freshCrankAssembly(r).translate([0.35, -0.35, -0.45]).rotate(180, [0, 0, 0], [1, 0, 0])), color: [0.3, 0.3, 0.3, 1.0], metalness: 0.7, roughness: 0.3 },
    ],
    path.join(OUT_DIR, 'safety_bicycle.glb'),
  );

  // 5. Diamond Frame Detail (exploded view for macro)
  await exportShapesToGLB(
    [
      { name: 'top_tube', shape: toYUp(freshFrameTop(r)), color: [0.8, 0.2, 0.2, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'down_tube', shape: toYUp(freshFrameDown(r)), color: [0.2, 0.8, 0.2, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'seat_tube', shape: toYUp(freshFrameSeat(r)), color: [0.2, 0.2, 0.8, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'seat_stay', shape: toYUp(freshFrameSeatStay(r)), color: [0.8, 0.8, 0.2, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'chain_stay', shape: toYUp(freshFrameChainStay(r)), color: [0.8, 0.2, 0.8, 1.0], metalness: 0.4, roughness: 0.5 },
      { name: 'head_tube', shape: toYUp(freshFrameHead(r)), color: [0.2, 0.8, 0.8, 1.0], metalness: 0.4, roughness: 0.5 },
    ],
    path.join(OUT_DIR, 'diamond_frame.glb'),
  );

  // 6. Chain Mechanism Detail (roller chain + sprockets)
  const chainLinks = [];
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const x = 0.12 * Math.cos(angle);
    const y = 0.12 * Math.sin(angle);
    const chainLink = makeChamferedBox(r, 0.025, 0.012, 0.008, 0.001);
    const link = chainLink.translate([x, y - 0.35, 0.45]).rotate(angle, [0, 0, 0], [0, 0, 1]);
    chainLinks.push({ name: `chain_link_${i}`, shape: toYUp(link), color: [0.4, 0.4, 0.4, 1.0], metalness: 0.85, roughness: 0.2 });
  }
  await exportShapesToGLB(
    [
      { name: 'chainring', shape: toYUp(freshChainring(r)), color: [0.35, 0.35, 0.35, 1.0], metalness: 0.8, roughness: 0.25 },
      { name: 'sprocket', shape: toYUp(freshSprocket(r)), color: [0.35, 0.35, 0.35, 1.0], metalness: 0.8, roughness: 0.25 },
      ...chainLinks,
    ],
    path.join(OUT_DIR, 'chain_mechanism.glb'),
  );

  // 7. Derailleur Mechanism Detail
  const dCage = makeChamferedBox(r, 0.08, 0.015, 0.05, 0.003).translate([0.95, -0.35, 0.45]);
  const dJockeyWheel = makeHollowCylinder(r, 0.025, 0.01, 0.015, 0.002).translate([0.95, -0.35, 0.48]).rotate(-90, [0, 0, 0], [0, 1, 0]);
  const dJockeyWheel2 = makeHollowCylinder(r, 0.025, 0.01, 0.015, 0.002).translate([1.0, -0.35, 0.42]).rotate(-90, [0, 0, 0], [0, 1, 0]);
  const dParallelogram = makeChamferedBox(r, 0.06, 0.012, 0.04, 0.002).translate([0.92, -0.35, 0.5]);
  const dSpring = makeHollowCylinder(r, 0.008, 0.004, 0.05, 0.001).translate([0.9, -0.35, 0.52]);
  const cassette = [];
  for (let i = 0; i < 7; i++) {
    const r_sprocket = makeHollowCylinder(r, 0.04 + i * 0.008, 0.025, 0.018, 0.004).translate([0.95, -0.35, 0.45 - i * 0.022]).rotate(-90, [0, 0, 0], [0, 1, 0]);
    cassette.push({ name: `cassette_${i}`, shape: toYUp(r_sprocket), color: [0.35, 0.35, 0.35, 1.0], metalness: 0.8, roughness: 0.25 });
  }
  await exportShapesToGLB(
    [
      { name: 'cage', shape: toYUp(dCage), color: [0.3, 0.3, 0.3, 1.0], metalness: 0.7, roughness: 0.35 },
      { name: 'jockey_upper', shape: toYUp(dJockeyWheel), color: [0.4, 0.4, 0.4, 1.0], metalness: 0.85, roughness: 0.2 },
      { name: 'jockey_lower', shape: toYUp(dJockeyWheel2), color: [0.4, 0.4, 0.4, 1.0], metalness: 0.85, roughness: 0.2 },
      { name: 'parallelogram', shape: toYUp(dParallelogram), color: [0.3, 0.3, 0.3, 1.0], metalness: 0.7, roughness: 0.35 },
      { name: 'spring', shape: toYUp(dSpring), color: [0.7, 0.6, 0.2, 1.0], metalness: 0.9, roughness: 0.15 },
      ...cassette,
    ],
    path.join(OUT_DIR, 'derailleur_mech.glb'),
  );

  console.log('Generated Draisienne CAD GLBs in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});