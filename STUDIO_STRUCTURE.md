# Animation Studio — Workspace Organization

> Canonical step-by-step execution guide: [PIPELINE.md](PIPELINE.md)

## Folder Structure

```text
Animation/
├── AGENTS.md                 <- Master studio brain (read at project entry)
├── PIPELINE.md               <- Saved End-to-End Video Creation SOP (Track A / Track B / 2D)
├── HOW_IT_WORKS_BLUEPRINT.md <- Editorial storytelling formula ("Build From Zero")
├── PRODUCTION_STEPS.md       <- Eight production & review gates
├── STUDIO.md                 <- CLI contract (`npm run studio -- ...`) & Three.js kit rules
├── SKILLS.md                 <- Index of all studio skills in `.agents/skills/`
│
├── video insperation/        <- Reference viral Reels analyzed for pacing, framing & SFX
├── input/                    <- Optional user reference videos
├── episodes/                 <- Per-video source workspace (`episodes/<slug>/`)
│   └── <slug>/
│       ├── VISUAL_SPEC.md    <- Problem/fix spec, asset licenses, references, defect log
│       ├── index.html        <- Continuous Three.js scene (`createScene({ build })`)
│       ├── episode.json      <- Duration, macro window, `story` (`steps`, `captions`, `captionStyle`)
│       ├── foley_cues.json   <- Timing cues for `mix_foley.py` (WAV + synth SFX + music)
│       ├── audio/            <- `voice.mp3`, `word_captions.json`, `final_mix.mp3`
│       ├── verify_frames/    <- `build.png`, `phone_*.png`, `muted.mp4`, `review.json`
│       ├── video.mp4         <- Rendered 1080x1920 portrait master
│       ├── thumbnail.png     <- Rendered 1080x1920 phone cover
│       └── post_info.txt     <- German Title, Description, Hashtags, SEO Tags
│
├── export/                   <- Final verified 3-packs ready to upload (`sprint_XX/0N_<slug>/`)
│   └── sprint_01/            <- Up to 6 videos per Sprint (`video.mp4`, `thumbnail.png`, `post_info.txt`)
│
├── factory/                  <- Studio Python orchestrator + Three.js render kit
│   ├── orchestrator/         <- `factory.py`, `editorial.py`, `nodes/qa.py` (`npm run studio`)
│   └── render/threejs/kit/   <- `scene/`, `camera/` (`createFocusMove`, `createCameraSequence`),
│                                `loaders/` (`loadModel`, `setXRayShell`, `applyClipCutaway`),
│                                `environments/` (`createSkyBackdrop`, `createOceanCutaway`, `createParticleSystem`),
│                                `physics/` (`createPhysicsSimulation` via `@dimforge/rapier3d-compat`),
│                                `lighting/`, `materials/` (`createMaterials`, `createMedicalMaterials`),
│                                `captions.js`, `assembly.js`
│
├── scripts/                  <- Reusable CLI pipeline tools
│   ├── cad_helpers.mjs       <- Replicad CAD -> standalone PBR `.glb` exporter
│   ├── fetch_3d_asset.mjs    <- Poly Haven CC0 search/get + `import-glb` external `.glb` packer
│   ├── generate_voice.mjs    <- ElevenLabs TTS (de / darija) + timestamps
│   ├── word_captions.py      <- WhisperX / VTT -> 1–2 word `*YELLOW*` karaoke cues
│   ├── mix_foley.py          <- Voice + toon-kit-v5 music + real `assets/sfx/*.wav` mixer
│   ├── render_mp4.mjs        <- Headless Chrome -> 1080x1920 MP4 + `Errors: 0` verification
│   └── generate_thumbnail.mjs<- Sprint Thumbnail Generator (1080x1920)
│
├── assets/                   <- Shared CC0 HDRIs, PBR textures, `.glb` models, `sfx/*.wav`, `SOURCES.md`
├── kits/toon-kit-v5/         <- 2D character/env kit + procedural audio/SFX synth (`audio.py`, `mix.py`)
├── tests/                    <- Studio unit & E2E verification (`npm test`)
└── .env                      <- ElevenLabs API key (private)
```

---

## Identity and source of truth

`branding/wissenssnack/` contains the active identity, profiles, banners, exact video signature and source assets. `branding/wissenssnack-brand-kit.zip` contains all verified format/size variants. Existing exports and episode sources are not rebranded or deleted. Use the live commands `npm run studio -- topics` and `npm run studio -- export-check` plus `TOPIC_INDEX.json` for real slots and status, never the illustrative table below.

## Export Sprint Tracker (example only)

Run `npm run studio -- topics` to see used episode slugs and export slots.

| Slot | Topic (German) | Folder | Files | Status |
|---|---|---|---|---|
| 01 | — | `export/sprint_01/01_<slug>/` | `video.mp4`, `thumbnail.png`, `post_info.txt` | Illustrative slot; verify live status |
| 02 | — | `export/sprint_01/02_<slug>/` | — | Pending |
| 03 | — | `export/sprint_01/03_<slug>/` | — | Pending |
| 04 | — | `export/sprint_01/04_<slug>/` | — | Pending |
| 05 | — | `export/sprint_01/05_<slug>/` | — | Pending |
| 06 | — | `export/sprint_01/06_<slug>/` | — | Pending |
