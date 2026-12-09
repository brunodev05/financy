import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { Transaction } from '@/graphql/types'
import { centsToCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

interface TransactionItemProps {
  transaction: Transaction
  onEdit?: (transaction: Transaction) => void
  onDelete?: (transaction: Transaction) => void
}

export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const isIncome = transaction.type === 'INCOME'
  const Icon = isIncome ? ArrowUpRight : ArrowDownLeft

  return (
    <li className="flex items-center gap-3 border-b border-border px-1 py-3 last:border-b-0">
      <span
        aria-hidden
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-full',
          isIncome ? 'bg-income-soft text-income' : 'bg-expense-soft text-expense',
        )}
      >
        <Icon className="size-4" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground">{transaction.title}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <span>{formatDate(transaction.date)}</span>
          {transaction.category ? (
            <>
              <span aria-hidden>&middot;</span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="size-2 rounded-full"
                  style={{ backgroundColor: transaction.category.color }}
                />
                {transaction.category.name}
              </span>
            </>
          ) : null}
        </div>
      </div>

      <p
        className={cn(
          'shrink-0 text-sm font-semibold tabular-nums',
          isIncome ? 'text-income' : 'text-expense',
        )}
      >
        {isIncome ? '+' : '-'} {centsToCurrency(transaction.amount)}
      </p>

      {onEdit && onDelete ? (
        <div className="flex shrink-0 items-center gap-1">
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
