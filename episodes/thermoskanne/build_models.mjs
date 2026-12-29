/**
 * Replicad CAD builder for episodes/thermoskanne (Vacuum Flask)
 * Emits episodes/thermoskanne/models/thermos_parts.glb:
 *   - inner_vessel: Single-walled cutaway cup/inner flask (firstTest hero, Z_three center at origin)
 *   - coffee_liquid: Rich dark coffee filling inner_vessel cavity cleanly to cutaway plane
 *   - outer_wall: Brushed stainless outer casing creating 0.105-unit annular gap (parts.doppelwand)
 *   - vacuum_seal: Copper evacuation pinch-off stem + bottom base cap (parts.vakuum)
 *   - vacuum_nozzle: Animated suction pump manifold that evacuates air molecules & retracts
 *   - silver_lining: Ultra-specular mirror silver reflector sleeve hugging inner vacuum face (parts.silberbeschichtung)
 *   - stopper_body: Tapered insulated cap plug (parts.deckel_dichtung)
 *   - stopper_oring: Contrasting silicone sealing ring seated against inner neck wall
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

async function main() {
  const r = await initCAD();

  // Half-cutaway box removing front half (Y_cad < -0.015 => Z_three > +0.015) so flat cross-section faces camera!
  const frontCut = r.makeBaseBox(2.2, 1.2, 2.8).translate([0, -0.615, -0.35]);

  const loftCircles = (rings) => {
    const sketches = rings.map(([rad, z]) => r.drawCircle(rad).sketchOnPlane('XY', z));
    return sketches[0].loftWith(sketches.slice(1));
  };

  // 1. Inner Vessel (single wall firstTest: Y_three = 0.08..1.38)
  const innerOuterSolid = loftCircles([
    [0.245, 0.08],
    [0.265, 0.13],
    [0.265, 1.02],
    [0.175, 1.24],
    [0.175, 1.38],
  ]);
  const innerCavity = loftCircles([
    [0.220, 0.115],
    [0.238, 0.155],
    [0.238, 1.01],
    [0.148, 1.24],
    [0.148, 1.40],
  ]);
  const innerVessel = innerOuterSolid.cut(innerCavity).cut(frontCut);

  // 2. Coffee Liquid inside inner_vessel (Y_three = 0.118..0.95)
  const coffeeSolid = loftCircles([
    [0.219, 0.118],
    [0.237, 0.155],
    [0.237, 0.95],
  ]);
  const coffeeLiquid = coffeeSolid.cut(frontCut);

  // 3. Outer Wall Shell (parts.doppelwand: 0.105-unit annular chamber around inner_vessel!)
  const outerSolid = loftCircles([
    [0.375, -0.015],
    [0.398, 0.04],
    [0.398, 1.08],
    [0.205, 1.31],
    [0.205, 1.38],
  ]);
  const outerCavity = loftCircles([
    [0.352, 0.015],
    [0.370, 0.055],
    [0.370, 1.07],
    [0.1765, 1.31],
    [0.1765, 1.40],
  ]);
  const exhaustHole = r.makeCylinder(0.030, 0.08, [0, 0, -0.03], [0, 0, 1]);
  const outerWall = outerSolid.cut(outerCavity).cut(exhaustHole).cut(frontCut);

  // 4. Vacuum Pinch-Off Stem & Brass Flange Port (parts.vakuum) — docks cleanly under bottom exhaust hole
  const vacuumStemBase = r.makeCylinder(0.029, 0.052, [0, 0, -0.020], [0, 0, 1]);
  const vacuumStemTip = loftCircles([
    [0.028, 0.032],
    [0.009, 0.072],
  ]);
  const vacuumFlange = loftCircles([
    [0.092, -0.046],
    [0.105, -0.030],
    [0.105, -0.0155],
  ]);
  const vacuumSeal = vacuumFlange.fuse(vacuumStemBase).fuse(vacuumStemTip).cut(frontCut);

  // 5. Suction Pump Nozzle (animated below stem during evacuation!)
  const pumpCollar = loftCircles([
    [0.095, -0.26],
    [0.095, -0.11],
    [0.048, -0.045],
    [0.048, -0.005],
  ]);
  const pumpPipe = r.makeCylinder(0.042, 0.34, [0, 0, -0.58], [0, 0, 1]);
  const vacuumNozzle = pumpCollar.fuse(pumpPipe).cut(frontCut);

  // 6. Silver Mirror Coating Sleeve (parts.silberbeschichtung: r = 0.2665..0.278 on vacuum-facing side!)
  const silverOuter = loftCircles([
    [0.258, 0.072],
    [0.278, 0.128],
    [0.278, 1.02],
    [0.187, 1.24],
    [0.187, 1.32],
  ]);
  const silverCut = loftCircles([
    [0.242, 0.078],
    [0.2665, 0.130],
    [0.2665, 1.02],
    [0.1765, 1.24],
    [0.1765, 1.33],
  ]);
  const silverLining = silverOuter.cut(silverCut).cut(frontCut);

  // 7. Tapered Insulated Stopper + Ribbed Grip Grooves + Chamfers + Silicone O-Ring Gasket (parts.deckel_dichtung)
  const stopperCore = loftCircles([
    [0.132, 1.15],
    [0.145, 1.36],
    [0.145, 1.385],
    [0.212, 1.385],
    [0.216, 1.402],
    [0.216, 1.505],
    [0.194, 1.542],
    [0.165, 1.548],
  ]);
  // Cut clean O-ring groove + 4 machined horizontal grip ribs around outer cap wall (z = 1.41..1.495)
  const oringGroove = r.makeCylinder(0.150, 0.046, [0, 0, 1.235], [0, 0, 1])
    .cut(r.makeCylinder(0.130, 0.048, [0, 0, 1.234], [0, 0, 1]));
  let stopperSculpted = stopperCore.cut(oringGroove);
  for (const rz of [1.415, 1.440, 1.465, 1.490]) {
    const ribCut = r.makeCylinder(0.222, 0.011, [0, 0, rz], [0, 0, 1])
      .cut(r.makeCylinder(0.203, 0.013, [0, 0, rz - 0.001], [0, 0, 1]));
    stopperSculpted = stopperSculpted.cut(ribCut);
  }
  const stopperBody = stopperSculpted.cut(frontCut);

  // Subtle brushed steel top trim bezel inlaid cleanly above stopper crown (z = 1.549..1.564, zero z-fight)
  const stopperCrown = loftCircles([
    [0.165, 1.549],
    [0.155, 1.562],
    [0.130, 1.564],
  ]).cut(frontCut);

  const oringRing = r.makeCylinder(0.152, 0.036, [0, 0, 1.240], [0, 0, 1])
    .cut(r.makeCylinder(0.134, 0.040, [0, 0, 1.238], [0, 0, 1]))
    .cut(frontCut);

  await exportShapesToGLB(
    [
      { name: 'inner_vessel', shape: toYUp(innerVessel), color: [0.82, 0.80, 0.76, 1.0], metalness: 0.06, roughness: 0.34 },
      { name: 'coffee_liquid', shape: toYUp(coffeeLiquid), color: [0.11, 0.042, 0.015, 1.0], metalness: 0.04, roughness: 0.14 },
      { name: 'outer_wall', shape: toYUp(outerWall), color: [0.58, 0.62, 0.68, 1.0], metalness: 0.86, roughness: 0.25 },
      { name: 'vacuum_seal', shape: toYUp(vacuumSeal), color: [0.76, 0.44, 0.20, 1.0], metalness: 0.88, roughness: 0.24 },
      { name: 'vacuum_nozzle', shape: toYUp(vacuumNozzle), color: [0.22, 0.26, 0.32, 1.0], metalness: 0.78, roughness: 0.32 },
      { name: 'silver_lining', shape: toYUp(silverLining), color: [0.96, 0.97, 1.00, 1.0], metalness: 1.00, roughness: 0.025 },
      { name: 'stopper_body', shape: toYUp(stopperBody), color: [0.18, 0.21, 0.25, 1.0], metalness: 0.55, roughness: 0.36 },
      { name: 'stopper_crown', shape: toYUp(stopperCrown), color: [0.72, 0.76, 0.82, 1.0], metalness: 0.88, roughness: 0.22 },
      { name: 'stopper_oring', shape: toYUp(stopperOringShape(oringRing)), color: [0.82, 0.14, 0.08, 1.0], metalness: 0.04, roughness: 0.52 },
    ],
    path.join(OUT_DIR, 'thermos_parts.glb'),
    { tolerance: 0.008, angularTolerance: 0.14 },
  );

  console.log('Generated thermoskanne Replicad CAD parts in', OUT_DIR);
}

function stopperOringShape(s) { return s; }

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
