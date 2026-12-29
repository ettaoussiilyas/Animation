/**
 * Replicad CAD builder for episodes/weihnachtspyramide (Erzgebirge Christmas Pyramid)
 * Emits episodes/weihnachtspyramide/models/pyramid_parts.glb:
 *   - base_plinth: hexagonal chamfered wooden plinth with front +Z cutaway pocket for lower bearing view
 *   - top_crown: octagonal wooden top ring supporting upper axle collar
 *   - frame_strut: slender chamfered corner pillar (origin at bottom center)
 *   - candle_arm: sliding radial wooden tray arm for extendable Kerzenabstand
 *   - rotor_hub: turned wooden turbine hub
 *   - rotor_blade: paddle-shaped wooden turbine blade along +X (pivots around X for 0->30deg pitch!)
 *   - center_axle: central wooden spindle
 *   - tier_bottom, tier_top: chamfered rotating Holzteller discs
 *   - metal_tip: sharp conical brass/steel lower pivot needle
 *   - glass_cup: precision concave glass bearing dish (Glaslager)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox, makeHollowCylinder } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

async function main() {
  const r = await initCAD();

  // 1. Hexagonal Wooden Plinth (Z_cad = 0..0.14 -> Y_three = 0..0.14) with open front bearing cutaway slot!
  const hexSketch = (rad, z) => {
    const pts = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    const d = r.draw(pts[0]);
    for (let k = 1; k < 6; k++) d.lineTo(pts[k]);
    return d.close().sketchOnPlane('XY', z);
  };
  const plinthSolid = hexSketch(0.95, 0.0).loftWith([hexSketch(0.90, 0.14)]);
  // Cut clean viewing window into front (+Z_three = -Y_cad) down to Y=0.02 so bearing tip + Glaslager sit in clear sight!
  const pocketCut = r.makeBaseBox(0.34, 1.05, 0.13).translate([0, -0.45, 0.025]);
  const centerSocketCut = r.makeCylinder(0.11, 0.13, [0, 0, 0.025], [0, 0, 1]);
  const basePlinth = plinthSolid.cut(pocketCut).cut(centerSocketCut);

  // 2. Top Crown Collar Ring (Y_three = 0..0.08 local)
  const topCrown = makeHollowCylinder(r, 0.34, 0.048, 0.09, 0.012).translate([0, 0, 0.045]);

  // 3. Tapered Pyramid Frame Strut (base at Z_cad = 0, height = 2.52)
  const strutBot = r.draw([-0.028, -0.028]).lineTo([0.028, -0.028]).lineTo([0.028, 0.028]).lineTo([-0.028, 0.028]).close().sketchOnPlane('XY', 0.0);
  const strutTop = r.draw([-0.020, -0.020]).lineTo([0.020, -0.020]).lineTo([0.020, 0.020]).lineTo([-0.020, 0.020]).close().sketchOnPlane('XY', 2.46);
  const frameStrut = strutBot.loftWith([strutTop]);

  // 4. Sliding Radial Candle Arm (along +X: 0..0.72, Y/Z centered)
  const candleArm = makeChamferedBox(r, 0.68, 0.18, 0.042, 0.008).translate([0.34, 0, 0.021]);

  // 5. Wooden Rotor Hub + Lofted Paddle Blade (along +X from dowel root X=0 out to tip X=1.12!)
  const rotorHub = r.makeCylinder(0.145, 0.11, [0, 0, -0.055], [0, 0, 1]).chamfer(0.014);
  const bladeStem = r.makeCylinder(0.016, 0.24, [0.12, 0, 0], [1, 0, 0]);
  const bladeSec1 = r.draw([-0.055, -0.012]).lineTo([0.055, -0.012]).lineTo([0.055, 0.012]).lineTo([-0.055, 0.012]).close().sketchOnPlane('YZ', 0.32);
  const bladeSec2 = r.draw([-0.125, -0.010]).lineTo([0.125, -0.010]).lineTo([0.125, 0.010]).lineTo([-0.125, 0.010]).close().sketchOnPlane('YZ', 0.78);
  const bladeSec3 = r.draw([-0.095, -0.008]).lineTo([0.095, -0.008]).lineTo([0.095, 0.008]).lineTo([-0.095, 0.008]).close().sketchOnPlane('YZ', 1.12);
  const bladePaddle = bladeSec1.loftWith([bladeSec2, bladeSec3]);
  const rotorBlade = bladeStem.fuse(bladePaddle);

  // 6. Central Spindle Axle & Two Rotating Holzteller Tiers
  const centerAxle = r.makeCylinder(0.030, 2.58, [0, 0, 0.11], [0, 0, 1]);
  const tierBottom = r.makeCylinder(0.60, 0.044, [0, 0, -0.022], [0, 0, 1]).chamfer(0.008);
  const tierTop = r.makeCylinder(0.42, 0.040, [0, 0, -0.020], [0, 0, 1]).chamfer(0.008);

  // 7. Sharp Metal Pivot Needle Tip (Z_cad = 0.04 .. 0.13)
  const tipTop = r.drawCircle(0.028).sketchOnPlane('XY', 0.13);
  const tipBot = r.drawCircle(0.003).sketchOnPlane('XY', 0.042);
  const metalTip = tipBot.loftWith([tipTop]);

  // 8. Concave Precision Glass Bearing Cup ("Glaslager", Z_cad = 0.015 .. 0.072)
  const cupOuter = makeHollowCylinder(r, 0.088, 0.048, 0.056, 0.008).translate([0, 0, 0.043]);
  const cupBase = r.makeCylinder(0.088, 0.018, [0, 0, 0.015], [0, 0, 1]);
  const glassCup = cupBase.fuse(cupOuter);

  await exportShapesToGLB(
    [
      { name: 'base_plinth', shape: toYUp(basePlinth), color: [0.46, 0.27, 0.14, 1.0], metalness: 0.06, roughness: 0.56 },
      { name: 'top_crown', shape: toYUp(topCrown), color: [0.48, 0.28, 0.15, 1.0], metalness: 0.06, roughness: 0.54 },
      { name: 'frame_strut', shape: toYUp(frameStrut), color: [0.44, 0.25, 0.13, 1.0], metalness: 0.06, roughness: 0.58 },
      { name: 'candle_arm', shape: toYUp(candleArm), color: [0.50, 0.30, 0.16, 1.0], metalness: 0.06, roughness: 0.52 },
      { name: 'rotor_hub', shape: toYUp(rotorHub), color: [0.62, 0.42, 0.22, 1.0], metalness: 0.05, roughness: 0.48 },
      { name: 'rotor_blade', shape: toYUp(rotorBlade), color: [0.70, 0.52, 0.30, 1.0], metalness: 0.04, roughness: 0.46 },
      { name: 'center_axle', shape: toYUp(centerAxle), color: [0.52, 0.32, 0.17, 1.0], metalness: 0.05, roughness: 0.50 },
      { name: 'tier_bottom', shape: toYUp(tierBottom), color: [0.64, 0.44, 0.24, 1.0], metalness: 0.05, roughness: 0.48 },
      { name: 'tier_top', shape: toYUp(tierTop), color: [0.64, 0.44, 0.24, 1.0], metalness: 0.05, roughness: 0.48 },
      { name: 'metal_tip', shape: toYUp(metalTip), color: [0.78, 0.66, 0.32, 1.0], metalness: 0.90, roughness: 0.20 },
      { name: 'glass_cup', shape: toYUp(glassCup), color: [0.75, 0.90, 0.98, 0.72], metalness: 0.05, roughness: 0.08 },
    ],
    path.join(OUT_DIR, 'pyramid_parts.glb'),
  );

  console.log('Generated weihnachtspyramide Replicad CAD parts in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
