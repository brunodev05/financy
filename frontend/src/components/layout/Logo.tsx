import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-base font-bold text-white">
        F
      </span>
      <span className="text-lg font-semibold tracking-tight text-foreground">Financy</span>
    </div>
  )
}
