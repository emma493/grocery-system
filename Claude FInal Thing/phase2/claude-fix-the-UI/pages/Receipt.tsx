import { useParams, useNavigate } from 'react-router-dom'
import { db } from '@/db/database'
import { useEffect, useState } from 'react'
import Button from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { money, formatDateTime } from '@/lib/utils'
import { Receipt, ArrowLeft, Printer } from 'lucide-react'

export function ReceiptPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrder()
  }, [id])

  async function loadOrder() {
    const o = await db.orders.get(Number(id))
    if (o) setOrder(o)
    setLoading(false)
  }

  if (loading || !order) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2 text-faint">
          <Receipt size={24} className="animate-spin" />
          <p>Loading receipt...</p>
        </div>
      </div>
    )
  }

  const items = JSON.parse(order.items || '[]')

  return (
    <div className="max-w-md mx-auto space-y-6 print:max-w-none">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4 print:hidden">
        <Button
          variant="outline"
          onClick={() => navigate('/orders')}
        >
          <ArrowLeft size={16} /> Back to Orders
        </Button>
        <Button onClick={() => window.print()}>
          <Printer size={16} /> Print Receipt
        </Button>
      </div>

      <Card padded className="bg-white border border-gray-200 shadow-soft max-w-sm">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-600 text-white text-xs font-bold">
              S
            </div>
            <span className="font-bold text-ink tracking-tight">
              Sell<span className="text-brand-600">Pilot</span>
            </span>
          </div>
          <p className="text-[10px] text-faint uppercase tracking-widest">Receipt</p>
          <p className="text-[10px] text-faint">Order #{order.order_number}</p>
        </div>

        <div className="border-b border-gray-200 pb-3 mb-4 text-right text-[10px] text-faint">
          {formatDateTime(order.timestamp)}
        </div>

        <div className="flex justify-between mb-2 text-[12px]">
          <span className="text-faint">Cashier:</span>
          <span className="text-ink font-medium">{order.worker_name}</span>
        </div>
        <div className="flex justify-between mb-2 text-[12px]">
          <span className="text-faint">Method:</span>
          <span className="text-ink font-medium">{order.payment_method}</span>
        </div>
        <div className="flex justify-between mb-4 text-[12px]">
          <span className="text-faint">Status:</span>
          <span className="text-ink font-medium">{order.status}</span>
        </div>

        <div className="overflow-hidden">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-faint border-b border-gray-200">
                <th className="text-left pb-2">Item</th>
                <th className="text-right w-16 pb-2">Qty</th>
                <th className="text-right w-24 pb-2">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item: any, i: number) => (
                <tr key={i}>
                  <td className="py-2 text-ink">{item.productName}</td>
                  <td className="py-2 text-right text-ink">{item.qty}</td>
                  <td className="py-2 text-right text-ink">{money(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 space-y-1">
          <div className="flex justify-between text-[12px]">
            <span className="text-faint">Subtotal</span>
            <span className="text-ink">{money(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[12px]">
            <span className="text-faint">Discount</span>
            <span className="text-ink">-{money(order.discount)}</span>
          </div>
          <div className="flex justify-between text-[14px] font-bold">
            <span className="text-ink">Total</span>
            <span className="text-brand-600">{money(order.total_amount)}</span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200 text-center text-[10px] text-faint">
          Thank you for your purchase!<br />
          Visit again.
        </div>
      </Card>

      <div className="text-center">
        <Button variant="outline" onClick={() => navigate('/orders')}>
          Back to Orders
        </Button>
      </div>
    </div>
  )
}
