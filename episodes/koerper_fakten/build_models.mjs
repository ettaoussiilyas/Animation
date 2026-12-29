/**
 * Replicad CAD precision cutaways & gauges for episodes/koerper_fakten:
 *   - stapes_bone: Recognizable middle-ear stirrup ossicle (~3 mm scale hero bone)
 *   - incus_hint: Neighboring anvil ossicle tip connecting gently to stapes head
 *   - caliper_gauge: Precision metallic 3 mm scale gauge jaws around the stapes
 *   - skin_epidermis / skin_dermis / skin_subcutis: Curved 3-layer anatomical skin cutaway
 *   - tongue_pad: Curved anatomical tongue section with receptor wells for warm vs cold taste buds
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

async function main() {
  const r = await initCAD();

  // 1. Stapes (Steigbügel) stirrup ossicle (Z-up before toYUp, height ~0.26m for crisp macro camera)
  const footplate = makeChamferedBox(r, 0.16, 0.08, 0.022, 0.008).translate([0, 0, 0.011]);
  const legLeft = r.makeCylinder(0.014, 0.175, [-0.052, 0, 0.018], [0.22, 0, 1]);
  const legRight = r.makeCylinder(0.014, 0.175, [0.052, 0, 0.018], [-0.22, 0, 1]);
  const archLeft = r.makeSphere(0.018).translate([-0.052, 0, 0.022]);
  const archRight = r.makeSphere(0.018).translate([0.052, 0, 0.022]);
  const neckCollar = r.makeCylinder(0.026, 0.044, [0, 0, 0.175], [0, 0, 1]);
  const stapesBone = footplate.fuse(legLeft).fuse(legRight).fuse(archLeft).fuse(archRight).fuse(neckCollar);

  // Neighboring incus link touching stapes head cleanly
  const incusBody = r.makeSphere(0.046).translate([-0.06, 0, 0.255]);
  const incusArm = r.makeCylinder(0.016, 0.08, [-0.05, 0, 0.215], [0.45, 0, -1]);
  const incusHint = incusBody.fuse(incusArm);

  // 2. Precision 3 mm Golden Caliper Scale Framing Stapes (clear physical size cue on mute!)
  const calSpine = makeChamferedBox(r, 0.026, 0.016, 0.36, 0.003).translate([0.145, 0, 0.13]);
  const calJawBot = makeChamferedBox(r, 0.095, 0.016, 0.020, 0.003).translate([0.11, 0, -0.012]);
  const calJawTop = makeChamferedBox(r, 0.095, 0.016, 0.020, 0.003).translate([0.11, 0, 0.232]);
  const caliperGauge = calSpine.fuse(calJawBot).fuse(calJawTop);

  // 3. Multi-Layer Terraced Skin Cross-Section Peel (compact neck/collar arc so face & tongue above stay 100% clear!)
  const makeArcSlab = (rIn, rOut, h, z0) => {
    const outer = r.makeCylinder(rOut, h, [0, 0, z0], [0, 0, 1]);
    const inner = r.makeCylinder(rIn, h + 0.01, [0, 0, z0 - 0.005], [0, 0, 1]);
    const mask = r.makeBaseBox(0.76, 0.42, h + 0.02).translate([0, -0.22, z0 - 0.01]);
    return outer.cut(inner).intersect(mask);
  };
  const skinSubcutis = makeArcSlab(0.28, 0.33, 0.20, 0.0);
  const skinDermis = makeArcSlab(0.33, 0.37, 0.17, 0.0);
  const skinEpidermis = makeArcSlab(0.37, 0.40, 0.14, 0.0);

  // 4. Anatomical Curved Tongue Pad Cutaway (for Warm vs Cold TRPM5 Taste Channels!)
  const tongueMain = makeChamferedBox(r, 0.54, 0.32, 0.08, 0.028).translate([0, 0, 0.04]);

  await exportShapesToGLB(
    [
      { name: 'stapes_bone', shape: toYUp(stapesBone), color: [0.95, 0.91, 0.80, 1.0], metalness: 0.04, roughness: 0.35 },
      { name: 'incus_hint', shape: toYUp(incusHint), color: [0.88, 0.83, 0.72, 1.0], metalness: 0.04, roughness: 0.40 },
      { name: 'caliper_gauge', shape: toYUp(caliperGauge), color: [1.0, 0.78, 0.0, 1.0], metalness: 0.75, roughness: 0.25 },
      { name: 'skin_subcutis', shape: toYUp(skinSubcutis), color: [0.96, 0.80, 0.26, 1.0], metalness: 0.02, roughness: 0.52 },
      { name: 'skin_dermis', shape: toYUp(skinDermis), color: [0.85, 0.28, 0.32, 1.0], metalness: 0.02, roughness: 0.48 },
      { name: 'skin_epidermis', shape: toYUp(skinEpidermis), color: [0.88, 0.62, 0.46, 1.0], metalness: 0.04, roughness: 0.55 },
      { name: 'tongue_pad', shape: toYUp(tongueMain), color: [0.86, 0.34, 0.42, 1.0], metalness: 0.04, roughness: 0.45 },
    ],
    path.join(OUT_DIR, 'koerper_parts.glb'),
    { tolerance: 0.002, angularTolerance: 0.08 },
  );

  console.log('Generated koerper_fakten Replicad CAD parts in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
