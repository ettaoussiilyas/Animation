# VISUAL_SPEC — 5 Körper-Fakten im Schnellcheck (`episodes/koerper_fakten`)

> Statut : **PLAN EN VALIDATION** — Episode **Wissenssnack** (`Mensch & Körper`, `~32–34 s`, rythme rapide et fluide, Alltagsdeutsch `du`).

---

## 1. Brief
- **Sujet reçu :** Reel court, fluide et rapide commençant directement par l’équivalent allemand de « 5 معلومات ديال اليوم » (*« Fünf Wissenssnacks für heute »*), enchaînant 5 faits corps humain/sensoriels sans pauses inutiles ni sources affichées, en **allemand naturel (DACH, tutoiement `du`)**.
- **Slug retenu :** `koerper_fakten` (vérifié libre via `npm run studio -- topics --ideas koerper_fakten ...` ; distinct des 14 sujets existants).
- **Identité Wissenssnack (`AGENTS.md` §9 & `BRAND_GUIDE.md`):**
  - Pilier : **Mensch & Körper** (complète Sprint 3 après `tuerschliesser`, `bewohnbare_erde`, `popcorn_explosion`).
  - Palette : studio sombre cinématique (`#111111`), repères et sous-titres or (`#FFCE00`), accents rouges (`#DD0000`) sur l'onde douloureuse *Brain Freeze*, matériaux anatomiques réalistes (os ivoire, verre X-Ray cyan pâle, chair/langue rosée, glace fraise-vanille réaliste).
  - Ouverture directe sur action : *« Fünf Wissenssnacks für heute: Erstens – der kleinste Knochen in deinem Körper sitzt im Ohr und ist kaum drei Millimeter lang. »*
  - Fin master : *« Und fünftens – wusstest du, dass dein Wissen jeden Tag wie von selbst wächst, wenn du uns folgst? Mehr Futter fürs Hirn! »* (variante YouTube `abonnier` dans `post_info.txt`).
- **Hypothèse de performance (`PLAYBOOK_PERFORMANCE_VIDEO.md` H1 + H2 + H5):**
  - Démarrer sur un modèle 3D anatomique en mouvement à `0.0 s` avec un rythme serré (`~32–34 s`, zéro temps mort) vise à maximiser la rétention sur 5 micro-boucles visuelles continues tout en liant le 5e point au follow récurrent Wissenssnack.

---

## 2. Recherche & vérifications scientifiques

| Fait / Affirmation | Source consultée (28/12/2026) | Statut & Limites |
|---|---|---|
| **1. Plus petit os humain : étrier (`Steigbügel` / *Stapes*) dans l'oreille moyenne, ~3 mm.** | [Wikipedia / Acibadem / Physiopedia (via recherche 28/12/2026)](https://www.nih.gov/) | **Vérifié** (~2,5–3,3 mm selon les individus, ~3 mm standard). |
| **2. La peau est le plus grand organe externe (~1,5–2 m², ~12–15 % du poids corporel avec l'hypoderme).** | [Healthline / NIH (via recherche 28/12/2026)](https://www.healthline.com/) | **Vérifié** — ~15 % correspond à la valeur pédagogique courante incluant l'hypoderme (sans isoler l'épiderme seul). |
| **3. Les aliments très froids paraissent moins sucrés à sucre identique.** | [IonChannelLibrary / NIH / The Guardian (TRPM5)](https://www.theguardian.com/) | **Vérifié** — le canal ionique **TRPM5** dans les papilles sucrées est thermosensible et s'ouvre moins bien au froid, atténuant le signal sucré. |
| **4. Manger de la glace trop vite provoque un mal de tête frontal bref : *Brain Freeze* (*Sphenopalatine ganglioneuralgia*).** | [Physiopedia / NIH](https://www.nih.gov/) | **Vérifié** — stimulus glacé sur le palais transmis via le nerf trijumeau / dilatation vasculaire rapide interprétée comme une douleur frontale. |

---

## 3. Créativité & comparaison de 3 angles originaux

| Critère | Angle A — « Voyage Continu sur un Même Modèle Anatomique » (**RETENU**) | Angle B — « 5 Cartes 3D Séparées (Cut sec entre 5 objets) » | Angle C — « Personnage Cartoon qui mange une glace » |
|---|---|---|---|
| **Fluidité visuelle (0–34 s)** | Une seule tête/buste anatomique X-Ray (`human-head-anatomy-model` + `ear-sculpture-study` + `anatomical-human-brain`) relie les 5 faits par trajectoire caméra continue : oreille → peau → langue/glace → palais/cerveau → synapses or. | Sauts visuels secs peu mémorables, casse l'unité spatiale. | Risque de look enfantin sans précision anatomique. |
| **Lisibilité en muet** | Très élevée : jauge `3 mm` + étrier vibrant, couche peau `15%`, cristaux de sucre chaud vs froid, arc rouge palais→cerveau, cerveau doré final. | Moyenne | Moyenne |
| **Compatibilité pipeline** | Track B pur (`fetch_3d_asset.mjs` CC0 `.glb` + micro-CAD `replicad` pour étrier, peau en coupe et récepteurs), 1 groupe par révélation. | Multi-scènes fragmentées | Moins de précision |
| **Décision** | **CHOISI** | Écarté | Écarté |

---

## 4. Progression & Storyboard (`episode.json`)

| Beat | `part` | Besoin / Observation visible | Révélation / Changement visuel | Vérification visuelle en muet | Timing cible |
|---|---|---|---|---|---|
| 0 (`firstTest`) | *(base)* | Tête anatomique glissante + zoom rapide dans le conduit auditif (`ear-sculpture-study`) | Vibration acoustique de l'étrier (`Steigbügel` CAD) face à une jauge physique `3 mm` | L'échelle minuscule (~3 mm) saute aux yeux dès 0–7 s | `0.0–7.5 s` |
| 1 | `haut_schicht` | De l'oreille minuscule, quel est l'organe le plus lourd à l'extérieur ? | Déploiement de la coupe multi-couches de peau autour du buste + segment/poids `~15 %` | La peau enveloppe tout le buste comme un bouclier organique | `[7.6, 8.8, 13.4]` |
| 2 | `geschmack_kaelte` | Glace (`strawberry-ice-cream-cone`) vs aliment tiède à teneur en sucre identique | Cristaux de sucre identiques tombant sur récepteurs chaud-or vs froid-bleu | Les impulsions montantes du récepteur froid deviennent nettement plus faibles | `[13.8, 15.0, 19.6]` |
| 3 | `brain_freeze` | Bouchée rapide de glace contre le palais supérieur | Onde de choc glaciale + impulsion rouge du nerf trijumeau montant droit vers le cerveau | Le cerveau (`anatomical-human-brain`) pulse en rouge/cyan (*Brain Freeze*) | `[20.0, 21.2, 26.2]` |
| 4 (`reveal` / `return`) | *(payoff)* | Transition apaisée : les impulsions deviennent des étincelles synaptiques **or Wissenssnack (`#FFCE00`)** (`finishedAt: 25.0`, `reveal: 26.6`) | Recul fluide vers le profil initial prêt pour boucle (`return: 30.5`) | Payoff lisible, lien quotidien avec *Wissenssnack*, boucle fluide | `26.5–32.5 s` |

---

## 5. Journal d’exécution

| Date | Phase | Statut | Entrée / Sortie | Commande & Résultat réel | Remarques |
|---|---|---|---|---|---|
| 28/12/2026 | 0. Préflight | `PASS` | `TOPIC_INDEX.json`, `export/` | `export-check` : 15 slots, 0 issue ; `topics` : `koerper_fakten` libre ; 4 `.glb` CC0 téléchargés. | Slot cible libre : `--sprint 3 --slot 4`. |
| 28/12/2026 | 1–3. Plan & Voix | `TODO` | `script_de.txt`, `episode.json` | Validation `studio plan` avant ElevenLabs. | — |


### Export verified before cleanup (2026-12-29T10:00:39.985363+00:00)

Technical copy verification only; manual review notes preserved as recorded.

```json
{
  "export": "export/sprint_03/04_koerper_fakten",
  "sha256": {
    "video.mp4": "9f9a6a45562e0d1abbd2fd9dd763c87b556a7a5216bec2e3ef8c657d8086454d",
    "thumbnail.png": "89262c8c90672a1df9d2df55366822b7595987923250e72c398f5f1f27045cc4",
    "post_info.txt": "d4d97e1c398be46ef197fb071d99606276f3141f7bb4690f6c8f744251fd13be"
  },
  "source": "c00f1cb582c609ae86f2ce97f3f1fa5de95e06d231597c81cfb151035f5836fd",
  "clips": [
    "092f4daf96779b9121e93d6cf48004a5d78e2bd8b186fa952cc38141ed97f8b7",
    "423bb71f556c12c5739b80dddd9bc37eaa919cbbef072c4643f2376cc5e8a5f2"
  ],
  "review": {
    "progression": "0-8.1s zoomt direkt vom glaessernen X-Ray-Kopfmodell ins Ohr zum vibrierenden 3-mm-Steigbuegel mit goldener Messlehre und Schallwellen. 8.2-14.8s entfaltet die dreilagige Haut-Schnittschicht plus 15%-Gewichtsring um den Torso. 15.1-21.4s stellt auf der Zunge warme (Gold) und kalte (Blau) Geschmacksrezeptoren bei gleicher Zuckermenge neben dem Eis gegenueber. 21.8-28.6s loest mit schnellem Eisbiss am Gaumen den Trigeminus-Schmerzimpuls bis ins rot pulsierende Brain-Freeze-Gehirn aus. 28.8-36.6s laesst goldene Wissenssnack-Synapsen leuchten und kehrt nahtlos zur Startposition zurueck.",
    "video": "9f9a6a45562e0d1abbd2fd9dd763c87b556a7a5216bec2e3ef8c657d8086454d",
    "mute": "Auch in muted.mp4 ohne Ton sofort verstaendlich: Groessenvergleich Steigbuegel in Millimeterlehre bei 4s, dreischichtiger Hautschnitt + 15%-Kreissegment bei 11s, starke goldene vs. schwache blaue Suess-Signale trotz gleicher Zuckerwuerfel bei 18s, roter Nervenblitz vom Eis zum Gehirn bei 24-27s und goldene Wissens-Funken vor dem Loop.",
    "explanation": "Flottes, natuerliches Alltagsdeutsch (du) ohne unnoetige Pausen oder eingeblendete Quellen: Eroeffnet direkt mit 5 Wissenssnacks fuer heute, erklaert jeden der 5 Koerper- und Sinnesfakten bildhaft in einem durchgaengigen Modell und schliesst mit der taeglichen Wissenssnack-Folgefrage plus Mehr Futter fuers Hirn.",
    "sound": "voice.mp3 (Markus, 36.04s) sauber gemischt in final_mix.mp3 (36.60s; music vs voice -14.4 dB, sfx vs voice -5.1 dB) mit Ohr-Klick, Haut-Layer-Einbau, 15%-Einrasten, Eisnebel-Zischen, Brain-Freeze-Impulswelle bei 22.65s und Schluss-Ting bei 34.15s ohne Clipping.",
    "cover": "thumbnail.png im Wissenssnack-Goldrahmen nutzt das textfreie 24.8s-Makrobild mit Erdbeereis, roter Nervenbahn und pulsierendem Gehirn unter dem klaren Titel 5 KRASSE KOERPER-FAKTEN? ohne Ueberlappung.",
    "facts": "Alle vier biologischen Aussagen (Steigbuegel im Mittelohr ca. 3 mm, Haut ca. 12-15% des Koerpergewichts als groesstes Organ, Kaelte-Inhibition von TRPM5-Geschmacksrezeptoren trotz gleichem Zucker, Sphenopalatine Ganglioneuralgia / Brain Freeze am Gaumen) ueber Recherche (NIH/Healthline/The Guardian) am 28.12.2026 geprueft."
  }
}
```
