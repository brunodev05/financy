import { CircleArrowDown, CircleArrowUp, Pencil, ReceiptText, Trash2 } from 'lucide-react'

import { CategoryPill } from '@/components/categories/CategoryPill'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { Transaction } from '@/graphql/types'
import { withAlpha } from '@/lib/color'
import { centsToCurrency, formatDate } from '@/lib/format'
import { findTagColor } from '@/lib/palette'
import { cn } from '@/lib/utils'

interface TransactionItemProps {
  transaction: Transaction
  onEdit?: (transaction: Transaction) => void
  onDelete?: (transaction: Transaction) => void
}

export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const isIncome = transaction.type === 'INCOME'
  const TypeIcon = isIncome ? CircleArrowUp : CircleArrowDown

  // o icone herda o tom da categoria; sem categoria, usa o cinza neutro da paleta
  const categoryColor = transaction.category?.color
  const tag = categoryColor ? findTagColor(categoryColor) : undefined

  const iconStyle = tag
    ? { backgroundColor: tag.light, color: tag.dark }
    : categoryColor
      ? { backgroundColor: withAlpha(categoryColor, 0.14), color: categoryColor }
      : { backgroundColor: '#E5E7EB', color: '#374151' }

  return (
    <li className="flex items-center gap-3 border-b border-border px-1 py-3.5 last:border-b-0">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-lg"
        style={iconStyle}
      >
        <ReceiptText className="size-4" />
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
