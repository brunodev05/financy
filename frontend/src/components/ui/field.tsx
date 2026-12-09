import * as LabelPrimitive from '@radix-ui/react-label'
import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

export function Label({ className, ...props }: ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      className={cn('text-sm font-medium text-foreground', className)}
      {...props}
    />
  )
}

interface InputProps extends ComponentProps<'input'> {
  /** Icone exibido dentro do campo, a esquerda, como no Style Guide. */
  icon?: LucideIcon
}

export function Input({ className, icon: Icon, ...props }: InputProps) {
  const hasError = props['aria-invalid'] === true || props['aria-invalid'] === 'true'

  const input = (
    <input
      className={cn(
        'h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground',
        'placeholder:text-subtle transition-colors',
        'hover:border-gray-400 focus:border-brand focus:outline-none',
        'disabled:cursor-not-allowed disabled:bg-background disabled:text-subtle',
        hasError && 'border-danger hover:border-danger focus:border-danger',
        Icon && 'pl-9',
        className,
      )}
      {...props}
    />
  )

  if (!Icon) return input

  return (
    <div className="relative">
      <Icon
        aria-hidden
        className={cn(
          'pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2',
          hasError ? 'text-danger' : 'text-subtle',
        )}
      />
      {input}
    </div>
  )
}

interface FieldProps {
  label: string
  htmlFor: string
  error?: string
  /** Texto auxiliar exibido abaixo do campo quando nao ha erro. */
  hint?: string
  children: ReactNode
  className?: string
}

/** Agrupa label + controle + mensagem, mantendo a acessibilidade. */
export function Field({ label, htmlFor, error, hint, children, className }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={htmlFor} className={cn(error && 'text-danger')}>
        {label}
      </Label>
      {children}
      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  )
}
