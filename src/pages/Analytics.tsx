import { useState } from 'react'
import { db } from '@/db/database'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { TableHeader, TableCell, TableRow } from '@/components/ui/Table'
import Button from '@/components/ui/Button'
import { money } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { BarChart3, Calendar, CreditCard, Users } from 'lucide-react'
import { format, subDays } from 'date-fns'
import { Input } from '@/components/ui/Input'
import { StatCard } from '@/components/ui/StatCard'

interface DailySale {
  day: string
  total: number
  count: number
}

export function Analytics() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [data, setData] = useState<DailySale[]>([])
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalOrders, setTotalOrders] = useState(0)

  const today = new Date()
  const thirtyDaysAgo = subDays(today, 30)

  const defaultFrom = format(thirtyDaysAgo, 'yyyy-MM-dd')
  const defaultTo = format(today, 'yyyy-MM-dd')

  async function loadAnalytics() {
    const f = from || defaultFrom
    const t = to || defaultTo
    const orders = await db.orders
      .where('timestamp')
      .between(new Date(f).toISOString(), new Date(t).toISOString())
      .and((o) => o.status !== 'Refunded')
      .toArray()

    const buckets: Record<string, { total: number; count: number }> = {}
    let revenue = 0
    let count = 0

    orders.forEach((o) => {
      const day = new Date(o.timestamp).toISOString().slice(0, 10)
      if (!buckets[day]) buckets[day] = { total: 0, count: 0 }
      buckets[day].total += o.total_amount || 0
      buckets[day].count += 1
      revenue += o.total_amount || 0
      count += 1
    })

    const chartData = Object.entries(buckets)
      .map(([day, v]) => ({ day: format(new Date(day), 'MMM dd'), ...v }))
      .sort((a, b) => a.day.localeCompare(b.day))

    setData(chartData)
    setTotalRevenue(revenue)
    setTotalOrders(count)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold text-ink">Analytics</h1>
          <p className="text-sm text-faint">Sales performance and trends</p>
        </div>
        <div className="flex gap-2">
          <Input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2"
          />
          <Input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2"
          />
          <Button onClick={loadAnalytics}>
            <Calendar size={16} /> Apply
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Total Revenue" value={money(totalRevenue)} subtitle="Selected period" icon={<CreditCard size={20} />} />
        <StatCard title="Total Orders" value={totalOrders} subtitle="Completed sales" icon={<BarChart3 size={20} />} />
        <StatCard title="Avg Order Value" value={totalOrders > 0 ? money(totalRevenue / totalOrders) : money(0)} subtitle="Revenue ÷ orders" icon={<Users size={20} />} />
        <StatCard title="Period" value={`${from || defaultFrom} → ${to || defaultTo}`} subtitle="Date range" icon={<Calendar size={20} />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padded>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} />
                <Tooltip formatter={(value: any) => '₵' + Math.round(value || 0).toLocaleString()} />
                <Bar dataKey="total" fill="#FF5C00" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card padded>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-faint">
                  <tr>
                    <TableHeader>Order #</TableHeader>
                    <TableHeader className="text-right">Total</TableHeader>
                    <TableHeader className="text-center">Status</TableHeader>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.slice(0, 5).map((d, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium text-ink">SP-{String(1000 + i)}</TableCell>
                      <TableCell className="text-right font-medium text-ink">{money(d.total)}</TableCell>
                      <TableCell className="text-center"><Badge variant="success">Completed</Badge></TableCell>
                    </TableRow>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
