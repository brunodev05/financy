import { ApolloProvider } from '@apollo/client/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './App'
import './index.css'
import { apolloClient } from './lib/apollo'

const container = document.getElementById('root')

if (!container) {
  throw new Error('Elemento #root nao encontrado no index.html.')
}

createRoot(container).render(
  <StrictMode>
    <ApolloProvider client={apolloClient}>
      <App />
    </ApolloProvider>
  </StrictMode>,
)
