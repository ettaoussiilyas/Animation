/**
 * Replicad CAD builder for episodes/iglu (Survival Igloo Build-From-Zero)
 * Emits episodes/iglu/models/iglu_parts.glb:
 *   - loose_wall, loose_roof_half (Stage 0 naive flat snow shelter that collapses)
 *   - wind_snow_quarry (terraced Windschnee bank where dense blocks are cut)
 *   - spiral_block (chamfered rectangular wind-packed snow block arranged along true helical spiral)
 *   - keystone_wedge (tapered Schlussstein via .loftWith() tilted slightly for apex compression)
 *   - ground_back_snow, ground_back_subsoil (clean vertical Z=0.02 cutaway terrain with sunken Grube & raised Schlafpodest!)
 *   - tunnel_vault_back, tunnel_vault_front (low sunken cold-trap entrance arch)
 *   - therm_post, therm_bulb (physical 3D -20C tundra snow-stake thermometer, zero HUD overlay)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initCAD, exportShapesToGLB, makeChamferedBox } from '../../scripts/cad_helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'models');
const toYUp = (s) => s.rotate(-90, [0, 0, 0], [1, 0, 0]);

async function main() {
  const r = await initCAD();

  // 1. Stage 0 Naive Loose-Snow Shelter Parts (boxy walls + flat segmented roof slabs)
  const looseWall = makeChamferedBox(r, 1.55, 0.24, 0.92, 0.03).translate([0, 0, 0.46]);
  const looseRoofHalf = makeChamferedBox(r, 0.92, 1.72, 0.16, 0.025).translate([0, 0, 0]);

  // 2. Stage 1 Terraced Wind-Packed Snow Quarry ("Windschnee")
  const bankBase = makeChamferedBox(r, 1.45, 1.65, 0.56, 0.06).translate([0, 0, 0.28]);
  const bankStep = makeChamferedBox(r, 0.95, 1.15, 0.42, 0.05).translate([0.22, -0.12, 0.72]);
  const quarryCutStep = makeChamferedBox(r, 0.48, 0.55, 0.26, 0.02).translate([-0.28, 0.25, 0.65]);
  const windSnowQuarry = bankBase.fuse(bankStep).fuse(quarryCutStep);

  // 3. Stage 1/2 Chamfered Rectangular Windschnee Block (spiral masonry unit)
  const spiralBlock = makeChamferedBox(r, 0.56, 0.25, 0.25, 0.022);

  // 4. Stage 2 Tapered Slightly Angled Keystone ("Schlussstein") via .loftWith()
  const makeOctWire = (radius, zPos, skewX = 0) => {
    const pts = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      pts.push([Math.cos(a) * radius + skewX, Math.sin(a) * radius]);
    }
    const p = r.draw(pts[0]);
    for (let k = 1; k < 8; k++) p.lineTo(pts[k]);
    return p.close().sketchOnPlane('XY', zPos);
  };
  const keystoneWedge = makeOctWire(0.24, -0.13, 0.015).loftWith([makeOctWire(0.35, 0.13, -0.015)]);

  // 5. Stage 3 Excavated Cutaway Ground Cross-Section (back Z <= +0.02)
  // Cross-section in XZ_cad (drawn in XY then extruded along Y -> rotated so Y_cad is depth Z_three)
  // Profile X: [-4.5 .. +4.5], Profile Z_cad (vertical Y_three):
  //   Left outer snow (-4.5..-2.20): Y = 0.0
  //   Stepped Entrance Tunnel Floor / Grube (-2.15..-0.55): Y = -0.60 (sunken cold trap!)
  //   Stepped Schlafpodest (-0.55..+1.35): Y = +0.36 (elevated above tunnel roof Y=+0.28!)
  //   Right outer snow (+1.35..+4.5): Y = 0.0
  const snowCutSketch = r
    .draw([-4.5, -0.78])
    .lineTo([4.5, -0.78])
    .lineTo([4.5, 0.0])
    .lineTo([1.32, 0.0])
    .lineTo([1.22, 0.36])
    .lineTo([-0.46, 0.36])
    .lineTo([-0.56, -0.60])
    .lineTo([-2.12, -0.60])
    .lineTo([-2.24, 0.0])
    .lineTo([-4.5, 0.0])
    .close();
  const groundBackSnow = snowCutSketch.sketchOnPlane('XZ', -2.88).extrude(2.9);

  // Permafrost / dark frozen tundra subsoil layer underneath snow cross-section (Y = -1.25 .. -0.76)
  const subsoilBack = makeChamferedBox(r, 9.0, 2.9, 0.50, 0.01).translate([0, 1.43, -1.01]);

  // 6. Low Sunken Entrance Tunnel Arch (X = -2.28 .. -1.18, spanning sunken Grube floor Y=-0.60 up to +0.30)
  const makeTunnelHalf = (outerStart, innerStart, yDepth) => {
    const outer = r
      .draw([-2.28, -0.60])
      .lineTo([-1.18, -0.60])
      .lineTo([-1.18, 0.30])
      .lineTo([-2.28, 0.14])
      .close()
      .sketchOnPlane('XZ', outerStart)
      .extrude(yDepth);
    const inner = r
      .draw([-2.32, -0.60])
      .lineTo([-1.14, -0.60])
      .lineTo([-1.14, 0.08])
      .lineTo([-2.32, -0.08])
      .close()
      .sketchOnPlane('XZ', innerStart)
      .extrude(Math.max(0.05, yDepth - 0.16));
    return outer.cut(inner);
  };
  // Back half: Z_three = -0.58 .. +0.02 (back wall at -0.58..-0.42, open cavity facing cutaway Z=+0.02)
  const tunnelVaultBack = makeTunnelHalf(-0.58, -0.42, 0.60);
  // Front half: Z_three = +0.02 .. +0.62 (front wall at +0.46..+0.62, open cavity facing cutaway Z=+0.02)
  const tunnelVaultFront = makeTunnelHalf(0.02, 0.02, 0.60);

  // 7. Physical 3D Frost-Thermometer Stake (-20C visual cue without HUD clutter)
  const thermPost = makeChamferedBox(r, 0.09, 0.04, 0.92, 0.01).translate([0, 0, 0.46]);
  const thermBulb = r.makeCylinder(0.028, 0.32, [0, -0.025, 0.34], [0, 0, 1]);

  await exportShapesToGLB(
    [
      { name: 'loose_wall', shape: toYUp(looseWall), color: [0.80, 0.85, 0.92, 1.0], metalness: 0.02, roughness: 0.88 },
      { name: 'loose_roof_half', shape: toYUp(looseRoofHalf), color: [0.78, 0.84, 0.92, 1.0], metalness: 0.02, roughness: 0.90 },
      { name: 'wind_snow_quarry', shape: toYUp(windSnowQuarry), color: [0.76, 0.84, 0.94, 1.0], metalness: 0.03, roughness: 0.72 },
      { name: 'spiral_block', shape: toYUp(spiralBlock), color: [0.82, 0.89, 0.97, 1.0], metalness: 0.04, roughness: 0.65 },
      { name: 'keystone_wedge', shape: toYUp(keystoneWedge), color: [0.74, 0.86, 0.98, 1.0], metalness: 0.05, roughness: 0.56 },
      { name: 'ground_back_snow', shape: toYUp(groundBackSnow), color: [0.78, 0.86, 0.95, 1.0], metalness: 0.02, roughness: 0.76 },
      { name: 'ground_back_subsoil', shape: toYUp(subsoilBack), color: [0.14, 0.17, 0.22, 1.0], metalness: 0.02, roughness: 0.92 },
      { name: 'tunnel_vault_back', shape: toYUp(tunnelVaultBack), color: [0.76, 0.85, 0.95, 1.0], metalness: 0.03, roughness: 0.70 },
      { name: 'tunnel_vault_front', shape: toYUp(tunnelVaultFront), color: [0.76, 0.85, 0.95, 1.0], metalness: 0.03, roughness: 0.70 },
      { name: 'therm_post', shape: toYUp(thermPost), color: [0.32, 0.22, 0.14, 1.0], metalness: 0.15, roughness: 0.75 },
      { name: 'therm_bulb', shape: toYUp(thermBulb), color: [0.10, 0.45, 0.95, 1.0], metalness: 0.1, roughness: 0.25 },
    ],
    path.join(OUT_DIR, 'iglu_parts.glb'),
  );

  console.log('Generated iglu Replicad CAD parts in', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
