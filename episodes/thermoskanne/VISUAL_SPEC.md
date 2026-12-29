# VISUAL_SPEC — Thermoskanne (Build From Zero 3D)

## 1. Visual Direction & Staging
- **Format:** 9:16 Portrait (`1080x1920`), `24 fps`, German DACH (`du`), ~`58–60s` (`60.0s` draft -> realign to `voice.mp3`).
- **Environment:** Cozy winter table (`brown_planks_09` wood PBR top + subtle dark slate winter window wall + `snowy_hillside_1k.hdr` outdoor winter ambient reflection + crisp 3D `mug-of-hot-chocolate.glb`, `camping_kettle.glb`, `insulated-thermos-bottle.glb` contrast prop at `0-2.2s`).
- **Cutaway Axis:** Concentric Replicad CAD cutaway (`205°` retained back/side arc, open face toward `+Z` camera, clean chamfered cross-section faces) so all 4 layers (`inner_vessel` -> `doppelwand` -> `vakuum` chamber -> `silberbeschichtung` -> `deckel_dichtung`) stack cleanly with zero clipping.

## 2. Progressive Layer Registry (`parts` in `createScene`)
1. **`firstTest` (`0–13.9s`):** Single-walled ceramic/glass cutaway `Innengefäß` filled with steaming `90°C` coffee poured from kettle; brief right-side mystery silhouette contrast (`85°C`) exits by `2.4s`. Glowing orange heat-energy particles pass straight through the single wall and rise upward; side table thermometer gauge drops to `22°C`.
2. **`doppelwand` (`13.9–25.9s`, `times: [14.1, 15.6, 21.5]`):** Brushed stainless-steel outer shell lowers cleanly around the inner vessel, leaving a `0.09`-unit annular air gap. Conduction through solid stops, but visible cyan/orange air molecules swirl upward across the air gap carrying heat outward.
3. **`vakuum` (`25.9–37.9s`, `times: [25.6, 26.8, 33.5]`):** Vacuum suction nozzle docks onto the bottom copper evacuation port (`Evakuierungsstutzen`), evacuates every air particle into an empty void, and seals the tip. Orange conduction/convection particles halt cleanly at the inner wall, while wavy sinusoidal red-amber **infrared rays (`Wärmestrahlung`)** pass right across the empty vacuum gap.
4. **`silberbeschichtung` (`37.9–47.2s`, `times: [37.5, 38.6, 44.5]`):** Ultra-thin mirror-polished silver coating wraps the vacuum-facing side of the inner wall (`metalness: 1.0`, `roughness: 0.03`). Wavy infrared radiation beams strike the silver layer and visibly reflect 180° back into the coffee.
5. **`deckel_dichtung` (`47.2–52.0s`, `times: [47.0, 48.0, 52.5]`, `finishedAt: 52.0`):** Tapered insulated stopper with dark rubber `O-Ring` gasket drops smoothly into the neck, blocking rising steam wisps (`style: 'mist'`).
6. **`reveal` (`53.5s`) & `return` (`57.5s`):** Pull back to complete cutaway `Thermoskanne` holding `85°C` glowing warmth inside (`12h` steady), then loop cleanly back to opening winter table framing.

## 3. Storyboard Preview Checkpoints (Silent Pass Before ElevenLabs)
- `1.5s`: Hook — steaming pour into normal mug (`90°C`), early heat escape + contrast flask (`85°C`).
- `8.5s`: Stage 0 failure — cooled dark coffee (`22°C`), orange heat loss arrows escaping wall & top.
- `17.5s`: Stage 1 — double wall mounted, air molecules swirling heat across gap.
- `28.0s`: Stage 2 AHA #1 — empty evacuated `Vakuum` gap stopping convection dead, wavy IR crossing.
- `39.5s`: Stage 3 AHA #2 — `Silberbeschichtung` mirror reflecting wavy IR rays back into coffee.
- `49.0s`: Stage 4a — tapered stopper + `O-Ring` sealing steam inside.
- `55.5s`: Stage 4b reveal — complete warm glowing cutaway `Thermoskanne`.
