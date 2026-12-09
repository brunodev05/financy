import { Prisma } from '@prisma/client'
import { GraphQLError } from 'graphql'
import { z } from 'zod'

import { prisma } from '../../lib/prisma.js'
import { requireAuth, type GraphQLContext } from '../context.js'
import { CATEGORY_ICONS } from './category-icons.js'
import { validate } from './validate.js'

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

const createCategorySchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da categoria.').max(40, 'O nome e muito longo.'),
  color: z.string().regex(HEX_COLOR, 'A cor precisa estar no formato hexadecimal.').optional(),
  icon: z.enum(CATEGORY_ICONS, 'Icone invalido.').optional(),
})

const updateCategorySchema = createCategorySchema.partial()

/**
 * Busca a categoria garantindo que ela pertence ao usuario logado.
 * Responde 404 tambem quando a categoria e de outro usuario, para nao expor dados alheios.
 */
async function findOwnedCategory(id: string, userId: string) {
  const category = await prisma.category.findFirst({ where: { id, userId } })

  if (!category) {
    throw new GraphQLError('Categoria nao encontrada.', {
      extensions: { code: 'NOT_FOUND', http: { status: 404 } },
    })
  }

  return category
}

function handleDuplicatedName(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    throw new GraphQLError('Voce ja tem uma categoria com esse nome.', {
      extensions: { code: 'BAD_USER_INPUT', http: { status: 409 } },
    })
  }

  throw error
}

export const categoryQueries = {
  categoryIcons: () => [...CATEGORY_ICONS],

  categories: (_parent: unknown, _args: unknown, ctx: GraphQLContext) => {
    const userId = requireAuth(ctx)

    return prisma.category.findMany({ where: { userId }, orderBy: { name: 'asc' } })
  },

  category: (_parent: unknown, args: { id: string }, ctx: GraphQLContext) => {
    const userId = requireAuth(ctx)

    return findOwnedCategory(args.id, userId)
  },
}

export const categoryMutations = {
  async createCategory(_parent: unknown, args: { input: unknown }, ctx: GraphQLContext) {
    const userId = requireAuth(ctx)
    const input = validate(createCategorySchema, args.input)

    try {
      return await prisma.category.create({ data: { ...input, userId } })
    } catch (error) {
      handleDuplicatedName(error)
    }
  },

  async updateCategory(
    _parent: unknown,
    args: { id: string; input: unknown },
    ctx: GraphQLContext,
  ) {
    const userId = requireAuth(ctx)
    const input = validate(updateCategorySchema, args.input)

    await findOwnedCategory(args.id, userId)

    try {
      return await prisma.category.update({ where: { id: args.id }, data: input })
    } catch (error) {
      handleDuplicatedName(error)
    }
  },

  async deleteCategory(_parent: unknown, args: { id: string }, ctx: GraphQLContext) {
    const userId = requireAuth(ctx)

    await findOwnedCategory(args.id, userId)
    await prisma.category.delete({ where: { id: args.id } })

    return true
  },
}

export const categoryFieldResolvers = {
  transactionsCount: (parent: { id: string }) =>
    prisma.transaction.count({ where: { categoryId: parent.id } }),
}
