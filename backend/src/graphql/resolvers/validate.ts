import { GraphQLError } from 'graphql'
import type { z } from 'zod'

/** Valida o input de uma operacao e converte o erro do zod em erro de GraphQL. */
export function validate<Schema extends z.ZodType>(schema: Schema, input: unknown): z.infer<Schema> {
  const result = schema.safeParse(input)

  if (!result.success) {
    const [firstIssue] = result.error.issues

    throw new GraphQLError(firstIssue?.message ?? 'Dados invalidos.', {
      extensions: {
        code: 'BAD_USER_INPUT',
        http: { status: 400 },
        issues: result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      },
    })
  }

  return result.data
}
