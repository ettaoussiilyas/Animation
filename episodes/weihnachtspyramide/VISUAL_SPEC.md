# VISUAL_SPEC.md — `episodes/weihnachtspyramide` (Erzgebirge Pyramid Build-From-Zero)

## 1. Track & Asset Architecture (No Toy-Block Primitives)
- **Track:** **Track A** (Thermo-Fluidic & Mechanical Woodcraft Engineering, 9:16 `1080×1920`, `24 fps`, `59.5s`).
- **Environment & Cozy Evening Lighting:**
  - Warm indoor evening studio (`studio_small_09_1k.hdr` dimmed `envIntensity: 0.24`, dark warm mahogany table plane `brown_planks_09`, warm amber candlelight key + cool evening rim light, soft dark cozy bokeh spheres in background, `exposure: 0.92`, `bloom: { threshold: 1.45, strength: 0.22, radius: 0.45 }` so flickering candle flames & orange heat streams glow richly without washing out wood bevels!).
- **CC0 `.glb` Props (Zero Code-Drawn Candles/Figurines):**
  - `red-taper-candle` (`19,068` tris, Mint CC0) & `brass-candle-holder` (`18,692` tris, Mint CC0) x4 seated cleanly on extendable radial wooden candle arms (`placeOnSurface` / exact cradle sockets).
  - `wooden-reindeer-decoration` (`19,816` tris, Mint CC0) & `cartoon-fir-tree` (`19,680` tris, Mint CC0) scaled as carved Erzgebirge miniature wooden figurines on the two rotating wooden tiers!
- **Replicad CAD Parts (`episodes/weihnachtspyramide/build_models.mjs` -> `models/pyramid_parts.glb`):**
  1. `base_frame`: hexagonal chamfered wooden plinth with cutaway front window on lower bearing housing + 4 extendable slotted radial candle-holder trays (`Kerzenarme`) + 4 slender tapered pyramid corner struts rising up to the top crown ring (`Z > 0` open framing so interior rotating tiers stay 100% unobstructed!).
  2. `rotor_hub` & `rotor_blade`: top chamfered wooden hub (`Y = 2.68m`) + 10 tapered curved-tip paddle blades (`Flügel`), individually pivoted around radial spoke axes so they smoothly tilt from `0°` (Stage 0 stalled flat wheel) -> `30°` (Stage 1 angled turbine!).
  3. `center_axle_and_tiers`: central wooden spindle (`Mittelachse`) + 2 stepped chamfered round tiers (`Holzteller` at `Y = 0.72m` & `1.54m`), initially detached in Stages 0–1 and locking rigidly to the rotor in Stage 2 (`mittelachse`).
  4. `metal_tip`: sharp polished conical brass/steel pivot pin mounted on bottom end of `Mittelachse`.
  5. `glass_bearing_cup`: small translucent precision-revolved concave glass cup (`Glaslager`, Replicad `.revolve()`, `MeshPhysicalMaterial` transmission/clearcoat blue-glass rim) mounted cleanly in the bottom cutaway pocket at `(0, 0.08, 0)`!

---

## 2. Stage-by-Stage Beat Audit Table

| Stage / Time | Duration & Rate | Visual State (Exact Screen Action) | Silent Visual Cue / 3D Arrow | German VO Line (Verbatim) | Words |
|---|---|---|---|---|---|
| **Stage 0: `firstTest`** (`0.0–11.2s`) | `11.2s` (`2.50 w/s`) | **0–2s Hook:** Warm dark evening table, 4 flickering red taper candles in brass holders glowing warmly around wooden frame; flat `0°` rotor sits stationary above (`Y = 2.68`). **5.0–10.8s:** Rising orange air hits flat horizontal blades, bounces sideways, and wheel stalls (`shake` micro-pulse). | Flickering flames + **orange rising convection particles** hitting `0°` flat blades and stalling (`rotation = 0`). | *"Eine Holzpyramide dreht sich die ganze Nacht – ganz ohne Motor, ganz ohne Strom. Du stellst Kerzen darunter und klebst ein flaches Holzrad nach oben. Doch nichts bewegt sich."* | **28** |
| **Stage 1: `fluegel_winkel`** (`11.2–22.5s`) `[10.8, 12.8, 19.8]` | `11.3s` (`2.57 w/s`) | **12.5–15.5s:** Upper close-up on wooden rotor blades rotating uniformly from `0°` -> `30°` tilt (`Flügel schräg`). **15.5–22.5s:** Orange hot-air particles strike tilted blades, split tangentially, and drive smooth rotor spin! | Tilted **30° blade angle** + **orange curved thrust arrows** splitting off blade underside into horizontal torque arrow. | *"Der Trick ist die Neigung. Du drehst die Flügel schräg – wie eine kleine Turbine. Die heiße Luft steigt nach oben, prallt schräg dagegen und schiebt das Rad endlich an."* | **29** |
| **Stage 2: `mittelachse`** (`22.5–33.8s`) `[22.0, 24.0, 29.8]` | `11.3s` (`2.48 w/s`) | **23.5–26.5s:** Central vertical wooden spindle (`Mittelachse`) + 2 carved `Holzteller` tiers (`wooden-reindeer` + `fir-tree`) lock onto rotor. **26.5–29.5s:** Whole assembly spins. **29.5–33.8s:** Base tip grinds on bare wood -> slows, jerks, stutters to halt (`shake`). | Lower base friction **red sparks + glowing heat ring** on bare wood socket as spin jerks to a stop. | *"Jetzt verbindest du das Flügelrad fest mit einer Mittelachse und den Holztellern. Sobald das Rad sich dreht, läuft die ganze Pyramide mit – doch plötzlich stockt und ruckelt sie."* | **28** |
| **Stage 3: `glaslager`** (`33.8–45.2s`) `[33.4, 36.2, 42.5]` *(AHA #1)* | `11.4s` (`2.37 w/s`) | **34.5–44.5s (`macro: [34.5, 44.5]`):** Macro push-in to open lower bearing cutaway: red friction stutter pauses -> sharp **metal pivot tip (`Metallachse`)** lowers onto concave translucent **`Glaslager` glass cup** (`36.2s`). Red friction disappears immediately; axle glides smoothly & silently! | Clear **glass cup cross-section** + gleaming metal needle tip + smooth green/cyan motion arc replacing red friction glow. | *"Auf Holz entsteht zu viel Reibung. Die Lösung ist eine winzige Glasschale ganz unten als Lager. Die spitze Metallachse dreht sich fast reibungslos – leise und komplett flüssig."* | **27** |
| **Stage 4a: `kerzen_abstand`** (`45.2–51.0s`) `[44.8, 47.0, 54.0]` *(AHA #2)* | `5.8s` (`2.24 w/s`) | **45.5–50.8s:** Pull slightly out to mid-wide shot showing candle arms sliding radially outward (`r = 0.65 -> 1.18m`) directly beneath outer **`Flügelspitzen`**! Glowing radial torque lever bar pulses between axle & flame center while rotor spin visibly accelerates to strong steady glide. | Glowing amber **radial `Hebelarm` bar** (`center -> outer blade tip`) + faster smooth spiral airflow. | *"Stell die Kerzen genau unter die Flügelspitzen – dort ist der Hebelarm am größten."* | **13** |
| **Stage 4b: `reveal_return`** (`51.0–59.5s`) `finishedAt: 52.8`, `reveal: 54.8`, `return: 57.5` | `8.5s` (`2.47 w/s`) | **51.5–59.5s:** Full slow portrait pullback framing complete spinning Erzgebirge `Weihnachtspyramide` with glowing warm candles, rising amber airflow spirals, revolving wooden deer & trees, cozy bokeh, and loop back to opening shot. | Continuous warm orange spiral updraft + steady rotation across all tiers. | *"Schon treibt pure Kerzenwärme das ganze Kunstwerk an – stundenlang, ganz ohne Kabel. Geschafft – du hast eine Weihnachtspyramide gebaut. Folge für mehr!"* | **21** |

**Word-Rate Verification (`<= 2.6 words/sec`):**
- Stage 0: `28 / 11.2s = 2.50 w/s`
- Stage 1: `29 / 11.3s = 2.57 w/s`
- Stage 2: `28 / 11.3s = 2.48 w/s`
- Stage 3: `27 / 11.4s = 2.37 w/s`
- Stage 4a: `13 / 5.8s = 2.24 w/s`
- Stage 4b: `21 / 8.5s = 2.47 w/s`
- **Total:** `146 words / 59.5s = 2.45 w/s`!

---

## 3. Silent Preview / Storyboard Check Plan
Capture silent 1080×1920 frames (`0` ElevenLabs credits spent) at:
- `1.5s` — Hook: dark warm evening, glowing candles, stationary flat `0°` rotor above frame
- `8.5s` — Stage 0 failure: rising amber heat hitting flat blades, zero spin
- `19.0s` — Stage 1: tilted `30°` `Flügel` + orange convection split-torque arrows spinning rotor
- `28.5s` — Stage 2: `Mittelachse` + tiers (`wooden-reindeer` + `cartoon-fir-tree`) spinning then friction stutter at base
- `40.0s` — Stage 3 macro cutaway: concave `Glaslager` glass cup + sharp metal pivot tip gliding smoothly
- `48.0s` — Stage 4a: candles shifted radially outward directly beneath outer `Flügelspitzen` + `Hebelarm` bar
- `55.5s` — Stage 4b finale reveal: full spinning wooden pyramid + cozy evening bokeh
