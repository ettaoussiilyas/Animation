/**
 * Replicad CAD builder for episodes/fischerboot (V2 — True Lofted Naval Hull & Trawler Details)
 * Outputs UV-mapped multi-material GLBs (Y-up in Three.js units):
 *   raft_deck.glb, raft_oars.glb, v_hull.glb, ballast_keel.glb,
 *   motor_rudder.glb, bulwark.glb, wheelhouse.glb, gantry_winch.glb
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox, makeHollowCylinder } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

/**
 * Create a continuous sculpted marine V-hull section between two Z elevations by lofting
 * 4 smooth YZ stations along X (stern -> aft -> fore -> sharp bow stem).
 */
function makeLoftedHullBand(r, stations) {
  const profiles = stations.map(([x, halfW, zTop, zMid, zKeel]) =>
    r.draw([-halfW * 0.94, zTop])
      .lineTo([-halfW, zMid])
      .smoothSplineTo([0, zKeel], { endTangent: [1, -0.08] })
      .smoothSplineTo([halfW, zMid], { startTangent: [1, 0.08] })
      .lineTo([halfW * 0.94, zTop])
      .close()
      .sketchOnPlane('YZ', x),
  );
  return profiles[0].loftWith(profiles.slice(1));
}

async function main() {
  const r = await initCAD();

  // 1. Raft Deck (base prototype at t=0; nests inside the lofted V-hull pocket)
  const plankItems = [];
  const plankCount = 6;
  const plankW = 0.116;
  const plankPitch = 0.126;
  const yStart = -((plankCount - 1) * plankPitch) / 2;
  for (let i = 0; i < plankCount; i++) {
    const py = yStart + i * plankPitch;
    const plank = makeChamferedBox(r, 1.84, plankW, 0.070, 0.010).translate([-0.08, py, 0.085]);
    plankItems.push({
      name: `raft_plank_${i}`,
      shape: toYUp(plank),
      color: i % 2 === 0 ? [0.48, 0.28, 0.13, 1.0] : [0.42, 0.24, 0.11, 1.0],
      metalness: 0.04,
      roughness: 0.72,
    });
  }
  for (const bx of [-0.76, -0.08, 0.60]) {
    const beam = makeChamferedBox(r, 0.08, 0.74, 0.055, 0.008).translate([bx, 0, 0.022]);
    plankItems.push({
      name: `raft_crossbeam_${bx}`,
      shape: toYUp(beam),
      color: [0.18, 0.10, 0.05, 1.0],
      metalness: 0.05,
      roughness: 0.80,
    });
  }
  for (const side of [-1, 1]) {
    const oarlock = makeHollowCylinder(r, 0.032, 0.016, 0.085, 0.004).translate([-0.14, side * 0.39, 0.115]);
    plankItems.push({
      name: `oarlock_${side > 0 ? 'sb' : 'pt'}`,
      shape: toYUp(oarlock),
      color: [0.76, 0.56, 0.18, 1.0],
      metalness: 0.85,
      roughness: 0.28,
    });
  }
  await exportShapesToGLB(plankItems, path.join(OUT_DIR, 'raft_deck.glb'));

  // 2. Sculpted One-Piece Ash Hand Oar (continuous shaft + tapered paddle blade)
  const oarShaft = r.makeCylinder(0.018, 1.24)
    .rotate(-90, [0, 0, 0], [1, 0, 0])
    .translate([0, -0.28, 0]);
  const oarBlade = makeChamferedBox(r, 0.10, 0.38, 0.018, 0.005)
    .translate([0, 0.96, 0]);
  const oarHandle = makeChamferedBox(r, 0.042, 0.16, 0.042, 0.009)
    .translate([0, -0.22, 0]);
  const singleOar = oarShaft.fuse(oarBlade).fuse(oarHandle).rotate(-22, [0, 0, 0], [1, 0, 0]);
  await exportShapesToGLB(
    [{ name: 'hand_oar', shape: toYUp(singleOar), color: [0.58, 0.38, 0.18, 1.0], metalness: 0.04, roughness: 0.62 }],
    path.join(OUT_DIR, 'raft_oars.glb'),
  );

  // 3. True Lofted Naval V-Hull (smooth continuous curves, zero brick steps!)
  const deckPocket = r.makeBaseBox(1.90, 0.82, 0.26).translate([-0.08, 0, 0.15]);

  // Full smooth lofted hull outer shell (stern transom x=-1.28 to sharp flared stem x=+1.64)
  const fullHull = makeLoftedHullBand(r, [
    [-1.28, 0.54, 0.16, -0.02, -0.28],
    [-0.15, 0.62, 0.17, -0.03, -0.36],
    [0.82, 0.44, 0.21, 0.00, -0.29],
    [1.64, 0.035, 0.30, 0.08, -0.08],
  ]);

  // Split crisply by Z elevation planes (makeBaseBox spans 0..h along +Z, so translate sets bottom Z!)
  const cutLower = r.makeBaseBox(4.0, 2.0, 0.60).translate([0, 0, -0.66]);    // z in [-0.66, -0.06]
  const cutBoot = r.makeBaseBox(4.0, 2.0, 0.045).translate([0, 0, -0.06]);    // z in [-0.06, -0.015]
  const cutUpper = r.makeBaseBox(4.0, 2.0, 0.60).translate([0, 0, -0.015]);   // z in [-0.015, +0.585]

  const hullTopsides = fullHull.intersect(cutUpper).cut(deckPocket);
  const hullBoot = fullHull.intersect(cutBoot);
  const hullBottom = fullHull.intersect(cutLower);

  await exportShapesToGLB(
    [
      { name: 'hull_topsides', shape: toYUp(hullTopsides), color: [0.022, 0.09, 0.28, 1.0], metalness: 0.12, roughness: 0.42 },
      { name: 'hull_boot_stripe', shape: toYUp(hullBoot), color: [0.90, 0.92, 0.95, 1.0], metalness: 0.08, roughness: 0.30 },
      { name: 'hull_lower_v', shape: toYUp(hullBottom), color: [0.28, 0.016, 0.014, 1.0], metalness: 0.10, roughness: 0.46 },
    ],
    path.join(OUT_DIR, 'v_hull.glb'),
  );

  // 4. Swept Hydrodynamic NACA-Style Ballast Keel Fin + Torpedo Bulb (mounts under V-hull)
  const keelPlate = makeChamferedBox(r, 0.80, 0.14, 0.04, 0.010).translate([0.0, 0, -0.35]);
  // Swept trapezoidal foil fin extruded cleanly with chamfered leading/trailing edge
  const finFoil = r.draw([-0.34, 0])
    .smoothSplineTo([0.05, 0.045], { endTangent: [1, 0] })
    .smoothSplineTo([0.42, 0], { endTangent: [0.6, -1] })
    .smoothSplineTo([0.05, -0.045], { endTangent: [-1, 0] })
    .smoothSplineTo([-0.34, 0], { endTangent: [-0.6, 1] })
    .close()
    .sketchOnPlane('XY')
    .extrude(0.46)
    .translate([0, 0, -0.80]);
  const bulbR = 0.092;
  const bulbCyl = r.makeCylinder(bulbR, 0.64).rotate(90, [0, 0, 0], [0, 1, 0]).translate([-0.30, 0, -0.83]);
  const bulbNose = r.makeSphere(bulbR).translate([0.34, 0, -0.83]);
  const bulbTail = r.makeSphere(bulbR).translate([-0.30, 0, -0.83]);
  const keelBulb = bulbCyl.fuse(bulbNose).fuse(bulbTail);

  const keelItems = [
    { name: 'keel_flange', shape: toYUp(keelPlate), color: [0.035, 0.040, 0.050, 1.0], metalness: 0.84, roughness: 0.30 },
    { name: 'keel_fin', shape: toYUp(finFoil), color: [0.030, 0.035, 0.045, 1.0], metalness: 0.86, roughness: 0.32 },
    { name: 'keel_bulb', shape: toYUp(keelBulb), color: [0.42, 0.032, 0.020, 1.0], metalness: 0.55, roughness: 0.28 },
  ];
  for (const bx of [-0.26, -0.06, 0.14, 0.32]) {
    const bolt = r.makeCylinder(0.018, 0.055).translate([bx, 0, -0.38]);
    keelItems.push({ name: `keel_bolt_${bx}`, shape: toYUp(bolt), color: [0.85, 0.88, 0.90, 1.0], metalness: 0.92, roughness: 0.20 });
  }
  await exportShapesToGLB(keelItems, path.join(OUT_DIR, 'ballast_keel.glb'));

  // 5. Stern Transom Mount, Inclined Stainless Shaft, Strut & Rudder Skeg (mates to CC0 outboard_motor + brass_propeller!)
  const engineBlock = makeChamferedBox(r, 0.22, 0.28, 0.22, 0.02).translate([-0.94, 0, 0.23]);
  const clampBracket = makeChamferedBox(r, 0.14, 0.22, 0.16, 0.012).translate([-1.28, 0, 0.18]);
  const shaft = r.makeCylinder(0.024, 0.72)
    .rotate(-90 - 20, [0, 0, 0], [0, 1, 0])
    .translate([-0.86, 0, -0.15]);
  const strutBoss = r.makeCylinder(0.042, 0.16)
    .rotate(-90 - 20, [0, 0, 0], [0, 1, 0])
    .translate([-1.24, 0, -0.29]);
  const rudderStock = r.makeCylinder(0.020, 0.54).translate([-1.60, 0, -0.45]);
  const rudderBlade = makeChamferedBox(r, 0.22, 0.032, 0.36, 0.012).translate([-1.68, 0, -0.33]);

  await exportShapesToGLB(
    [
      { name: 'gearbox_housing', shape: toYUp(engineBlock), color: [0.08, 0.10, 0.13, 1.0], metalness: 0.80, roughness: 0.34 },
      { name: 'transom_clamp', shape: toYUp(clampBracket), color: [0.14, 0.16, 0.20, 1.0], metalness: 0.85, roughness: 0.28 },
      { name: 'prop_shaft', shape: toYUp(shaft), color: [0.80, 0.84, 0.88, 1.0], metalness: 0.92, roughness: 0.18 },
      { name: 'shaft_strut', shape: toYUp(strutBoss), color: [0.72, 0.56, 0.20, 1.0], metalness: 0.86, roughness: 0.28 },
      { name: 'rudder_stock', shape: toYUp(rudderStock), color: [0.80, 0.84, 0.88, 1.0], metalness: 0.88, roughness: 0.22 },
      { name: 'rudder_blade', shape: toYUp(rudderBlade), color: [0.36, 0.024, 0.020, 1.0], metalness: 0.22, roughness: 0.42 },
    ],
    path.join(OUT_DIR, 'motor_rudder.glb'),
  );

  // 6. Seamless Curved Flared Bulwark + Scupper Drain Slots (Speigatten) + Mahogany Cap Rail
  const outerBul = makeLoftedHullBand(r, [
    [-1.28, 0.54, 0.46, 0.28, 0.14],
    [-0.15, 0.62, 0.46, 0.28, 0.14],
    [0.82, 0.46, 0.52, 0.32, 0.16],
    [1.64, 0.045, 0.64, 0.42, 0.22],
  ]);
  const innerBul = makeLoftedHullBand(r, [
    [-1.24, 0.47, 0.52, 0.30, 0.10],
    [-0.15, 0.55, 0.52, 0.30, 0.10],
    [0.80, 0.39, 0.58, 0.34, 0.12],
    [1.54, 0.015, 0.68, 0.42, 0.18],
  ]);
  let bulwarkShell = outerBul.cut(innerBul);
  for (const sx of [-0.62, -0.14, 0.34]) {
    const slot = r.makeBaseBox(0.18, 1.44, 0.075).translate([sx, 0, 0.18]);
    bulwarkShell = bulwarkShell.cut(slot);
  }
  const outerRail = makeLoftedHullBand(r, [
    [-1.29, 0.56, 0.49, 0.47, 0.45],
    [-0.15, 0.64, 0.49, 0.47, 0.45],
    [0.82, 0.48, 0.55, 0.53, 0.51],
    [1.65, 0.055, 0.67, 0.65, 0.63],
  ]);
  const innerRail = makeLoftedHullBand(r, [
    [-1.23, 0.46, 0.54, 0.47, 0.40],
    [-0.15, 0.54, 0.54, 0.47, 0.40],
    [0.80, 0.38, 0.60, 0.53, 0.46],
    [1.53, 0.012, 0.70, 0.64, 0.58],
  ]);
  const capRail = outerRail.cut(innerRail);

  await exportShapesToGLB(
    [
      { name: 'bulwark_wall', shape: toYUp(bulwarkShell), color: [0.025, 0.10, 0.30, 1.0], metalness: 0.12, roughness: 0.42 },
      { name: 'bulwark_cap_rail', shape: toYUp(capRail), color: [0.34, 0.14, 0.04, 1.0], metalness: 0.06, roughness: 0.54 },
    ],
    path.join(OUT_DIR, 'bulwark.glb'),
  );

  // 7. Forward-Raked Trawler Wheelhouse + Bridge Glass + Radar Arch & Nav Mast
  const cabinBase = makeChamferedBox(r, 0.66, 0.72, 0.54, 0.028).translate([0.46, 0, 0.38]);
  // Forward-leaning trawler bridge upper section
  const b1 = r.draw([-0.34, -0.34]).lineTo([0.34, -0.34]).lineTo([0.34, 0.34]).lineTo([-0.34, 0.34]).close().sketchOnPlane('XY', 0.62);
  const b2 = r.draw([-0.32, -0.33]).lineTo([0.40, -0.33]).lineTo([0.40, 0.33]).lineTo([-0.32, 0.33]).close().sketchOnPlane('XY', 1.04);
  const upperBridge = b1.loftWith([b2]).translate([0.46, 0, 0]);
  const winCut = r.makeBaseBox(0.76, 0.78, 0.32).translate([0.52, 0, 0.84]);
  const cabinBody = cabinBase.fuse(upperBridge.cut(winCut));

  const pillarItems = [];
  for (const px of [0.16, 0.78]) {
    for (const py of [-0.32, 0.32]) {
      const post = makeChamferedBox(r, 0.055, 0.055, 0.44, 0.008).translate([px, py, 0.84]);
      pillarItems.push(post);
    }
  }
  let pillars = pillarItems[0];
  for (let i = 1; i < pillarItems.length; i++) pillars = pillars.fuse(pillarItems[i]);
  const glassPane = makeChamferedBox(r, 0.62, 0.63, 0.34, 0.01).translate([0.48, 0, 0.84]);
  const roofVisor = makeChamferedBox(r, 0.86, 0.82, 0.055, 0.015).translate([0.52, 0, 1.06]);
  const roofCoaming = makeChamferedBox(r, 0.74, 0.70, 0.04, 0.008).translate([0.48, 0, 1.10]);
  const radarDome = r.makeCylinder(0.11, 0.09).translate([0.62, 0, 1.12]);
  const radarMast = r.makeCylinder(0.022, 0.44).translate([0.38, 0, 1.08]);
  const crossYard = makeChamferedBox(r, 0.036, 0.44, 0.026, 0.006).translate([0.38, 0, 1.40]);
  const portLight = r.makeSphere(0.034).translate([0.38, -0.21, 1.43]);
  const starLight = r.makeSphere(0.034).translate([0.38, 0.21, 1.43]);
  const topAnchorLight = r.makeSphere(0.032).translate([0.38, 0, 1.54]);

  await exportShapesToGLB(
    [
      { name: 'wheelhouse_shell', shape: toYUp(cabinBody.fuse(pillars)), color: [0.88, 0.89, 0.91, 1.0], metalness: 0.08, roughness: 0.38 },
      { name: 'wheelhouse_glass', shape: toYUp(glassPane), color: [0.06, 0.18, 0.28, 0.65], metalness: 0.25, roughness: 0.06 },
      { name: 'wheelhouse_roof', shape: toYUp(roofVisor.fuse(roofCoaming)), color: [0.68, 0.14, 0.03, 1.0], metalness: 0.14, roughness: 0.34 },
      { name: 'radar_dome', shape: toYUp(radarDome), color: [0.92, 0.94, 0.96, 1.0], metalness: 0.15, roughness: 0.25 },
      { name: 'nav_mast', shape: toYUp(radarMast.fuse(crossYard)), color: [0.78, 0.81, 0.85, 1.0], metalness: 0.85, roughness: 0.24 },
      { name: 'nav_light_port', shape: toYUp(portLight), color: [0.95, 0.10, 0.08, 1.0], metalness: 0.1, roughness: 0.18 },
      { name: 'nav_light_starboard', shape: toYUp(starLight), color: [0.08, 0.90, 0.22, 1.0], metalness: 0.1, roughness: 0.18 },
      { name: 'nav_light_top', shape: toYUp(topAnchorLight), color: [1.0, 0.86, 0.42, 1.0], metalness: 0.1, roughness: 0.18 },
    ],
    path.join(OUT_DIR, 'wheelhouse.glb'),
  );

  // 8. Centered Stern A-Frame Trawler Gantry + Cross Gussets + Winch Drum
  const legL = r.makeCylinder(0.034, 1.02)
    .rotate(-14, [0, 0, 0], [0, 1, 0])
    .rotate(8, [0, 0, 0], [1, 0, 0])
    .translate([-1.14, -0.43, 0.36]);
  const legR = r.makeCylinder(0.034, 1.02)
    .rotate(-14, [0, 0, 0], [0, 1, 0])
    .rotate(-8, [0, 0, 0], [1, 0, 0])
    .translate([-1.14, 0.43, 0.36]);
  const crossBeam = makeChamferedBox(r, 0.10, 0.72, 0.08, 0.015).translate([-1.36, 0, 1.32]);
  const clevisArm = makeChamferedBox(r, 0.06, 0.08, 0.10, 0.008).translate([-1.36, 0, 1.26]);
  const pulleyWheel = r.makeCylinder(0.075, 0.05).rotate(90, [0, 0, 0], [1, 0, 0]).translate([-1.36, 0.025, 1.22]);
  const winchBase = makeChamferedBox(r, 0.20, 0.36, 0.18, 0.015).translate([-1.06, 0, 0.21]);
  const winchDrum = r.makeCylinder(0.08, 0.28).rotate(90, [0, 0, 0], [1, 0, 0]).translate([-1.06, 0.14, 0.34]);

  await exportShapesToGLB(
    [
      { name: 'gantry_frame', shape: toYUp(legL.fuse(legR).fuse(crossBeam).fuse(clevisArm)), color: [0.86, 0.42, 0.02, 1.0], metalness: 0.48, roughness: 0.32 },
      { name: 'gantry_pulley', shape: toYUp(pulleyWheel), color: [0.22, 0.25, 0.29, 1.0], metalness: 0.88, roughness: 0.24 },
      { name: 'winch_base', shape: toYUp(winchBase), color: [0.14, 0.17, 0.20, 1.0], metalness: 0.78, roughness: 0.38 },
      { name: 'winch_drum', shape: toYUp(winchDrum), color: [0.70, 0.50, 0.14, 1.0], metalness: 0.82, roughness: 0.30 },
    ],
    path.join(OUT_DIR, 'gantry_winch.glb'),
  );

  console.log('Generated V2 Lofted Fischerboot CAD GLBs in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
