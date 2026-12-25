# 0004 : les thèmes sur le serveur, sans mode hors ligne

Date : 25 décembre 2026. Statut : accepté.

## Contexte

Le plan de départ gardait les thèmes sur le téléphone, puis ajoutait une synchronisation avec AWS. Le but était de consulter les cartes manquantes en boutique, sans réseau. Ce besoin est abandonné.

## Choix

Les thèmes, la place des cartes et le statut « possédée » sont enregistrés uniquement sur le serveur (API Gateway, Lambda, DynamoDB). L'appli les lit et les modifie par l'API. On construit donc le serveur avant les écrans des thèmes.

## Pourquoi

- Pas de synchronisation à coder, ce qui aurait été la partie la plus difficile.
- Les données ne sont pas perdues avec le téléphone, et sont les mêmes sur PC.
- La partie DevOps, un des buts du projet, arrive plus tôt.

## Alternatives écartées

- **Téléphone d'abord, avec Dexie (IndexedDB)** : plus vite utilisable, mais il faudrait synchroniser ensuite.
- **Serveur, avec une copie de lecture sur le téléphone** : permettrait la consultation hors ligne, qui n'est plus demandée.

## Conséquences

- Sans réseau, l'appli ne montre pas les thèmes.
- Les écrans des thèmes attendent que l'API existe.
- L'appli reste une PWA, pour pouvoir l'installer sur le téléphone.
