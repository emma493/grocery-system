import { useParams, useNavigate } from 'react-router-dom'
import { db } from '@/db/database'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { TableHeader, TableCell, TableRow } from '@/components/ui/Table'
import { Badge } from '@/components/ui/Badge'
import { money, formatDateTime } from '@/lib/utils'
import { Receipt, ArrowLeft, CreditCard, Clock } from 'lucide-react'

export function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrder()
  }, [id])

  async function loadOrder() {
    const o = await db.orders.get(Number(id))
    if (o) {
      setOrder(o)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2 text-faint">
          <Clock size={24} className="animate-spin" />
          <p>Loading order...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <Card padded className="text-center py-20">
        <Receipt size={32} className="mx-auto mb-4 opacity-50" />
        <h2 className="text-[20px] font-bold text-ink">Order not found</h2>
        <Button
          variant="outline"
          onClick={() => navigate('/orders')}
        >
          <ArrowLeft size={16} /> Back to Orders
        </Button>
      </Card>
    )
  }

  const items = JSON.parse(order.items || '[]')

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4 print:hidden">
        <Button
          variant="outline"
          onClick={() => navigate('/orders')}
        >
          <ArrowLeft size={16} /> Back to Orders
        </Button>
        <div className="flex items-center gap-2">
          <Badge variant="success">{order.status}</Badge>
          <span className="text-xs text-faint">{formatDateTime(order.timestamp)}</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card padded>
          <CardHeader>
            <CardTitle>Order Number</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[20px] font-bold text-ink">{order.order_number}</p>
            <p className="text-xs text-faint mt-1">Cashier: {order.worker_name}</p>
          </CardContent>
        </Card>

        <Card padded>
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CreditCard size={20} />
              <span className="text-ink font-medium">{order.payment_method}</span>
            </div>
          </CardContent>
        </Card>

        <Card padded>
          <CardHeader>
            <CardTitle>Total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[24px] font-bold text-brand-600">{money(order.total_amount)}</p>
            <p className="text-xs text-faint mt-1">
              Subtotal: {money(order.subtotal)} · Discount: {money(order.discount)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card padded>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-faint">
                <tr>
                  <TableHeader className="w-1/3">Product</TableHeader>
                  <TableHeader className="w-16 text-right">Unit Price</TableHeader>
                  <TableHeader className="w-16 text-center">Qty</TableHeader>
                  <TableHeader className="w-1/4 text-right">Subtotal</TableHeader>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item: any, idx: number) => (
                  <TableRow key={idx}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-6 w-6 rounded-full bg-gray-100 flex items-center justify-center text-faint">
                          <CreditCard size={12} />
                        </div>
                        <span className="text-sm text-ink">{item.productName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-sm text-ink">{money(item.unitPrice)}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="text-sm font-medium text-ink">{item.qty}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-sm font-medium text-ink">{money(item.subtotal)}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-gray-200 font-bold">
                  <TableCell colSpan={3} className="pt-4 text-right">
                    Total:
                  </TableCell>
                  <TableCell className="pt-4 text-right">
                    <span className="text-brand-600">{money(order.total_amount)}</span>
                  </TableCell>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button variant="outline" onClick={() => navigate('/orders')}>
          Back to Orders
        </Button>
      </div>
    </div>
  )
}
