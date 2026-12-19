# Ma lecture du jour, avec Challenge (Cloudflare)

Structure à plat, comme votre version qui fonctionne :
- `index.html`, `sw.js`, `manifest.json`, `icon-*.png` : l'application (fichiers publics)
- `worker.js` : le serveur du Challenge (Cloudflare Worker + base D1 `DB`)
- `wrangler.jsonc` : configuration (inchangée)
- `.assetsignore` : liste des fichiers qui ne doivent **pas** être publiés comme pages du site (code du Worker, configuration, etc.)

## Mettre à jour le site
Remplacer les fichiers dans le dépôt GitHub (ou le dossier), puis redéployer : `npx wrangler deploy` ou, si le dépôt est relié à Cloudflare, il suffit de valider (commit) les changements.
Le fichier `server.js` (ancienne version Node.js) n'est plus utile : il peut être supprimé.

## Méditation 2027
- `meditation-2027.js` contient les 365 passages (livres en codes), le thème de chaque mois et de chaque semaine. Pour modifier un passage, changer le code et la référence dans ce fichier.
- Quatre méthodes au choix : Structurée (Lire, Observer, Prier, Appliquer), Par questions (S.P.E.C.K.), Contemplative (Lectio Divina, avec minuteur) et Par la prière. Les textes des méthodes sont dans `index.html` (objet `METH`).
- Le carnet de méditation reste sur le téléphone de chaque personne (aucune donnée envoyée au serveur). Il est consultable par mot et exportable en Markdown.

## Présentation
- L'en-tête utilise `header.jpg` (photo recadrée de votre image) avec le titre en texte, donc traduisible. Pour changer la photo, remplacer ce fichier.
- Le bouton de réglages (à droite) contient la date de début du programme et l'apparence : Auto (suit le téléphone), Jour ou Nuit. Le choix est mémorisé.
- Le pied de page (© 2026, version, contact WhatsApp) est à la fin de `index.html`, dans la balise `<footer id="foot">`. Changer le numéro de version à cet endroit à chaque mise à jour.

## Langues (français / anglais)
- Le bouton FR | EN en haut change la langue ; le choix est mémorisé. Au premier lancement, la langue du navigateur est utilisée.
- Texte biblique : Louis Segond 1910 en français, Berean Standard Bible (BSB) en anglais, tous deux via bible.helloao.org (`fra_lsg` et `BSB`).
- Les traductions sont dans `i18n.js` : le dictionnaire `EN` (texte exact) et les règles `RX` (phrases avec des valeurs). Un texte sans traduction reste en français. Les noms de livres anglais sont dans `BN_EN`.
- Le calendrier de méditation (`meditation-2027.js`) reste commun : seuls ses thèmes sont traduits dans `i18n.js`.

## Utilisation hors connexion
- Les fichiers de l'application sont enregistrés par `sw.js` (version de cache `bible-v2`). Changer ce nom à chaque mise à jour des fichiers pour forcer le renouvellement.
- Le texte de la Bible est téléchargé chapitre par chapitre dans l'appareil (IndexedDB), automatiquement après la première ouverture avec Internet, pour la langue en cours. L'autre langue se télécharge en la choisissant, ou avec le bouton « Télécharger » des réglages (rubrique « Bible hors connexion »). Un téléchargement interrompu reprend tout seul.
- Une fois la Bible téléchargée, la lecture, la méditation et la recherche fonctionnent sans Internet. Seul le Challenge a besoin d'une connexion.

## Mise à jour du Challenge (important)
Redéployer aussi `worker.js` : la liste des challenges indique maintenant lesquels vous avez déjà rejoints (champ `mine`) pour masquer « Adhérer ». Sans ce redéploiement, l'application masque ce bouton uniquement pour les challenges rejoints depuis cet appareil.
Les filtres (type, pays, ville) sont seulement masqués dans `index.html` (ligne avec `id="ft"`) : retirer l'attribut `hidden` pour les réactiver.

## Règles du Challenge
- Compte sans mot de passe, lié à l'appareil. Le téléphone n'est jamais montré aux autres.
- Création : un compte (une seule fois), puis soit un challenge de la liste, soit un intitulé avec un ou plusieurs livres (chapitres et versets de… à…, chapitre entier si aucun verset). Début, fin et nombre de lectures (1 minimum) sont pris en compte dans le calcul des étapes. Les passages d'un intitulé sont enregistrés dans la colonne `book` : aucune modification de la base D1 n'est nécessaire.
- Un seul compte : refusé si le navigateur a déjà un compte valide (cookie) ou si le numéro de téléphone est déjà utilisé. Ce n'est pas une garantie absolue (navigation privée, autre téléphone, numéro non renseigné). Seule une vérification par SMS la rendrait stricte.
- Une étape = un jour. « Atteint » n'est possible que pour les jours déjà commencés.
- Un challenge terminé n'apparaît plus dès le lendemain de sa date de fin. Une tâche automatique (cron, toutes les heures, définie dans `wrangler.jsonc`) le supprime ensuite, puis supprime les comptes qui n'ont plus aucun challenge. Après un déploiement, la planification est visible dans le Worker, onglet Déclencheurs (Triggers).
