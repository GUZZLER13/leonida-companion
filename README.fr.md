# Leonida Companion

[English](README.md)

Compagnon cartographique interactif indépendant et open source pour GTA VI, avec priorité au français. Indique ta position sur la carte ou par nom, découvre les points proches, choisis ton objectif et le nombre de marqueurs, suis tes collections et tes gains, et organise un circuit.

## Fonctionnalités

- Atlas HD interactif, déplacement, zoom et position manuelle.
- Vue essentielle, filtres détaillés et progression personnelle.
- Butins annoncés distincts des gains réellement constatés.
- PWA installable ; stockage local, sans compte ni télémétrie.
- Actualisation communautaire contrôlée et sauvegarde avant remplacement.
- Descriptions françaises lorsque les traductions sont disponibles.

## D?marrage rapide

T?l?charger le ZIP du d?p?t depuis GitHub et le d?compresser. Installer Python 3.10 ou sup?rieur. Sous Windows, double-cliquer sur **start-windows.bat** ; sous macOS/Linux, lancer **python3 start.py**. Le navigateur s?ouvre automatiquement. Au premier lancement, le catalogue communautaire ouvert est t?l?charg? sans cl? API. Sans tuiles, une grille clairement identifi?e permet d?essayer les filtres, points et suivi personnel. Pour un fond HD autoris?, lancer `python start.py --tiles chemin/tuiles`.

## Installation locale

Prérequis : Python 3.10+ et Node.js 20+ pour les tests. Aucune clé API.

1. Préparer des tuiles compatibles dont l'utilisation est autorisée (voir [guide des données](docs/DATA.md)). Aucune image du jeu n'est fournie.
2. Générer les catalogues :
   ```sh
   python preview/build_activity_catalog.py chemin/locations.json preview/activity-catalog.json
   python preview/build_landmark_catalog.py chemin/landmarks.json preview/landmark-catalog.json
   ```
3. Démarrer :
   ```sh
   python preview/serve_private.py --tiles chemin/tuiles --port 18782 --auto-catalog
   ```
4. Ouvrir http://127.0.0.1:18782/ et installer depuis le menu du navigateur si disponible.

Le serveur reste local. Un accès mobile nécessite un déploiement HTTPS sécurisé. L'interface et les catalogues déjà chargés sont disponibles hors ligne ; les tuiles nécessitent encore le serveur local. Les nouvelles versions déployées sont détectées automatiquement, puis appliquées au prochain lancement ou après actualisation. La source communautaire autorisée est contrôlée toutes les six heures lorsque le serveur fonctionne.

## Participer

Voir [les règles de contribution](CONTRIBUTING.fr.md), [English guide](CONTRIBUTING.md) et [la politique de sécurité](SECURITY.md). Proposer des corrections, traductions, découvertes et améliorations via les issues et pull requests, avec sources et conditions en jeu.

## Limites

Données communautaires non vérifiées individuellement ; fidélité exacte à la carte du jeu, exhaustivité, rareté et gains non garantis. Les circuits sont indicatifs, à vol d'oiseau. Aucune capture automatique ni identifiant Xbox n'est requis.

## Licence

Code original : MIT. Données et traductions adaptées : CC BY 4.0 avec attribution ([NOTICE.md](NOTICE.md)). Les marques et images du jeu appartiennent à leurs ayants droit. Projet de fans non affilié à Rockstar Games ou Take-Two.
