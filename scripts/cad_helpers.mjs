/**
 * Replicad CAD -> Standalone Multi-Material PBR .glb Exporter
 * Builds precision fillets, chamfers, gears, tunnels, sheet piles, and cutaway housings.
 */
import fs from 'node:fs';
import path from 'node:path';
import { Document, NodeIO } from '@gltf-transform/core';

let _replicad = null;
export async function initCAD() {
  if (_replicad) return _replicad;
  const ocMod = await import('replicad-opencascadejs');
  const oc = await ocMod.default();
  const replicad = await import('replicad');
  replicad.setOC(oc);
  _replicad = replicad;
  return replicad;
}

/**
 * Export an array of { name, shape, color: [r,g,b,a], metalness, roughness }
 * into a crisp standalone binary .glb file.
 */
export async function exportShapesToGLB(items, outPath, { tolerance = 0.08, angularTolerance = 0.18 } = {}) {
  const doc = new Document();
  const buffer = doc.createBuffer('cad');
  const scene = doc.createScene('Scene');

  for (const item of items) {
    const {
      name = 'part',
      shape,
      color = [0.8, 0.82, 0.86, 1.0],
      metalness = 0.25,
      roughness = 0.42,
    } = item;
    const m = shape.mesh({ tolerance, angularTolerance });
    const pos = new Float32Array(m.vertices);
    const norm = new Float32Array(m.normals);
    const idx = new Uint32Array(m.triangles);

    // Triplanar box-projected UVs so PBR textures map cleanly onto any CAD solid
    const vCount = pos.length / 3;
    const uv = new Float32Array(vCount * 2);
    for (let i = 0; i < vCount; i++) {
      const px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2];
      const nx = Math.abs(norm[i * 3]), ny = Math.abs(norm[i * 3 + 1]), nz = Math.abs(norm[i * 3 + 2]);
      if (nx >= ny && nx >= nz) {
        uv[i * 2] = pz * 0.45;
        uv[i * 2 + 1] = py * 0.45;
      } else if (ny >= nx && ny >= nz) {
        uv[i * 2] = px * 0.45;
        uv[i * 2 + 1] = pz * 0.45;
      } else {
        uv[i * 2] = px * 0.45;
        uv[i * 2 + 1] = py * 0.45;
      }
    }

    const posAcc = doc.createAccessor(`${name}_pos`).setType('VEC3').setArray(pos).setBuffer(buffer);
    const normAcc = doc.createAccessor(`${name}_norm`).setType('VEC3').setArray(norm).setBuffer(buffer);
    const uvAcc = doc.createAccessor(`${name}_uv`).setType('VEC2').setArray(uv).setBuffer(buffer);
    const idxAcc = doc.createAccessor(`${name}_idx`).setType('SCALAR').setArray(idx).setBuffer(buffer);

    const mat = doc.createMaterial(`${name}_mat`)
      .setBaseColorFactor(color.length === 3 ? [...color, 1] : color)
      .setMetallicFactor(metalness)
      .setRoughnessFactor(roughness);

    const prim = doc.createPrimitive()
      .setAttribute('POSITION', posAcc)
      .setAttribute('NORMAL', normAcc)
      .setAttribute('TEXCOORD_0', uvAcc)
      .setIndices(idxAcc)
      .setMaterial(mat);

    const mesh = doc.createMesh(name).addPrimitive(prim);
    const node = doc.createNode(name).setMesh(mesh);
    scene.addChild(node);
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const io = new NodeIO();
  const glbBytes = await io.writeBinary(doc);
  fs.writeFileSync(outPath, glbBytes);
  return { outPath, bytes: glbBytes.length };
}

/** Parametric chamfered structural slab / housing shell (centered at origin) */
export function makeChamferedBox(r, w, d, h, chamfer = 0.04) {
  return r.makeBaseBox(w, d, h).chamfer(chamfer).translate([0, 0, -h / 2]);
}

/** Parametric precision cylindrical ring / concrete tunnel segment */
export function makeHollowCylinder(r, outerR, innerR, height, chamfer = 0.02) {
  const outer = r.makeCylinder(outerR, height);
  const inner = r.makeCylinder(innerR, height + 0.04).translate([0, 0, -0.02]);
  const ring = outer.cut(inner);
  return chamfer > 0 ? ring.chamfer(chamfer) : ring;
}

/** Parametric corrugated steel sheet pile wall segment */
export function makeCorrugatedWall(r, count = 8, pitch = 0.28, depth = 0.14, height = 2.0, thickness = 0.035) {
  let pen = r.draw([- (count * pitch) / 2, 0]);
  for (let i = 0; i < count; i++) {
    const x0 = -(count * pitch) / 2 + i * pitch;
    pen = pen
      .lineTo([x0 + pitch * 0.22, depth])
      .lineTo([x0 + pitch * 0.55, depth])
      .lineTo([x0 + pitch * 0.77, 0])
      .lineTo([x0 + pitch, 0]);
  }
  const wallWire = pen.done();
  return wallWire.sketchOnPlane('XY').extrude(height).shell(thickness, (f) => f.inPlane('XY'));
}
