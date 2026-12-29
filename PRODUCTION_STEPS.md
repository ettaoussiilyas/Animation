# Eight production steps

1. Read the Wissenssnack brand guide and signature. Choose a familiar need or general-knowledge question and its editorial route using HOW_IT_WORKS_BLUEPRINT.md. Create episodes/<slug>.
   Record the first attempt, one-sentence answer, visual references, sources,
   asset licenses, intended audience and setting in VISUAL_SPEC.md.
2. Write script_de.txt or the requested language and storyboard in portrait.
   For an engineered product, begin with the simplest working attempt. Each retest exposes the next limit. For causal discovery, use the blueprint baseline and comparable observations without invented experiments or history.
   Film problem → one improvement → retest at least twice. Hold back the finished
   product and its name until the final improvement (causal discovery: hold back the answer until the final verified reveal). Record time, camera, scale,
   action, focus point and sound per beat. Use everyday-focus on the current
   prototype. Draft episode.json and run studio plan before recording.
   Review the plan yourself when the user supplies only a topic or asks for the
   next video. For each row, identify the observed failure, the one functional
   change, and the visible result of repeating the test. Split independent fixes
   even if they share one model group. Omit decorative details from the story.
   Revise any row where the result cannot be read without narration.
3. Generate narration via `scripts/generate_voice.mjs --timestamps` with the
   voice in `AGENTS.md` or a configured local voice. Verify facts and pronunciation.
   Generate 1–2 word `*YELLOW*` karaoke cues via `scripts/word_captions.py` (`captionStyle: "karaoke"`) or short phrase captions, and align story timings to recorded pauses.
4. Prepare all real 3D assets BEFORE preview (`scripts/fetch_3d_asset.mjs` CC0/`import-glb` or `scripts/cad_helpers.mjs` Replicad -> `.glb`). Build a continuous scene with `build-from-zero-3d`, `everyday-focus`, and `shot-director` using `loaders/index.js` (`loadModel`, `setXRayShell`, `applyClipCutaway`), `environments/index.js` (`createSkyBackdrop`, `createOceanCutaway`, `createParticleSystem`), and `sequence`/`focus` camera moves. Keep action clear of captions and free of HUD clutter.
5. Mix voiceover, music, and real `assets/sfx/*.wav` + synthesized effects via `scripts/mix_foley.py` into `audio/final_mix.mp3` BEFORE preview.
   Check mono playback, speech, clipping, transitions and sync.
6. Run studio preview. Inspect the first three seconds and hardest macro shot
   at 1080x1920 including entrance and exit. Reject any finished-product opening.
7. Polish the scene. Use AfterEffectsMCP when available and bring changes back
   before verification. Run studio render. Inspect build.png row by row, phone
   frames, muted.mp4, full audio, loop, edited shots, source comparisons and
   console output. Record timestamped evidence in progression and the other
   review fields. Fix defects and repeat from preview after source changes.
8. Make thumbnail.png showing the everyday need and one short question.
   Inspect at phone size. Prepare post_info.txt with matching title, description,
   hashtags and search tags. Complete review.json, run studio export and inspect
   the three files. Never publish automatically.
