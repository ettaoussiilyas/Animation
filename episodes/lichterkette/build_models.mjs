/**
 * Replicad CAD builder for episodes/lichterkette (Christmas String-Light Shunt Bypass)
 * Emits episodes/lichterkette/models/bulb_parts.glb:
 *   - bulb_socket: dark-green ribbed mini-bulb socket collar (Y = 0..0.42)
 *   - glass_pinch_stem: flared internal glass stem pinching lead posts (Y = 0.40..0.68)
 *   - cutaway_glass_dome: hollow rounded Christmas bulb envelope sliced cleanly at Z=+0.02 (Y = 0.40..1.64)
 *   - lead_post: vertical metallic internal support post (height 0.86m)
 *   - shunt_wire: horizontal wrapped shunt bypass coil (X = -0.13..+0.13)
 *   - oxide_sleeve: dark charcoal insulating oxide collar around post-shunt wrap
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeHollowCylinder } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

async function main() {
  const r = await initCAD();

  // 1. Ribbed Green Mini-Bulb Plastic Socket (Z_cad = 0.0 .. 0.42)
  const sockBot = r.makeCylinder(0.24, 0.28, [0, 0, 0], [0, 0, 1]).chamfer(0.015);
  const sockTop = r.makeCylinder(0.27, 0.14, [0, 0, 0.28], [0, 0, 1]).chamfer(0.018);
  const bulbSocket = sockBot.fuse(sockTop);

  // 2. Internal Flared Glass Pinch Stem (Z_cad = 0.40 .. 0.66)
  const stemBot = r.drawCircle(0.14).sketchOnPlane('XY', 0.40);
  const stemMid = r.drawCircle(0.08).sketchOnPlane('XY', 0.56);
  const stemTop = r.draw([-0.14, -0.045]).lineTo([0.14, -0.045]).lineTo([0.14, 0.045]).lineTo([-0.14, 0.045]).close().sketchOnPlane('XY', 0.66);
  const glassPinchStem = stemBot.loftWith([stemMid, stemTop]);

  // 3. Smooth Hollow Rounded Christmas Bulb Glass Envelope Sliced at Cutaway Face (Z_three <= +0.02!)
  const makeShellLoft = (scaleR) => {
    const c0 = r.drawCircle(0.22 * scaleR).sketchOnPlane('XY', 0.40);
    const c1 = r.drawCircle(0.29 * scaleR).sketchOnPlane('XY', 0.60);
    const c2 = r.drawCircle(0.33 * scaleR).sketchOnPlane('XY', 0.86);
    const c3 = r.drawCircle(0.30 * scaleR).sketchOnPlane('XY', 1.16);
    const c4 = r.drawCircle(0.22 * scaleR).sketchOnPlane('XY', 1.38);
    const c5 = r.drawCircle(0.12 * scaleR).sketchOnPlane('XY', 1.54);
    const c6 = r.drawCircle(0.045 * scaleR).sketchOnPlane('XY', 1.63);
    return c0.loftWith([c1, c2, c3, c4, c5, c6]);
  };
  const outerBulb = makeShellLoft(1.0);
  const innerBulb = makeShellLoft(0.88).translate([0, 0, -0.02]);
  const hollowBulb = outerBulb.cut(innerBulb);
  // Cut away front half (+Z_three = -Y_cad > 0 -> Y_cad < -0.02) for crystal-clear cutaway view!
  const frontCutter = r.makeBaseBox(1.2, 0.8, 1.8).translate([0, -0.42, 0.35]);
  const cutawayGlassDome = hollowBulb.cut(frontCutter);

  // 4. Vertical Metallic Lead Post (Z_cad = 0 .. 0.86)
  const leadPost = r.makeCylinder(0.016, 0.86, [0, 0, 0], [0, 0, 1]);

  // 5. Horizontal Shunt Wire Coil Body + Wrap Collars (X: -0.14 .. +0.14)
  const shuntWire = r.makeCylinder(0.013, 0.28, [-0.14, 0, 0], [1, 0, 0]);

  // 6. Dark Insulating Oxide Sleeve Collar ("Isolierschicht") wrapping around lead post + shunt junction
  const oxideSleeve = makeHollowCylinder(r, 0.032, 0.014, 0.072, 0.004);

  await exportShapesToGLB(
    [
      { name: 'bulb_socket', shape: toYUp(bulbSocket), color: [0.04, 0.22, 0.09, 1.0], metalness: 0.05, roughness: 0.55 },
      { name: 'glass_pinch_stem', shape: toYUp(glassPinchStem), color: [0.75, 0.90, 1.0, 0.55], metalness: 0.05, roughness: 0.12 },
      { name: 'cutaway_glass_dome', shape: toYUp(cutawayGlassDome), color: [0.80, 0.92, 1.0, 0.42], metalness: 0.08, roughness: 0.08 },
      { name: 'lead_post', shape: toYUp(leadPost), color: [0.76, 0.55, 0.32, 1.0], metalness: 0.88, roughness: 0.26 },
      { name: 'shunt_wire', shape: toYUp(shuntWire), color: [0.72, 0.76, 0.82, 1.0], metalness: 0.85, roughness: 0.28 },
      { name: 'oxide_sleeve', shape: toYUp(oxideSleeve), color: [0.10, 0.09, 0.12, 1.0], metalness: 0.15, roughness: 0.78 },
    ],
    path.join(OUT_DIR, 'bulb_parts.glb'),
  );

  console.log('Generated lichterkette Replicad CAD parts in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
