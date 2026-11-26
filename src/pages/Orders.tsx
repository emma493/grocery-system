import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '@/db/database'
import { Card, CardContent } from '@/components/ui/Card'
import { TableHeader, TableCell, TableRow } from '@/components/ui/Table'
import { Badge } from '@/components/ui/Badge'
import { money, formatDateTime } from '@/lib/utils'
import { CreditCard, RefreshCw } from 'lucide-react'

export function Orders() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrders()
  }, [])

  async function loadOrders() {
    const all = await db.orders.orderBy('timestamp').reverse().toArray()
    setOrders(all)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2 text-faint">
          <RefreshCw size={24} className="animate-spin" />
          <p>Loading orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold text-ink">Orders</h1>
          <p className="text-sm text-faint">All completed sales</p>
        </div>
      </div>

      <Card padded>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-faint">
                <tr>
                  <TableHeader className="w-24">Order #</TableHeader>
                  <TableHeader className="w-20">Cashier</TableHeader>
                  <TableHeader className="w-20 text-right">Total</TableHeader>
                  <TableHeader className="w-20 text-center">Method</TableHeader>
                  <TableHeader className="w-20 text-center">Status</TableHeader>
                  <TableHeader className="w-20 text-center">Date</TableHeader>
                  <TableHeader className="w-16"></TableHeader>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.length === 0 ? (
                  <tr>
                    <TableCell colSpan={7} className="text-center py-8 text-faint">
                      No orders yet
                    </TableCell>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-ink">{o.order_number}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-ink">{o.worker_name}</TableCell>
                      <TableCell className="text-right">
                        <span className="font-medium text-ink">{money(o.total_amount)}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="default">{o.payment_method}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="success">{o.status}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="text-xs text-faint">{formatDateTime(o.timestamp)}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Link
                          to={`/orders/${o.id}`}
                          className="text-brand-600 hover:text-brand-700 text-sm"
                        >
                          <CreditCard size={16} /> View
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
