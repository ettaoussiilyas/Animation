# Espace disque et contrôle des exports — aperçu uniquement

Audit lecture seule du 26/12/2026 ; tailles en Mio de fichiers réellement lisibles, hors inconnus, liens symboliques non suivis. Les tailles ne sont pas un ordre de suppression. La politique actuelle de production `studio export --clean` est renforcée : vérification de l'accès aux slots, comparaison SHA-256 des trois copies et conservation des preuves dans VISUAL_SPEC.md. Elle intervient **après export réussi** pour les copies lourdes d'épisode prévues par le CLI. Pas de purge planifiée ou suppression de livrables.

| Emplacement | Taille mesurée | Rôle / choix |
|---|---:|---|
| `assets/` | 157,09 | Modèles, textures, HDRI et Foley partagés, références/licences dans SOURCES.md. Sources, pas cache. |
| `node_modules/` | 148,60 | Dépendances installées ; régénérables conditionnellement au lock, version, réseau et accord d'installation. Aucune purge en cours ; nécessaire à l'exécution. |
| `video insperation/` | 84,04 | 5 références vidéo ; assets d'origine, conservation/archivage selon utilisateur, non régénérables automatiquement. |
| `episodes/` | 51,65 | 11 dossiers de production : JSON, script, VISUAL_SPEC, scène, modèles, voix, mix, captions, post_info. Sources à garder. |
| `kits/` | 9,16 | Kit 2D réutilisable et outils ; conserver. |
| `.agents/skills/` | 0,77 | Fichiers d'instructions et outils de skills locaux ; conserver, ne pas dupliquer. |
| `.agents/runtime/` | 0,48 accessible | Runtime REA local, mesure limitée aux fichiers lus ; venv/caches potentiellement hors arborescence. Dépendance potentielle, non une copie de source. |
| `factory/`, `scripts/`, `tests/` | 0,15 / 0,06 / 0,02 | Code canonique et tests, préserver ; des `__pycache__` sont compilés (ne pas effacer orphelin si source incertaine). |
| `export/` | **N/D**, 12 accès non vérifiables | 12 dossiers de slots visibles, fichiers individuels inaccessibles à ce runtime ; pas de taille/âge ni preuve des 3-packs. Livrables finaux, jamais caches. |
| `input/` | ≈0 à l'audit | Briefs/références et futures demandes locales ; conserver demande active et preuves. |

### Candidats à examiner, pas à supprimer

* `episodes/fischerboot/test_hook.mp4` (~4,81 Mio), `test_macro.mp4` (~4,64 Mio), `verify_frames/` (~15,04 Mio, 6 fichiers), `.review.json` petit : ~24,49 Mio de résultats de travail. Ces éléments proviennent de preview/render, et `factory.py` les nettoie après export vérifié. Les slots `fischerboot` ne sont pas vérifiables dans ce runtime : **ne rien supprimer**, ces fichiers peuvent être utiles à une reprise. L'âge seul ne suffit pas. Si un export est valide et accessible, vérifier vidéo/cover/post et trace de revue, sources et reprise, puis suivre la procédure canonique dans le cadre de l'export prévu, pas une suppression improvisée.
* `_audit_closeup.html`, `_audit_preview.html`, `_audit_preview2.html`, `_audit_side.html`, `_audit_shot*.cjs`, `_grid.html`, `_grid_shot.cjs` sont des helpers de diagnostic distincts (ensemble ≈13 Kio), référencent GLB et page locale 8765 et produisent des captures dans le Temp `opencode/audit_draisienne`. Ils ne sont pas simplement des rendus redondants ; peuvent contenir travail manuel. Garder tant que l'utilisateur n'a pas confirmé remplacement et utilité. Ne pas déplacer de fichiers d'audit, ni purger le Temp global.
* Temporaires d'une opération créée par l'agent : utiliser son propre dossier temp isolé nominatif, avec chemin vérifié et artefacts listés ; une fois la tâche et ses sorties validées, retirer uniquement ce dossier créé pour le test, pas les antécédents d'autres outils. Éviter copies de guides, exports dans episodes, caches de multiples renderers et captures de contrôle conservées sans raison. Ne pas supprimer de sources/audio/GLB, journaux, index, preuves, dépendances ou livrables sur nom/extension seulement.

## Revue approximativement tous les 10 jours, manuelle

Ouvrir la console locale puis « Contrôle des exports » / « Actualiser l'aperçu ». Le scan énumère `export/sprint_XX/NN_slug`, vérifie individuellement présence/taille du 3-pack `video.mp4`, `thumbnail.png`, `post_info.txt` et calcule, si lisibles et non vides, taille totale de ces trois fichiers (pas les fichiers supplémentaires) et âge depuis leur modification la plus récente. Ce sont des dates de fichiers, pas dates fiables de création/publication ; copies/restaurations peuvent les modifier. Seuls 3-packs lisibles ≥10 jours sont des **candidats à réexaminer**, jamais autorisés à supprimer. Incomplet/inaccessible : âge et taille N/D, investigation manuelle. Pas de tâche planifiée ni de route de suppression.

Avant toute suppression définitive d'un lot ultérieur, afficher chemin absolu/résolu, taille, âge, trois fichiers, état de publication/archivage, restauration et preuve de sauvegarde, nombre de dossiers et total ; demander confirmation explicite à ce moment. Ne pas utiliser `--clean` sur `export/` : la commande `clean` isolée est désactivée. `npm run studio -- export-check` signale tout slot inaccessible/incomplet sans écriture. N'utiliser le `--clean` du pipeline qu'après export vérifié. Conserver `TOPIC_INDEX.json`, `episodes/`, logs et sources ; si export archivé ou supprimé avec accord, distinguer absence de livrable local et publication dans l'index. Aucune purge automatique, aucun changement de sécurité.

## Test fictif exécuté

`node studio-ui/server.mjs --self-test` a créé uniquement trois mini-slots isolés dans un dossier temporaire propre : complet à 12 jours/21 octets → candidat, complet à 2 jours → non, partiel à 21 jours → non et taille N/D. Contrôle de l'index et du doublon, preuve que le fichier fictif ancien existe encore après scan ; retrait uniquement de la fixture créée pour le test. Le test ne valide aucune suppression réelle, aucun archivage, aucun ordonnanceur. Les 12 slots réels inaccessibles sont traités comme inconnus et non comme candidats.


## Maintenance Wissenssnack (28/12/2026)

Nettoyage reversible autorise : 18 variantes de taille/format et apercus QA du branding ont ete retirees du dossier actif apres comparaison individuelle des SHA-256 et validation CRC du ZIP existant `branding/wissenssnack-brand-kit.zip` (50 entrees, 32 fichiers actifs, 1 095 043 octets de copies economises). Les fichiers archives restent recuperables a l'identique depuis le ZIP; consulter `branding/wissenssnack/asset-manifest.json` pour chemins, tailles, hashes et emplacement. Le ZIP conserve toutes les variantes et la documentation actualisee. Aucune suppression definitive d'asset, de source, de video exportee, de preview historique ou de helper d'audit. Les nouvelles regles `.gitignore` n'enlevent aucun fichier de l'index Git.

Preflight du runtime ChatGPT : 13 slots, 39 fichiers inaccessibles (WinError 5), exit 2. Etat local de ces exports inconnu ici. Ne pas produire ni nettoyer les exports dans ce runtime; Antigravity doit refaire le controle dans son propre contexte.

Controle Git en lecture seule : `.env` est deja present dans l'index Git et `node_modules/` contient 5 674 chemins indexes. `.gitignore` previent les nouveaux ajouts mais ne retire pas les entrees existantes. Ne pas pousser le depot avant d'avoir retire `.env` de l'index dans un client autorise; si une cle a ete partagee, la revoquer/regenerer. Aucune lecture ou impression du contenu secret, aucune modification de `.git` dans cette session.
