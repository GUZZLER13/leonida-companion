# P0 — audit final des photos (30 novembre 2026)

## État de la production

Audit exécuté contre les catalogues et le media-catalog réellement servis par `https://leonida.guzzler-bot.cloud/`, sans mutation :

- 7 050 repères actifs après fusion des catalogues.
- 743 fiches possèdent au moins une photo : 10,54 % de couverture.
- 748 images dans les galeries (cinq images supplémentaires dans des galeries multi-vues).
- 1 496 fichiers WebP (vignettes + images de détail), 35,04 Mo au total.
- 6,61 Mo de vignettes ; 28,43 Mo d'images de détail.
- Aucun fichier manquant, illisible ou orphelin par rapport aux identifiants actifs.
- 730 entrées de galerie déclarées CC BY 4.0 (GTADB) et 18 entrées déclarées « permission » (visuels Rockstar déjà présents dans le media-catalog de production).

Couverture par catégorie :

| Catégorie | Photos / fiches actives |
|---|---:|
| Géographie | 339 / 641 |
| Services | 88 / 1 134 |
| Exploration | 60 / 151 |
| Transport | 60 / 515 |
| Hébergement | 39 / 45 |
| Bâtiments | 85 / 100 |
| Infrastructures | 47 / 64 |
| Équipements publics | 25 / 33 |
| Véhicules | 0 / 472 |
| Armes | 0 / 212 |
| Activités | 0 / 1 232 |
| Collections | 0 / 1 370 |
| Argent / butin | 0 / 1 010 |
| Secrets | 0 / 71 |

Les images génériques de catégorie (illustrations d'ambiance) ne sont pas comptées comme photos de fiches.

## GTADB — lot restant contrôlé

Source : dépôt `rolux/gtadb.org`, révision `ba00f69c1e7e417f0e449aea043338ca4fd54ac6`. Le fichier `LICENSE-DATA` indique CC BY 4.0 pour les fichiers photo du dépôt. Attribution à conserver : « GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org », avec indication du redimensionnement.

- 804 correspondances candidates exactes ID/nom initiales.
- 716 sont déjà présentes ; 16 autres sont des alias canoniques déjà illustrés.
- 72 fiches canoniques distinctes restent candidates.
- Après contrôle du format, résolution, contraste, doublons et image source, 0 photo supplémentaire passe les critères actuels : 61 exclusions petite taille / ratio excessif, 8 doublons source, 2 faibles contrastes, 1 doublon cible.

Les aperçus de contrôle sont conservés dans le dossier d'évidence privé sur le SSD. Aucune image faible n'a été artificiellement agrandie ni publiée.

## Open GTA 6 Map

Le dépôt annonce CC BY 4.0 pour ses données, mais précise expressément que cette licence ne couvre pas les captures du jeu appartenant à Rockstar Games / Take-Two. Les 1 470 candidats de captures recensés ne sont donc pas comptés comme photos publiables et ne sont pas intégrés.

## Pack officiel Rockstar — 51 images 4K

Le pack officiel `GTAVI_Ultimate_Edition_Benefits.zip` contient 51 JPEG 3 840 × 2 160, 84,98 Mo. Archives et empreintes SHA-256 conservées dans le dossier de travail privé du SSD. Le fichier `ops/official-media-candidate-map.json` consigne uniquement les noms, empreintes et correspondances possibles ; aucune image de ce lot n'est ajoutée à `media-catalog.json`.

La politique Rockstar :
https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material

Elle tolère généralement certains usages non commerciaux de fans, mais précise que cette politique ne couvre pas la publication numérique. Pour une application web publique, une autorisation spécifique doit être obtenue auprès de copyright@take2games.com. Le fait que LEONIDA ne soit pas commercial ne suffit donc pas à valider la redistribution des fichiers. Les 18 visuels déclarés « permission » déjà présents en production restent inchangés ; leur présence historique n'est pas considérée comme une autorisation générale pour les 51 nouveaux fichiers.

## Amélioration P0 de l'expérience photo

La fiche détaillée propose maintenant un agrandissement natif plein écran :
- conserve le ratio original (`object-fit: contain`), sans recadrage ;
- affiche l'image de détail 1 280 × 720 disponible dans le media-catalog, plutôt que la vignette ;
- commande accessible au clavier (Entrée / Espace), fermeture Échap ou bouton ;
- affichage adapté au téléphone, à la tablette et au desktop.

Test Playwright réel réussi sur 390, 768 et 1 440 px : image chargée à 1 280 × 720 ; ouverture au clic et au clavier ; fermeture bouton et Échap ; aucune erreur JavaScript.

## Conclusion

L'intégrité et l'affichage des 743 fiches illustrées sont sains. Le chantier « toutes les fiches avec une vraie photo » n'est pas terminé : 6 307 fiches n'ont pas de photo actuellement intégrable à partir des sources autorisées et de qualité suffisante. Les catégories véhicules, armes, activités, collections, argent et secrets sont les plus touchées. La prochaine source nécessaire est une autorisation Rockstar explicite, ou un corpus distinct de captures dont le contributeur dispose des droits de redistribution. Ne pas substituer une illustration générée à une photographie de preuve.
