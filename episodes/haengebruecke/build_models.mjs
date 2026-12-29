/**
 * Replicad CAD builder for episodes/haengebruecke (Slot 5 — Suspension Bridge)
 * Emits:
 *   bridge_parts.glb  - Single deck bay (0.45m), steel truss bay, H-pylon tower, cliff anchor block cutaway,
 *                       and symmetrical sharp-edged aerodynamic wedge wind fairings (<===> via .loftWith()!).
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

async function main() {
  const r = await initCAD();

  // 1. Modular Roadway Deck Bay (length along X = 0.448m, width Z = 0.84m, slab Z_cad = -0.08..0.0 -> Y = -0.08..0.0!)
  const deckSlab = makeChamferedBox(r, 0.446, 0.84, 0.080, 0.008).translate([0, 0, -0.040]);
  const curbL = makeChamferedBox(r, 0.446, 0.055, 0.045, 0.006).translate([0, -0.39, 0.022]);
  const curbR = makeChamferedBox(r, 0.446, 0.055, 0.045, 0.006).translate([0, 0.39, 0.022]);
  const asphaltStrip = makeChamferedBox(r, 0.444, 0.70, 0.006, 0.001).translate([0, 0, 0.002]);

  // 2. Under-Deck Steel Stiffening Truss Bay (Y_three = -0.28 .. -0.08, directly bolted under deck!)
  const botChordL = makeChamferedBox(r, 0.448, 0.042, 0.032, 0.004).translate([0, -0.36, -0.26]);
  const botChordR = makeChamferedBox(r, 0.448, 0.042, 0.032, 0.004).translate([0, 0.36, -0.26]);
  const crossBot = makeChamferedBox(r, 0.036, 0.76, 0.032, 0.004).translate([0, 0, -0.26]);
  const vertL = makeChamferedBox(r, 0.032, 0.036, 0.19, 0.003).translate([-0.20, -0.36, -0.17]);
  const vertR = makeChamferedBox(r, 0.032, 0.036, 0.19, 0.003).translate([-0.20, 0.36, -0.17]);
  // Diagonal Warren truss brace along both sides
  const diagL = makeChamferedBox(r, 0.44, 0.028, 0.028, 0.003).rotate(26, [0, 0, 0], [0, 1, 0]).translate([0, -0.36, -0.17]);
  const diagR = makeChamferedBox(r, 0.44, 0.028, 0.028, 0.003).rotate(26, [0, 0, 0], [0, 1, 0]).translate([0, 0.36, -0.17]);
  const trussBay = botChordL.fuse(botChordR).fuse(crossBot).fuse(vertL).fuse(vertR).fuse(diagL).fuse(diagR);

  // 3. Tall Steel H-Tower Pylon (base at Z_cad = 0 -> Y_three = 0, rises 3.12m tall! Legs at Z = ±0.44m)
  const legF = makeChamferedBox(r, 0.18, 0.14, 3.12, 0.014).translate([0, -0.44, 1.56]);
  const legB = makeChamferedBox(r, 0.18, 0.14, 3.12, 0.014).translate([0, 0.44, 1.56]);
  // Crossbeams (lower portal below deck Y=1.12m, mid portal Y=2.18m, top saddle portal Y=2.98m)
  const braceLow = makeChamferedBox(r, 0.14, 0.88, 0.13, 0.010).translate([0, 0, 1.05]);
  const braceMid = makeChamferedBox(r, 0.14, 0.88, 0.13, 0.010).translate([0, 0, 2.15]);
  const braceTop = makeChamferedBox(r, 0.16, 0.94, 0.15, 0.012).translate([0, 0, 2.98]);
  // Top curved cable saddles sitting at Z_cad = 3.12 (Y_three = 3.12m)
  const saddleF = makeChamferedBox(r, 0.22, 0.12, 0.07, 0.010).translate([0, -0.44, 3.14]);
  const saddleB = makeChamferedBox(r, 0.22, 0.12, 0.07, 0.010).translate([0, 0.44, 3.14]);
  const pylon = legF.fuse(legB).fuse(braceLow).fuse(braceMid).fuse(braceTop).fuse(saddleF).fuse(saddleB);

  // 4. Massive Concrete Shore Anchor Block (cutaway side housing with steel anchor beam, Y_three = 0..0.80m)
  const anchorBlock = makeChamferedBox(r, 0.95, 1.15, 0.82, 0.025).translate([0, 0, 0.41]);
  const anchorEyeBeam = makeChamferedBox(r, 0.55, 0.96, 0.12, 0.010).translate([0.12, 0, 0.62]);

  // 5. Symmetrical Sharp-Edged Aerodynamic Wedge Wind Fairings (<===> via .loftWith()! Zero airfoil lift!)
  // Cross-section in YZ plane, lofted cleanly along X (-0.223 .. +0.223)
  const makeWedgeCrossSection = (xPos) => {
    const p = r
      .draw([0.41, -0.14])     // inner bottom edge matching truss/deck rim
      .lineTo([0.41, 0.00])    // inner top edge matching deck slab top
      .lineTo([0.52, -0.02])   // upper angled slope
      .lineTo([0.65, -0.07])   // sharp outer wind-slicing nose!
      .lineTo([0.52, -0.12])   // symmetrical lower angled slope
      .close();
    return p.sketchOnPlane('YZ', xPos);
  };
  const fairingFront = makeWedgeCrossSection(-0.222).loftWith([makeWedgeCrossSection(0.222)]);
  // Mirror cleanly to back edge (-Y_cad = +Z_three)
  const makeWedgeCrossSectionBack = (xPos) => {
    const p = r
      .draw([-0.41, 0.00])
      .lineTo([-0.41, -0.14])
      .lineTo([-0.52, -0.12])
      .lineTo([-0.65, -0.07])
      .lineTo([-0.52, -0.02])
      .close();
    return p.sketchOnPlane('YZ', xPos);
  };
  const fairingBack = makeWedgeCrossSectionBack(-0.222).loftWith([makeWedgeCrossSectionBack(0.222)]);

  await exportShapesToGLB(
    [
      { name: 'deck_slab', shape: toYUp(deckSlab.fuse(curbL).fuse(curbR)), color: [0.52, 0.54, 0.58, 1.0], metalness: 0.08, roughness: 0.72 },
      { name: 'deck_asphalt', shape: toYUp(asphaltStrip), color: [0.06, 0.065, 0.075, 1.0], metalness: 0.04, roughness: 0.85 },
      { name: 'truss_bay', shape: toYUp(trussBay), color: [0.22, 0.25, 0.30, 1.0], metalness: 0.78, roughness: 0.38 },
      { name: 'pylon_tower', shape: toYUp(pylon), color: [0.72, 0.14, 0.08, 1.0], metalness: 0.62, roughness: 0.34 },
      { name: 'anchor_concrete', shape: toYUp(anchorBlock), color: [0.46, 0.48, 0.50, 1.0], metalness: 0.04, roughness: 0.88 },
      { name: 'anchor_steel_beam', shape: toYUp(anchorEyeBeam), color: [0.18, 0.20, 0.24, 1.0], metalness: 0.85, roughness: 0.32 },
      { name: 'wind_fairings', shape: toYUp(fairingFront.fuse(fairingBack)), color: [0.78, 0.82, 0.86, 1.0], metalness: 0.68, roughness: 0.28 },
    ],
    path.join(OUT_DIR, 'bridge_parts.glb'),
  );

  console.log('Generated haengebruecke Replicad CAD parts in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
