# VISUAL_SPEC — Grillen & Feuer bei -10°C im Schnee (Realistic Survival Physics)

- **Episode Slug:** `kaelte_feuerstarter`
- **Track:** Track A (Realistic Outdoor Thermodynamics & Bushcraft Engineering, 3D portrait `1080×1920`, 24 fps, ~57s)
- **Hook & Need:** Freezing `-10°C` winter forest clearing in deep snow; the viewer wants to grill hot food outside, but lighters lose pressure in freezing cold and forest floor logs are encased in frost and ice.
- **Zero-Shortcuts Factual Progression (Web-Verified):**
  1. `firstTest`: Strike 3,000°C Ferro Rod (`ferro_rod.glb`) sparks directly onto a frosted uncut log lying on snow -> damp frozen bark extinguishes sparks immediately.
  2. `plattform`: Lay thick split logs tightly side-by-side (`Holzplattform`) on compacted snow so fire won't melt a crater and drown itself in freezing water -> still whole frozen outer bark resists catching.
  3. `kernholz`: Baton/split a frozen log open with `survival_knife.glb` to expose bone-dry inner heartwood (`ash_veneer` PBR core vs `knotted_pine_bark` outer frost!) and shave fine curls -> catches a brief fragile ember that flickers out in -10°C wind.
  4. `birkenrinde`: Peel thin papery curled birch bark (`Betulin` natural oil) and scrape fine birch fuzz powder -> 3,000°C ferro spark ignites bright yellow flame immediately, yet thin bark burns out too fast to ignite thicker wood.
  5. `kienspan`: Add split amber resin-soaked pine fatwood (`Kienspan`, `knotted_pine_bark` + translucent resin veins) + fine shavings -> boils into fierce, hot, wind-resistant orange flames that thrive at -10°C.
  6. `anfeuerholz`: Stack graduated split dry heartwood sticks (pencil-thick -> thumb-thick airy chimney) over the blazing starter -> establishes hot grilling coals -> place `campfire_grill_grate.glb` + `grilled_sausage.glb` steaming warmly over the fire (`finishedAt` -> `reveal` -> `return`).

- **Visual Realism Upgrades (No Low-Poly Triangles/Macaroni!):**
  - Volumetric soft multi-layered billboard fire textures (`CanvasTexture` turbulent radial fire + additive sparks + soft `style: 'mist'` smoke/steam), never `ConeGeometry` fire triangles.
  - Real 20k-triangle CC0 `.glb` assets: `ferro_rod.glb`, `survival_knife.glb`, `campfire_grill_grate.glb`, `grilled_sausage.glb`, `fallen_wooden_log.glb`, `pine_tree.glb`, `snowy_winter_oak_tree.glb`, `mossy_boulder.glb`.
  - Real Poly Haven PBR maps: `snow_02`, `knotted_pine_bark`, `ash_veneer`, `forest_ground_04`, `snowy_hillside_1k.hdr`.
  - Displaced snowy terrain contour + realistic multi-faceted split logs with distinct dark bark exterior & bright grain interior.

- **Verified Sources:**
  - https://de.wikipedia.org/wiki/Feuerstahl
  - https://de.wikipedia.org/wiki/Kienspan
  - https://en.wikipedia.org/wiki/Batoning
