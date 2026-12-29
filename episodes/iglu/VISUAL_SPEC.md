# VISUAL_SPEC.md — `episodes/iglu` (Survival Iglu Build-From-Zero)

## 1. Track & Asset Architecture (No Primitive Placeholders)
- **Track:** **Track A** (Structural & Thermal Civil/Survival Engineering, 9:16 `1080×1920`, `24 fps`, `59.5s`).
- **Environment & Lighting:**
  - `createCinematicOutdoorLighting` + `/assets/hdri/snowy_hillside_1k.hdr` (`envIntensity: 0.40`, `exposure: 0.92`, `hdriBackground: true`) + crisp horizontal blizzard mist sprites (`style: 'mist'`).
  - Terrain cutaway block: layered tundra snow top (`assets/textures/snow_02/`) over frozen sub-crust soil (`forest_ground_04` darkened/frosted) so Stage 3 ground excavation (`Grube` + `Schlafpodest`) reads immediately in cross-section without clipping.
- **CC0 `.glb` Props (Zero Code-Drawn Humans/Tools):**
  - `man-shoveling-snow` (`18,734` tris, Mint CC0) / `human-figure-walking-pose`
  - `snow-shovel` (`19,382` tris, Mint CC0) + existing `survival_knife` (block cutter / snow saw stand-in)
  - `metal-camping-lantern` (`19,304` tris, Mint CC0) & `rolled-sleeping-bag` (`18,974` tris, Mint CC0) placed on the `Schlafpodest`
  - Physical 3D frost-thermometer stake planted in the foreground snowbank (`-20°C` crimson alcohol column + frost rim — zero HUD clutter!).
- **Replicad CAD Parts (`episodes/iglu/build_models.mjs` -> `models/iglu_parts.glb`):**
  1. `loose_shelter`: cracked flat loose-snow test walls + segmented roof slabs (animated via `Rapier3D` / deterministic fracture collapse at `t = 6.5–9.8s`).
  2. `wind_snow_quarry`: terraced wind-packed snowbank (`Windschnee`) with cut-block niches.
  3. `spiral_blocks`: ~32 individually trimmed beveled wind-snow blocks positioned along a continuous **ascending inward-leaning helical spiral** (`r(θ)` shrinking smoothly into a catenary/parabolic dome, cut cleanly at the front `Z > 0` cutaway plane after Stage 2!).
  4. `keystone_wedge`: tapered wedge-shaped `Schlussstein` slightly tilted (~8°) that drops vertically into the top aperture and seats tightly by arch compression.
  5. `ground_cutaway_trap`: excavated entrance tunnel + sunken `Grube` trench (`Y_floor - 0.55m`) stepping cleanly up onto the raised `Schlafpodest` (`Y_floor + 0.35m` above tunnel ceiling!).
  6. `vent_collar`: small offset cylindrical aperture (`Luftloch`, ~25° off-apex) punched cleanly through an upper dome block.
  7. `ice_glaze_shell`: thin translucent high-clearcoat/low-roughness (`transmission/opacity ~0.35`, `roughness: 0.12`) inner `Eisschicht` lining hugging the interior cutaway wall.

---

## 2. Stage-by-Stage Beat Audit Table

| Stage / Time | Duration & Rate | Visual State (Exact Screen Action) | Silent Visual Cue / 3D Arrow | German VO Line (Verbatim) | Words |
|---|---|---|---|---|---|
| **Stage 0: `firstTest`** (`0.0–11.5s`) | `11.5s` (`2.52 w/s`) | **0–2s Pattern Interrupt:** Howling horizontal blizzard (`mist`), barren treeless tundra, `-20°C` snow-stake thermometer, hiker struggling. **5.5–9.8s:** Builds loose powder wall + flat snow roof -> cracks & caves straight down (`shake: 0.03`). | Swirling horizontal white snow gusts; downward red fracture crack & sudden slab drop. | *"Du bist im Schneesturm gestrandet – minus zwanzig Grad, weit und breit kein einziger Baum. Aus lockerem Schnee baust du eine Hütte, doch das Dach bricht sofort über dir ein."* | **29** |
| **Stage 1: `schneebloecke_spirale`** (`11.5–22.5s`) | `11.0s` (`2.45 w/s`) | **11.5–14.5s:** Pans to wind-packed snowbank (`Windschnee`); crisp beveled rectangular blocks cut clean. **14.5–22.5s:** Blocks spiral upward around an inward-tilting helical ramp (`Spirale`), leaning block-on-block without flat ring seams. | Curved helical progression + amber contact highlights where each block braces its neighbor. | *"Der Trick ist harter Windschnee. Du schneidest feste Blöcke und stapelst sie nicht gerade, sondern in einer nach innen geneigten Spirale – so stützt jeder Block den nächsten."* | **27** |
| **Stage 2: `schlussstein`** (`22.5–34.0s`) | `11.5s` (`2.43 w/s`) | **22.5–27.0s:** Macro tilt up to apex; slightly angled `Schlussstein` wedges into top slot (`24.5s`). **27.0–30.5s:** Arch locks. **30.5–34.0s:** Low ground push-in -> icy blizzard wind blasts horizontally through ground-level opening (`shake: 0.025`). | Glowing **amber compression arrows** curving along dome ribs down into ground; sharp **icy blue wind arrows** rushing straight inside low door. | *"Ganz oben klemmst du einen leicht schrägen Schlussstein hinein. Sofort hält die Kuppel nur durch Druck – ganz ohne Holz oder Mörtel. Doch am Eingang fegt eiskalter Wind herein."* | **28** |
| **Stage 3: `kaeltefalle`** (`34.0–46.0s`) *[AHA #1]* | `12.0s` (`2.50 w/s`) | **34.0–38.5s:** Crisp vertical **ground & front-shell cutaway** opens; excavator cuts sunken tunnel/trench (`Grube`) below ground and raised `Schlafpodest` (`Podest`) above tunnel height (`rolled-sleeping-bag` + warm lantern on top). **38.5–46.0s:** Convection loop animates in cross-section. | Heavy **blue `Kaltluft` particles + sinking downward arrows** pooling inside `Grube`; **warm orange `Warmluft` particles + rising curved arrows** staying trapped on `Podest`. | *"Darum gräbst du den Eingang tiefer als deinen Schlafplatz. Kalte Luft ist schwerer und sinkt in die Grube ab – die warme Luft steigt nach oben und bleibt auf dem Podest."* | **30** |
| **Stage 4a: `lueftung`** (`46.0–50.2s`) *[AHA #2a]* | `4.2s` (~`2.38 w/s`) | **46.0–50.2s:** Camera pushes slightly up toward upper dome wall near apex; neat `Luftloch` (~25° off center) bores open, releasing faint curling CO₂/vapor wisps while foggy interior haze clears. | Faint grey-white **vapor mist wisps** exiting `Luftloch` upward + tiny fresh air arrow balance. | *"Ein kleines Luftloch oben verhindert Stickluft durch deinen Atem."* | **10** |
| **Stage 4b: `eisschicht`** (`50.2–59.5s`) *[AHA #2b + Reveal + Loop]* | `9.3s` (~`2.47 w/s`) | **50.2–55.0s:** Warm lantern glow sweeps inner snow wall, glazing pores into a thin translucent glossy **`Eisschicht`** sealing block seams windtight. **55.0–59.5s:** Pullback half-cutaway finale (`finishedAt: 55.0`, `reveal: 56.5`, `return: 58.2`) looping to tundra blizzard outside. | Glossy specular ice-glaze shimmer inside dome; orange heat pocket glowing stably on `Podest`, blue air blocked in `Grube`, blizzard bouncing off sealed exterior. | *"Und innen schmilzt ein wenig Wärme den Schnee zu einer dünnen Eisschicht – winddicht und stabil. Geschafft – du hast ein Iglu gebaut. Folge für mehr!"* | **23** |

**Word-Rate Check (Strictly `<= 2.6 w/s`):**
- Stage 0: `29 / 11.5s = 2.52 w/s`
- Stage 1: `27 / 11.0s = 2.45 w/s`
- Stage 2: `28 / 11.5s = 2.43 w/s`
- Stage 3: `30 / 12.0s = 2.50 w/s`
- Stage 4 (combined): `33 / 13.5s = 2.44 w/s`
- **Total:** `147 words / 59.5s = 2.47 words/sec` (zero rushing!).

---

## 3. Spoken-Noun Visual Sync Map

| Spoken Keyword | Approx. Audio Cue | Visible 3D Anchor on Screen |
|---|---|---|
| `Schneesturm` / `minus zwanzig Grad` / `kein Baum` | `0.5s – 4.5s` | Barren white tundra + `-20°C` frost-thermometer stake + horizontal snowstorm particles |
| `lockerer Schnee` / `Dach bricht ein` | `5.6s – 9.8s` | Loose crumbly snow walls + collapsing flat roof slabs with micro-shake |
| `Windschnee` | `11.8s – 13.5s` | Close-up on sculpted wind-packed layered snowbank (`wind_snow_quarry`) |
| `Spirale` | `17.0s – 20.5s` | Elevated ¾ orbit revealing tilted blocks ascending in a single continuous helix |
| `Schlussstein` | `23.0s – 26.0s` | Top macro shot of slightly angled wedge `keystone_wedge` dropping into apex + rib compression arrows |
| `Grube` | `37.2s – 40.5s` | Cutaway cross-section centered on sunken entrance trench filled with pooling blue cold-air arrows |
| `Podest` | `43.0s – 45.8s` | Same cutaway holding `Schlafpodest` glowing with rising orange thermal pocket + lantern/sleeping bag |
| `Luftloch` | `46.5s – 49.0s` | Upper-wall close-up showing small circular hole venting CO₂/vapor wisps |
| `Eisschicht` | `51.8s – 54.8s` | Interior wall sweep showing glossy translucent clearcoat ice shell glazing snow joints airtight |

---

## 4. Quick Preview / Storyboard Check Plan (Pre-Voice & Pre-Export Gate)
Before spending ElevenLabs credits or launching full `1080×1920` render:
1. Run `npm run studio -- plan --dir episodes/iglu` to lock structural timings (`0` schema errors).
2. *(Next build step once approved):* Fetch CC0 props (`man-shoveling-snow`, `snow-shovel`, `metal-camping-lantern`, `rolled-sleeping-bag`), emit `models/iglu_parts.glb` via `build_models.mjs`, build `index.html`, and generate a **zero-credit silent/test preview** (`test_hook.mp4` `0–3s` + `test_macro.mp4` `35–42s`) plus static storyboard inspection PNGs at:
   - `t = 1.5s` (Blizzard + `-20°C` stake + barren tundra framing)
   - `t = 8.5s` (Loose snow roof collapse — zero floating fragments)
   - `t = 19.0s` (**Spiral Readability Check:** continuous helical block tilt clearly visible vs flat rings)
   - `t = 25.5s` (`Schlussstein` + amber compression force arrows)
   - `t = 40.5s` (**Cutaway Camera Angle + Blue/Orange Airflow Check:** front shell sliced cleanly with rim intact, blue air visibly lower in `Grube`, orange air visibly warm on `Podest`, captions safely below `y = 1340px`)
   - `t = 48.0s` (`Luftloch` vapor wisps clearly separated from apex seam)
   - `t = 54.0s` (`Eisschicht` subtle glossy clearcoat glaze without blown-out white sun bloom)
3. Only AFTER visual approval of those preview frames: generate single-take ElevenLabs voiceover (`Markus`), `word_captions.json`, `final_mix.mp3`, run full `render --reviewed`, inspect `build.png` + `phone_*.png` + `thumbnail.png`, and export `--clean`.
