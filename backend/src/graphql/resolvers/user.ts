import { GraphQLError } from 'graphql'
import { z } from 'zod'

import { comparePassword, hashPassword, signToken } from '../../lib/auth.js'
import { prisma } from '../../lib/prisma.js'
import { requireAuth, type GraphQLContext } from '../context.js'
import { validate } from './validate.js'

const signUpSchema = z.object({
  name: z.string().trim().min(3, 'O nome precisa ter pelo menos 3 caracteres.'),
  email: z.email('Informe um e-mail valido.').toLowerCase(),
  password: z.string().min(6, 'A senha precisa ter pelo menos 6 caracteres.'),
})

const signInSchema = z.object({
  email: z.email('Informe um e-mail valido.').toLowerCase(),
  password: z.string().min(1, 'Informe a senha.'),
})

const updateProfileSchema = z.object({
  name: z.string().trim().min(3, 'O nome precisa ter pelo menos 3 caracteres.').optional(),
  avatarUrl: z.url('Informe uma URL valida.').nullish(),
})

export const userQueries = {
  me: (_parent: unknown, _args: unknown, ctx: GraphQLContext) => {
    if (!ctx.userId) return null

    return prisma.user.findUnique({ where: { id: ctx.userId } })
  },
}

export const userMutations = {
  async signUp(_parent: unknown, args: { input: unknown }) {
    const { name, email, password } = validate(signUpSchema, args.input)

    const alreadyExists = await prisma.user.findUnique({ where: { email } })

    if (alreadyExists) {
      throw new GraphQLError('Ja existe uma conta com esse e-mail.', {
        extensions: { code: 'BAD_USER_INPUT', http: { status: 409 } },
      })
    }

    const user = await prisma.user.create({
      data: { name, email, password: await hashPassword(password) },
    })

    return { token: signToken(user.id), user }
  },

  async signIn(_parent: unknown, args: { input: unknown }) {
    const { email, password } = validate(signInSchema, args.input)

    const user = await prisma.user.findUnique({ where: { email } })

    // mensagem generica de proposito, para nao revelar quais e-mails existem
    const invalidCredentials = new GraphQLError('E-mail ou senha incorretos.', {
      extensions: { code: 'UNAUTHENTICATED', http: { status: 401 } },
    })

    if (!user) throw invalidCredentials

    const passwordMatches = await comparePassword(password, user.password)
    if (!passwordMatches) throw invalidCredentials

    return { token: signToken(user.id), user }
  },

  async updateProfile(_parent: unknown, args: { input: unknown }, ctx: GraphQLContext) {
    const userId = requireAuth(ctx)
    const data = validate(updateProfileSchema, args.input)

    return prisma.user.update({ where: { id: userId }, data })
  },
}
