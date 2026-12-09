import { gql } from 'graphql-tag'

export const typeDefs = gql`
  scalar DateTime

  enum TransactionType {
    INCOME
    EXPENSE
  }

  type User {
    id: ID!
    name: String!
    email: String!
    avatarUrl: String
    createdAt: DateTime!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Category {
    id: ID!
    name: String!
    color: String!
    "Nome do icone no pacote Lucide, por exemplo utensils."
    icon: String!
    createdAt: DateTime!
    transactionsCount: Int!
  }

  type Transaction {
    id: ID!
    title: String!
    "Valor em centavos, sempre positivo."
    amount: Int!
    type: TransactionType!
    date: DateTime!
    createdAt: DateTime!
    category: Category
  }

  "Totais consolidados das transacoes do usuario, em centavos."
  type Summary {
    income: Int!
    expense: Int!
    balance: Int!
  }

  input TransactionFilters {
    type: TransactionType
    categoryId: ID
    search: String
    from: DateTime
    to: DateTime
  }

  input SignUpInput {
    name: String!
    email: String!
    password: String!
  }

  input SignInInput {
    email: String!
    password: String!
  }

  input UpdateProfileInput {
    name: String
    avatarUrl: String
  }

  input CreateCategoryInput {
    name: String!
    color: String
    icon: String
  }

  input UpdateCategoryInput {
    name: String
    color: String
    icon: String
  }

  input CreateTransactionInput {
    title: String!
    amount: Int!
    type: TransactionType!
    date: DateTime!
    categoryId: ID
  }

  input UpdateTransactionInput {
    title: String
    amount: Int
    type: TransactionType
    date: DateTime
    categoryId: ID
  }

  type Query {
    "Icones disponiveis para as categorias."
    categoryIcons: [String!]!
    me: User
    categories: [Category!]!
    category(id: ID!): Category
    transactions(filters: TransactionFilters): [Transaction!]!
    transaction(id: ID!): Transaction
    summary(filters: TransactionFilters): Summary!
  }

  type Mutation {
    signUp(input: SignUpInput!): AuthPayload!
    signIn(input: SignInInput!): AuthPayload!
    updateProfile(input: UpdateProfileInput!): User!

    createCategory(input: CreateCategoryInput!): Category!
    updateCategory(id: ID!, input: UpdateCategoryInput!): Category!
    deleteCategory(id: ID!): Boolean!

    createTransaction(input: CreateTransactionInput!): Transaction!
    updateTransaction(id: ID!, input: UpdateTransactionInput!): Transaction!
    deleteTransaction(id: ID!): Boolean!
  }
`
