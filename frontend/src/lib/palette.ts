/**
 * Paleta de tags do Style Guide. A categoria guarda apenas a cor base; daqui
 * saem o fundo claro e o texto escuro que formam o badge.
 */
export interface TagColor {
  label: string
  base: string
  dark: string
  light: string
}

export const TAG_COLORS: TagColor[] = [
  { label: 'Verde', base: '#16A34A', dark: '#15803D', light: '#E0FAE9' },
  { label: 'Azul', base: '#2563EB', dark: '#1D4ED8', light: '#DBEAFE' },
  { label: 'Roxo', base: '#9333EA', dark: '#7E22CE', light: '#F3E8FF' },
  { label: 'Rosa', base: '#DB2777', dark: '#BE185D', light: '#FCE7F3' },
  { label: 'Vermelho', base: '#DC2626', dark: '#B91C1C', light: '#FEE2E2' },
  { label: 'Laranja', base: '#EA580C', dark: '#C2410C', light: '#FFEDD5' },
  { label: 'Amarelo', base: '#CA8A04', dark: '#A16207', light: '#F7F3CA' },
  { label: 'Cinza', base: '#6B7280', dark: '#374151', light: '#E5E7EB' },
]

export const DEFAULT_TAG_COLOR = TAG_COLORS[0] as TagColor

/**
 * Encontra o par claro/escuro de uma cor base. Cores fora da paleta (escolhidas
 * no seletor livre) caem no fallback translucido de `withAlpha`.
 */
export function findTagColor(base: string): TagColor | undefined {
  const normalized = base.toUpperCase()

  return TAG_COLORS.find((color) => color.base.toUpperCase() === normalized)
}
