# VISUAL_SPEC — Bewohnbare Erde (`episodes/bewohnbare_erde`)

> Statut : **PLAN & RECHERCHE VALIDÉS** — inspiré du concept pédagogique de `video insperation/today.mp4` (visualisation proportionnelle de la concentration humaine sur Terre), entièrement réécrit en narration causale **Wissenssnack** (`Natur & Wissenschaft`, Alltagsdeutsch `du`) avec modèle 3D original.

---

## 1. Brief
- **Inspiration analysée (`video insperation/today.mp4`, `13.0 s`):** la référence montre *quoi* (52 % de l’humanité vit dans 7 pays sur un camembert 2D muet avec drapeaux) sans jamais expliquer *pourquoi* la Terre est occupée de manière si inégale.
- **Sujet & Angle retenu (`bewohnbare_erde`, vérifié absent de `TOPIC_INDEX.json` et `topics`):** **« Warum quetscht sich fast die ganze Menschheit auf einen winzigen Teil der Erde? »** — Modèle causal en 3D (route `causal-discovery` dans `HOW_IT_WORKS_BLUEPRINT.md`) partant d’un globe entier apparemment spacieux et retirant couche par couche les obstacles géographiques réels (`71 % Ozeane` → `Eis, Wüste & Hochgebirge` → `Ackerland & Wald`), jusqu’aux minces corridors côtiers et fluviaux (~1 % de surface urbaine).
- **Identité Wissenssnack (`AGENTS.md` §9 & `BRAND_GUIDE.md`):**
  - Palette : fond sobre `#111111` (studio cosmique profond), or `#FFCE00` (`captionTheme: "wissenssnack"`, `--theme wissenssnack`, colonnes humaines & repères), accent rouge `#DD0000` ponctuel (zones inhabitables / surcharge). Matériaux du globe, eau, neige, sable, forêt et ville conservés réalistes.
  - Ouverture exacte sur la première action : *« Dein Wissenssnack für heute: Warum quetscht sich fast die ganze Menschheit auf einen winzigen Teil der Erde? »*
  - Fin master : *« Mehr Futter fürs Hirn? Dann folg uns! »* (variante YouTube `abonnier` dans `post_info.txt` sans double rendu).
- **Hypothèse de performance (`PLAYBOOK_PERFORMANCE_VIDEO.md` H1 + H3):**
  - *Hypothèse :* Combiner un visuel 3D planétaire immédiat (rotation + colonnes or uniformes dès `0 s`) avec la révélation causale de *pourquoi* (eau + glace + désert + agriculture → 1 % villes) sur ~52–54 s améliore les `saves/shares` et `follows` (Wissenssnack série quotidienne) par rapport à un simple graphique 2D sans explication.
  - *KPI cible :* `stayed`, `AVD/APV`, `saves/shares`, `follows / 1 000 views` à 24 h / 72 h / 7 j après publication manuelle ultérieure.

---

## 2. Recherche & vérifications factuelles

| Affirmation dans le script | Source consultée (28/12/2026) | Statut & Limite |
|---|---|---|
| **71 % der Erde sind Ozeane, 29 % Land** (rapport ≈ 3,45× plus serré une fois l’eau retirée). | Données géographiques globales standard + [Our World in Data — Land Use](https://ourworldindata.org/global-land-for-agriculture) | **Vérifié** |
| **Fast ein Drittel des Landes ist Eis (~10 %) oder Wüste/Fels (~19 %)** → **~71 % des Landes = ~20,6 % (~1/5) der Gesamterde bewohnbar**. | [Our World in Data / FAO](https://ourworldindata.org/global-land-for-agriculture) : glaciers `~10 %`, terres stériles/déserts `~14–19 %`, terres habitables `~71–76 %` du sec (`~20–22 %` du globe). | **Vérifié** — L’expression *« fast ein Drittel »* et *« rund ein Fünftel »* reflète exactement la marge FAO/OWID. |
| **Fast die Hälfte des bewohnbaren Landes = Landwirtschaft (`~44–50 %`), über ein Drittel = Wald (`~37 %`), Städte ≈ 1 %.** | [Our World in Data / FAOSTAT](https://www.fao.org/faostat/) : agriculture `~44–50 %` (élevage + cultures), forêts `~37 %`, zones bâties urbaines `~1 %` des terres habitables. | **Vérifié** |
| **Milliarden an flachen Küsten und Flüssen :** ~40 % à moins de 100 km d’une côte ; ~33,5 % sous 100 m d’altitude (sur <16 % des terres habitées). | [UN Coastal Population Indicator](https://www.un.org/esa/sustdev/natlinfo/indicators/methodology_sheets/oceans_seas_coasts/pop_coastal_areas.pdf) & Cohen & Small (*PNAS*, [PubMed 9812948](https://pubmed.ncbi.nlm.nih.gov/9812948/)). | **Vérifié** — Les hauteurs de colonnes 3D sont illustratives proportionnellement aux bandes de surface, sans prétendre modéliser chaque recensement municipal. |
| **Licences assets :** textures Terre 2K (`earth_atmos_2048.jpg`, `earth_normal_2048.jpg`, `earth_specular_2048.jpg` — `mrdoob/three.js` MIT / NASA Blue Marble) ; arbres `pine_tree.glb`, rochers `mossy_boulder.glb`, piétons `walking-pedestrian-man.glb`, `human-figure-walking-pose.glb` (Mint CC0) ; textures PBR `snow_02`, `coast_sand_01`, `forest_ground_04` (Poly Haven CC0). | `assets/SOURCES.md` vérifié localement | **Vérifié** |

---

## 3. Créativité & comparaison des 3 angles originaux

| Critère | Angle A — « Terre habitable par soustraction causale 3D » (**RETENU**) | Angle B — « 97 % d’eau salée vs goutte d’eau douce » | Angle C — « 8 milliards debout sur une île vs champs » |
|---|---|---|---|
| **Lien pédagogique avec `today.mp4`** | Reprend exactement le thème démographie/espace mondial tout en répondant au « pourquoi » absent du camembert 2D. | Thème connexe (proportionnalité) mais porte sur l’eau, proche du sujet `wasserfilter` déjà existant. | Plus abstrait ; repose sur une estimation de surface corporelle debout. |
| **Modèle 3D évolutif continu** | Globe Terre 2K + plateforme géologique en coupe évolutive (Océans → Glace/Désert/Montagnes → Champs/Forêt → Villes côtières/fluviales). | Cube d’eau décroissant sur globe. | Foule statique difficile à distinguer sans grille 2D. |
| **Compréhension en muet** | Immédiate : eau retirée = colonnes 3,4× plus hautes ; glace/sable écartés = colonnes encore plus hautes ; champs/arbres apparaissent = foule concentrée sur 1 % doré. | Forte aussi mais thème secondaire. | Risque d’abstraction sans narration. |
| **Décision** | **CHOISI** | Écarté | Écarté |

---

## 4. Progression & Storyboard (`episode.json`)

| Étape | `part` | Problème visible | Changement causal unique | Retest visible | `times` |
|---|---|---|---|---|---|
| 0 (`firstTest`) | *(base)* | Le globe semble vaste avec des colonnes uniformes partout | *(base)* | Colonnes basses et espacées sur 100 % du globe | `0.0–10.5` |
| 1 | `ozeane` | 71 % de la planète est de l’eau salée inhabitable | Détacher la coque et le segment océanique (`71 %`) | Les colonnes migrent sur `29 %` de terres et grimpent >3× plus haut | `[11.0, 13.0, 20.2]` |
| 2 | `eis_wueste` | Près d’un tiers du sec est glace, désert ou haute montagne | Écarter pôles glacés, dunes et pics rocheux | Plus que `~1/5` de la Terre utilisable ; densité encore renforcée | `[22.4, 24.4, 32.6]` |
| 3 | `fluesse_kuesten` | Près de la moitié des terres habitables nourrit l’humanité et >1/3 est forêt | Révéler champs, forêts CC0 et corridors côtiers/fluviaux (`~1 %` urbain) | Foyers dorés et tours citadines concentrés le long des fleuves et côtes (`finishedAt: 44.8`) | `[34.4, 36.4, 45.6]` |

---

## 5. Journal d’exécution

| Date | Phase | Statut | Entrée / Sortie | Commande & Résultat réel | Remarques |
|---|---|---|---|---|---|
| 28/12/2026 | 0. Préflight & Analyse | `PASS` | `video insperation/today.mp4`, `TOPIC_INDEX.json`, `BRAND_GUIDE.md` | `export-check`: 13 slots, 0 issue ; `topics`: `bewohnbare_erde` libre. | Textures 2K NASA/Three.js placées dans `assets/textures/earth/` et sourcées dans `assets/SOURCES.md`. |
| 28/12/2026 | 1–3. Plan structurel | `TODO` | `script_de.txt`, `episode.json`, `VISUAL_SPEC.md` | À valider via `npm run studio -- plan --dir episodes/bewohnbare_erde` avant voix ElevenLabs | — |


### Export verified before cleanup (2026-12-28T12:04:41.596971+00:00)

Technical copy verification only; manual review notes preserved as recorded.

```json
{
  "export": "export/sprint_03/02_bewohnbare_erde",
  "sha256": {
    "video.mp4": "9495de9d02e0dc07b6553929345e0e9a567b73266d18655cacbd28edecd2fd8d",
    "thumbnail.png": "301383f32e74b97b04a06593dcec972546748c171a2dd46f65cde3eca73d9e5c",
    "post_info.txt": "f492e8aedce075e45e5b02472d075e9483543c25bfd88d21780c734afee7d6ed"
  },
  "source": "d089f608f2b45d4aeb949b0e2f1cb1b2369a617ff7312559523641226a4e3b70",
  "clips": [
    "4a53712710ee7cc9843a21e75f4231e77210debbab861251e1cf2d9b8ecb9ab5",
    "2d870d9fc9e717da21b7dfcaa03fb0bb33ee5e0511586d4d39f931f07cfdeaf7"
  ],
  "review": {
    "progression": "0.0-10.5s (firstTest): Rotierender 2K-NASA-Globus und geschichtete Plattform im #111111 Wissenssnack-Studio, goldene (#FFCE00) Säulen gleichmäßig über 100 % der Erde verteilt. 10.6-19.5s (ozeane): Blaue 71-%-Ozean-Schale und blaues Kugelsegment lösen sich nach hinten ab, alle Bevölkerungssäulen rücken auf die verbleibenden 29 % Festland und wachsen >3x höher. 20.0-30.4s (eis_wueste): Fast ein Drittel der Landfläche kristallisiert mit snow_02-Gletscherkappe, Wüstensand und facettierten Felsgipfeln heraus und gleitet links aus dem bewohnbaren Relief; Säulen verdichten sich auf ~1/5 der Gesamterde. 30.4-41.8s (fluesse_kuesten): Ackerfurchen (~48 %), CC0-Kiefernwald (~37 %) und ein Flusslauf mit beleuchteter ~1-%-Goldstadt-Plattform (Wolkenkratzer, CC0-Fußgänger, hohe Goldsäulen) setzen sauber auf (finishedAt 40.6s). 42.6-49.5s (reveal/return): Gesamtansicht zeigt sowohl die geklumpten Küsten-/Fluss-Hotspots auf dem Globus als auch die sortierten Landnutzungs-Segmente vor der nahtlosen Rückkehr zu 0.0s.",
    "video": "9495de9d02e0dc07b6553929345e0e9a567b73266d18655cacbd28edecd2fd8d",
    "mute": "In verify_frames/muted.mp4, build.png und phone_*.png ist die gesamte Kausalkette ohne Ton eindeutig erkennbar: gleichmäßige Säulen -> Ablösen der blauen Wassermasse + Verdreifachung der Säulenhöhen -> Herausgleiten von Eis/Sand/Gipfeln -> Aufgliederung in Äcker, Bäume, Flussband und goldene 1-%-Stadtspitzen.",
    "explanation": "Alltagsdeutsch DACH (du), öffnet auf der ersten sichtbaren Drehbewegung exakt mit 'Dein Wissenssnack für heute: Warum quetscht sich fast die ganze Menschheit auf einen winzigen Teil der Erde?' und endet mit 'Mehr Futter fürs Hirn? Dann folg uns!' (YouTube-Abonnier-Variante in post_info.txt).",
    "sound": "ElevenLabs Markus (IeQubAjK1ujbppIdhJw4), 49.09s Sprechspur auf 49.50s final_mix.mp3 (style=doc, Musik -14.2 dB vs. Stimme, SFX -6.0 dB vs. Stimme, Peak-Ratio 0.45) mit Wasser-, Thud-, Snap- und Ting-Akzenten exakt auf den Phasenwechseln.",
    "cover": "thumbnail.png (1080x1920, --theme wissenssnack): Gold/Schwarz-Rahmen (#FFCE00 / #111111), knackige Frage oben im dunklen Verlauf ('WARUM QUETSCHT SICH DIE MENSCHHEIT HIER?') über dem freigestellten 2K-Globus mit konzentrierten Goldsäulen und dem sortierten 3D-Erdmodell ohne Überlagerung.",
    "facts": "Alle Prozentangaben über Our World in Data / FAOSTAT (~71% Ozeane, 29% Land; ~10% Gletscher + ~19% Wüste/Fels = fast 1/3 Landverlust -> ~20,6% Gesamterde bewohnbar; ~48% Landwirtschaft, ~37% Wald, ~1% Stadtfläche) sowie UN/Cohen & Small PNAS (Küste & <100 m Tiefland) belegt."
  }
}
```
