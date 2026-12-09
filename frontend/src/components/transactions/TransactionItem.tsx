import { ArrowDownCircle, ArrowUpCircle, Pencil, Receipt, Trash2 } from 'lucide-react'

import { CategoryPill } from '@/components/categories/CategoryPill'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { Transaction } from '@/graphql/types'
import { withAlpha } from '@/lib/color'
import { centsToCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

interface TransactionItemProps {
  transaction: Transaction
  onEdit?: (transaction: Transaction) => void
  onDelete?: (transaction: Transaction) => void
}

export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const isIncome = transaction.type === 'INCOME'

  // o icone herda a cor da categoria; sem categoria, usa o tom do tipo
  const accent = transaction.category?.color ?? (isIncome ? '#16a34a' : '#8e8e99')

  return (
    <li className="flex items-center gap-3 border-b border-border px-1 py-3.5 last:border-b-0">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: withAlpha(accent, 0.14), color: accent }}
      >
        <Receipt className="size-4" />
      </span>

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

      <div className="flex shrink-0 items-center gap-2">
        <p
          className={cn(
            'text-sm font-semibold tabular-nums',
            isIncome ? 'text-income' : 'text-foreground',
          )}
        >
          {isIncome ? '+' : '-'} {centsToCurrency(transaction.amount)}
        </p>

        {isIncome ? (
          <ArrowUpCircle className="size-4 text-income" aria-hidden />
        ) : (
          <ArrowDownCircle className="size-4 text-expense" aria-hidden />
        )}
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
                variant="ghost"
                size="icon"
                type="button"
                aria-label={`Excluir ${transaction.title}`}
                className="hover:text-danger"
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
