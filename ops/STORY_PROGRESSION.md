# Progression de partie — contrat P1

## État initial
Le compagnon reste utilisable hors connexion et sans compte. Les préférences de chapitre et de possession de l'outil de découpe sont manuelles et conservées dans la sauvegarde personnelle existante. Un chapitre inconnu ne masque pas les objectifs dont les conditions sont inconnues. Les chapitres sont des bornes, pas une preuve d'une mission terminée.

Les neuf règles initiales sont issues des descriptions anglaises de la version 7f702e9 du catalogue Open GTA 6 Map (identifiants exacts dans nearby-model.js). Le catalogue reste communautaire. Les fenêtres dépassées sont signalées, pas déclarées définitivement perdues. Les exigences de découpe sont distinctes de l'avancement du récit. Les 28 exigences bancaires déjà présentes sont conservées. Aucune règle générique par nom de modèle de voiture.

## Xbox / Rockstar — étape suivante
Sources de recherche, 2026-11-30:
- https://learn.microsoft.com/en-us/gaming/gdk/docs/services/player-data/achievements/title-managed/how-to/live-how-to-get-achievements
- https://xbl.io/blog/achievements-unlocked
- https://api.xbl.io/docs
- https://www.trueachievements.com/game/grand-theft-auto-vi/achievements
- https://www.gtabase.com/gta-6/articles/can-you-buy-cars-in-gta-6-how-to-acquire-vehicles
- https://www.powerpyx.com/gta-6-how-to-register-advanced-tracker-cars

Microsoft's game SDK does not establish entitlement for a third-party companion. OpenXBL is unofficial and requires checking permitted use, authentication, quotas, privacy and actual payloads. No credentials, tokens or authenticated requests are present in this prototype. No public Rockstar save/progress API established.

Design requirements:
1. Use a read-only provider adapter with credentials confined to an authorized isolated backend, never in PWA assets. Official account authorization only; no password or cookie collection. No requests for unrelated profile details.
2. Bind a provider result to a consented account and a validated GTA VI title ID. Preserve pagination/completeness, stable achievement IDs, timestamp, source, and verified unlock state. Incomplete/unavailable/private results mean unknown, not zero.
3. Account achievements establish historical accomplishments, not the currently loaded save slot. Propose a minimum reached chapter based on exact reviewed achievement IDs; require confirmation for the active save. Never infer possession of a specific vehicle/tool, chapter advancement from Gamerscore, or mission completion from percentages.
4. A reviewed mapping table links exact achievement ID and game title ID to exact stable catalogue objective ID(s). Require semantic equivalence (full set versus partial count), source, review date and version; initially empty. A trophy proving only a count cannot mark individual locations.
5. Preview additions before applying. Separate imported evidence from manual progress and retain undo; preserve manual false/true records. Do not remove personal notes, favorites or prior checks. No automatic batch completion until real payload and mappings have been tested.
6. Keep separate profiles/save contexts; no automatic cross-account import. No spoilers in import summaries unless explicitly requested.
7. Use the same eligibility model for list, map and recommendations. Unknown data stays visible, known future blockers can be shown via filter, historical completed items remain accessible. More specific conditions and time-limited alerts require per-ID evidence.
8. Validate actual account import with consent, mock provider failures, stale data, malformed data, multiple saves, contradictory states, repeatable activities and offline recovery before enabling.
