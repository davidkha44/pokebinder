import type { Card } from '../types/cardTypes.ts'

// « Évoli » devient « evoli » : on sépare les accents des lettres, puis on les retire.
const simplify = (text: string) =>
  text.normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase().trim()

export const filterByName = (cards: Card[], name = '') => {
  const search = simplify(name)
  return cards.filter((card) => simplify(card.name).includes(search))
}
