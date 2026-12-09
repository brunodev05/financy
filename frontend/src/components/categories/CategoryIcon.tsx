import { createElement } from 'react'

import { getCategoryIcon } from '@/lib/category-icons'
import { withAlpha } from '@/lib/color'
import { findTagColor } from '@/lib/palette'
import { cn } from '@/lib/utils'

interface CategoryIconProps {
  /** Nome do icone na Lucide; desconhecido cai no padrao. */
  icon: string | null | undefined
  color: string
  className?: string
}

/** Icone da categoria dentro de um quadrado arredondado, no tom dela. */
export function CategoryIcon({ icon, color, className }: CategoryIconProps) {
  const tag = findTagColor(color)

  // cor fora da paleta (seletor livre) usa a versao translucida da propria cor
  const style = tag
    ? { backgroundColor: tag.light, color: tag.dark }
    : { backgroundColor: withAlpha(color, 0.14), color }

  return (
    <span
      aria-hidden
      className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', className)}
      style={style}
    >
      {createElement(getCategoryIcon(icon), { className: 'size-4' })}
    </span>
  )
}
