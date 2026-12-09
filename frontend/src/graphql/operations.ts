import { gql } from '@apollo/client'

import type {
  Category,
  Summary,
  Transaction,
  TransactionFilters,
  TransactionType,
  User,
} from './types'

const USER_FIELDS = gql`
  fragment UserFields on User {
    id
    name
    email
    avatarUrl
    createdAt
  }
`

const CATEGORY_FIELDS = gql`
  fragment CategoryFields on Category {
    id
    name
    color
    icon
    createdAt
    transactionsCount
  }
`

const TRANSACTION_FIELDS = gql`
  fragment TransactionFields on Transaction {
    id
    title
    amount
    type
    date
    createdAt
    category {
      id
      name
      color
      icon
    }
  }
`

/* ------------------------------- autenticacao ------------------------------ */

export const SIGN_IN = gql`
  ${USER_FIELDS}
  mutation SignIn($input: SignInInput!) {
    signIn(input: $input) {
      token
      user {
        ...UserFields
      }
    }
  }
`

export const SIGN_UP = gql`
  ${USER_FIELDS}
  mutation SignUp($input: SignUpInput!) {
    signUp(input: $input) {
      token
      user {
        ...UserFields
      }
    }
  }
`

export const ME = gql`
  ${USER_FIELDS}
  query Me {
    me {
      ...UserFields
    }
  }
`

export const UPDATE_PROFILE = gql`
  ${USER_FIELDS}
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      ...UserFields
    }
  }
`

export interface AuthPayloadResult {
  token: string
  user: User
}

export type SignInData = { signIn: AuthPayloadResult }
export type SignInVars = { input: { email: string; password: string } }

export type SignUpData = { signUp: AuthPayloadResult }
export type SignUpVars = { input: { name: string; email: string; password: string } }

export type MeData = { me: User | null }

export type UpdateProfileData = { updateProfile: User }
export type UpdateProfileVars = { input: { name?: string; avatarUrl?: string | null } }

/* --------------------------------- categorias ------------------------------ */

export const GET_CATEGORIES = gql`
  ${CATEGORY_FIELDS}
  query GetCategories {
    categories {
      ...CategoryFields
    }
  }
`

export const CREATE_CATEGORY = gql`
  ${CATEGORY_FIELDS}
  mutation CreateCategory($input: CreateCategoryInput!) {
    createCategory(input: $input) {
      ...CategoryFields
    }
  }
`

export const UPDATE_CATEGORY = gql`
  ${CATEGORY_FIELDS}
  mutation UpdateCategory($id: ID!, $input: UpdateCategoryInput!) {
    updateCategory(id: $id, input: $input) {
      ...CategoryFields
    }
  }
`

export const DELETE_CATEGORY = gql`
  mutation DeleteCategory($id: ID!) {
    deleteCategory(id: $id)
  }
`

export const GET_CATEGORY_ICONS = gql`
  query GetCategoryIcons {
    categoryIcons
  }
`

export type GetCategoriesData = { categories: Category[] }
export type GetCategoryIconsData = { categoryIcons: string[] }

export type CategoryInput = { name: string; color: string; icon: string }
export type CreateCategoryData = { createCategory: Category }
export type CreateCategoryVars = { input: CategoryInput }
export type UpdateCategoryData = { updateCategory: Category }
export type UpdateCategoryVars = { id: string; input: CategoryInput }
export type DeleteCategoryData = { deleteCategory: boolean }
export type DeleteCategoryVars = { id: string }

/* --------------------------------- transacoes ------------------------------ */

export const GET_TRANSACTIONS = gql`
  ${TRANSACTION_FIELDS}
  query GetTransactions($filters: TransactionFilters) {
    transactions(filters: $filters) {
      ...TransactionFields
    }
  }
`

export const GET_SUMMARY = gql`
  query GetSummary($filters: TransactionFilters) {
    summary(filters: $filters) {
      income
      expense
      balance
    }
  }
`

export const CREATE_TRANSACTION = gql`
  ${TRANSACTION_FIELDS}
  mutation CreateTransaction($input: CreateTransactionInput!) {
    createTransaction(input: $input) {
      ...TransactionFields
    }
  }
`

export const UPDATE_TRANSACTION = gql`
  ${TRANSACTION_FIELDS}
  mutation UpdateTransaction($id: ID!, $input: UpdateTransactionInput!) {
    updateTransaction(id: $id, input: $input) {
      ...TransactionFields
    }
  }
`

export const DELETE_TRANSACTION = gql`
  mutation DeleteTransaction($id: ID!) {
    deleteTransaction(id: $id)
  }
`

export type GetTransactionsData = { transactions: Transaction[] }
export type GetTransactionsVars = { filters?: TransactionFilters }

export type GetSummaryData = { summary: Summary }
export type GetSummaryVars = { filters?: TransactionFilters }

export interface TransactionInput {
  title: string
  amount: number
  type: TransactionType
  date: string
  categoryId: string | null
}

export type CreateTransactionData = { createTransaction: Transaction }
export type CreateTransactionVars = { input: TransactionInput }
export type UpdateTransactionData = { updateTransaction: Transaction }
export type UpdateTransactionVars = { id: string; input: TransactionInput }
export type DeleteTransactionData = { deleteTransaction: boolean }
export type DeleteTransactionVars = { id: string }
