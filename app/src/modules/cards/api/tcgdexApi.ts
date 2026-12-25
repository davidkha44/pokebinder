// Seul fichier de l'appli qui appelle TCGdex. Le format de ses réponses est dans tcgdexTypes.ts.
import { RARITIES } from '../constants/rarityConstants.ts'
import type { Card, CardListFilters, Illustrator } from '../types/cardTypes.ts'
import type { TcgdexCard } from './tcgdexTypes.ts'

const BASE_URL = 'https://api.tcgdex.net/v2/fr'

const get = async <T>(path: string, signal?: AbortSignal): Promise<T> => {
  const response = await fetch(`${BASE_URL}${path}`, { signal })
  if (!response.ok) {
    throw new Error(`TCGdex a répondu ${response.status}`)
  }
  return response.json() as Promise<T>
}

// « eq: » demande le nom exact, « | » veut dire « ou ».
const oneOf = (values: readonly string[]) => `eq:${values.join('|')}`

const toCard = ({ id, localId, name, image }: TcgdexCard): Card => ({
  id,
  number: localId,
  name,
  image: image
    ? { small: `${image}/low.webp`, large: `${image}/high.webp` }
    : undefined,
})

export const listCards = async (
  { rarities, illustrator }: CardListFilters,
  signal?: AbortSignal,
): Promise<Card[]> => {
  const params = new URLSearchParams({
    rarity: oneOf(rarities?.length ? rarities : RARITIES),
  })
  if (illustrator) {
    params.set('illustrator', oneOf(illustrator.spellings))
  }

  const cards = await get<TcgdexCard[]>(`/cards?${params}`, signal)
  return cards.map(toCard)
}

export const listIllustrators = async (
  signal?: AbortSignal,
): Promise<Illustrator[]> => {
  const names = await get<string[]>('/illustrators', signal)

  // Regroupe les noms qui ne diffèrent que par les espaces ou les majuscules.
  const groups = new Map<string, Illustrator>()
  for (const name of names) {
    const key = name.toLowerCase().replaceAll(/\s/g, '')
    const group = groups.get(key)
    if (group) {
      group.spellings.push(name)
    } else {
      groups.set(key, { name, spellings: [name] })
    }
  }
  return [...groups.values()]
}
