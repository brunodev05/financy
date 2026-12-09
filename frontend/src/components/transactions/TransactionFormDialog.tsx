import { useMutation } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/field'
import { ErrorState } from '@/components/ui/feedback'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  CREATE_TRANSACTION,
  GET_CATEGORIES,
  GET_SUMMARY,
  GET_TRANSACTIONS,
  UPDATE_TRANSACTION,
  type CreateTransactionData,
  type CreateTransactionVars,
  type UpdateTransactionData,
  type UpdateTransactionVars,
} from '@/graphql/operations'
import type { Category, Transaction } from '@/graphql/types'
import {
  centsToInputValue,
  currencyToCents,
  fromDateInputValue,
  toDateInputValue,
} from '@/lib/format'
import { getErrorMessage } from '@/lib/graphql-error'

const NO_CATEGORY = 'none'

const transactionSchema = z.object({
  title: z.string().trim().min(1, 'Informe a descricao.').max(80, 'A descricao e muito longa.'),
  amount: z
    .string()
    .min(1, 'Informe o valor.')
    .refine((value) => {
      const cents = currencyToCents(value)
      return !Number.isNaN(cents) && cents > 0
    }, 'Informe um valor maior que zero.'),
  type: z.enum(['INCOME', 'EXPENSE']),
  date: z.string().min(1, 'Informe a data.'),
  categoryId: z.string(),
})

type TransactionForm = z.infer<typeof transactionSchema>

interface TransactionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: Category[]
  /** Quando informado, o dialog abre em modo de edicao. */
  transaction?: Transaction | null
}

export function TransactionFormDialog({
  open,
  onOpenChange,
  categories,
  transaction,
}: TransactionFormDialogProps) {
  const isEditing = Boolean(transaction)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={isEditing ? 'Editar transacao' : 'Nova transacao'}
        description={
          isEditing ? 'Atualize os dados desta transacao.' : 'Registre uma receita ou uma despesa.'
        }
      >
        {/*
          O Radix desmonta o conteudo quando o dialog fecha, entao o formulario
          sempre monta com os valores certos e nao precisa de efeito para resetar.
        */}
        <TransactionFields
          categories={categories}
          transaction={transaction}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

interface TransactionFieldsProps {
  categories: Category[]
  transaction?: Transaction | null
  onSaved: () => void
}

function TransactionFields({ categories, transaction, onSaved }: TransactionFieldsProps) {
  const [formError, setFormError] = useState<string | null>(null)

  // `new Date()` so pode rodar na montagem, nunca a cada render
  const [today] = useState(() => toDateInputValue(new Date()))

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransactionForm>({
    resolver: zodResolver(transactionSchema),
    defaultValues: transaction
      ? {
          title: transaction.title,
          amount: centsToInputValue(transaction.amount),
          type: transaction.type,
          date: toDateInputValue(transaction.date),
          categoryId: transaction.category?.id ?? NO_CATEGORY,
        }
      : {
          title: '',
          amount: '',
          type: 'EXPENSE',
          date: today,
          categoryId: NO_CATEGORY,
        },
  })

  const refetchQueries = [
    { query: GET_TRANSACTIONS },
    { query: GET_SUMMARY },
    { query: GET_CATEGORIES },
  ]

  const [createTransaction] = useMutation<CreateTransactionData, CreateTransactionVars>(
    CREATE_TRANSACTION,
    { refetchQueries },
  )
  const [updateTransaction] = useMutation<UpdateTransactionData, UpdateTransactionVars>(
    UPDATE_TRANSACTION,
    { refetchQueries },
  )

  async function onSubmit(data: TransactionForm) {
    setFormError(null)

    const input = {
      title: data.title,
      amount: currencyToCents(data.amount),
      type: data.type,
      date: fromDateInputValue(data.date),
      categoryId: data.categoryId === NO_CATEGORY ? null : data.categoryId,
    }

    try {
      if (transaction) {
        await updateTransaction({ variables: { id: transaction.id, input } })
      } else {
        await createTransaction({ variables: { input } })
      }

      onSaved()
    } catch (error) {
      setFormError(getErrorMessage(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {formError ? <ErrorState message={formError} /> : null}

      <Field label="Descricao" htmlFor="title" error={errors.title?.message}>
        <Input
          id="title"
          placeholder="Ex.: Mercado do mes"
          aria-invalid={Boolean(errors.title)}
          {...register('title')}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Valor (R$)" htmlFor="amount" error={errors.amount?.message}>
          <Input
            id="amount"
            inputMode="decimal"
            placeholder="0,00"
            aria-invalid={Boolean(errors.amount)}
            {...register('amount')}
          />
        </Field>

        <Field label="Data" htmlFor="date" error={errors.date?.message}>
          <Input id="date" type="date" aria-invalid={Boolean(errors.date)} {...register('date')} />
        </Field>
      </div>

      <Field label="Tipo" htmlFor="type" error={errors.type?.message}>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="type" aria-invalid={Boolean(errors.type)}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EXPENSE">Despesa</SelectItem>
                <SelectItem value="INCOME">Receita</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <Field
        label="Categoria"
        htmlFor="categoryId"
        error={errors.categoryId?.message}
        hint={categories.length === 0 ? 'Crie uma categoria para classificar melhor.' : undefined}
      >
        <Controller
          control={control}
          name="categoryId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="categoryId">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_CATEGORY}>Sem categoria</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <div className="mt-2 flex justify-end gap-2">
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            Cancelar
          </Button>
        </DialogClose>
        <Button type="submit" isLoading={isSubmitting}>
          {transaction ? 'Salvar alteracoes' : 'Criar transacao'}
        </Button>
      </div>
    </form>
  )
}
