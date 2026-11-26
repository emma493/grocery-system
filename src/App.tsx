import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/hooks/useAuth'
import { Layout } from '@/components/layout/Layout'
import { SonnerToaster } from '@/components/ui/sonner'
import { Login } from '@/pages/Login'
import { Dashboard } from '@/pages/Dashboard'
import { Products } from '@/pages/Products'
import { ProductForm } from '@/pages/ProductForm'
import { Pos } from '@/pages/Pos'
import { Orders } from '@/pages/Orders'
import { OrderDetail } from '@/pages/OrderDetail'
import { ReceiptPage } from '@/pages/Receipt'
import { Customers } from '@/pages/Customers'
import { Analytics } from '@/pages/Analytics'
import { SettingsPage } from '@/pages/Settings'
import { ImageAudit } from '@/pages/ImageAudit'
import { LowStock } from '@/pages/LowStock'
import { seedDatabase } from '@/db/database'

function requireAuth() {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return null
}

function App() {
  return (
    <AuthProvider>
      <SonnerToaster />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <>
              {requireAuth()}
              <Layout />
            </>
          }
        >
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductForm isManager={true} />} />
          <Route path="products/:id/edit" element={<ProductForm isManager={true} />} />
          <Route path="pos" element={<Pos />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="receipt/:id" element={<ReceiptPage />} />
          <Route path="customers" element={<Customers />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="image-audit" element={<ImageAudit />} />
          <Route path="low-stock" element={<LowStock />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

// Seed database on first load
seedDatabase()

export default App
