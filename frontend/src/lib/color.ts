/**
 * Converte a cor da categoria (#RRGGBB) numa versao translucida, usada como
 * fundo dos badges e dos icones. Mantem o tom da categoria sem brigar com o
 * texto por cima.
 */
export function withAlpha(hex: string, alpha: number) {
  const normalized = hex.replace('#', '')

  if (normalized.length !== 6) return hex

  const red = Number.parseInt(normalized.slice(0, 2), 16)
  const green = Number.parseInt(normalized.slice(2, 4), 16)
  const blue = Number.parseInt(normalized.slice(4, 6), 16)

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}
