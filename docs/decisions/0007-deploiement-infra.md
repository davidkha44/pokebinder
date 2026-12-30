# 0007 : déployer l'infra avec GitHub Actions, sur demande

Date : 30 décembre 2026. Statut : accepté.

## Contexte

La table DynamoDB a été créée depuis le PC. Les ressources suivantes de `infra/` doivent passer par GitHub Actions, avec le rôle limité `pokebinder-deploy`.

## Choix

Un seul workflow, `.github/workflows/infra.yml` :

- un push sur `master` qui modifie `infra/` ou le workflow lance les contrôles et un `terraform plan` ;
- le bouton « Run workflow » de l'onglet Actions lance la même chose, puis `terraform apply`.

## Pourquoi

- On relit toujours le plan avant de modifier AWS.
- Le déploiement ne dépend plus du PC ni de sa session AWS.
- Les actions sont fixées par leur empreinte : leur code ne peut pas changer sans qu'on le voie.

## Alternatives écartées

- **`apply` automatique à chaque push** : plus rapide, mais une erreur s'appliquerait sans relecture.
- **Bouton d'approbation entre `plan` et `apply`** (*environments* de GitHub) : plus sûr, mais a priori pas proposé pour un dépôt privé avec un compte gratuit.
- **Continuer depuis le PC** : plus simple, mais dépend d'une session `dk-admin`, qui a bien plus de droits.

## Conséquences

- Le bouton refait un `plan` avant l'`apply`. Si quelque chose a changé depuis la relecture, le plan appliqué peut être différent.
- Le rôle ne gère que la table `pokebinder`. Chaque nouveau type de ressource demande d'abord des droits dans `aws-account/github.tf`.
- Le rôle ne peut pas supprimer la table. Un changement qui oblige à la recréer échouera sur GitHub.
