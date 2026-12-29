terraform {
  required_version = "1.15.8"

  # L'état est dans le bucket géré par le dépôt aws-account.
  backend "s3" {
    bucket       = "dk-perso-terraform-state"
    key          = "pokebinder/terraform.tfstate"
    region       = "eu-west-3"
    use_lockfile = true # Empêche deux apply en même temps.
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "6.75.0"
    }
  }
}
