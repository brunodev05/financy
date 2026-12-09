# Financy — Web

SPA em React que consome a API GraphQL do Financy.

## Stack

- **TypeScript**
- **React** com **Vite** como bundler (sem framework)
- **GraphQL** com Apollo Client
- **TailwindCSS** para estilo
- **Radix UI** como base dos componentes acessíveis (Dialog, Select, Alert Dialog)
- **React Hook Form** + **Zod** nos formulários

## Como rodar

A API precisa estar no ar antes.

```bash
npm install
cp .env.example .env
npm run dev
```

Abre em `http://localhost:5173`.

### Variáveis de ambiente

| Variável           | Descrição                                              |
| ------------------ | ------------------------------------------------------ |
| `VITE_BACKEND_URL` | URL do endpoint GraphQL, ex.: `http://localhost:4000/graphql` |

## Scripts

| Script              | O que faz                              |
| ------------------- | -------------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento            |
| `npm run build`     | Typecheck e build de produção          |
| `npm run preview`   | Serve o build                          |
| `npm run typecheck` | Só a checagem de tipos                 |
| `npm run lint`      | Lint                                   |

## Páginas

| Rota          | Tela                                                             |
| ------------- | ---------------------------------------------------------------- |
| `/`           | Login quando deslogado, Dashboard quando logado                  |
| `/cadastro`   | Criação de conta                                                 |
| `/transacoes` | Lista completa, com busca e filtros por tipo e categoria         |
| `/categorias` | Lista de categorias com contagem de transações                   |
| `/perfil`     | Dados da conta e edição de nome/avatar                           |
| `*`           | 404                                                              |

Os dois formulários ficam em modais (`Dialog`), usados tanto para criar quanto para editar:

- `components/transactions/TransactionFormDialog.tsx`
- `components/categories/CategoryFormDialog.tsx`

## Estrutura

```
src/
├─ main.tsx                ApolloProvider + render
├─ App.tsx                 rotas
├─ index.css               tokens do tema (cores, fontes, raios)
├─ lib/
│  ├─ apollo.ts            client, header de auth e tratamento de 401
│  ├─ auth-storage.ts      token no localStorage
│  ├─ format.ts            moeda, datas e conversão de centavos
│  ├─ graphql-error.ts     mensagem de erro legível
│  └─ utils.ts             merge de classes do Tailwind
├─ graphql/
│  ├─ operations.ts        queries, mutations e fragments
│  └─ types.ts             tipos do domínio
├─ contexts/               AuthProvider e contexto de sessão
├─ hooks/use-auth.ts
├─ routes/ProtectedLayout.tsx
├─ components/
│  ├─ ui/                  botão, campos, dialog, select, estados de feedback
│  ├─ layout/              header, logo e moldura das telas de auth
│  ├─ transactions/
│  └─ categories/
└─ pages/
```

## Notas de implementação

- **Tema em um lugar só.** Todas as cores, fontes e raios do Style Guide ficam no bloco `@theme` de `src/index.css`: marca, grayscale, feedback e a paleta de tags. Trocar a paleta não exige tocar em nenhum componente.
- **Fiel ao Style Guide.** Tipografia em **Inter**, ícones da **Lucide** e logo a partir do SVG oficial. Os componentes de Input, Select, Button (Label e Icon), Link e Tag seguem os estados definidos no guia.
- **Ícone da categoria.** O nome vem da API e vira componente da Lucide em `lib/category-icons.ts`. A lista exibida no seletor é a que a query `categoryIcons` devolve.
- **Cores de categoria.** A categoria guarda só a cor base; o par claro/escuro do badge sai de `lib/palette.ts`. Cores escolhidas no seletor livre caem num fallback translúcido.
- **Valores em centavos.** A API trabalha com inteiros; a conversão para reais acontece só em `lib/format.ts`.
- **Sessão.** O token fica no `localStorage` e é injetado pelo Apollo em todo request. Se a API responde `UNAUTHENTICATED`, a sessão é derrubada e o app volta para a tela de login.
- **Formulários nos modais.** O Radix desmonta o conteúdo do `Dialog` ao fechar, então cada abertura monta o formulário já com os valores certos — sem `useEffect` para resetar.
