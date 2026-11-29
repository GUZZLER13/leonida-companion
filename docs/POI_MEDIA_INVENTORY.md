# Inventaire P1 des miniatures individualisées

Les scripts `inventory_open_gta_media.py` et `inventory_gtadb_media.py` génèrent des inventaires de candidats, sans télécharger ni publier les images automatiquement. Les identifiants, noms et (Open GTA 6 Map) coordonnées doivent correspondre ; les photos GTADB du monde réel sont exclues.

## Première exécution — catalogue du 29 novembre 2026

- Open GTA 6 Map, révision `a1eda8d82b21e452be02196f0f26a7b120d72d6d` : 1 470 candidats sur 5 838, 4 368 sans image.
- GTADB, révision `55904430bd0aea5837c5501b4c4be8f12cd87a3c` : 497 candidats sur 776, 247 sans photo de jeu, 32 noms divergents.
- Total : 1 967 identifiants distincts sur 6 614, aucune approbation automatique.

## Validation avant intégration

1. Confirmer la correspondance visuelle au lieu ou à l'objet ; éliminer les images de débogage, les cartes, les cadrages illisibles et les doublons non pertinents.
2. Établir la provenance de la capture et vérifier les droits applicables (licence des données distincte des droits sur les images du jeu). Ne pas reprendre de fuite.
3. Respecter les spoilers et la politique de Rockstar sur les contenus non commerciaux : https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material
4. Générer les deux tailles WebP, vérifier le poids et les empreintes, puis ajouter uniquement les images approuvées au manifeste de `preview/build_media.py`.
5. Vérifier miniature, galerie, attribution et fonctionnement hors ligne en préproduction avant publication.

Les 8 premières images GTADB ont été examinées : certaines sont peu lisibles, une comporte du texte de débogage, une autre est une carte. La provenance originale reste à établir avant publication. Le taux de correspondance ne doit jamais être présenté comme un taux de couverture photographique validée.
