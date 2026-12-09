import { useQuery } from '@apollo/client/react'
import { ArrowDownCircle, ArrowUpCircle, ChevronRight, Plus, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { CategoryPill } from '@/components/categories/CategoryPill'
import { TransactionFormDialog } from '@/components/transactions/TransactionFormDialog'
import { TransactionItem } from '@/components/transactions/TransactionItem'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/feedback'
import {
  GET_CATEGORIES,
  GET_SUMMARY,
  GET_TRANSACTIONS,
  type GetCategoriesData,
  type GetSummaryData,
  type GetSummaryVars,
  type GetTransactionsData,
} from '@/graphql/operations'
import { centsToCurrency, getCurrentMonthRange } from '@/lib/format'
import { getErrorMessage } from '@/lib/graphql-error'
import { cn } from '@/lib/utils'

const RECENT_LIMIT = 5

export function Dashboard() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [month] = useState(getCurrentMonthRange)

  // o saldo e acumulado; receitas e despesas sao do mes corrente
  const totalQuery = useQuery<GetSummaryData>(GET_SUMMARY)
  const monthQuery = useQuery<GetSummaryData, GetSummaryVars>(GET_SUMMARY, {
    variables: { filters: month },
  })
  const transactionsQuery = useQuery<GetTransactionsData>(GET_TRANSACTIONS)
  const categoriesQuery = useQuery<GetCategoriesData>(GET_CATEGORIES)

  const transactions = transactionsQuery.data?.transactions ?? []
  const categories = categoriesQuery.data?.categories ?? []
  const error = totalQuery.error ?? monthQuery.error ?? transactionsQuery.error
  const isLoadingCards = totalQuery.loading || monthQuery.loading

  const cards = [
    {
      label: 'Saldo total',
      value: totalQuery.data?.summary.balance ?? 0,
      icon: Wallet,
      tone: (totalQuery.data?.summary.balance ?? 0) < 0 ? 'text-expense' : 'text-foreground',
      iconTone: 'bg-brand-soft text-brand',
    },
    {
      label: 'Receitas do mes',
      value: monthQuery.data?.summary.income ?? 0,
      icon: ArrowUpCircle,
      tone: 'text-foreground',
      iconTone: 'bg-income-soft text-income',
    },
    {
      label: 'Despesas do mes',
      value: monthQuery.data?.summary.expense ?? 0,
      icon: ArrowDownCircle,
      tone: 'text-foreground',
      iconTone: 'bg-expense-soft text-expense',
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      {error ? <ErrorState message={getErrorMessage(error)} /> : null}

      <section aria-label="Resumo" className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, tone, iconTone }) => (
          <div key={label} className="rounded-card border border-border bg-surface p-5">
            <div className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn('flex size-6 items-center justify-center rounded-md', iconTone)}
              >
                <Icon className="size-3.5" />
              </span>
              <p className="card-label">{label}</p>
            </div>

            {isLoadingCards ? (
              <Skeleton className="mt-3 h-8 w-36" />
            ) : (
              <p className={cn('mt-3 text-2xl font-bold tabular-nums', tone)}>
                {centsToCurrency(value)}
              </p>
            )}
          </div>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section
          aria-label="Transacoes recentes"
          className="flex flex-col rounded-card border border-border bg-surface lg:col-span-2"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <h2 className="card-label">Transacoes recentes</h2>
            <Link
              to="/transacoes"
              className="inline-flex items-center gap-0.5 text-xs font-medium text-brand hover:underline"
            >
              Ver todas
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          <div className="flex-1 px-5">
            {transactionsQuery.loading ? (
              <div className="flex flex-col gap-3 py-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="py-4">
                <EmptyState
                  title="Nenhuma transacao ainda"
                  description="Cadastre a sua primeira receita ou despesa para ver o resumo por aqui."
                />
              </div>
            ) : (
              <ul>
                {transactions.slice(0, RECENT_LIMIT).map((transaction) => (
                  <TransactionItem key={transaction.id} transaction={transaction} />
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="flex items-center justify-center gap-1.5 border-t border-border py-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface-hover hover:text-brand"
          >
            <Plus className="size-4" />
            Nova transacao
          </button>
        </section>

        <section
          aria-label="Categorias"
          className="rounded-card border border-border bg-surface lg:col-span-1"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <h2 className="card-label">Categorias</h2>
            <Link
              to="/categorias"
              className="inline-flex items-center gap-0.5 text-xs font-medium text-brand hover:underline"
            >
              Ver todas
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          <div className="px-5 py-4">
            {categoriesQuery.loading ? (
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-7 w-24 rounded-full" />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <p className="text-sm text-muted">
                Voce ainda nao criou categorias.{' '}
                <Link to="/categorias" className="font-medium text-brand hover:underline">
                  Criar agora
                </Link>
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <CategoryPill name={category.name} color={category.color} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <TransactionFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        categories={categories}
      />
    </div>
  )
}
