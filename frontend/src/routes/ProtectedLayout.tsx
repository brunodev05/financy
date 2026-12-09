import { Navigate, useLocation } from 'react-router-dom'

import { AppLayout } from '@/components/layout/AppLayout'
import { Spinner } from '@/components/ui/feedback'
import { useAuth } from '@/hooks/use-auth'
import { SignIn } from '@/pages/SignIn'

/**
 * Protege as rotas internas. Como o desafio pede que a raiz mostre o login
 * quando o usuario esta deslogado, "/" cai na tela de login em vez de
 * redirecionar; as demais rotas voltam para a raiz.
 */
export function ProtectedLayout() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner className="size-8" />
        <span className="sr-only">Carregando sua sessao</span>
      </div>
    )
  }

  if (!isAuthenticated) {
    return location.pathname === '/' ? <SignIn /> : <Navigate to="/" replace />
  }

  return <AppLayout />
}
