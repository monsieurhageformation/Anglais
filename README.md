# The English Atelier · Jeni

Un site de révision du CAPES anglais, session 2027, créé pour Jeni.

[Ouvrir le site de Jeni](https://monsieurhageformation.github.io/Anglais/)

**powered by Raphaël for Jeni ❤️**

## Utilisation

Ouvrir le site, puis choisir le concours depuis « Mon concours ». Le parcours initial bac+3 reste explicitement à confirmer. Les fiches et entraînements s’adaptent au parcours externe bac+3, externe bac+5 ou interne / CAER.

- 22 fiches au total, 154 QCM expliqués, 44 cartes mémoire.
- 10 ateliers originaux de traduction, littérature, civilisation, linguistique, oral, didactique et RAEP, filtrés selon la voie.
- Analyses ciblées des sujets et rapports officiels 2025 et 2026 ; liens vers les documents complets.
- Objectifs à cocher, historique, notes, brouillons, reprise d’une séance QCM.
- Export/import JSON de la progression entre appareils.
- Deux illustrations originales intégrées au site.

Les QCM complètent le travail des épreuves longues ; leurs scores ne constituent ni une note de concours, ni une estimation de réussite. Une question est considérée comme consolidée après deux réussites à des dates distinctes, sans erreur intermédiaire. Les objectifs cochés sont de l’auto-évaluation.

## Données personnelles

Le suivi reste dans le stockage local du navigateur (`localStorage`). Il n’est pas envoyé à GitHub et ne se synchronise pas automatiquement entre appareils. Utiliser « Réglages et sauvegardes » pour exporter régulièrement puis importer sur un autre appareil. Le mode privé, l’effacement des données du navigateur ou un changement d’URL peuvent faire disparaître l’accès à ce suivi. Une bannière signale les erreurs de sauvegarde.

## Références

Programme et modalités consultés le **28 novembre 2026** sur devenirenseignant.gouv.fr. Les liens sont regroupés dans la rubrique « Références » et dans `resources.js`. Le programme bac+3 comprend The Great Gatsby et la société américaine des années 1920 ; la voie bac+5 possède son propre programme limitatif. Le référentiel interne est une grille de travail fondée sur ses épreuves, pas le programme des écrits externes.

Les fiches ne remplacent pas la lecture des œuvres, l’ensemble des programmes scolaires applicables, les documents officiels ni l’accompagnement d’une préparation universitaire. Les entraînements sont des créations de l’atelier. Les images de bibliothèque et de New York sont des illustrations créées pour le site ; elles ne sont pas des sources historiques.

## Développement et publication

Site statique sans dépendance ni secret. Tous les chemins sont relatifs et fonctionnent sous `/Anglais/`.

```sh
npm test
npm run build
```

Le dossier `dist` contient le site à publier. Le workflow `.github/workflows/pages.yml` teste, prépare et publie le site à chaque envoi sur `main`, lorsque GitHub Pages est configuré sur **GitHub Actions** dans les paramètres du dépôt. Le site peut aussi être servi directement depuis les fichiers de la racine avec un serveur HTTP statique.

Ne jamais placer de fichier de progression exporté dans le dépôt : les brouillons et notes de Jeni doivent rester personnels.
