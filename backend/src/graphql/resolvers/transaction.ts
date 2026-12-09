import type { Prisma } from '@prisma/client'
import { GraphQLError } from 'graphql'
import { z } from 'zod'

import { prisma } from '../../lib/prisma.js'
import { requireAuth, type GraphQLContext } from '../context.js'
import { validate } from './validate.js'

const transactionTypeSchema = z.enum(['INCOME', 'EXPENSE'])

const filtersSchema = z
  .object({
    type: transactionTypeSchema.nullish(),
    categoryId: z.string().nullish(),
    search: z.string().trim().nullish(),
    from: z.date().nullish(),
    to: z.date().nullish(),
  })
  .nullish()

const createTransactionSchema = z.object({
  title: z.string().trim().min(1, 'Informe a descricao da transacao.').max(80, 'A descricao e muito longa.'),
  amount: z.int().positive('O valor precisa ser maior que zero.'),
  type: transactionTypeSchema,
  date: z.date(),
  categoryId: z.string().nullish(),
})

const updateTransactionSchema = createTransactionSchema.partial()

async function findOwnedTransaction(id: string, userId: string) {
  const transaction = await prisma.transaction.findFirst({ where: { id, userId } })

  if (!transaction) {
    throw new GraphQLError('Transacao nao encontrada.', {
      extensions: { code: 'NOT_FOUND', http: { status: 404 } },
    })
  }

  return transaction
}

/** Impede vincular a transacao a uma categoria que nao e do usuario. */
async function assertCategoryBelongsToUser(categoryId: string, userId: string) {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } })

  if (!category) {
    throw new GraphQLError('Categoria nao encontrada.', {
      extensions: { code: 'NOT_FOUND', http: { status: 404 } },
    })
  }
}

type Filters = z.infer<typeof filtersSchema>

function buildWhere(userId: string, filters: Filters): Prisma.TransactionWhereInput {
  const where: Prisma.TransactionWhereInput = { userId }

  if (!filters) return where

  if (filters.type) where.type = filters.type
  if (filters.categoryId) where.categoryId = filters.categoryId
  // o SQLite nao aceita `mode: 'insensitive'`, entao a busca fica sensivel a maiusculas
  if (filters.search) where.title = { contains: filters.search }

  if (filters.from || filters.to) {
    where.date = {
      ...(filters.from ? { gte: filters.from } : {}),
      ...(filters.to ? { lte: filters.to } : {}),
    }
  }

  return where
}

export const transactionQueries = {
  transactions: (_parent: unknown, args: { filters?: unknown }, ctx: GraphQLContext) => {
    const userId = requireAuth(ctx)
    const filters = validate(filtersSchema, args.filters)

    return prisma.transaction.findMany({
      where: buildWhere(userId, filters),
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    })
  },

  transaction: (_parent: unknown, args: { id: string }, ctx: GraphQLContext) => {
    const userId = requireAuth(ctx)

    return findOwnedTransaction(args.id, userId)
  },

  async summary(_parent: unknown, args: { filters?: unknown }, ctx: GraphQLContext) {
    const userId = requireAuth(ctx)
    const filters = validate(filtersSchema, args.filters)

    const totals = await prisma.transaction.groupBy({
      by: ['type'],
      where: buildWhere(userId, filters),
      _sum: { amount: true },
    })

    const income = totals.find((total) => total.type === 'INCOME')?._sum.amount ?? 0
    const expense = totals.find((total) => total.type === 'EXPENSE')?._sum.amount ?? 0

    return { income, expense, balance: income - expense }
  },
}

export const transactionMutations = {
  async createTransaction(_parent: unknown, args: { input: unknown }, ctx: GraphQLContext) {
    const userId = requireAuth(ctx)
    const input = validate(createTransactionSchema, args.input)

    if (input.categoryId) {
      await assertCategoryBelongsToUser(input.categoryId, userId)
    }

    return prisma.transaction.create({
      data: {
        title: input.title,
        amount: input.amount,
        type: input.type,
        date: input.date,
        categoryId: input.categoryId ?? null,
        userId,
      },
    })
  },

  async updateTransaction(
    _parent: unknown,
    args: { id: string; input: unknown },
    ctx: GraphQLContext,
  ) {
    const userId = requireAuth(ctx)
    const input = validate(updateTransactionSchema, args.input)

    await findOwnedTransaction(args.id, userId)

    if (input.categoryId) {
      await assertCategoryBelongsToUser(input.categoryId, userId)
    }

    return prisma.transaction.update({
      where: { id: args.id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.amount !== undefined ? { amount: input.amount } : {}),
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.date !== undefined ? { date: input.date } : {}),
        // categoryId aceita null para desvincular a transacao da categoria
        ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
      },
    })
  },

  async deleteTransaction(_parent: unknown, args: { id: string }, ctx: GraphQLContext) {
    const userId = requireAuth(ctx)

    await findOwnedTransaction(args.id, userId)
    await prisma.transaction.delete({ where: { id: args.id } })

    return true
  },
}

export const transactionFieldResolvers = {
  category: (parent: { categoryId: string | null }) => {
    if (!parent.categoryId) return null

    return prisma.category.findUnique({ where: { id: parent.categoryId } })
  },
}
