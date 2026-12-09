export type TransactionType = 'INCOME' | 'EXPENSE'

export interface User {
  id: string
  name: string
  email: string
  avatarUrl: string | null
  createdAt: string
}

export interface Category {
  id: string
  name: string
  color: string
  /** Nome do icone no pacote Lucide. */
  icon: string
  createdAt: string
  transactionsCount: number
}

export interface Transaction {
  id: string
  title: string
  /** Valor em centavos, sempre positivo. */
  amount: number
  type: TransactionType
  date: string
  createdAt: string
  category: Pick<Category, 'id' | 'name' | 'color' | 'icon'> | null
}

export interface Summary {
  income: number
  expense: number
  balance: number
}

export interface TransactionFilters {
  type?: TransactionType | null
  categoryId?: string | null
  search?: string | null
  from?: string | null
  to?: string | null
}
