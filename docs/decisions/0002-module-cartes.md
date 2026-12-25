# 0002 : un seul module d'accès aux cartes

Date : 25 décembre 2026. Statut : accepté.

## Contexte

Plusieurs écrans ont besoin des cartes (ajout, scan). Elles viennent de TCGdex, qui sera remplacé plus tard par une API maison.

## Choix

Tout ce qui concerne les cartes est dans `app/src/modules/cards/`. Seul `tcgdexApi.ts` appelle TCGdex, dont le format est décrit dans `tcgdexTypes.ts`. Il utilise `fetch` et renvoie des types propres à l'appli.

Le code de l'appli est rangé par module (`src/modules/cards/`, puis `themes/`, `scanner/`…). Dans chaque module, les fichiers sont rangés par rôle : `api/`, `components/`, `pages/`, `types/`, `utils/`, `constants/`. Un dossier n'est créé que quand il sert.

La recherche par nom se fait dans l'appli (`cardUtils.ts`), sur la liste des cartes retenues, chargée une fois puis gardée en mémoire.

## Pourquoi

- Le jour du changement d'API, seuls `tcgdexApi.ts` et `tcgdexTypes.ts` sont à remplacer.
- Les règles (15 raretés, adresse des images, doublons d'illustrateurs) sont écrites une seule fois.
- TCGdex tient compte des accents : « evoli » n'y trouve pas « Évoli ». Chercher dans l'appli permet de les ignorer, et le résultat est immédiat.

## Alternatives écartées

- **Appeler TCGdex dans chaque écran** : les mêmes règles seraient recopiées partout.
- **Le SDK officiel de TCGdex** : une dépendance de plus pour quelques requêtes simples.
- **Ranger par rôle une seule fois pour toute l'appli** (`src/api/`, `src/components/`…) : chaque dossier mélangerait cartes, thèmes, manquantes et scanner.
- **Chercher les noms chez TCGdex** : réponses plus légères, mais il faudrait taper les accents.

## Conséquences

- La première recherche télécharge toute la liste (environ 3 400 cartes, sans les images).
- Les écrans passent par `cardQueries.ts` et n'appellent jamais TCGdex eux-mêmes.
- Les réponses de TCGdex ne sont pas contrôlées : si leur format change, il faudra adapter `tcgdexApi.ts`.
