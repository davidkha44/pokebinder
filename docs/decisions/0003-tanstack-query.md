# 0003 : TanStack Query pour les appels réseau

Date : 25 décembre 2026. Statut : accepté.

## Contexte

Chaque écran qui affiche des cartes doit gérer le chargement, les erreurs, les recherches répétées et les réponses qui arrivent dans le désordre.

## Choix

TanStack Query (`@tanstack/react-query`), utilisé dans `app/src/modules/cards/api/cardQueries.ts`. Les appels eux-mêmes restent dans `tcgdexApi.ts`.

## Pourquoi

- Il fournit l'état de chargement, les erreurs et les nouveaux essais.
- Il garde les résultats en mémoire : refaire la même recherche peu après ne rappelle pas TCGdex.
- Il pourra aussi servir pour notre propre serveur.

## Alternatives écartées

- **`useEffect` et `useState`** : tout serait à coder à la main, avec des bugs faciles à introduire.
- **SWR** : plus léger, mais moins complet, notamment pour modifier des données sur un serveur.

## Conséquences

- Une dépendance de plus dans l'appli.
- La mémoire est perdue à la fermeture de l'appli. Ce n'est pas le stockage hors ligne des thèmes, qui reste à choisir.
