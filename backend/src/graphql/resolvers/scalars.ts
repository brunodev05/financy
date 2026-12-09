import { GraphQLError, GraphQLScalarType, Kind } from 'graphql'

function parseDate(value: unknown): Date {
  if (value instanceof Date) return value

  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value)
    if (!Number.isNaN(date.getTime())) return date
  }

  throw new GraphQLError('DateTime precisa ser uma data valida no formato ISO 8601.', {
    extensions: { code: 'BAD_USER_INPUT' },
  })
}

export const dateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  description: 'Data e hora no formato ISO 8601.',
  serialize(value) {
    return parseDate(value).toISOString()
  },
  parseValue(value) {
    return parseDate(value)
  },
  parseLiteral(ast) {
    if (ast.kind !== Kind.STRING) {
      throw new GraphQLError('DateTime precisa ser informado como string.', {
        extensions: { code: 'BAD_USER_INPUT' },
      })
    }

    return parseDate(ast.value)
  },
})
