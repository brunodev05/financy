import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="size-6 shrink-0 text-brand"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      >
        <circle cx="8.5" cy="8.5" r="4.5" />
        <circle cx="15.5" cy="15.5" r="4.5" />
      </svg>
      <span className="text-sm font-bold uppercase tracking-[0.12em] text-foreground">
        Financy
      </span>
    </div>
  )
}
