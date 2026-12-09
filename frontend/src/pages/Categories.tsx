import { useMutation, useQuery } from '@apollo/client/react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { CategoryFormDialog } from '@/components/categories/CategoryFormDialog'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback'
import {
  DELETE_CATEGORY,
  GET_CATEGORIES,
  GET_TRANSACTIONS,
  type DeleteCategoryData,
  type DeleteCategoryVars,
  type GetCategoriesData,
} from '@/graphql/operations'
import type { Category } from '@/graphql/types'
import { getErrorMessage } from '@/lib/graphql-error'

export function Categories() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)

  const { data, loading, error } = useQuery<GetCategoriesData>(GET_CATEGORIES)

  const [deleteCategory, { error: deleteError }] = useMutation<
    DeleteCategoryData,
    DeleteCategoryVars
  >(DELETE_CATEGORY, {
    refetchQueries: [{ query: GET_CATEGORIES }, { query: GET_TRANSACTIONS }],
  })

  const categories = data?.categories ?? []

  function openCreateForm() {
    setEditing(null)
    setIsFormOpen(true)
  }

  function openEditForm(category: Category) {
    setEditing(category)
    setIsFormOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Categorias</h1>
          <p className="text-sm text-muted">Organize suas transacoes por categoria.</p>
        </div>

        <Button type="button" onClick={openCreateForm}>
          <Plus />
          Nova categoria
        </Button>
      </div>

      {error ? <ErrorState message={getErrorMessage(error)} /> : null}
      {deleteError ? <ErrorState message={getErrorMessage(deleteError)} /> : null}

      {loading ? (
        <LoadingState />
      ) : categories.length === 0 ? (
        <EmptyState
          title="Nenhuma categoria ainda"
          description="Crie categorias como Alimentacao, Moradia ou Transporte para agrupar suas transacoes."
          action={
            <Button type="button" size="sm" onClick={openCreateForm}>
              <Plus />
              Nova categoria
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex items-center gap-3 rounded-card border border-border bg-surface p-4"
            >
              <span
                aria-hidden
                className="size-10 shrink-0 rounded-full"
                style={{ backgroundColor: category.color }}
              />

              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">{category.name}</p>
                <p className="text-xs text-muted">
                  {category.transactionsCount}{' '}
                  {category.transactionsCount === 1 ? 'transacao' : 'transacoes'}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  aria-label={`Editar ${category.name}`}
                  onClick={() => openEditForm(category)}
                >
                  <Pencil />
                </Button>

                <ConfirmDialog
                  title="Excluir categoria"
                  description={
                    category.transactionsCount > 0
                      ? `"${category.name}" sera removida. As ${category.transactionsCount} transacoes ligadas a ela continuam existindo, mas ficam sem categoria.`
                      : `A categoria "${category.name}" sera removida permanentemente.`
                  }
                  onConfirm={() => {
                    void deleteCategory({ variables: { id: category.id } })
                  }}
                  trigger={
                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      aria-label={`Excluir ${category.name}`}
                      className="hover:text-danger"
                    >
                      <Trash2 />
                    </Button>
                  }
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <CategoryFormDialog open={isFormOpen} onOpenChange={setIsFormOpen} category={editing} />
    </div>
  )
}
