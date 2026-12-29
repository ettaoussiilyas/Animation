/**
 * Replicad CAD builder for episodes/fischwehr (Ancient Tidal Fishing Weir)
 * Emits episodes/fischwehr/models/weir_parts.glb:
 *   - stake: Pale debarked vertical wooden stake driven into mud (Y = -0.18..+0.74)
 *   - wattle_panel: Dense 14-row over-under woven dark willow branch bay (width = 0.44, Y = 0.02..0.64)
 *   - seabed_rock: Chamfered tidal stone
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

async function main() {
  const r = await initCAD();

  // 1. Pointed Timber Stake (Y = -0.18 .. +0.76)
  const tip = r.drawCircle(0.008).sketchOnPlane('XY', -0.18)
    .loftWith([r.drawCircle(0.028).sketchOnPlane('XY', -0.02)]);
  const shaft = r.makeCylinder(0.028, 0.78, [0, 0, -0.02], [0, 0, 1]).chamfer(0.004);
  const stake = tip.fuse(shaft);

  // 2. Dense 14-Row Woven Horizontal Willow Branch Bay (span X = -0.22..+0.22, Y = 0.02..0.64)
  let wattle = null;
  const rows = 14;
  for (let i = 0; i < rows; i++) {
    const z = 0.03 + i * 0.045;
    const yOff = (i % 2 === 0 ? 1 : -1) * 0.011;
    const branch = r.makeCylinder(0.0105, 0.45, [-0.225, yOff, z], [1, 0, 0]);
    wattle = wattle ? wattle.fuse(branch) : branch;
  }
  const binderL = r.makeCylinder(0.012, 0.64, [-0.11, 0, 0.01], [0, 0, 1]);
  const binderR = r.makeCylinder(0.012, 0.64, [0.11, 0, 0.01], [0, 0, 1]);
  wattle = wattle.fuse(binderL).fuse(binderR);

  // 3. Irregular Tidal Seabed Stone
  const rock = makeChamferedBox(r, 0.16, 0.13, 0.10, 0.032);

  await exportShapesToGLB(
    [
      { name: 'stake', shape: toYUp(stake), color: [0.46, 0.31, 0.16, 1.0], metalness: 0.02, roughness: 0.78 },
      { name: 'wattle_panel', shape: toYUp(wattle), color: [0.15, 0.078, 0.035, 1.0], metalness: 0.02, roughness: 0.88 },
      { name: 'seabed_rock', shape: toYUp(rock), color: [0.22, 0.24, 0.26, 1.0], metalness: 0.04, roughness: 0.90 },
    ],
    path.join(OUT_DIR, 'weir_parts.glb'),
    { tolerance: 0.01, angularTolerance: 0.18 },
  );

  console.log('Generated fischwehr Replicad CAD parts in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
