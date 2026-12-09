/**
 * Icones que uma categoria pode usar. Sao os nomes do pacote de icones do
 * layout (Lucide); a lista fica fechada para o front conseguir mapear cada
 * nome para o componente certo sem surpresa.
 */
export const CATEGORY_ICONS = [
  'tag',
  'wallet',
  'piggy-bank',
  'briefcase-business',
  'receipt-text',
  'utensils',
  'shopping-cart',
  'car-front',
  'house',
  'heart-pulse',
  'dumbbell',
  'book-open',
  'gift',
  'ticket',
  'paw-print',
  'tool-case',
  'baggage-claim',
] as const

export type CategoryIcon = (typeof CATEGORY_ICONS)[number]
