import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client'
import { CombinedGraphQLErrors } from '@apollo/client/errors'
import { SetContextLink } from '@apollo/client/link/context'
import { ErrorLink } from '@apollo/client/link/error'

import { clearStoredToken, getStoredToken } from './auth-storage'

const backendUrl = import.meta.env.VITE_BACKEND_URL

if (!backendUrl) {
  throw new Error('VITE_BACKEND_URL nao foi definida. Copie o .env.example para .env.')
}

const httpLink = new HttpLink({ uri: backendUrl })

const authLink = new SetContextLink((prevContext) => {
  const token = getStoredToken()

  return {
    headers: {
      ...prevContext.headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  }
})

/**
 * Quando o token expira a API responde UNAUTHENTICATED. Nesse caso derrubamos a
 * sessao e voltamos para a raiz, que exibe a tela de login.
 */
const unauthorizedLink = new ErrorLink(({ error }) => {
  if (!CombinedGraphQLErrors.is(error)) return

  const isUnauthenticated = error.errors.some(
    (graphQLError) => graphQLError.extensions?.code === 'UNAUTHENTICATED',
  )

  if (isUnauthenticated && getStoredToken()) {
    clearStoredToken()
    window.location.replace('/')
  }
})

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([unauthorizedLink, authLink, httpLink]),
  cache: new InMemoryCache(),
})
