import { useMutation } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Field, Input, Label } from '@/components/ui/field'
import { ErrorState } from '@/components/ui/feedback'
import {
  CREATE_CATEGORY,
  GET_CATEGORIES,
  GET_TRANSACTIONS,
  UPDATE_CATEGORY,
  type CreateCategoryData,
  type CreateCategoryVars,
  type UpdateCategoryData,
  type UpdateCategoryVars,
} from '@/graphql/operations'
import type { Category } from '@/graphql/types'
import { getErrorMessage } from '@/lib/graphql-error'
import { cn } from '@/lib/utils'

/** Paleta sugerida; o usuario tambem pode escolher qualquer cor no seletor. */
const PRESET_COLORS = [
  '#8B5CF6',
  '#22C55E',
  '#F97316',
  '#3B82F6',
  '#EC4899',
  '#EAB308',
  '#14B8A6',
  '#F43F5E',
]

const DEFAULT_COLOR = '#8B5CF6'

const categorySchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da categoria.').max(40, 'O nome e muito longo.'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Escolha uma cor valida.'),
})

type CategoryForm = z.infer<typeof categorySchema>

interface CategoryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: Category | null
}

export function CategoryFormDialog({ open, onOpenChange, category }: CategoryFormDialogProps) {
  const isEditing = Boolean(category)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={isEditing ? 'Editar categoria' : 'Nova categoria'}
        description={
          isEditing
            ? 'Atualize o nome ou a cor desta categoria.'
            : 'Use categorias para agrupar suas transacoes.'
        }
      >
        {/* O Radix desmonta o conteudo ao fechar, entao o form sempre monta zerado. */}
        <CategoryFields category={category} onSaved={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function CategoryFields({
  category,
  onSaved,
}: {
  category?: Category | null
  onSaved: () => void
}) {
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      color: category?.color ?? DEFAULT_COLOR,
    },
  })

  const refetchQueries = [{ query: GET_CATEGORIES }, { query: GET_TRANSACTIONS }]

  const [createCategory] = useMutation<CreateCategoryData, CreateCategoryVars>(CREATE_CATEGORY, {
    refetchQueries,
  })
  const [updateCategory] = useMutation<UpdateCategoryData, UpdateCategoryVars>(UPDATE_CATEGORY, {
    refetchQueries,
  })

  async function onSubmit(data: CategoryForm) {
    setFormError(null)

    try {
      if (category) {
        await updateCategory({ variables: { id: category.id, input: data } })
      } else {
        await createCategory({ variables: { input: data } })
      }

      onSaved()
    } catch (error) {
      setFormError(getErrorMessage(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {formError ? <ErrorState message={formError} /> : null}

      <Field label="Nome" htmlFor="name" error={errors.name?.message}>
        <Input
          id="name"
          placeholder="Ex.: Alimentacao"
          aria-invalid={Boolean(errors.name)}
          {...register('name')}
        />
      </Field>

      <Controller
        control={control}
        name="color"
        render={({ field }) => (
          <div className="flex flex-col gap-2">
            <Label>Cor</Label>
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Selecionar a cor ${color}`}
                  aria-pressed={field.value.toUpperCase() === color}
                  onClick={() => field.onChange(color)}
                  className={cn(
                    'size-8 rounded-full border-2 transition-transform hover:scale-110',
                    field.value.toUpperCase() === color ? 'border-foreground' : 'border-transparent',
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}

              <label className="ml-1 flex cursor-pointer items-center gap-2 text-xs text-muted">
                <input
                  type="color"
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value.toUpperCase())}
                  className="size-8 cursor-pointer rounded-full border border-border bg-transparent p-0"
                />
                Outra
              </label>
            </div>
            {errors.color ? (
              <p className="text-xs text-danger" role="alert">
                {errors.color.message}
              </p>
            ) : null}
          </div>
        )}
      />

      <div className="mt-2 flex justify-end gap-2">
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            Cancelar
          </Button>
        </DialogClose>
        <Button type="submit" isLoading={isSubmitting}>
          {category ? 'Salvar alteracoes' : 'Criar categoria'}
        </Button>
      </div>
    </form>
  )
}
