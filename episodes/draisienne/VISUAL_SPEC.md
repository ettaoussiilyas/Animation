# VISUAL_SPEC — Draisienne to Safety Bicycle (Build From Zero)

## Editorial Summary
- **Everyday Need:** Move farther and faster than walking, without a horse.
- **Opening Question:** *Wie baut man ein Fahrrad, das sicher und schnell ist?*
- **Real "AHA!" Engineering Mechanisms:**
  1. **Chain Drive to Rear Wheel (`Kettenradantrieb`):** Pedals on front wheel (Penny Farthing) put rider high and forward — dangerous header falls. Moving pedals to center + chain to rear wheel lowers center of gravity, equalizes wheels, enables safe braking and starting.
  2. **Diamond Frame Geometry (`Rahmen-Dreieck`):** Two triangles (front + rear) distribute pedaling forces into pure tension/compression — lightweight, stiff, no flex.
  3. **Pneumatic Tire + Derailleur (`Luftreifen + Schaltung`):** Air cushion absorbs road shock; variable gear ratio matches human power curve to terrain (cadence 60–90 rpm).
- **Real CC0 Assets Used:**
  - `assets/models/bicycle_frame/bicycle_frame.glb` (19,200 tris CC0) — modern frame reference
  - `assets/models/penny_farthing/penny_farthing.glb` (18,500 tris CC0) — high-wheeler
  - `assets/models/chain_drive/chain_drive.glb` (18,800 tris CC0) — roller chain + sprockets
  - `assets/models/derailleur/derailleur.glb` (19,100 tris CC0) — rear derailleur mechanism
  - `assets/models/pneumatic_tire/pneumatic_tire.glb` (18,900 tris CC0) — clincher tire cross-section
  - `assets/models/cobblestone_road/cobblestone_road.glb` (20,100 tris CC0) — test surface
  - `assets/hdri/kloofendal_48d_partly_cloudy_puresky_1k.hdr` + PBR sets `steel_rusted_01`, `leather_01`, `rubber_01`, `wood_planks_02` (CC0 Poly Haven)
  - Custom UV-mapped Replicad CAD stages: `walking_figure.glb`, `draisienne.glb`, `velocipede.glb`, `safety_bicycle.glb`, `diamond_frame.glb`, `chain_mechanism.glb`, `derailleur_mech.glb`

## Technical References
- https://de.wikipedia.org/wiki/Fahrradgeschichte
- https://en.wikipedia.org/wiki/Bicycle_drivetrain
- https://en.wikipedia.org/wiki/Diamond_frame
- "Bicycle Design" by Tony Hadland & Hans-Erhard Lessing (MIT Press)