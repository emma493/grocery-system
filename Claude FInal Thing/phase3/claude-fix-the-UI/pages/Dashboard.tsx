import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '@/db/database'
import { RevenueChart } from '@/components/charts/RevenueChart'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { TableCell, TableRow } from '@/components/ui/Table'
import { money, formatDateTime } from '@/lib/utils'
import { Package, CreditCard, Users, AlertTriangle, Truck } from 'lucide-react'
import { PageHeader } from '@/layout/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'

export function Dashboard() {

  const [orders, setOrders] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [workers, setWorkers] = useState<any[]>([])
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [allOrders, allProducts, allUsers, allLogs] = await Promise.all([
      db.orders.orderBy('timestamp').reverse().toArray(),
      db.products.toArray(),
      db.users.toArray(),
      db.worker_logs.orderBy('timestamp').reverse().limit(8).toArray(),
    ])
    setOrders(allOrders)
    setProducts(allProducts)
    setWorkers(allUsers.filter((u) => u.is_active === 1))
    setLogs(allLogs)
    setLoading(false)
  }

  const revenue = orders.reduce((sum, o) => sum + (o.total_amount || 0), 0)
  const orderCount = orders.length
  const totalStock = products.reduce((sum, p) => sum + (p.stock_qty || 0), 0)
  const activeWorkers = workers.filter((w) => w.role === 'Worker').length

  // Revenue trend last 14 days
  const buckets: Record<string, number> = {}
  orders.forEach((o) => {
    const day = new Date(o.timestamp).toLocaleDateString('en-GH', { month: 'short', day: 'numeric' })
    buckets[day] = (buckets[day] || 0) + (o.total_amount || 0)
  })
  const trend = Object.entries(buckets)
    .map(([day, revenue]) => ({ day, revenue }))
    .sort((a, b) => new Date(a.day as string).getTime() - new Date(b.day as string).getTime())
    .slice(-14)

  // Top products
  const productQty: Record<string, { qty: number; revenue: number }> = {}
  orders.forEach((o) => {
    try {
      const items = JSON.parse(o.items || '[]')
      items.forEach((item: any) => {
        if (!productQty[item.productName]) {
          productQty[item.productName] = { qty: 0, revenue: 0 }
        }
        productQty[item.productName].qty += item.qty || 0
        productQty[item.productName].revenue += item.subtotal || 0
      })
    } catch {}
  })
  const topModels = Object.entries(productQty)
    .sort(([, a], [, b]) => b.qty - a.qty)
    .slice(0, 5)
    .map(([name, v]) => ({ name, ...v }))

  const lowStock = products
    .filter((p) => (p.stock_qty || 0) <= 5)
    .sort((a, b) => (a.stock_qty || 0) - (b.stock_qty || 0))
    .slice(0, 5)

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading dashboard">
        <div className="space-y-2 border-b border-gray-200 pb-5">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} padded className="space-y-3">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-7 w-32" />
              <Skeleton className="h-3 w-20" />
            </Card>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Card padded className="lg:col-span-2"><Skeleton className="h-64 w-full rounded-xl" /></Card>
          <Card padded className="space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your shop performance"
        actions={
          <>
          <Link
            to="/pos"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-700 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            <CreditCard size={16} /> New Sale
          </Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Sales"
          value={money(revenue)}
          subtitle="Completed revenue"
          icon={<Package size={20} />}
        />
        <StatCard
          title="Total Orders"
          value={orderCount}
          subtitle="All time orders"
          icon={<CreditCard size={20} />}
        />
        <StatCard
          title="Products in Stock"
          value={totalStock}
          subtitle="Units on hand"
          icon={<Truck size={20} />}
        />
        <StatCard
          title="Active Workers"
          value={activeWorkers}
          subtitle="On the team"
          icon={<Users size={20} />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card padded className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            <RevenueChart data={trend} />
          </CardContent>
        </Card>

        <Card padded>
          <CardHeader className="mb-4">
            <div className="flex items-center justify-between">
              <CardTitle>Top Selling Models</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {topModels.length > 0 ? (
              topModels.map(({ name, qty, revenue }) => (
                <div key={name} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex-1 min-w-0">
                    <p className="text-ink font-semibold truncate">{name}</p>
                    <p className="text-xs text-faint">
                      {money(revenue)} total
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-brand-700 font-bold">×{qty}</span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState compact icon={<CreditCard size={22} />} title="No sales data yet" description="Top sellers will appear after your first sales." />
            )}
            {lowStock.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm font-semibold text-ink mb-2">Low Stock Alerts</p>
                <div className="mt-2 space-y-2">
                  {lowStock.map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-xl bg-red-50 px-3 py-2 text-[13px]">
                      <span className="font-semibold text-ink">{p.name}</span>
                      <Badge variant="danger">{p.stock_qty} left</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card padded>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {logs.length > 0 ? (
              logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-400" />
                      <span className="text-sm font-medium text-ink">{log.worker_name}</span>
                    </div>
                    <span className="text-sm text-faint">{log.description}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-xs text-faint">{formatDateTime(log.timestamp)}</span>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <EmptyState compact icon={<AlertTriangle size={22} />} title="No activity yet" description="Log in and process some sales." />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
