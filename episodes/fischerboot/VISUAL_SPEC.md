# VISUAL_SPEC — Fischerboot (Build From Zero)

## Editorial Summary
- **Everyday Need:** Go fishing out in coastal waves without capsizing or flooding.
- **Opening Question:** *Wie baut man ein kleines Fischerboot, das im Meer nicht kentert?*
- **Real "AHA!" Engineering Mechanisms:**
  1. **Righting Lever (`Auftrieb vs Ballastkiel`):** A flat raft has no restoring torque and flips in side waves; curving a deep V-hull + bolting a heavy bottom iron keel lowers the center of gravity so tilting creates an automatic pendulum righting moment.
  2. **Helical Propeller Thrust + Self-Draining Scuppers (`Schiffsschraube + Speigatten`):** Angled bronze propeller blades push water astern (Newton recoil), raised flared bow bulwarks deflect spray, scupper slots drain deck water automatically, and a centered stern A-frame gantry lifts heavy salmon nets without rolling the hull.
- **Real CC0 Assets Used:**
  - `assets/models/brass_propeller/brass_propeller.glb` (18,814 tris CC0)
  - `assets/models/atlantic_salmon/atlantic_salmon.glb` (18,994 tris CC0)
  - `assets/models/wooden_dock_pier/wooden_dock_pier.glb` (19,882 tris CC0)
  - `assets/models/red_buoy/red_buoy.glb` (19,350 tris CC0)
  - `assets/models/life_buoy/life_buoy.glb` (19,130 tris CC0)
  - `assets/models/small_fishing_boat/small_fishing_boat.glb` (19,878 tris CC0 harbor sister boat)
  - `assets/models/wooden_crate_01/wooden_crate_01.glb` (CC0 Poly Haven)
  - `assets/hdri/belfast_sunset_puresky_1k.hdr` + PBR sets `blue_painted_planks`, `brown_planks_09`, `corrugated_iron` (CC0 Poly Haven)
  - Custom UV-mapped Replicad CAD boat structural stages (`raft_deck.glb`, `hull_keel.glb`, `motor_mount.glb`, `cabin_gantry.glb`)

## Technical References
- https://de.wikipedia.org/wiki/Fischkutter
- https://en.wikipedia.org/wiki/Ship_stability
