# Financy

Aplicação full stack para organização de finanças pessoais, com gestão de transações e categorias.

O repositório tem duas partes independentes:

| Pasta                    | O que é                                             |
| ------------------------ | --------------------------------------------------- |
| [`backend/`](./backend)  | API GraphQL em Node + TypeScript, Prisma e SQLite    |
| [`frontend/`](./frontend)| SPA em React + TypeScript com Vite e Apollo Client   |

## Funcionalidades

- Criar conta e fazer login (autenticação por JWT)
- Cada usuário vê e gerencia **apenas** as próprias transações e categorias
- Criar, editar, excluir e listar transações
- Criar, editar, excluir e listar categorias
- Resumo de receitas, despesas e saldo
- Busca e filtros por tipo e categoria

## Rodando o projeto

Pré-requisito: **Node.js 20+**.

Os dois serviços precisam estar no ar ao mesmo tempo, em terminais separados.

### 1. API

```bash
cd backend
npm install
cp .env.example .env     # preencha JWT_SECRET e DATABASE_URL
npx prisma migrate dev
npm run db:seed          # opcional: dados de exemplo
npm run dev
```

A API sobe em `http://localhost:4000/graphql`.

### 2. Web

```bash
cd frontend
npm install
cp .env.example .env     # VITE_BACKEND_URL=http://localhost:4000/graphql
npm run dev
```

A aplicação abre em `http://localhost:5173`.

### Conta de exemplo

Se você rodou o `npm run db:seed`:

- **E-mail:** `demo@financy.com`
- **Senha:** `123456`

## Tecnologias

**Back-end:** TypeScript, GraphQL (Apollo Server), Prisma, SQLite, Express, JWT, Zod
**Front-end:** TypeScript, React, Vite, GraphQL (Apollo Client), TailwindCSS, React Hook Form, Zod, Radix UI

Cada pasta tem um README próprio com mais detalhes sobre a estrutura e os scripts disponíveis.
