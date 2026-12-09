import { useQuery } from '@apollo/client/react'
import { ArrowDownLeft, ArrowUpRight, Plus, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { TransactionFormDialog } from '@/components/transactions/TransactionFormDialog'
import { TransactionItem } from '@/components/transactions/TransactionItem'
import { Button } from '@/components/ui/button'
import { Card, EmptyState, ErrorState, Skeleton } from '@/components/ui/feedback'
import {
  GET_CATEGORIES,
  GET_SUMMARY,
  GET_TRANSACTIONS,
  type GetCategoriesData,
  type GetSummaryData,
  type GetTransactionsData,
} from '@/graphql/operations'
import { useAuth } from '@/hooks/use-auth'
import { centsToCurrency } from '@/lib/format'
import { getErrorMessage } from '@/lib/graphql-error'
import { cn } from '@/lib/utils'

const RECENT_LIMIT = 6

export function Dashboard() {
  const { user } = useAuth()
  const [isFormOpen, setIsFormOpen] = useState(false)

  const summaryQuery = useQuery<GetSummaryData>(GET_SUMMARY)
  const transactionsQuery = useQuery<GetTransactionsData>(GET_TRANSACTIONS)
  const categoriesQuery = useQuery<GetCategoriesData>(GET_CATEGORIES)

  const summary = summaryQuery.data?.summary
  const transactions = transactionsQuery.data?.transactions ?? []
  const categories = categoriesQuery.data?.categories ?? []
  const error = summaryQuery.error ?? transactionsQuery.error
  const isLoading = summaryQuery.loading || transactionsQuery.loading

  const cards = [
    {
      label: 'Receitas',
      value: summary?.income ?? 0,
      icon: ArrowUpRight,
      tone: 'text-income',
      background: 'bg-income-soft',
    },
    {
      label: 'Despesas',
      value: summary?.expense ?? 0,
      icon: ArrowDownLeft,
      tone: 'text-expense',
      background: 'bg-expense-soft',
    },
    {
      label: 'Saldo',
      value: summary?.balance ?? 0,
      icon: Wallet,
      tone: (summary?.balance ?? 0) < 0 ? 'text-expense' : 'text-brand',
      background: 'bg-brand-soft',
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Ola, {user?.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-muted">Este e o resumo das suas financas.</p>
        </div>

        <Button type="button" onClick={() => setIsFormOpen(true)}>
          <Plus />
          Nova transacao
        </Button>
      </div>

      {error ? <ErrorState message={getErrorMessage(error)} /> : null}

      <section aria-label="Resumo" className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, tone, background }) => (
          <Card key={label}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted">{label}</p>
              <span
                aria-hidden
                className={cn('flex size-9 items-center justify-center rounded-full', background, tone)}
              >
                <Icon className="size-4" />
              </span>
            </div>

            {isLoading ? (
              <Skeleton className="mt-3 h-8 w-32" />
            ) : (
              <p className={cn('mt-3 text-2xl font-semibold tabular-nums', tone)}>
                {centsToCurrency(value)}
              </p>
            )}
          </Card>
        ))}
      </section>

      <section aria-label="Transacoes recentes" className="rounded-card border border-border bg-surface p-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="font-semibold text-foreground">Transacoes recentes</h2>
          <Link to="/transacoes" className="text-sm font-medium text-brand hover:underline">
            Ver todas
          </Link>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-3 py-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState
            title="Nenhuma transacao ainda"
            description="Cadastre a sua primeira receita ou despesa para ver o resumo por aqui."
            action={
              <Button type="button" size="sm" onClick={() => setIsFormOpen(true)}>
                <Plus />
                Nova transacao
              </Button>
            }
          />
        ) : (
          <ul>
            {transactions.slice(0, RECENT_LIMIT).map((transaction) => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))}
          </ul>
        )}
      </section>

      <TransactionFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        categories={categories}
      />
    </div>
  )
}
