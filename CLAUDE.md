# pokebinder

Appli web installable (PWA) pour ranger des cartes Pokémon illustrées et spéciales par thème, comme dans un classeur. Usage strictement personnel : un seul utilisateur. Cible principale : un téléphone Android. Elle doit aussi s'ouvrir sur PC, avec la même interface mobile.

État au 30 décembre 2026 : squelette Vite et module d'accès aux cartes (`app/src/modules/cards/`) créés, un seul écran avec le titre, table DynamoDB `pokebinder` créée depuis `infra/` (lancé depuis le PC, vide), workflow de déploiement de `infra/` écrit (`docs/decisions/0007-deploiement-infra.md`), rien dans `api/`. Alerte de budget, stockage des états Terraform et rôle GitHub `pokebinder-deploy` créés sur AWS depuis le dépôt `aws-account`. Connexion de GitHub Actions à AWS testée (`docs/oidc-github-aws.md`). Mets ce fichier à jour quand une décision change.

## Comment travailler

- Réponds en français, simplement.
- **Le projet sert aussi à apprendre le DevOps.** Pour chaque choix technique, explique ce que tu proposes, pourquoi, et les alternatives écartées. Fais-le avant d'agir, pas après.
- Avance par petites étapes, faciles à comprendre et à refaire. Pour AWS, Terraform et la CI, explique chaque nouvelle notion et chaque commande avant de la lancer.
- Demande l'accord de l'utilisateur avant tout `terraform apply` ou `destroy`, et avant toute action qui coûte de l'argent ou supprime des données.
- Consigne chaque décision importante dans `docs/decisions/NNNN-titre.md` : contexte, choix, pourquoi, alternatives, conséquences.
- Dans les `package.json`, mets des versions exactes, sans `^` ni `~` (`app/.npmrc` le fait à l'installation).
- Écris les composants React en fonctions fléchées : `const App = () => …`.
- Range le code de l'appli par module (`src/modules/cards/`, puis `themes/`…). Dans chaque module : `api/`, `components/`, `pages/`, `types/`, `utils/`, `constants/`. Ne crée un dossier que quand il sert.
- Mets toujours des accolades aux `if` et `else`, même pour une seule ligne (règle `curly` du linter).
- Donne aux fichiers un suffixe selon leur rôle : `Types` pour les types (`cardTypes.ts`), `Api` pour les appels réseau (`tcgdexApi.ts`), `Queries` pour TanStack Query (`cardQueries.ts`), `Utils` pour les petites fonctions (`cardUtils.ts`), `Constants` pour les valeurs fixes (`rarityConstants.ts`).
- N'ajoute pas de fonctionnalité non demandée. L'appli a été simplifiée plusieurs fois (voir « Hors périmètre »).

## Structure

```
app/                 l'appli (React + TypeScript)
api/                 le serveur (fonctions Lambda, TypeScript)
infra/               les ressources AWS de l'appli (Terraform)
.github/workflows/   tests et mise en ligne automatiques (GitHub Actions)
docs/decisions/      chaque choix et son pourquoi
```

Les `.gitkeep` servent à garder les dossiers vides dans Git. Supprime-les dès qu'un dossier contient un vrai fichier.

La branche principale s'appelle `master`, pas `main` : attention aux déclencheurs des workflows.

## Règles produit

### Décidé

- Des cartes en français, rangées par thème (Forêt, Sous l'eau, Nuit…). Pas de tri par numéro.
- **L'appli ne propose que 15 raretés** : les 12 illustrées et spéciales, plus les cartes 1, 2 et 3 étoiles de TCG Pocket. Liste exacte dans « TCGdex ». Un filtre par rareté permet de choisir parmi elles dans la recherche.
- Un **filtre par illustrateur**, cumulable avec celui des raretés.
- **Images françaises de TCGdex uniquement.** S'il n'y en a pas, tant pis : pas d'image anglaise en secours, pas de recherche d'images ailleurs. La carte reste utilisable, avec un emplacement simple qui montre son nom et son numéro.
- **Une carte ajoutée à un thème est manquante par défaut**, sans question à l'ajout et sans exception. Une carte scannée aussi reste manquante tant que « Je l'ai » n'a pas été touché.
- Une même carte peut être dans plusieurs thèmes. « Je l'ai » ne la coche que dans **un seul thème** : un exemplaire occupe une seule place, il en faut un deuxième pour l'autre thème. Le statut « possédée » se rattache donc à la place dans un thème, pas à la carte.
- Dans Manquantes, toucher une carte veut dire « je l'ai » : elle quitte la boîte et le compteur baisse.
- Trois onglets : **Thèmes**, **Scanner** (au centre), **Manquantes** (avec le nombre total).
- Le scan sera l'action la plus fréquente.

### À confirmer

- Si une carte scannée manque dans plusieurs thèmes, comment choisir lequel cocher ? Proposition dessinée dans la maquette (écran 34), pas encore validée : l'appli demande le thème.

### Hors périmètre

Volontairement écarté : prix, état des cartes, versions JP et CH, tri par couleur, fiche détaillée d'une carte, statut « À ranger », effet holographique, utilisation hors ligne.

## Écrans et parcours

Maquette : [Penpot](https://design.penpot.app/?screen=workspace&team-id=f58314f6-2d68-802a-8009-242a2eeec042&project-id=f58314f6-2d68-802a-8009-242a2eef13df&file-id=e7772416-37f3-8062-8009-25a04524d219&page-id=e7772416-37f3-8062-8009-25a04524d21a). Si tu ne peux pas l'ouvrir, demande une capture de l'écran concerné.

- **Thèmes (accueil)** : « Mes full arts », le dernier thème ouvert en grand classeur, puis les autres en tranches sur une étagère, de A à Z. L'étagère a une hauteur fixe et défile à l'intérieur. Les classeurs s'empilent depuis le bas : s'il n'y en a qu'un, il est en bas. Recherche par nom à partir de 6 thèmes. Le bouton « + » crée un thème.
- **Nouveau thème** : nom, couleur du classeur (5 couleurs rapides et un sélecteur libre avec code hexadécimal), pochettes par page (2×2, 3×3, 4×3, 4×4), symbole parmi 7 (soleil, feuille, goutte, flamme, éclair, lune, montagne). Le thème s'ouvre vide.
- **Un thème** : switch « Version finale » (par défaut) / « Manquantes » (avec compteur).
  - Version finale : la page du classeur avec toutes les cartes affichées normalement, même les manquantes. Miniatures des pages en dessous, boutons « Réorganiser » et « Ajouter ». Toucher une carte n'ouvre rien.
  - Manquantes : les cartes debout dans une boîte à la couleur du thème, sans étiquette.
- **Ajouter une carte** : recherche par nom de Pokémon ou par série, avec un filtre par rareté (écrans 6, 31 et 32 de la maquette) et un filtre par illustrateur (en cours d'ajout dans la maquette). Un toucher ajoute la carte à la première pochette libre. Chaque carte indique le ou les thèmes où elle est déjà.
- **Réorganiser** : glisser une carte vers une autre pochette ou sur la miniature d'une autre page. Une croix en haut à droite la retire du thème. Les manquantes y sont en opacité réduite.
- **Manquantes (onglet)** : une boîte étiquetée par thème, de A à Z. Recherche par Pokémon ou par thème. Un thème complet n'apparaît pas.
- **Scanner** : photo prise sur place ou choisie dans la galerie, puis carte reconnue à confirmer.
  - Elle manquait dans un thème : bouton « Je l'ai ».
  - Elle n'est dans aucun thème : choix du thème, puis « Ajouter au thème ». Elle y entre comme manquante.
  - Mauvaise carte : « Ce n'est pas cette carte », pour reprendre la photo ou chercher par nom.
- **Annuler** : proposé après chaque ajout, carte cochée ou retrait.

La maquette date d'avant le choix des 15 raretés : elle dit encore « Mes full arts » et « Ajouter une full art », alors que toutes n'en sont pas. Les nouveaux textes restent à choisir avec l'utilisateur.

Elle montre aussi un écran Réglages avec un champ « Clé Gemini ». Ne le reprends pas : la clé reste côté serveur.

## Style

- Fond blanc partout. La couleur vient des classeurs, des boîtes et de la page derrière les cartes.
- Police **Cabin** (libre), choisie pour sa ressemblance avec Gill Sans, la police payante des cartes.
- Style Pokémon : bouton Scanner et déclencheur en Poké Ball, Poké Ball vide sur les cartes manquantes, progression en barre de PV, boutons principaux rouge Pokédex avec un léger relief, contour jaune sur le côté actif du switch, messages encadrés façon jeu vidéo (« Poussacha attrapée ! »).
- La couleur d'un thème étant libre, le texte posé dessus passe en noir ou en blanc selon le contraste.

## Architecture

Cette architecture est validée. Seule la table DynamoDB est créée sur AWS. Vite est retenu pour l'appli (`docs/decisions/0001-vite.md`). La région AWS est Paris (`eu-west-3`). Les autres choix plus fins (bibliothèques, mise en ligne de l'appli) restent à faire avec l'utilisateur.

| Rôle | Choix | Pourquoi |
|---|---|---|
| Appli | PWA React + TypeScript | Une seule appli pour Android et PC, sans passer par un store |
| Données des thèmes | Sur le serveur uniquement (`docs/decisions/0004-serveur-d-abord.md`) | Pas de synchronisation à coder, et rien à perdre avec le téléphone |
| Cartes et images | TCGdex, appelé par l'appli | Gratuit, sans clé, bonne couverture en français |
| Fichiers de l'appli | S3 + CloudFront | HTTPS, obligatoire pour une PWA, et aucun serveur à gérer |
| Connexion | Cognito | Évite de coder l'authentification |
| Serveur | API Gateway + Lambda | Ne tourne, et ne coûte, que quand on s'en sert |
| Base de données | DynamoDB, une seule table (`docs/decisions/0006-table-dynamodb.md`) | Paiement à l'usage, suffisant pour des thèmes et des cartes |
| Clé Gemini | Parameter Store (SecureString) | La clé ne doit jamais se trouver dans l'appli ni dans Git |
| Infra | Terraform | Relisible, recréable, et utile hors d'AWS, contrairement à CDK |
| CI/CD | GitHub Actions | Intégré à GitHub : les tests d'abord, la mise en ligne s'ils passent |

Un seul dépôt pour l'appli, car une seule personne y travaille et un même changement peut toucher l'appli, le serveur et l'infra. Ce qui est commun à tous les projets (budget, stockage des états Terraform dans le bucket `dk-perso-terraform-state`, rôles GitHub) est dans un dépôt voisin, `../aws-account`, lancé depuis le PC (`docs/decisions/0005-depot-aws-account.md`). Les ressources de pokebinder sont déployées par GitHub Actions : un push affiche le plan, le bouton « Run workflow » l'applique (`docs/decisions/0007-deploiement-infra.md`). TypeScript partout, pour n'avoir qu'un langage à apprendre.

On ne stocke que les thèmes, la place des cartes et celles qui sont possédées. Les données des cartes restent chez TCGdex.

**Scan** : l'appli envoie la photo à l'API, la Lambda la transmet à Gemini, qui lit le nom et le numéro. L'appli cherche ensuite la carte dans TCGdex et l'utilisateur confirme. La photo n'est pas conservée. Gemini a été retenu pour son offre gratuite ; vérifie le modèle et les limites du moment avant de coder.

### Ordre proposé

1. AWS en Terraform : l'alerte de budget à 1 $, le stockage des états et le rôle GitHub (faits), puis dans `infra/` la base de données (faite), la connexion et l'API.
2. Les écrans des thèmes, branchés sur l'API.
3. L'hébergement et la mise en ligne de l'appli.
4. Le scan.

**Plus tard (décidé, sans date)** : une API de cartes maison remplacera l'appel direct à TCGdex. L'appli lit TCGdex en direct d'ici là. Ne commence pas cette API sans demande.

**Accès aux cartes** (`docs/decisions/0002-module-cartes.md`) : seul `app/src/modules/cards/api/tcgdexApi.ts` appelle TCGdex. Les écrans utilisent `app/src/modules/cards/api/cardQueries.ts`, avec TanStack Query (`0003-tanstack-query.md`). Le jour du changement d'API, seuls `tcgdexApi.ts` et `tcgdexTypes.ts` sont à remplacer.

Le compte AWS existe déjà. Utilise le profil `perso` (utilisateur IAM `dk-admin`, connexion par `aws login --profile perso`), jamais root. S'il est sur l'offre gratuite des nouveaux comptes, elle dure 6 mois au maximum : à vérifier.

## TCGdex

Base : `https://api.tcgdex.net/v2/fr`. Pas de clé, appels autorisés depuis le navigateur (CORS ouvert). Vérifié le 25 décembre 2026 :

- `/cards?name=poussacha&rarity=eq:Illustration rare` : recherche par nom et rareté (à encoder dans l'URL).
- `/cards?localId=166&name=bulbizarre` : retrouve la carte scannée. N'écris pas `localId=eq:166`, qui ne renvoie rien.
- `/cards/sv03.5-166` : détail d'une carte, avec sa rareté et sa série. Les listes ne donnent que `id`, `localId`, `name` et `image`.
- **Les accents comptent** : `name=evoli` ne trouve pas « Évoli ». La recherche par nom de l'appli se fait donc sur la liste déjà chargée (`app/src/modules/cards/utils/cardUtils.ts`).
- `/rarities` : les raretés en français.
- **Images** : `image` est une adresse incomplète, à terminer par la qualité et le format, par exemple `/high.webp` ou `/low.webp`. Le champ peut être absent : sur les 15 raretés retenues, environ 10 % des cartes n'ont pas d'image (4 sur 10 pour TCG Pocket, et aucune image pour « Dresseur Full Art »). Affiche alors l'emplacement avec le nom et le numéro.
- **Raretés retenues**, avec les noms exacts de l'API (3 435 cartes) :
  - Illustrées et spéciales : `Illustration rare`, `Illustration spéciale rare`, `Ultra Rare`, `Dresseur Full Art`, `Hyper rare`, `Méga Hyper Rare`, `Magnifique rare`, `Rare Noir Blanc`, `Mega Attack Rare`, `Pikachu Rare`, `Futuristic Rare`, `RGB Rare`
  - TCG Pocket : `Une Étoile`, `Deux Étoiles`, `Trois Étoiles`
- **Filtre par rareté** : `/cards?rarity=eq:Illustration rare` (à encoder dans l'URL). Garde le `eq:`, qui demande le nom exact. Pour plusieurs raretés en un appel, un seul `eq:` puis des `|` : `rarity=eq:Une Étoile|Deux Étoiles`.
- **Filtre par illustrateur** : `/illustrators` donne la liste (402 noms) et `/cards?illustrator=eq:Mitsuhiro Arita&rarity=eq:Illustration rare` cumule les deux filtres. Garde toujours celui des 15 raretés. La liste couvre toutes les cartes, donc certains noms peuvent ne rien donner. Elle contient aussi quelques doublons mal écrits, comme « Miki Tanaka » et « MikiTanaka » : regroupe-les avec `eq:Miki Tanaka|MikiTanaka`.
- **Attention à `Ultra Rare`** : elle contient aussi d'anciennes cartes EX ordinaires, comme `xy1-1` (Florizarre EX), donc pas seulement des full arts.
- **TCG Pocket** : ses cartes sont dans la série `tcgp` et sortent dans les mêmes recherches. Sans filtre de rareté, une recherche par nom renvoie aussi des cartes hors des 15 raretés.

## Sécurité et pièges

- Ne committe jamais de clé, de fichier `.env`, d'état Terraform (`*.tfstate`) ni de `*.tfvars` contenant un secret. Crée le `.gitignore` avant le premier `npm install` ou `terraform init`.
- Attention : une valeur secrète passée à Terraform finit en clair dans son état. Crée la clé Gemini hors de Terraform.
- Pour déployer depuis GitHub Actions, préfère un rôle AWS via OIDC à des clés d'accès permanentes.
- Le dossier local est dans OneDrive, qui peut ralentir ou bloquer `node_modules`, `.terraform` et `.git`. Si des erreurs de fichiers verrouillés apparaissent, propose de cloner le dépôt hors de OneDrive.
- Le développement se fait sous Windows : donne des commandes qui marchent dans PowerShell.
- La Poké Ball appartient à Pokémon. Pas de souci prévu en usage personnel, mais à remplacer si l'appli est un jour publiée.
