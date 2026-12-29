# Wissenssnack — répertoire d'identité

**Version :** 1.0 · 27/12/2026  
**Décision :** le propriétaire a choisi le nom Wissenssnack et l'emblème cerveau-burger en noir, rouge et or (version droite de la comparaison). Cette charte prépare la transition de So funktioniert's vers Wissenssnack.

## 1. Positionnement et promesse

- Nom public : **Wissenssnack**
- Signature : **Jeden Tag ein Snack fürs Hirn.**
- Concept : une portion de culture générale utile et surprenante en vidéo courte. Un petit repas de savoir pour le cerveau, pas un catalogue de faits sans explication.
- Public : curieux germanophones (DACH), adolescents et adultes, aucun prérequis technique.
- Bénéfice du suivi : apprendre régulièrement quelque chose de nouveau, simplement, et le retenir.
- Différenciation : animation 3D originale, explication visuelle et causalité; conserver la qualité pédagogique du studio, ne pas devenir une chaîne de listes aléatoires.
- Cadence envisagée : une vidéo par jour. La promesse quotidienne doit correspondre à la cadence réelle; si la publication quotidienne ne peut pas être soutenue, adapter la promesse publique plutôt que la laisser devenir trompeuse.

## 2. Identité visuelle

| Token | HEX | RGB | Usage |
|---|---|---|---|
| Schwarz | #111111 | 17,17,17 | Fond, contour, contraste, calme visuel |
| Rot | #DD0000 | 221,0,0 | Couche rouge du burger, accent ponctuel, action |
| Gold | #FFCE00 | 255,206,0 | Emblème, mots importants, signature, repères |
| Weiß (utilitaire, hors palette de marque) | #FFFFFF | 255,255,255 | Texte neutre lorsque nécessaire pour la lecture |

Le noir, rouge et or rendent le positionnement DACH reconnaissable; ils ne constituent pas une promesse de conversion. Les couleurs principales sont limitées à ces trois teintes. Le blanc utilitaire est réservé à la lisibilité, pas aux éléments décoratifs du logo.

Contraste calculé (sRGB, WCAG) : or/noir 12,66:1, rouge/noir 3,66:1, blanc/noir 18,88:1, or/rouge 3,46:1. Utiliser principalement or sur noir ou noir sur or pour les petits textes et sous-titres. Le rouge ne doit pas être le seul signal d'information ni servir de petit texte sur fond noir. Ne jamais prétendre qu'une couleur fait automatiquement cliquer ou s'abonner.

Références de conception : W3C WCAG Contrast Minimum (https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) ; Bottomley & Doyle, *The interactive effects of colors and products on perceptions of brand logo appropriateness*, 2006 (https://doi.org/10.1177/1470593106061263). Les résultats sur la couleur dépendent du contexte; cela ne démontre pas un gain causal d'abonnements.

### Logo et utilisation
- Emblème : hamburger identifiable de face avec pain supérieur structuré en plis cérébraux. Le burger représente la portion; le cerveau représente le savoir.
- Principal : logo-dark.svg / logo-dark-2048.png pour profils et fonds noirs; logo-transparent.svg et PNG transparent pour intégrations.
- Respecter l'espace libre existant; ne pas écraser, incliner, recolorer, ajouter de bordure, ombre, dégradé ou mascotte, ni couper le contour.
- En taille minuscule, préférer l'icône seule et contrôler la lisibilité à 48–128 px. Ne pas empiler texte et petits slogans dans les avatars.
- Les versions monochromes sont techniques (impression / fond imposé), pas une nouvelle palette.
- Le lockup horizontal emploie une police sans serif de système pour la portabilité; les contours de l'icône sont des chemins éditables, aucune police n'est nécessaire pour l'icône seule.
- Sources : comparaison approuvée le 27/12/2026, référence re-isolée avec ImageGen puis conversion locale en couleurs normalisées et contours vectoriels. Le transfert de la comparaison originale a échoué (réseau); la référence actuelle est une reconstruction fidèle de la version choisie et non une copie byte-identique de la planche originale.

### Vidéos et thumbnails
- Laisser respirer les images 3D, conserver les matériaux réalistes du sujet. La palette de marque structure les titres, accents, sous-titres et CTA; elle ne recolore pas arbitrairement la scène.
- Sous-titres : sans serif bold, 1–2 mots, blanc utilitaire / or avec contour sombre et zone sûre; accent rouge seulement pour un repère visuel nécessaire, jamais pour rendre le texte illisible.
- Cover : une question courte en allemand, sujet identifiable, or et noir, contraste élevé. Aucun badge ou texte redondant, aucune promesse sensationnaliste.
- Logo discret au besoin, pas de jingle/intro statique avant le hook. Signature vocale sur le premier geste visible. Ne jamais cacher l'action, les éléments en coupe ou les sous-titres.
- Bannieres finales : `banners/youtube-banner.png` et `banners/facebook-cover.jpg`. Pas de nouvelle creation de bannieres dans la production des episodes.

## 3. Ton éditorial allemand

**Alltagsdeutsch, DACH, du.** Phrases spontanées, simples, vocabulaire de tous les jours.

- Ouverture signature, directement depuis la première action : **„Dein Wissenssnack für heute:“** suivie immédiatement d'une question ou d'une situation concrète. Pas de préambule décoratif.
- Exemple : „Dein Wissenssnack für heute: Warum schließt sich diese Tür von allein?“
- Explication : une idée par étape, une preuve visible et un résultat mémorable; sources vérifiées.
- Fin Instagram / TikTok / Facebook : „Mehr Futter fürs Hirn? Dann folg uns!“
- Fin YouTube : „Mehr Futter fürs Hirn? Dann abonnier den Kanal!“
- Master commun : utiliser la fin Instagram/TikTok/Facebook; variante YouTube dans `post_info.txt`, sans rendre une seconde video sauf demande. Variante occasionnelle : „Wieder was gelernt. Bis zum nächsten Wissenssnack!“
- Pas de ton scolaire ou de mot rare qui demande une explication supplémentaire; introduire les termes techniques seulement lorsqu'ils sont utiles.

## 4. Piliers de contenu

1. Technik & Alltag : appareils, inventions, mécanique et phénomènes quotidiens.
2. Natur & Wissenschaft : phénomènes naturels, environnement, physique.
3. Mensch & Körper : anatomie et fonctionnement du corps, explications prudentes et sourcées.
4. Geschichte & Erfindungen : pourquoi et comment des idées, systèmes ou objets sont apparus.

Les sujets peuvent varier, mais le format et la promesse restent constants. Les règles techniques, factuelles, de progression et de sécurité d'AGENTS.md, PIPELINE.md, HOW_IT_WORKS_BLUEPRINT.md, STUDIO.md et PLAYBOOK_PERFORMANCE_VIDEO.md restent applicables. Le nouveau nom ne justifie pas de modifier les épisodes historiques.

## 5. Test de croissance

Hypothèse : une promesse explicite de série et une identité cohérente peuvent augmenter la conversion des spectateurs en abonnés. Ce n'est pas une garantie. YouTube recommande la régularité de contenu/format et les séries pour développer une audience fidèle : https://support.google.com/youtube/answer/13615784.

- Observer les 10–12 prochaines vidéos comparables, après déploiement autorisé. Fenêtres : 24h, 72h, 7j. Conserver la date, sujet, durée et plateforme.
- YouTube : abonnés gagnés/1 000 engaged views (ou vues si seule métrique disponible, dénominateur explicitement noté), stayed/swiped, APV/AVD.
- Instagram : follows/1 000 comptes atteints, idéalement non-abonnés natifs si accessible; sauvegardes, partages, temps moyen, portée.
- Facebook : follows/1 000 personnes atteintes, partages, engagement et rétention comparables.
- Comparer à une baseline de l'ancienne identité au même âge des vidéos, sans additionner les audiences cross-postées. Le rebranding global combine plusieurs variables; un simple avant/après ne prouve pas un effet isolé du logo ou de la couleur. Pour les CTA, alterner ensuite une seule variable sur des vidéos proches.

## 6. Rollout

Vérifier les handles et la disponibilité du nom avant publication; le terme Wissenssnack est utilisé dans des formats éducatifs allemands (exemple : https://www.hs-osnabrueck.de/nachrichten-aul/2025/12/wissenssnack-warum-ist-vanille-so-teuer/). Aucune recherche juridique exhaustive ni disponibilité de handle confirmée à ce stade. Prévoir la même orthographe sur tous les réseaux; conserver les vidéos et leurs statistiques. Le proprietaire signale que Skydive a termine le rollout social; les handles et l'etat en ligne n'ont pas ete verifies ici. Ne pas modifier les comptes ni publier automatiquement.
