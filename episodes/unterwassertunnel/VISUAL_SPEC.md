# VISUAL_SPEC — Unterwassertunnel v3 (Real CC0/MIT Models + Zero-Clip Raycasting + True Engineering Physics)

## Editorial Summary
- **Everyday Need:** Drive dry across a deep ocean channel without building a huge bridge.
- **Opening Question:** *Wie baut man eine trockene Straße mitten durch tiefes Meer?*
- **Real "AHA!" Mechanism:** Hollow concrete tubes float on water -> internal ballast tanks flood to sink them smoothly to the seabed -> pumping the joint chamber dry causes ocean hydrostatic pressure to compress the EPDM Gina rubber gasket watertight by itself!
- **Real High-Detail `.glb` Assets (Zero Toy Blocks):**
  - `assets/models/ferrari_car/ferrari_car.glb` (1.68 MB, MIT `mrdoob/three.js`)
  - `assets/models/cargo_ship/cargo_ship.glb` (2.16 MB, 19,526 tris CC0 Mint)
  - `assets/models/crane_barge/crane_barge.glb` (2.65 MB, 19,996 tris CC0 Mint)
  - `assets/models/concrete_road_barrier/concrete_road_barrier.glb` (3.75 MB CC0 Poly Haven)
  - Poly Haven 1K HDRI (`belfast_sunset_puresky_1k.hdr`) + 1K PBR sets (`corrugated_iron`, `brushed_concrete`, `coast_sand_rocks_02`, `asphalt_02`)
  - Precision Replicad CAD cutaway geometry (`spundwand.glb`, `querstreben.glb`, `tunnelsegment.glb`, `pump_pipe.glb`)
- **Zero-Collision Verification:**
  - `placeOnSurface(carRig, [rampL, rampR, centerRoad, topRoadL, topRoadR, tunnelRoad], ...)` (`THREE.Raycaster` slope alignment).
  - Solid under-ramp wedges sized strictly beneath slope surface (`no rock poking through asphalt`).
  - Dewatering pipes retract (`t = 32.0s`) BEFORE `tunnelsegment` lowers, and `querstreben` sit strictly above concrete roof clearance (`findOverlaps` = 0).

## Technical References
- https://de.wikipedia.org/wiki/Absenktunnel
- https://en.wikipedia.org/wiki/Immersed_tube
