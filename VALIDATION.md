# Vérification de la version initiale

Contrôles réalisés le 28 novembre 2026.

- Programme 2027 et modalités des voies bac+3 et bac+5 consultés dans les publications officielles.
- Sujets écrits de 2025, rapports 2025 et 2026 étudiés pour les analyses ciblées présentées dans le site.
- 22 fiches, 154 questions et 44 cartes : identifiants uniques, réponses, associations, filtres par parcours et références contrôlés.
- 11 tests automatiques de données et de suivi réussis : consolidation à dates distinctes, remise à zéro après une erreur, filtres de sélection, export/import, reprise d’une séance, sauvegardes incohérentes et échéances calendaires.
- Scénarios d’interface vérifiés dans un environnement DOM : navigation, trois parcours, validation des réponses, corrections, rechargement, objectifs, notes, brouillons, critères, cartes, import et stockage indisponible.
- Les notes et brouillons sont insérés comme texte, sans interprétation HTML.
- Construction du site statique réussie. Aucun service tiers n’est requis pour le fonctionnement des exercices ou du suivi local.

Le site est publié sur GitHub Pages : https://monsieurhageformation.github.io/Anglais/

La publication et les tests du dépôt ont réussi sur GitHub Actions. Un contrôle dans Chromium du site publié a confirmé le chargement des deux illustrations, l’absence de débordement horizontal au format bureau, le fonctionnement des QCM et des corrections, la reprise après rechargement, la mise à jour de la progression et la sauvegarde du carnet. Les données créées pour ces vérifications ont été effacées à la fin. Les règles de mise en page adaptative sont intégrées ; aucun contrôle sur un téléphone physique n’est revendiqué.
