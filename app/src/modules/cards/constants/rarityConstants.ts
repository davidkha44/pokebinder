// Les seules raretés proposées par l'appli, avec les noms exacts de TCGdex.
export const Rarity = {
  // Illustrées et spéciales
  IllustrationRare: 'Illustration rare',
  IllustrationSpecialeRare: 'Illustration spéciale rare',
  UltraRare: 'Ultra Rare',
  DresseurFullArt: 'Dresseur Full Art',
  HyperRare: 'Hyper rare',
  MegaHyperRare: 'Méga Hyper Rare',
  MagnifiqueRare: 'Magnifique rare',
  RareNoirBlanc: 'Rare Noir Blanc',
  MegaAttackRare: 'Mega Attack Rare',
  PikachuRare: 'Pikachu Rare',
  FuturisticRare: 'Futuristic Rare',
  RgbRare: 'RGB Rare',
  // TCG Pocket
  UneEtoile: 'Une Étoile',
  DeuxEtoiles: 'Deux Étoiles',
  TroisEtoiles: 'Trois Étoiles',
} as const

export type Rarity = (typeof Rarity)[keyof typeof Rarity]

export const RARITIES = Object.values(Rarity)
