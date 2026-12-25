import type { Rarity } from '../constants/rarityConstants.ts'

export type Card = {
  id: string
  // Numéro imprimé sur la carte. C'est un texte : « 097 » garde son zéro.
  number: string
  name: string
  // Absent quand TCGdex n'a pas d'image française.
  image?: {
    small: string
    large: string
  }
}

export type Illustrator = {
  name: string
  // Toutes les façons dont TCGdex écrit ce nom, par exemple « Miki Tanaka » et « MikiTanaka ».
  spellings: string[]
}

// Ce que TCGdex filtre lui-même.
export type CardListFilters = {
  // Sans choix, la recherche porte sur les 15 raretés.
  rarities?: Rarity[]
  illustrator?: Illustrator
}

export type CardFilters = CardListFilters & {
  // Filtré dans l'appli, sans tenir compte des accents ni des majuscules.
  name?: string
}
