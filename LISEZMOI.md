# Ma lecture du jour, avec Challenge (Cloudflare)

Structure à plat, comme votre version qui fonctionne :
- `index.html`, `sw.js`, `manifest.json`, `icon-*.png` : l'application (fichiers publics)
- `worker.js` : le serveur du Challenge (Cloudflare Worker + base D1 `DB`)
- `wrangler.jsonc` : configuration (inchangée)
- `.assetsignore` : liste des fichiers qui ne doivent **pas** être publiés comme pages du site (code du Worker, configuration, etc.)

## Mettre à jour le site
Remplacer les fichiers dans le dépôt GitHub (ou le dossier), puis redéployer : `npx wrangler deploy` ou, si le dépôt est relié à Cloudflare, il suffit de valider (commit) les changements.
Le fichier `server.js` (ancienne version Node.js) n'est plus utile : il peut être supprimé.

## Règles du Challenge
- Compte sans mot de passe, lié à l'appareil. Le téléphone n'est jamais montré aux autres.
- Une étape = un jour. « Atteint » n'est possible que pour les jours déjà commencés.
- Un challenge terminé n'apparaît plus dès le lendemain de sa date de fin. Une tâche automatique (cron, toutes les heures, définie dans `wrangler.jsonc`) le supprime ensuite, puis supprime les comptes qui n'ont plus aucun challenge. Après un déploiement, la planification est visible dans le Worker, onglet Déclencheurs (Triggers).
