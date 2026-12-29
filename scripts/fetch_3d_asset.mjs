#!/usr/bin/env node
/**
 * Fetch open-source CC0 3D models (.glb), HDRIs, and PBR textures from Poly Haven
 * and pack models cleanly into standalone .glb files via @gltf-transform/core.
 *
 * Usage:
 *   node scripts/fetch_3d_asset.mjs search models <keyword>
 *   node scripts/fetch_3d_asset.mjs search cc0 <keyword>
 *   node scripts/fetch_3d_asset.mjs search textures <keyword>
 *   node scripts/fetch_3d_asset.mjs search sketchfab <keyword> [--cc0]
 *   node scripts/fetch_3d_asset.mjs get model <assetId> [--res 1k]
 *   node scripts/fetch_3d_asset.mjs get cc0 <slug> [<localId>]
 *   node scripts/fetch_3d_asset.mjs get texture <assetId> [--res 1k]
 *   node scripts/fetch_3d_asset.mjs get hdri <assetId> [--res 1k]
 *   node scripts/fetch_3d_asset.mjs get sketchfab <uid> [<id>]
 *   node scripts/fetch_3d_asset.mjs import-glb <file-or-url> <id> [--license "CC0"]
 */
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';

function loadDotEnv(envPath = path.resolve(process.cwd(), '.env')) {
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    const v = t.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (!process.env[k]) process.env[k] = v;
  }
}
loadDotEnv();

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function downloadFile(url, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return buf.length;
}

function appendSourceNote(entry) {
  const srcFile = path.resolve('assets/SOURCES.md');
  if (!fs.existsSync(srcFile)) return;
  const cur = fs.readFileSync(srcFile, 'utf8');
  if (cur.includes(entry.id)) return;
  const sourceUrl = entry.sourceUrl || `https://polyhaven.com/a/${entry.id}`;
  const license = entry.license || 'CC0 1.0 Universal';
  fs.appendFileSync(srcFile, `\n- **\`${entry.id}\`** (${entry.kind})\n  - Source: ${sourceUrl}\n  - Path: \`${entry.localPath}\`\n  - License: ${license}\n`);
}

async function cmdSearch(type, keyword = '') {
  const apiType = type === 'model' ? 'models' : type === 'texture' ? 'textures' : type === 'hdri' ? 'hdris' : type;
  const assets = await fetchJson(`https://api.polyhaven.com/assets?t=${apiType}`);
  const kw = keyword.toLowerCase();
  const matches = Object.entries(assets)
    .filter(([id, meta]) => !kw || id.toLowerCase().includes(kw) || (meta.name || '').toLowerCase().includes(kw) || (meta.tags || []).some((t) => t.toLowerCase().includes(kw)))
    .slice(0, 20)
    .map(([id, meta]) => ({ id, name: meta.name, categories: meta.categories }));
  console.log(JSON.stringify(matches, null, 2));
}

async function cmdGetModel(id, res = '1k') {
  const files = await fetchJson(`https://api.polyhaven.com/files/${id}`);
  const gltfEntry = files.gltf?.[res]?.gltf;
  if (!gltfEntry) {
    throw new Error(`No glTF (${res}) available for Poly Haven asset '${id}'. Available: ${Object.keys(files.gltf || {}).join(', ')}`);
  }

  const tmpDir = path.resolve(`assets/models/${id}/_raw`);
  const outDir = path.resolve(`assets/models/${id}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  const gltfPath = path.join(tmpDir, `${id}.gltf`);
  await downloadFile(gltfEntry.url, gltfPath);
  console.log(`Downloaded ${id}.gltf`);

  for (const [relPath, info] of Object.entries(gltfEntry.include || {})) {
    const dest = path.join(tmpDir, relPath);
    const bytes = await downloadFile(info.url, dest);
    console.log(`  + ${relPath} (${bytes} bytes)`);
  }

  // Pack .gltf + .bin + textures into a single self-contained .glb
  const io = new NodeIO();
  const doc = await io.read(gltfPath);
  const glbPath = path.join(outDir, `${id}.glb`);
  await io.write(glbPath, doc);
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const size = fs.statSync(glbPath).size;
  console.log(`Packed standalone GLB: ${glbPath} (${size} bytes)`);
  appendSourceNote({ id, kind: `3D Model (${res})`, localPath: `assets/models/${id}/${id}.glb` });
}

async function cmdImportGlb(src, id, licenseNote = 'Custom / CC0', sourceUrl = null) {
  const outDir = path.resolve(`assets/models/${id}`);
  fs.mkdirSync(outDir, { recursive: true });
  const glbPath = path.join(outDir, `${id}.glb`);
  if (/^https?:\/\//i.test(src)) {
    const bytes = await downloadFile(src, glbPath);
    console.log(`Downloaded GLB: ${glbPath} (${bytes} bytes)`);
  } else {
    const absSrc = path.resolve(src);
    if (!fs.existsSync(absSrc)) throw new Error(`Source file not found: ${absSrc}`);
    const io = new NodeIO();
    const doc = await io.read(absSrc);
    await io.write(glbPath, doc);
    console.log(`Normalized & packed GLB: ${glbPath} (${fs.statSync(glbPath).size} bytes)`);
  }
  appendSourceNote({
    id,
    kind: 'Imported GLB',
    license: licenseNote,
    sourceUrl: sourceUrl || (/^https?:\/\//i.test(src) ? src : `local:${path.basename(src)}`),
    localPath: `assets/models/${id}/${id}.glb`,
  });
}

async function getMintCatalog() {
  const cachePath = path.resolve('assets/.mint_catalog_cache.json');
  if (fs.existsSync(cachePath)) {
    const ageHours = (Date.now() - fs.statSync(cachePath).mtimeMs) / 36e5;
    if (ageHours < 72) return JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  }
  const catalog = await fetchJson('https://raw.githubusercontent.com/mintdotgg/free-3d-models/main/catalog.json');
  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  fs.writeFileSync(cachePath, JSON.stringify(catalog));
  return catalog;
}

async function cmdSearchCC0(keyword = '') {
  const data = await getMintCatalog();
  const items = Array.isArray(data) ? data : (data.models || data.items || []);
  const terms = keyword.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = items
    .filter((m) => {
      const hay = `${m.slug || ''} ${m.name || ''} ${m.title || ''} ${m.category || ''} ${(m.tags || []).join(' ')}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    })
    .slice(0, 20)
    .map((m) => {
      const slug = m.slug || m.id;
      return {
        slug,
        name: m.name || m.title || slug,
        category: m.category || '',
        triangles: m.triangles || m.faces || null,
        glbUrl: m.glb || m.glb_url || `https://mint.gg/free-3d-models/download/${slug}.glb?ref=github-free-3d-models`,
      };
    });
  console.log(JSON.stringify(matches, null, 2));
}

async function cmdGetCC0(slug, customId) {
  const cleanSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (customId || cleanSlug).replace(/[^a-zA-Z0-9_-]/g, '_');
  const url = `https://mint.gg/free-3d-models/download/${cleanSlug}.glb?ref=github-free-3d-models`;
  await cmdImportGlb(url, id, 'CC0 1.0 Universal (Mint/CC0)', `https://mint.gg/free-3d-models/${cleanSlug}`);
}

async function cmdSearchSketchfab(keyword = '', cc0Only = false) {
  if (!keyword.trim()) throw new Error('Provide search keyword for Sketchfab');
  const params = new URLSearchParams({
    type: 'models',
    downloadable: 'true',
    q: keyword,
    count: '15',
    sort_by: '-likeCount',
  });
  if (cc0Only) params.set('licenses', 'cc0');
  const data = await fetchJson(`https://api.sketchfab.com/v3/search?${params}`);
  const matches = (data.results || []).map((m) => ({
    uid: m.uid,
    name: m.name,
    license: m.license?.slug || m.license?.label || 'unknown',
    triangles: m.faceCount || m.vertexCount || null,
    viewerUrl: m.viewerUrl,
  }));
  console.log(JSON.stringify(matches, null, 2));
}

async function cmdGetSketchfab(uid, customId) {
  const token = process.env.SKETCHFAB_API_TOKEN;
  if (!token) {
    console.log(JSON.stringify({
      error: 'Missing SKETCHFAB_API_TOKEN in .env for automated Sketchfab download.',
      viewerUrl: `https://sketchfab.com/3d-models/${uid}`,
      nextStep: `Download the .glb manually from https://sketchfab.com/3d-models/${uid} and run: node scripts/fetch_3d_asset.mjs import-glb <downloaded.glb> ${customId || uid} --license "Sketchfab CC"`,
    }, null, 2));
    return;
  }
  const res = await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, {
    headers: { Authorization: `Token ${token}` },
  });
  if (!res.ok) throw new Error(`Sketchfab download failed (${res.status}): ${await res.text()}`);
  const dl = await res.json();
  const glbUrl = dl.glb?.url;
  if (!glbUrl) {
    throw new Error(`No direct .glb archive returned for ${uid}. Available formats: ${Object.keys(dl).join(', ')}`);
  }
  const id = (customId || `sf_${uid.slice(0, 8)}`).replace(/[^a-zA-Z0-9_-]/g, '_');
  await cmdImportGlb(glbUrl, id, `Sketchfab (${uid})`, `https://sketchfab.com/3d-models/${uid}`);
}

async function cmdGetTexture(id, res = '1k') {
  const files = await fetchJson(`https://api.polyhaven.com/files/${id}`);
  const outDir = path.resolve(`assets/textures/${id}`);
  fs.mkdirSync(outDir, { recursive: true });
  const wanted = ['Diffuse', 'nor_gl', 'Rough'];
  const saved = [];
  for (const key of wanted) {
    const entry = files[key]?.[res]?.jpg || files[key]?.[res]?.png;
    if (!entry?.url) continue;
    const ext = entry.url.split('.').pop().split('?')[0];
    const fname = `${id}_${key.toLowerCase()}_${res}.${ext}`;
    const bytes = await downloadFile(entry.url, path.join(outDir, fname));
    saved.push(`${fname} (${bytes}b)`);
  }
  if (!saved.length) throw new Error(`No ${res} Diffuse/nor_gl/Rough maps found for texture '${id}'`);
  console.log(`Downloaded texture ${id}:`, saved.join(', '));
  appendSourceNote({ id, kind: `PBR Texture (${res})`, localPath: `assets/textures/${id}/` });
}

async function cmdGetHdri(id, res = '1k') {
  const files = await fetchJson(`https://api.polyhaven.com/files/${id}`);
  const entry = files.hdri?.[res]?.hdr;
  if (!entry?.url) throw new Error(`No ${res} .hdr found for '${id}'`);
  const outPath = path.resolve(`assets/hdri/${id}_${res}.hdr`);
  const bytes = await downloadFile(entry.url, outPath);
  console.log(`Downloaded HDRI: ${outPath} (${bytes} bytes)`);
  appendSourceNote({ id, kind: `HDRI (${res})`, localPath: `assets/hdri/${id}_${res}.hdr` });
}

const [, , cmd, typeOrKind, target, ...rest] = process.argv;
if (cmd === 'search' && typeOrKind === 'cc0') {
  const kw = [target, ...rest.filter((a) => !a.startsWith('--'))].filter(Boolean).join(' ');
  await cmdSearchCC0(kw);
} else if (cmd === 'search' && typeOrKind === 'sketchfab') {
  const kw = [target, ...rest.filter((a) => !a.startsWith('--'))].filter(Boolean).join(' ');
  await cmdSearchSketchfab(kw, rest.includes('--cc0'));
} else if (cmd === 'search') {
  await cmdSearch(typeOrKind || 'models', target || '');
} else if (cmd === 'get' && typeOrKind === 'cc0' && target) {
  await cmdGetCC0(target, rest[0]);
} else if (cmd === 'get' && typeOrKind === 'sketchfab' && target) {
  await cmdGetSketchfab(target, rest[0]);
} else if (cmd === 'get' && (typeOrKind === 'texture' || typeOrKind === 'textures')) {
  const resIdx = rest.indexOf('--res');
  const res = resIdx !== -1 && rest[resIdx + 1] ? rest[resIdx + 1] : '1k';
  await cmdGetTexture(target, res);
} else if (cmd === 'get' && (typeOrKind === 'hdri' || typeOrKind === 'hdris')) {
  const resIdx = rest.indexOf('--res');
  const res = resIdx !== -1 && rest[resIdx + 1] ? rest[resIdx + 1] : '1k';
  await cmdGetHdri(target, res);
} else if (cmd === 'get' && (typeOrKind === 'model' || typeOrKind === 'models')) {
  const resIdx = rest.indexOf('--res');
  const res = resIdx !== -1 && rest[resIdx + 1] ? rest[resIdx + 1] : '1k';
  await cmdGetModel(target, res);
} else if (cmd === 'import-glb' && typeOrKind && target) {
  const licIdx = rest.indexOf('--license');
  const lic = licIdx !== -1 && rest[licIdx + 1] ? rest[licIdx + 1] : 'CC0 / Local';
  await cmdImportGlb(typeOrKind, target, lic);
} else {
  console.log('Usage:\n  node scripts/fetch_3d_asset.mjs search models <keyword>\n  node scripts/fetch_3d_asset.mjs search sketchfab <keyword> [--cc0]\n  node scripts/fetch_3d_asset.mjs get model <id> [--res 1k]\n  node scripts/fetch_3d_asset.mjs get sketchfab <uid> [<localId>]\n  node scripts/fetch_3d_asset.mjs import-glb <file-or-url> <id> [--license "CC0"]');
}
