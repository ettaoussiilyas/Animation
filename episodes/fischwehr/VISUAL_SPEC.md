# VISUAL_SPEC — Fischwehr (Ancient Tidal Fishing Weir)

## 1. Visual Direction & Reference Match (`inspiration/video_1.mp4`)
- **Format:** 9:16 Portrait (`1080x1920`), `24 fps`, German DACH (`du`), target `~43–45s` (`45.0s` draft -> realign to `voice.mp3`).
- **Environment:** Shallow turquoise tidal bay (`createOceanCutaway`-style sunlit translucent turquoise water over a warm brown mud seabed cutaway, scattered seabed pebbles, distant misty mountain coastline, bright sky with clouds transitioning smoothly through a sunset -> starry night low-tide -> sunrise high-tide timelapse in Stage 4).
- **Real Assets:**
  - `fisherman-character.glb` (CC0 fisherman standing ankle-deep in tidal water)
  - `medieval-spear.glb` (CC0 fishing spear thrusting at fast fish in Stage 0)
  - `atlantic_salmon.glb` (CC0 fish swimming with smooth body-turn steering paths)
  - Replicad CAD `weir_parts.glb` (`stake`, `wattle_panel`, `curved_wattle`, `gate_wing`, `wooden_mallet`)

## 2. Progressive Layer Registry (`parts` in `createScene`)
1. **`firstTest` (`0.0–6.5s`):** Coastal cutaway framing fisherman holding `medieval-spear.glb`, darting thrust splashes into mud (`style: 'mist'`), silver fish zip away undamaged (`micro-shake`).
2. **`holzpfahl_linie` (`6.5–13.5s`, `times: [6.8, 8.0, 11.8]`):** Straight line of wooden stakes (`Holzpfähle`) driven down into mud with wooden mallet cue; fish swim right through the open gaps between stakes.
3. **`geflochten_zaun` (`13.5–22.0s`, `times: [13.2, 14.8, 20.5]`):** Woven horizontal branch bays thread cleanly onto the stake line (`Wing A`), casting a crisp fence lattice shadow on the mud; tide lowers from high tide (`Flut`) to falling tide (`Ebbe`), forcing fish onto the wall where they slide off the open end.
4. **`v_form` (`22.0–28.2s`, `times: [21.8, 23.0, 27.5]`):** Second opposing woven wing (`Wing B` stakes + wattle) snaps into place meeting `Wing A` at `58°` V-angle, funneling every fish straight toward the apex.
5. **`fangkammer` (`28.2–45.0s`, `times: [28.4, 29.8, 36.5]`, `finishedAt: 32.0`, `reveal: 35.5`, `return: 41.5`):** Circular woven pen (`Fangkammer`) with narrow inward-pointing V-throat gate drops onto the apex; fish enter one-way and circle trapped inside through a smooth day-night-dawn tidal cycle aerial pullback.

## 3. Silent Storyboard Preview Checkpoints (Before ElevenLabs)
- `1.5s`: Hook — spear thrust in turquoise bay missing fast darting fish.
- `9.5s`: Stage 1 — straight wooden stake line, fish slipping between gaps.
- `17.5s`: Stage 2 — woven branch fence at falling tide, crisp seabed lattice shadow.
- `25.0s`: Stage 3 — wide V-shaped funnel guiding fish toward apex.
- `31.5s`: Stage 4 — circular `Fangkammer` with narrow inward gate & circling trapped fish.
- `38.5s`: Night/dawn tide-cycle aerial reveal showing full working weir.
