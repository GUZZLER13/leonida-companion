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


## Chantier P1 — orchestration n8n des deux sources

Décision : n8n orchestre quotidiennement (horaire proposé 04:00 Europe/Paris), sans accès direct en écriture à la production. Un contrôle manuel reste possible depuis l'administration. Les scripts existants restent le moteur de validation, VORTEX le mécanisme de livraison.

- Épingler les révisions Git de GTADB (rolux/gtadb.org, map/data/6/landmarks.json) et d'Open GTA 6 Map (fbritoferreira/gta6, public/data/locations.json), télécharger uniquement les données à ces révisions, vérifier taille, schéma et SHA-256. Aucun code amont exécuté.
- Ignorer les révisions déjà traitées ; verrouiller l'exécution par projet ; préparer un espace de travail isolé et conserver un historique borné.
- GTADB : exécuter ops/reconcile_landmarks.py avec le catalogue publié et le snapshot épinglé. Conserver les identifiants retirés en historique ; ne pas les afficher comme des positions fiables. Open GTA 6 Map : réutiliser ops/stage_catalog_update.py avec validation et conservation conditionnelle des traductions.
- Revue nécessaire pour retrait, déplacement important, changement de catégorie, alias divergent ou régression de couverture. Les ajouts structurellement valides et les corrections sans conflit peuvent être automatisés après qualification du pipeline. Ne jamais interpréter la validation comme une preuve dans le jeu.
- Produire un rapport de différences et un inventaire des images candidates ; contrôler provenance, droits et spoilers avant approbation des nouveaux médias. Préserver les fichiers et métadonnées déjà approuvés ; R2 ultérieurement.
- Construire une archive immuable à partir de la version réellement publiée, vérifier que les assets non modifiés sont identiques, exécuter les tests et passer par VORTEX pour publication/rollback. Aucune modification directe de la racine web, aucun secret dans Git.
- Vérifier version.json, catalogue, carte et médias après publication. Ne pas réessayer une livraison incertaine avant réconciliation. En cas d'erreur, garder la version précédente.
- Administration : dernier contrôle, dernière publication, révisions des sources, ajouts/modifications/retraits, conflits, couverture des images et erreurs. Ne notifier que les changements significatifs ou les anomalies.
- Critères de réception : exécution manuelle en lecture seule, scénario inchangé, ajout valide, conflit bloqué, source indisponible, protection des notes/favoris/progression, rollback, puis activation du planning n8n. Le workflow n8n n'est pas encore installé ni activé.

Commande de préparation GTADB :
```sh
python ops/reconcile_landmarks.py CURRENT.json UPSTREAM.json CANDIDATE.json REPORT.json --revision SHA_GIT
```

État : première réconciliation préparée sur ba00f69c1e7e417f0e449aea043338ca4fd54ac6 ; 1233 repères actifs, 459 ajouts, 207 modifications, 2 retraits conservés pour l'historique. Le pipeline n8n doit être validé avant activation.


## Règle prioritaire — souveraineté éditoriale et couverture photographique

Leonida reste maître du catalogue. Une synchronisation externe ne doit jamais écraser une fiche existante (classement, ordre éditorial, libellés, descriptions françaises, coordonnées, informations validées, médias et identifiants). Les différences et retraits sont des propositions à examiner, non des modifications automatiques. Les ajouts passent par le classement Leonida, les contrôles d'identité et de doublons intersources. Toute anomalie bloque la publication automatique de la version candidate. Les données personnelles restent indépendantes.

Objectif produit : **100 % des fiches actives distinctes avec au moins une photographie ou capture individualisée, pertinente et autorisée**, miniature et grande image. Les images génériques, illustrations générées, photos de lieux réels, doublons de substitution et candidats non approuvés ne comptent pas dans ce taux. Les photos réelles peuvent être présentées séparément, clairement légendées. Si une capture authentique n'est pas encore disponible ou réutilisable, la fiche reste à compléter, sans simuler une couverture à 100 %. Les nouveaux lieux augmentent le dénominateur ; leur enrichissement rejoint automatiquement la file de travail. Les alias intersources ne comptent qu'une fois et les repères retirés ne comptent pas dans les fiches actives.

Inventaire GTADB épinglé à ba00f69c1e7e417f0e449aea043338ca4fd54ac6 : 804 des 1233 repères actifs importés ont un fichier ,ig.jpg, dont la provenance et les droits restent à contrôler. Les fichiers ,rl.jpg ne sont pas des captures du jeu. L'administration devra distinguer couverture authentique publiée, candidats, illustrations, médias manquants et droits à vérifier.

Cette règle remplace toute consigne antérieure permettant l'écrasement automatique d'une fiche existante. Le workflow n8n reste à déployer ; ne pas activer une publication automatique tant que l'ensemble des contrôles (y compris les doublons et la couverture) n'est pas qualifié.
