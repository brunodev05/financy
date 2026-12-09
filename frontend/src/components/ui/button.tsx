import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

/* Variantes e tamanhos seguem os componentes Label Button e Icon Button do Style Guide. */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-brand text-white hover:bg-brand-dark',
        secondary:
          'border border-border-strong bg-surface text-foreground hover:bg-background',
        ghost: 'text-gray-600 hover:bg-background hover:text-foreground',
        danger: 'bg-danger text-white hover:bg-red-dark',
        'ghost-danger': 'text-danger hover:bg-red-light',
      },
      size: {
        md: 'h-10 px-4 text-sm',
        sm: 'h-8 px-3 text-sm',
        icon: 'size-9',
        'icon-sm': 'size-8',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

interface ButtonProps extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
  isLoading?: boolean
}

export function Button({
  className,
  variant,
  size,
  asChild,
  isLoading,
  disabled,
  children,
  ...props
}: ButtonProps) {
  // `asChild` renderiza o filho (um <Link>, por exemplo) com o visual do botao,
  // e nesse caso `disabled` nao e um atributo valido.
  const Component = asChild ? Slot : 'button'

  return (
    <Component
      className={cn(buttonVariants({ variant, size }), className)}
      {...(asChild ? {} : { disabled: disabled ?? isLoading })}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="animate-spin" aria-hidden />
          {children}
        </>
      ) : (
        children
      )}
    </Component>
  )
}
