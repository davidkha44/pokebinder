# 0005 : un dépôt à part pour ce qui est commun au compte AWS

Date : 25 décembre 2026. Statut : accepté.

## Contexte

Le compte AWS servira à plusieurs projets personnels. Certaines ressources ne sont propres à aucun : l'alerte de budget, le stockage des états Terraform, la connexion entre GitHub et AWS.

## Choix

Ces ressources sont dans un dépôt séparé, `aws-account`, appliqué depuis un PC avec l'utilisateur IAM `dk-admin`. Le dossier `infra/` de pokebinder ne contient que les ressources de l'appli, qui seront déployées par GitHub Actions avec un rôle limité.

## Pourquoi

- Supprimer pokebinder n'efface pas ce qui sert aux autres projets.
- Un projet ne peut pas augmenter ses propres droits : son rôle est défini ailleurs.
- Aucun rôle presque administrateur n'est accessible depuis GitHub.

## Alternatives écartées

- **Tout dans `infra/`** : un seul état Terraform mélangerait le compte et l'appli.
- **Un dossier `infra/account/` dans pokebinder** : les autres projets dépendraient de ce dépôt.
- **`aws-account` déployé par GitHub Actions** : demanderait un rôle très puissant, pour quelques changements par an.
- **Partager une base ou une machine entre projets** : aucune économie avec DynamoDB et Lambda, payés à l'usage.

## Conséquences

- Un nouveau projet demande deux étapes : son rôle dans `aws-account`, puis ses ressources dans son dépôt.
- Les états Terraform de tous les projets sont dans un bucket S3 privé, `dk-perso-terraform-state`, un fichier par projet. Ils ne sont donc pas perdus avec le PC.
