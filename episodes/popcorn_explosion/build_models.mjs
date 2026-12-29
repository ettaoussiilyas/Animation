/**
 * Replicad CAD builder for episodes/popcorn_explosion (Wissenssnack — Why Popcorn Explodes)
 * Emits episodes/popcorn_explosion/models/popcorn_parts.glb:
 *   - skillet_pan: Heavy chamfered dark cast-iron skillet pan with riveted handle
 *   - kernel_shell_back: Rear cutaway half of hard glossy corn pericarp (outer hull)
 *   - kernel_shell_front: Removable front cutaway half (opens in Step 1 to reveal interior!)
 *   - kernel_cap_left / kernel_cap_right: Fracture halves that split dramatically at 180 °C explosion!
 *   - starch_core: Dense internal corn endosperm core sitting snugly inside pericarp
 *   - popcorn_floret: Sculpted multi-lobed organic puffed white popcorn cloud (~3.1x radius / ~30x volume!)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

/** Organic lofted teardrop corn kernel built from 9 smooth cosine-eased Z-cross-sections (Z: 0..0.34m) */
function buildLoftedKernel(r, scale = 1.0) {
  const s = scale;
  const levels = [
    { z: 0.00 * s, rx: 0.024 * s, ry: 0.018 * s },
    { z: 0.03 * s, rx: 0.068 * s, ry: 0.050 * s },
    { z: 0.08 * s, rx: 0.112 * s, ry: 0.082 * s },
    { z: 0.14 * s, rx: 0.136 * s, ry: 0.100 * s },
    { z: 0.20 * s, rx: 0.140 * s, ry: 0.104 * s },
    { z: 0.26 * s, rx: 0.130 * s, ry: 0.096 * s },
    { z: 0.30 * s, rx: 0.104 * s, ry: 0.078 * s },
    { z: 0.33 * s, rx: 0.064 * s, ry: 0.048 * s },
    { z: 0.345 * s, rx: 0.022 * s, ry: 0.017 * s },
  ];
  const makeEllipseWire = ({ z, rx, ry }) => {
    const N = 48;
    const pen = r.draw([rx, 0]);
    for (let i = 1; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      pen.lineTo([rx * Math.cos(a), ry * Math.sin(a)]);
    }
    return pen.close().sketchOnPlane('XY', z);
  };
  const wires = levels.map(makeEllipseWire);
  return wires[0].loftWith(wires.slice(1));
}

async function main() {
  const r = await initCAD();

  // 1. Cast-Iron Skillet Pan (base Y = 0..0.09m, pan radius 1.15m)
  const panOuter = r.makeCylinder(1.18, 0.14, [0, 0, -0.05], [0, 0, 1]);
  const panInner = r.makeCylinder(1.06, 0.12, [0, 0, 0.005], [0, 0, 1]);
  const handle = makeChamferedBox(r, 0.95, 0.16, 0.05, 0.014).translate([1.56, 0, 0.065]);
  const skilletPan = panOuter.cut(panInner).fuse(handle);

  // 2. Outer Hard Pericarp Shell (`kernelOuter - kernelInner`), sliced cleanly front/back & left/right halves!
  const outerWhole = buildLoftedKernel(r, 1.0);
  const innerCavity = buildLoftedKernel(r, 0.85).translate([0, 0, 0.025]);
  const hollowShell = outerWhole.cut(innerCavity);

  // Remember toYUp: Y_cad -> -Z_three, so front half facing viewer is -Y_cad (Y_cad < 0)
  const frontMask = r.makeBaseBox(0.50, 0.25, 0.50).translate([0, -0.125, -0.04]);
  const backMask = r.makeBaseBox(0.50, 0.25, 0.50).translate([0, 0.125, -0.04]);
  const shellFront = hollowShell.intersect(frontMask);
  const shellBackFull = hollowShell.intersect(backMask);

  const leftMask = r.makeBaseBox(0.25, 0.50, 0.50).translate([-0.125, 0, -0.04]);
  const rightMask = r.makeBaseBox(0.25, 0.50, 0.50).translate([0.125, 0, -0.04]);
  const shellCapLeft = shellBackFull.intersect(leftMask);
  const shellCapRight = shellBackFull.intersect(rightMask);

  // 3. Dense Internal Starch Core (also cleanly split for cutaway vs closed kernel!)
  const starchCore = innerCavity.intersect(backMask);
  const starchFront = innerCavity.intersect(frontMask);

  // 4. Sculpted Multi-Lobed Fluffy Butterfly Popcorn Cloud (~3.0x diameter -> ~27-30x volume!)
  // Mix of crisp wing clusters + small cauliflower-like puffed buds for authentic food macro detail
  const lobes = [
    [0.00, 0.00, 0.21, 0.145],
    [-0.14, 0.04, 0.25, 0.11],
    [-0.23, 0.07, 0.28, 0.078],
    [-0.18, -0.05, 0.20, 0.085],
    [0.15, -0.03, 0.24, 0.115],
    [0.24, -0.06, 0.27, 0.082],
    [0.19, 0.07, 0.21, 0.082],
    [0.02, 0.14, 0.24, 0.105],
    [0.05, 0.22, 0.28, 0.074],
    [-0.04, -0.14, 0.23, 0.108],
    [-0.08, -0.22, 0.27, 0.072],
    [0.03, 0.02, 0.34, 0.12],
    [-0.08, 0.09, 0.39, 0.084],
    [0.10, -0.07, 0.38, 0.082],
    [-0.12, -0.10, 0.33, 0.085],
    [0.12, 0.10, 0.32, 0.088],
    [0.00, 0.00, 0.08, 0.095], // downward "catapult starch leg" from Virot & Ponomarenko 2015!
    [0.03, 0.02, 0.03, 0.062],
  ];
  let popcornFloret = null;
  for (const [lx, ly, lz, rad] of lobes) {
    const sp = r.makeSphere(rad).translate([lx, ly, lz]);
    popcornFloret = popcornFloret ? popcornFloret.fuse(sp) : sp;
  }

  await exportShapesToGLB(
    [
      { name: 'skillet_pan', shape: toYUp(skilletPan), color: [0.10, 0.11, 0.13, 1.0], metalness: 0.72, roughness: 0.38 },
      { name: 'shell_front', shape: toYUp(shellFront), color: [0.88, 0.56, 0.06, 1.0], metalness: 0.06, roughness: 0.22 },
      { name: 'shell_cap_left', shape: toYUp(shellCapLeft), color: [0.88, 0.56, 0.06, 1.0], metalness: 0.06, roughness: 0.22 },
      { name: 'shell_cap_right', shape: toYUp(shellCapRight), color: [0.88, 0.56, 0.06, 1.0], metalness: 0.06, roughness: 0.22 },
      { name: 'starch_core', shape: toYUp(starchCore), color: [0.96, 0.90, 0.68, 1.0], metalness: 0.02, roughness: 0.68 },
      { name: 'starch_front', shape: toYUp(starchFront), color: [0.96, 0.90, 0.68, 1.0], metalness: 0.02, roughness: 0.68 },
      { name: 'popcorn_floret', shape: toYUp(popcornFloret), color: [0.96, 0.95, 0.90, 1.0], metalness: 0.02, roughness: 0.85 },
    ],
    path.join(OUT_DIR, 'popcorn_parts.glb'),
    { tolerance: 0.002, angularTolerance: 0.08 },
  );

  console.log('Generated popcorn_explosion Replicad CAD parts in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
