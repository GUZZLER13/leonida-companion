# LEONIDA — pivot MyGTA6Map (30 novembre 2026)

## Orientation produit

LEONIDA n'entretient plus un second moteur cartographique concurrent. La carte et ses 18 catégories sont intégrées depuis le widget officiel MyGTA6Map : `https://mygta6map.com/embed/map/`, en français, thème sombre, interface complète et crédit visible.

LEONIDA garde les fonctions personnelles qui font la différence :
- profil de partie local (plateforme, pseudo, chapitre, équipements confirmés) ;
- objectifs personnels et notes ;
- catégories d'objectifs, lien vers une fiche MyGTA6Map ;
- blocage d'un objectif jusqu'au chapitre renseigné ;
- sauvegarde locale, export/import JSON ;
- détection et export séparé des anciennes données locales, sans les supprimer ni les migrer automatiquement.

La connexion Xbox multi-comptes reste en préparation et n'est pas activée par ce pivot. Aucun mot de passe ni clé API n'est demandé à l'utilisateur.

## Miroir de référence sur SSD

Le miroir complet est conservé hors dépôt Git dans `vendor/mygta6map/` sur le SSD :
- 1 763 entrées uniques dans les 21 fichiers JSON de catégorie ;
- 1 780 pages HTML de sitemap, huit langues, 100 % téléchargées sans erreur ;
- 301 médias de première partie téléchargés sans erreur, 10 542 038 octets ;
- 118 URLs de photos Amazon externes répertoriées dans les pages et conservées sous forme de liens, non copiées ;
- catalogue normalisé `normalized-catalog-v1.json` (environ 5,4 Mo) ;
- empreintes SHA-256 de chaque fichier dans `mirror-inventory.json`.

Les originaux JSON et HTML sont préservés, à côté du catalogue normalisé. Le miroir sert à l'enrichissement futur et n'est pas ajouté au dépôt Git public ni inclus dans le bundle de la PWA.

## Vérification de l'iframe officielle

Le widget officiel répond HTTP 200. Sa configuration supporte les paramètres `cat`, `lang`, `theme`, `ui`, `title`, `place`, `ids`, `x`, `y`, `z`, `bg` et `comm`. L'intégration utilise uniquement `cat`, `lang=fr`, `theme=dark`, `ui=full` et un titre LEONIDA, et conserve le crédit visible.

18 filtres de catégorie ont été câblés et testés.

## Tests navigateur

Test Chromium réel avec connexion au domaine MyGTA6Map :
- téléphone 390 × 844 ;
- tablette 768 × 1 024 ;
- desktop 1 440 × 900.

Sur les trois formats : iframe réelle chargée et titre du widget confirmé, 18 filtres reliés au paramètre `cat`, profil de partie, objectif personnel, blocage jusqu'au chapitre requis, export JSON, persistance après rechargement ; zéro erreur JavaScript.

## Livraison

La refonte remplace l'ancien parcours de navigation par trois vues : Carte, Ma partie, Mes objectifs. Le PWA shell inclut `companion-app.js`. Les autres fichiers de production et les anciennes sauvegardes locales ne sont pas supprimés. La publication doit réutiliser le pipeline VORTEX shell-only existant, avec archive de release vérifiée et rollback disponible.
