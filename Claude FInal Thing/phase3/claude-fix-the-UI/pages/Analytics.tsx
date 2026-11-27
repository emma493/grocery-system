import { useState } from 'react'
import { db } from '@/db/database'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { TableHeader, TableCell, TableRow } from '@/components/ui/Table'
import Button from '@/components/ui/Button'
import { money } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts'
import { BarChart3, Calendar, CreditCard, Users } from 'lucide-react'
import { format, subDays } from 'date-fns'
import { Input } from '@/components/ui/Input'
import { StatCard } from '@/components/ui/StatCard'
import { PageHeader } from '@/layout/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'

// Chart palette — brand orange for the peak day, soft tints for the rest
const CHART_COLORS = {
  bar: '#FFC9A8',
  peak: '#FF5C00',
  grid: '#E5E7EB',
  axis: '#6B7280',
}

const compactMoney = (v: number) =>
  v >= 1_000_000 ? `₵${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `₵${(v / 1_000).toFixed(v >= 10_000 ? 0 : 1)}k` : `₵${v}`

function RevenueTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload as { total: number; count: number }
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-soft">
      <p className="font-semibold text-ink">{label}</p>
      <p className="mt-1 text-brand-700">Revenue: <span className="font-semibold">{'₵' + Math.round(row.total || 0).toLocaleString()}</span></p>
      <p className="text-faint">{row.count} {row.count === 1 ? 'order' : 'orders'}</p>
    </div>
  )
}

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

  const peakTotal = data.length ? Math.max(...data.map((x) => x.total)) : 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Sales performance and trends"
        actions={
          <>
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
          </>
        }
      />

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
          <CardContent className="h-64 sm:h-72">
            {data.length === 0 ? (
              <EmptyState
                compact
                className="h-full"
                icon={<BarChart3 size={22} />}
                title="No sales in this period"
                description="Pick a date range and press Apply to load revenue."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_COLORS.grid} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={16}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                    tickFormatter={compactMoney}
                  />
                  <Tooltip content={<RevenueTooltip />} cursor={{ fill: 'rgba(255, 92, 0, 0.06)' }} />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]} maxBarSize={36} animationDuration={600}>
                    {data.map((d, i) => (
                      <Cell
                        key={i}
                        fill={d.total === peakTotal ? CHART_COLORS.peak : CHART_COLORS.bar}
                      />
                    ))}
                    {data.length <= 8 && (
                      <LabelList dataKey="total" position="top" formatter={compactMoney} style={{ fontSize: 11, fill: CHART_COLORS.axis }} />
                    )}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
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
                  {data.length === 0 && (
                    <tr>
                      <TableCell colSpan={3}>
                        <EmptyState compact icon={<CreditCard size={22} />} title="No orders to show" description="Orders in the selected period appear here." />
                      </TableCell>
                    </tr>
                  )}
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
