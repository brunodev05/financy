import { createContext } from 'react'

import type { User } from '@/graphql/types'

export interface AuthContextValue {
  user: User | null
  /** `true` enquanto a sessao guardada no storage ainda esta sendo validada. */
  isLoading: boolean
  isAuthenticated: boolean
  signIn: (input: { email: string; password: string }) => Promise<void>
  signUp: (input: { name: string; email: string; password: string }) => Promise<void>
  signOut: () => void
  setUser: (user: User) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
