# Ma lecture du jour (avec Chalenge)
Le Chalenge partage des données entre utilisateurs : il faut donc un petit serveur **Node.js 18 ou plus** (aucune dépendance à installer).
## Lancer
`node server.js` puis ouvrir http://localhost:3000 (variables facultatives : `PORT`, `DATA_FILE`, `TZ_HOURS` = décalage horaire, 1 par défaut).
## Mettre en ligne
Hébergement qui exécute Node.js, en HTTPS (VPS, Render, Railway…). Placer `DATA_FILE` sur un **disque persistant**, sinon les chalenges sont perdus à chaque redémarrage.
## Règles du Chalenge
- Compte sans mot de passe : il est lié à l'appareil. Le téléphone n'est jamais montré aux autres.
- Un chalenge est supprimé le lendemain de sa date de fin, puis les comptes qui n'ont plus aucun chalenge.
