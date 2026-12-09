import { CircleArrowDown, CircleArrowUp, Pencil, Trash2 } from 'lucide-react'

import { CategoryIcon } from '@/components/categories/CategoryIcon'
import { CategoryPill } from '@/components/categories/CategoryPill'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { Transaction } from '@/graphql/types'
import { centsToCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Cinza da paleta, usado quando a transacao esta sem categoria. */
const NO_CATEGORY_COLOR = '#6B7280'

interface TransactionItemProps {
  transaction: Transaction
  onEdit?: (transaction: Transaction) => void
  onDelete?: (transaction: Transaction) => void
}

export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const isIncome = transaction.type === 'INCOME'
  const TypeIcon = isIncome ? CircleArrowUp : CircleArrowDown

  return (
    <li className="flex items-center gap-3 border-b border-border px-1 py-3.5 last:border-b-0">
      <CategoryIcon
        icon={transaction.category?.icon}
        color={transaction.category?.color ?? NO_CATEGORY_COLOR}
      />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{transaction.title}</p>
        <p className="mt-0.5 text-xs text-muted">{formatDate(transaction.date)}</p>
      </div>

      {transaction.category ? (
        <CategoryPill
          name={transaction.category.name}
          color={transaction.category.color}
          className="hidden sm:inline-flex"
        />
      ) : null}

      <div className="flex shrink-0 items-center gap-1.5">
        <p
          className={cn(
            'text-sm font-semibold tabular-nums',
            isIncome ? 'text-income' : 'text-foreground',
          )}
        >
          {isIncome ? '+' : '-'} {centsToCurrency(transaction.amount)}
        </p>

        <TypeIcon
          className={cn('size-4', isIncome ? 'text-income' : 'text-expense')}
          aria-label={isIncome ? 'Entrada' : 'Saida'}
        />
      </div>

      {onEdit && onDelete ? (
        <div className="flex shrink-0 items-center gap-1 pl-1">
          <Button
            variant="ghost"
            size="icon"
            type="button"
            aria-label={`Editar ${transaction.title}`}
            onClick={() => onEdit(transaction)}
          >
            <Pencil />
          </Button>

          <ConfirmDialog
            title="Excluir transacao"
            description={`A transacao "${transaction.title}" sera removida permanentemente.`}
            onConfirm={() => onDelete(transaction)}
            trigger={
              <Button
                variant="ghost-danger"
                size="icon"
                type="button"
                aria-label={`Excluir ${transaction.title}`}
              >
                <Trash2 />
              </Button>
            }
          />
        </div>
      ) : null}
    </li>
  )
}
