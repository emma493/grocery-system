import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/hooks/useAuth'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { ManagerLayout } from '@/components/layout/ManagerLayout'
import { WorkerLayout } from '@/components/layout/WorkerLayout'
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
import { CreateManagerForm } from '@/pages/CreateManagerForm'
import { StorageStats } from '@/pages/StorageStats'
import { SystemDashboard } from '@/pages/SystemDashboard'

function AppContent() {
  const { isAuthenticated, isAdmin, isManager, isWorker } = useAuth()

  // Not authenticated: show login
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Navigate to="/login" replace />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  // Admin routes: System only (Create Manager + Storage stats + System Dashboard)
  if (isAdmin) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<SystemDashboard />} />
          <Route path="create-manager" element={<CreateManagerForm />} />
          <Route path="storage-stats" element={<StorageStats />} />
        </Route>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    )
  }

  // Manager routes: Company data (Products, Orders, Customers, etc.)
  if (isManager) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ManagerLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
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
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    )
  }

  // Worker routes: Sales only (POS)
  if (isWorker) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<WorkerLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="pos" element={<Pos />} />
        </Route>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    )
  }

  // Fallback: redirect to login
  return <Navigate to="/login" replace />
}

function App() {
  return (
    <AuthProvider>
      <SonnerToaster />
      <AppContent />
    </AuthProvider>
  )
}

export default App