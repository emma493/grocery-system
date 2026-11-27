import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { db } from '@/db/database'
import { PageHeader } from '@/layout/PageHeader'

export function SystemDashboard() {
  const [storageUsed, setStorageUsed] = useState(0)
  const [totalUsers, setTotalUsers] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const userCount = await db.users.count()
        const productCount = await db.products.count()

        // Calculate storage estimate (rough: products + users data size)
        setStorageUsed(productCount * 2 + userCount * 1) // KB approximation
        setTotalUsers(userCount)
      } catch (err) {
        console.error('Failed to load system stats:', err)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <p className="text-faint">Loading system statistics…</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="System Dashboard" description="System health and capacity" />

      <div className="grid gap-6 md:grid-cols-2">
        <Card padded hoverable>
          <h3 className="text-sm text-faint uppercase mb-2">Total Storage Used</h3>
          <p className="text-3xl font-bold text-ink">
            {storageUsed} KB
          </p>
          <p className="text-sm text-faint">of system capacity</p>
        </Card>

        <Card padded hoverable>
          <h3 className="text-sm text-faint uppercase mb-2">Total Users</h3>
          <p className="text-3xl font-bold text-ink">
            {totalUsers}
          </p>
          <p className="text-sm text-faint">Admin + Manager + Worker</p>
        </Card>
      </div>

      <div className="mt-6">
        <h3 className="text-sm text-faint uppercase mb-2">System Overview</h3>
        <p className="text-faint">
          Admin: Create managers & view storage stats •
          Manager: Company data & sales •
          Worker: POS operations
        </p>
      </div>
    </div>
  )
}