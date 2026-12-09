import { useMutation } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/field'
import { Card, ErrorState } from '@/components/ui/feedback'
import {
  UPDATE_PROFILE,
  type UpdateProfileData,
  type UpdateProfileVars,
} from '@/graphql/operations'
import { useAuth } from '@/hooks/use-auth'
import { formatLongDate, getInitials } from '@/lib/format'
import { getErrorMessage } from '@/lib/graphql-error'

const profileSchema = z.object({
  name: z.string().trim().min(3, 'O nome precisa ter pelo menos 3 caracteres.'),
  avatarUrl: z
    .string()
    .trim()
    .refine((value) => value === '' || z.url().safeParse(value).success, 'Informe uma URL valida.'),
})

type ProfileForm = z.infer<typeof profileSchema>

export function Profile() {
  const { user, setUser, signOut } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaved, setIsSaved] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', avatarUrl: user?.avatarUrl ?? '' },
  })

  const [updateProfile] = useMutation<UpdateProfileData, UpdateProfileVars>(UPDATE_PROFILE)

  const avatarPreview = useWatch({ control, name: 'avatarUrl' })

  async function onSubmit(data: ProfileForm) {
    setFormError(null)
    setIsSaved(false)

    try {
      const result = await updateProfile({
        variables: { input: { name: data.name, avatarUrl: data.avatarUrl || null } },
      })

      if (result.data?.updateProfile) {
        setUser(result.data.updateProfile)
        setIsSaved(true)
      }
    } catch (error) {
      setFormError(getErrorMessage(error))
    }
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Perfil</h1>
        <p className="text-sm text-muted">Gerencie os dados da sua conta.</p>
      </div>

      <Card>
        <div className="flex items-center gap-4">
          {avatarPreview && !errors.avatarUrl ? (
            <img
              src={avatarPreview}
              alt=""
              className="size-16 rounded-full border border-border object-cover"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-16 items-center justify-center rounded-full bg-brand-light text-xl font-semibold text-brand"
            >
              {getInitials(user?.name ?? '')}
            </span>
          )}

          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-foreground">{user?.name}</p>
            <p className="truncate text-sm text-muted">{user?.email}</p>
            {user ? (
              <p className="mt-1 text-xs text-muted">
                Na Financy desde {formatLongDate(user.createdAt)}
              </p>
            ) : null}
          </div>
        </div>
      </Card>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <h2 className="font-semibold text-foreground">Dados da conta</h2>

          {formError ? <ErrorState message={formError} /> : null}

          <Field label="Nome" htmlFor="name" error={errors.name?.message}>
            <Input
              id="name"
              icon={UserRound}
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
          </Field>

          <Field
            label="URL do avatar"
            htmlFor="avatarUrl"
            error={errors.avatarUrl?.message}
            hint="Opcional. Cole o link de uma imagem para usar como foto de perfil."
          >
            <Input
              id="avatarUrl"
              placeholder="https://..."
              aria-invalid={Boolean(errors.avatarUrl)}
              {...register('avatarUrl')}
            />
          </Field>

          <Field label="E-mail" htmlFor="email" hint="O e-mail de acesso nao pode ser alterado.">
            <Input id="email" icon={Mail} value={user?.email ?? ''} disabled readOnly />
          </Field>

          <div className="mt-2 flex items-center justify-between gap-3">
            {isSaved ? (
              <p className="text-sm text-income" role="status">
                Perfil atualizado.
              </p>
            ) : (
              <span />
            )}

            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
              Salvar alteracoes
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-foreground">Encerrar sessao</h2>
            <p className="text-sm text-muted">Voce precisara entrar novamente neste dispositivo.</p>
          </div>

          <Button type="button" variant="secondary" onClick={signOut}>
            Sair da conta
          </Button>
        </div>
      </Card>
    </div>
  )
}
