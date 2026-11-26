import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface RevenueChartData {
  day: string
  revenue: number
}

export function RevenueChart({ data }: { data: RevenueChartData[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-faint text-sm">
        No sales data yet
      </div>
    )
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FF5C00" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#FF5C00" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
          <XAxis
            dataKey="day"
            stroke="#9CA3AF"
            fontSize={11}
            tick={{ fill: '#9CA3AF' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis stroke="#9CA3AF" fontSize={11} tick={{ fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
            labelStyle={{ color: '#111827', fontWeight: 600 }}
            itemStyle={{ color: '#6B7280' }}
            formatter={(value: any) => '₵' + Math.round(value || 0).toLocaleString()}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#FF5C00"
            strokeWidth={2.5}
            dot={{ r: 3, fill: '#FF5C00' }}
            activeDot={{ r: 4 }}
          >
            <Cell fill="url(#colorRevenue)" />
          </Line>
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
