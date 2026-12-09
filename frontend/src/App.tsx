import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { AuthProvider } from '@/contexts/AuthProvider'
import { Categories } from '@/pages/Categories'
import { Dashboard } from '@/pages/Dashboard'
import { NotFound } from '@/pages/NotFound'
import { Profile } from '@/pages/Profile'
import { SignUp } from '@/pages/SignUp'
import { Transactions } from '@/pages/Transactions'
import { ProtectedLayout } from '@/routes/ProtectedLayout'

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/cadastro" element={<SignUp />} />

          <Route element={<ProtectedLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transacoes" element={<Transactions />} />
            <Route path="/categorias" element={<Categories />} />
            <Route path="/perfil" element={<Profile />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
