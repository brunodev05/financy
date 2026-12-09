import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate } from 'react-router-dom'
import { z } from 'zod'

import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/field'
import { ErrorState } from '@/components/ui/feedback'
import { useAuth } from '@/hooks/use-auth'
import { getErrorMessage } from '@/lib/graphql-error'

const signUpSchema = z
  .object({
    name: z.string().trim().min(3, 'O nome precisa ter pelo menos 3 caracteres.'),
    email: z.email('Informe um e-mail valido.'),
    password: z.string().min(6, 'A senha precisa ter pelo menos 6 caracteres.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas nao conferem.',
    path: ['confirmPassword'],
  })

type SignUpForm = z.infer<typeof signUpSchema>

export function SignUp() {
  const { signUp, isAuthenticated } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  if (isAuthenticated) return <Navigate to="/" replace />

  async function onSubmit(data: SignUpForm) {
    setFormError(null)

    try {
      await signUp({ name: data.name, email: data.email, password: data.password })
    } catch (error) {
      setFormError(getErrorMessage(error))
    }
  }

  return (
    <AuthLayout
      title="Criar sua conta"
      subtitle="Leva menos de um minuto para comecar a organizar suas financas."
      footer={
        <>
          Ja tem uma conta?{' '}
          <Link to="/" className="font-medium text-brand hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        {formError ? <ErrorState message={formError} /> : null}

        <Field label="Nome" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            icon={UserRound}
            autoComplete="name"
            placeholder="Como podemos te chamar?"
            aria-invalid={Boolean(errors.name)}
            {...register('name')}
          />
        </Field>

        <Field label="E-mail" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            icon={Mail}
            autoComplete="email"
            placeholder="voce@email.com"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
        </Field>

        <Field label="Senha" htmlFor="password" error={errors.password?.message}>
          <Input
            id="password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            placeholder="Minimo de 6 caracteres"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
        </Field>

        <Field
          label="Confirmar senha"
          htmlFor="confirmPassword"
          error={errors.confirmPassword?.message}
        >
          <Input
            id="confirmPassword"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            placeholder="Repita a senha"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register('confirmPassword')}
          />
        </Field>

        <Button type="submit" isLoading={isSubmitting} className="mt-2">
          Criar conta
        </Button>
      </form>
    </AuthLayout>
  )
}
