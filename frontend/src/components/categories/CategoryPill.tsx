import { withAlpha } from '@/lib/color'
import { findTagColor } from '@/lib/palette'
import { cn } from '@/lib/utils'

interface CategoryPillProps {
  name: string
  color: string
  className?: string
}

/** Badge da categoria, no padrao Tag do Style Guide: fundo claro, texto escuro. */
export function CategoryPill({ name, color, className }: CategoryPillProps) {
  const tag = findTagColor(color)

  // cor fora da paleta (escolhida no seletor livre) vira uma versao translucida
  const style = tag
    ? { backgroundColor: tag.light, color: tag.dark }
    : { backgroundColor: withAlpha(color, 0.14), color }

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium',
        className,
      )}
      style={style}
    >
      {name}
    </span>
  )
}
