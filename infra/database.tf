# Les thèmes et la place des cartes. Format des lignes : docs/decisions/0006-table-dynamodb.md
resource "aws_dynamodb_table" "pokebinder" {
  name         = "pokebinder"
  billing_mode = "PAY_PER_REQUEST" # Paiement à l'usage.
  hash_key     = "pk"
  range_key    = "sk"

  # Seules les clés se déclarent ici. Les autres champs sont libres.
  attribute {
    name = "pk"
    type = "S"
  }

  attribute {
    name = "sk"
    type = "S"
  }

  # AWS refuse de supprimer la table tant que cette protection est active.
  deletion_protection_enabled = true
}
