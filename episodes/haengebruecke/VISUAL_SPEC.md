# VISUAL_SPEC — Hängebrücke (Slot 5 / `episodes/haengebruecke`)

- **Episode Slug:** `haengebruecke`
- **Slot:** `export/sprint_01/05_haengebruecke/` (Track A — Civil & Structural Engineering, 3D portrait `1080×1920`, `24 fps`, `58–60s`)
- **Audience & Language:** German (`DACH`, informal `du`, Markus `IeQubAjK1ujbppIdhJw4`), clear for a first-time viewer with zero engineering background.
- **One-Sentence Answer:** Hohe Ufer-Pylone und Beton-Ankerblöcke wandeln den Zug der geschwungenen Tragseile in senkrechten Druck nach unten um, während symmetrische Windleitprofile das Flattern bei Seitenwind stoppen.

## Assets & Geometry Plan
- **Real CC0 `.glb` Assets (`assets/models/`):**
  - `/assets/models/ferrari_car/ferrari_car.glb` — hero vehicle + 3-car traffic convoy (`placeOnSurface` aligned along flexing/oscillating deck surface, zero clipping).
  - `/assets/models/cargo_ship/cargo_ship.glb` — large ocean freighter passing cleanly beneath the span from `0s` onward to visually establish why middle pillars are forbidden.
  - `/assets/models/concrete_road_barrier/concrete_road_barrier.glb` — cliff-top approach barriers & guardrail accents.
- **Replicad CAD `.glb` Parts (`episodes/haengebruecke/models/` — via `scripts/cad_helpers.mjs`, `.loftWith()`):**
  - `bridge_deck.glb`: Thin flat roadway slab (`firstTest` baseline) + approach road cliffs.
  - `steel_truss.glb`: Under-deck `Stahl-Fachwerk` box-truss girder bolted underneath the same roadway (`Step 1: fachwerk`).
  - `pylons_cables.glb`: Two tall steel H-towers (`Pylone`) at the shore cliffs, curved parabolic main cables (`Tragseile`), and vertical steel hangers (`Hängeseile`) attached down to the truss (`Step 2: pylon_seile`).
  - `anchor_blocks.glb`: Giant buried shoreline concrete `Ankerblöcke` with rock cutaway window + rear `Rückhalteseile` backstay cables + distinct glowing tension (`red/orange`) and vertical compression (`cyan/amber`) 3D force vector arrows (`Step 3: ankerbloecke`).
  - `wind_fairings.glb`: **Symmetrical, sharp-edged aerodynamic wedge/box fairings (`<===>` cross-section, like Storebælt/Severn)** lofted cleanly with `.loftWith()` along both outer edges of the deck — explicitly NOT an asymmetric airplane wing airfoil (`Step 4: windprofil`).
- **Environment & Physics:**
  - `createOceanCutaway` + `createWaterNormalTexture()` + `createCinematicOutdoorLighting` + `kloofendal_48d_partly_cloudy_puresky_1k.hdr` (`envIntensity: 0.42`, `exposure: 0.94`, `bloom.threshold: 1.32`).
  - `style: 'mist'` wind streamlines slicing over and under the symmetrical `<===>` fairings in Stage 4, contrasting against turbulent vortex swirls in Stage 3.

## Visual Hooks, Pacing & Retention
- **0–2s Pattern Interrupt:** Start already in motion — `cargo_ship.glb` passing directly beneath the camera frame, deck snapping into place from both shores, and `ferrari_car.glb` already accelerating toward the center so the first bend/crack hits before second 9.
- **Failure Micro-Effects:** Camera micro-shake + tight zoom-in on each failure beat (`~8.5s` Stage 0 bend/crack, `~19.5s` Stage 1 heavy-traffic sag, `~31.5s` Stage 2 inward pylon tilt macro, `~43.5s` Stage 3 torsional deck wind flutter wave).
- **Stage 3 Force Vectors (Mute Readability):** Glowing tension arrows pull down along `Rückhalteseile` into the buried `Ankerblöcke`, while vertical compression arrows drive straight down through both `Pylone` into bedrock.
- **Payoff (`reveal` + `return`):** Smooth pullback as 3 cars cruise smoothly, horizontal wind streamlines split symmetrically over `<===>` fairings, `cargo_ship.glb` clears below, looping seamlessly back to opening framing.

## Verified Sources
- https://de.wikipedia.org/wiki/H%C3%A4ngebr%C3%BCcke
- https://en.wikipedia.org/wiki/Suspension_bridge
- https://en.wikipedia.org/wiki/Storeb%C3%A6lt_Bridge
