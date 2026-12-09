import { ApolloServer } from '@apollo/server'
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer'
import { expressMiddleware } from '@as-integrations/express5'
import cors from 'cors'
import express from 'express'
import http from 'node:http'

import { corsOrigins, env } from './env.js'
import { createContext, type GraphQLContext } from './graphql/context.js'
import { resolvers } from './graphql/resolvers/index.js'
import { typeDefs } from './graphql/typeDefs.js'

async function bootstrap() {
  const app = express()
  const httpServer = http.createServer(app)

  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
  })

  await server.start()

  app.use(
    '/graphql',
    cors({ origin: corsOrigins, credentials: true }),
    express.json(),
    expressMiddleware(server, { context: createContext }),
  )

  app.get('/health', (_request, response) => {
    response.json({ status: 'ok' })
  })

  await new Promise<void>((resolve) => {
    httpServer.listen({ port: env.PORT }, resolve)
  })

  console.log(`HTTP server rodando em http://localhost:${env.PORT}/graphql`)
}

bootstrap().catch((error) => {
  console.error('Nao foi possivel iniciar o servidor:', error)
  process.exit(1)
})
