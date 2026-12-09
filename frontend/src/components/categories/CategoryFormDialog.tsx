import { useMutation, useQuery } from '@apollo/client/react'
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
  GET_CATEGORY_ICONS,
  UPDATE_CATEGORY,
  type CreateCategoryData,
  type CreateCategoryVars,
  type UpdateCategoryData,
  type GetCategoryIconsData,
  type UpdateCategoryVars,
} from '@/graphql/operations'
import type { Category } from '@/graphql/types'
import {
  CATEGORY_ICON_NAMES,
  DEFAULT_CATEGORY_ICON,
  getCategoryIcon,
} from '@/lib/category-icons'
import { getErrorMessage } from '@/lib/graphql-error'
import { DEFAULT_TAG_COLOR, TAG_COLORS } from '@/lib/palette'
import { cn } from '@/lib/utils'

const categorySchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da categoria.').max(40, 'O nome e muito longo.'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Escolha uma cor valida.'),
  icon: z.string().min(1, 'Escolha um icone.'),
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
      color: category?.color ?? DEFAULT_TAG_COLOR.base,
      icon: category?.icon ?? DEFAULT_CATEGORY_ICON,
    },
  })

  /*
   * A API e a fonte da verdade sobre quais icones existem; o registro local so
   * diz como desenhar cada um. Enquanto a query nao responde, usamos o registro
   * inteiro para o seletor nao aparecer vazio.
   */
  const { data: iconsData } = useQuery<GetCategoryIconsData>(GET_CATEGORY_ICONS)

  const iconNames = iconsData
    ? CATEGORY_ICON_NAMES.filter((name) => iconsData.categoryIcons.includes(name))
    : CATEGORY_ICON_NAMES

  const refetchQueries = ['GetCategories', 'GetTransactions']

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
        name="icon"
        render={({ field }) => (
          <div className="flex flex-col gap-2">
            <Label>Icone</Label>
            <div className="grid grid-cols-9 gap-1.5">
              {iconNames.map((name) => {
                const Icon = getCategoryIcon(name)
                const isSelected = field.value === name

                return (
                  <button
                    key={name}
                    type="button"
                    aria-label={`Selecionar o icone ${name}`}
                    aria-pressed={isSelected}
                    onClick={() => field.onChange(name)}
                    className={cn(
                      'flex aspect-square items-center justify-center rounded-lg border transition-colors',
                      isSelected
                        ? 'border-brand bg-brand-light text-brand'
                        : 'border-border text-muted hover:bg-background hover:text-foreground',
                    )}
                  >
                    <Icon className="size-4" />
                  </button>
                )
              })}
            </div>
            {errors.icon ? (
              <p className="text-xs text-danger" role="alert">
                {errors.icon.message}
              </p>
            ) : null}
          </div>
        )}
      />

      <Controller
        control={control}
        name="color"
        render={({ field }) => (
          <div className="flex flex-col gap-2">
            <Label>Cor</Label>
            <div className="flex flex-wrap items-center gap-2">
              {TAG_COLORS.map(({ label, base: color }) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Selecionar a cor ${label}`}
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
