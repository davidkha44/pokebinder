// Ce que les écrans utilisent pour obtenir des cartes.
import { useQuery } from '@tanstack/react-query'
import { filterByName } from '../utils/cardUtils.ts'
import { listCards, listIllustrators } from './tcgdexApi.ts'
import type { CardFilters } from '../types/cardTypes.ts'

// Les cartes changent rarement : un résultat reste valable (staleTime)
// et gardé en mémoire (gcTime) une journée, tant que l'appli est ouverte.
const ONE_DAY = 24 * 60 * 60 * 1000

// Le nom ne fait pas partie de la clé : taper une lettre filtre la liste
// déjà en mémoire, sans rappeler TCGdex.
export const useCards = ({ name, ...filters }: CardFilters) =>
  useQuery({
    queryKey: ['cards', filters],
    queryFn: ({ signal }) => listCards(filters, signal),
    select: (cards) => filterByName(cards, name),
    staleTime: ONE_DAY,
    gcTime: ONE_DAY,
  })

export const useIllustrators = () =>
  useQuery({
    queryKey: ['illustrators'],
    queryFn: ({ signal }) => listIllustrators(signal),
    staleTime: ONE_DAY,
    gcTime: ONE_DAY,
  })
