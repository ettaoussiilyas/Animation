---
name: "product-3d-reel"
description: "Tariqa 1 Studio Workflow: Build high-precision 9:16 (1080x1920) German mechanical explainers and product-demo Reels using real CC0 .glb 3D models (Poly Haven / Replicad CAD), Three.js HDRI + PBR lighting + Rapier3D physics + optional postprocessing, ElevenLabs + mix_foley.py audio, and AfterEffectsMCP post-polish."
---

# Product-Demo 3D Reel Workflow (`Tariqa 1` — Real `.glb` + CAD + Three.js + After Effects)

Use this workflow alongside `build-from-zero-3d` and `PIPELINE.md` whenever building a German `Wie funktioniert...?` mechanical explainer or product Reel.

## 1. Visual Spec (`VISUAL_SPEC.md`) & Progressive Prototype (`HOW_IT_WORKS_BLUEPRINT.md`)
1. Start from a relatable everyday need (`firstTest`) without naming or showing the finished product early (`editorial.py` rule). Escalate problem -> 1 functional change -> retest (`steps >= 2`), then reveal at `finishedAt` and loop cleanly.
2. Draft `episodes/<slug>/episode.json` and `VISUAL_SPEC.md`, then validate BEFORE voice generation:
   ```powershell
   npm run studio -- plan --dir episodes/<slug>
   ```

## 2. Fetch Real `.glb` 3D Models + Replicad CAD Parts BEFORE Preview
Never approximate recognizable vehicles, tools, kitchen hardware, or anatomy with bare `BoxGeometry` blocks:
1. Search & fetch **free CC0 `.glb` models** (`assets/models/<id>/<id>.glb`):
   ```powershell
   node scripts/fetch_3d_asset.mjs search models <keyword>
   node scripts/fetch_3d_asset.mjs get model <assetId>
   ```
2. For **precision internal mechanisms & cutaways** (gears, valves, housings, sheet piles), emit standalone `.glb` parts via `scripts/cad_helpers.mjs` (`replicad` -> `.glb`) and inspect with `npx gltf-transform inspect`.
3. Light with Poly Haven HDRI (`assets/hdri/studio_small_09_1k.hdr`), PBR maps (`assets/textures/`), and optional `postprocessing: { bloom: true, ssao: true }` / `createPhysicsSimulation` (`factory/render/threejs/kit/physics/index.js`).

## 3. Studio Voiceover (`generate_voice.mjs`), Word-Pop Captions & Foley (`mix_foley.py`)
1. Generate German voiceover (`Markus`: `IeQubAjK1ujbppIdhJw4`):
   ```powershell
   node scripts/generate_voice.mjs --file episodes/<slug>/script_de.txt --lang de --voice IeQubAjK1ujbppIdhJw4 --out episodes/<slug>/audio/voice.mp3 --timestamps
   ```
2. Generate 1–2 word `*YELLOW*` karaoke cues via `scripts/word_captions.py` (`captionStyle: "karaoke"` in `episode.json`).
3. Mix voiceover + `assets/sfx/*.wav` + `kits/toon-kit-v5` music/SFX via `scripts/mix_foley.py` into `episodes/<slug>/audio/final_mix.mp3` BEFORE `preview`.

## 4. Studio Verification Gate (`npm run studio`)
Always run the canonical studio pipeline (`preview` -> inspect `test_hook.mp4` + `test_macro.mp4` -> `render --reviewed` -> inspect `build.png`, `muted.mp4`, `phone_*.png`, fill `review.json` -> `generate_thumbnail.mjs` -> `export --reviewed`):
```powershell
npm run studio -- preview --dir episodes/<slug>
npm run studio -- render --dir episodes/<slug> --reviewed
```

## 5. Optional After Effects Polish (`AfterEffectsMCP`)
When Adobe After Effects is open (`run-bridge-test`), import the clean render (`?notext=1` base plate) via `AfterEffectsMCP`, bring polished edits back before final verification, and re-run `render --reviewed` -> `export --reviewed`.
