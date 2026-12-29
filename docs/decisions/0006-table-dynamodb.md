# 0006 : une seule table DynamoDB pour les thèmes et les places

Date : 28 décembre 2026. Statut : accepté.

## Contexte

Il faut enregistrer les thèmes, la place des cartes et le statut « possédée ». L'appli a peu de types de données, un seul utilisateur et un budget de 1 $ par mois. Elle doit lire :

- tous les thèmes ;
- les places d'un thème ;
- toutes les cartes manquantes ;
- les thèmes où se trouve une carte.

## Choix

Une table DynamoDB `pokebinder`, payée à l'usage. Toutes les lignes d'une personne ont la même clé de groupe (`pk`).

| Ligne | `pk` | `sk` | Contenu |
|---|---|---|---|
| Un thème | `USER#<id>` | `THEME#<id du thème>` | Nom, couleur, taille des pages, symbole |
| Une place | `USER#<id>` | `PLACE#<id du thème>#<id de la place>` | Carte, position, possédée ou non |

`USER#<id>` utilisera l'identifiant donné par Cognito.

## Pourquoi

- Chaque lecture est une seule requête : `THEME#` donne tous les thèmes, `PLACE#<id du thème>#` les places d'un thème, `PLACE#` toutes les places. Les manquantes et les thèmes d'une carte se filtrent ensuite dans le code.
- « Possédée » est sur la place : une même carte peut être possédée dans un thème et manquante dans un autre.
- La position n'est pas dans la clé, car une clé ne se modifie pas. Réorganiser ne change qu'une valeur.
- Le coût suit l'usage, donc il est proche de zéro pour une personne.

## Alternatives écartées

- **Postgres sur RDS** : requêtes plus libres, mais une machine allumée en permanence, de l'ordre de 15 $ par mois.
- **Postgres sans machine permanente (Neon, Aurora DSQL)** : un service hors d'AWS pour l'un, un Postgres incomplet pour l'autre.
- **Une table pour les thèmes, une pour les places** : plus familier, mais plus de lectures, sans économie.
- **Une table partagée entre plusieurs projets** : aucune économie, et plus d'isolation entre eux.

## Conséquences

- Une question non prévue par les clés demande de lire toutes les lignes et de calculer dans le code. C'est rapide avec quelques milliers de cartes.
- DynamoDB n'empêche pas deux cartes d'avoir la même position dans un thème : c'est à l'API de le vérifier.
- Supprimer un thème demande de supprimer aussi ses places.
- La table est protégée contre la suppression : il faut désactiver cette protection avant de pouvoir l'effacer.
