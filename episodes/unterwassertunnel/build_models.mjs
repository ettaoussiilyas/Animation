import path from 'node:path';
import {
  initCAD,
  exportShapesToGLB,
  makeChamferedBox,
  makeCorrugatedWall,
} from '../../scripts/cad_helpers.mjs';

const r = await initCAD();
const OUT_DIR = path.resolve('episodes/unterwassertunnel/models');
const toYUp = (shape) => shape.rotate(-90, [0, 0, 0], [1, 0, 0]);

// 1. Spundwand (Corrugated Steel Sheet Pile Wall + Bolted Top Capping Beam)
{
  const sheet = toYUp(makeCorrugatedWall(r, 14, 0.34, 0.16, 4.2, 0.045));
  const cap = makeChamferedBox(r, 4.9, 0.24, 0.28, 0.03).translate([0, 4.2, 0.08]);
  await exportShapesToGLB([
    { name: 'sheet_piles', shape: sheet, color: [0.55, 0.52, 0.48, 1], metalness: 0.72, roughness: 0.48 },
    { name: 'cap_beam', shape: cap, color: [0.20, 0.24, 0.30, 1], metalness: 0.80, roughness: 0.34 },
  ], path.join(OUT_DIR, 'spundwand.glb'));
}

// 2. Querstreben (Heavy Industrial Yellow-Orange I-Beam Cross-Braces)
{
  const buildBrace = (xPos, yPos) => {
    const web = makeChamferedBox(r, 0.10, 0.34, 3.65, 0.015).translate([xPos, yPos, 0]);
    const topFlange = makeChamferedBox(r, 0.28, 0.07, 3.68, 0.012).translate([xPos, yPos + 0.15, 0]);
    const botFlange = makeChamferedBox(r, 0.28, 0.07, 3.68, 0.012).translate([xPos, yPos - 0.15, 0]);
    const plateF = makeChamferedBox(r, 0.42, 0.46, 0.08, 0.015).translate([xPos, yPos, 1.82]);
    const plateB = makeChamferedBox(r, 0.42, 0.46, 0.08, 0.015).translate([xPos, yPos, -1.82]);
    return web.fuse(topFlange).fuse(botFlange).fuse(plateF).fuse(plateB);
  };
  const combined = buildBrace(-1.5, 0).fuse(buildBrace(0, 0)).fuse(buildBrace(1.5, 0));
  await exportShapesToGLB([
    { name: 'cross_braces', shape: combined, color: [0.92, 0.62, 0.10, 1], metalness: 0.55, roughness: 0.34 },
  ], path.join(OUT_DIR, 'querstreben.glb'));
}

// 3. Tunnelsegment (Textured Concrete Cutaway Box + EPDM Rubber Gasket + Asphalt Deck + LEDs)
{
  const floor = makeChamferedBox(r, 4.9, 0.26, 3.1, 0.03).translate([0, 0.13, 0]);
  const backWall = makeChamferedBox(r, 4.9, 1.85, 0.28, 0.03).translate([0, 1.06, -1.41]);
  const roof = makeChamferedBox(r, 4.9, 0.28, 3.1, 0.03).translate([0, 2.01, 0]);
  // Add structural exterior ribs on concrete roof for depth
  let concrete = floor.fuse(backWall).fuse(roof);
  for (const rx of [-1.8, -0.6, 0.6, 1.8]) {
    concrete = concrete.fuse(makeChamferedBox(r, 0.16, 0.10, 3.04, 0.02).translate([rx, 2.18, 0]));
  }

  const gasketLeft = makeChamferedBox(r, 0.22, 2.24, 3.18, 0.04).translate([-2.36, 1.07, 0])
    .cut(makeChamferedBox(r, 0.34, 1.60, 2.70, 0.02).translate([-2.36, 1.07, 0.18]));
  const gasketRight = makeChamferedBox(r, 0.22, 2.24, 3.18, 0.04).translate([2.36, 1.07, 0])
    .cut(makeChamferedBox(r, 0.34, 1.60, 2.70, 0.02).translate([2.36, 1.07, 0.18]));
  const gaskets = gasketLeft.fuse(gasketRight);

  const asphalt = makeChamferedBox(r, 4.86, 0.08, 2.62, 0.01).translate([0, 0.29, 0.12]);
  const ledStrip = makeChamferedBox(r, 4.65, 0.07, 0.10, 0.01).translate([0, 1.82, -1.20]);

  await exportShapesToGLB([
    { name: 'concrete_shell', shape: concrete, color: [0.74, 0.76, 0.78, 1], metalness: 0.04, roughness: 0.85 },
    { name: 'rubber_gasket', shape: gaskets, color: [0.07, 0.08, 0.09, 1], metalness: 0.05, roughness: 0.72 },
    { name: 'asphalt_deck', shape: asphalt, color: [0.28, 0.29, 0.31, 1], metalness: 0.04, roughness: 0.90 },
    { name: 'led_strip', shape: ledStrip, color: [1.0, 0.86, 0.45, 1], metalness: 0.0, roughness: 0.20 },
  ], path.join(OUT_DIR, 'tunnelsegment.glb'));
}

// 4. Detailed Modern Sedan (Sculpted body + recessed dark cabin + bumpers + wheels + chrome rims + headlights/taillights)
{
  const body = r.draw([-0.96, 0.17])
    .lineTo([0.96, 0.17])
    .lineTo([0.98, 0.40])
    .lineTo([0.52, 0.56])
    .lineTo([0.20, 0.86])
    .lineTo([-0.48, 0.86])
    .lineTo([-0.84, 0.56])
    .lineTo([-0.98, 0.42])
    .close()
    .sketchOnPlane('XY')
    .extrude(0.84)
    .translate([0, 0, -0.42])
    .fillet(0.045);

  const glass = makeChamferedBox(r, 0.78, 0.23, 0.76, 0.03).translate([-0.14, 0.71, 0]);
  const bumpers = makeChamferedBox(r, 0.10, 0.12, 0.82, 0.02).translate([0.95, 0.23, 0])
    .fuse(makeChamferedBox(r, 0.10, 0.12, 0.82, 0.02).translate([-0.95, 0.23, 0]));

  const makeTire = (wx, wz) => r.makeCylinder(0.19, 0.14).translate([wx, 0.19, wz - 0.07]);
  const makeRim = (wx, wz) => r.makeCylinder(0.11, 0.16).translate([wx, 0.19, wz - 0.08]);
  const tires = makeTire(-0.56, -0.41).fuse(makeTire(0.56, -0.41))
    .fuse(makeTire(-0.56, 0.41)).fuse(makeTire(0.56, 0.41));
  const rims = makeRim(-0.56, -0.41).fuse(makeRim(0.56, -0.41))
    .fuse(makeRim(-0.56, 0.41)).fuse(makeRim(0.56, 0.41));

  const headlights = makeChamferedBox(r, 0.05, 0.08, 0.18, 0.01).translate([0.95, 0.39, 0.26])
    .fuse(makeChamferedBox(r, 0.05, 0.08, 0.18, 0.01).translate([0.95, 0.39, -0.26]));
  const taillights = makeChamferedBox(r, 0.05, 0.08, 0.18, 0.01).translate([-0.95, 0.42, 0.26])
    .fuse(makeChamferedBox(r, 0.05, 0.08, 0.18, 0.01).translate([-0.95, 0.42, -0.26]));

  await exportShapesToGLB([
    { name: 'car_body', shape: body, color: [0.12, 0.38, 0.84, 1], metalness: 0.52, roughness: 0.18 },
    { name: 'car_glass', shape: glass, color: [0.04, 0.08, 0.14, 1], metalness: 0.20, roughness: 0.06 },
    { name: 'car_bumpers', shape: bumpers, color: [0.12, 0.13, 0.15, 1], metalness: 0.15, roughness: 0.65 },
    { name: 'car_wheels', shape: tires, color: [0.06, 0.06, 0.07, 1], metalness: 0.08, roughness: 0.82 },
    { name: 'car_rims', shape: rims, color: [0.78, 0.80, 0.84, 1], metalness: 0.90, roughness: 0.18 },
    { name: 'car_lights', shape: headlights, color: [1.0, 0.96, 0.80, 1], metalness: 0.0, roughness: 0.12 },
    { name: 'car_taillights', shape: taillights, color: [0.92, 0.10, 0.10, 1], metalness: 0.0, roughness: 0.20 },
  ], path.join(OUT_DIR, 'car.glb'));
}

// 5. Detailed Cargo Container Ship (Red lower hull + Navy upper hull + Bridge + Containers)
{
  const lowerHull = r.draw([-1.65, -0.50])
    .lineTo([1.00, -0.50])
    .lineTo([1.68, 0.0])
    .lineTo([1.00, 0.50])
    .lineTo([-1.65, 0.50])
    .close()
    .sketchOnPlane('XZ')
    .extrude(0.30)
    .translate([0, 0.30, 0]);

  const upperHull = r.draw([-1.68, -0.54])
    .lineTo([1.06, -0.54])
    .lineTo([1.78, 0.0])
    .lineTo([1.06, 0.54])
    .lineTo([-1.68, 0.54])
    .close()
    .sketchOnPlane('XZ')
    .extrude(0.38)
    .translate([0, 0.68, 0])
    .fillet(0.04);

  const deckHouse = makeChamferedBox(r, 0.56, 0.68, 0.84, 0.03).translate([-1.20, 1.00, 0]);
  const bridgeVisor = makeChamferedBox(r, 0.20, 0.14, 0.88, 0.015).translate([-1.00, 1.24, 0]);
  const contRed = makeChamferedBox(r, 0.95, 0.34, 0.42, 0.02).translate([0.25, 0.84, -0.23])
    .fuse(makeChamferedBox(r, 0.85, 0.34, 0.42, 0.02).translate([-0.20, 1.18, 0.23]));
  const contTeal = makeChamferedBox(r, 0.95, 0.34, 0.42, 0.02).translate([0.25, 0.84, 0.23])
    .fuse(makeChamferedBox(r, 0.85, 0.34, 0.42, 0.02).translate([0.25, 1.18, -0.23]));

  await exportShapesToGLB([
    { name: 'ship_keel', shape: lowerHull, color: [0.58, 0.12, 0.10, 1], metalness: 0.20, roughness: 0.55 },
    { name: 'ship_hull', shape: upperHull, color: [0.09, 0.14, 0.22, 1], metalness: 0.28, roughness: 0.48 },
    { name: 'ship_bridge', shape: deckHouse, color: [0.88, 0.90, 0.92, 1], metalness: 0.06, roughness: 0.45 },
    { name: 'ship_glass', shape: bridgeVisor, color: [0.06, 0.12, 0.20, 1], metalness: 0.20, roughness: 0.10 },
    { name: 'containers_red', shape: contRed, color: [0.76, 0.20, 0.14, 1], metalness: 0.18, roughness: 0.56 },
    { name: 'containers_teal', shape: contTeal, color: [0.06, 0.48, 0.54, 1], metalness: 0.18, roughness: 0.56 },
  ], path.join(OUT_DIR, 'ship.glb'));
}

// 6. Floating Construction Barge + Realistic Angled Lattice Crane + Blue Dewatering Pump Pipes
{
  const barge = makeChamferedBox(r, 5.6, 0.58, 2.5, 0.05).translate([0, 0.25, 0]);
  const bargeStripe = makeChamferedBox(r, 5.66, 0.14, 2.54, 0.02).translate([0, 0.44, 0]);
  const cab = makeChamferedBox(r, 1.25, 0.92, 0.98, 0.04).translate([-0.2, 1.02, 0]);
  const counterWeight = makeChamferedBox(r, 0.72, 0.78, 0.94, 0.03).translate([-0.92, 1.02, 0]);
  const cabGlass = makeChamferedBox(r, 0.36, 0.52, 0.78, 0.02).translate([0.36, 1.12, 0]);

  // Angled open-frame lattice crane boom (4 corner chords + cross rungs angled at 28 deg toward +X)
  let boom = makeChamferedBox(r, 0.08, 5.2, 0.08, 0.01).translate([0.22, 2.6, 0.22])
    .fuse(makeChamferedBox(r, 0.08, 5.2, 0.08, 0.01).translate([-0.22, 2.6, 0.22]))
    .fuse(makeChamferedBox(r, 0.08, 5.2, 0.08, 0.01).translate([0.22, 2.6, -0.22]))
    .fuse(makeChamferedBox(r, 0.08, 5.2, 0.08, 0.01).translate([-0.22, 2.6, -0.22]));
  for (let y = 0.45; y <= 4.9; y += 0.55) {
    boom = boom.fuse(makeChamferedBox(r, 0.50, 0.07, 0.50, 0.01).translate([0, y, 0]));
  }
  const angledBoom = boom.rotate(-28, [0, 0, 0], [0, 0, 1]).translate([0.25, 1.15, 0]);
  const hookBlock = makeChamferedBox(r, 0.36, 0.44, 0.36, 0.03).translate([2.65, 5.3, 0]);
  const cable = r.makeCylinder(0.025, 1.6).rotate(-90, [0, 0, 0], [1, 0, 0]).translate([2.65, 4.1, 0]);

  await exportShapesToGLB([
    { name: 'barge_hull', shape: barge, color: [0.14, 0.19, 0.26, 1], metalness: 0.38, roughness: 0.55 },
    { name: 'barge_trim', shape: bargeStripe, color: [0.85, 0.26, 0.14, 1], metalness: 0.25, roughness: 0.45 },
    { name: 'crane_yellow', shape: cab.fuse(angledBoom), color: [0.92, 0.66, 0.08, 1], metalness: 0.42, roughness: 0.34 },
    { name: 'crane_weight', shape: counterWeight, color: [0.22, 0.24, 0.28, 1], metalness: 0.65, roughness: 0.42 },
    { name: 'crane_glass', shape: cabGlass, color: [0.05, 0.10, 0.18, 1], metalness: 0.2, roughness: 0.08 },
    { name: 'crane_hook', shape: hookBlock.fuse(cable), color: [0.18, 0.20, 0.22, 1], metalness: 0.78, roughness: 0.30 },
  ], path.join(OUT_DIR, 'crane_barge.glb'));

  // Blue dewatering pump pipes (vertical riser + horizontal discharge elbow)
  const riser = toYUp(r.makeCylinder(0.14, 3.6));
  const elbow = makeChamferedBox(r, 0.28, 0.28, 1.5, 0.04).translate([0, 3.55, -0.65]);
  await exportShapesToGLB([
    { name: 'pump_pipe', shape: riser.fuse(elbow), color: [0.10, 0.42, 0.78, 1], metalness: 0.45, roughness: 0.35 },
  ], path.join(OUT_DIR, 'pump_pipe.glb'));
}

console.log('ALL REAL PBR-UV CAD GLBS BUILT OK');
