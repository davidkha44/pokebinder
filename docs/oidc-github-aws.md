# Comment GitHub prouve son identité à AWS (OIDC)

GitHub Actions doit pouvoir déployer sur AWS. Plutôt que de copier des clés AWS permanentes dans GitHub, on utilise OIDC (OpenID Connect) : GitHub présente une carte d'identité temporaire à chaque exécution.

C'est comme un passeport : AWS ne connaît pas le porteur, mais il fait confiance à l'autorité qui l'a émis et sait vérifier qu'il n'est pas faux.

## Les étapes

1. Un workflow GitHub Actions démarre sur pokebinder.
2. GitHub fabrique un jeton et le signe.
3. Le workflow envoie ce jeton à AWS et demande le rôle `pokebinder-deploy`.
4. AWS vérifie la signature, puis le contenu.
5. AWS renvoie des clés temporaires, valables 1 heure par défaut.

Le workflow doit avoir la permission `id-token: write` pour obtenir le jeton.

## Le jeton

C'est un petit texte qui dit d'où vient la demande. En simplifié :

```json
{
  "iss": "https://token.actions.githubusercontent.com",
  "aud": "sts.amazonaws.com",
  "sub": "repo:davidkha44@<numéro du compte>/pokebinder@<numéro du dépôt>:ref:refs/heads/master",
  "exp": "<heure d'expiration>"
}
```

## La signature : le jeton est-il vrai ?

GitHub signe avec une clé privée qu'il est seul à posséder, et publie la clé publique qui permet de vérifier. AWS récupère cette clé publique à l'adresse du fournisseur d'identité. Si quelqu'un modifie une seule lettre du jeton, la signature ne correspond plus.

## Le contenu : a-t-il le droit ?

| Champ | Question posée par AWS | Où la règle est écrite |
|---|---|---|
| `iss` | Qui a émis le jeton ? | Fournisseur d'identité |
| `aud` | Est-il destiné à AWS ? | Fournisseur d'identité et rôle |
| `sub` | Quel dépôt, quelle branche ? | Rôle |
| `exp` | Est-il encore valable ? | Le jeton lui-même |

N'importe quel dépôt GitHub peut obtenir un vrai jeton signé. **C'est donc `sub` qui protège le compte** : un autre dépôt a un autre `sub`, et AWS refuse.

## Le piège du format de `sub`

Les dépôts créés après le 15 juillet 2026 ont un `sub` qui contient les numéros du compte et du dépôt :

- avant : `repo:davidkha44/pokebinder:ref:refs/heads/master`
- maintenant : `repo:davidkha44@<numéro>/pokebinder@<numéro>:ref:refs/heads/master`

Beaucoup de tutoriels montrent encore l'ancien format, qui serait refusé ici. Les numéros évitent qu'une personne reprenne un jour un nom de compte abandonné et se fasse passer pour son ancien propriétaire.

Si le workflow utilise un « environment » GitHub, la fin de `sub` change aussi : `:environment:<nom>` remplace `:ref:refs/heads/master`.

## Les limites

- Toute personne qui peut modifier la branche `master` peut utiliser le rôle. Le compte GitHub doit donc avoir la double authentification.
- Le rôle ne doit avoir que les droits dont pokebinder a besoin.

## Où c'est écrit

Le fournisseur d'identité et le rôle sont décrits dans le dépôt `aws-account`, fichier `github.tf` (voir la [décision 0005](decisions/0005-depot-aws-account.md)). Un compte AWS n'accepte qu'un seul fournisseur GitHub, partagé par tous les projets.

Source : [documentation OIDC de GitHub](https://docs.github.com/en/actions/reference/security/oidc).
