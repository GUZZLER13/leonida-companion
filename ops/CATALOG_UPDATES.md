# Catalogue updates / Actualisation du catalogue

The Open GTA 6 Map location catalogue is checked from its fixed HTTPS source. No upstream code is downloaded. The original catalogue must be a reviewed v1 snapshot with stable IDs, valid coordinates and a recorded source hash.

## Review a candidate

```sh
python ops/stage_catalog_update.py /path/to/current/activity-catalog.json /path/to/new/review-directory
python ops/test_stage_catalog_update.py
python preview/test_catalog_refresh.py
```

Use a new output directory outside the document root. An unchanged source produces a report with matching hashes and zero differences. An accepted change produces a candidate JSON file, a copy of the previous catalogue and an update report with counts, changed fields, categories, source hashes and check timestamp. The input is never modified. The report distinguishes candidate readiness from publication. Missing or duplicate IDs, invalid metadata, excessive size, large coordinate changes, category or source-type changes are rejected for manual review.

Existing French translations are retained only when the stored source description, name, label and classification remain unchanged. Newly added points are not independently verified merely because they pass structural checks.

## Scheduling and publication

A trusted operator may schedule this staging command every six hours in an isolated worker. Each invocation must use a fresh directory and a current reviewed snapshot. Prevent overlapping runs; record failures, retain only a bounded history, and alert an operator if review is needed. This script does not install a scheduler, execute a deployment, change production permissions or publish automatically.

For a static deployment, rebuild the approved immutable release with the accepted candidate, preserve all other assets and stable IDs, verify checksums, run browser and catalogue tests, publish through the authorized delivery mechanism, verify the public version and retain the previous release for rollback. Do not write directly into a root-owned production release. A failed or uncertain publication must be reconciled before retrying. New source additions remain community claims until independently verified.

## Français

Le contrôle peut être planifié toutes les six heures. Il prépare une version candidate et un rapport de différences sans modifier la production. Toute suppression, incohérence importante ou modification de classification déclenche une revue. Les données personnelles restent locales et les identifiants des objectifs sont conservés. L'activation de la planification et de la publication doit être autorisée séparément sur le serveur. Aucun téléchargement de code communautaire ni modification du site en cours d'utilisation.
