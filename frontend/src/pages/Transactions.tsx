import { useMutation, useQuery } from '@apollo/client/react'
import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import { TransactionFormDialog } from '@/components/transactions/TransactionFormDialog'
import { TransactionItem } from '@/components/transactions/TransactionItem'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/field'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  DELETE_TRANSACTION,
  GET_CATEGORIES,
  GET_SUMMARY,
  GET_TRANSACTIONS,
  type DeleteTransactionData,
  type DeleteTransactionVars,
  type GetCategoriesData,
  type GetTransactionsData,
} from '@/graphql/operations'
import type { Category, Transaction, TransactionType } from '@/graphql/types'
import { centsToCurrency } from '@/lib/format'
import { getErrorMessage } from '@/lib/graphql-error'

const ALL = 'all'

/** Referencia estavel para nao invalidar os memos enquanto a query carrega. */
const NO_TRANSACTIONS: Transaction[] = []
const NO_CATEGORIES: Category[] = []

export function Transactions() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TransactionType | typeof ALL>(ALL)
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL)

  const { data, loading, error } = useQuery<GetTransactionsData>(GET_TRANSACTIONS)
  const categoriesQuery = useQuery<GetCategoriesData>(GET_CATEGORIES)

  const [deleteTransaction, { error: deleteError }] = useMutation<
    DeleteTransactionData,
    DeleteTransactionVars
  >(DELETE_TRANSACTION, {
    refetchQueries: [{ query: GET_TRANSACTIONS }, { query: GET_SUMMARY }, { query: GET_CATEGORIES }],
  })

  const transactions = data?.transactions ?? NO_TRANSACTIONS
  const categories = categoriesQuery.data?.categories ?? NO_CATEGORIES

  /* A busca e os filtros rodam no cliente: a lista ja esta em memoria e assim o
     resultado aparece enquanto o usuario digita, sem ida e volta ao servidor. */
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()

    return transactions.filter((transaction) => {
      if (typeFilter !== ALL && transaction.type !== typeFilter) return false
      if (categoryFilter !== ALL && (transaction.category?.id ?? '') !== categoryFilter) return false
      if (term && !transaction.title.toLowerCase().includes(term)) return false

      return true
    })
  }, [categoryFilter, search, transactions, typeFilter])

  const total = useMemo(
    () =>
      filtered.reduce(
        (accumulator, transaction) =>
          accumulator + (transaction.type === 'INCOME' ? transaction.amount : -transaction.amount),
        0,
      ),
    [filtered],
  )

  function openCreateForm() {
    setEditing(null)
    setIsFormOpen(true)
  }

  function openEditForm(transaction: Transaction) {
    setEditing(transaction)
    setIsFormOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Transacoes</h1>
          <p className="text-sm text-muted">Todas as suas receitas e despesas.</p>
        </div>

        <Button type="button" onClick={openCreateForm}>
          <Plus />
          Nova transacao
        </Button>
      </div>

      {error ? <ErrorState message={getErrorMessage(error)} /> : null}
      {deleteError ? <ErrorState message={getErrorMessage(deleteError)} /> : null}

      <section className="rounded-card border border-border bg-surface p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="search">Buscar</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <Input
                id="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar pela descricao"
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="type-filter">Tipo</Label>
            <Select
              value={typeFilter}
              onValueChange={(value) => setTypeFilter(value as TransactionType | typeof ALL)}
            >
              <SelectTrigger id="type-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todos</SelectItem>
                <SelectItem value="INCOME">Receitas</SelectItem>
                <SelectItem value="EXPENSE">Despesas</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="category-filter">Categoria</Label>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger id="category-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todas</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-5 border-t border-border pt-2">
          {loading ? (
            <LoadingState />
          ) : transactions.length === 0 ? (
            <EmptyState
              title="Nenhuma transacao cadastrada"
              description="Comece registrando a sua primeira receita ou despesa."
              action={
                <Button type="button" size="sm" onClick={openCreateForm}>
                  <Plus />
                  Nova transacao
                </Button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="Nada encontrado"
              description="Nenhuma transacao corresponde aos filtros selecionados."
            />
          ) : (
            <>
              <ul>
                {filtered.map((transaction) => (
                  <TransactionItem
                    key={transaction.id}
                    transaction={transaction}
                    onEdit={openEditForm}
                    onDelete={(item) => {
                      void deleteTransaction({ variables: { id: item.id } })
                    }}
                  />
                ))}
              </ul>

              <div className="flex items-center justify-between gap-3 pt-4 text-sm">
                <span className="text-muted">
                  {filtered.length} {filtered.length === 1 ? 'transacao' : 'transacoes'}
                </span>
                <span className="font-medium text-foreground">
                  Total: <span className="tabular-nums">{centsToCurrency(total)}</span>
                </span>
              </div>
            </>
          )}
        </div>
      </section>

      <TransactionFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        categories={categories}
        transaction={editing}
      />
    </div>
  )
}
