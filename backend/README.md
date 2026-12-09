# Financy — API

API GraphQL que cuida da autenticação e do CRUD de transações e categorias.

## Stack

- **TypeScript**
- **GraphQL** com Apollo Server sobre Express
- **Prisma** como ORM
- **SQLite** como banco
- **JWT** para autenticação e **bcryptjs** para o hash das senhas
- **Zod** para validar os inputs das operações

## Como rodar

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npm run dev
```

Servidor em `http://localhost:4000/graphql` (o Apollo Sandbox abre nessa mesma URL pelo navegador).

### Variáveis de ambiente

| Variável       | Obrigatória | Descrição                                                      |
| -------------- | ----------- | -------------------------------------------------------------- |
| `JWT_SECRET`   | sim         | Segredo usado para assinar os tokens                            |
| `DATABASE_URL` | sim         | Conexão do Prisma, ex.: `"file:./dev.db"`                       |
| `PORT`         | não         | Porta do servidor (padrão `4000`)                               |
| `CORS_ORIGINS` | não         | Origens liberadas, separadas por vírgula (padrão `http://localhost:5173`) |

A aplicação valida essas variáveis na inicialização e encerra com uma mensagem clara se faltar alguma.

## Scripts

| Script              | O que faz                                    |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Sobe em modo watch                           |
| `npm run build`     | Compila para `dist/`                         |
| `npm start`         | Roda o build                                 |
| `npm run db:migrate`| Cria/aplica migrations em desenvolvimento    |
| `npm run db:seed`   | Popula o banco com dados de exemplo          |
| `npm run db:studio` | Abre o Prisma Studio                         |

## Estrutura

```
src/
├─ env.ts                  validação das variáveis de ambiente
├─ server.ts               Express + Apollo + CORS
├─ lib/
│  ├─ auth.ts              hash de senha e emissão/verificação de JWT
│  └─ prisma.ts            instância do Prisma Client
└─ graphql/
   ├─ context.ts           lê o token do header e expõe o usuário logado
   ├─ typeDefs.ts          schema GraphQL
   └─ resolvers/
      ├─ user.ts           signUp, signIn, me, updateProfile
      ├─ category.ts       CRUD de categorias
      ├─ transaction.ts    CRUD de transações e o resumo
      ├─ scalars.ts        scalar DateTime
      └─ validate.ts       ponte entre Zod e erros de GraphQL
```

## Modelo de dados

- `User` 1—N `Category`
- `User` 1—N `Transaction`
- `Category` 1—N `Transaction` (opcional)

Três decisões que valem nota:

- **Valores em centavos.** `Transaction.amount` é um inteiro positivo em centavos, para não perder precisão com ponto flutuante. O sinal vem do campo `type` (`INCOME` ou `EXPENSE`).
- **Excluir categoria não apaga transação.** A FK usa `onDelete: SetNull`, então a transação sobrevive e só fica sem categoria.
- **Ícone da categoria é uma lista fechada.** `Category.icon` guarda o nome de um ícone da Lucide, validado contra `CATEGORY_ICONS`. A query `categoryIcons` expõe essa lista, então o front não precisa adivinhar nem duplicar a regra.

## Autenticação

O token vai no header:

```
Authorization: Bearer <token>
```

Toda query e mutation — exceto `signUp`, `signIn` e `me` — exige autenticação e sempre filtra pelo usuário do token. Buscar um recurso de outro usuário responde `NOT_FOUND`, e não `FORBIDDEN`, para não revelar que o recurso existe.

## Schema

```graphql
type Query {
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
```

### Exemplo

```graphql
mutation {
  signIn(input: { email: "demo@financy.com", password: "123456" }) {
    token
    user {
      id
      name
    }
  }
}
```
