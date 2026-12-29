/**
 * Replicad CAD builder for episodes/bewohnbare_erde (Wissenssnack — Why Humanity Clusters on 1% of Land)
 * Emits episodes/bewohnbare_erde/models/earth_sectors.glb:
 *   - base_tray: Dark anodized bevel ring base (radius 1.18m)
 *   - ocean_71: 71% (255.6 deg) Earth ocean cutaway sector
 *   - ice_desert_sect: ~29% of landmass (30.3 deg) glaciers, desert & alpine rock sector
 *   - farm_sect: ~48% of habitable land (35.6 deg) terraced agricultural fields sector
 *   - forest_sect: ~37% of habitable land (27.4 deg) woodland ground sector
 *   - river_coast_sect: ~15% of habitable land (11.1 deg) flat coastal plain & recessed river channel
 *   - city_skyline: Precision architectural skyline towers clustered inside the ~1% coastal/river urban strip
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

function deg2rad(d) {
  return (d * Math.PI) / 180;
}

function makeSectorPrism(r, degStart, degEnd, rIn, rOut, height, steps = 28) {
  const a0 = deg2rad(degStart);
  const a1 = deg2rad(degEnd);
  const pen = r.draw([rIn * Math.cos(a0), rIn * Math.sin(a0)]);
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (a1 - a0) * (i / steps);
    pen.lineTo([rOut * Math.cos(a), rOut * Math.sin(a)]);
  }
  if (rIn > 0.005) {
    for (let i = steps; i >= 0; i--) {
      const a = a0 + (a1 - a0) * (i / steps);
      pen.lineTo([rIn * Math.cos(a), rIn * Math.sin(a)]);
    }
  }
  const shape = pen.close().sketchOnPlane('XY', 0).extrude(height);
  return shape;
}

async function main() {
  const r = await initCAD();

  // Exact proportional angles summing to 360 deg:
  // Ocean = 71.0% -> 255.6 deg (-127.8 .. +127.8? Keep Land front-facing around -90 deg = +Z_three!)
  // Remember toYUp: Y_cad -> -Z_three, so CAD angle -90 deg (0, -1) maps to +Z_three (front facing viewer)!
  // Let's center Land (104.4 deg total = 29%) right across front (+Z_three, CAD angles -142.2 .. -37.8)!
  // Sub-breakdown of 104.4 deg Land centered front:
  //   - ice_desert_sect: 30.3 deg (-142.2 .. -111.9)  [29% of 29% = 8.4% of Earth]
  //   - farm_sect:       35.6 deg (-111.9 .. -76.3)   [~48% of habitable land]
  //   - river_coast_sect:11.1 deg (-76.3  .. -65.2)   [coastal/river plain + 1% city hub right near front!]
  //   - forest_sect:     27.4 deg (-65.2  .. -37.8)   [37% of habitable land]
  //   - ocean_71:       255.6 deg (-37.8  .. +217.8)  [71% of Earth wrapping back & sides!]

  const outerDisk = r.makeCylinder(1.18, 0.045, [0, 0, -0.050], [0, 0, 1]);
  const innerRim = r.makeCylinder(1.11, 0.050, [0, 0, -0.052], [0, 0, 1]);
  const trayRing = outerDisk.cut(innerRim);
  const basePedestal = r.makeCylinder(1.14, 0.032, [0, 0, -0.055], [0, 0, 1]);
  const baseTray = trayRing.fuse(basePedestal);

  const ocean71 = makeSectorPrism(r, -37.8, 217.8, 0.02, 1.09, 0.11, 56);
  const iceDesertSect = makeSectorPrism(r, -142.2, -111.9, 0.02, 1.09, 0.145, 16);
  const farmSect = makeSectorPrism(r, -111.9, -76.3, 0.02, 1.09, 0.135, 18);
  const riverRaw = makeSectorPrism(r, -76.3, -65.2, 0.02, 1.09, 0.135, 10);
  // Carve sinuous diagonal river groove along angle -71.5 deg into coastal delta edge
  const riverCut = makeChamferedBox(r, 0.052, 0.88, 0.032, 0.004)
    .translate([0, 0.56, 0.125])
    .rotate(20, [0, 0, 0], [0, 0, 1]);
  const riverCoastSect = riverRaw.cut(riverCut);
  const forestSect = makeSectorPrism(r, -65.2, -37.8, 0.02, 1.09, 0.135, 16);

  // Jagged Alpine Mountain Peaks (`mountain_peaks` dark granite rock + `snow_caps` white glacier ridge) seated cleanly on ice_desert_sect!
  let mountainPeaks = null;
  let snowCaps = null;
  const peakSpecs = [
    { deg: -134, rad: 0.44, rBase: 0.085, h: 0.14 },
    { deg: -127, rad: 0.62, rBase: 0.105, h: 0.21 },
    { deg: -122, rad: 0.80, rBase: 0.095, h: 0.17 },
    { deg: -131, rad: 0.88, rBase: 0.080, h: 0.13 },
  ];
  for (let i = 0; i < peakSpecs.length; i++) {
    const p = peakSpecs[i];
    const ang = deg2rad(p.deg);
    const px = p.rad * Math.cos(ang);
    const py = p.rad * Math.sin(ang);
    const basePts = 5;
    const drawPoly = (radScale, zPlane, offsetA = 0) => {
      const pen = r.draw([px + p.rBase * radScale * Math.cos(offsetA), py + p.rBase * radScale * Math.sin(offsetA)]);
      for (let k = 1; k < basePts; k++) {
        const ka = offsetA + (k / basePts) * Math.PI * 2;
        const jit = 0.82 + ((k * 7 + i * 3) % 5) * 0.08;
        pen.lineTo([px + p.rBase * radScale * jit * Math.cos(ka), py + p.rBase * radScale * jit * Math.sin(ka)]);
      }
      return pen.close().sketchOnPlane('XY', zPlane);
    };
    const rockBot = drawPoly(1.0, 0.140, i * 0.4);
    const rockMid = drawPoly(0.42, 0.140 + p.h * 0.65, i * 0.4 + 0.18);
    const rockShape = rockBot.loftWith([rockMid]);
    mountainPeaks = mountainPeaks ? mountainPeaks.fuse(rockShape) : rockShape;

    const snowMid = drawPoly(0.44, 0.140 + p.h * 0.62, i * 0.4 + 0.18);
    const snowTip = drawPoly(0.05, 0.140 + p.h, i * 0.4 + 0.25);
    const snowShape = snowMid.loftWith([snowTip]);
    snowCaps = snowCaps ? snowCaps.fuse(snowShape) : snowShape;
  }

  // Clustered Architectural Skyscraper Skyline centered inside the ~1% urbanPad (0.095m radius at R=0.82, angle -70.2 deg)
  const midA = deg2rad(-70.2);
  const towerSpecs = [
    { dr: 0.00, da: 0.00, w: 0.036, d: 0.036, h: 0.24 },
    { dr: -0.042, da: -0.018, w: 0.028, d: 0.028, h: 0.17 },
    { dr: 0.038, da: 0.016, w: 0.030, d: 0.028, h: 0.19 },
    { dr: -0.055, da: 0.014, w: 0.024, d: 0.024, h: 0.13 },
    { dr: 0.050, da: -0.016, w: 0.025, d: 0.024, h: 0.15 },
    { dr: 0.012, da: 0.026, w: 0.022, d: 0.022, h: 0.11 },
  ];
  let citySkyline = null;
  for (const t of towerSpecs) {
    const rad = 0.82 + t.dr;
    const ang = midA + t.da;
    const tx = rad * Math.cos(ang);
    const ty = rad * Math.sin(ang);
    const bldg = makeChamferedBox(r, t.w, t.d, t.h, 0.004).translate([tx, ty, 0.135 + t.h / 2]);
    citySkyline = citySkyline ? citySkyline.fuse(bldg) : bldg;
  }

  await exportShapesToGLB(
    [
      { name: 'base_tray', shape: toYUp(baseTray), color: [0.09, 0.10, 0.12, 1.0], metalness: 0.65, roughness: 0.35 },
      { name: 'ocean_71', shape: toYUp(ocean71), color: [0.06, 0.32, 0.62, 1.0], metalness: 0.15, roughness: 0.18 },
      { name: 'ice_desert_sect', shape: toYUp(iceDesertSect), color: [0.78, 0.72, 0.60, 1.0], metalness: 0.04, roughness: 0.82 },
      { name: 'mountain_peaks', shape: toYUp(mountainPeaks), color: [0.32, 0.28, 0.26, 1.0], metalness: 0.05, roughness: 0.88 },
      { name: 'snow_caps', shape: toYUp(snowCaps), color: [0.95, 0.97, 1.00, 1.0], metalness: 0.02, roughness: 0.55 },
      { name: 'farm_sect', shape: toYUp(farmSect), color: [0.58, 0.46, 0.20, 1.0], metalness: 0.04, roughness: 0.78 },
      { name: 'river_coast_sect', shape: toYUp(riverCoastSect), color: [0.22, 0.56, 0.28, 1.0], metalness: 0.04, roughness: 0.68 },
      { name: 'forest_sect', shape: toYUp(forestSect), color: [0.16, 0.42, 0.20, 1.0], metalness: 0.04, roughness: 0.74 },
      { name: 'city_skyline', shape: toYUp(citySkyline), color: [0.95, 0.76, 0.14, 1.0], metalness: 0.82, roughness: 0.22 },
    ],
    path.join(OUT_DIR, 'earth_sectors.glb'),
    { tolerance: 0.008, angularTolerance: 0.16 },
  );

  console.log('Generated bewohnbare_erde CAD sectors in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
