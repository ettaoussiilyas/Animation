# AGENTS.md — Animation Studio Master Brain

> **If you are an AI agent opening this project for the first time (or on a new PC):**
> Read this file first. It connects all studio skills, scripts, folders, and quality rules so you operate at **maximum capability** from turn 1.

---

## 0. Start here - roles and entry point

- Open the project root in Antigravity; read this file and the canonical linked documents, including `branding/wissenssnack/BRAND_GUIDE.md`, `brand.json` and `VIDEO_SIGNATURE_DE.txt`.
- `SUJET: <topic>` is the conversational production entry. `MODE: PLAN` and `MODE: AUDIT` stop at their documented gates. **Antigravity produces; ChatGPT configures, audits and prepares handoffs.** Section 8 governs all video requests.
- Run `npm run studio -- export-check` before any media/paid production. If blocked, do not generate or clean; report the real issue and keep PLAN/AUDIT available. Never publish automatically.
- Wissenssnack is general knowledge, not only engineering. Select build-from-zero for engineered products or the causal-discovery route in `HOW_IT_WORKS_BLUEPRINT.md` for suitable natural, anatomical and historical explanations. Keep existing schema, proof and quality gates; never invent a construction history.

## 1. Default task when the user says “make a video” / “dir lia video”

Antigravity produces one original everyday/general-knowledge explainer through verified local export. Choose the
topic yourself when none is specified. No technical prompt or topic approval
needed. Respect a supplied topic, language or different brief. A prompt-only
request stays prompt-only. Never publish unless requested.

Read `PIPELINE.md`, `HOW_IT_WORKS_BLUEPRINT.md`, `PRODUCTION_STEPS.md` and `STUDIO.md` first.
These govern editorial and pipeline decisions over legacy examples, old prompts and demo files. Use German (DACH, informal du) by default. Darija storytelling remains available on request. Speak to the user in their language.
Use Three.js, Replicad CAD, Node and FFmpeg, no Blender.

For engineered products, the audience includes someone who has never heard the name of a single part.
Choose a familiar NEED. Hide the finished product and its name until the final
solution. Show the simplest useful attempt working first. Let the audience see
its limit. Change ONE thing, repeat the same test and show what improved.
The remaining limit motivates the next change. Repeat until the product exists.
Say what we add as we add it, in natural viewer-facing language. Register one
distinct parts group per step with createScene as described in STUDIO.md.
Keep all prior additions visible and working. Never replace a prototype with a
finished model by cutting away. Use the same evolving object. Focus on one feature per step. Whole means
the CURRENT prototype. Show the finished product working, credit the viewer,
invite them to follow and loop back to the initial need. Run studio plan before
voice generation. Reject product-first openings even if all checks are green.

Use realistic materials, motion and sound. Check that the action reads on a
muted phone. Reject any scene that needs the voice to explain what is moving.

Run npm run studio -- topics before selecting. Use episodes/<slug> for sources.
Run preview, inspect both clips, render, inspect muted and voiced results,
record observations and export the 3-pack with `--clean` (`npm run studio -- export --dir episodes/<slug> --reviewed --sprint <S> --slot <N> --clean`) to a free slot so redundant `video.mp4`/`verify_frames` don't bloat `episodes/`. Iterate on failures.
Technical checks cannot confer an artistic rating. Report actual checks and
limitations. Keep exported and test material separate.

---

## 2. How Skills & Tools Connect (Saved Smart 3D + 2D Toolbase)

Follow `PIPELINE.md` step by step so every chat uses the exact same production flow.
For each everyday explainer read `.agents/skills/build-from-zero-3d/SKILL.md` AND `.agents/skills/everyday-focus/SKILL.md`.
Use `createScene` (`factory/render/threejs/kit/scene/index.js`) with `createFocusMove` (`whole -> macro -> micro -> whole`) and/or multi-shot `createCameraSequence` (`factory/render/threejs/kit/camera/index.js`). See `tests/focus/pencil.js` and `tests/kit.test.mjs`.
Project skills live in `.agents/skills/` (indexed in `SKILLS.md`). Follow the current CLI sequence in `STUDIO.md` and `PIPELINE.md`:

| Stage | Skill / Script / Module | Purpose |
|---|---|---|
| **1. Study Reference** | `watch` + `rea-video` (`video insperation/`) | Extract frames & transcript from any reference video in `video insperation/`, `input/`, or URL. |
| **2. Idea Route & Plan** | `PIPELINE.md` + `build-from-zero-3d` + `shot-director` | Classify **Track A** (Engineering/Civil/Machines), **Track B** (Anatomy/Animals/Characters), or **2D** (`cartoon-audio-short`). Draft `episodes/<slug>/episode.json` & `VISUAL_SPEC.md`, then run `npm run studio -- plan --dir episodes/<slug>` BEFORE voice generation. |
| **3. Voice + Word-Pop** | `scripts/generate_voice.mjs` + `scripts/word_captions.py` | German ElevenLabs voiceover (`--lang de --timestamps`) -> 1–2 word `ALL CAPS` `*YELLOW*` cues (`captionStyle: "karaoke"` in `episode.json`, rendered via `kit/captions.js`). |
| **4. 3D Models, CAD & Physics** | `scripts/fetch_3d_asset.mjs` (`search cc0` / `get cc0` / `get` / `search sketchfab` / `import-glb`) + `scripts/cad_helpers.mjs` + `kit/loaders/` + `kit/environments/` + `kit/physics/` | **Never draw cars, ships, cranes, people, or animals in CAD/code** — fetch real 20k-tri CC0 `.glb` models via `search cc0` / `get cc0` (Mint 8,500+ library), Poly Haven, or `mrdoob/three.js`. Use `replicad` CAD ONLY for engineered cross-sections/mechanisms. Snap all vehicles/props via `placeOnSurface()` Raycaster and check `findOverlaps()`. Finish ALL assets BEFORE `preview`. |
| **5. Real Foley & Mix** | `scripts/mix_foley.py` + `assets/sfx/*.wav` + `kits/toon-kit-v5/tools/` | Declarative `foley_cues.json` mixing voiceover + real WAV foley + procedural music/SFX -> `episodes/<slug>/audio/final_mix.mp3`. |
| **6. Preview & Full Render** | `npm run studio -- preview` -> `render --reviewed` (`scripts/render_mp4.mjs`) + `AfterEffectsMCP` | Render & inspect `test_hook.mp4` + `test_macro.mp4`, then full `1080x1920` `video.mp4` (`Console/Page errors: 0`), inspect `verify_frames/build.png`, `muted.mp4`, `phone_*.png`, and complete `verify_frames/review.json`. |
| **7. Thumbnail & Export** | `scripts/generate_thumbnail.mjs` + `npm run studio -- export --reviewed` | Generate `thumbnail.png`, write `post_info.txt`, and export verified 3-pack (`video.mp4`, `thumbnail.png`, `post_info.txt`) to `export/sprint_XX/0N_<slug>/`. |

---

## 3. Folder & Sprint Organization (`STUDIO_STRUCTURE.md`)

- `PIPELINE.md` — **Canonical step-by-step SOP** preserved across all future chats.
- `video insperation/` — Reference inspiration Reels used for teardowns & style benchmarks.
- `input/` — Optional extra reference videos/briefs dropped by the user.
- `episodes/<slug>/` — Active per-video source workspace (`index.html`, `episode.json`, `VISUAL_SPEC.md`, `foley_cues.json`, `audio/`, `verify_frames/`, `video.mp4`, `thumbnail.png`, `post_info.txt`).
- `factory/render/threejs/kit/` — Core Three.js kit (`scene/`, `camera/`, `loaders/`, `environments/`, `physics/`, `lighting/`, `materials/`, `captions.js`, `assembly.js`).
- `assets/` — Shared CC0 resources (`assets/hdri/`, `assets/textures/`, `assets/models/<id>/<id>.glb`, `assets/sfx/*.wav`, tracked in `assets/SOURCES.md`).
- `kits/toon-kit-v5/` — Reusable 2D animation & procedural audio/SFX studio kit (imported & Windows-ready).
- `export/sprint_XX/0N_<slug>/` — **6 videos per Sprint** (`video.mp4`, `thumbnail.png`, `post_info.txt`).
- `scripts/` — Reusable CLI tools (`cad_helpers.mjs`, `fetch_3d_asset.mjs`, `generate_voice.mjs`, `word_captions.py`, `mix_foley.py`, `render_mp4.mjs`, `generate_thumbnail.mjs`).

---

## 4. German & Darija ElevenLabs Voices (`.env`)

- **German (`--lang de`):**
  - `IeQubAjK1ujbppIdhJw4` (*Markus - Young Natural German* — default for Shorts)
  - `vv3bG6FrcGtmeOdRSriS` (*Thomas - Warm German Explainer*)
  - `iyscHPBBWOqnjHpyGETU` (*Hannah - Engaging German Storytelling*)
- **Moroccan Darija (`--lang darija`):**
  - `H6pm0ljbvfqt4fzJd9Py` (*Yassine - Clear and Modern*)

---

## 5. New PC Setup Checklist

If moving this folder to a new computer, ensure these are installed:
1. **Node.js** (v20+ / v24+) & **Python** (3.10+)
2. **FFmpeg** + **yt-dlp** on system `PATH`
3. **Google Chrome** (used by `playwright-core` in `render_mp4.mjs` and `generate_thumbnail.mjs`)
4. **`.env` file** at project root containing `ELEVENLABS_API_KEY=...` (copy from `.env.example`)
5. Run once in project root:
   ```powershell
   npm ci
   ```

---

## 6. Production Camera, Framing & Language Rules (Lessons Locked)

1. **Clean German Video Language by Default:** Even when the user chats or briefs in Darija/French/Arabic, keep all video narration, captions, `thumbnail.png`, and `post_info.txt` in **clean, idiomatic German (DACH, informal `du`, Markus `IeQubAjK1ujbppIdhJw4`)** unless the user explicitly asks for Darija in the video itself.
2. **Large Portrait Framing (No Tiny Subject in Center):** Calibrate `widths[0]` in `focus(...)` (typically `~2.4–3.2` for a `~1.5`-unit hero object) so the evolving machine fills **~60–75% of the `1080px` width** from second 0.
3. **Dynamic Zoom In/Out & Camera Orbit:** Never leave the camera static from one angle across multiple steps. Pair `createFocusMove` (`wide -> macro -> micro -> wide` starting on the first hidden drive/mechanism step) with smooth **3D stage/camera orbit** (`stageGroup.rotation.y` inside a wrap-around studio backdrop) and a smoothly gliding `macroAnchor` to expose rear/side motors, belts, gears, and dampers up close before pulling back to the opening angle.
4. **Never Skip Manual-to-Motor Replacement:** When `firstTest` starts with manual human effort (hand whisk, hand crank), always dedicate an explicit step (`parts.motor`) showing the hand exiting and the motor/belt/drive mounting onto that exact shaft.
5. **Caption Fit, Word-Pop & Unobstructed Cutaways:** Keep `captions.js` lines within safe bounds (`<= 48` chars for `'box'`/`'pop'`, or 1–2 word `*POWER*` chunks `<= 56` chars from `word_captions.py` with `captionStyle: "karaoke"`), keep macro hero features above `y = 1340 px`, and ensure counterweights/shells never block internal teeth, copper windings, bones, or shock pistons from the active camera angle.
6. **Real High-Detail `.glb` Assets & Zero-Clip Raycasting:** NEVER model cars, ships, cranes, people, or animals out of code primitives or Replicad polygons — download real detailed `.glb` assets via `fetch_3d_asset.mjs search cc0 <kw>` -> `get cc0 <slug>`, Poly Haven, or `import-glb`. Use `replicad` CAD strictly for mechanical/structural cutaways (sheet piles, gears, valves, concrete tubes). Place every moving vehicle/prop using `placeOnSurface()` (`THREE.Raycaster` slope alignment) and verify zero clipping with `findOverlaps()` — objects must NEVER sink into ramps or pierce roofs/walls.
7. **Genuine "AHA!" Educational Depth (`48–60s`):** Never produce shallow label lists (`wall -> brace -> tube`). Every episode must reveal the real counter-intuitive engineering/physics mechanism (e.g., *why* a giant concrete tunnel floats, sinks via ballast water, and self-seals under ocean hydrostatic pressure) so viewers genuinely learn and follow.
8. **Asset-Before-Preview Hash Lock:** Finish all `.glb` imports, CAD exports, and `final_mix.mp3` BEFORE `npm run studio -- preview`, because `factory.py` hashes `episodes/<slug>/`, `factory/render/threejs/kit/`, and `assets/`.
9. **High-Contrast Sunlit Lighting (No Washed-Out Pastel Stacking):** Never stack `createStudioLighting` + extra directional lights + bright HDRI (`baheta` wash-out). Use `createCinematicOutdoorLighting` + high-contrast HDRI (`kloofendal_48d_partly_cloudy_puresky_1k.hdr`, `envIntensity: 0.38–0.45`, `exposure: 0.92–0.96`, `hdriBackground: true`), avoid milky distance fog, and keep `bloom.threshold >= 1.30` so water reflections never bloom into white blobs.
10. **Lofted Curved CAD + Exact Assembly Coordinates (`No Lego Bricks`):** Never build curved hulls, cowlings, or shells from stacked extruded slabs (`extrude`). Use Replicad cross-section `.loftWith()`, and remember `r.makeBaseBox(w, d, h)` spans `Z: 0..h` (NOT centered) and glTF `color` values are **linear RGB** (not sRGB). Pass `{ center: false, groundY: null }` to `loadModel()` on multi-part CAD `.glb`s so coordinates are not recentered to `(0,0,0)`. Always fetch 18k–20k-tri CC0 `.glb` hardware (outboard motors, portholes, anchors, pumps, chairs) via `fetch_3d_asset.mjs search cc0` rather than sculpting placeholder boxes.
11. **Soft Mist Sprites & Textured Water/Seabed:** Pass `style: 'mist'` to `createParticleSystem()` for water splashes, steam, and cavitation trails (never solid polygon balls!), pair oceans with `createWaterNormalTexture()` and warm textured sandy seabed (`coast_sand_rocks_02`), and use `clippingPlanes` (`renderer.localClippingEnabled = true`) if trimming a CC0 motor/housing so duplicate propellers never overlap.
12. **Visual Benchmark Audit Before Export:** Always inspect `build.png`, `phone_*.png`, AND extracted key beat frames (`beat_*.png` across Steps 1–3) against `video insperation/` before `export` — reject flat lighting, duplicate components, floating roofs, or intersecting limbs/oars.
13. **Strict 1-Part-Per-Step & Real Granular Geometry (Never Solid Rock Cylinders):** NEVER bundle two distinct materials or parts into one step (e.g. never add gravel+sand together; add ONE material per step, retest, show the remaining problem, then add the next). NEVER fake loose gravel, pebbles, or charcoal chunks as a single smooth textured cylinder/box — build them from packed clusters of varied irregular 3D stones/chunks with animated falling pour streams.


## 7. Video performance playbook
For each new video, read `PLAYBOOK_PERFORMANCE_VIDEO.md` alongside the existing studio rules. Use its evidence, brief standards, mobile QA checklist and platform-specific measurement/test loop; document exceptions and update the playbook as evidence accumulates. Hypotheses are not guarantees of reach. Preserve the existing production rules.

## 8. Single-subject production entry
On `SUJET: <topic>` or `REPRENDRE DEMANDE: input/requests/<file>.md`, read and follow `SUJET_WORKFLOW.md` together with the canonical studio documents and performance playbook. Antigravity is the designated production agent; ChatGPT configures and audits the studio and prepares handoffs, not production. Before production compare three distinct original creative angles/hooks, factual sources, visual feasibility and the playbook; record the chosen angle and why. Consult `TOPIC_INDEX.json` and the live topics command; refresh the index at the checkpoints in the workflow. Use the existing per-episode `VISUAL_SPEC.md` journal for verified progress and restart only the first necessary stage. Honor `MODE: PLAN` or `MODE: AUDIT` as non-generation boundaries. Stop and report missing permissions, services or real review evidence instead of fabricating integration, approval or completion. Never publish automatically. See `STUDIO_INTERFACE.md` and `PORTABILITE.md` for local handoff and transfer; use `STORAGE_POLICY.md` for read-only storage reviews.

The role and mode boundaries in section 8 take precedence for every video request, including section 1: Antigravity produces; ChatGPT configures, audits and prepares handoffs. Before any paid or media production, run `npm run studio -- export-check` (read-only); if existing slots are incomplete or inaccessible stop production and keep PLAN/AUDIT available. Export --clean is allowed only after the CLI verifies all three copied file hashes and preserves the review in VISUAL_SPEC.md; standalone clean is disabled.

## 9. Wissenssnack brand identity (approved direction, 27/12/2026)

For all new briefs and future public-facing assets, read `branding/wissenssnack/BRAND_GUIDE.md` and use `branding/wissenssnack/brand.json` as the machine-readable reference. The new brand name is **Wissenssnack**, the approved visual emblem is the brain-burger in black (#111111), red (#DD0000), and gold (#FFCE00), and the slogan is **Jeden Tag ein Snack fürs Hirn.** The new positioning is general knowledge in original, memorable animated explanations, including technology, everyday science, nature, human body, history and inventions. Keep all factual, visual, build-from-zero and role/mode constraints above. Do not recolor realistic scene materials to match the brand.

Use natural DACH spoken German: open with **„Dein Wissenssnack für heute:“** immediately followed by the specific question/action, without a separate static intro or wasting the hook. Close with the platform-appropriate benefit-led CTA in `branding/wissenssnack/VIDEO_SIGNATURE_DE.txt`, keeping the payoff and loop. Use gold/white text with a dark contrast outline; red is an accent, not small text. Set `story.captionTheme: "wissenssnack"` and use `scripts/generate_thumbnail.mjs --theme wissenssnack` for the new videos; older episodes retain the existing default palette. The daily public promise is conditional on maintaining daily publication. The new branding applies prospectively; never modify historical exported videos, alter social accounts, or publish without explicit authorization. The final banner files and profile copy are available in the brand folder. The owner reports completing the account rollout with Skydive; handles and live account state have not been independently verified here. Keep one common master video and platform-specific CTA text as defined in the signature file.
