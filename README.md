# Animation | Wissenssnack

Studio local d'explications animees de culture generale en allemand DACH.

## Demarrer

1. Ouvrir la racine dans **Antigravity** et lire [AGENTS.md](AGENTS.md).
2. Envoyer `SUJET: <idee>` (production locale, pas de publication), `SUJET: <idee> | MODE: PLAN` ou `SUJET: <idee> | MODE: AUDIT`. Voir [SUJET_WORKFLOW.md](SUJET_WORKFLOW.md).
3. Avant toute production media ou payante : `npm run studio -- export-check`. Si BLOCKED, aucune generation ni nettoyage; PLAN/AUDIT restent possibles.

- [Identite Wissenssnack](branding/wissenssnack/BRAND_GUIDE.md) | [Pipeline](PIPELINE.md) | [Playbook performance](PLAYBOOK_PERFORMANCE_VIDEO.md) | [Index des sujets](TOPIC_INDEX.json)
- Interface locale : `node studio-ui/server.mjs`, puis `http://127.0.0.1:4178` (aucun declenchement de modele automatique). [Guide interface](STUDIO_INTERFACE.md).
- [Stockage](STORAGE_POLICY.md) | [Transfert PC](PORTABILITE.md) | [Audit des kits](KIT_INTEGRATION_REVIEW.md).
