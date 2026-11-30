# Pilote de connexion Xbox multi-utilisateurs

Le module xbox_sessions.py fournit un noyau de session en mémoire, non exposé en HTTP. Il ne conserve pas les clés sur disque ; redémarrer le processus déconnecte les joueurs. Il ne modifie aucun objectif. Deux comptes synthétiques sont testés, y compris l'isolation, la rotation de session, les callbacks rejoués, la déconnexion et le délai de synchronisation.

## Enregistrement requis (opérateur uniquement)

1. Dans https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade créer une application nommée LEONIDA, comptes Microsoft personnels, plateforme Web et URI https://api.xbl.io/app/callback.
2. Créer un secret client et le saisir directement dans le tableau de bord https://xbl.io/dashboard lors de la création de l'application OpenXBL. Ne pas transmettre le secret dans le chat ou GitHub.
3. URI de retour prévue pour LEONIDA : https://leonida.guzzler-bot.cloud/api/xbox/callback. Cette route n'est pas encore active. Relever la clé publique de l'application, pas la clé personnelle.
4. Vérifier auprès du fournisseur que le paramètre state envoyé par LEONIDA est restitué sans modification au callback et lié à l'autorisation. Documentation : https://api.xbl.io/docs et https://xbl.io/blog/azure-app-setup. Le contrat documenté ne suffit pas à démontrer ce point. Si non supporté, ne pas activer ce flux ; étudier une autre méthode approuvée.
5. Vérifier le format exact de POST /app/claim, la validité à usage unique du code, la portée de l'app key, les conditions de traitement des données, les quotas et la révocation. L'échange est injecté dans les tests, pas implémenté en réseau.
6. Avant activation publique, ajouter HTTP avec limites de taille, cache interdit, referrer-policy no-referrer, logs sans query/cookie/token, protection CSRF et limitation globale, tests live sur deux comptes consentants. Ne pas servir le callback via le cache PWA. Ajouter le bouton et la séparation des sauvegardes utilisateur avec confirmation explicite.

La valeur provider_state_verified est False par défaut. La production actuelle reste inchangée. Ne jamais utiliser la clé personnelle de l'opérateur pour des joueurs différents.
