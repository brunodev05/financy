import type { Request } from 'express'
import { GraphQLError } from 'graphql'

import { getUserIdFromToken } from '../lib/auth.js'
import { prisma } from '../lib/prisma.js'

export interface GraphQLContext {
  prisma: typeof prisma
  userId: string | null
}

export async function createContext({ req }: { req: Request }): Promise<GraphQLContext> {
  const header = req.headers.authorization ?? ''
  const [scheme, token] = header.split(' ')

  const userId = scheme === 'Bearer' && token ? getUserIdFromToken(token) : null

  return { prisma, userId }
}

/** Garante que a requisicao veio de um usuario autenticado e devolve o id dele. */
export function requireAuth(ctx: GraphQLContext): string {
  if (!ctx.userId) {
    throw new GraphQLError('Voce precisa estar autenticado.', {
      extensions: { code: 'UNAUTHENTICATED', http: { status: 401 } },
    })
  }

  return ctx.userId
}
