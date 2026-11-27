import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card } from '@/components/ui/Card'
import { db } from '@/db/database'

export function StorageStats() {
  const { isAdmin } = useAuth()

  const [storageUsed, setStorageUsed] = useState(0)
  const [totalProducts, setTotalProducts] = useState(0)
  const [totalUsers, setTotalUsers] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const productCount = await db.products.count()
        const userCount = await db.users.count()
        setTotalProducts(productCount)
        setTotalUsers(userCount)
        // Rough storage estimate: each product ~2KB, each user ~1KB
        setStorageUsed(productCount * 2 + userCount * 1)
      } catch (err) {
        console.error('Failed to load storage stats:', err)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  // Only admins should see this page (routes are admin-only, but guard defensively)
  if (!isAdmin) {
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <p className="text-faint">Loading storage statistics…</p>
      </div>
    )
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold text-ink mb-6">
        <span className="text-brand-600">Storage</span> Statistics
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-sm text-faint uppercase mb-2">Total Storage Used</h3>
          <p className="text-3xl font-bold text-ink">
            {storageUsed} KB
          </p>
          <p className="text-sm text-faint">Database size</p>
        </Card>

        <Card>
          <h3 className="text-sm text-faint uppercase mb-2">Total Products</h3>
          <p className="text-3xl font-bold text-ink">
            {totalProducts}
          </p>
          <p className="text-sm text-faint">In catalog</p>
        </Card>
      </div>

      <div className="mt-4">
        <Card>
          <h3 className="text-sm text-faint uppercase mb-2">Total Users</h3>
          <p className="text-3xl font-bold text-ink">
            {totalUsers}
          </p>
          <p className="text-sm text-faint">Admin + Managers + Workers</p>
        </Card>
      </div>
    </div>
  )
}