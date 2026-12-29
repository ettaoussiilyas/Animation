# VISUAL_SPEC — Warum explodiert Popcorn? (`episodes/popcorn_explosion`)

> Statut : **PLAN & RECHERCHE VALIDÉS** — Episode **Wissenssnack** (`Natur & Wissenschaft / Technik & Alltag`, `48–55 s`, Alltagsdeutsch `du`).

---

## 1. Brief
- **Sujet reçu :** *Warum explodiert Popcorn?*
- **Slug retenu :** `popcorn_explosion` (vérifié libre via `npm run studio -- topics --ideas popcorn_explosion`)
- **Identité Wissenssnack (`AGENTS.md` §9 & `BRAND_GUIDE.md`):**
  - Palette : studio sombre cinématique (`#111111`) à contraste fort, texte/repères or (`#FFCE00`, `captionTheme: "wissenssnack"`, `--theme wissenssnack`) et accent rouge (`#DD0000`) sur la montée en pression thermique (`180 °C`, `~10 bar`). Matériaux réalistes conservés (fonte noire, coque dorée ambrée brillante, amidon ivoire/gel doré, mousse blanche mate poreuse).
  - Ouverture directe sur macro : *« Dein Wissenssnack für heute: Warum knallt ein kleines Maiskorn eigentlich so brutal? »*
  - Fin master : *« Mehr Futter fürs Hirn? Dann folg uns! »* (variante YouTube `abonnier` dans `post_info.txt`).
- **Hypothèse de performance (`PLAYBOOK_PERFORMANCE_VIDEO.md` H1 + H3):**
  - Ouvrir dès `0–3 s` sur un grain filmé en macro qui chauffe et éclate au ralenti crée une curiosité immédiate (`stayed`), puis la coupe interne `coque + eau -> vapeur 10 bar -> rupture ralenti -> mousse croustillante` maintient la rétention jusqu'au payoff.

---

## 2. Recherche & vérifications scientifiques

| Affirmation scientifique | Source consultée (28/12/2026) | Statut & Limites |
|---|---|---|
| **Teneur en eau idéale : `~13,5–14 %`** piégée dans l'endosperme d'amidon, entourée d'un péricarpe (coque) imperméable extrêmement dense. | Données physico-chimiques *Zea mays everta* + [Royal Society Interface (Virot & Ponomarenko, 2015)](https://royalsocietypublishing.org/doi/10.1098/rsif.2014.1247) | **Vérifié** |
| **Température critique `~180 °C` & pression `~10 bar` :** la coque agit comme un autocuiseur miniature ; au-delà de `100 °C`, l'eau reste surchauffée et gélatinise l'amidon en un gel visqueux chaud sous pression (~10 bar à ~180 °C). | [Virot & Ponomarenko 2015 (NIH / PMC4387518)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4387518/) & AIP Physics Summary | **Vérifié** |
| **Rupture & « Plopp » acoustique :** le bruit caractéristique *POP* provient principalement de la libération soudaine de la cavité de vapeur d'eau (résonance acoustique), et non de la seule cassure mécanique de la coque. | [Virot & Ponomarenko 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4387518/) | **Vérifié** |
| **Expansion `30–40×` blanche & croustillante + saut biomécanique :** l'expansion adiabatique de la vapeur fait mousser l'amidon gélatinisé qui forme d'abord une « jambe » propulsive contre la poêle puis se fige en millisecondes par évaporation en une éponge blanche sèche et croquante. | [Royal Society Interface 2015](https://royalsocietypublishing.org/doi/10.1098/rsif.2014.1247) | **Vérifié** — Représentation macro et coupe interne à visée pédagogique (grossissement des poches d'eau et flèches de pression). |

---

## 3. Créativité & comparaison de 3 angles originaux

| Critère | Angle A — « Le Mini-Autocuiseur au Ralenti » (**RETENU**) | Angle B — « Maïs normal vs Popcorn » | Angle C — « Le Saut du Gymnaste » |
|---|---|---|---|
| **Hook (0–3 s)** | Grain macro qui grésille et explose immédiatement, puis rembobinage/coupe sur le cœur du grain. | Deux grains chauffés côte à côte dans une poêle. | Caméra ultra-rapide sur un grain qui saute de 3 cm. |
| **Clarté causale** | Suit fidèlement la chaîne : coque+eau+amidon → vapeur+10 bar+gel → rupture ralenti → mousse blanche croustillante. | Explique surtout la différence d'épaisseur de coque. | Omet la phase eau/amidon gélatinisé au profit de la seule balistique. |
| **Moment WOW** | Ralentissement cinématique sur la cassure de la coque + jet de vapeur + gonflement blanc `30×`. | Modéré. | Fort sur le saut, moins complet scientifiquement. |
| **Décision** | **CHOISI** (couvre 100 % du brief storytelling + physique exacte). | Écarté | Intégré partiellement dans le rebond du grain. |

---

## 4. Progression & Storyboard (`episode.json`)

| Étape | `part` | État & Problème visible | Changement causal / Révélation | Retest / Effet visible | `times` (provisoires avant voix) |
|---|---|---|---|---|---|
| 0 (`firstTest`) | *(base)* | Grain d'or macro qui chauffe et éclate brusquement sur la poêle sombre (`0–5.5 s`), puis arrêt sur grain intact | *(base)* | Contraste fort : de l'extérieur rien ne trahit l'explosion | `0.0–5.5` |
| 1 | `schale_wasser` | Comment un grain si petit peut-il éclater ? | Coupe nette ouvrant la coque dure (`Schale`), le cœur d'amidon compact et les ~14 % gouttes d'eau | On voit l'eau liquide enfermée sous la coque étanche | `[6.0, 7.8, 14.5]` |
| 2 | `dampfdruck` | L'eau liquide seule ne suffit pas à froid | Chauffage par le fond à `~180 °C` : l'eau bout en vapeur piégée, la pression monte à `~10 bar` (flèches rouges/or + amidon fondant en gel) | La coque gonfle sous tension maximale juste avant rupture | `[15.8, 18.0, 27.5]` |
| 3 | `explosion_schaum` | Trop de pression sans issue dans le mini-autocuiseur | Rupture brutale de la coque au ralenti + détente adiabatique de la vapeur soufflant l'amidon en mousse | Expansion blanche `~30×`, saut léger et solidification croustillante (`finishedAt: 38.5`) | `[28.8, 31.2, 43.0]` |

---

## 5. Journal d’exécution

| Date | Phase | Statut | Entrée / Sortie | Commande & Résultat réel | Remarques |
|---|---|---|---|---|---|
| 28/12/2026 | 0. Préflight | `PASS` | `TOPIC_INDEX.json`, `export/` | `export-check`: 14 slots, 0 issue ; `topics`: `popcorn_explosion` libre. | Aucun doublon détecté. |
| 28/12/2026 | 1–3. Recherche, Script, CAD & Voix | `PASS` | `script_de.txt`, `episode.json`, `popcorn_parts.glb`, `voice.mp3`, `final_mix.mp3` | `build_models.mjs` exit 0 ; `voice.mp3` (50.11s, Markus), 60 cues WhisperX, `mix_foley.py` + `studio plan` PASS. | Sources scientifiques Royal Society 2015 vérifiées. |
| 28/12/2026 | 4–6. Storyboard, Preview & Rendu | `PASS` | `test_hook.mp4`, `test_macro.mp4`, `video.mp4`, `verify_frames/*` | Storyboard 7 frames `Errors: 0` ; `test_hook` SSIM `0.998232`, `test_macro` SSIM `0.997187`, `video.mp4` (`1214` frames) SSIM `0.99577`. | Correction normale lissée (`toCreasedNormals`), fonte sans tôle, gel séparé de `frontCoverGroup`, recul caméra propre. |
| 28/12/2026 | 7. Miniature & Export local | `PASS` | `thumbnail.png`, `post_info.txt`, `review.json` | `thumbnail.png` générée à `32.0s` (`--theme wissenssnack`), prêt pour `export --reviewed --sprint 3 --slot 3 --clean`. | Aucune publication automatique (`publicationAuthorized: false`). |


### Export verified before cleanup (2026-12-28T13:04:07.880837+00:00)

Technical copy verification only; manual review notes preserved as recorded.

```json
{
  "export": "export/sprint_03/03_popcorn_explosion",
  "sha256": {
    "video.mp4": "38502795f203c22bbf8d443c407b452cef9a5c184b4bec8f9bc3cf27cd4e4f21",
    "thumbnail.png": "5a9924719067afe42882c5474beba1e0fc46276bef56a5785f0e2ba4ba3150df",
    "post_info.txt": "6f9a29c3dd39b02b9ce10699010493cfed006ab6e02598a8ec3649ace8ab912e"
  },
  "source": "3664e64eb862a729405602a6f54fdab85e58b78828d8d32413de30b8a4ef1f47",
  "clips": [
    "31e26f7d4cc68df359331b63e2daf1230730be2d59e0042753e5566047c721d7",
    "6d4cd931fc2258266db40ea70ac66f45dea8925b81d0ce2fb67012a2aedec270"
  ],
  "review": {
    "progression": "0-5s Hook zeigt im Makro ein platzendes Maiskorn neben einem noch intakten Nachbarkorn. 5.6-15.2s schneidet die dichte aeussere Schale auf und legt festes Staerkepaket plus blaue Wassertropfen frei. 16.4-27.8s zeigt Pfannenhitze, kochende Dampfblasen, ~10 Bar Druckpfeile nach aussen und goldgelbes Gel. 28.8-43.5s laesst die Schale in Zeitlupe aufreissen, Dampf austreten und weissen 30x-Schaum aufpoppen. 44-50.6s vergleicht fertige Flocke mit ungesprungenem Korn fuer die Endlosschleife.",
    "video": "38502795f203c22bbf8d443c407b452cef9a5c184b4bec8f9bc3cf27cd4e4f21",
    "mute": "Auch ohne Ton in muted.mp4 sofort lesbar: Korn-Pop bei 0-2s, sauberer Laengsschnitt mit sichtbaren Wasserperlen bei 7s, wachsende rote/gelbe Druckpfeile und Gel-Uebergang bis 28s, symmetrisches Aufreissen beider Schalenhaelften und 30x-Schaumsprung ab 30s plus groesseneinordnender Direktvergleich bei 44-48s.",
    "explanation": "Natuerliches Alltagsdeutsch (du) mit Wissenssnack-Einstieg und -CTA. Jeder Schritt baut kausal aufeinander auf: eingeschlossene ~14% Wasser + harte Schale -> ~180 C und ~10 Bar Schnellkochtopf-Effekt + Staerke-Gel -> Druckabfall beim Reissen -> Dampfkavitaets-Plopp und knuspriges Trocknen.",
    "sound": "voice.mp3 (Markus, 50.11s) sauber abgemischt in final_mix.mp3 mit Hitze-Knistern, erstem Pop bei 1.85s, Wasserkochen, Druckzischen, Metallspannung, scharfem Schalenriss bei 29.4/30.2s, Plopp bei 38.4s und Wissenssnack-Schluss-Ting bei 47.6s; keine Uebersteuerung.",
    "cover": "thumbnail.png im Wissenssnack-Goldrahmen nutzt die saubere textfreie 32.0s-Zeitlupenexplosion mit beiden auseinanderfliegenden goldenen Schalenhaelften, aufquellendem Staerkeschaum und klarem Titel WARUM EXPLODIERT POPCORN? ohne Textueberlappung.",
    "facts": "Physikalische Mechanik (ca. 13.5-14% Wasser, ~180 C kritische Temperatur, ~10 Bar Dampfdruck im Perikarp, Staerke-Gelatinisierung, adiabatisches Aufschaeumen und Wasserdampfkavitaets-Plopp) nach Virot & Ponomarenko (Royal Society Interface, 2015) geprueft."
  }
}
```
