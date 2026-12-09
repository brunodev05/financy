import { Link } from 'react-router-dom'

import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui/button'

export function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo />

      <div className="space-y-2">
        <p className="text-5xl font-bold text-brand">404</p>
        <h1 className="text-xl font-semibold text-foreground">Pagina nao encontrada</h1>
        <p className="max-w-sm text-sm text-muted">
          O endereco que voce tentou acessar nao existe ou foi movido.
        </p>
      </div>

      <Button asChild>
        <Link to="/">Voltar para o inicio</Link>
      </Button>
    </div>
  )
}
