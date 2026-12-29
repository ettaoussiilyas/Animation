/**
 * Replicad CAD builder for episodes/wasserfilter (V2 — 1-Part-Per-Step & Real Organic Stones/Chunks)
 * Emits:
 *   filter_bottle.glb, cloth_plug.glb, sand_bed.glb, kettle_stand.glb
 * (Note: charcoal chunks & river pebbles are built as true individual varied 3D stone/chunk clusters in Three.js!)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox, makeHollowCylinder } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

function makeFrontCutBox(r) {
  return r.makeBaseBox(0.80, 0.45, 2.0).translate([0, -0.225, 0]);
}

async function main() {
  const r = await initCAD();
  const frontCut = makeFrontCutBox(r);

  // 1. Tripod Wood Stand + Inverted Cutaway Clear Plastic Bottle (Z = 0 .. 1.30)
  const legItems = [];
  for (let i = 0; i < 3; i++) {
    const ang = (i * 120) + 60;
    const rad = 0.255;
    const lx = Math.cos((ang * Math.PI) / 180) * rad;
    const ly = Math.sin((ang * Math.PI) / 180) * rad;
    legItems.push(r.makeCylinder(0.018, 0.48).translate([lx, ly, 0]));
  }
  let stand = makeHollowCylinder(r, 0.27, 0.22, 0.04, 0.008).translate([0, 0, 0.46]);
  for (const leg of legItems) stand = stand.fuse(leg);

  const upperTube = makeHollowCylinder(r, 0.225, 0.205, 0.72, 0.004).translate([0, 0, 0.56]).cut(frontCut);
  const neckOuter1 = r.drawCircle(0.225).sketchOnPlane('XY', 0.56);
  const neckOuter2 = r.drawCircle(0.068).sketchOnPlane('XY', 0.38);
  const neckInner1 = r.drawCircle(0.205).sketchOnPlane('XY', 0.565);
  const neckInner2 = r.drawCircle(0.052).sketchOnPlane('XY', 0.375);
  const funnelShell = neckOuter1.loftWith([neckOuter2]).cut(neckInner1.loftWith([neckInner2])).cut(frontCut);
  const spoutCollar = makeHollowCylinder(r, 0.078, 0.052, 0.04, 0.005).translate([0, 0, 0.35]).cut(frontCut);

  await exportShapesToGLB(
    [
      { name: 'wood_tripod_stand', shape: toYUp(stand), color: [0.32, 0.14, 0.04, 1.0], metalness: 0.05, roughness: 0.74 },
      { name: 'bottle_wall', shape: toYUp(upperTube.fuse(funnelShell).fuse(spoutCollar)), color: [0.65, 0.88, 0.98, 0.34], metalness: 0.06, roughness: 0.08 },
    ],
    path.join(OUT_DIR, 'filter_bottle.glb'),
  );

  // 2. FirstTest: Cotton Cloth Neck Plug + Caught Leaves (Z = 0.42 .. 0.51)
  const clothDisc = r.makeCylinder(0.15, 0.06).translate([0, 0, 0.44]).chamfer(0.015);
  const tieBand = makeHollowCylinder(r, 0.082, 0.068, 0.025, 0.004).translate([0, 0, 0.385]);
  const leaf1 = makeChamferedBox(r, 0.08, 0.045, 0.008, 0.002).rotate(22, [0, 0, 0], [0, 0, 1]).translate([-0.03, 0.02, 0.508]);
  const leaf2 = makeChamferedBox(r, 0.07, 0.04, 0.008, 0.002).rotate(-35, [0, 0, 0], [0, 0, 1]).translate([0.04, -0.02, 0.515]);

  await exportShapesToGLB(
    [
      { name: 'cotton_cloth', shape: toYUp(clothDisc), color: [0.42, 0.36, 0.28, 1.0], metalness: 0.02, roughness: 0.92 },
      { name: 'cloth_tie', shape: toYUp(tieBand), color: [0.30, 0.14, 0.05, 1.0], metalness: 0.02, roughness: 0.85 },
      { name: 'trapped_leaves', shape: toYUp(leaf1.fuse(leaf2)), color: [0.24, 0.11, 0.03, 1.0], metalness: 0.02, roughness: 0.78 },
    ],
    path.join(OUT_DIR, 'cloth_plug.glb'),
  );

  // 3. Step 1 (feinsand): Organic Lofted Mounded Fine Sand Bed (Z = 0.50 .. 0.69, zero sharp hockey-puck seam!)
  const sBase = r.drawCircle(0.198).sketchOnPlane('XY', 0.50);
  const sMid = r.drawCircle(0.200).sketchOnPlane('XY', 0.65);
  const sTop = r.drawCircle(0.155).sketchOnPlane('XY', 0.685);
  const sPeak = r.drawCircle(0.05).sketchOnPlane('XY', 0.70);
  const sandMound = sBase.loftWith([sMid, sTop, sPeak]);

  await exportShapesToGLB(
    [{ name: 'fine_sand_bed', shape: toYUp(sandMound), color: [0.68, 0.52, 0.26, 1.0], metalness: 0.02, roughness: 0.90 }],
    path.join(OUT_DIR, 'sand_bed.glb'),
  );

  // 4. Step 4: Iron Fire Grate Stand over the Campfire
  const grateRing = makeHollowCylinder(r, 0.24, 0.19, 0.024, 0.004).translate([0, 0, 0.22]);
  let grate = grateRing;
  for (let i = 0; i < 4; i++) {
    const a = (i * 90 + 45) * (Math.PI / 180);
    const gx = Math.cos(a) * 0.22;
    const gy = Math.sin(a) * 0.22;
    grate = grate.fuse(r.makeCylinder(0.012, 0.23).translate([gx, gy, 0]));
  }
  const crossBar1 = makeChamferedBox(r, 0.42, 0.018, 0.018, 0.003).translate([0, 0, 0.232]);
  const crossBar2 = makeChamferedBox(r, 0.018, 0.42, 0.018, 0.003).translate([0, 0, 0.232]);
  grate = grate.fuse(crossBar1).fuse(crossBar2);

  await exportShapesToGLB(
    [{ name: 'kettle_fire_grate', shape: toYUp(grate), color: [0.05, 0.055, 0.065, 1.0], metalness: 0.82, roughness: 0.45 }],
    path.join(OUT_DIR, 'kettle_stand.glb'),
  );

  console.log('Generated V2 1-part-per-step Wasserfilter CAD GLBs in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
