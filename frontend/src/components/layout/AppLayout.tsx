import { LogOut } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'

import { useAuth } from '@/hooks/use-auth'
import { getInitials } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/transacoes', label: 'Transacoes', end: false },
  { to: '/categorias', label: 'Categorias', end: false },
]

function navClasses({ isActive }: { isActive: boolean }) {
  return cn(
    'rounded-lg px-3 py-2 text-sm transition-colors',
    isActive ? 'font-semibold text-foreground' : 'text-muted hover:text-foreground',
  )
}

export function AppLayout() {
  const { user, signOut } = useAuth()

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo />

          <nav aria-label="Navegacao principal" className="hidden items-center gap-2 md:flex">
            {NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={navClasses}>
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/perfil"
              className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-surface-hover"
              aria-label="Abrir perfil"
            >
              <span className="hidden text-right sm:block">
                <span className="block text-sm font-medium leading-tight text-foreground">
                  {user?.name}
                </span>
                <span className="block text-xs leading-tight text-muted">{user?.email}</span>
              </span>

              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt=""
                  className="size-9 rounded-full border border-border object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="flex size-9 items-center justify-center rounded-full bg-brand-light text-sm font-semibold text-brand"
                >
                  {getInitials(user?.name ?? '')}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={signOut}
              aria-label="Sair da conta"
              className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-hover hover:text-danger"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>

        {/* em telas pequenas a navegacao vira uma barra rolavel abaixo do topo */}
        <nav
          aria-label="Navegacao principal"
          className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-2 md:hidden scrollbar-thin"
        >
          {NAV_ITEMS.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={navClasses}>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
