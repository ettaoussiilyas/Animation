# VISUAL_SPEC.md — `episodes/lichterkette` (Shunt-Widerstand Bypass Build-From-Zero)

## 1. Track & Asset Architecture (No Primitive Bulbs/Trees)
- **Track:** **Track A** (Electrical Engineering & Micro-Cutaway Physics, 9:16 `1080×1920`, `24 fps`, `63.0s` planning grid -> synced verbatim after ElevenLabs pass).
- **Environment & Cozy Dark-Room Lighting:**
  - Dark cozy evening living room (`background: 0x090d16`, `studio_small_09_1k.hdr` dimmed `envIntensity: 0.22`, warm dark oak tabletop `brown_planks_09`, warm amber bulb light + cool evening rim, `bloom: { threshold: 1.40, strength: 0.26, radius: 0.48 }` so incandescent tungsten coils, `230V` electric arc spark, and amber `Stromfluss` spheres glow vividly without washing out copper posts or dark oxide coating!).
- **CC0 `.glb` Props (Zero Code-Drawn Trees/Bulbs):**
  - `decorated-christmas-tree` (`19,806` tris, `3.13 MB`, Mint CC0) as the background cozy Christmas tree wrapped with glowing light orbs.
  - `christmas-light-bulb` (`18,884` tris, Mint CC0) for neighboring series bulbs #1, #3, #4 in the foreground string!
- **Replicad CAD Parts (`episodes/lichterkette/build_models.mjs` -> `models/bulb_parts.glb`):**
  1. `cutaway_glass_shell`: half-section cutaway rounded glass bulb envelope + frosted green socket collar (`MeshPhysicalMaterial` translucent glass cross-section with crisp cutaway edge).
  2. `bulb_socket`: stepped green plastic base collar + brass side contact sleeves.
  3. `lead_post`: twin copper/nickel vertical internal lead posts (`Haltedrähte`) rising inside the glass dome.
  4. `glass_pinch_stem`: flared internal glass stem pinching both lead posts cleanly at the bottom.
  5. `shunt_wire_coil`: miniature metallic `Zusatzdraht` coil wrapped tightly across both vertical lead posts directly beneath the top filament gap.
  6. `oxide_sleeve`: visible translucent dark-amber/charcoal **insulating oxide jacket (`Isolierschicht`)** surrounding the contact wraps between shunt wire and lead posts (`t = 23–39s`, burns/melts open at `t = 39.2s`!).
  7. `series_wire_track`: smooth dark-green insulated twin-lead string wire connecting Bulbs #1 -> #2 (cutaway hero) -> #3 -> #4 along a curved Christmas tree garland arc!

---

## 2. Stage-by-Stage Beat Audit Table

| Stage / Time | Duration & Rate | Visual State (Exact Screen Action) | Silent Visual Cue / 3D Arrow | German VO Line (Verbatim) | Words |
|---|---|---|---|---|---|
| **Stage 0: `firstTest`** (`0.0–12.0s`) | `12.0s` (`2.58 w/s`) | **0–2.5s Hook:** Dark cozy room with glowing `decorated-christmas-tree.glb`. Macro snap onto Bulb #2: bright flash/pop (`t=1.5s`) -> tree bulbs flash dark (`t=2.0–2.6s`). **5.5–12.0s:** Pull out slightly along 4-bulb series wire: Bulb #2's filament is snapped -> whole chain stays dark & dead. | Sudden bright flash + micro-shake (`t=1.5s`), visible open gap in Bulb #2's top filament (`8.5s`), stalled amber particles (`Strom steht`). | *"Eine einzige Birne auf dem Weihnachtsbaum brennt durch – und eigentlich müsste sofort der ganze Baum dunkel sein. Schließlich sind alle Lämpchen in einer Reihe geschaltet. Eine Lücke, und der Strom steht."* | **31** |
| **Stage 1: `gluehfaden_reihe`** (`12.0–23.0s`) `[11.2, 13.5, 20.0]` | `11.0s` (`2.55 w/s`) | **13.5–19.2s (`17.5s` check):** Intact filament rewinds into action; single continuous stream of bright golden `Stromfluss` spheres marches smoothly left-to-right from Bulb #1 -> #2 -> #3 -> #4. **19.5–22.8s:** Top filament snaps open -> particles immediately freeze dead everywhere. | Continuous moving golden current particle trail + directional flow arrows through all 4 bulbs (`17.5s`). | *"Der Strom fließt hier wie Wasser durch einen einzigen Schlauch: erst durch den Glühfaden der ersten Birne, dann zur nächsten. Reißt dieser dünne Draht, ist die Leitung unterbrochen."* | **28** |
| **Stage 2: `shunt_draht`** (`23.0–35.8s`) `[22.6, 25.0, 32.5]` | `12.8s` (`2.58 w/s`) | **24.5–35.0s (`28.0s` check):** Close macro cutaway directly inside Bulb #2's sliced glass shell: coiled top `Glühfaden` glows brightly while below it the coiled **`Zusatzdraht` (Shunt)** wrapped in its dark-charcoal **`Isolierschicht`** remains completely dark/idle (`0` particles below). | Clean cutaway showing **two parallel paths**: active glowing amber current exclusively through top `Glühfaden`, dark barrier arrows blocked at lower `Isolierschicht`. | *"Doch tief im Inneren der Birne versteckt sich ein winziger Trick: ein kleiner Zusatzdraht direkt unter dem Glühfaden. Er ist mit einer dünnen Isolierschicht überzogen – solange die Birne leuchtet, fließt hier kein Strom."* | **33** |
| **Stage 3: `durchschlag`** (`35.8–47.5s`) `[35.4, 38.0, 44.5]` *(AHA #1)* | `11.7s` (note `36–49s` in final ~`2.54 w/s`) | **36.0–45.5s (`macro: [36.0, 45.5]`, `39.5s` check):** Top filament snaps dark -> intense electric cyan/white **`230V` arc flash** sparks at the lower shunt collar (`39.0–40.2s`), visibly melting away the dark oxide `Isolierschicht` -> current immediately reroutes through the welded lower `Zusatzdraht` and shoots downstream into Bulbs #3 & #4! | Bright blue-white `230V` lightning arc + glowing weld glow (`0xffa500`) fusing shunt to posts + rerouted golden current bypassing dead top gap. | *"Sobald der Glühfaden aber durchbrennt, staut sich die gesamte Spannung von zweihundertdreißig Volt genau an diesem Punkt. Sie schlägt durch die Isolierschicht hindurch und schweißt den Zusatzdraht fest – ein neuer Weg für den Strom."* | **33** |
| **Stage 4a: `ueberlast_warnung`** (`47.5–54.5s`) `[47.2, 48.2, 57.5]` *(Bonus Fact)* | `7.0s` (`~2.57 w/s` in final `7.8s`) | **47.5–53.5s (`49.0s` check):** Pulls back to 4-bulb string: dead Bulb #2 sits dark with glowing orange shunt wire visible inside, while Bulbs #1, #3, #4 glow noticeably hotter/brighter (`1.35x` emission/halo) showing redistributed `230V/(n-1)` load. | Hot golden-white over-bright halos on surviving bulbs vs dark bypassed Bulb #2. | *"Alle anderen Birnen leuchten weiter, teilen sich jetzt aber etwas mehr Spannung – tausche die kaputte Birne also trotzdem bald aus."* | **20** |
| **Stage 4b: `reveal_return`** (`54.5–63.0s`) `finishedAt: 54.0`, `reveal: 55.5`, `return: 59.5` | `8.5s` (`2.12 w/s`) | **54.5–63.0s (`55.5s` check):** Smooth pullback to full cozy Christmas tree (`decorated-christmas-tree.glb`) wrapped in brightly glowing string lights, with subtle current flow looping past the one dark bypassed bulb, returning seamlessly to opening framing. | Continuous amber bypass streamline passing dark bulb into glowing festive tree. | *"So rettet ein winziger Draht deine gesamte Lichterkette. Geschafft – jetzt weißt du, wie sie funktioniert. Folge für mehr!"* | **18** |

**Word-Rate Check:**
- Across a `63.0s` delivery, `163 words / 63.0s = 2.59 words/sec` (strictly `<= 2.6 w/s` overall!). Note real ElevenLabs TTS duration (`voice.mp3`) will lock exact final timestamps in Step 2.

---

## 3. Spoken-Noun Visual Sync Map

| Spoken Term | Target Frame Window | Visible 3D Anchor on Screen |
|---|---|---|
| `Birne` / `Baum dunkel` | `0.5s – 5.0s` (`1.5s`) | Lit `decorated-christmas-tree.glb` + foreground bulb pop & flash dark |
| `Reihe` / `Strom steht` | `6.0s – 11.5s` (`8.5s`) | 4 bulbs along single green wire + snapped filament gap + stalled particles |
| `Schlauch` / `Glühfaden` | `13.5s – 19.5s` (`17.5s`) | Continuous golden `Stromfluss` stream marching through all 4 glowing filaments |
| `Zusatzdraht` / `Isolierschicht` | `25.0s – 34.0s` (`28.0s`) | Macro cutaway Bulb #2 showing coiled wire wrapped in dark oxide sleeve below filament |
| `230 Volt` / `schlägt durch` | `37.5s – 43.5s` (`39.5s`) | Cyan/white `230V` arc flash melting oxide layer & welding shunt bypass |
| `mehr Spannung` | `48.0s – 53.0s` (`49.0s`) | Surviving bulbs #1, #3, #4 glowing brighter/hotter around dark Bulb #2 |
| `Lichterkette` | `54.5s – 60.5s` (`55.5s`) | Full cozy glowing tree + animated bypass streamline |

---

## 4. Silent Preview Storyboard Check Plan
Capture 7 silent 1080×1920 frames (`0` ElevenLabs credits) at:
- `1.5s` (Hook: lit tree, single bulb flashing/popping)
- `8.5s` (Stage 0: broken filament, series circuit dark)
- `17.5s` (Stage 1: single-path current particles flowing smoothly through bulbs)
- `28.0s` (Stage 2 macro cutaway: intact filament + idle oxide-coated shunt wire)
- `39.5s` (Stage 3 AHA: `230V` arc piercing oxide layer, current rerouting via shunt)
- `49.0s` (Stage 4a: remaining bulbs brighter/hotter, dead bulb #2 dark & bypassed)
- `55.5s` (Stage 4b reveal: full cozy tree glowing with clean current path)
