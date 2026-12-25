# pokebinder

Appli web pour ranger ses cartes Pokémon illustrées et spéciales par thème, comme dans un vrai classeur, et savoir lesquelles il reste à trouver. Projet personnel, qui sert aussi à apprendre le DevOps.

> **État** : la maquette est dessinée et la structure du dépôt est en place. Le code reste à écrire, et rien n'est encore déployé.

## Ce que fera l'appli

- **Thèmes** : créer des classeurs (Forêt, Nuit, Sous l'eau…) avec leur couleur, leur symbole et leur nombre de pochettes par page, puis y placer les cartes librement.
- **Manquantes** : une carte ajoutée à un thème est manquante par défaut. Toucher « Je l'ai » la marque comme possédée.
- **Scanner** : prendre une carte en photo pour la retrouver, puis la cocher ou l'ajouter à un thème.
- **Recherche** : par nom ou par série, avec des filtres par rareté et par illustrateur.
- **Hors ligne** : consulter ses thèmes et ses cartes manquantes sans réseau.

Les cartes sont en français. L'appli se limite à 15 raretés : les illustrées et spéciales, et les cartes 1, 2 et 3 étoiles de TCG Pocket.

La cible principale est un téléphone Android, où l'appli s'installe depuis le navigateur. Elle s'ouvre aussi sur PC.

## Architecture prévue

| Rôle | Choix |
|---|---|
| Appli | PWA en React + TypeScript |
| Cartes et images | [TCGdex](https://tcgdex.dev/) |
| Hébergement de l'appli | S3 + CloudFront |
| Connexion | Cognito |
| Serveur | API Gateway + Lambda (TypeScript) |
| Base de données | DynamoDB |
| Lecture des photos | Gemini, appelé par le serveur |
| Clé Gemini | Parameter Store |
| Infrastructure | Terraform |
| Tests et mise en ligne | GitHub Actions |

L'appli interroge TCGdex directement. Le serveur ne s'occupe que des thèmes et du scan. Les photos ne sont pas conservées.

## Structure du dépôt

```
app/                 l'appli
api/                 le serveur (fonctions Lambda)
infra/               AWS décrit en code (Terraform)
.github/workflows/   tests et mise en ligne automatiques
docs/decisions/      chaque choix technique et son pourquoi
```

## Étapes

1. L'appli seule, avec les données sur le téléphone.
2. L'infrastructure AWS, la connexion et la synchronisation.
3. Le scan.

Les règles détaillées, les écrans et les raisons de chaque choix sont dans [CLAUDE.md](CLAUDE.md).

## Mentions

Projet non officiel, sans lien avec Nintendo, Creatures, GAME FREAK ou The Pokémon Company. Les cartes et leurs images appartiennent à leurs ayants droit.
