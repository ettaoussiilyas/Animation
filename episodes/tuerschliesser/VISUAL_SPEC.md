# VISUAL_SPEC — Türschließer (`episodes/tuerschliesser`)

> Statut : **MODE PLAN** (préflight, recherche, créativité 3 angles, script et structure validés ; aucune voix payante, aucun asset téléchargé, aucun rendu).

---

## 1. Brief
- **Sujet reçu :** *Pourquoi une porte se referme toute seule ?* (demande locale `input/requests/20261226135256-pourquoi_une_porte_se_referme_toute_seule-82c6a3c1.md`)
- **Slug retenu :** `tuerschliesser` (vérifié absent de `TOPIC_INDEX.json` et `npm run studio -- topics`)
- **Langue & ton :** Allemand parlé du quotidien (**Alltagsdeutsch DACH, tutoiement `du`**, phrases courtes et fluides, registre conversationnel entre amis, zéro jargon administratif). Voix prévue à la production : `IeQubAjK1ujbppIdhJw4` (*Markus*).
- **Besoin familier :** Tu entres dans un couloir les mains pleines ; tu veux que la porte se referme toute seule derrière toi sans claquer ni rester bloquée entrouverte.
- **Question UNIQUE :** *Wie geht eine Tür ganz von allein zu, ohne dass sie zuknallt?*
- **Réponse en une phrase :** Un pignon sur crémaillère stocke l’énergie de l’ouverture dans un ressort logé dans de l’huile ; au lâcher, un clapet à bille force l’huile à passer par un étranglement puis par une petite encoche finale pour verrouiller le pêne en douceur.
- **Payoff observable :** En coupe X-Ray au-dessus de la porte du couloir, l’huile freine doucement l’arc principal puis accélère un bref instant sur les derniers degrés jusqu’au « clic » net du pêne dans la gâche, sans électricité.
- **Track & durée :** **Track A** (mécanique 3D : `cad_helpers.mjs` Replicad pour crémaillère, pignon, piston, bille-clapet, rainure d’à-coup final + `wooden-interior-door.glb` / `brass-doorknob.glb` Mint CC0). Durée provisoire : **`56.5 s`** (`146` mots, ~`2.58 mots/s`, dans la fenêtre studio `48–60 s`).
- **Hypothèse de performance & variable testée (Playbook §2 & §7) :**
  - *Hypothèse (H1 + H3) :* Ouvrir par une action concrète du quotidien dès `0–3 s` (« mains pleines / ressort nu qui claque *KRACH!* ») sur une durée serrée ~`55 s` vise un meilleur `stayed` YT et davantage de `saves/shares` qu’une explication statique abstraite, sans dégrader la clarté causale.
  - *Variable unique envisagée si A/B ultérieur :* Accroche concrète immédiate vs question mystère.
  - *KPI cible :* Comparaison sur fenêtre égale 24 h / 72 h / 7 j contre médiane comparable de la plateforme (`stayed`, `AVD/APV`, `saves/shares/follows`).

---

## 2. Recherche & vérifications factuelles

| Affirmation / Mécanisme | Source consultée (26/12/2026) | Statut & Limites |
|---|---|---|
| **Autres causes d’une porte qui bouge seule** (hors ferme-porte) : *courant d’air (Durchzug)*, *gonds/bâti inclinés par gravité (schiefes Türband)*, *paumelles hélicoïdales à rampe (Steigband)*. | Connaissance physique de base + synthèse encyclopédique [Türschließer (DE Wikipedia)](https://de.wikipedia.org/wiki/T%C3%BCrschlie%C3%9Fer) | **Vérifié (conceptuel)** — En l’absence d’amortisseur hydraulique, gravité ou courant d’air produisent une fermeture imprévisible ou violente. Limite : l’animation modélise uniquement l’évolution fonctionnelle du ferme-porte mécanique, pas une étude aérodynamique CFD complète. |
| **Obentürschließer à crémaillère & pignon (`Zahnstangen-Ritzel` + `Feder`) :** l’ouverture fait tourner le pignon relié au bras, qui pousse le piston-crémaillère et comprime le ressort interne. | [Door closer (EN Wikipedia)](https://en.wikipedia.org/wiki/Door_closer) & fiches techniques EN 1154 (`dormakaba` / synthèses rack-and-pinion) | **Vérifié** — Représentable fidèlement en CAD Replicad (`pignon` + `crémaillère` + `ressort hélicoïdal`). |
| **Amortissement hydraulique & clapet unidirectionnel (`Einwegventil`):** à l’ouverture, le clapet à bille dans le piston s’ouvre pour laisser l’huile circuler sans effort ; à la fermeture, la bille se ferme et oblige l’huile à passer par des canaux étranglés (`Drosselventil`). | Synthèses techniques `Obentürschließer` (EN 1154) & guides `hydraulic door closer rack and pinion check valve` | **Vérifié** — Principe standard des ferme-portes à came ou crémaillère. Limite : le schéma de flux d’huile (`Partikelsimulation`) est **illustratif** (grossissement pédagogique de la bille et des canaux pour rester lisible sur smartphone). |
| **À-coup final (`Endschlag` / *Latch speed*) :** sur les derniers ~10°–15°, une rainure / canal dédié réduit l’étranglement pour surmonter la friction du joint et du pêne (`Fallenschloss`). | Fiches techniques réglage vitesses `S` (*Sweep*) / `L` (*Latch*) / `BC` (*Backcheck*) | **Vérifié** — Explique concrètement pourquoi la porte accélère légèrement juste avant le clic sans claquer sur toute la course. |
| **Licences des assets pressentis (non téléchargés en MODE PLAN) :** `wooden-interior-door` (`19 164` tris) et `brass-doorknob` (`19 840` tris) repérés via `fetch_3d_asset.mjs search cc0` (Mint CC0) ; pièces mécaniques internes conçues en Replicad CAD (`cad_helpers.mjs`) ; textures bois/métal déjà locales dans `assets/textures/`. | `node scripts/fetch_3d_asset.mjs search cc0 door` (26/12/2026) | **Vérifié en catalogue** — Téléchargement et inspection effective différés à la phase production (interdit en `MODE: PLAN`). |

---

## 3. Créativité & hook — Comparaison de 3 angles originaux

| Critère | Angle A — « Les 3 causes cachées » | Angle B — « Du claquement au clic parfait » (**RETENU**) | Angle C — « Porte coupe-feu EN 1154 » |
|---|---|---|---|
| **Hook Alltagsdeutsch (0–3 s)** | *„Warum knallt deine Tür im Flur plötzlich wie von Geisterhand zu?“* | *„Kennst du das? Du machst die Tür auf, lässt sie los – und sie bleibt einfach stehen. Also hängst du eine Feder dran…“* | *„Wenn es brennt, darf diese Tür keine Sekunde offen bleiben – aber wie schließt sie sich selbst?“* |
| **Geste d’ouverture (0–3 s)** | Une porte oscille avec courant d’air puis gond penché avant de monter un ressort. | Dans un couloir quotidien, on lâche la porte (elle reste ouverte), puis on accroche une simple **Feder** -> *KRACH!* claquement violent et micro-shake. | Fumée orange montant vers une porte lourde d’escalier. |
| **Progression causale** | Risque de disperser les 12 premières secondes entre 3 causes sans prototype unique qui évolue. | **1 seul prototype continu :** `Feder` nue (claque) -> `+ Zylinder mit Öl & Zahnrad` (doux mais dur à ouvrir) -> `+ Kugel-Einwegventil` (ouverture légère !) -> `+ Endschlag-Ölnut` (verrouille le pêne !). | Trop technique / institutionnel ; la fumée distrait de la mécanique pure du vérin. |
| **Compatibilité règles studio** | Risque d’explication catalogue plutôt que construction de zéro. | 100 % conforme (`HOW_IT_WORKS_BLUEPRINT.md`), aucune mention ni vue du boîtier fini avant `finishedAt`. | Moins proche du ton « ami allemand » demandé dans le brief. |
| **Décision** | Écarté | **CHOISI** (meilleur équilibre Playbook H1 action immédiate, Alltagsdeutsch naturel, coupe X-Ray lisible en muet). | Écarté |

---

## 4. Storyboard horodaté (provisoire avant voix)

| Beat & Intervalle | Action physique & État prototype | Narration Alltagsdeutsch (`du`) | Caméra / Focus & Skills | Indice visuel muet & Foley prévu |
|---|---|---|---|---|
| **0. `firstTest`** (`0.0–11.5 s`) | Couloir chaleureux : porte ouverte lâchée reste immobile ; on accroche une **Feder** nue entre dormant et vantail -> la porte claque brutalement (`shake` à `9.2 s`). | *„Kennst du das? Du machst die Tür auf, lässt sie los – und sie bleibt einfach stehen. Also hängst du eine einfache Feder dran. Sie geht zu – aber mit vollem Karacho. Autsch.“* | Plan ¾ couloir (`createCameraSequence`, `shot-director`), légère secousse à l’impact ; Track A + `wooden-interior-door.glb`. | Vibration cadre + impact rouge bref sur gâche. Foley : grincement ressort + `strong_bang.wav`. |
| **1. `hydraulik_zylinder`** (`11.5–25.0 s`) `times: [12.0, 14.0, 22.8]` | La porte s’enferme dans un cylindre transparent rempli d’huile ambrée ; pignon + crémaillère compriment la même **Feder**. L’huile freine la fermeture (*butterweich*), mais à `21.5 s` la main/flèche pousse pour ouvrir : l’huile résiste fort ! | *„Jetzt packst du die Feder in einen Zylinder voller Öl. Ein kleines Zahnrad schiebt den Kolben rein, das Öl bremst ihn sanft ab. Super leise! Nur beim Aufmachen fühlt sich die Tür jetzt richtig schwer an.“* | Push-in macro X-Ray sur l’ensemble crémaillère-cylindre (`setXRayShell` + Replicad CAD). | Flux d’huile jaune freiné dans le petit canal + flèche rouge de résistance à l’ouverture. Foley : `pipe_fit.wav` + `water_flow.wav` atténué. |
| **2. `einwegventil`** (`25.0–38.0 s`) `times: [25.4, 27.4, 36.2]` (**AHA #1**) | Une petite bille-clapet avec mini-ressort s’insère au cœur du piston. Ouverture : la bille décolle, l’huile traverse le large bypass librement (`viel leichter` — le ressort principal comprime toujours mais sans frein d’huile). Fermeture : la bille plaque et force le passage étranglé. Retest : la porte ralentit trop et s’arrête à ~8° du loquet ! | *„Der Trick: eine winzige Kugel als Einwegventil im Kolben. Beim Aufmachen springt sie auf – das Öl strömt frei, die Tür geht viel leichter. Beim Schließen macht die Kugel sofort dicht, alles bremst sanft ab.“* | Très gros plan micro sur la bille du piston (`macro: [25.0, 47.5]`), maintien fixe sur le décollement/collage de la bille. | Bille dorée contrastée + chevrons d’huile bleus/ambre montrant clairement deux chemins distincts. Foley : `pedal_click.wav` + `smooth_run.wav`. |
| **3. `endschlag`** (`38.0–48.2 s`) `times: [38.4, 40.6, 48.2]`, `finishedAt: 47.4` (**AHA #2**) | Une petite rainure latérale (`Ölnut`) est usinée près de la fin du cylindre. Sur les derniers 10°, le piston découvre la rainure -> léger regain de vitesse -> le pêne clique dans la gâche ! Le capot alu glisse sur le mécanisme à `47.4 s`. | *„Nur ganz am Ende bleibt die Tür oft knapp vorm Schloss stehen. Deshalb gibt es kurz vor Schluss eine kleine Ölnut: Ein letzter Mini-Schwung – klick, sauber eingerastet!“* | Glissement latéral du cylindre vers l’extrémité de la rainure puis recul doux vers la serrure (`Klick!`). | Lueur dorée brève sur le pêne entrant dans la gâche sans rebond. Foley : `seal_click.wav` + `metallic_snap.wav`. |
| **4. `reveal` & `return`** (`47.2–56.5 s`) `reveal: 50.2`, `return: 53.8` | Après le verrouillage net (`46.08 s`), plan reculé montrant la porte **complètement fermée et enclenchée** tandis que le capot alu (`closer_cover`) se pose (`47.2–48.2 s`), puis 1 cycle doux d'ouverture/fermeture (`49.1–54.1 s`) suivi d'un maintien porte **100 % fermée** (`54.3–56.5 s`) pour boucler à l'identique sur `t = 0.0 s`. | *„Und oben sitzt alles versteckt in einem kleinen Kasten: ein Türschließer – leise, zuverlässig, ganz ohne Strom. Folge für mehr!“* | Recul ¾ couloir avec marge haute complète autour du boîtier aluminium. | Boîtier alu brossé complet couvrant pignon et vis de réglage, zéro saillie mécanique. Foley : `ting` discret. |

---

## 5. Progression (`episode.json`)

| Étape | `part` | Problème visible | Changement fonctionnel unique | Retest visible | `times` |
|---|---|---|---|---|---|
| 0 (`firstTest`) | *(base)* | Porte reste ouverte ; ressort nu claque fort | *(base)* | Porte claque bruyamment | `0.0–11.5` |
| 1 | `hydraulik_zylinder` | Le ressort nu claque contre le cadre | Enfermer le ressort dans un cylindre d’huile avec pignon & crémaillère | Fermeture douce et silencieuse, mais ouverture trop dure | `[12.0, 14.0, 22.8]` |
| 2 | `einwegventil` | L’huile freine aussi à l’ouverture | Ajouter une bille-clapet unidirectionnelle dans le piston | Ouverture plus légère (`viel leichter`), freinage doux — mais blocage avant le pêne | `[25.4, 27.4, 36.2]` |
| 3 | `endschlag` | La porte ralentit trop avant de verrouiller | Usiner une petite rainure d’huile en fin de course + capot protecteur | Mini-élan final et verrouillage net du pêne (`finishedAt: 47.4`) | `[38.4, 40.6, 48.2]` |

---

## 6. Journal d’exécution

| Date | Phase | Statut | Entrée / Sortie | Commande & Résultat réel | Remarques / Blocage |
|---|---|---|---|---|---|
| 26/12/2026 | 0. Préflight | `PASS` | `TOPIC_INDEX.json`, `input/requests/...`, `export/` | `npm run studio -- export-check` -> `Export slots: 12; issues: 0 (read-only)`. `npm run studio -- topics` -> `tuerschliesser` libre. Prochain slot libre : `export/sprint_03/01_tuerschliesser/`. | 12 slots existants complets et intacts. |
| 26–28/12/2026 | 1–3. Recherche, Script, CAD & Storyboard animé muet | `PASS` | `VISUAL_SPEC.md`, `script_de.txt`, `episode.json`, `build_models.mjs`, `index.html`, `door_closer_parts.glb`, `silent_storyboard.mp4` | Reprise post-audit 7 points : (1) cadrage initial ¾ élargi (`1.52, 1.62, 2.52`), (2) ressort nu avec boucles d'extrémité accrochées à de vraies chapes métalliques à axes, (3) engrènement 1:1 pignon 12 dents / crémaillère (`R_p = 0.050 m`, `phi = -pistonSlide/0.050`), vis de réglage en laiton visible + circuit complet d'huile ambrée par ports verticaux, (4) ouverture ET fermeture de la bille-clapet observées en gros plan (`29.8 s` et `32.4 s`) + pontage orange `Endschlag` (`44.5 s`), (5) suppression complète du halo sprite sur le pêne (`46.0 s`) + gâche en U propre, (6) maintien porte complètement fermée après verrouillage (`46.5–49.0 s`) et avant boucle (`54.3–56.5 s`), (7) capot alu agrandi (`0.245 m`) couvrant pignon et vis (`sb_55.0.png`). | Storyboard animé muet `56.6 s` (`540×960 @ 10 fps`, `Errors: 0`) + 12 captures `1080×1920` inspectés visuellement. **Aucun appel ElevenLabs ni rendu final lancé** avant validation. |
| — | 4. Voix ElevenLabs | `TODO` | `script_de.txt` -> `audio/voice.mp3` | En attente de validation explicite du storyboard animé muet | Ne pas lancer avant validation. |
| — | 5–12. Captions, Mix, Render, Export | `TODO` | `episodes/tuerschliesser/` -> `export/sprint_03/01_tuerschliesser/` | À lancer après validation de la voix et de cette passe | — |

### Comparaison avec `video insperation/` (`Trou sec en plein océan FR #construction.mp4`, `T'as construit un genou FR.mp4`, `snapgram.io_a7stb5v4ucrv.mp4`)
- **Rythme et mouvement continu :** les références de `video insperation/` gardent un mouvement caméra et mécanique lisible en permanence (aucun plan mort). Notre séquence anime désormais en continu l'ouverture, l'oscillation/claquement, le glissement crémaillère-pignon, la rotation des dents, la flexion du bras 2-segments IK et les chevrons d'huile.
- **Séparation figure-fond & matériaux :** par rapport au fond ardoise de la pièce arrière (`0x625d56`) et aux murs taupe (`0xa69f94`), le dormant satiné clair, le bois PBR veiné et les pièces mécaniques en coupe (alésage clair, ressort sombre, bille dorée, gâche laiton) offrent un contraste comparable aux coupes d'ingénierie de référence.
- **Limite constatée vs référence :** les sous-titres karaoké dans la miniature `540×960` étaient initialement surdimensionnés ; corrigé dans le script de prévisualisation (`scale(0.5)`), tandis que les captures `1080×1920` montrent la mise en page exacte. Le mixage sonore réel (`voice.mp3` + foley) reste différé jusqu'à validation.

---

## 7. Livraison (à compléter après export autorisé)
- **Slot prévu :** `export/sprint_03/01_tuerschliesser/` (`video.mp4`, `thumbnail.png`, `post_info.txt`) — **NON CRÉÉ** (`attente validation storyboard animé`).
- **Suivi post-publication (si autorisée séparément) :** relever manuellement à 24 h / 72 h / 7 j sur YT/IG/FB les métriques comparables sans additionner les vues cross-postées.


### Export verified before cleanup (2026-12-28T10:08:48.502639+00:00)

Technical copy verification only; manual review notes preserved as recorded.

```json
{
  "export": "export/sprint_03/01_tuerschliesser",
  "sha256": {
    "video.mp4": "df343f9178618f8d9974b0b8197d4119ddc0be6f29b4f5730e7afb4744e8f090",
    "thumbnail.png": "8ecf67c8ff8b578d6b974029d25e6981b7aa2d074103d82635d8bfe464de3987",
    "post_info.txt": "974c99ae6bb27a9ba55aa16912c5b00c3ef96dc27d9f97a2796c4b39bbb67f80"
  },
  "source": "00220dae0ba04d0e3ddbea109f8f9909b8d11c83652d9fb16abf5d0aca9546b4",
  "clips": [
    "a03cbaeb1eeda492f088b786a273c9523d3750a411e050b453bb26ed218ad2d8",
    "67b006bd9b0f29c585f20c457fd816d7599685e94a7c275b94f51ec383bffa94"
  ],
  "review": {
    "progression": "0.0-12.6s: Dreiviertelansicht Flurtür öffnet sich und bleibt stehen, nackte Stahlfeder mit Ösen an beiden Stahlbügeln schnappt die Tür zweimal laut knallend ins Schloss (8.95s, 10.95s). 12.8-25.8s (hydraulik_zylinder): Geschnittener Ölzylinder ersetzt die nackte Feder; 12-Zahn-Ritzel kämmt 1:1 in die Zahnstange, Bernstein-Öl strömt langsam über Drosselschraube und oberen Kanal (17.5s), beim Aufdrücken entsteht roter Gegendruck (22.8s). 25.8-42.4s (einwegventil): Goldene Kugel und kleine Gegenfeder setzen sich in den Kolben; beim Öffnen hebt die Kugel vom Kupfersitz ab für freien blauen Durchfluss (30.5-33.5s), beim Schließen dichtet sie sofort wieder ab (35.3-38.0s) und bremst bis kurz vor der Falle (39.5-42.0s). 42.4-58.5s (endschlag): Seitliche Ölnut öffnet ab ~10 Grad einen orangen Bypass über den Kolbenkopf (44.5-46.5s), Schnappriegel rastet ohne störenden Halo sauber in die Messing-Schließblech-Tasche ein (47.6s), Alukappe schließt bündig über dem Mechanismus bei komplett geschlossener Tür (49.0-51.2s), ein ruhiger Testzyklus folgt und die Tür bleibt sauber geschlossen (56.2-58.5s).",
    "video": "df343f9178618f8d9974b0b8197d4119ddc0be6f29b4f5730e7afb4744e8f090",
    "mute": "Im stummen Durchlauf (verify_frames/muted.mp4) und in build.png sind alle Ursachen und Effekte ohne Ton eindeutig lesbar: offene Tür vs. ungebremstes Zuschlagen mit rotem Zugpfeil, gelbe vs. rote Durchfluss-Pfeile durch die vertikalen Ölkanäle, Kugelhub nach links vs. Sitzdichtung am Kupferring, Stehenbleiben vor der Falle, orange Endschlag-Brücke über den Kolben und bündiges Einrasten des Messingriegels im Schließblech.",
    "explanation": "Natürliches Alltagsdeutsch (DACH, du): erklärt schrittweise vom ungebremsten Federknall über Öldämpfung und Rückschlagkugel bis zur Endschlag-Ölnut, ohne übertriebene Behauptungen ('viel leichter' statt 'federleicht', 'zuverlässig' statt 'sicher').",
    "sound": "ElevenLabs Markus (IeQubAjK1ujbppIdhJw4) mit 58.50s Gesamtdauer (voice.mp3). Mix (final_mix.mp3, style=doc): Stimme klar im Vordergrund, Musik -14 dB, gezielte Foley-Cues auf Feder-Snap (6.35s), Doppelknall (8.92s, 10.92s), Zahnrad/Ölfluss (15.1-21.3s), Kugel-Klick (30.4s, 35.3s), Endschlag-Klick ins Schloss (47.70s) und Kappenverschluss (49.30s).",
    "cover": "thumbnail.png (1080x1920) zeigt die kontrastreiche Schnittaufnahme des Zahnrad-Zahnstangen-Triebs samt Messing-Drosselschraube und Ölkanal unterhalb des Titels 'WIE SCHLIESST EINE TÜR VON ALLEIN?' im abgedunkelten oberen Verlauf ohne Textüberlappung oder Untertitel; phone_opening/cause/result.png auf Handygröße geprüft.",
    "facts": "Alle Mechanik-Stufen (Rack-and-Pinion EN 1154 Obentürschließer, Rückschlagkugel als Einwegventil für leichteres Öffnen trotz weiterhin komprimierter Schließfeder, Drosselkanal für Sweep-Geschwindigkeit, Endschlag-Ölnut für Latching-Speed auf den letzten Grad) durch CAD-Geometrie und Prüfpunkte verifiziert."
  }
}
```
