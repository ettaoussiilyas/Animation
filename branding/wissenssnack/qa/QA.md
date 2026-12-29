# Contrôle de livraison · 27/12/2026

- PASS : génération locale du kit via `node branding/wissenssnack/build_assets.mjs`, 29 fichiers logo/profil.
- PASS : inspection visuelle du logo 512 px, du lockup horizontal, de la version transparente 256 px et de l'avatar 48 px. Le burger et les plis du cerveau restent identifiables, même si les détails fins se réduisent à 48 px.
- PASS : PNG transparent 2048x2048 et ICO 64x64 décodés par ffprobe, format RGBA. Les JPG et WebP ont été produits sans erreur FFmpeg.
- PASS : logo-print.pdf rouvert, 1 page 100x100 mm ; rendu PNG inspecté sans clipping.
- PASS : BRAND_BOOK.pdf rouvert, 3 pages A4 ; chaque page rendue et inspectée, ni images manquantes ni débordement constaté.
- PASS : brand.json valide, bio 114 caractères (compte JS UTF-16, peut différer du compteur de la plateforme), couleurs principales normalisées.
- PASS : nouvelle référence ajoutée à AGENTS.md et au playbook, sans changement des règles vidéo existantes.
- LIMITATION : le téléchargement direct de la planche originale depuis Library a échoué (réseau). Le PNG source est une ré-isolation ImageGen du logo droit approuvé, puis vectorisation déterministe ; il n'est pas byte-identique à la planche précédente. Les SVG sont des contours vectoriels simplifiés, pas le fichier graphique source d'un designer.
- À FAIRE : vérification disponibilité du nom/handle, bannières par plateforme et autorisation distincte avant modification des profils ou publication.
