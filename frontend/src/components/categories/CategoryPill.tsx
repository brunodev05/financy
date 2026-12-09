import { withAlpha } from '@/lib/color'
import { cn } from '@/lib/utils'

interface CategoryPillProps {
  name: string
  color: string
  className?: string
}

/** Badge pastel que identifica a categoria, no tom escolhido por ela. */
export function CategoryPill({ name, color, className }: CategoryPillProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium',
        className,
      )}
      style={{ backgroundColor: withAlpha(color, 0.14), color }}
    >
      {name}
    </span>
  )
}
