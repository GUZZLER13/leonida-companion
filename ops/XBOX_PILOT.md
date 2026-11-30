# Xbox — pilote serveur en lecture seule

Aucun service public déployé. Aucun compte relié. Aucun jeton ni identifiant de jeu réel dans le dépôt.

Le module xbox_sync.py prépare l'adaptateur OpenXBL à partir de la documentation indexée le 30 novembre 2026 :
- https://api.xbl.io/docs
- https://xbl.io/blog/azure-app-setup
- https://learn.microsoft.com/en-us/gaming/gdk/docs/reference/live/rest/uri/achievements/uri-achievementsusersxuidachievementsgetv2

Les ouvertures directes du site fournisseur ont retourné HTTP 403. Les tests utilisent exclusivement des données synthétiques, non des réponses réelles. Le format accepté est volontairement strict. Le pilote ne doit pas être considéré comme une connexion validée.

Activation ultérieure :
1. Vérifier les conditions du fournisseur et Microsoft. Créer une application autorisée dans OpenXBL et, si nécessaire, Microsoft Entra. Utiliser exclusivement une authentification consentie.
2. Vérifier le support de state OAuth imprévisible lié à la session, le retour du code, l'expiration et la protection contre le rejeu. Ne pas ouvrir de callback sans ces garanties.
3. Identifier précisément le title ID et le SCID Xbox de GTA VI sur une réponse autorisée. Valider les identifiants et la pagination. Les valeurs de test sont fictives.
4. Tester collect avec un jeton autorisé fourni côté serveur, jamais dans le navigateur, le dépôt, les logs ou le chat. Ne conserver que les IDs et états utiles. Aucun compte tiers interrogé.
5. Construire les correspondances révisées par ID stable. Le registre de production est vide tant qu'aucune preuve exacte n'est disponible. Les succès partiels ne valident aucun objet individuel.
6. Ajouter un service isolé, cookies de session sécurisés, contrôles CSRF, délai entre synchronisations, déconnexion et suppression des données importées. Aucun accès écriture aux services Xbox.
7. Présenter les résultats en aperçu et confirmer la sauvegarde active. Le module proposals ne modifie jamais la progression locale ; les valeurs manuelles restent prioritaires.

L'application statique actuelle reste inchangée. Le moteur de disponibilité manuel reste utilisable.
