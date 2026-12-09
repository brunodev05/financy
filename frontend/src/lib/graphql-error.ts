import { CombinedGraphQLErrors } from '@apollo/client/errors'

/** Extrai a mensagem que a API mandou, caindo para um texto generico em erro de rede. */
export function getErrorMessage(error: unknown, fallback = 'Algo deu errado. Tente novamente.') {
  if (CombinedGraphQLErrors.is(error)) {
    return error.errors[0]?.message ?? fallback
  }

  if (error instanceof Error && error.message) {
    return error.message.includes('Failed to fetch')
      ? 'Nao foi possivel falar com o servidor. Confira se a API esta rodando.'
      : error.message
  }

  return fallback
}
