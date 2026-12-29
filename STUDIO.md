# Production studio

Run from this directory with Node 24, Python 3.10+, Chrome, FFmpeg and ffprobe.
Install the locked JS dependencies with `npm ci` on a new PC. Run `npm test`.
Follow `PIPELINE.md` for the saved Smart 3D + 2D execution sequence across chats. The production command uses Python's standard library. The current CLI validates plans, renders, audio sync, and packaging without generating a script from an idea automatically.

## Prepare a new episode

For new Wissenssnack content, select an editorial route in `HOW_IT_WORKS_BLUEPRINT.md` and use `branding/wissenssnack/brand.json` plus the signature. Causal discovery uses the same existing `episode.json` build gates and scene API, with a verified baseline, one explanatory change/observation per step and final answer rather than fictitious construction. Preserve the original technical quality rules. One master MP4; platform-specific CTA copy belongs in `post_info.txt`. No new CLI stage is implied.

Use episodes/<slug> with lowercase letters, digits, hyphens or underscores.
Create index.html, VISUAL_SPEC.md, episode.json and audio/final_mix.mp3.
Run npm run studio -- plan --dir episodes/<slug> BEFORE voice generation with
a draft episode.json. Each story has object, question, answer, proof, sources (URL list),
firstTest, steps, finishedAt, reveal, return and captions (start/end/text triples).
Top-level duration and macro interval are seconds. Each steps row looks like

    {"part":"guide","problem":"Rollers slip sideways","change":["Add a guide"],"retest":"Rollers stay aligned","times":[9,11,13]}

List exactly one functional change in `change`. If a scene group contains
independent fixes, split them into separate rows with separate tests. A group
may include the meshes needed for one function. Older plans with a text-only
`change` must be reviewed and rewritten before re-entering the pipeline.
The part id must be unique. Inside createScene's build({scene,parts,...}) register
one mounting group per row. Keep the simplest attempt permanently in the scene.

    const guide = new THREE.Group();
    guide.add(guideMesh);
    prototype.add(guide);
    guide.position.copy(installedPosition);
    parts.guide = {node: guide, from: [0, 1.2, 0], turn: 0.2};

The offset is in local parent coordinates, turn in radians about local Y.
Choose a physically clear insertion path. The kit eases the group into place
around the change time. Animate only children for ongoing action. Do not preload
a completed shell behind groups. Keep the earlier improvements in the retest.
Use "Jetzt setzen wir ... ein" or another natural addition verb with each
visible action. Show the benefit and let the remaining problem motivate the next.
For each test, compare framing and contact against the previous attempt.
 Replace every example with original material. firstTest describes the
simplest working solution. Each steps row gives problem, change, retest and
three increasing seconds for their best visible frames. finishedAt is the
first complete product view, between final change and retest. reveal marks
the critical detail. return shows the working result. Match timings to the
recorded mix and repeat plan. Preview rechecks the structure. Inspect
verify_frames/build.png row by row after render and fill progression in
review.json with timestamps and visible evidence. Reject a finished-product
opening. Structural validation cannot see the content of the shots.

Use frame-aligned times and local episode files. The renderer mounts `story.captions` using `story.captionStyle` (`'box'`, `'pop'`, or `'karaoke'` generated via `scripts/word_captions.py` with `*WORD*` yellow highlights). For new episodes, also set `story.captionTheme` to `wissenssnack` for the approved gold/black palette; the renderer defaults to legacy for old episodes. Do not draw a second subtitle layer. Keep timed phrases short and nonoverlapping, at most 56 characters and two rendered lines. Use `rtl` for Arabic. Leave the caption area at `y=1380–1550` free of the critical action.

Use `scripts/generate_voice.mjs` with the chosen voice and language, align motion to the timestamps, then finalize the scene and mix music and real/synthesized effects via `scripts/mix_foley.py` (using `assets/sfx/*.wav` + `kits/toon-kit-v5`) into `audio/final_mix.mp3` before preview.

Start from `tests/focus/index.html` for the import map. Build your own subject with `createScene({ build })` from `/factory/render/threejs/kit/scene/index.js`. For complex props, use `scripts/fetch_3d_asset.mjs` (`get` / `import-glb`), `scripts/cad_helpers.mjs` (`replicad` -> `.glb`), `/factory/render/threejs/kit/loaders/index.js` (`loadModel`, `setXRayShell`, `applyClipCutaway`), and `/factory/render/threejs/kit/environments/index.js` (`createSkyBackdrop`, `createOceanCutaway`, `createParticleSystem`) BEFORE running `preview`.
The builder receives `scene`, `camera`, `parts`, `maps`, `lights`, `focus`, `sequence` (`createCameraSequence`), and `renderer`. It returns a function of absolute time in seconds. Avoid per-frame random changes. Read `.agents/skills/build-from-zero-3d/SKILL.md`, `.agents/skills/everyday-focus/SKILL.md`, and `tests/focus/pencil.js`. Never use a test scene or test mix for production.

## Review

Before any media or paid work, run `npm run studio -- export-check` (read-only). Resolve any blocked/inaccessible slot before production; PLAN and AUDIT remain available. For `export --clean`, the CLI verifies all three copied hashes and appends the review to `VISUAL_SPEC.md` before cleanup. Standalone `clean` is disabled.

1. npm run studio -- preview --dir episodes/<slug>
2. Watch test_hook.mp4 and test_macro.mp4. Check contact, scale, clipping,
   readability on a phone, transitions and timing against the voice. Fix and repeat.
3. npm run studio -- render --dir episodes/<slug> --reviewed
4. Inspect verify_frames/muted.mp4 and the three phone_*.png files. Watch video.mp4 through the loop. Inspect every changed shot and the actual
   thumbnail.png at 1080x1920. Save post_info.txt with title, description,
   hashtags and SEO tags. Log defects with timestamps in VISUAL_SPEC.md before
   a new preview. If using After Effects, bring the polished material into the
   scene before preview. A changed final MP4 requires a fresh verified render.
   To generate a cover use node scripts/generate_thumbnail.mjs --theme wissenssnack --frame <clean-portrait.png> --title "<short question>" --out episodes/<slug>/thumbnail.png.
   Complete verify_frames/review.json for THIS render. Keep its video hash.
   Record what was visible on mute with timestamps, your plain explanation,
   sound observations, phone cover readability and how claims match sources.
   Re-rendering resets these notes. No automatic field check can assess honesty.
5. npm run studio -- export --dir episodes/<slug> --reviewed --sprint 1 --slot 1

The review flag records human inspection by convention. Measurements cover
technical format, track timing, peak level and sampled SSIM. They cannot judge
story, perceptual realism or speech alignment. Duplicate checks use file hashes.

## Art direction

Follow HOW_IT_WORKS_BLUEPRINT.md and PRODUCTION_STEPS.md. Use the shared
camera from factory/render/threejs/kit/camera/index.js. The five-second
tests/focus/camera.mp4 is a silent camera test only.

## Resources

- https://github.com/mrdoob/three.js
- https://polyhaven.com/license
- https://github.com/CloudAI-X/threejs-skills
- https://ffmpeg.org/ffmpeg-filters.html#ssim
- assets/SOURCES.md

