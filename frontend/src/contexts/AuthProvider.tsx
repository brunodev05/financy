import { useApolloClient, useMutation, useQuery } from '@apollo/client/react'
import { useCallback, useMemo, useState, type ReactNode } from 'react'

import {
  ME,
  SIGN_IN,
  SIGN_UP,
  type MeData,
  type SignInData,
  type SignInVars,
  type SignUpData,
  type SignUpVars,
} from '@/graphql/operations'
import type { User } from '@/graphql/types'
import { clearStoredToken, getStoredToken, storeToken } from '@/lib/auth-storage'
import { AuthContext, type AuthContextValue } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useApolloClient()
  const [token, setToken] = useState(() => getStoredToken())

  /** Usuario vindo do login ou de uma edicao de perfil; tem prioridade sobre a query. */
  const [localUser, setLocalUser] = useState<User | null>(null)

  // revalida a sessao guardada no storage quando o app abre
  const { data, loading } = useQuery<MeData>(ME, { skip: !token, fetchPolicy: 'network-only' })

  const user = token ? (localUser ?? data?.me ?? null) : null

  const [signInMutation] = useMutation<SignInData, SignInVars>(SIGN_IN)
  const [signUpMutation] = useMutation<SignUpData, SignUpVars>(SIGN_UP)

  const authenticate = useCallback((payload: { token: string; user: User }) => {
    storeToken(payload.token)
    setToken(payload.token)
    setLocalUser(payload.user)
  }, [])

  const signIn = useCallback<AuthContextValue['signIn']>(
    async (input) => {
      const result = await signInMutation({ variables: { input } })

      if (result.data?.signIn) authenticate(result.data.signIn)
    },
    [authenticate, signInMutation],
  )

  const signUp = useCallback<AuthContextValue['signUp']>(
    async (input) => {
      const result = await signUpMutation({ variables: { input } })

      if (result.data?.signUp) authenticate(result.data.signUp)
    },
    [authenticate, signUpMutation],
  )

  const signOut = useCallback(() => {
    clearStoredToken()
    setToken(null)
    setLocalUser(null)
    // limpa o cache para o proximo login nao enxergar dados do usuario anterior
    void client.clearStore()
  }, [client])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading: Boolean(token) && loading && !user,
      isAuthenticated: Boolean(user),
      signIn,
      signUp,
      signOut,
      setUser: setLocalUser,
    }),
    [loading, signIn, signOut, signUp, token, user],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
