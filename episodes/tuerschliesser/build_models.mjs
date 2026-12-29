/**
 * Replicad CAD builder for episodes/tuerschliesser (Hydraulic Rack-and-Pinion Door Closer)
 * Emits episodes/tuerschliesser/models/door_closer_parts.glb:
 *   - door_frame: Hallway jamb & lintel with recessed latch strike pocket (width 1.00m, height 2.16m)
 *   - strike_plate: Brushed brass strike plate inlaid at latch height y = 1.00m
 *   - door_leaf: Hinged oak interior door panel (hinge edge at local X = 0, width = 0.86m, height = 2.04m)
 *   - latch_bolt: Beveled spring-loaded brass latch bolt at door edge (local X = 0.86m, y = 1.00m)
 *   - closer_cylinder_cut: Cutaway aluminum hydraulic cylinder body with upper throttle bypass channel
 *   - pinion_gear: 12-tooth involute/trapezoidal steel pinion gear (Ritzel) meshing with rack
 *   - rack_piston: Linear toothed steel rack bar + cutaway piston head with internal ball check-valve seat
 *   - check_ball: Polished steel check-valve ball (Einwegventil)
 *   - end_groove_rail: Precision milled Endschlag oil bypass groove inset near end of stroke
 *   - closer_cover: Sleek chamfered brushed-aluminum outer Türschließer housing cover
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

async function main() {
  const r = await initCAD();

  // 1. Hallway Door Frame (Solid for hallway shots + Cutaway version ONLY for 45.0..47.3s latch macro — ZERO seams!)
  const leftJamb = makeChamferedBox(r, 0.08, 0.14, 2.14, 0.008).translate([-0.47, 0, 1.07]);
  const rightJamb = makeChamferedBox(r, 0.08, 0.14, 2.14, 0.008).translate([0.47, 0, 1.07]);
  const topHeader = makeChamferedBox(r, 1.02, 0.14, 0.10, 0.008).translate([0, 0, 2.09]);
  const strikePocket = r.makeBaseBox(0.046, 0.056, 0.060).translate([0.440, 0, 1.00]);
  const doorFrame = leftJamb.fuse(rightJamb).fuse(topHeader).cut(strikePocket);

  const jambFrontCut = makeChamferedBox(r, 0.072, 0.074, 0.16, 0.002).translate([0.456, -0.042, 1.00]);
  const doorFrameCut = doorFrame.cut(jambFrontCut);

  // Brass Wrap-Around Strike Plate & Mortise Rim cleanly framing the lock pocket (clean U-cutaway, zero stipple!)
  const strikeBack = makeChamferedBox(r, 0.008, 0.044, 0.116, 0.001).translate([0.452, 0.006, 1.00]);
  const strikeTop = makeChamferedBox(r, 0.026, 0.044, 0.032, 0.001).translate([0.440, 0.006, 1.042]);
  const strikeBot = makeChamferedBox(r, 0.026, 0.044, 0.032, 0.001).translate([0.440, 0.006, 0.958]);
  const strikePlate = strikeBack.fuse(strikeTop).fuse(strikeBot);

  // 2. Hinged Interior Door Leaf (local origin at hinge X=0, spans X: 0..0.856, Z_cad: 0.01..2.035, thick Y: -0.022..+0.022)
  const panelMain = makeChamferedBox(r, 0.856, 0.044, 2.025, 0.005).translate([0.428, 0, 1.0225]);
  const insetTop = r.makeBaseBox(0.62, 0.014, 0.78).translate([0.428, 0.022, 1.48]);
  const insetBot = r.makeBaseBox(0.62, 0.014, 0.62).translate([0.428, 0.022, 0.56]);
  const doorLeaf = panelMain.cut(insetTop).cut(insetBot);

  // Brass Beveled Latch Bolt at door far edge (local X = 0.846..0.882, Z_cad = 1.00)
  const boltSec1 = r.draw([-0.013, -0.018]).lineTo([0.013, -0.018]).lineTo([0.013, 0.018]).lineTo([-0.013, 0.018]).close().sketchOnPlane('YZ', 0.846);
  const boltSec2 = r.draw([-0.004, -0.015]).lineTo([0.013, -0.015]).lineTo([0.013, 0.015]).lineTo([-0.004, 0.015]).close().sketchOnPlane('YZ', 0.882);
  const latchBolt = boltSec1.loftWith([boltSec2]).translate([0, 0, 1.00]);

  // 3. Precision 12-Tooth Pinion Gear (Ritzel, pitch radius R_p = 0.050m, zero-slip mesh on rack at Z_three = 0!)
  // Tooth #0 points at +Y_cad (-Z_three after toYUp) so at theta=0 it sits directly inside the rack center valley (X=0).
  const gearHub = r.makeCylinder(0.040, 0.054, [0, 0, -0.027], [0, 0, 1]);
  let pinion = gearHub;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 360;
    const tooth = makeChamferedBox(r, 0.0115, 0.018, 0.050, 0.0018)
      .translate([0, 0.049, 0])
      .rotate(a, [0, 0, 0], [0, 0, 1]);
    pinion = pinion.fuse(tooth);
  }
  const spindle = r.makeCylinder(0.018, 0.21, [0, 0, -0.175], [0, 0, 1]);
  const topCap = r.makeCylinder(0.024, 0.020, [0, 0, 0.026], [0, 0, 1]);
  pinion = pinion.fuse(spindle).fuse(topCap);

  // 4. Precision Toothed Rack Piston Bar (circular pitch p = 2*PI*0.050/12 = 0.02618m, teeth face front -Y_cad -> +Z_three!)
  const rackBar = makeChamferedBox(r, 0.30, 0.030, 0.046, 0.004).translate([-0.035, 0.022, 0]);
  let rackGear = rackBar;
  const circPitch = (2 * Math.PI * 0.050) / 12;
  for (let t = -5; t <= 3; t++) {
    const tooth = makeChamferedBox(r, 0.0115, 0.018, 0.042, 0.0018).translate([(t + 0.5) * circPitch, -0.001, 0]);
    rackGear = rackGear.fuse(tooth);
  }
  const pistonHead = r.makeCylinder(0.064, 0.074, [-0.235, 0, 0], [1, 0, 0]);
  const valveBore = r.makeCylinder(0.031, 0.098, [-0.245, 0, 0], [1, 0, 0]);
  const frontCutSmall = r.makeBaseBox(0.72, 0.16, 0.20).translate([-0.15, -0.088, -0.05]);
  const pistonFrontSlot = r.makeBaseBox(0.096, 0.092, 0.086).translate([-0.200, -0.044, -0.043]);
  const rackPiston = rackGear.fuse(pistonHead).cut(valveBore).cut(frontCutSmall).cut(pistonFrontSlot);

  // 5. Cutaway Hydraulic Cylinder Housing + Front Gear Bearing Boss + Visible Upper Throttle Canal & Ports
  const cylOuter = r.makeCylinder(0.088, 0.88, [-0.44, 0, 0], [1, 0, 0]);
  const cylInner = r.makeCylinder(0.069, 0.83, [-0.415, 0, 0], [1, 0, 0]);
  const throttleDuct = r.makeCylinder(0.015, 0.74, [-0.37, 0.0, 0.078], [1, 0, 0]);
  const portLeft = r.makeCylinder(0.014, 0.060, [-0.37, 0.0, 0.030], [0, 0, 1]);
  const portRight = r.makeCylinder(0.014, 0.060, [0.35, 0.0, 0.030], [0, 0, 1]);
  const cylCutBox = r.makeBaseBox(0.96, 0.14, 0.25).translate([0, -0.075, -0.052]);
  // Lower bearing collar holding pinion spindle cleanly at Z_three = +0.050 (Y_cad = -0.050)
  const pinionBossLower = r.makeCylinder(0.030, 0.034, [0, -0.050, -0.070], [0, 0, 1]);
  const pinionBossHole = r.makeCylinder(0.020, 0.042, [0, -0.050, -0.074], [0, 0, 1]);
  const cylCutaway = cylOuter.cut(cylInner).cut(throttleDuct).cut(portLeft).cut(portRight).cut(cylCutBox).fuse(pinionBossLower).cut(pinionBossHole);

  // 5b. Brass Throttle Needle Screw protruding into upper throttleDuct at X = +0.12 (visually shows flow restriction!)
  const screwShaft = r.makeCylinder(0.011, 0.052, [0.12, 0.0, 0.066], [0, 0, 1]);
  const screwKnob = r.makeCylinder(0.022, 0.016, [0.12, 0.0, 0.114], [0, 0, 1]);
  const throttleScrew = screwShaft.fuse(screwKnob);

  // 6. Larger Check-Valve Ball (Einwegventil sphere radius = 0.026)
  const checkBall = r.makeSphere(0.026);

  // 7. Milled End-Stroke Oil Bypass Groove (Endschlag-Ölnut inset along upper-left bore where piston head uncovers it at <=10°!)
  const endGroove = makeChamferedBox(r, 0.16, 0.018, 0.022, 0.003).translate([-0.28, 0.008, 0.068]);

  // 8. Brushed Aluminum Outer Housing Cover (deep enough in front -Y_cad to completely enclose pinion at Z=+0.050 and throttle screw!)
  const coverShell = makeChamferedBox(r, 0.94, 0.245, 0.21, 0.020).translate([0, -0.020, 0.010]);
  const coverGroove = r.makeBaseBox(0.88, 0.026, 0.024).translate([0, -0.140, 0.010]);
  const closerCover = coverShell.cut(coverGroove);

  await exportShapesToGLB(
    [
      { name: 'door_frame', shape: toYUp(doorFrame), color: [0.85, 0.84, 0.81, 1.0], metalness: 0.04, roughness: 0.55 },
      { name: 'door_frame_cut', shape: toYUp(doorFrameCut), color: [0.85, 0.84, 0.81, 1.0], metalness: 0.04, roughness: 0.55 },
      { name: 'strike_plate', shape: toYUp(strikePlate), color: [0.84, 0.66, 0.28, 1.0], metalness: 0.88, roughness: 0.22 },
      { name: 'door_leaf', shape: toYUp(doorLeaf), color: [0.54, 0.34, 0.17, 1.0], metalness: 0.04, roughness: 0.52 },
      { name: 'latch_bolt', shape: toYUp(latchBolt), color: [0.86, 0.68, 0.28, 1.0], metalness: 0.90, roughness: 0.20 },
      { name: 'pinion_gear', shape: toYUp(pinion), color: [0.72, 0.75, 0.80, 1.0], metalness: 0.90, roughness: 0.22 },
      { name: 'rack_piston', shape: toYUp(rackPiston), color: [0.56, 0.60, 0.66, 1.0], metalness: 0.86, roughness: 0.28 },
      { name: 'cyl_cutaway', shape: toYUp(cylCutaway), color: [0.32, 0.36, 0.42, 1.0], metalness: 0.78, roughness: 0.32 },
      { name: 'throttle_screw', shape: toYUp(throttleScrew), color: [0.85, 0.65, 0.25, 1.0], metalness: 0.90, roughness: 0.20 },
      { name: 'check_ball', shape: toYUp(checkBall), color: [0.95, 0.97, 1.00, 1.0], metalness: 1.00, roughness: 0.06 },
      { name: 'end_groove', shape: toYUp(endGroove), color: [0.96, 0.58, 0.12, 1.0], metalness: 0.45, roughness: 0.25 },
      { name: 'closer_cover', shape: toYUp(closerCover), color: [0.76, 0.79, 0.83, 1.0], metalness: 0.86, roughness: 0.24 },
    ],
    path.join(OUT_DIR, 'door_closer_parts.glb'),
    { tolerance: 0.008, angularTolerance: 0.16 },
  );

  console.log('Generated tuerschliesser Replicad CAD parts in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
