---
name: build-from-zero-3d
description: Smart Idea-to-Video Router for full-bleed 3D problem-escalation explainers (Engineering/Construction & Anatomy/Animals) inspired by viral Build-From-Zero Reels. Pairs real .glb models + Replicad CAD + Rapier3D physics + X-Ray/Ocean cutaways + Multi-Shot Camera + Word-Pop Karaoke Captions + Real Foley SFX.
---

# Build-From-Zero 3D Smart Toolbase (`Idea -> Full-Bleed Viral Explainer`)

Use this router for **Track A** (Engineering / Civil / Machines) and **Track B** (Anatomy / Animals / Characters). Always satisfy `PIPELINE.md` and `editorial.py` (`npm run studio -- plan`) so structure, audio sync, and export gates pass cleanly.

## 1. Classify the Idea & Pick the Asset Route (No Toy-Block Primitives!)
Never approximate complex organic bodies, vehicles, cranes, ships, or tools with raw `BoxGeometry`/`SphereGeometry`:
- **Track A — Engineering / Civil / Machines:**
  1. Download real high-detail CC0 vehicles, ships, cranes, & tools via `node scripts/fetch_3d_asset.mjs search cc0 <kw>` -> `get cc0 <slug>` (8,500+ Mint CC0 `.glb` library) or Poly Haven (`get model` / `get texture` / `get hdri`). **NEVER** draw cars, ships, cranes, or humans in code!
  2. Build crisp chamfered engineering cutaways (gears, sheet piles, tunnel segments, valves, housings) using `scripts/cad_helpers.mjs` (`replicad` -> UV-mapped `.glb`).
  3. Snap every vehicle/prop to actual mesh geometry with `placeOnSurface()` (`kit/physics/index.js`), check `findOverlaps()`, and stage with real Poly Haven HDRIs + PBR maps.
- **Track B — Anatomy / Animals / Characters:**
  1. Search 20k-triangle CC0 anatomy & animals via `node scripts/fetch_3d_asset.mjs search cc0 <kw>` -> `get cc0 <slug>` (or `search sketchfab <kw> [--cc0]` / Quaternius / Z-Anatomy -> `import-glb`).
  2. Load and auto-normalize with `loadModel(url, { targetHeight, groundY })` from `/factory/render/threejs/kit/loaders/index.js`.
  3. Apply Zack-D-style `createMedicalMaterials()` (`skin`, `muscle`, `bone`, `cartilage`, `organ`, `fluid` from `/factory/render/threejs/kit/materials/index.js`), `setXRayShell(outerMesh, { opacity: 0.28 })`, and `applyClipCutaway(renderer, target, [0, 0, -1], 0)`.

## 2. Deterministic Physics & Optional Post-Processing
- **Real Rigid-Body Collisions / Drops / Debris:** Use `createPhysicsSimulation(setupFn)` from `/factory/render/threejs/kit/physics/index.js` (`@dimforge/rapier3d-compat` WASM) so collapses, impacts, and launches stay 100% deterministic and scrubbable during frame-by-frame capture.
- **Cinematic Glow & Crevice Shadows:** Pass `postprocessing: { bloom: true, ssao: true }` to `createScene(...)` when hot sparks, glowing fractures, or intricate mechanical joints need studio depth.

## 3. Viral Problem-Escalation Script & `editorial.py` Mapping
- **0–3s:** Immediate relatable everyday need + simplest baseline attempt (`firstTest`, never reveal/name the finished invention upfront).
- **Escalation (`steps >= 2` in `episode.json`):** Each beat follows `problem -> 1 functional change -> visible retest` (`times: [tProblem, tChange, tRetest]`), revealing the complete system only at `finishedAt`, then showing `reveal` and looping via `return`.
- **Zero HUD Clutter:** Do not draw top percentage bars or floating callout pills. Show damage, bending, pressure, water boiling, or cracking physically in 3D.

## 4. Word-by-Word Karaoke Captions, Real Foley & Multi-Shot Verification
1. Voice (`scripts/generate_voice.mjs --lang de`) -> **1–2 word `ALL CAPS` `*YELLOW*` captions** (`scripts/word_captions.py`, `"captionStyle": "karaoke"` in `episode.json`, `<= 56` chars/cue).
2. Mix `assets/sfx/*.wav` + `kits/toon-kit-v5` music/SFX via `scripts/mix_foley.py` into `audio/final_mix.mp3` BEFORE `preview`.
3. Finish ALL `.glb` imports / CAD exports BEFORE `npm run studio -- preview`, use `sequence(shots)` or `focus(...)` for dynamic framing, then complete `render --reviewed` -> `generate_thumbnail.mjs` -> `review.json` -> `export --reviewed`.
