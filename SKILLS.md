# Skills & Kits du projet Animation

Les skills du projet sont dans `.agents/skills` et les kits réutilisables dans `kits/` et `scripts/`.

## Everyday explainers

Use [everyday-focus](.agents/skills/everyday-focus/SKILL.md) with shot-director
and the Three.js kit. Follow AGENTS.md for the current editorial workflow.

## Workflows principaux du studio (Tariqa 1 + Toon 2D)

| Skill / Kit | Ce qu’elle fait |
| --- | --- |
| `build-from-zero-3d` | **Smart Idea-to-Video Router (3D Pro):** gère à la fois les vidéos **Ingénierie/Construction** (`Replicad CAD` + `OceanCutaway` + `.glb`) et **Anatomie/Animaux** (`loadModel` + `setXRayShell` + `applyClipCutaway`), avec **caméra multi-shots (`createCameraSequence`)**, **sous-titres Word-Pop Karaoke (`word_captions.py`)** et **Foley réel (`mix_foley.py`)**. |
| `product-3d-reel` | **Tariqa 1 (3D Produit + After Effects) :** pipeline complet `9:16` (`1080×1920`) avec vrais modèles `.glb` CC0 (`scripts/fetch_3d_asset.mjs`), pièces mécaniques Replicad, HDRI/PBR, mix audio (`audio.py`/`mix.py`) et finition `AfterEffectsMCP`. |
| `cartoon-audio-short` | Création rapide de vidéos 2D animées (histoires, explications, promos, cartes, listes) de l’idée jusqu’au MP4 final (`1080×1920`, `30 fps`) avec `kits/toon-kit-v5/`. |
| `kits/toon-kit-v5/` | Kit 2D complet (personnages `v5_anim.js`, décors `v4_env.js`, tenues marocaines `jellaba`/`zellige`, moteur de synthèse musicale et ~55 SFX `tools/audio.py` + `tools/mix.py`). |

## Analyser une vidéo

| Skill | Ce qu’elle fait |
| --- | --- |
| `rea-video` | Décompose une vidéo plan par plan, estime son mode de production (tournage, IA, animation ou code) et propose des pistes de réalisation. Produit un dossier VIDEO.md et un rapport. |
| `watch` | Analyse une URL vidéo ou un fichier local à partir d’images horodatées et de sous-titres ou d’une transcription, selon ce qui est disponible. Le mode local utilise FFmpeg et yt-dlp. Les moteurs cloud sont facultatifs. |

Exemple à demander dans Codex — « Utilise watch en mode local sur cette vidéo. Donne-moi le hook, le découpage et le rythme, avec les timestamps. »

## Préparer les plans et la caméra

| Skill | Ce qu’elle fait |
| --- | --- |
| `shot-director` | Transforme une scène en liste de plans. Précise le cadrage, le mouvement de caméra, sa vitesse, son point d’arrêt et ce qui reste fixe. Sert aussi à revoir un montage plan par plan. |

## Créer et animer une scène 3D

| Skill | Ce qu’elle fait |
| --- | --- |
| `threejs-fundamentals` | Configure la scène, les caméras et le moteur de rendu. |
| `threejs-geometry` | Crée les formes, maillages et géométries personnalisées. |
| `threejs-materials` | Définit l’apparence des surfaces et les matériaux PBR. |
| `threejs-lighting` | Configure les lumières, les ombres et l’éclairage ambiant. |
| `threejs-textures` | Gère les textures, les coordonnées UV et les cartes d’environnement. |
| `threejs-animation` | Anime les objets et personnages avec des images clés, des squelettes et des morph targets. |
| `threejs-loaders` | Charge les modèles GLB/glTF, les textures et autres ressources. |
| `threejs-asset-pipeline` | Prépare et compresse les modèles et textures avant leur intégration. |
| `threejs-shaders` | Crée des effets personnalisés dans les matériaux. |
| `threejs-postprocessing` | Applique des effets à l’image rendue, comme le bloom ou la profondeur de champ. |
| `threejs-interaction` | Gère la souris, le tactile, la sélection et les contrôles caméra. |
| `threejs-react-three-fiber` | Intègre les scènes Three.js dans une application React. |
| `threejs-performance` | Mesure et optimise le rendu, la mémoire et les appels de dessin. |

## Tester une application web

| Skill | Ce qu’elle fait |
| --- | --- |
| `webapp-testing` | Teste une application locale dans le navigateur avec Playwright. Vérifie les interactions et le rendu d’une page ou d’une animation, prend des captures d’écran et relève les erreurs de console. |

Sources — [Watch](https://github.com/bradautomates/claude-video) · [REA Video](https://github.com/JuneYaooo/rea-video) · [Three.js Skills](https://github.com/CloudAI-X/threejs-skills) · [Shot Director](https://github.com/AustinZ21/cinematic-skills/tree/main/skills/shot-director) · [Webapp Testing](https://github.com/anthropics/skills/tree/main/skills/webapp-testing)
