# Saved Video Creation Pipeline (Chat-Independent SOP)

> **Any new chat starting in this workspace MUST follow this pipeline in order.**
> It preserves the full Smart 3D Toolbase upgraded from `video insperation/`, keeps editorial rigor from `HOW_IT_WORKS_BLUEPRINT.md`, and satisfies every automated check in `npm run studio`.

---

## Quick Decision Map: Track A vs Track B vs 2D

First choose the editorial route in `HOW_IT_WORKS_BLUEPRINT.md`: engineered build-from-zero or causal discovery for general knowledge. Then choose the visual track below based on the actual subject, not the brand pillar. Nature/physics can use Track A for physical models or Track B for real living subjects; never use CAD for people or animals. A 2D route is not an exemption from the existing review gates. Read the brand guide, `brand.json`, and signature at preflight.

| User Idea / Topic | Track & Skill | Asset Route | Visual & Camera Route |
|---|---|---|---|
| **Engineering / Civil / Machines** (tunnel, dam, lock, mixer, drill, pump, toaster) | **Track A** — `build-from-zero-3d` + `everyday-focus` + `shot-director` | `scripts/fetch_3d_asset.mjs` (CC0 `.glb`) + `scripts/cad_helpers.mjs` (`replicad` -> `.glb`) | `createSkyBackdrop`, `createOceanCutaway`, `createParticleSystem`, `createOutdoorLighting`, `createFocusMove` / `createCameraSequence` |
| **Anatomy / Animals / Characters** (knee, heart, giraffe, dog, human body) | **Track B** — `build-from-zero-3d` + `shot-director` | `node scripts/fetch_3d_asset.mjs search sketchfab <kw>` -> `import-glb` / `get sketchfab` -> `loadModel()` | `createMedicalMaterials()`, `setXRayShell()`, `applyClipCutaway()`, `createPhysicsSimulation()`, `createCameraSequence` |
| **Flat 2D Story / Explainer / Promo** | **Track 2D** — `cartoon-audio-short` | `kits/toon-kit-v5/` (`v5_anim.js`, `v4_env.js`) | Portrait `1080×1920`, `30 fps` |

**Hard Asset & Anti-Clip Rules:**
- **NEVER** draw vehicles, ships, cranes, people, or animals in code (`BoxGeometry` or Replicad polygons). Download real 20k-triangle CC0 `.glb` models via `node scripts/fetch_3d_asset.mjs search cc0 <kw>` -> `get cc0 <slug>` (8,500+ Mint CC0 `.glb` library), Poly Haven, or `import-glb`. Use `scripts/cad_helpers.mjs` (`replicad`) strictly for precision engineering cutaways (gears, valves, sheet-pile walls, tunnel segments, pistons).
- **NEVER** place cars or props with hand-guessed `lerp()` heights: use `placeOnSurface(obj, groundMeshes, x, z)` (`THREE.Raycaster` slope alignment) and verify zero interpenetration with `findOverlaps()`. Remove/retract temporary equipment (like dewatering pump pipes) before lowering enclosed final parts!

---

## Stage-by-Stage Execution Order

### Step 0 — Check Used Topics & Create Episode Folder
Run `npm run studio -- export-check` in read-only preflight; on a blocked or unknown slot stop media production and retain PLAN/AUDIT only. Consult `TOPIC_INDEX.json` and local saved requests as described in `SUJET_WORKFLOW.md`.
```powershell
npm run studio -- topics --ideas <slug_a> <slug_b> <slug_c>
```
Create `episodes/<slug>/` (lowercase `[a-z0-9_-]`) with `VISUAL_SPEC.md`, `index.html`, `episode.json`, and `audio/`.

### Step 1 — Script, Beat Plan & Early Validation (BEFORE Voice)
1. **Language & Depth (`48–60s`):** Clean idiomatic **German (`DACH`, informal `du`)** by default. Deliver **real educational value** — include the surprising "AHA!" engineering/physics secret (how buoyancy, ballast flooding, hydrostatic pressure, gears, or valves actually work), never shallow step labels!
2. **Editorial Structure (`HOW_IT_WORKS_BLUEPRINT.md`):** For engineered objects use the following build route; for causal discovery apply the equivalent baseline, single-variable/layer observation, comparable retest and final answer rules in that blueprint.
   - Start with a **familiar everyday need** and a **simple working first attempt (`firstTest`)** — never open with the finished product or its name.
   - Escalate with **>= 2 successive cycles** (`problem` -> 1 single functional `change` -> visible `retest`), keeping all previous parts visible in the evolving prototype.
   - Reveal and name the finished product only at `finishedAt` (after the final change), show the cause (`reveal`), return (`return`) to the opening setup, and loop back to the need.
3. Draft `episodes/<slug>/episode.json` and run structural check BEFORE recording voice:
   ```powershell
   npm run studio -- plan --dir episodes/<slug>
   ```

### Step 2 — Generate Voiceover + Word-Pop Karaoke Captions
1. Generate German voiceover (`Markus`, `IeQubAjK1ujbppIdhJw4` by default):
   ```powershell
   node scripts/generate_voice.mjs --file episodes/<slug>/script_de.txt --lang de --voice IeQubAjK1ujbppIdhJw4 --out episodes/<slug>/audio/voice.mp3 --timestamps
   ```
2. Generate **1–2 word `ALL CAPS` pop captions** with `*YELLOW*` (Wissenssnack gold `#FFCE00`) power-word highlights:
   ```powershell
   python scripts/word_captions.py --audio episodes/<slug>/audio/voice.mp3 --lang de --max-words 2 --out episodes/<slug>/audio/word_captions.json
   ```
   Copy `word_captions.json` into `episode.json` -> `story.captions` (`<= 56` chars per cue, non-overlapping) and set `"captionStyle": "karaoke"` and `"captionTheme": "wissenssnack"` inside `story`. Legacy episodes without `captionTheme` retain their previous palette.
   *(Alternative: standard 2-line German captions `<= 48` chars with `captionStyle: "box"` or `"pop"`).*

### Step 3 — Prepare 3D Assets BEFORE Preview
> **Important:** `npm run studio -- preview` hashes `episodes/<slug>/`, `factory/render/threejs/kit/`, and `assets/`. Finish all `.glb` imports and CAD exports BEFORE running `preview` so `render` never fails with `Inputs changed. Repeat preview`.
- **CC0 8,500+ Model Library (Cars, Ships, Cranes, Animals, Anatomy):**
  ```powershell
  node scripts/fetch_3d_asset.mjs search cc0 <keyword>
  node scripts/fetch_3d_asset.mjs get cc0 <slug> [<localId>]
  ```
- **Poly Haven CC0 `.glb` / PBR Textures / HDRIs:**
  ```powershell
  node scripts/fetch_3d_asset.mjs search models <keyword>
  node scripts/fetch_3d_asset.mjs get model <asset_id>
  node scripts/fetch_3d_asset.mjs get texture <tex_id>
  node scripts/fetch_3d_asset.mjs get hdri <hdri_id>
  ```
- **External / Sketchfab `.glb` (Track B anatomy/animals/custom):**
  ```powershell
  node scripts/fetch_3d_asset.mjs search sketchfab <keyword> --cc0
  node scripts/fetch_3d_asset.mjs get sketchfab <uid> [<id>]
  node scripts/fetch_3d_asset.mjs import-glb <path-or-url> <id> --license "<source>"
  ```
- **Replicad CAD `.glb` (Track A mechanical/civil):**
  Import `initCAD`, `exportShapesToGLB`, `makeChamferedBox`, `makeHollowCylinder`, `makeCorrugatedWall` from `scripts/cad_helpers.mjs` in a build script to emit `episodes/<slug>/models/<part>.glb`. Use Replicad cross-section `.loftWith()` for curved hulls/fairings (never stacked flat extrusions), remember `r.makeBaseBox(w,d,h)` starts at `Z=0`, use **linear RGB** color factors, and load multi-part CAD `.glb`s with `{ center: false, groundY: null }`. For loose gravel/charcoal/grains, never fake a smooth solid cylinder — pack real individually varied 3D stones/chunks and add **strictly ONE material/part per step** (`problem -> 1 change -> retest`).

### Step 4 — Build Continuous `index.html` Scene
Start from `tests/focus/index.html` import map (`three` + `three/addons/`) and call `createScene({ build, light: createCinematicOutdoorLighting, hdri: '/assets/hdri/kloofendal_48d_partly_cloudy_puresky_1k.hdr', envIntensity: 0.40, hdriBackground: true, exposure: 0.94, postprocessing })` from `/factory/render/threejs/kit/scene/index.js`:
- Register one `parts.<id> = { node, from, turn }` group per step in `episode.json`.
- **Camera:** Use `sequence(shots)` (`createCameraSequence`) for multi-beat establishing shots, whip zooms, interior X-ray close-ups, and impact shake (`{ t, pos, lookAt, fov, shake }`), or `focus(...)` (`createFocusMove`) for connected `whole -> macro -> micro -> whole` motion. Keep hero subject filling ~60–75% width and key action above caption zone (`y < 1340px`).
- **Physics, Water & Mist:** Use `createPhysicsSimulation` (`kit/physics/index.js`, `@dimforge/rapier3d-compat`) for deterministic rigid-body impacts/falls, `createWaterNormalTexture()` for sunlit ocean ripples, `style: 'mist'` in `createParticleSystem()` for soft spray/steam puffs (never solid white polygons), and `postprocessing: { bloom: { threshold: 1.35, strength: 0.14 } }` so only true emissives glow.
- **Zero HUD Clutter:** No top percentage bars or floating pill tags. Show state physically via X-ray (`setXRayShell`), clipping (`applyClipCutaway` / `renderer.localClippingEnabled = true`), ocean cutaway (`createOceanCutaway`), and mist sprites.

### Step 5 — Mix Real Foley + Music (`audio/final_mix.mp3`)
> Finalize Foley against the completed motion/beat timing. Scene, assets, captions and mix must all be ready before preview.
1. Author `episodes/<slug>/foley_cues.json` mapping physical impact timestamps to `assets/sfx/*.wav` files (e.g. `heavy_thud.wav`, `gear_mesh.wav`, `water_flow.wav`, `spark_snap.wav`, `metallic_snap.wav`) plus `kits/toon-kit-v5` synth music/SFX (`doc` / `tech` / `chaabi`).
2. Render the mixed track (duration MUST match `episode.json`'s `duration` within `0.08s`):
   ```powershell
   python scripts/mix_foley.py --voice episodes/<slug>/audio/voice.mp3 --cues episodes/<slug>/foley_cues.json --duration <DUR> --out episodes/<slug>/audio/final_mix.mp3
   ```

### Step 6 — Preview, Inspect, Full Render, Phone Review & Export
1. **Preview motion clips (`test_hook.mp4` + `test_macro.mp4`):**
   ```powershell
   npm run studio -- preview --dir episodes/<slug>
   ```
   Extract PNG frames from both clips and inspect for scale, contact, lighting contrast, clipping, framing, mute readability, and audio sync against `video insperation/`. Fix anything broken before moving on.
2. **Full 1080×1920 render:**
   ```powershell
   npm run studio -- render --dir episodes/<slug> --reviewed
   ```
3. **Human/Agent Inspection + Thumbnail + `post_info.txt`:**
   - Inspect `verify_frames/build.png` row by row, `verify_frames/phone_opening.png`, `phone_cause.png`, `phone_result.png`, extracted mid-episode beat frames (`beat_*.png`), `verify_frames/muted.mp4`, and `video.mp4` (must have zero duplicate parts, zero floating caps, zero washed-out contrast).
   - Generate `thumbnail.png`:
     ```powershell
     node scripts/generate_thumbnail.mjs --theme wissenssnack --frame episodes/<slug>/verify_frames/<clean-frame.png> --title "<SHORT QUESTION?>" --out episodes/<slug>/thumbnail.png
     ```
   - Write `episodes/<slug>/post_info.txt` (German title, factual description, hashtags, SEO tags and platform-specific follow/subscribe CTA text). One master MP4, not four duplicate videos. Use the exact brand signature; no automatic publishing.
   - Fill every field (`progression`, `mute`, `explanation`, `sound`, `cover`, `facts`) in `episodes/<slug>/verify_frames/review.json` with timestamped observations (preserving its `video` hash).
4. **Export 3-pack (`video.mp4`, `thumbnail.png`, `post_info.txt`) and clean duplicate render files:**
   ```powershell
   npm run studio -- export --dir episodes/<slug> --reviewed --sprint <S> --slot <1-6> --clean
   ```
   The CLI checks copied SHA-256 hashes and retains review evidence in `VISUAL_SPEC.md` before `--clean`. Verify all 3 exported files inside `export/sprint_0S/0N_<slug>/`. `--clean` removes redundant `video.mp4`, `test_*.mp4`, `thumbnail.png`, `.review.json`, and `verify_frames/` (~180 MB saved per video) while keeping the ~2–3 MB source (`index.html`, `episode.json`, `models/`, `audio/`). Never publish automatically.
